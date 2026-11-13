# THE BLOCK – Überblick aller Systeme: was neu ist, was alt (Fassung 1, 13.11.2026, 11:05; nachgeführt 11:45 nach der Trennung und 12:55 nach Lieferung 1 der Welt)

> **Seit 13.11., 11:45 sind Alt und Neu getrennt.** Alles, was hier **ALT** heißt, liegt eingefroren im Ordner `alt/` (Pfade wie `src/40-world` meinen jetzt `alt/src/40-world.js`). Die Spielideen daraus stehen in `erfahrungen.md`, die Preise in `daten/preise.json`. Aus `alt/` wird kein Code übernommen.

Anlass (10:51): „Ich hätte gerne den Überblick, welche Systeme von uns neu und aktuell sind, und welche noch alt. Bevor wir anfangen alte System in die neue freshe Map einzubauen, sowie verkehr und npcs und alles andere wäre es wichtig, alles nochmal nachzuvollziehen um den Überblick zu haben.“

Es wurde **nichts gebaut**, nur nachgesehen. Geprüft: alle 40 Module des alten Spiels (Kopf gelesen, Zugriffe auf die alte Welt gezählt), der neue Motor, der Rechenkern des Verkehrs, das Welt-Werkzeug, die Daten, die Felder der Karte, 45 Docs (Datum, Kopf, ob sie den neuen Motor kennen). Was nicht geprüft ist, steht in Abschnitt 8.

## 1. Das Bild in fünf Sätzen
1. Es gibt **zwei Spiele nebeneinander, die keinen Code teilen.** Das alte Spiel (hier Fassung 82, online Fassung 55) hat 40 Module mit 990 KB Code und fast alle Spielsysteme. Die neue Welt hat Karte 2, einen Motor (50 KB), einen Verkehrs-Rechenkern (31 KB) und ein Welt-Werkzeug (25 KB).
2. Das alte Spiel steht auf einer **flachen Karte aus Feldern** (Karte 1, 512 × 512, keine Höhe) und zeichnet in 2D. Die neue Welt steht auf **Karte 2** (768 × 768, echte Höhe, Häuser als Vielecke, Straßen als Linien) und zeichnet in 3D.
3. Deshalb lässt sich **kein altes System als Code in die neue Karte setzen.** Fast jedes alte Modul fragt die flache Feld-Welt ab. Mitnehmen lassen sich Daten, Regeln, Ideen und Messlatten; der Code wird je System neu geschrieben. So steht es schon im Gesamtplan (Abschnitt 4).
4. **Neu gebaut und gemessen ist nur ein Spielsystem: der Verkehr**, und davon die ferne Stufe. Leute, Polizei, Kampf, Geld, Läden, Crews, Aufträge gibt es nur alt oder als Plan.
5. Zwischen Welt und Systemen **fehlt die Schicht, die der Plan davorsetzt:** fester Spielschritt, Vorräte, Kacheln, und die Grundbausteine (Datenschicht, Ereignisse, Plätze, Übergänge, Stufen). Fahren, Verkehr und Passanten der Nacht sind an dieser Schicht vorbei gebaut. Hier würden wir uns Probleme bauen, wenn wir jetzt weitere Systeme einsetzen.

## 2. Zeichen
| Zeichen | Bedeutung |
|---|---|
| **NEU ✔** | für die neue Welt gebaut und gemessen oder von dir abgenommen |
| **NEU ◐** | für die neue Welt gebaut, aber Grundform, Platzhalter oder nicht nach dem Plan |
| **ALT** | läuft nur im alten Spiel (flache Karte 1, 2D) |
| **PLAN** | steht nur als Doc, kein Code |
| **–** | gibt es nicht |

## 3. Alle Systeme nach den sechs Schichten des Gesamtplans

