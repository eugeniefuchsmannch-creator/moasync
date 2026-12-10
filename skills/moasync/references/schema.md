# MoaSync – Datenschema

Das Board besteht aus drei Sammlungen. In der Claude-App sind es Collections der Artifact-Datenbank, lokal sind es die drei Schlüssel in `data/board.json`:

```json
{ "tasks": { "<id>": { … } }, "log": { "<id>": { … } }, "meta": { "settings": { … }, "briefing": { … } } }
```

## tasks – Karten

| Feld | Typ | Bedeutung |
|---|---|---|
| `title` | string, Pflicht | Kurzer Titel, max. ca. 100 Zeichen |
| `status` | `backlog` · `todo` · `doing` · `waiting` · `done` | Spalte |
| `project` | string | Projektname (siehe `meta.settings.projects`) |
| `prio` | `hoch` · `mittel` · `tief` | Standard `mittel` |
| `due` | `YYYY-MM-DD` | Fälligkeit/Erinnerung. **Nur setzen, wenn eine Frist genannt wurde.** |
| `source` | `Manuell` · `Mail` · `Teams` · `Claude-Chat` · `Browser` · `Jira` · `Meeting` | Herkunft |
| `sprint` | string | z. B. `KW 50` |
| `note` | string | Freitext |
| `summary`, `summaryAt` | string, `YYYY-MM-DD` | KI-Zusammenfassung des Mail-/Chat-Verlaufs (2–4 Sätze) und Stand |
| `email`, `contact` | string | Adresse und Vorname der Person, der man antworten würde |
| `emailSubject` | string | Betreff des Verlaufs |
| `link`, `linkLabel` | https-URL, string | Web-Link zur Original-Mail oder zum Termin (`linkLabel: "Termin öffnen"` bei Terminen) |
| `inetId` | `<…@…>` | Internet-Message-ID der letzten Mail (öffnet die Mail im klassischen Outlook) |
| `jira`, `jiraUrl` | `PROJ-123`, https-URL | Ticket-Schlüssel; `jiraUrl` nur, wenn keine `jiraBase` eingestellt ist |
| `waitingFor`, `waitingSince` | string, `YYYY-MM-DD` | Bei `status: waiting`: auf wen und seit wann (Datum der eigenen letzten Nachricht) |
| `private` | boolean | «Beim Zeigen ausblenden». **Ein vom Menschen gesetzter Wert wird nie geändert.** |
| `parentId`, `parentTitle`, `splitInto` | | Gesetzt, wenn eine Karte aufgeteilt wurde |
| `created`, `updated`, `doneAt` | ISO-Zeit | |
| `by` | `user` · `claude` · `agent` | Wer die Karte angelegt hat |

## log – Arbeitsprotokoll

| Feld | Typ | Bedeutung |
|---|---|---|
| `text` | string, Pflicht | Was getan wurde, ein Satz, Vergangenheit |
| `date`, `time` | `YYYY-MM-DD`, `HH:MM` | Wann es passiert ist (nicht wann es eingetragen wurde) |
| `project`, `source` | string | wie bei tasks |
| `taskId` | string | Zugehörige Karte, falls vorhanden |
| `private` | boolean | Im Zeigemodus ausblenden |
| `by` | `user` · `claude` · `agent` | |

## meta

### meta.settings
```json
{ "projects": ["Webshop", "Allgemein"], "jiraBase": "https://firma.atlassian.net", "mailWeb": "outlook", "followUpDays": 3, "mcpServer": "Microsoft 365" }
```
`mailWeb`: `outlook` · `gmail` · `none`. `mcpServer`: Name der Mail-Verbindung in Claude (für Entwürfe aus der App).

### meta.briefing
Die Übersicht oben im Board. Wird bei jedem Lauf komplett überschrieben.
```json
{ "title": "Morgenübersicht", "date": "2026-12-10", "created": "…",
  "items": [ { "label": "Heute fällig", "text": "…", "taskIds": ["t-…"] }, { "label": "Termine", "text": "14:00 Sprint-Review" } ] }
```
- Jedes Item, das sich auf Karten bezieht, **muss** `taskIds` haben. Die App blendet ein Item aus, sobald alle seine Karten erledigt sind – so bleibt die Übersicht live.
- Bewährte Labels: `Heute fällig`, `Überfällig`, `Neu`, `Nachfassen`, `Termine`, `Erledigt heute`, `Morgen`.
- Items zu privaten Karten bekommen `"private": true`.

## IDs (deterministisch, damit nichts doppelt entsteht)

| Quelle | Karte | Protokoll |
|---|---|---|
| Mail-Verlauf | `t-mail-<kurzer-slug>` | `c-<YYYYMMDD>-mail-<slug>` |
| Teams-Chat | `t-teams-<slug>` | `c-<YYYYMMDD>-teams-<slug>` |
| Jira | `t-jira-<KEY>` | `c-<YYYYMMDD>-jira-<KEY>` |
| Termin | `t-cal-<slug>` | `c-<YYYYMMDD>-cal-<slug>` |
| Claude-Chat | `t-chat-<slug>` | `c-<YYYYMMDD>-chat-<slug>` |

Erlaubte Zeichen in IDs: `A-Z a-z 0-9 _ . -`, max. 120.
