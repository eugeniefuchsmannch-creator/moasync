---
name: moasync
description: Persönliches Kanban-Arbeitsboard (Backlog, Sprint, Warten, Arbeitsprotokoll), das ein KI-Agent morgens und abends aus Mails, Kalender, Teams, Jira und Chats nachführt. Verwenden, wenn jemand MoaSync einrichten, sein Board aktualisieren («Morgenlauf», «Abendlauf», «sync»), eine Morgenübersicht/Tagesbilanz oder einen Arbeitsnachweis will.
---

# MoaSync

MoaSync ist ein Kanban-Board mit fünf Spalten (Backlog · Sprint/To do · In Arbeit · Warten/Review · Erledigt), Erinnerungen, Nachfass-Hinweisen, einer Morgenübersicht und einem Arbeitsprotokoll als Nachweis. Der Mensch arbeitet im Board; du (der Agent) hältst es aktuell.

Das Board gibt es in zwei Formen – gleiche App (`assets/index.html`), gleiches Datenschema:

| Form | Wo die Daten liegen | Für wen |
|---|---|---|
| **A · Claude-App** | Artifact-Datenbank im Claude-Konto | claude.ai / Claude Desktop, mit geplanten Aufgaben |
| **B · Lokal** | `data/board.json` im Repo, Board über `npm start` | Claude Code, Codex oder jeder Agent mit Dateizugriff |

Zuerst klären, welche Form passt (in der Claude-App ohne Repo → A; in einem Terminal-Agenten im Repo → B). Nicht nachfragen, wenn es eindeutig ist.

## Was du tust

1. **Einrichten** – nur beim ersten Mal. Siehe unten.
2. **Lauf** («Morgenlauf», «Abendlauf», «aktualisiere mein Board») – genau nach `references/sync-rules.md`. Schema in `references/schema.md`.
3. **Fragen zum Board** beantworten – z. B. «Was habe ich letzte Woche gemacht?» aus dem Protokoll, «Worauf warte ich?» aus `waiting`.

Die Grundsätze aus `references/sync-rules.md` (nur lesen, nichts erfinden, Mensch hat Vorrang, Privates ausblenden) gelten bei allem.

## Einrichten – A · Claude-App

1. Nach dem Namen fragen und welche Projekte es gibt (oder aus den letzten Mails vorschlagen). Welche Verbindungen sind da? Mail (Microsoft 365 / Gmail), Kalender, Teams/Slack, Jira. Fehlende vorschlagen.
2. `assets/index.html` als Artifact veröffentlichen (Titel «MoaSync»). Vorher die Fähigkeiten deklarieren:
   - Datenbank mit den Collections `tasks`, `log`, `meta`; Regel: lesen `view`, schreiben `admin` (nur die Besitzerin schreibt).
   - `user`, `sample` (für «Vorschlag von Claude» beim Aufteilen), `downloads` (für den JSON-Export in den Einstellungen).
   - `mcp` mit der Mail-Verbindung (z. B. «Microsoft 365», Tools `outlook_create_reply_draft`, `outlook_create_draft`) – optional, für Entwürfe aus der App.
   - `desktop` ist optional (öffnet Mails direkt im klassischen Outlook unter Windows; viele Firmen sperren das).
3. `meta/settings` schreiben (Projekte, `jiraBase`, `mailWeb`, `followUpDays: 3`, `mcpServer`).
4. Zwei geplante Aufgaben anlegen (Werktage, Zeitzone des Menschen, z. B. 07:00 und 16:00 – die Abendrunde rund eine Stunde vor Feierabend). Prompt-Vorlage: `references/run-prompt.md`, darin Artifact-Slug und Lauf-Art einsetzen. Alle Mail-/Kalender-/Chat-Verbindungen anhängen, Benachrichtigung an.
5. Optional: Rückblick – «Soll ich seit dem <Datum> alles nachtragen?» Dann einen Lauf über diesen Zeitraum machen (nur Protokoll + offene Karten).
6. Den Board-Link geben und erklären: Board anpinnen oder als App installieren; Zeigemodus blendet markierte Karten aus.

Teilen mit Kolleginnen: **Nicht das eigene Board teilen** (dann sehen alle die eigenen Daten). Stattdessen diesen Skill weitergeben – jede Person richtet ihr eigenes Board ein.

## Einrichten – B · Lokal (Claude Code, Codex …)

1. Im Repo-Ordner: `npm start` (Node ≥ 18, keine Abhängigkeiten) → http://localhost:4747. Ohne Server geht auch `skills/moasync/assets/index.html` direkt im Browser, dann speichert sie nur im Browser (Export/Import in den Einstellungen).
2. `data/board.json` anlegen, falls nicht vorhanden: `{"tasks":{},"log":{},"meta":{"settings":{…}}}`. Zum Ausprobieren `examples/board.demo.json` kopieren.
3. Prüfen, welche MCP-Verbindungen der Agent hat (Mail, Kalender, Jira …). Ohne Mail-Verbindung kann der Lauf nur das Protokoll aus dem eigenen Verlauf und manuelle Eingaben pflegen – das so sagen.
4. Zeitplan: per cron/Aufgabenplanung den Agenten headless starten, z. B.
   - `claude -p "MoaSync Morgenlauf nach skills/moasync/references/sync-rules.md"`
   - `codex exec "MoaSync Morgenlauf nach skills/moasync/references/sync-rules.md"`
   Beispiele in der README.

## Hinweise

- Die App läuft ohne Build und ohne externe Skripte; Schrift Inter wird von Google Fonts geladen (fällt auf Systemschrift zurück).
- Die Oberfläche ist Deutsch. Texte in der App sind in `assets/index.html` zentral im Markup und in kurzen Strings.
