# Zweiter Prüfer B1b–B1d (28.11.2026, 13:45–14:04, Lauf 4; eigener Agent, ändert nichts)

Geprüft: `src/k3/verkehr.js` (Stand be71c59), Bauzettel 4–6, Wahlen W6–W9, `welt3.py` (AUSBAU-B), eigene Rechnungen am Spielnetz, 16 eigene Mutationen (alle `--kurz`, die Maschine war belegt). Jeder Befund ist ein Fehler. Was daraus wurde: Abschnitt „Behebung“ unten (Lauf 4).

## Frage 1 – Zahlen und Behauptungen ohne Quelle oder Messung
1. Bauzettel 5 (4) „Belastungsprobe 600 Autos: 76 s → 29 s“: die Messdateien zeigen 62,4 s (Ausgang), 94,1 s (nach B1b), 37,0 s (nach B1c/d).
2. Kern Zeile 259 „gemessen 28.11.: 34 s und 7 Wagen“ (G12): keine Datei belegt das.
3. „40 s bei Rot“ (Sprungpunkt B1c, A9, Kern Zeile 309): Knoten 35 hat 22 s Umlauf, Bogen 221 8 s Grün – Rot höchstens 14 s. „jeder Rechtsabbieger hielt ihn auf“: A9 belegt einen Pkw im Bogen 224.
4. W6 „Lkw 7,5 m überall“: der Kern lässt Laster nur auf Haupt- und Sammelstraßen (Zeilen 103, 569); V12/V13 prüfen den Lkw auf allen Straßen – „Streifer in 76 von 582 Szenen“ ist an Stellen gemessen, an denen kaum ein Lkw fährt.
5. W8 „deren Wagen stehen dort, wo ihre Kerne es prüfen“: `taxi.js` und `lieferwagen.js` kennen das Parkverbot nicht.
6. Regel 10 in drei Fassungen zitiert („nicht in der Spur“, „nicht nahe an Kreuzungen“); die gesperrten Plätze liegen 7,8–430,9 m von der Ecke – „nahe an Kreuzungen“ trägt das Verbot nicht, die Prüfung heißt trotzdem „Lkw an der Ecke“.
7. `HER_MAX = 4` „genug für 18,1 m Bahn über eine Stummelspur“ nicht gemessen; kein Bogen der Bahnlinien hat Zu- oder Ausfahrt unter 18,1 m; mit 2 bleiben V8/V9 grün.

## Fragen 2 und 3 – Regeln nur teilweise umgesetzt, Erfundenes
8. Parkverbot umgehbar: `kommtAn()` setzt 'fest' ohne Prüfung; Taxi und Lieferwagen wählen ihr Parkziel selbst. 51 der 72 gesperrten Plätze sind Taxi-Plätze, darunter B6326 (Sprungpunkt). Ein stehendes Taxi ('taxi') zählt `zaehleStoesse` nicht – ein Lkw-Streifer bliebe ungezählt. Taxistände werden aus leeren oder 'fest'-Plätzen gewählt, also auch aus gesperrten.
9. Das Verbot liegt fast nur auf Straßen ohne Lkw: 60 Wohnstraße, 12 Sammelstraße, 0 Hauptstraße. Die Blase erzeugt dort keine Lkw und gibt ihnen dort kein Ziel.
10. Regel 18 frisst den Gewinn von B1c fast auf: O9 nach B1c längstes Warten 41 s, Regel 18 bei 45 s.
11. Vortritt `vor13` auch bei G12: G12 kann von einem Wagen kommen, der gar nicht im Nachbarbogen ist – dann hält ein Langer den Nachbarstrom an, der ihn nicht sperrt. Bei Gleichstand entscheidet die kleinere Nummer. Regel 24 („nur, wenn wirklich alle stehen“) trägt das für Nachbarbögen nicht.
Ohne Folge nachgerechnet: kein Langer überstreicht einen Stehenden in Ausfahrt oder Zufahrt-Schlange des Nachbarbogens; an Stummelspuren 0 unbekannte Konflikte, 0 zusätzliche Plätze.

