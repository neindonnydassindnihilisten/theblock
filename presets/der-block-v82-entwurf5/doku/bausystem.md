# THE BLOCK – Bausystem auf Grundstücken (Entwurf 1, 12.11.2026)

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

**Prüfregel G1:** Jedes Grundstück hat mindestens 2 Stellplätze und mindestens 2 freie Bauplätze. Bauplätze liegen im Grundstück, sind frei und eben (höchstens 1 m Höhenunterschied).

## 3. Was man bauen kann (Vorschlag von Claude, noch nicht entschieden)
| Bauteil | Nutzen im Spiel |
|---|---|
| Stellplatz | ein Auto mehr bleibt dauerhaft stehen |
| Carport | wie Stellplatz; Auto von der Straße aus nicht zu erkennen |
| Garage | Auto sicher vor Diebstahl und Polizei; Platz für Umbauten |
| Werkstatt | reparieren, umlackieren, Kennzeichen tauschen |
| Schuppen, Lager | Lagerplatz für Ware und Fundstücke |
| Beete, Gewächshaus | Anbau |
| Zaun, Mauer, Tor | Schutz, Sichtschutz |
| Zwinger | Hund als Wache |
| Sitzplatz, Grill | Treffpunkt für die eigenen Leute |

Stufen je Bauteil (zum Beispiel Stellplatz → Carport → Garage) sparen Bilder und geben ein klares Ziel.

## 4. Ablauf im Spiel (Vorschlag)
1. Bauplatz auf dem eigenen Grundstück ansehen: Die erlaubten Bauteile erscheinen als Katalogseite (gezeichnet wie der Möbelkatalog).
2. Material kommt vom Baumarkt (Kette am Bahnhofsgelände): kaufen und liefern lassen, oder selbst besorgen.
3. Bauen kostet Geld und Zeit. Ob man selbst baut, Leute bezahlt oder die eigene Crew baut, ist offen.
4. Das Bauteil steht danach auf der Karte, wird gespeichert und ist im Mehrspieler für alle sichtbar.

## 5. Was andere Systeme davon brauchen
| System | Braucht |
|---|---|
| Speichern | Zustand je Bauplatz (was steht, welche Stufe) |
| Motor, Bilder | je Bauteil und Stufe ein Bild im Stil des Viertels; Kollision |
| Verkehr, Autos | Stellplätze als sichere Abstellorte; geklaute Autos verlieren dort die Fahndung nicht automatisch (offen) |
| Polizei | Sichtschutz durch Carport, Garage, Mauer |
| Wirtschaft | Preise, Bauzeit, Material vom Baumarkt |
| Mehrspieler | wem das Grundstück gehört, wer bauen darf |
| Karten später | Bauland als kaufbare Grundstücke mit Bauplätzen; freies Raster |

## 6. Einordnung
- Mechanik in **Phase 8** (Geld, Läden, Besitz) zusammen mit Immobilien und Einrichten.
- Die Karte liefert die Daten schon jetzt (Phase 1), damit später nichts nachgetragen werden muss.

## 7. Offen (Fragen an den Projektinhaber)
- Welche Bauteile gibt es wirklich, und in welchen Stufen?
- Baut man selbst, bezahlt man Leute, oder baut die Crew?
- Wie viele Autos darf man insgesamt halten (Stellplätze über alle Immobilien)?
- Bekommen auch andere kaufbare Häuser im Block ein Grundstück (Hinterhof, Garagenhof in der Platte), oder zuerst nur das Kesselhaus?
- Bleiben geklaute Autos auf dem Stellplatz „heiß", bis man sie umlackiert?
