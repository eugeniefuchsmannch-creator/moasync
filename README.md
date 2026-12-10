# MoaSync

**Your work board that keeps itself up to date.**
A personal Kanban board – Backlog · Sprint · In progress · Waiting · Done – with reminders, follow-up nudges, a morning briefing and a work log you can hand in as proof of what you did. Your AI agent (Claude, Claude Code, Codex …) fills it every morning and evening from your mail, calendar, Teams/Slack, Jira and chats. You just move cards.

**Dein Arbeitsboard, das sich selbst nachführt.** Deutsche Anleitung weiter unten.

![MoaSync board](docs/screenshot.png)

## What it does

- **Kanban with sprints** – five columns, drag & drop, priorities, due dates, projects, calendar-week sprints.
- **Ball principle** – if you sent the last message, the card moves to *Waiting* ("waiting for Anna since 3 Dec"). When they reply, it comes back to *To do*. After 3 working days without an answer you get a *follow-up* nudge.
- **Live morning briefing / evening summary** – written by the agent; items disappear as soon as you finish the cards behind them.
- **AI summaries** of the mail thread on each card, plus *Reply to …* and *Open original* buttons (Outlook Web or Gmail; classic Outlook on Windows when the desktop app is allowed).
- **Jira** buttons that open the exact ticket; ticket status synced from notification mails.
- **Split a card** into several tasks (optionally suggested by Claude) – the original is marked done.
- **Presentation mode** – hide chosen cards before you show your board to someone.
- **Work log** – everything you did, grouped by day, copyable as a report.
- **Read-only agent** – the agent never sends, replies to, moves or deletes anything outside the board.

## Three ways to use it

| | Where your data lives | Updates |
|---|---|---|
| **1 · Claude skill** (claude.ai / Claude Desktop) | Your Claude account (private artifact) | Claude scheduled tasks, morning + evening |
| **2 · Claude Code plugin** | `data/board.json` on your machine | `claude -p …` via cron |
| **3 · Codex (or any agent)** | `data/board.json` on your machine | `codex exec …` via cron |

### 1 · Claude skill
Add the skill (`skills/moasync`, or the packaged `moasync.skill`) to Claude, then say **"Set up MoaSync"**. Claude publishes the board as an app in your account, asks for your projects and creates the two scheduled runs. Connect your mail/calendar (Microsoft 365 or Google), and optionally Jira and Slack/Teams.

### 2 · Claude Code
```bash
/plugin marketplace add eugeniefuchsmannch-creator/moasync
/plugin install moasync@moasync
```
or clone the repo and open it in Claude Code – `CLAUDE.md` and the skill are picked up automatically.

### 3 · Codex
```bash
git clone https://github.com/eugeniefuchsmannch-creator/moasync && cd moasync
codex   # AGENTS.md tells Codex how the board works
```
To use it as a Codex skill, copy `skills/moasync` into your Codex skills folder (see the Codex docs for the path of your version).

### Run the board locally (2 and 3)
```bash
npm run demo   # optional: sample data
npm start      # → http://localhost:4747
```
No dependencies, Node 18+. Your data stays in `data/board.json` (git-ignored). The agent edits that file; the open board refreshes within seconds.

### Schedule the runs (2 and 3)
```cron
# Mon–Fri 07:00 and 16:00
0 7  * * 1-5  cd ~/moasync && claude -p "MoaSync morning run per skills/moasync/references/sync-rules.md"
0 16 * * 1-5  cd ~/moasync && claude -p "MoaSync evening run per skills/moasync/references/sync-rules.md"
# Codex instead: codex exec "MoaSync morning run per skills/moasync/references/sync-rules.md"
```
Headless runs need the agent's MCP connections (mail, calendar, Jira) and permission to edit `data/board.json`; check your agent's docs for non-interactive permission flags.

## Repository layout
```
skills/moasync/            the skill (works for Claude, Claude Code and Codex)
  SKILL.md                 setup + what the agent does
  assets/index.html        the app – single file, no build
  references/              schema, run rules, scheduled-task prompt
server.js                  local server (GET /api/board, POST /api/op)
AGENTS.md / CLAUDE.md      instructions for Codex / Claude Code
examples/board.demo.json   sample data
.claude-plugin/            Claude Code plugin + marketplace manifest
```

## Privacy
The board can hold mail summaries and personal notes. In the Claude version only you can write to it; **don't share your own board link** – share the skill instead, so everyone gets their own. Locally, `data/board.json` never leaves your machine unless you commit it (it is git-ignored).

---

## Deutsch – Kurzanleitung

**MoaSync** ist ein persönliches Kanban-Board mit Backlog, Sprint (KW), Warten/Review, Erinnerungen und Arbeitsprotokoll als Nachweis. Ein KI-Agent führt es morgens und abends aus Mails, Kalender, Teams, Jira und Chats nach. Er liest nur und verändert ausserhalb des Boards nichts.

- **In Claude (claude.ai / Desktop):** Skill hinzufügen und «Richte MoaSync ein» schreiben. Claude legt das Board als App in deinem Konto an und plant den Morgen- und Abendlauf.
- **Mit Claude Code oder Codex:** Repo klonen, `npm start`, Läufe per cron (siehe oben).
- **Im Team:** Nicht das eigene Board teilen, sondern den Skill. So hat jede Person ihr eigenes Board mit ihren eigenen Daten.

Die Oberfläche ist Deutsch; Schema und Regeln stehen in `skills/moasync/references/`.

## License
MIT – see [LICENSE](LICENSE).
