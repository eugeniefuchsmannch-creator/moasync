# MoaSync – Anleitung für KI-Agenten (Codex, Claude Code, …)

Dieses Repo ist ein persönliches Kanban-Arbeitsboard. Der Mensch arbeitet im Browser darin, du hältst es aktuell.

## Wichtigste Dateien

- `data/board.json` – **die Daten**. Das ist die einzige Datei, die du bei einem Lauf änderst.
- `skills/moasync/references/sync-rules.md` – wie ein Lauf abläuft. **Vor jedem Lauf lesen und genau befolgen.**
- `skills/moasync/references/schema.md` – Felder und ID-Muster.
- `skills/moasync/assets/index.html` – die App (nur bei Änderungen an der Oberfläche anfassen).
- `server.js` – lokaler Server ohne Abhängigkeiten (`npm start`, Port 4747).

## Wenn der Mensch sagt …

- **«Morgenlauf», «Abendlauf», «sync», «aktualisiere mein Board»** → Lauf nach `sync-rules.md`. Quellen sind deine MCP-Verbindungen (Mail, Kalender, Teams/Slack, Jira). Fehlt eine, sag es am Ende.
- **«Richte MoaSync ein»** → `npm run demo` oder ein leeres `data/board.json` mit `meta.settings` anlegen (Projekte erfragen), `npm start` erklären, Zeitplan vorschlagen (siehe README).
- **«Was habe ich … gemacht?»** → aus `log` antworten, nach Datum gruppiert.

## Harte Regeln

1. Ausserhalb von `data/board.json` nichts verändern, senden oder löschen – keine Mails, Chats, Tickets, Termine. Mail- und Kalender-Verbindungen nur lesen.
2. Nichts erfinden: keine Fristen, Namen oder Status ohne Quelle.
3. Vor dem Schreiben `data/board.json` frisch lesen; der Mensch kann gerade im Browser arbeiten. Danach als gültiges JSON (2 Leerzeichen) zurückschreiben. Oder, wenn der Server läuft, einzeln über `POST http://localhost:4747/api/op` mit `{"collection","id","value"}`.
4. Was der Mensch geändert hat (verschoben, umbenannt, ausgeblendet, gelöscht), bleibt so. `private` nie zurücksetzen.
5. `data/board.json` nie committen (steht in `.gitignore`) – es enthält persönliche Daten.
