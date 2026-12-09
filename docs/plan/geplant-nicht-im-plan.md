# THE BLOCK – Geplant, aber nicht im Plan (Abgleich 09.12.2026)

**Anlass:** „Kesselhaus war definitiv als ausbaubare Basis geplant, mit upgradable Parkplätzen und so“ und „Ja, wir hatten viel geplant. Check mal durch.“ (09.12.)

**Gelesen:** `entscheidungen.md` (ganz), `erfahrungen.md`, `gesamtplan.md`, `leitfaden.md`, `geschichte.md`, `ideen.md`, `bausystem.md`, `immobilien.md`, `npc-system.md`, `mehrspieler.md`, `typen.md`, `zaeune-durchgaenge.md`, `weltaufbau.md`, `sichten-animationen.md`, `charaktereditor.md`. Dazu ein Abgleich mit den 50 Dateien in `src/k3/`. Die alten Chats habe ich nicht gebraucht, weil die Docs die Punkte mit Datum festhalten.

**Warum es fehlte:** Der Mechaniken-Plan vom 08.12. wurde nur aus den Berichten (Gamedesign, Ausbau, Bestandsaufnahme) gebaut. Die frühen Entscheidungen vom 11. und 12.11. und die System-Entwürfe stehen dort nicht drin. `bausystem.md` trägt seit 17.11. den Kopf „Entwurf aus Karte 2“, und in der Tabelle des Ideen-Durchgangs (`erfahrungen.md` 23) stehen die Abschnitte 3 bis 18 noch auf „offen“. **Berichtigung (09.12., 00:4x):** Ganz offen sind sie nicht. Am 25.11. hast du Taxi/Bus/Bahn, Polizei, Geld, Wirtschaft und Leute in der Fragerunde beantwortet (Abschnitte 4, 5, 8, 13). Am 27.11. hast du für die Abschnitte 3, 6, 7, 8, 10, 11 und 12 gesagt: „Ja, Claude entscheidet“, und die Wahlen stehen kippbar in `wahlen-a.md` bis `wahlen-c.md`. Mit dir noch nicht durchgegangen sind 9 Läden, 14 Welt, 15 Anzeigen und Bedienung, 16 Sichten, 17 Mehrspieler und 18 Eigene Figur. Die Tabelle in Abschnitt 23 wurde nie nachgeführt. Was also nur in einer frühen Entscheidung stand, fiel durch.

**Spalten:** *Art* zeigt, wie fest ein Punkt ist. **E** ist eine Entscheidung des Projektinhabers, **I** eine Idee oder ein Wunsch, der noch nicht beschlossen ist. *Kern* zeigt, ob es in `src/k3/` einen Rechenkern gibt. *Neu im Plan* zeigt, wo der Punkt jetzt steht.