## Frage 4 – die Prüfung
12. `--kurz` ist am unveränderten Kern rot (V10 „Fall leer: 12 m“) – Gegenproben im Kurzmodus mit V10 sind wertlos.
13. 11 von 16 eigenen Mutationen grün; ungedeckt: G13-Nachlauf (Zeile 269), Rückrichtung im Speicher von `konflikt13`, Kästen nach der Nase, Schritt von G13, G12 über 4 m, G6-Nachlauf für 7,5 m, Ende des Nachlaufs, `HER_MAX`, Vortritt nur für lange.
14. „Zu streng“ beim Parkverbot erst spät: V13 vergleicht gegen 0,1 m Zugabe (141 Plätze); mit 9 cm bleibt V13 grün.
15. V13 (b) zählt Streifer gegen die Belegung des Kerns (`V.belegt.get === 'fest'`) – dass Plätze im Verbot leer bleiben, prüft am Ende der Kern selbst.
16. Szenen nur im günstigen Fall: V12 leere Kreuzung, Strom nur 4,4 m, kein Rückstau, kurze Zu-/Ausfahrten übersprungen; V13 ohne Spurwechsel, Gegenverkehr, Stau; Taxi und Lieferwagen kommen nicht vor.

## Frage 5 – Sprungpunkt-Texte
17. B1c: Bogen 221 hat zu keinem Nachbarn (220, 224, 225) einen Konflikt – „dann fährt, wer länger wartet“ ist dort nie zu sehen; „bleibt nicht stehen, bis er verschwindet“ zeigt nichts (Regel 18 greift nur ungesehen).
18. B1d: „kein Auto wählt dort ein Parkziel“ falsch (Taxi-Platz); Wohnstraße, dort fährt praktisch kein Lkw.
19. B1b: Bogen 5 an Knoten 3 stimmt (links, Ampel, 4 Feinde, 20,4 m); „alle 2 echten Minuten“ stimmt.

## Fehlervarianten des Prüfers (alle `--kurz`)
| Nr. | Verfälschung | gelaufen | Ergebnis |
|---|---|---|---|
| P01 | G13: Nachlauf im Nachbarbogen sperrt nicht | V12 | **grün** |
| P02 | G13 sperrt nur, wenn der Anfragende lang ist | V12 | rot |
| P03 | `konflikt13`: Rückrichtung im Speicher nicht getauscht | V12 | **grün** |
| P04 | `konflikt13`: erste statt letzte Berührstelle | V12 | rot |
| P05 | Kästen für G13 nur, bis die Nase aus dem Bogen ist | V12 | **grün** |
| P06 | Schritt für G13 3 m statt 0,5 m | V12 | **grün** |
| P07 | G12 nur die ersten 4 m | V12 | **grün** |
| P08 | Nachlauf endet 4 m vor dem Bogenende | V8, V9 | **grün** |
| P09 | G6-Nachlauf nur für Wagen über 10 m | V8, V9 | **grün** |
| P10 | Heck im Nachlauf 15 % kürzer | V8, V9 | rot |
| P11 | `HER_MAX` 2 statt 4 | V8, V9 | **grün** |
| P12 | Parkverbot mit 9 cm Zugabe | V13 | **grün** |
| P13 | Parkziel im Verbot, wenn sonst nichts frei ist | V13 | rot |
| P14 | Verbot nur für Plätze über 20 m vom Spuranfang | V13 | rot |
| P15 | Lkw-Breite im Verbot 2,3 m | V13 | rot |
| P16 | Vortritt nur für Wagen über 10 m | V12 | **grün** |

Nicht geprüft vom Prüfer: voller Modus (Maschine belegt), Pflichtprüfungen, Ladetest, echter Lauf mit Taxi und Lkw auf gesperrtem Platz, Nachbarbögen an verschiedenen nahen Knoten, Bild im Motor.

