# THE BLOCK – Bauzettel Welt ausbauen, Runde 1: Sonderbauten (Lieferung C) – Entwurf zum Okay (18.11.2026)

Auftrag 2026-11-18-1654: „… lass mal weiter generieren und welt ausbauen“. **Nicht gebaut.** Fahrplan Schritt 4 (`fahrplan.md`): „Sonderbauten und Orte (Lieferung C) … jeder Ort hat Körper, Name, Art“.

## 1. Was es heute gibt (nachgesehen 18.11., 16:56–17:00)
| Sonderfläche (`art/karte3/lage.json`) | Viertel | Größe | Gedachtes Vorbild (dort notiert) |
|---|---|---|---|
| Rathaus | Altstadt | 46 × 48 m | Backstein-Rathaus der Hansestadt, Laubengang zum Markt, Innenhof |
| Kirche mit Kirchhof | Altstadt | 100 × 90 m | Hauptkirche einer Hansestadt, Backstein, Kirchhof ringsum |
| Museum | Altstadt | 80 × 70 m | Stadtmuseum in einem alten Kloster, Hof mit Mauer |
| Hospital (Stift) | Altstadt | 80 × 90 m | Heiligen-Geist-Hospital: Kirche, Wohnflügel um einen Hof |
| Flohmarkt | Altstadt | 65 × 60 m | Hof an einem alten Speicher an der Kaistraße |
| ehemalige Kaserne | Ostvorstadt | 180 × 450 m | Kaiserzeit, Mauer, Tor an der Oststraße, Exerzierplatz |
| Krankenhaus | Nordvorstadt | 195 × 240 m | Bezirkskrankenhaus in Pavillons, Park dazwischen |
| ehemalige Fabrik | Nordvorstadt | 160 × 145 m | Backsteinfabrik um 1900, Sheddach-Hallen, Schornstein, Hof mit Gleisrest |

- Auf den Sonderflächen steht heute **kein Körper**: in `art/karte3/stadt-haeuser/haeuser.json` (5 647 Körper) gibt es keinen Bausatz für Sonderbauten; im Spiel sind es rötliche Flächen. Das Kesselhaus hat 8 Körper (Art `kesselhaus`). Der Bahnhof ist nur ein Ort (Punkt) in `lage.json`; einen Bausatz „Bahnhof“ gibt es nicht.
- Eine Formregel für Sonderbauten fehlt: SB11 (`stadtbau-regeln.md`) legt nur Lage und Größe der Flächen fest, nicht die Bauten.

## 2. Vorschlag
1. **Vorbilder zuerst** (Regel „Vorbild zuerst“, F45): je Bau ein echtes Vorbild mit Grundriss, Höhe und Dachform suchen, mit Maßstab vermessen und in `art/vorbilder/` ablegen. Kandidaten (**nicht geprüft**, nur Suchrichtung): Rathaus Stralsund; Marienkirche Rostock oder Nikolaikirche Stralsund; Katharinenkloster Stralsund oder St.-Annen-Kloster Lübeck; Heiligen-Geist-Hospital Lübeck; Speicher am Hafen mit Hof; eine Kaserne der Kaiserzeit mit Mannschaftsblöcken um den Exerzierplatz; ein Krankenhaus im Pavillonsystem (z. B. Hamburg-Eppendorf); eine Backsteinfabrik mit Sheddach; ein mittelgroßes Bahnhofsgebäude.
2. **Neue Regel SB17 „Sonderbauten nach Vorbild“** in `stadtbau-regeln.md`, zum Okay: Grundform, Höhe, Dach, Hof, Mauer und Tor je Bau aus seinem Vorbild, auf die Fläche gesetzt.
3. **Bauen als Rohbau-Körper** wie die Häuser (Kästen, Satteldach, Sheddach, Turm, Mauer mit Tor, Hof frei), flache Farben, **keine Bilder** (0 fal). Jeder Ort bekommt Name und Art in den Daten (für spätere Spielsysteme).
4. **Prüfung vorher** (`pruef_sonder.py`, Ausgangswert: heute 0 von 8 Flächen bebaut): S1 Körper nur auf der Fläche, nicht auf Gehweg oder Straße; S2 jeder Bau mit Tor oder Eingang zur Straße, begehbar; S3 Grundmaße und Höhe höchstens ±20 % neben dem Vorbild (im Maßstab der Fläche); S4 Höfe frei und erreichbar; S5 Sturzkarte 0, Ladetest. Gegenprobe je Prüfung.
5. **Probe** = alle 8 Flächen plus Bahnhof (es sind ohnehin nur neun), je mit Vorbild daneben; zweiter Prüfer; Okay; dann in die Spieldatei. Sprungpunkte „Test: Sonderbau – …“.

**Nicht in Runde 1:** Innenräume, Läden (gibt es als Lage), Bäume, Straßenmöbel, Ampelmasten, Bilder.

## 3. Danach (Vorschlag zur Reihenfolge)
- **Runde 2 – Straßenraum** (Fahrplan Schritt 5): echte Ampelmasten statt Platzhalter, Haltelinien, Zebrastreifen, Parkstreifen sichtbar, Schilder; Vorbild StVO/Richtlinien, vorher Recherche.
- **Runde 3 – Grün und Straßenmöbel:** Bäume an Straßen und in Parks, Laternen, Bänke, Plätze füllen.

## 4. Fragen an den Projektinhaber
1. Okay zu Runde 1 (Sonderbauten zuerst) – oder lieber zuerst Straßenraum oder Grün?
2. Bahnhof mit in Runde 1?

## Quellen
- Fahrplan Schritt 4: `fahrplan.md` (Fassung 2, Stand 17.11.).
- Sonderflächen, Größen und gedachte Vorbilder: `art/karte3/lage.json` (Stand 18.11., gelesen 16:58).
- SB11 Sonderflächen: `stadtbau-regeln.md` (Fassung 14, Stand 17.11.).
- Entscheidung „Sonderflächen bis Lieferung C: Platzhalter-Körper“: `entscheidungen.md` (17.11.).
- Vorbild-Kandidaten in Abschnitt 2: **aus dem Gedächtnis**, nicht recherchiert.

## Annahmen
- Auf den Sonderflächen steht kein Körper – geprüft an `haeuser.json` (Liste der Bausätze, kein Sonderbau). Ob dort heute Platzhalter-Körper im Spiel stehen (Entscheidung 17.11.), ist **nicht geprüft**; die Übergabe nennt rötliche Flächen.
- Es gibt keinen Bahnhofskörper – geprüft an der Liste der Bausätze; die Bahnanlage selbst (Gleise, Bahnsteige) ist nicht angesehen.
- Neun Bauten als Probe sind schnell genug zu prüfen – Annahme, die Dauer ist nicht gemessen.