## 1. Kesselhaus und eigene Basis (fehlte am stärksten)
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| Spielanfang: unschuldig im Knast, zwielichtiger Anwalt, Kesselhaus von einem „anonymen Wohltäter“, kein Geld, dann freie Wahl legal/illegal | E, Entsch. 11.11., 22:02 | nein | K1 |
| Knast vorerst als Ladebild; später spielbar mit mehreren Wegen hinaus | E / I, 11.11. 22:02, `ideen.md` | nein | K1 (Ladebild), Reserve R5 |
| Kesselhaus innen: Halle mit umlaufender Empore, unten Dampfmaschine und freier Lagerplatz, oben gemütliche Wohnung mit Blick auf Garten und Lager, Schalttafeln; eigener, sicherer, abgegrenzter Raum | E, 11.11. 22:23 und 22:53, 18.11. 19:52 | innen.js hat einen Kesselhaus-Raum (Grundform) | K1 |
| Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank | E, „Immobilien und Geld“ | spielstand.js, nicht im Spiel | K1 |
| **Stellplatz am Kesselhaus: 2 Plätze, erweiterbar** | E, 12.11., 1:17 | nein | **K3** |
| **Bausystem auf dem eigenen Grundstück**: erst selbst bauen, später die Crew; Material kaufen und liefern lassen, selbst holen oder klauen; Schwarzbau geht immer, das Amt kann kommen, Schmieren hilft; alle Teile in 2–3 Stufen; Baufortschritt sichtbar | E, 12.11., 1:17 und 2:23, `bausystem.md` | **nein** | **K3** |
| Bauplätze G1 Kesselhaus: B1 Stellplatz, dann Carport, dann Garage; B2 Schuppen, Lager, Werkstatt; B3 Garten (Beete, Gewächshaus, Sitzplatz, Zwinger); B5 Werkstatt ausbaubar | E (Entwurf 2 nach den 8 Antworten), `bausystem.md` | nein | **K3** |
| Gebautes kann kaputtgehen oder weggenommen werden, aber erst wenn Crews und Polizei stehen | E, 12.11. 2:23 | nein | K3 (nur vorbereitet), nach M4 |
| Weitere Grundstücke G2–G6 kaufen und bebauen (4–6 im Block) | E, 12.11. 1:17 und 2:23 | nein | Reserve R3 |
| **Growhaus zuerst, Vorbild Weed Firm**: anpflanzen, mit gekauftem Wasser gießen, warten, ernten, verkaufen, selbst rauchen, mit Kunden umgehen; Sorten, Plattenspieler-Musik lässt schneller wachsen; zieht die Aufmerksamkeit der Crews an. Anfänge im Kesselhaus, Rest aus dem Baumarkt | E, „Immobilien und Geld“, 11.11. 22:02 | labor.js und ware.js (Rechnung), nicht im Spiel | **K2** |
| Schoki selbst herstellen | E, „Immobilien und Geld“ | labor.js | K2 |
| **Einrichten**: Möbelkatalog wie ein 90er-Versandhauskatalog (bestellen, Lieferung nach Tagen), Baumarkt, Sperrmüll und Flohmarkt, Geklautes; Wände, Böden, Möbel änderbar; zuerst feste Stellflächen; Möbel haben Funktion (Bett speichert, Schrank lagert, Pflanztisch ist die Farm, Sofa bringt Ruhe) | E, 11.11. 22:23 und 22:40, `immobilien.md` 3 und 5 | immobilien.js (Kauf), kein Einrichten | **K4** |
| Garten des Kesselhauses: Grillen mit Leuten, Hund | I, `immobilien.md` 5 | nein | K4 (Grillen als Ort), Hund in Reserve R4 |
| Dampfmaschine wieder in Gang setzen (eigener Strom für die Farm) | I, `ideen.md` | nein | Reserve R4 |

## 2. Körper, Fähigkeiten, Sucht
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| Figurwerte wie San Andreas, beeinflusst von Essen, Sport und Ware; Leute reagieren aufs Aussehen | E, „Neue Spielsysteme“, 14.11. 02:21 | nein | **M12** |
| Fähigkeiten wachsen durch Tun (fahren, laufen, schießen) | E, „Neue Spielsysteme“ | nein | M12 |
| Fitnessstudio und öffentliche Sportplätze als Training | E, „Neue Spielsysteme“, 12.11. 1:17 | nein | M12 |
| Essen wirkt auf den Körper (Bäckerei, Leberkäsweckle, Currywurst) | E, 14.11. 02:21 | Imbiss-Kauf da (kleinkram.js), ohne Wirkung | M12 |
| Sucht und Nüchternheit als zwei Wege; Raucher als Fundament | I, `ideen.md` 12.11. 15:43 | sucht.js und rausch.js da, nicht im Spiel | M12 (Raucher ins Spiel), zwei Wege bleiben eine Frage |
| Kippe in der Ego-Sicht als Anzeige | I, `ideen.md` 12.11. 16:42 | nein | M15 |

## 3. Kampf und Bewegung
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| Kampf nach Sleeping Dogs (Konter, Griff, Umgebung) | E, 11.11. 19:12 | nahkampf.js angefangen | M8 (war schon drin) |
| **Vier Kampfstile lernen**: Boxen im Boxkeller, Kickboxen in der Kampfsportschule, Ringen im Verein, Straßenkampf bei einem alten Türsteher | E, 11.11. 19:12 | nein | **M8 erweitert** |
| Pfandflasche abbrechen als Nahkampfwaffe | I, `ideen.md` | nein | M8 |
| **Klettern überall, wo man in echt klettern kann**; Grenze über die Figurwerte; erst Kanten, als zweite Stufe Laternen, Regenrinnen, Stangen; kein Wegweiser | E, 14.11. 02:14 und 02:21 | nein | **M9 erweitert** |
| NPCs klettern nach ihren Werten | E, 14.11. (Bewegungs-Entwurf) | nein | M9 |
| Verfolger behindern (Container schieben, Tor zuziehen, Leiter umtreten …) | I, angenommen 14.11. 02:28 | nein | M9 |