## Behebung (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Lauf 4 endete nach diesem Bericht)
Prüfung zuerst (Fassung 4, Ausgangswert 12 von 15 am Kern be71c59: `b1e-ausgangswert.txt`), dann Kern. Bauzettel Abschnitt 7, Wahlen W6/W8 Fassung 2, W10–W14, Lehren LB1–LB6.
| Nr. | Was daraus wurde |
|---|---|
| 1 | Bauzettel 5 (4): Zahlen aus den Messdateien (62,4 / 94,1 / 37,0 s) statt „76 s → 29 s“ |
| 2 | Kern-Kommentar G12: „beobachtet in Lauf 3, nicht festgehalten“ statt „gemessen“ (Änderung nur im Kommentar, mit dem nächsten Stand) |
| 3 | A9 und Sprungpunkt B1c: „40 s Wartezeit beisammen (Schlange und Rot)“, ein Pkw im Bogen 224 statt „jeder Rechtsabbieger“ |
| 4 | W6 Fassung 2: die Prüfung ist strenger als das Spiel (Lkw auf allen Straßen); so benannt |
| 5, 8 | Taxi und Lieferwagen wählen keinen Platz im Parkverbot (`taxi.js`, `lieferwagen.js`, je eine markierte Stelle); ein stehendes Taxi zählt beim Streifen; V13 (e), (f); W8 Fassung 2 |
| 6 | Regel 10 nur mit „nicht in der Spur“ zitiert; V13 heißt „Parkverbot an Knicken“ |
| 7 | `HER_MAX` entfällt: `merke()` nach Länge (W10); Prüfnetz N2 (Kette, 47 Linien zu 2,5 m) – am alten Kern 2,51 m neben dem Weg, jetzt 0,000 m |
| 9 | Verbot bleibt auf allen Straßen (W8 Fassung 2: Lkw fahren in Wohnstraßen, wenn sie ihr Ziel sind; 1 % der Plätze); Sprungpunkt jetzt an einer Sammelstraße |
| 10 | Regel 18 zählt das Warten an Rot nicht (`a.haengt`, `amRot`; W12); V15 – am alten Kern 3 von 4 Wagen an Rot herausgenommen, jetzt 0 |
| 11 | Vortritt nur bei G13 (W11); V14 a4 – am alten Kern stand der Strom 20 s, während der Lange nur auf den Störer wartete; Gleichstand: kleinere Nummer (W11) |
| 12 | V10 im Kurzmodus: der Bus an jedem Bogen; am unveränderten Kern grün (LB4) |
| 13 | Prüfnetze V14 (W13, LB1); Gegenproben P01, P03, P05–P09, P11 (= E01), P12, P16 eingetragen |
| 14 | V13 „zu streng“ gegen 5 cm Zugabe (81 Plätze) statt 0,1 m (141); P12 (9 cm) als Gegenprobe |
| 15 | V13 (b) zählt gegen die eigene Liste der stehenden Wagen |
| 16 | Prüfnetz N1: Rückstau im Bogen (Langer hält mit dem Heck im Bogen; Kurzer hält im Bogen), Störer außerhalb der Nachbarbögen, Taxi und Lieferwagen im Lauf der Gesamtwelt (V13 e). Nicht nachgebaut: Gegenverkehr und Spurwechsel in V13-Szenen, kurze Zu- und Ausfahrten in V12 (Grenze im Bauzettel) |
| 17 | Sprungpunkt B1c: Text berichtigt; zweiter Punkt an Bogen 198 (Linie 1, Knoten 29) mit echtem Konflikt zum Rechtsbogen 193; der Ladetest prüft den Konflikt im Kern der Datei |
| 18 | Sprungpunkt B1d an B416 (Sammelstraße); Text „auch Taxi und Lieferwagen halten dort nicht“ – jetzt wahr; der Ladetest prüft es |
| 19 | stimmte, unverändert |

