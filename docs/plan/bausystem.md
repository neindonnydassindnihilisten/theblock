# THE BLOCK – Bausystem auf Grundstücken (Entwurf 2, 12.11.2026, 2:23)

> **Stand für Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823):** Das Prinzip (feste Bauplätze auf eigenen Grundstücken) gilt als Entwurf. **An Karte 2 hängen:** die sechs Grundstücke G1–G6 mit ihrer Lage (Kesselhaus, Brache am Bunkerfeld, Lagerplatz, Hof am Schlachthof, Garagenhof, Baulücke im Kanalviertel). Wird beim Bau des Systems mit dem Projektinhaber neu gefasst (Ideen-Durchgang); Überblick: `systeme.md`, Verzeichnis: `LIESMICH.md`.

Entwurf 2 ersetzt Entwurf 1: Die acht Fragen sind beantwortet (Abschnitt 3), die Abschnitte 4 und 5 sind danach neu gefasst.

Entscheidung des Projektinhabers vom 12.11., 1:17: Auf dem eigenen Grundstück kann man bauen. Später kann man auf größeren Karten Grundstücke kaufen und bebauen. Der erste Fall ist das Kesselhaus: Stellplatz für 2 Autos, erweiterbar.

Gehört zu `the-block-immobilien.md` (Kaufen, Einrichten), `the-block-kartenregeln.md` (A27, G1), `the-block-marken.md` (Baumarkt), `the-block-gesamtplan.md` (Phase 8).

## 1. Grundsatz
- **Ein Grundstück ist eine Fläche auf der Karte, die jemandem gehört.** Es kann ein Haus tragen (Kesselhaus) oder leer sein (später: Bauland auf größeren Karten).
- **Gebaut wird zuerst auf festen Bauplätzen**, die die Karte vorgibt. Ein freies Raster kommt später. Das ist dieselbe Reihenfolge wie beim Einrichten der Innenräume (feste Stellflächen zuerst).
- Grund für diese Reihenfolge: Feste Bauplätze sind geprüft (eben, frei, Zufahrt bleibt offen), brauchen wenige Bilder und können nichts verbauen. Das freie Raster braucht eigene Regeln für Abstand, Zufahrt und Hang und kommt, wenn der Motor steht.

## 2. Was die Karte liefert (steht seit Entwurf 3 in der Kartendatei)
`grundstuecke` in `block.json`, je Grundstück:

| Feld | Inhalt |
|---|---|
| `id`, `n` | Kennung und Name |
| `haus` | Haus, zu dem das Grundstück gehört (leer bei Bauland) |
| `f` | Umriss in Feldern |
| `stellplaetze` | Zahl der Stellplätze zu Beginn |
| `bauplaetze` | Liste: `id`, Lage `n`, Fläche `f`, `erlaubt` (was dort stehen darf), `belegt` (was schon steht), `frei`, `eben_m` |

**Kesselhaus (G1):** 2 Stellplätze, befahrbare Zufahrt vom Tor. Fünf Bauplätze: B1 neben dem Stellplatz (Stellplatz, Carport, Garage), B2 hinter dem Stellplatz (Garage, Schuppen, Lager, Werkstatt), B3 im Garten (Beete, Gewächshaus, Sitzplatz, Zwinger), B4 Beete (belegt), B5 Werkstatt (belegt, ausbaubar).

**Weitere Grundstücke (Entscheidung 12.11., 3:52: „Alle, der erste ist ja kostenlos, den bekommt man mit der Story direkt“):**

| Nr. | Ort (Platzhalter) | Größe | Lage |
|---|---|---|---|
| G1 | Grundstück Kesselhaus | 118 × 94 m | kostenlos, mit der Story, von Anfang an |
| G2 | Brache am Bunkerfeld | 36 × 27 m | mitten in der Stadt, jeder sieht es |
| G3 | Lagerplatz am Hafenrand | 36 × 27 m | im Revier der Hafenleute |
| G4 | Hof am Schlachthof | 27 × 36 m | an der Bahn, laut, keiner fragt |
| G5 | Garagenhof an der Platte | 36 × 24 m | Zuhause der Kiezgrößen, viele Augen |
| G6 | Baulücke im Kanalviertel | 27 × 21 m | Hinterhof im Altbau, unauffällig |

G2 bis G6 kauft man (Preise offen). Jedes hat einen Stellplatz für 2 Autos (erweiterbar) und zwei freie Bauplätze: B1 neben dem Stellplatz, B2 hinten. Feld `erwerb` in der Kartendatei.

**Prüfregel G1:** Jedes Grundstück hat mindestens 2 Stellplätze und mindestens 2 freie Bauplätze. Bauplätze liegen im Grundstück, sind frei und eben (höchstens 1 m Höhenunterschied).

