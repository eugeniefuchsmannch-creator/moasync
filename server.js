#!/usr/bin/env node
// MoaSync local server – no dependencies.
// Serves the board and stores everything in one JSON file that both you (in the browser)
// and your AI agent (Claude Code, Codex, …) read and write.
//
//   npm start                      → http://localhost:4747
//   PORT=5000 npm start            → other port
//   MOASYNC_DATA=~/board.json npm start   → other data file

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOT = __dirname;
const APP = path.join(ROOT, "skills", "moasync", "assets", "index.html");
const expand = (p) => (p.startsWith("~") ? path.join(os.homedir(), p.slice(1)) : p);
const DATA = path.resolve(expand(process.env.MOASYNC_DATA || path.join(ROOT, "data", "board.json")));
const PORT = Number(process.env.PORT) || 4747;
const HOST = process.env.HOST || "127.0.0.1";
const COLLECTIONS = ["tasks", "log", "meta"];
const ID = /^[A-Za-z0-9_.-]{1,120}$/;
const MAX_BODY = 2 * 1024 * 1024;

function empty() {
  return { tasks: {}, log: {}, meta: {} };
}

function readBoard() {
  try {
    const o = JSON.parse(fs.readFileSync(DATA, "utf8"));
    const r = empty();
    for (const c of COLLECTIONS) if (o && o[c] && typeof o[c] === "object" && !Array.isArray(o[c])) r[c] = o[c];
    return r;
  } catch (e) {
    if (e.code === "ENOENT") return empty();
    throw new Error("data/board.json is not valid JSON – fix or delete it (" + e.message + ")");
  }
}

function writeBoard(board) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  const tmp = DATA + ".tmp-" + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(board, null, 2) + "\n");
  fs.renameSync(tmp, DATA); // atomic replace, so an agent never reads half a file
}

function send(res, code, body, type = "application/json; charset=utf-8") {
  res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("too large"), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    // Only accept requests from the page itself (blocks other websites from writing to your board).
    const origin = req.headers.origin;
    if (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return send(res, 403, '{"error":"origin"}');

    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return send(res, 200, fs.readFileSync(APP), "text/html; charset=utf-8");
    }
    if (req.method === "GET" && url.pathname === "/api/board") {
      return send(res, 200, JSON.stringify(readBoard()));
    }
    if (req.method === "POST" && url.pathname === "/api/op") {
      if (!String(req.headers["content-type"] || "").startsWith("application/json")) return send(res, 415, '{"error":"json"}');
      const { collection, id, value } = JSON.parse(await readBody(req));
      if (!COLLECTIONS.includes(collection) || typeof id !== "string" || !ID.test(id)) return send(res, 400, '{"error":"bad op"}');
      if (value !== null && (typeof value !== "object" || Array.isArray(value))) return send(res, 400, '{"error":"bad value"}');
      const board = readBoard(); // re-read: the agent may have changed the file in the meantime
      if (value === null) delete board[collection][id];
      else board[collection][id] = value;
      writeBoard(board);
      return send(res, 200, JSON.stringify(board));
    }
    send(res, 404, '{"error":"not found"}');
  } catch (e) {
    send(res, e.status || 500, JSON.stringify({ error: String(e.message || e) }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`MoaSync läuft auf http://localhost:${PORT}`);
  console.log(`Daten: ${DATA}`);
});