### Schicht 1 – Daten (Tabellen statt Code)
| System | Stand | Wo | Für die neue Welt |
|---|---|---|---|
| Fahrzeuge: Modelle, Maße, Farben, Anteile je Schicht | **NEU ✔** | `daten/fahrzeuge.json` | der Verkehr liest sie; die zwei eigenen Autos noch nicht |
| Belegung der Straßen nach Uhrzeit | **NEU ✔** | `art/karte2/belegung.json` | der Verkehr liest sie |
| Figuren-Typen und Temperamente | **NEU ◐** | `daten/typen.json` (12.11.) | nur das Bild-Werkzeug `tools/prompt.py` liest sie; kein Spielsystem |
| Bildplan | **NEU ◐** | `daten/bildplan.json` (12.11., vor dem Stil-Reset) | nicht geprüft, ob er noch gilt |
| Preise, Löhne, Beute in D-Mark | **NEU ◐** herausgezogen | `daten/preise.json` (aus dem alten Spiel) | liegt bereit; kein System liest sie |
| Tabellen des alten Spiels zum Nachschlagen | Erfahrung | `daten/erfahrung-altes-spiel.json` | Fahrwerte, Waffen, Ware, Heists, Schichten, Läden – nicht maßgeblich |
| Fahrwerte, Waffen, Ware, Aufträge, Sprüche | **ALT** | im Code verteilt (`40-world`, `60-game`, `62-street`, `65-missions`) | müssen erst in Tabellen (Datenschicht, Phase 3) |
| Sprüche-Tabelle (Excel, 482 Einträge) | gültig | `dist/The-Block-Sprueche-und-Designs.xlsx` | unabhängig vom Motor |
| Datenschicht (alle Tabellen an einer Stelle, Prüfung beim Laden) | **–** | | Phase 3, nicht begonnen |

### Schicht 2 – Karte
| System | Stand | Wo | Bemerkung |
|---|---|---|---|
| Karte 2, Entwurf 13 (gesperrt); Entwurf 14 zur Abnahme (wie 13, dazu die Mauer am Werk) | **NEU ✔** | `presets/der-block-v82-entwurf13`, `…-entwurf14` | 768 × 768 Felder zu 3 m, 1.296 Häuser, 35 Felder |
| Generator, Prüfer (48 Regeln), Editor, Presets | **NEU ✔** | `tools/stadtgen.py`, `stadt_pruef.py`, `kartenedit.py`, `preset.py` | Macken: `systemcheck.md` S11 |
| Spurnetz: Spuren, Bögen, Vorfahrt, Ampelphasen, Übergänge, Haltestellen | **NEU ✔** | `art/karte2/spurnetz.json` | der Verkehr fährt darauf |
| Für Systeme vorbereitet, von nichts gelesen (seit 13.11. liest die Welt davon Parkplätze, Sportplätze, Markt, Beete) | **NEU ◐** | 67 Orte als Flächen, 45 Orte mit Art (Bäckerei, Currywurst, Bolzplatz, Basketball, Kampfschule …), 20 Parkplätze, 6 Grundstücke, 11 Sonderbauten, Hafen-Anlagen; je Haus: Wohnungen, Bewohner, Crew, kaufbar, Laden (90 Häuser) | wartet auf Welt und Systeme |
| Aus dem alten Spiel mitgeführt | **ALT** in neuer Karte | 64 Objekte im Format des alten Spiels: 25 Laden-Marker in 11 alten Ladenarten (Bude, Waffen, Lack, Presse …), 25 Bushaltestellen, 14 Telefone | Lage brauchbar; die Ladenarten sind die des alten Spiels und für 1996 neu zu entscheiden |
| Fehlt in der Karte | **–** | Bäume, Hecken, Zäune, Hofmöbel; Dachform; (geschlossene Mauer am Werk: seit Entwurf 14 in der Karte) Art und Besitzer der Orte; Läden für 1996 | braucht Regeln und deine Entscheidungen |
| Karte 1 (512 × 512), alte Stadt-Generatoren (Kiez, Beton City), Level-Editor | **ALT** | `art/block`, `src/10-level`, `12-kiez`, `90-editor` | bleibt beim alten Spiel |