## 3. Entscheidungen des Projektinhabers (12.11., 2:23)
| Frage | Entscheidung |
|---|---|
| Wer baut? | **Mischung:** am Anfang man selbst, später die eigene Crew. |
| Material | **Im Baumarkt kaufen und liefern lassen** (kostet extra, dauert) **oder selbst holen** mit dem Transporter **oder klauen** (Baustelle, Baumarkt-Hof): spart Geld, bringt Risiko. |
| Genehmigung | **Schwarzbau geht immer.** Das Amt kann kommen (Strafe, Abriss), außer man schmiert jemanden. |
| Bauteile | **Alle vorgeschlagenen, je in 2 bis 3 Stufen** (Liste unten). |
| Geklaute Autos | **Bleiben „heiß",** bis sie umlackiert sind oder neue Kennzeichen haben (dafür die Werkstatt). |
| Kaputtgehen, Wegnehmen | **Ja** (Razzia, Überfall der anderen Crew, Brand; Schutz durch Mauer, Hund, eigene Leute), **aber erst wenn Crews und Polizei stehen.** |
| Welche Häuser | **4 bis 6 Grundstücke im Block,** nicht nur das Kesselhaus (Hinterhof im Altbau, Garagenhof in der Platte, Laube am Kanal, Lagerplatz am Hafen). |
| Sichtbarer Baufortschritt | **Ja, in Stufen;** wenige Zwischenbilder reichen erstmal. |

### Bauteile und Stufen
| Bauteil | Stufen | Nutzen im Spiel |
|---|---|---|
| Stellplatz | Stellplatz → Carport → Garage | ein Auto mehr; Carport: von der Straße nicht zu erkennen; Garage: sicher vor Diebstahl und Polizei |
| Werkstatt | Werkbank → Werkstatt → Werkstatt mit Grube | reparieren; umlackieren und Kennzeichen tauschen (macht geklaute Autos „kalt"); Umbauten |
| Lager | Schuppen → Lager → gesichertes Lager | Platz für Ware und Fundstücke; Schutz bei Razzia |
| Anbau | Beete → Gewächshaus → Gewächshaus mit Licht | Anbau, Ertrag je Stufe |
| Einfriedung | Zaun → Mauer → Mauer mit Tor | Schutz, Sichtschutz |
| Zwinger | Hütte → Zwinger | Hund als Wache |
| Sitzplatz | Sitzecke → Grillplatz | Treffpunkt für die eigenen Leute |
| Sportecke | Korb → Korb und Hantelbank | trainieren (Fähigkeiten, Phase 7) |

Namen, Preise und Bauzeiten fehlen noch (Platzhalter; fragen).

## 4. Ablauf im Spiel
1. Bauplatz auf dem eigenen Grundstück ansehen: Die erlaubten Bauteile erscheinen als Katalogseite (gezeichnet wie der Möbelkatalog).
2. Material besorgen: im Baumarkt kaufen und liefern lassen, selbst mit dem Transporter holen oder klauen.
3. Bauen: am Anfang selbst (Wartezeit oder kleines Spiel, offen), später baut die Crew. Der Bau wächst sichtbar in Stufen (Baugrube, Rohbau, fertig).
4. Ohne Genehmigung ist es Schwarzbau: Mit einer Wahrscheinlichkeit kommt das Amt. Schmieren senkt sie.
5. Das Bauteil steht danach auf der Karte, wird gespeichert und ist im Mehrspieler für alle sichtbar.

## 5. Was andere Systeme davon brauchen
| System | Braucht |
|---|---|
| Speichern | Zustand je Bauplatz (was steht, welche Stufe) |
| Motor, Bilder | je Bauteil und Stufe ein Bild im Stil des Viertels; Kollision |
| Verkehr, Autos | Stellplätze als sichere Abstellorte; geklaute Autos verlieren dort die Fahndung nicht automatisch (offen) |
| Polizei | Sichtschutz durch Carport, Garage, Mauer; geklaute Autos bleiben heiß bis zum Umlackieren; Razzia (Phase 6) |
| Amt | Schwarzbau, Strafe, Abriss, Schmieren |
| Crews | Überfall auf das Grundstück, eigene Leute bauen und bewachen (Phase 9) |
| Wirtschaft | Preise, Bauzeit, Material vom Baumarkt |
| Mehrspieler | wem das Grundstück gehört, wer bauen darf |
| Karten später | Bauland als kaufbare Grundstücke mit Bauplätzen; freies Raster |

## 6. Einordnung
- Mechanik in **Phase 8** (Geld, Läden, Besitz) zusammen mit Immobilien und Einrichten.
- Die Karte liefert die Daten schon jetzt (Phase 1), damit später nichts nachgetragen werden muss.

## 7. Offen
- Namen, Preise, Bauzeiten je Bauteil und Stufe.
- Selbst bauen: nur Wartezeit oder ein kleines Spiel?
- Wie viele Autos darf man insgesamt halten?
- Wo genau liegen die 4 bis 6 Grundstücke? Vorschlag von Claude folgt als Plan auf der Karte (nächster Kartenschritt, mit Prüfregel G1).
- Wie hoch ist das Risiko beim Schwarzbau, was kostet Schmieren?
