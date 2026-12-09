# Bauzettel Strang H – Häuser begehbar, nahtlos (H0: Prüfung zuerst)

Auftrag 2026-12-09-0448-h0 (Lauf H 4, 09.12.2026, 04:48), Okay „Ja, beide Stränge, 3 Tage“ (09.12., 00:00), Bezug 2026-12-09-0000-straenge. Plan: `mechaniken-plan.md`, Strang H (Entscheidung 09.12., 00:10 „nahtlos statt Blende“; Klarstellung 00:13: Häuser allgemein begehbar, Schießerei nur ein Beispiel). Niemand schaut zu: jede Wahl steht in `wahlen-h.md` (WH1 …, „entschieden nach Vorschlag, 09.–11.12., kippbar“).

## 0. Ausgangslage (gemessen 09.12.2026, 04:5x, Hauptfassung sha1 8f9b91cf0428)
- **Räume heute:** 8 (`art/karte3/innen/innen-daten.json`: Kesselhaus, Kneipe G2004, Lagerhalle H1 nahtlos; Laden L119, Altbau G503, Platte L1758_3, Garage, Keller mit Schnitt). Alle übrigen Häuser sind massive Körper.
- **Fenster als Öffnung:** 0. Fenster sind Bildfelder der Fassade (`RW` in `welt3.py`, Fassaden-Raster).
- **Soll aus dem Spiel gezogen** (`tools/karte3/h0_soll.cjs` → `art/karte3/h-innen/soll.json`, liest `window.__raster.koerper` und `D.haus` der echten Hauptfassung, F58): **4 103 Hauskörper mit Raster** (altbau 1 793, kern 1 375, einfach 432, mitte 328, platte 100, halle 41, hinterhaus 30, schuppen 4), 6 833 Wände mit Raster (Straße 6 301, Durchfahrt 272, Hof 257, Brand 3). Achsen im Erdgeschoss: F 22 358, T 3 466, B 2 869, E 1 982, L 416, S 376, W 272, H 27. Obergeschoss-Felder mit Fenster (`*_og0…7`, `rp_og`) gegenüber blinden (`*_wand`).
- Geschosse je Körper: 1 bis 11 (meist 4 und 5).

## 1. Verbindungsplan (womit verbunden, was nie passieren darf, wie gemessen)
| Verbindung | Weg | Nie passieren darf | Messung |
|---|---|---|---|
| Fassaden-Raster (`RW`, welt3.py) → Erzeuger | der Erzeuger liest dieselben Achsen (`__raster.koerper`, im Test aus `soll.json`, im Spiel aus dem Objekt selbst) | Fenster innen an anderer Stelle als außen; Erzeuger rechnet das Raster nach und weicht ab | HI2: jede Fenster-Achse hat innen eine Öffnung, Mitte ±5 cm, Höhe im Band der Achse |
| Haus- und Ladentüren (Rollen T, H, L) → Raum | Tür-Achse = Öffnung; hinter ihr ein Raum im Erdgeschoss | Tür führt in die Wand, in den Boden oder in einen Raum auf anderer Höhe | HI1 |
| Erzeuger → Motor (H1, nicht H0) | `boden`, `frei`, `strahl` wie `innen.js`; Motor fragt, Erzeuger ändert den Motor nie | Ergebnis hängt von Bildrate oder Reihenfolge ab; Haus sieht beim zweiten Besuch anders aus | HI6 fest aus Haus-Nummer |
| Erzeuger → Kerne (H5) | eine Schnittstelle Sicht/Schuss: `strahl(a, b)` | Strahl geht durch Wand oder bleibt am Glas hängen | HI2, HI3 |
| Erzeuger → Wege drinnen | Böden, Treppen | Loch im Boden; Geschoss ohne Weg | HI4, HI5 |

## 2. Was gebaut wird (H0)
1. **Soll-Werkzeug** `tools/karte3/h0_soll.cjs` (Playwright, liest das gebaute Spiel) → `art/karte3/h-innen/soll.json`.
2. **Prüfung** `test/k3-haeuser-innen.cjs <soll.json> [--erzeuger <modul>] [--stichprobe N] [--gegenprobe]` gegen die Schnittstelle des künftigen Erzeugers `src/k3/innen_gen.js` (H1):
   - `const G = K3.InnenGen.erstelle(soll)`; `G.haus(nr)` → `{nr, raeume:[{id, geschoss, y, poly}], oeffnungen:[{art:'tuer'|'fenster', c:[x,z], b, y0, y1}]}`
   - `G.boden(nr, x, z, y)` → höchster Boden höchstens 0,45 m über `y` (Stufe), sonst `null`
   - `G.frei(nr, x, z, y, r)` → Figur mit Radius `r` kann hier stehen (Wände, Möbel)
   - `G.strahl(nr, [x,y,z], [x,y,z])` → kein Körper des Hauses hält den Strahl auf (Glas zählt als offen; „zerbrechlich“ ist ein Zustand, H1b)
3. **Muster-Erzeuger** `test/lib/h0-muster.cjs` (nur Prüfmittel, nicht das Spiel): ein Raum je Geschoss auf dem Grundriss, Öffnungen aus dem Soll, gerade Treppe hinter der Haustür. Er zeigt, dass die Prüfung grün werden **kann**; seine Mutationen sind die Gegenproben.