### Schicht 3 – Motor
| System | Stand | Wo | Bemerkung |
|---|---|---|---|
| Welt aus der Karte: Gelände mit Höhe, Häuser als Körper, Brücken, Durchfahrten, Hochbahn-Trasse, zwei Ebenen | **NEU ✔** (1a, 1b abgenommen) | `tools/welt_bau.py`, `tools/welt_boden.py`, `tools/welt_motor.html` | seit Lieferung 1 (13.11.): liest 16 von 35 Feldern, 19 mit Grund nicht (Wächter bricht bei unbekanntem Feld ab); Boden aus den Straßenlinien statt aus Feldern, Markierungen, Zebrastreifen, Parkplätze, Sportplätze; Karte, Spurnetz und Belegung aus einem Ordner |
| Kollision mit Höhe, Laufen, Springen | **NEU ✔** | Motor | Fallen mit Schaden: nicht da (es gibt noch kein Leben) |
| Drei Kameras | **NEU ✔** | Motor | |
| Fester Spielschritt in fester Reihenfolge | **–** | | der neue Motor rechnet mit der Bildzeit; nur der Verkehr hat einen festen Takt. Das alte Spiel hatte ihn (1/60 s) |
| Kacheln, Nachladen | **–** | | Karte hat 107 Kacheln; die Welt wird in einem Stück gebaut (beschlossen war: in Kacheln) |
| Feste Vorräte (Obergrenzen für Figuren, Autos) | **NEU ◐** | Motor | nur Passanten (26) und die Blase des Verkehrs |
| Grenzen gemessen | **NEU ◐** | Lastprobe 13.11., 0:29 | an der Probe-Straße gemessen, nicht an der ganzen Welt |
| Detailstufen je Gebäude, Skyline | **–** | | |
| Uhr, Tag und Nacht | **ALT**; neu: feste Uhr 14 | | |
| Speichern | **ALT** | `src/80-ui.js` | neu: nichts |
| Alter Motor: Welt, Physik, Hauptschleife | **ALT** | `src/40-world`, `95-main` | |

### Schicht 4 – Systeme
| System | Stand neu | Stand alt | Plan-Doc | Die Karte 2 liefert dafür |
|---|---|---|---|---|
| Verkehr, ferne Stufe (Autos auf Spuren, Vorfahrt, Ampeln, Stau) | **NEU ✔** gemessen (`src/v2/verkehr2.js`) | V76 (`51-verkehr`, `14-ampel`) – ersetzt | `verkehr.md` | Spurnetz, Belegung |
| Verkehr in der Welt | **NEU ◐**: Autos als Kästen, Ampeln unsichtbar, feste Uhr; neue Autos entstehen in Sichtweite; Halte-Regel für den Spieler sitzt außerhalb des Kerns | | | |
| Verkehr, nahe Stufe (echte Fahrphysik, Unfälle), Aufträge je Auto, Parken, Räder | **–** | teils alt | `verkehr.md` | 20 Parkplätze |
| Fahren (Spieler) | **NEU ◐** Grundform, Werte im Code | Gänge, Schaden, Handling (`40-world`) | `verkehr.md`, Studie R18 | |
| Hochbahn, Bus, Taxi | **–** (Trasse steht, nichts fährt) | **ALT** (`13-bahn`, `63-bus`, `64-taxi`) | `verkehr.md` | Gleise, 7 Stationen, 25 Haltestellen |
| Passanten | **NEU ◐** Platzhalter: 26 Figuren, gehen auf Gehwegen, ohne Ziel | **ALT**: Eigenheiten, Szenen, Leben an Orten (`50-ai`, `52-scenes`, `61-leben`) | `bevoelkerung.md`, `npc-system.md`, `typen.md` | Orte, Bewohner, Wohnungen, Übergänge |
| Wahrnehmung, Zeugen, Polizei, Fahndung | **–** | **ALT** (`50-ai`, `60-game`) | `verbindungen.md`, Studie | |
| Kampf, Waffen | **–** | **ALT** (`40-world`, `60-game`) | Gesamtplan Phase 7 | |
| Crews, Reviere, Sprühen | **–** | **ALT** (`50-ai`, `60-game`, `85-spray`) | Gesamtplan Phase 9 | Crew je Haus |
| Geld, Ruf, Garage, Autohändler | **–** | **ALT** (`69-kohle`, `68-garage`) | `immobilien.md` | |
| Läden von innen | **–** | **ALT** (`82-laden`) | `marken.md`, `architektur.md` | 90 Häuser mit Laden |
| Immobilien, Verstecke, Bauen | **–** | **ALT** (`62-street`) | `immobilien.md`, `bausystem.md` | kaufbar, Grundstücke, Bauplätze |
| Straße: Ware, Rausch, Drehen, Überfälle | **–** | **ALT** (`62-street`) | | |
| Mehrspieler | **–** | **ALT** (`58-net`, über claude.ai) | `mehrspieler.md` | |
| Grundbausteine: Ereignisse, Plätze, Übergänge, Stufen, Rollen, Erinnerung | **–** | – | `verbindungen.md` | Übergänge und Haltestellen im Netz |

