# Gemeinde­energie­monitor

Echtzeit-Dashboard für die Eigenversorgung der 9 Mitgliedsgemeinden der **Samtgemeinde Dörpen** (Landkreis Emsland). Datenquelle: [WattMonitor EWE Netz](https://wattmonitor.ewe-netz.de).

**Live:** https://gemeindeenergiemonitor.vercel.app

---

## Features

- Eigenversorgungsgrad je Gemeinde (Wind, Solar, Biomasse, Wasserkraft)
- Verbrauchsstruktur (Gewerbe, Privat, Kommune)
- Sankey-Diagramm auf der Kartenrückseite (Flip-Animation)
- Automatische Aktualisierung alle 15 Minuten
- Responsive, mobiloptimiert

## Gemeinden

Dörpen · Dersum · Heede · Kluse · Lehe · Neubörger · Neulehe · Walchum · Wippingen

## Tech Stack

| Schicht | Technologie |
|---|---|
| Frontend | Vanilla HTML/CSS/JS, Inter Font |
| Backend | Vercel Serverless Function (Node.js) |
| Daten | WattMonitor EWE Netz API (15-Min-Snapshots) |
| Hosting | Vercel |

Die Serverless Function unter `api/getdata.js` fungiert als CORS-Proxy zur WattMonitor-API.
Sie reicht nur Abfragen für die neun Gemeinden weiter (Liste `ALLOWED_KEYS`; neue Gemeinde dort und in `index.html` eintragen) und hält Antworten eine Minute im Zwischenspeicher.

Tests: `node --test test/getdata.test.js`

## Lokal ausführen

```bash
# Python-Proxy-Server (kein Node nötig)
python3 doerpen_server.py
# → http://localhost:8742
```

## Deploy (Vercel)

1. Repo bei [vercel.com/new](https://vercel.com/new) importieren
2. Kein Build-Command, kein Framework – direkt deployen
3. Fertig

## Datenquelle

Die Daten stammen aus dem [WattMonitor](https://wattmonitor.ewe-netz.de) von EWE Netz GmbH. Es handelt sich um modellbasierte Schätzwerte (MaStR + Wetterdaten + Standardlastprofile), keine Echtzeitmessungen.

## Lizenz

AGPL-3.0 – siehe [LICENSE](LICENSE)

---

<p align="center">
  Made with ❤️ by<br><br>
  <a href="https://www.lilapixel.de">
    <img src="lilapixel-logo.png" alt="lilapixel" width="80">
  </a>
</p>

## Impressum

Dieses Projekt ist eine Eigenentwicklung von [lilapixel](https://www.lilapixel.de).  
Impressum: https://www.lilapixel.de/impressum

## Quellcode

https://github.com/thosor87/gemeindeenergiemonitor