## 4. Glücksspiel und Freizeit
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| **Glücksspiel als sehr wichtiges Element**: Spielhalle mit Automaten, Spielbank (Roulette, Blackjack), Trabrennbahn und Wettbüro, Hinterzimmer (Poker, Würfeln), Hütchenspieler auf der Meile, Wetten auf Kämpfe und Rennen | E, „Neue Spielsysteme“, Recherche-Notizen 11.11. | **nein** | **M13** (neu) |
| Lotto wie in echt (Schein am Kiosk, Ziehung, echte Chancen) und Rubbellose | E, 11.11. | nein | M13 |
| Schulden beim Spiel, Geldeintreiber | I (aus der Recherche zu San Andreas) | nein | M13, als Frage |
| Freizeit-Minispiele: Billard, Basketball, Tanzen, Automaten | E, „Neue Spielsysteme“ | nein | **M14** (neu) |
| Skaterplatz und Sportplätze (dafür dürfen Häuser wegfallen) | E, 12.11. 1:17 | nein | M14 (Orte als Daten-Ergänzung) |
| Flohmarkt in der Altstadt mit eigenem Stand, Feilschen, Versteigern | I, `ideen.md` 15.11. „unbedingt“ | flohmarkt.js da, nicht im Spiel | M4 |
| Sammelsachen: Kassetten, Platten, CDs | I, `ideen.md` 13.11. | fund.js kennt Tonträger | M4 (Fund ins Spiel), Zweck bleibt eine Frage |

## 5. Mächte, Geld, Besitz
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| Drei Mächte (Bäckerei-Kette, Kiezgrößen aus der Platte, Hafenleute) ignorieren den Spieler zuerst; **„Aufmerksamkeit“** steigt durch bestimmte Dinge (Growhaus, Besitz, Taten) | E, 11.11. 22:02, `npc-system.md` 2 | crews.js (Reviere), keine Aufmerksamkeit | **M3/M4 erweitert** |
| Revierkämpfe mit Wellen, Gegenangriff, Einnahmen je Gebiet | I (Recherche San Andreas) | crews.js teilweise | M4, als Frage |
| Banken: kein Online-Banking; Bargeld, Bank und Verstecke sind getrennte Orte | E, „Immobilien und Geld“ | geld.js, nicht im Spiel | M4 |
| Geld abholen: Miete selbst abholen, später Leute dafür; krummes Geld sammelt sich vor Ort bis zu einer Grenze | E, „Immobilien und Geld“ | immobilien.js teilweise | M4 |
| Mieter erst ohne Folgen (nur Einnahmen) | E | immobilien.js | M4 |
| Tarnung: legaler Laden wäscht Geld (Waschsalon, Imbiss, Spielhalle) | E (Entwurf), `immobilien.md` 4 | nein | M4 |
| Mixtape-Laden speichert auch | E | nein | M4 |
| Bäckerei-Kette nicht kaufbar; Ketten vorerst nicht | E | – | Regel, kein Paket |

## 6. Leute, Fahrzeuge, Orte
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| Kriminelle Passanten (Verhältnis wie echt, aber häufiger) | E, `npc-system.md` 2 | teilweise (Taschendieb-Typ) | M6 |
| Man erkennt Leute im Auto | E, `npc-system.md` 2 | nein | M6 |
| Fahrräder richtig, mit fahrenden Leuten | E, `npc-system.md` 2 | **nein** | **M16** (neu, klein) |
| Einbrüche in Wohnungen | E, „Neue Spielsysteme“ | **kein Kern** | H4 (war Erwähnung), jetzt ausdrücklich mit eigenem Kern `einbruch.js` |
| Bahnhof: Schließfach, Taschendiebe, Schwarzhandel, Zug aus der Stadt (Schnellreise, Flucht) | E, 18.11. 19:52 | nein | M7 (Aufträge) und R1 |
| Tuner und Lackierer (geklaute Autos heiß bis zum Umlackieren oder Kennzeichentausch) | E, 12.11. 2:23 | polizei2.js kennt „heiß“; kein Laden | M4 |
| Selbst malen (Auto, Tag …) | I, `ideen.md` 13.11. | nein | Frage |
| Eigene Boote, Gebäude am Hafen kaufen; Fähre zum großen Hafen | I, `ideen.md` 17.11., „Stadt und Karte“ | nein | Reserve R6 (später) |

