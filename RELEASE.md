# Release v1.0.0 – 2026-05-06

Erste öffentliche Version des Gemeinde­energie­monitors für die Samtgemeinde Dörpen.

## Highlights

**Flip-Kacheln** – Vorderseite zeigt kompakt Eigenversorgungsgrad, erzeugte und verbrauchte Leistung sowie Netzeinspeisung/-bezug. Klick dreht die Kachel um und zeigt ein Sankey-Diagramm mit dem vollständigen Energiefluss von den Erzeugungsquellen zu den Verbrauchssektoren.

**Echtzeit-Daten** – Automatische Aktualisierung alle 15 Minuten direkt aus dem WattMonitor von EWE Netz. Der Zeitstempel zeigt, von wann die aktuell angezeigten Daten stammen.

**Alle 9 Gemeinden** – Dörpen, Dersum, Heede, Kluse, Lehe, Neubörger, Neulehe, Walchum, Wippingen auf einen Blick, sortiert nach Eigenversorgungsgrad.

## Deployment

https://gemeindeenergiemonitor.vercel.app

## Bekannte Einschränkungen

- Daten sind modellbasierte Schätzwerte (keine Echtzeitmessungen)
- EWE Netz veröffentlicht Snapshots mit einigen Minuten Verzögerung
- WhatsApp-Linkvorschau zeigt nur Text (kein Vorschaubild)
