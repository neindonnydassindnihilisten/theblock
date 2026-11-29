# Zweiter Prüfer B7 „Schaden, Unfälle, Werkstatt“ (29.11.2026, 05:4x–05:55; eigener Agent, Vorlage docs/plan/pruefer-vorlage.md)

Bericht in Kurzform (je Befund verdichtet). Jeder Befund ist ein Fehler; die Behebung steht unten.

## Befunde
1. Abnahmebedingung nicht erfüllt: 36 von 43 Gegenproben rot (grün M08, M09, M12, M16, M21, M22; M35 „Stelle nicht gefunden“). S2 zählt nur die Summe der Stufen; S5 lässt die Blase das Wrack bei 300 m nehmen und misst nicht, ob es fährt; S4(b) erreicht die Höchstdauer nie.
2. Eigene Fehlervarianten: 10 von 16 grün – Ausschluss von Bus/Taxi/Polizei, Wartepflicht nach dem Anfahren, Hörweiten, Schwere der Fahrerflucht, Samstagszeiten, Stufen-Ereignisse nur fürs eigene Auto, Höchstdauer mit offener Meldung, Filter `wer === 'spieler'`, Rundung auf 10 DM ungeprüft.
3. Ein Wrack oder Unfallwagen kann geklaut werden und hat dann 100 % (B6 übernimmt den Zustand nicht).
4. Bus, Taxi, Straßenbahn, Polizeiwagen nehmen Schaden bis 0 % und fahren weiter.
5. Die Unfallaufnahme endet, bevor die Polizei gerufen ist (10 Spielminuten; der Weg des B4-Melders zur Zelle dauert bis 30 Spielminuten; gemessen am Markt: 0 Meldungen, Wagen fährt nach 10,8 Spielminuten); auch mit Meldung kann die Streife später kommen als 60 Spielminuten.
6. Fahrerflucht ohne fremden Schaden (geparkter Wagen ohne Schaden; eigener stehengelassener B6-Wagen).
7. Schaden am stehenden B6-Wagen landet am Verkehrs-Objekt und geht beim Einsteigen verloren.
8. Ein Unfallort ergibt mehrere Taten Fahrerflucht.
9. Wartepflicht wird bei Sprung und Festnahme nicht geleert.
10. `REGELN.unfall_v` wird nirgends gelesen.
11. Werkstatt (30 m, 10 Spielminuten) und Lackierer (Polizei II, 15 m, 30 Spielminuten) laufen getrennt; GTA: Pay'n'Spray ein Vorgang.
12. Gleicher Schaden für beide Wagen, unabhängig von Masse (Bus = Kleinwagen); das alte Spiel hatte Masse und Schaden je Wagen.
13. „Raucht unter 25 %“: in GTA ist 250/1000 die Grenze für Brand und Explosion; die Stufe hat hier keine Folge.
14. 750 DM für einen Totalschaden unabhängig vom Wert des Wagens ist kein echter Preis.
15. StGB § 142 nur halb: der geschädigte Fahrer ist kein Zeuge; auf leerer Straße bleibt Fahrerflucht ohne Folgen.
16. welt3.py: Texte B4 („Autos nehmen keinen Schaden … (B7)“) und B5 („kein Abschleppen (B7)“) überholt.
17. welt3.py `_SS`: „der getroffene Wagen bekommt denselben Schaden“ stimmt nicht für geparkte und B6-Wagen.
18. welt3.py `_SS`: „länger, solange die Polizei gerufen ist“ – kommt praktisch nie vor; Ausnahme Bus/Taxi/Polizei fehlt im Text.
19. test/k3-schaden.cjs Kopf: SOLL den Wahlen W39–W43 statt W46–W49 zugeschrieben.

Fehlervarianten des Prüfers: K01, K04, K07, K08, K09, K12, K15, K17, K22, K43 grün; K02, K05, K14, K21, K26, K45 rot; K44 gleichwertig.
Fragen an den Projektinhaber: Werkstatt und Lackierer ein Vorgang? Preis nach Wagenwert? Brand/Explosion (Spur C)?
