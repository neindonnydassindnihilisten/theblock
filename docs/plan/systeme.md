# THE BLOCK – Überblick aller Systeme auf Karte 3 (Fassung 3, 18.11.2026; Auftrag 2026-11-18-1155)

Ersetzt Fassung 2 vom 17.11. (steht in git). Fassung 2 sagte „kein Spielsystem läuft auf Karte 3“ – seit der Nacht zum 18.11. laufen die ersten als Rohbau.

**Grundlage ist Karte 3.** Karte 2 mit ihrer Welt, dem Welt-Kit, dem Verkehr und der Fahr-Grundform ist eingefroren und nur noch Erfahrung – so wie das alte Spiel in `alt/`.

## 1. Das Bild in fünf Sätzen
1. **Karte 3** ist eine fast flache ostdeutsche Hafenstadt aus dem Generator: 768 × 768 Felder zu 3 m, 19 Gebiete, Straßen als Linien, Blöcke und Grundstücke als genaue Vielecke.
2. Gebaut und spielbar ist der **Rohbau mit Häusern**: Gelände, Wasser, Bahn, Straßen, Plätze, rund 3 300 Grundstücke, 3 493 Häuser, 342 Läden und Betriebe; Figur, vier Sichten (oben, Schulter, Brust, Flug), Kollision.
3. **Seit dem 18.11. laufen als Rohbau:** das Fundament (fester Spielschritt, Uhr, Zufall, Ereignisse, Plätze), Verkehr mit Ampeln (als Platzhalter) und Parken, Fußgänger auf dem Gehwegnetz, Fahren eines Kleinwagens; 2 490 Benannte mit Tagesplan rechnen, sind aber noch nicht zu sehen. Alle Wahlen dazu sind „nach Vorschlag“ und kippbar (`bauzettel-simulation-k3.md`, `bauzettel-fahren-k3.md`).
4. **Noch Erfahrung und Plan:** Rollen, Erinnerung, Polizei, Wirtschaft, Immobilien, Bausystem, Gänge und Schaden beim Fahren, Bus und Straßenbahn.
5. **Als Nächstes:** das Gefühl beim Fahren prüft der Projektinhaber; danach Gamedesign (Ideen-Durchgang `erfahrungen.md` Abschnitt 23) oder Sonderbauten (Lieferung C).

## 2. Zeichen
| Zeichen | Bedeutung |
|---|---|
| **K3 ✔** | für Karte 3 gebaut und gemessen oder abgenommen |
| **K3 ◐** | für Karte 3 gebaut, aber Rohbau, Vorschlag oder mit offenen Befunden |
| **K2** | gibt es nur für Karte 2 – Erfahrung, wird für Karte 3 neu gebaut oder angepasst |
| **ALT** | nur im alten Spiel (`alt/`) |
| **PLAN** | steht nur als Doc |
| **–** | gibt es nicht |

## 3. Alle Systeme nach den sechs Schichten des Gesamtplans

### Schicht 1 – Daten
| System | Stand | Wo | Für Karte 3 |
|---|---|---|---|
| Fahrzeuge (Modelle, Maße, Anteile) | K2, von der Karte unabhängig | `daten/fahrzeuge.json` | brauchbar, sobald es Verkehr gibt |
| Belegung der Straßen nach Uhrzeit | **K2** | `art/karte2/belegung.json` | hängt an den Zonen von Karte 2 – neu für Karte 3 |
| Figuren-Typen | PLAN/Daten | `daten/typen.json` | Zuordnung zu Vierteln ist Karte 2 |
| Preise, Löhne (D-Mark); Tabellen des alten Spiels | Erfahrung | `daten/preise.json`, `daten/erfahrung-altes-spiel.json` | unabhängig von der Karte |
| Datenschicht (eine Stelle, Prüfung beim Laden) | **K3 ◐** (18.11. nachts) | `src/k3/fundament.js` (`Daten`) | noch keine Tabelle angeschlossen |
| Bevölkerung: Zahlen je Haus, 2 490 Benannte mit Tagesplan | **K3 ◐** (18.11. nachts, nur Daten) | `tools/karte3/bevoelkerung3.py` → `art/karte3/bevoelkerung.json` | Prüfer B1–B12 ohne Befund; `src/k3/leute.js` rechnet Orte (Test `k3-leute.cjs`), im Spiel noch nicht zu sehen |

