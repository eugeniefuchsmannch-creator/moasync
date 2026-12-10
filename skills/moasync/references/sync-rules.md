# MoaSync – Ablauf eines Laufs (Morgen / Abend)

Diese Regeln gelten für jeden Agenten (Claude, Claude Code, Codex …), egal ob das Board in der Claude-App oder lokal in `data/board.json` liegt.

## 0. Grundsätze – immer

- **Nur lesen.** Ausserhalb des Boards wird nichts gesendet, beantwortet, verschoben, markiert oder gelöscht – keine Mails, keine Chats, keine Tickets, keine Termine.
- **Nichts erfinden.** Keine Fristen, Namen, Zusagen oder Status, die nicht in einer Quelle stehen. Lieber eine Karte ohne Fälligkeit als eine falsche.
- **Der Mensch hat Vorrang.** Vorher immer den aktuellen Stand neu lesen. Karten, die der Mensch verschoben, umbenannt, ausgeblendet oder gelöscht hat, bleiben so. Gelöschte Karten nicht neu anlegen (Protokoll-Einträge mit derselben ID-Wurzel prüfen). `private` nie zurücksetzen.
- **Kein Doppel.** Deterministische IDs verwenden (siehe schema.md). Existiert die ID, wird die Karte ergänzt statt neu angelegt.
- **Privates.** Neue Karten zum eigenen Arbeitsverhältnis (Lohn, Titel/Rolle, Stellenbeschrieb, Ferien/Absenzen, Gespräche über die eigene Stelle) bekommen `private: true`. Rein Privates (Arzttermine, Familie, Mittagspause) kommt gar nicht aufs Board.
- **Sprache.** Titel und Texte in der Sprache des Menschen (Standard Deutsch; in der Schweiz «ss» statt «ß»).

## 1. Stand lesen
`tasks`, `log`, `meta` komplett lesen. Merken: offene Karten, Karten mit `waiting`, letzte Lauf-Zeit (`meta.briefing.created`).

## 2. Quellen seit dem letzten Lauf durchgehen
Nimm, was verbunden ist; fehlt eine Quelle, überspringen und am Ende kurz erwähnen.

| Quelle | Was daraus wird |
|---|---|
| Mails (Outlook/Gmail) – Posteingang **und** Gesendet | Bitten, Aufgaben, Fragen, Zusagen → Karte; erledigte Dinge → Protokoll |
| Kalender (heute, morgen) | Termine → Briefing «Termine»; Termin mit Vorbereitung → Karte `t-cal-…`; stattgefundene Termine → Protokoll |
| Teams / Slack | Bitten an den Menschen → Karte `t-teams-…` |
| Jira-Benachrichtigungen (per Mail oder Jira-Verbindung) | Zugewiesene Tickets → Karte `t-jira-KEY`. Status von anderen auf «Erledigt / Done / Geschlossen / Bereit für Produktion» → Karte auf `done`. Eine Karte, die der Mensch selbst verschoben hat, nie zurückschieben. |
| Claude-Chats / Agenten-Verlauf (falls lesbar) | Was im Chat erledigt wurde (z. B. «IP in GA4 ausgeschlossen») → Protokoll, Quelle `Claude-Chat` |
| Meeting-Notizen | Action Items für den Menschen → Karten |

Newsletter, Werbung, automatische Systemmails ohne Handlungsbedarf ignorieren.

## 3. Ball-Prinzip (wer ist dran?)
Für jeden Mail-/Chat-Verlauf mit Karte:
- **Letzte Nachricht vom Menschen** → `status: waiting`, `waitingFor: <Vorname>`, `waitingSince: <Datum dieser Nachricht>`.
- **Letzte Nachricht von der anderen Seite** und sie verlangt etwas → `status: todo` (nicht wenn die Karte in `doing` ist), `waitingFor`/`waitingSince` entfernen.
- Abschliessende Antwort («Danke, passt so») → `done` + Protokoll.
- `waiting` seit ≥ `meta.settings.followUpDays` Arbeitstagen (Standard 3) → ins Briefing unter «Nachfassen». Die App zeigt zusätzlich ein rotes Badge.

## 4. Karten pflegen
- `summary`: 2–4 sachliche Sätze zum Verlauf – worum es geht, was zuletzt passiert ist, was offen ist. `summaryAt` = heute. Bei neuen Nachrichten neu schreiben.
- `email`, `contact`, `emailSubject`, `link`, `inetId` setzen, wenn bekannt (die App baut daraus «Antworten an …» und «Original öffnen»).
- `due` nur aus genannten Fristen. «bis Freitag» → das Datum dieses Freitags.
- Montags im Morgenlauf: `sprint` aller Karten in `todo`/`doing` auf die aktuelle Kalenderwoche setzen (`KW nn`).

## 5. Protokoll ergänzen
Für jede erledigte Tätigkeit des Menschen ein Eintrag (gesendete Mail mit Substanz, Termin wahrgenommen, Ticket erledigt, im Chat gelöstes Problem). Ein Satz, Vergangenheit, mit Projekt und echter Uhrzeit. Keine Einträge für reines Lesen.

## 6. Briefing schreiben (Abschluss)
`meta.briefing` komplett überschreiben:
- **Morgenlauf**, `title: "Morgenübersicht"`: Überfällig · Heute fällig · Termine heute · Neu seit gestern · Nachfassen.
- **Abendlauf**, `title: "Tagesbilanz"`: Erledigt heute · Neu dazugekommen · Offen für morgen · Termine morgen · Nachfassen.
- Jedes Item mit `taskIds`, kurze Texte, höchstens ca. 12 Items.

Danach dem Menschen eine kurze Nachricht schicken (in der Claude-App per Benachrichtigung, lokal als Ausgabe): 3–6 Zeilen, das Wichtigste zuerst, plus Hinweis auf fehlende Quellen.

## Schreiben – technisch
- **Claude-App:** Artifact-Datenbank des Boards (`db_list`/`db_get`, dann `db_write` mit `ifVersion`). Bei Versionskonflikt neu lesen und erneut anwenden – der Mensch arbeitet vielleicht gerade im Board.
- **Lokal:** `data/board.json` lesen, ändern, als Ganzes zurückschreiben (gültiges JSON, 2 Leerzeichen Einzug). Läuft `npm start`, sieht der Mensch die Änderung nach wenigen Sekunden. Alternativ über den laufenden Server: `POST http://localhost:4747/api/op` mit `{"collection":"tasks","id":"t-…","value":{…}}` (`value: null` löscht).
