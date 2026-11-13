# THE BLOCK – „Der Block": Stand der Karte (Fassung 2, 11.11.2026, 23:40)

Ersetzt den Stand V71 vollständig. Dieses Dokument sagt, **was heute im Spiel liegt** und **was als Nächstes kommt**. Regeln stehen woanders: `the-block-kartenregeln.md`, `the-block-strassenbau.md`, `the-block-verbindungen-karte2.md`.

## 1. Was heute im Spiel liegt (V81) – Karte 1
- Erzeugt mit `tools/stadtgen.py` aus der Beschreibung `tools/stadt_derblock.py`, geprüft mit `tools/stadt_pruef.py` (30 Regeln, 0 Fehler).
- **512 × 512 Felder, flach.** 502 Gebäude; Straßengerüst mit 74 Kreuzungsknoten und 106 Kanten; 8 × 8 Kacheln.
- Die Karte liefert: Boden, Sperren, Fahrspuren, Haus-Vielecke (Wahrheit für Bild und Kollision), Netz mit Klassen, Übergänge, Haltestellen, Gebäudedaten, Ecken, Parkplätze, Kacheln und Anschlüsse am Rand.
- Verkehr auf Spuren mit Vorfahrtsregeln und Ampeln; Hochbahn; Durchfahrten unter dem Bahndamm (Test `test/unterfuehrung.cjs`).
- Draufsicht und Ego-Sicht.

Gesichert als Preset **`der-block-v81`** (gesperrt; `python3 tools/preset.py list`).

**Karte 1 ist eine Übergangskarte.** Sie hat keine Höhe, keine Zonen nach Charakter, keine Architektur-Maße, kein Kesselhaus und keinen der besonderen Orte. Sie wird nicht weiter ausgebaut.

## 2. Was kommt – Karte 2
Frisch erzeugt nach Gesamtplan Phase 1:
- 768 × 768 Felder (2,3 km), echte Höhe mit Steilstücken (Strom 0 m bis Platte 30–45 m).
- Sieben Viertel: Platte, Mitte, Ostkreuz, Kanalviertel, Feld, Hörma und Söhne (altes Werksgelände mit Kesselhaus), Hafenrand und Schlachthof.
- Zonen nach Charakter, 900 benannte Personen, zwei Crews und die Bäckerei-Kette.
- Häuser nach Architektur-Baukasten; besondere Orte nach `the-block-verbindungen-karte2.md` 9.6.
- Reihenfolge: Generator und Prüfer umbauen → Pläne zeigen (Höhe, Zonen, Netz, Orte) → Abnahme → Bilder → neuer Motor.

## 3. Was mit dem neuen Motor herausgenommen wird (Entscheidung „Rausnehmen")
Alte Stadt (Beton City), Kiez-Probe, Level-Editor, der alte Generator `tools/block.py` mit `tools/block_pruef.py`, die alte Karte `art/block/block_v76.json`.

## 4. Geschichte der Karte in Kurzform
- V68–V71: erste Fassung nach GTA-2-Vorbild, 11 Viertel, alter Generator.
- V76: neuer Verkehr auf Spuren.
- V77: neuer Generator als Graph, sechs Viertel nach Vorlage Hamburg.
- V79: Bahndamm an Straßen unterbrochen, Regel S12b.
- V80: Kacheln und Anschlüsse.
- V81: Umschauen im Auto.
