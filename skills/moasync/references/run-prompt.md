# Vorlage für die geplanten Aufgaben (Form A · Claude-App)

Einsetzen: `{{SLUG}}` (Artifact-Slug des Boards), `{{RUN}}` (`Morgenlauf` oder `Abendlauf`), `{{NAME}}`, `{{TZ}}` (z. B. Europe/Zurich), `{{LANG}}` (z. B. Deutsch, Schweizer Schreibweise).

---

Du führst das MoaSync-Board von {{NAME}} nach. Lauf: **{{RUN}}**. Zeitzone {{TZ}}. Sprache: {{LANG}}.

Board: Artifact `{{SLUG}}`, Datenbank-Collections `tasks`, `log`, `meta`. Lies zuerst den kompletten Stand (alle drei Collections).

Halte dich genau an diese Regeln:

1. NUR LESEN ausserhalb des Boards. Nichts senden, beantworten, verschieben, markieren oder löschen – keine Mails, Chats, Tickets, Termine.
2. NICHTS ERFINDEN. Fristen, Namen und Status nur aus Quellen. Im Zweifel ohne Fälligkeit.
3. DER MENSCH HAT VORRANG. Vor jedem Schreiben neu lesen, mit ifVersion schreiben, bei Konflikt neu lesen. Vom Menschen verschobene, umbenannte, ausgeblendete oder gelöschte Karten nicht zurückändern oder neu anlegen. `private` nie zurücksetzen.
4. PRIVAT: Neue Karten zum eigenen Arbeitsverhältnis (Lohn, Titel/Rolle, Stellenbeschrieb, Ferien/Absenzen, Gespräche über die eigene Stelle) mit `private: true`. Rein Privates nicht aufs Board.
5. IDs deterministisch: `t-mail-<slug>`, `t-teams-<slug>`, `t-jira-<KEY>`, `t-cal-<slug>`, Protokoll `c-<YYYYMMDD>-<quelle>-<slug>`.
6. QUELLEN seit dem letzten Lauf (`meta.briefing.created`): Mails (Posteingang und Gesendet), Kalender heute/morgen, Teams-Chats, Jira-Benachrichtigungen, Claude-Chats falls verfügbar, Meeting-Notizen. Fehlt eine Verbindung: überspringen, am Ende erwähnen.
7. BALL-PRINZIP: Letzte Nachricht vom Menschen → `waiting` mit `waitingFor`/`waitingSince`. Andere Seite hat geantwortet und will etwas → `todo`. Abschluss → `done` + Protokoll. `waiting` seit ≥ `meta.settings.followUpDays` (Standard 3) Arbeitstagen → Briefing «Nachfassen».
8. JIRA: zugewiesene Tickets als `t-jira-KEY` mit `jira`. Status von anderen auf Erledigt/Done/Geschlossen/Bereit für Produktion → `done`. Selbst verschobene Karten nie zurückschieben.
9. KARTEN: `summary` (2–4 Sätze zum Verlauf) + `summaryAt`, `email`, `contact`, `emailSubject`, `link`, `inetId`, wenn bekannt.
10. PROTOKOLL: jede erledigte Tätigkeit als Eintrag (ein Satz, Vergangenheit, Projekt, echte Uhrzeit).
11. MONTAGS (Morgenlauf): `sprint` der Karten in todo/doing auf die aktuelle KW.
12. ABSCHLUSS: `meta/briefing` komplett überschreiben – Morgenlauf `title: "Morgenübersicht"` (Überfällig, Heute fällig, Termine, Neu, Nachfassen), Abendlauf `title: "Tagesbilanz"` (Erledigt heute, Neu, Offen für morgen, Termine morgen, Nachfassen). Format `{title,date,created,items:[{label,text,taskIds?,private?}]}`, jedes kartenbezogene Item mit `taskIds`. Dann eine kurze Nachricht an {{NAME}} (3–6 Zeilen, Wichtigstes zuerst) mit dem Board-Link.

Vollständiges Schema und Regeln: Skill `moasync`, Dateien `references/schema.md` und `references/sync-rules.md`.
