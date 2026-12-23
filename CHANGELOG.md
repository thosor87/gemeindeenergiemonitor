# Changelog

## [Unreleased]

### Security
- Härtung des Proxys `api/getdata.js`: Eingaben werden geprüft, es gehen nur noch die erwarteten Felder für die neun Gemeinden weiter, Antworten liegen eine Minute im Zwischenspeicher, Fehler antworten genau einmal und ohne interne Meldungen. Wächtertests in `test/getdata.test.js`.

### Changed
- Neues Zeichen im LILAPIXEL-Digital-Stil (Digital-Grün mit gelbem Akzent) als Favicon, Apple-Touch-Icon, App-Icons (Manifest) und im Seitenkopf

## [1.0.1] – 2026-12-07

### Fixed
- Keine Daten mehr: WattMonitor-API erwartet jetzt `{ municipalityKey, communes }` statt des nackten Gemeindeschlüssels im Request-Body

## [1.0.0] – 2026-05-06

### Added
- Dashboard mit 9 Kacheln für alle Gemeinden der Samtgemeinde Dörpen
- Eigenversorgungs-Ring (SVG, Prozent-Label inline)
- Aquarell-inspirierter Hintergrund (CSS-Gradients, WattMonitor-Farbpalette)
- Flip-Animation: Vorderseite Übersicht, Rückseite Detailansicht
- Sankey-Diagramm auf der Rückseite (Erzeugungsquellen → Verbrauchssektoren)
- Erzeugungsmix: Wind, Solar, Biomasse, Wasserkraft (gestapelter Balken)
- Verbrauchsstruktur: Gewerbe, Privat, Kommune (gestapelter Balken)
- Sortierung nach Eigenversorgungsgrad (höchster zuerst)
- Automatische Aktualisierung alle 15 Minuten
- Klick auf Kachel → Flip; Klick auf Gemeindenamen → WattMonitor
- Vercel Serverless Function als CORS-Proxy (`api/getdata.js`)
- Favicon (`favicon.svg`, grünes Badge mit ⚡)
- Open Graph Meta-Tags (Titel, Beschreibung) für Link-Vorschauen
- Responsives Grid-Layout