## 7. Sichten und Oberfläche
| Was | Art, Quelle | Kern | Neu im Plan |
|---|---|---|---|
| Ego als Brustkamera (Kinn am Bildrand, Kippe brennt ab) | I, `ideen.md` 12.11. 16:42 | cockpit.js nur im Auto | **M15** (neu) |
| Isometrische Sicht („wichtig“, Vorbild Project Zomboid), auch innen | E, 18.11. 19:52 | nein | M15; braucht ein Okay, weil die Kamera im Motor sitzt (`welt_motor.html` ist für die Läufe gesperrt) |
| Tod: Spruch „Siehst du was passiert?“ | E, „Sprüche und Meldungen“ 11.11. | nein | M11 |
| Uhr als 90er-Handy mit grünem Display; Speichern als abgerissene Seite | I [K]/[W], `erfahrungen.md` UI | nein | U2/U1 als Vorschlag |
| Stadtplan ohne feste Beschriftung, Läden als Emailleschilder, Filter, Ping | I, `erfahrungen.md` UI | nein | U3 |

## 8. Später oder ruhend (bleibt bewusst draußen, steht jetzt aber im Plan als „später“)
| Was | Quelle | Warum später |
|---|---|---|
| Charaktereditor (3 Presets zum Mischen, Hauttöne) | E, 12.11. 13:55 und 14:25 | ruht, weil vor dem finalen Stil gezeichnet; braucht Figuren-Stil |
| Mehrspieler (erst 4, zusammen) und die 10 Regeln für jedes System | E, `mehrspieler.md` | später; die Läufe halten aber die Regeln ein (feste Nummern für Besitz und Möbel) |
| Neuer Stadtteil wird „gezeichnet“ freigeschaltet; Altstadt, Hochhäuser, großer Hafen | I, `ideen.md` | nach dem ersten Stadtteil |
| Coolness-Faktor (Hose hängt tiefer) | I, `ideen.md` | wodurch man cool wird, ist offen |
| Story-Kampagne mit Telefon-Aufträgen in Phasen | I, `ideen.md` | Story ist Design: Frage |

## 9. Fragerunde 09.12., 00:35–00:44 (beantwortet)
- 09.12. 00:35 Uhr: Armbanduhr der Figur (Blick aufs Handgelenk, keine Daueranzeige) [Empfehlung war Handy]
- 09.12. 00:36 Speichern: abgerissene Seite, Reste aller Speicherungen bleiben am Rand
- 09.12. 00:36 Stadtplan: wie früher (Hinweis unter dem Zeiger, Position blinkt, Filter, Läden als Emailleschilder), aber Straßen und Viertel fest beschriftet (Straßennamen = Platzhalter für das Namens-Sheet)
- 09.12. 00:37 Ping: nur auf Karte und Radar, nicht in der Welt
- 09.12. 00:37 Ego-Hände: ja, je Waffe Ruhe- und Aktionsbild, Hautton und Ärmelfarbe der Figur, nachts dunkler
- 09.12. 00:39 Isometrische Sicht: Lauf darf die Kamera im Motor ändern, mit Bauzettel vorher; Bau in einer Kopie des Motors, Prüfung, dass die anderen Sichten gleich bleiben
- 09.12. 00:39 Charaktereditor: vorerst nur Kleidung wechseln (Kleiderschrank, Kleidung als Daten); Editor kommt später
- 09.12. 00:40 Coolness: später ausdenken, nicht bauen
- 09.12. 00:42 Läden: richtige Stores wie früher (Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild, Werten, Kaufen)
- 09.12. 00:43 Sonderläden: alle übernehmen (Hehler, Lackierer, Schrottpresse, Mixtape-Laden mit Speichern und Tauschbörse, Praxis, Bastler mit Autobombe, Baumarkt, Tuner); Orte als Daten an vorhandenen Läden
- 09.12. 00:43 Schichten: vier Schichten je Viertel steuern Polizei-Tempo, Müll, Boden, Passanten, Autos, Beute, Preise (Zahlen aus erfahrung-altes-spiel.json KLASSE/VK)
- 09.12. 00:43 Tageslänge: 48 Minuten bleiben (1 Spielminute = 2 s)
- 09.12. 00:43 Mehrspieler: jedes neue System hält jetzt die 10 Regeln aus mehrspieler.md ein; gebaut wird Mehrspieler später
- 09.12. 00:44 Sucht/Nüchternheit: zwei gleich starke Wege ([Drauf]/[Clean] als Platzhalter), Entzug als spielbare Durststrecke mit Rückfällen
- 09.12. 00:44 Glücksspiel: Schulden ja, Kredit im Hinterzimmer ab einer Stufe, wer nicht zahlt wird von Eintreibern gesucht
- 09.12. 00:44 Tonträger: Tauschen im Mixtape-Laden (gegen Sender, Lacke, Kleidung), gefundene Musik läuft im Auto und im Kesselhaus (Plattenspieler im Growhaus)