### Schicht 5 – Aktivitäten
| System | Stand neu | Stand alt | Plan-Doc |
|---|---|---|---|
| Aufträge, Nebenjobs, Heists, Straßenrennen, Lagerhallen | **–** | **ALT** (`65-missions`, `66-jobs`, `67-heist`, `76-rennen`, `74-indoor`) | Gesamtplan Phase 10 |
| Growhaus, Glücksspiel, Fitness, Einbruch | **–** | – | Gesamtplan, `ideen.md` |
| Spielanfang (Ankunft Bahnhof, Weg zum Kesselhaus) | **–** | – | `geschichte.md` (bestätigt) |

### Schicht 6 – Darstellung
| System | Stand | Wo | Bemerkung |
|---|---|---|---|
| Stil | **NEU ✔** final | `stil.md`, neun Referenzbilder | |
| Welt-Kit (15 Bilder, ganze Stadt eingekleidet) | **NEU ◐** | `art/welt/kit` | „zum Testen passt es“ |
| Dächer nach Bauart | **NEU ◐** | Welt-Werkzeug | nicht abgenommen; Regel steht nicht in der Karte |
| Figur des Spielers (Gliederpuppe, Hände mit Kippe) | **NEU ◐** | aus der Probe-Straße übernommen | vor dem Stil-Reset gezeichnet; Figuren ruhen |
| Charaktereditor | **NEU ◐** Probe, ruht | `dist/editor-probe.html` | vor dem Stil-Reset |
| Probe-Straße | eingefroren | `dist/probe-strasse.html` | Karte Entwurf 12, Bilder vor dem Stil-Reset; Messstand |
| Autos gezeichnet | **–** (Kästen) | | alt: Auto-Blätter im alten Stil |
| Objekte: Bäume, Möbel, Zäune, Müll, Schilder | **–** | | Objekt-Format und Katalog nicht begonnen |
| Anzeigen, Menüs, Karte, Telefon | **ALT** (`80-ui`) | | neu: Kopfzeile und Hilfe |
| Ton, Radio | **ALT** (`30-audio`) | | hängt kaum an der alten Welt |
| Alte Darstellung: 2D von oben, 3D-Stadt, Ego-Sicht | **ALT** (`20-art`, `70-render`, `71-stadt3d`, `72-fp`) | | durch den neuen Motor ersetzt |
| Alte Bilder: Fassaden, Figuren, Läden, Böden, Kiez | **ALT**, alter Stil | `art/` (außer `stil`, `welt`, `probe`, `editor`, `karte2`) | keine Vorlage mehr |

## 4. Was aus dem alten Spiel mitkommt – und was nicht
| Kommt mit | Wie |
|---|---|
| Daten | Preise liegen schon in `daten/preise.json`; Fahrwerte, Waffen, Ware als Ausgangswerte in `daten/erfahrung-altes-spiel.json` |
| Spielideen und Regeln, die du am Spiel abgenommen hast | stehen jetzt in `erfahrungen.md` (je System, mit Kennzeichen Wunsch, Platzhalter, entfernt); Wortlaut in `alt/CLAUDE-alt.md` |
| Messlatten | 44 Tests des alten Spiels zeigen, was ein System können muss (heute nicht gelaufen) |
| Ideen und Abläufe | Taxi, Bus, Heists, Rennen, Läden von innen – als Vorlage für den Neubau |
| **Kommt nicht mit** | **Warum** |
| Code der Systeme | fragt überall die flache Feld-Welt ab; kennt keine Höhe, keine Vielecke, keine Spuren der Karte 2 |
| Alte Bilder | alter Stil |
| Alter Verkehr, alte Darstellung | schon ersetzt |

## 5. Wo wir uns Probleme bauen würden
| Nr. | Gefahr | Heute schon sichtbar an |
|---|---|---|
| G1 | **Systeme vor dem Fundament.** Ohne festen Spielschritt und Grundbausteine baut jedes System seine eigene Lösung für Zeit, Plätze und Ereignisse – und später wird alles umgebaut. | Fahren, Verkehr und Passanten haben je einen eigenen Takt; der Fahrtest schlug bei wenigen Bildern pro Sekunde fehl (Fehler F21) |
| G2 | **Zwei Wahrheiten.** Dasselbe steht an zwei Stellen und läuft auseinander. | Straße: Felder für Bild und Kollision, Linien für den Verkehr. Fahrzeuge: Tabelle für den Verkehr, Zahlen im Motor für eigene Autos. Dachform im Werkzeug statt in der Karte |
| G3 | **Die Karte liefert, die Welt liest nicht.** Dann wirkt die Karte leer, und wir ändern die Karte statt das Lesen. | Bahnhof, Mauern, Parkplätze, Haltestellen |
| G4 | **Ein System für eine andere Sicht.** | Der Verkehr erzeugt Autos für die Draufsicht; in der Welt sieht man weiter |
| G5 | **Plan und Bau laufen auseinander.** | Verbindungsplan und Gesamtplan kannten den neuen Motor nicht (heute nachgezogen) |

