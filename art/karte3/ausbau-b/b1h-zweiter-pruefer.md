# Zweiter Prüfer B1h (Lauf 13, 29.11.2026, 22:1x–22:4x; Subagent nach docs/plan/pruefer-vorlage.md)

Auftrag: Regel B1h in src/k3/verkehr.js (AUSBAU-B B1h), Prüfungen N15 (k3-nebenspur) und G20 (k3-gegenrichtung), Gegenproben MH1–MH8 und MG1–MG4, Bauzettel Abschnitt 6, Ursachen b13-ursache.txt. Er hat im Repository nichts geändert; eigene Fehlervarianten in Kopien.

## Befunde (zusammengefasst)
1. Was es in echt nicht gibt: 1.1 `NB.puffer_m` 1 m ohne Quelle (0,3 m lässt N15 grün); 1.2 `GG.kreuz_m` 7,5 m an die Prüfungen angepasst, StVO § 11 und verkehr.md Regel 7 nennen keinen Abstand; 1.3 10 s Vorausschau für das Anfahren und die Schwelle „langsamer als die Spur − 0,1 m/s“ ohne Quelle; 1.4 jedem langsameren Vorderen wird ein Anfahren bis zum Tempo der Spur angerechnet, auch hinter seinem Vordermann oder an Rot (ebenso dem eigenen Anfahren); 1.5 der Vordere fährt an einem stehenden Hinteren mit 0 cm Abstand vorbei (Nachgeben nur bei Berührung ohne Zugabe); 1.6 hinter der Nase halten mit bis 9 m/s².
2. Nicht umgesetzt oder verletzt: 2.1 durch kreuz_m gehen auf haupt/sammel/schnell 24 % der Zonenlänge (12 m) verloren, sechs Zonen am Spuranfang ganz, auf Spuren unter l + 15 m gibt es keine Zone; 2.2 „an der Kreuzung regeln die Freigaben“ ist nicht belegt (eigene 258 Szenen ohne Zusammenstoß, aber der Zähler wertet „schwenkt“ nicht); 2.3 Befund 2.5 aus B1g (Spurende) aufgegeben; 2.4 Regel 8 löst Patts in B1f weiter mit Berührung (seltener); 2.5 A8 knapp (37,8–39,3 s gegen 45 s); 2.6 `x.ggHalt` wird im laufenden Schritt gelesen (LB32); 2.7 verkehr.md Regel 7 („Einfahren nur, wenn dahinter Platz ist“) nicht umgesetzt.
3. Erfunden, Sonderfall statt Ursache: 3.1 die B1f-Teilregeln sind je ein Flicken für eine gemessene Spur – die Ursache sind zwei getrennte Vorrangregeln (B1f nach Lage, B1g nach Gegenverkehr) ohne gemeinsames Bild der belegten Engstelle; 3.2 kreuz_m angepasst statt Ursache – „ganzer Kasten auf der Spur“ hätte gereicht (G20 merkt + 7,5 m nicht); 3.3 toter Code und alte Kommentare (ggLage `hv`, `ts.raus`, Kommentar zur Zone bis das Heck heraus ist); 3.4 Puffer auch gegen Stehende ungeprüft.
4. Prüfungen: 4.1 G20 zählt keine Zusammenstöße, feste Startlage, prüft das Kürzen am Ende und das + kreuz_m am Anfang nicht (Varianten vc, vd grün; MG2, MG4 wohl auch); 4.2 G20 ohne eingebaute Leerprobe (Ausgangswert nur 2); 4.3 N15 hält puffer_m, 10 s und „Puffer gegen Stehende“ nicht fest; 4.4 N15 ohne eigenen Halt des Nachbarn und ohne Rollentausch, Start immer 30 m dahinter; 4.5 keine Gegenproben gegen zu große Zahlen.

## Fehlervarianten des Prüfers (alle grün)
va „Puffer nur gegen Anfahrende“ (N15) · vb „puffer_m 0,3“ (N15) · ve „6 s statt 10 s“ (N15) · vd „Zone ab l statt l + kreuz_m“ (G20) · vc „Zone bis zum Spurende“ (G20). Nicht gegen N5 und V8 gelaufen.

## Fragen an den Projektinhaber (vom Prüfer)
1. Dürfen lange Wagen auf den ersten und letzten 7,5 m einer Spur über die Mitte ragen, ohne zu warten – oder sollen sie gar nicht erst einfahren, wenn hinter dem Knick kein Platz ist (Regel 7)?
2. Zahlen aus der Prüfung (1 m Puffer, 7,5 m, 10 s) als Spielwerte ohne Quelle?
3. B1f/B1g auf ein gemeinsames Belegen der Engstelle umbauen (neuer Bauzettel)?
4. Patts nach Regel 8 weiter mit Berührung lösen (offen seit B1g 4.1)?

## Behandlung (Lauf 13) – siehe Bauzettel gegenrichtung Abschnitt 6.3