### Schicht 2 – Karte
| System | Stand | Wo |
|---|---|---|
| Lageplan: Wasser, Bahn, 19 Gebiete, Hauptstraßen, Sonderflächen, Höhe | **K3 ✔** | `tools/karte3/lage.py` → `art/karte3/lage.json` |
| Hauptnetz, Nebenstraßen, Blöcke, Kreisverkehr, Wendekreise | **K3 ✔** | `gen.py`, `netz.py` → `art/karte3/karte.json` |
| Geometrie: Straßenraum, Blöcke (L1), Grundstücke (L2), Boden und Felder daraus (L3) | **K3 ✔** | `geo_raum.py`, `geo_bloecke.py`, `geo_teilung2.py`, `geo_karte.py` → `art/karte3/geo/stand-l2.json`, `art/karte3/l3/` |
| Grundstücke von Hand, Höfe, Durchfahrten | **K3 ✔** (72 Blöcke) | `hand_editor.py` → `dist/grundstuecke-editor.html`; `hand_uebernehmen.py`; `art/karte3/geo/hand.json` |
| Wasser: Kai, Ufer glatt, Brücke, Wehr | **K3 ✔** | `geo_karte.ufer_glatt`, `welt3.py` |
| Häuser | **K3 ◐** Stadt (18.11.; 44 + 45 Befunde offen, siehe `art/karte3/stadt-haeuser/pruefung.txt`) | `tools/karte3/haeuser.py`, `tools/karte3/stadt.py` |
| Läden und Betriebe (Lage, Namen) | **K3 ◐** (342 Läden, Prüfung L1–L22 ohne Befund) | `tools/karte3/laeden.py` |
| Sonderbauten, Läden, Orte mit Art und Besitzer, Bäume, Zäune | **PLAN** | Lieferung C; `bauzettel-laeden-karte3.md` (Fragen offen) |
| Spurnetz, Ampeln (Phasen), Parkplätze am Bordstein | **K3 ◐** (18.11. nachts; V4: 10 enge Bögen, V5b: 91 Vorfahrten nach Nummer) | `tools/karte3/spurnetz3.py` → `art/karte3/spurnetz.json`; Prüfer `pruef_spurnetz3.py` |
| Gehwegnetz mit Übergängen (Ampel-Übergänge mit Phase) und Türen | **K3 ◐** (18.11. nachts, nur Daten) | `tools/karte3/gehwege3.py` → `art/karte3/gehwege.json`; Prüfer `pruef_gehwege3.py` ohne Befund | Fußgänger laufen darauf (`src/k3/fuss.js`, Test `k3-fuss.cjs`), als Puppen in der Spieldatei |
| Haltestellen, Straßenbahn | **–** für Karte 3 | |
| Kaufbare Grundstücke, Reviere, Treffpunkte, Bewohner je Haus | **–** für Karte 3 | Orte und Zahlen in den System-Docs sind Karte 2 |
| Karte 2 (Entwürfe 12–16, Generator, Prüfer, Editor) | **K2** eingefroren | `presets/`, `tools/stadtgen.py` |

### Schicht 3 – Motor
| System | Stand | Bemerkung |
|---|---|---|
| Welt in 3D aus der Karte: Gelände, Boden aus Vielecken, Körper mit Kollision, Brücken | **K3 ✔** (Rohbau) | `tools/karte3/welt3.py` + `tools/welt_motor.html` (der Motor ist derselbe wie für Karte 2) → `dist/der-block-karte3.html` |
| Figur, Laufen, Springen, drei Kameras, Karte (M), Sprungpunkte „Test: …“ | **K3 ✔** | |
| Im flachen Wasser laufen, schwimmen | **PLAN** | `bauzettel-wasser-laufen-schwimmen.md`; Treppen und Leitern fehlen auf der Karte |
| Fester Spielschritt, Uhr, Zufall, Ereignisse, Plätze, Reihenfolge | **K3 ◐** (18.11. nachts, Test F1–F9) | `src/k3/fundament.js`; im Motor bisher nur für den Verkehr |
| Vorräte, Kacheln, Detailstufen, Speichern | **–** | Fundament |
| Grenzen gemessen | **–** für Karte 3 | Karte 3 bekommt rund 3 200 Häuser (Karte 2: 1 296); flüssig laufen prüft der Projektinhaber |