Eingetragen in `entscheidungen.md` und `mechaniken-plan.md`. Offen bleibt nur Coolness (später).

## 10. Gegencheck Game- und Worldbuilding (09.12., 00:5x)
Geprüft gegen die Säulen des Genres (`mechaniken-plan.md` Abgleich), `geschichte.md`, `leitfaden.md`, `viertel-karte3.md`, `gesamtplan.md` und die Entscheidungen.

**Lücken, die ich mit Platzhaltern planen kann (jetzt im Plan):**
| Lücke | Wohin |
|---|---|
| Geführter Einstieg: die erste Spielstunde (Kesselhaus, erstes Geld, erster Einkauf, erstes Auto) mit kurzen Hinweisen statt eines Tutorials; „Der Anfang ist zugleich die Einführung“ (`geschichte.md`) | K1 und M11 |
| Statistik und Fortschritt (Ruf, Besitz, Sammelsachen, Taten) als Seite im Pausenmenü, für Langzeitmotivation | U3 |
| Was die Mächte tun, wenn ihre Aufmerksamkeit steigt (Angebot, Warnung, Angriff auf Betriebe oder Kesselhaus) | M3 |
| Rolle jedes der 19 Gebiete von Karte 3 im Spiel (wer herrscht, was man dort verdient, welche Gefahr) – `viertel.md` gilt nur für Karte 2 | M3 (als Daten-Tabelle, kippbar) |

**Nur du kannst entscheiden:**
1. Story: wer der „anonyme Wohltäter“ ist und was er will, roter Faden, Hauptfiguren.
2. Gibt es ein Ende (Abspann nach der Hauptgeschichte, danach frei weiter) oder bleibt es endlos?
3. Notdienst-Nebenjobs wie in GTA (Krankenwagen, Feuerwehr, Bürgerwehr) – ja oder nein?
4. Beziehungen wie die Freundinnen in San Andreas – ja oder nein?
5. Radio: Sender, Musikrichtungen, Moderation; Regen macht das Fahren rutschiger (ändert `fahren.js`)?
6. Namen für alles (Sheet, später).

**Antworten 09.12., 00:50:** 3. Notdienst-Jobs: „Ja, definitiv. Sehr wichtig für den Bau jetzt auch.“ → neues Paket M17 direkt nach M2. **Berichtigt 00:53:** gemeint sind die Notdienste als Weltsysteme (Krankenwagen, Notarzt, Feuerwehr reagieren mit der Polizei auf Ereignisse); die Spieler-Jobs kommen in die Reserve (R7). 4. Beziehungen: nein. 5. Radio: Sender, Songs, Moderationen und Interviews nehmen Kollegen auf und liefern später → M10 baut das System zum Einspielen mit Anleitung, bis dahin Platzhalter. Offen: Story und Ende, Regen beim Fahren, Namen.