## 6. Vorschlag für die Reihenfolge (nichts davon ist beschlossen)
| Schritt | Inhalt | Warum an dieser Stelle |
|---|---|---|
| **A** | **Karte fertig lesen** – Bauzettel `bauzettel-welt-liest-karte.md`; davor Kartenrunde 2 (Mauer am Werk zu) | Erst wenn die Welt alles zeigt, was die Karte weiß, sieht man, was der Karte wirklich fehlt |
| **B** | **Fundament des Motors:** fester Spielschritt in fester Reihenfolge, Vorräte, Grenzen an der ganzen Welt messen | Alles Spätere hängt daran; kostet jetzt wenig, später viel |
| **C** | **Grundbausteine** (Phase 3): Datenschicht, Ereignisse, Plätze, Übergänge, Stufen – jeder mit einem Test ohne Bild | Darüber reden die Systeme miteinander |
| **D** | **Systeme einzeln**, jedes mit eigenem Abschnitt im Verbindungsplan und eigenem Bauzettel: Verkehr nahe Stufe und Fahren → Bevölkerung → Wahrnehmung und Polizei → Rest nach Gesamtplan | Reihenfolge des Gesamtplans, Phasen 4 bis 10 |
| nebenher | **Einkleiden** (Viertel, Läden, Autos, Objekte) nach `fahrplan.md` | hängt an A, nicht an B bis D |

Fahren, Verkehr in der Welt und Passanten bleiben bis dahin, was sie sind: Grundform zum Ansehen. Sie werden in D ersetzt oder fertig gebaut, nicht weiter angestückelt.

## 7. Stand der Docs
| Gruppe | Docs |
|---|---|
| **Aktuell** (13.11.) | `arbeitsregeln`, `entscheidungen`, `systeme`, `erfahrungen`, `systemcheck`, `fahrplan`, `bauzettel-*`, `karten-logbuch`, `stil`, `geschichte` |
| **Heute nachgezogen** | `gesamtplan` (Fassung 3, nachgeführt), `verbindungen` (Abschnitt 9 neu), `weltaufbau`, `viertel`, `zaeune-durchgaenge` (Entwurf 13, Werk) |
| **Gültig, älter, nicht neu geprüft** | `kartenregeln`, `strassenbau`, `verkehr`, `verbindungen-karte2`, `architektur`, `marken`, `vorbilder`, Studien (`re3`, `gta2`, `gameplay-recherche`), `art-direction-abgleich` |
| **Plan für später, vom 11./12.11., nicht neu geprüft** | `bevoelkerung`, `npc-system`, `immobilien`, `bausystem`, `mehrspieler`, `ideen`, `typen` |
| **Vor dem Stil-Reset, ruht** | `bildplan`, `prompts`, `bauauftrag`, `bildpipeline`, `sichten-animationen`, `charaktereditor`, `figuren`, `probe-strasse` |
| **Altes Spiel, jetzt in `alt/docs/plan/`** | `baukasten2`, `der-block`, `the-block` (Übersicht vom 11.11.), `zusammenarbeit`; die alte Projektübersicht als `alt/CLAUDE-alt.md` |

**Quellen-Register (13.11.):** Der Quellen-Check besteht für Verkehr, Karte und Weltaufbau. Für die ruhenden Systeme Charaktereditor und Probe-Straße schlägt er fehl (Quellen seit dem letzten Abgleich geändert) – vor dem Weiterbau dort abgleichen. Neu angelegt, noch nie abgeglichen: Fahren, Bevölkerung, Welt-Kit; der Check schlägt dort mit Absicht fehl, bis die Leseliste gelesen ist.

## 8. Nicht geprüft
- Die Logik der alten Module im Einzelnen – ob sich Stücke (Wegsuche des Taxis, Ablauf der Aufträge) fast unverändert übertragen lassen.
- Ob die 44 Tests des alten Spiels heute noch bestehen (es baut; gelaufen sind sie nicht).
- Ob Figur, Editor und Bildplan zum finalen Stil passen.
- Der Inhalt der Plan-Docs für später (nur Datum und Kopf).
- Der Verkehr in der Welt gegen seine Messlatte.
