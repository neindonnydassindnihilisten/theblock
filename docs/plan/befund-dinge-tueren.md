# Befund: Dinge stehen in Türen (gemeldet 09.12.2026, 13:39, Bildschirmfoto vom Mac)

**Wortlaut des Projektinhabers:** „manchmal sind solche dinge noch komisch platziert. das soll ein container sein, ist aber direkt im eingang drin. Die bankautomaten auch. Ist komisch platziert und teilweise garnicht erkennbar durch das Design des Codes“

**Stand:** beantwortet, nicht behoben (Regel 3, F50). Als Paket **H1d** in `mechaniken-plan.md` (Strang H) und `kurzstand-h.md` eingetragen. **Okay 09.12.2026, 13:43 (Karte, Wahl des Projektinhabers): „Okay, H1d vor H2a Rest“** – der nächste H-Lauf baut H1d vor H2a Rest; Wortlaut ins Feld `okay` des Auftrags.

## Ursache (bis zur Zeile nachgewiesen, gemessen 09.12., 13:4x)
1. Der Türpunkt im Gehwegnetz ist **die Tür selbst**: `tools/karte3/gehwege3.py:124–129` legt für jedes Haus `punkt(*t)` an der Türkoordinate des Körpers an, und `tueren[haus]` zeigt auf diesen Punkt.
2. Diesen Punkt übernehmen die Dinge unverändert:
   - Tonnen: `tools/karte3/fund_daten.py:27` (Altbau) und `:30` (Platte) mit `x, y = P[T[haus]]`.
   - Geldautomaten: `tools/karte3/geld_orte.py:28` mit `q = P[T[haus]]`. Das ist die erste Tür des Hauses, nicht unbedingt die Tür der Bank.
   - Container: `tools/karte3/fund_daten.py:36` nimmt den Punkt aus `npc-daten.json` (Tür im Gehwegnetz), sonst die Ladentür.
   - Sperrmüll: `src/k3/fund.js:113` steht auf der Tonne des Hauses und wird in `ausbau_a_probe.js:266` nur 0,9 m in x verschoben, ohne Rücksicht auf die Fassade.
3. Gezeichnet wird mittig auf diesem Punkt: `tools/karte3/ausbau_a_probe.js:267`.
   - Tonne: 0,35 × 0,35 × 0,9 m, grau.
   - Container: 0,9 × 0,6 × 1,4 m, blau.
4. Warum es jetzt auffällt (Annahme, nicht im Bild nachgeprüft): Bis H1c war die Tür eine geschlossene Wand, und der Kasten steckte zur Hälfte in der Fassade. Seit H1c und H1b ist der Eingang ein offenes Loch, und der Kasten steht mitten darin.

## Messung (Ausgangswert, Daten des Stands a4d0964)
Gemessen wurde der Abstand zur nächsten Tür (Körper- und Ladentüren aus `haeuser.json` und `laeden.json`):

| Ding | Anzahl | höchstens 0,3 m von einer Tür | höchstens 1,5 m von einer Tür |
|---|---|---|---|
| Tonnen | 3 277 | 3 277 | 3 277 |
| Geldautomaten | 47 | 47 | 47 |
| Container | 33 | 0 | 19 |

Nicht geprüft:
- Wo die Geldautomaten in der Spieldatei als Körper gezeichnet werden. `geld_probe.js` nennt sie „unsichtbar“; eine Zeichenstelle habe ich nicht gefunden.
- Haltestellen-Automaten und Telefonzellen.

## Vorschlag Paket H1d „Dinge frei von Türen“ (nach Okay)
1. **Prüfung zuerst** `test/k3-dinge-frei.cjs` über **alle** Dinge an der Straße: Tonnen, Container, Sperrmüll, Geldautomaten, Haltestellen-Automaten, Telefonzellen, Schilder und Masten, Möbel der Proben.
   - Regel D1: Kein Ding steht in einem Freiraum von Türbreite + 0,5 m je Seite und 1,5 m Tiefe vor einer Tür oder Ladentür.
   - Regel D2: Kein Ding steht vor einem Fenster oder Schaufenster, das bis zum Boden reicht.
   - Regel D3: Kein Ding steckt in einem Hauskörper.
   - Regel D4: Kein Ding steht auf der Fahrbahn.
   - Regel D5: Auf dem Gehweg bleibt neben dem Ding mindestens 1,2 m frei.
   - Ausgangswert ist die Tabelle oben. Dazu Gegenproben: ein Ding zurück in die Tür, ein Ding in die Wand, ein Ding auf die Fahrbahn.
2. **Neue Lage aus einer Regel** (Vorbild: Mülltonnen und Container stehen in echt neben dem Eingang an der Wand oder im Hof, Geldautomaten in der Fassade neben der Bankentür):
   - Tonne und Sperrmüll: 1,0–1,5 m seitlich der Haustür, 0,3 m vor der Fassade.
   - Container: an der Seitenwand oder im Hof des Betriebs, sonst seitlich.
   - Geldautomat: in der Fassade der Bank selbst (deren Ladentür), 1,0 m neben der Tür.
   - Der Platz zum Benutzen (Gehwegpunkt, Fundament-Platz) bleibt davor. Die Handlungen „durchwühlen“ und „abheben“ lesen weiter den Platz, nicht den Kasten.
3. Daten neu (`fund_daten.py`, `geld_orte.py`). Karte, Generator, `welt_motor.html` und `fahren.js` bleiben unberührt.
4. Sprungpunkt „Test: Dinge an der Tür“ an der Stelle des Bildschirmfotos und an einem Geldautomaten.

## Darstellung (Klotz statt Bild) – gehört zu Strang M
„teilweise garnicht erkennbar durch das Design des Codes“: Die Dinge sind einfarbige Kästen aus den Proben (`ausbau_a_probe.js:262–267`, Platzhalter). Erkennbare Formen oder Bilder dafür sind Sache von Strang M (Hinweis dort in `mechaniken-plan.md`, Strang M). Vorschlag dafür:
- Erst als Formen aus mehreren Kästen (Tonne mit Deckel, Container mit Klappen, Automat mit Bildschirm), mit Farben nach Referenz.
- Dann Bilder nach Plan 4a.
- Höchstens 5 fal-Bilder je Bereich.