## 3. Prüfungen (Regeln)
| Nr | Was unbemerkt falsch sein kann | Messung | Ausgangswert |
|---|---|---|---|
| HI1 | Tür führt nirgendwohin | jede Tür-Achse (T, H, L): Öffnung `tuer` mit Mitte ±5 cm auf der Achse; 0,9 m hinter ihr Boden auf Türhöhe ±0,3 m in einem Raum des Erdgeschosses; Strahl außen 0,9 m → innen 0,9 m auf 1 m Höhe frei | rot (kein Erzeuger), Räume heute 8 |
| HI2 | Fenster innen woanders als außen | jede Fenster-Achse (Erdgeschoss F, S; Obergeschoss mit Fensterfeld): Öffnung `fenster`, Mitte ±5 cm, `y0`/`y1` im Band der Achse (±5 cm), Höhe ≥ 0,6 m; Strahl durch die Mitte frei | 0 Fenster als Öffnung |
| HI3 | Wand lässt durch | Strahl an jeder Achsgrenze und durch die Mitte jeder Achse B, E, W auf halber Geschosshöhe: gesperrt; Figur auf der Wandlinie nicht `frei` | rot |
| HI4 | Loch im Boden, Fall | je Raum Raster 0,25 m (0,3 m vom Rand): `boden` liefert den Boden des Raums (±2 cm) | rot |
| HI5 | Geschoss ohne Weg | Flutung ab 0,9 m hinter der Haustür (Raster 0,25 m, Schritt nur auf `frei`, Höhenwechsel ≤ 0,45 m): erreicht jeden Raum und jedes Geschoss des Körpers | rot |
| HI6 | Haus sieht beim zweiten Besuch anders aus | `haus(nr)` zweimal, und in anderer Reihenfolge erzeugt: gleich | rot |
Gegenproben (am Muster, je eine muss rot werden): Fenster 6 cm versetzt (HI2), Glas hält den Strahl (HI2), Tür fehlt (HI1), Strahl geht durch Wände (HI3), Loch im Boden (HI4), Treppe fehlt (HI5), Zufall im Erzeuger (HI6).

## 4. Was nicht dazugehört
Der Erzeuger selbst (H1), Fenster im Motor (H1b), Läden (H2), Möbel (H3), Einbindung (H4/H5), Leistung (H6). Keine Karten- oder Generatoränderung, `welt_motor.html`, `fahren.js`, `alt/` unverändert, keine Bilder (0 von 5 im Bereich H0), keine Namen.

## 5. Grenzen und Risiken
- Das Soll gilt nur für Wände **mit Raster** (Straße, Durchfahrt, Hof, Brand, wo `RW` sie zeichnet). Hofwände ohne Raster haben heute kein Soll-Fenster (WH2).
- Die Breite der Öffnung steht nicht in den Daten (das Fenster ist ein Bildfeld); geprüft wird Mitte und Höhenband, nicht die Breite (WH3).
- Der Muster-Erzeuger besteht nicht an jedem Haus (gerade Treppe braucht Tiefe); die Gegenproben laufen an Häusern, an denen das Muster grün ist. Sie zeigen, dass die Prüfung anschlägt – nicht, dass alle Häuser baubar sind.
- Tests ohne Grafikkarte: nur Rechnung; Aussehen und flüssiges Laufen prüft der Projektinhaber.

## Quellen
- `docs/plan/mechaniken-plan.md` Strang H (Stand 09.12.2026, gelesen 04:5x): Wortlaut, nahtlos, Umkreis 60 m, H0 „jedes Fenster des Rasters ist innen eine Öffnung an derselben Stelle (±5 cm)“.
- `docs/plan/strang-lauf.md` Punkt 7 (Prüfung zuerst, Ausgangswert, Gegenproben) und 8 (Grenzen) – Stand 09.12.2026.
- `docs/plan/bauzettel-innen-ab.md` (Spur E: Kern-Schnittstelle `boden`/`blockiert`/`sichtFrei`, Wege mit eigenem Gänger, Fensterblick) – Stand 30.11.2026.
- `docs/plan/architektur.md` 5a (Grundriss-Vorlagen, Stellflächen, Fensterblick) – Stand 18.11.2026.
- `docs/plan/bauzettel-raster.md` (Achsen, Rollen F/T/L/S/D/B/E, Erdgeschoss-Zonen, Obergeschosse je Geschoss wiederholt) – Stand 07.12.2026.
- `docs/plan/pruefer-vorlage.md` (zweiter Prüfer, Befunde sind Fehler).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 04:5x)
1. `window.__raster.koerper` enthält nach dem Laden alle Körper mit Raster (nicht nur sichtbare): geprüft, 4 103 Körper, `D.haus` 8 142 Einträge – `RW` läuft beim Aufbau für jedes Haus einmal.
2. Achsmitte `c` liegt auf der Wandlinie `p[i] → p[i+1]` von `D.haus`: wird in HI2 mitgeprüft (Abstand ≤ 5 cm, sonst Datenfehler gemeldet, nicht Erzeugerfehler).
3. Obergeschoss-Feld ist ein Fenster, wenn sein Schlüssel nicht auf `_wand` endet: geprüft an `grundteile.json` (`og_wand` = `ri_wand`, `k_wand`, `e_wand`, `p_wand`), alle übrigen `*_og0…7` und `rp_og` zeigen Fenster.
4. Erdgeschoss-Band einer Fensterachse: `z + so` bis `z + eg − ge` (so, ge aus `RW`); Obergeschoss j: `z + eg + (j−1)·og` bis `+ og` – gelesen in `RW`.
5. Rollen: T Haustür, H Haustür in Ladenzeile, L Ladenfront (Tür), S Schaufenster, F Fenster, B Mauerstück, E Eckpfeiler, W glatte Wand an der Durchfahrt, D Durchfahrt (kein Raum, sondern Weg in den Hof) – `bauzettel-raster.md` 1 und 128.