### Schicht 4 – Systeme
| System | Karte 3 | Erfahrung | Plan-Doc (Orte und Zahlen darin: Karte 2) |
|---|---|---|---|
| Fahren (Spieler) | **K3 ◐** (18.11., 14:04): Fahrphysik des alten Spiels übertragen (Rostlaube, Gänge 1/2/3/R, Drift, Stoß), fester Schritt, ohne Nitro und Schaden | `src/k3/fahren.js`, `bauzettel-fahren-k3.md`; Tests `k3-fahren.cjs`, `k3-fahren-welt.cjs` – offen: Gänge, Schaden, weitere Wagen (ALT, Studie R18) |
| Verkehr | **K3 ◐** (18.11. nachts: Rechenkern neu, Blase um den Spieler, in der Spieldatei als Kästen) | K2 Rechenkern `src/v2/verkehr2.js` (Erfahrung) | `bauzettel-simulation-k3.md`, `verkehr.md` |
| Straßenbahn, Bus, Taxi | **–** | ALT | `verkehr.md` (dort noch Hochbahn) |
| Passanten, benannte Personen | **–** | K2 Platzhalter; ALT | `bevoelkerung.md`, `npc-system.md`, `typen.md` |
| Wahrnehmung, Zeugen, Polizei | **–** | ALT | `verbindungen.md` |
| Kampf, Waffen, Fähigkeiten | **–** | ALT | Gesamtplan Phase 7 |
| Geld, Läden, Immobilien, Bauen | **–** | ALT | `immobilien.md`, `bausystem.md`, `marken.md`, `ladenliste-v1.md` |
| Crews, Reviere | **–** | ALT | Gesamtplan Phase 9 |
| Bewegung: klettern, fallen | **PLAN** | – | `bewegung.md`, `kletter-studie.md` |
| Grundbausteine: Ereignisse, Plätze, Übergänge, Stufen | **K3 ◐** Ereignisse und Plätze (Fundament); Übergänge, Stufen **–** | – | `verbindungen.md`, `bauzettel-simulation-k3.md` |

### Schicht 5 – Aktivitäten
Alles **–** auf Karte 3; Erfahrung im alten Spiel (`erfahrungen.md`). Spielanfang (Ankunft am Bahnhof, Weg zum Kesselhaus): PLAN, `geschichte.md`.

### Schicht 6 – Darstellung
| System | Stand | Bemerkung |
|---|---|---|
| Stil | final | `stil.md`, neun Referenzbilder |
| Rohbau-Farben, Nutzungsfarben, Grundstückslinien | **K3 ✔** | |
| Bausätze je Gebiet (Fassaden, Dächer) | **PLAN** | `viertel-karte3.md` (Vorschlag), Maße aus `architektur.md` |
| Welt-Kit (15 Bilder) | **K2** | „zum Testen passt es“; für Karte 3 nicht eingebaut |
| Figur, Charaktereditor, Probe-Straße | ruhen | vor dem finalen Stil gezeichnet |
| Autos, Objekte, Anzeigen, Ton | **–** / ALT | |

## 4. Was von Karte 2 mitkommt – und was nicht
| Kommt mit | Wie |
|---|---|
| Der Motor | `tools/welt_motor.html` wird von Karte 3 benutzt |
| Prüfweise | Sturzkarte, Ladetest, Gegenproben, zweiter Prüfer (`pruefungen.md`) |
| Regeln, die an keiner Karte hängen | Straßenklassen und S-Regeln (`strassenbau.md`), Grenz-Klassen und Durchgänge (`zaeune-durchgaenge.md` Abschnitt 4), Objekt-Format und Abnahmeliste (`weltaufbau.md` 6–8), Maße (`architektur.md` 1, 2, 7) |
| Rechenkern des Verkehrs, Fahrzeugtabelle | als Ausgangspunkt, wenn Schritt 6 ein Spurnetz für Karte 3 liefert |
| **Kommt nicht mit** | **Warum** |
| Viertel, Orte, Zahlen | andere Stadt: 19 Gebiete statt 7 Viertel, flach statt 45 m Hang, Straßenbahn statt Hochbahn |
| Spurnetz, Belegung, Läden mit Lage, kaufbare Grundstücke G1–G6 | liegen auf Karte 2 |
| Welt-Werkzeug `tools/welt_bau.py` | liest Felder von Karte 2; Karte 3 hat `welt3.py` |

## 5. Wo wir uns Probleme bauen würden
| Nr. | Gefahr | Gegenmittel |
|---|---|---|
| G1 | Systeme vor dem Fundament | Fahren bekommt einen Bauzettel, der sagt, was es vom Fundament braucht (fester Spielschritt) |
| G2 | Zwei Wahrheiten | Formen entstehen nur im Generator aus Linien und Vielecken; die Welt liest nur |
| G3 | Veraltete Docs als Quelle | Verzeichnis `LIESMICH.md`; jede Datei trägt oben, ob sie gilt |
| G4 | Design ohne Entscheidung | Orte der Mächte, kaufbare Grundstücke, Läden: je System mit dem Projektinhaber neu setzen (Ideen-Durchgang) |

## 6. Reihenfolge
Beschlossen (17.11., 17:59): **erst Architektur (Häuser), dann Fahren** – beides steht seit dem 18.11. als Rohbau. Danach nach `fahrplan.md` (Vorschlag).
