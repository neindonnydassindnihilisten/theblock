# Zweiter Prüfer B8 „Autohändler, Garage, Tuning“ (29.11.2026, 07:1x–07:2x; eigener Agent, Vorlage docs/plan/pruefer-vorlage.md)

Bericht verdichtet. Jeder Befund ist ein Fehler; die Behebung steht unten.

## Befunde
1. Bauzettel: Vorbild „GTA San Andreas: Autohäuser“ falsch – in SA kauft man keine Autos beim Händler (Wang Cars = Besitz mit Export); SA-Tuner: Nitro, Felgen, Lack, Teile, Hydraulik, Stereo – kein Motor/Bremsen/Panzer. Das Tuning-Angebot stammt aus dem alten Spiel.
2. „Tuning nur am eigenen Wagen“ ohne Quelle – das alte Spiel tunte jeden Wagen („Nur in diesem Auto – klaust du ein neues, ist es weg“, alt/src/82-laden.js), SA ebenso.
3. erfahrungen.md 3 „Nitro nur in manchen Autos (Turbo GT …)“ fehlt: der Turbo GT hat kein Nitro ab Werk und lässt es für 2 400 DM nachrüsten.
4. Panzer unvollständig übertragen: alt `hp: .35` (Stufe 2: +35 % Haltbarkeit) fehlt; die Masse wirkt zusätzlich über den Faktor f (Wagen gegen Wagen: × 0,741 / × 0,507 statt × 0,78 / × 0,56, der Gegner nimmt mehr) – H9 und Texte stimmen nur an Wänden.
5. Reparaturpreise: Wrack holen 15 % des Preises (Turbo GT 18 750 DM) gegen höchstens 750 DM in der B7-Werkstatt; „Reparatur nur sauberes Geld“ ohne Quelle (gamedesign-1125 nennt nur den Kauf).
6. In echt fehlt: eigene Wagen stehen auf der Fahrbahn ewig (Ordnungsamt/Polizei schleppt ab, Kosten); Wrack zur Verwahrstelle statt zum Händler; Halterabfrage (zugelassener Wagen verrät den Spieler); TÜV-Eintragung, Lachgas im Verkehr unzulässig, Panzerung bietet kein Tuner an (Design-Fragen).
7. Kaufen und Holen fragen frei() nicht (Gewahrsam, Fahrgast) – B6 tut es.
8. Ein Wrack im Blick lässt sich kostenlos holen (nur `e.kaputt` = abgeschleppt geprüft), danach weiter 0 %.
9. Holen versetzt den Wagen sichtbar (am Stellplatz im Blick: Sprung 5,5 m auf den Nachbarplatz, weil der eigene Platz gesperrt ist; nur eigener Platz frei → kein_platz) – widerspricht „im Blick springt er nicht“ (B6).
10. Holen ohne kein_platz-Prüfung bleibt unbemerkt (K05); der Kern kennt die Betriebe nicht (L002 pleite → verkauft trotzdem; Polizei II fragt `offen(id)`); die Kasse ist die Ladenkasse von Wirtschaft I (Wirkung nicht geprüft).
11. `D.k3ah.reparatur` wird nicht gelesen (REGELN.reparatur doppelt).
12. Nicht im Bauzettel: ohne Speichern ist die Garage nach dem Neuladen leer; sonntags kommt man nicht an seine Wagen.
13. Breite aus breite(l) (Boombox Van 1,75 statt 2,0 m); schaden_probe.js geändert ohne Vermerk, H12 deckt es nicht; „Probe: neben mich“ prüft nichts (Wand, Wrack).
14. Bauzettel ↔ Prüfung: H2 nennt 45 m, geprüft 41 m; H6 verspricht Tuning bleibt (nicht geprüft); H9 Panzer nur an der Wand.

Fehlervarianten des Prüfers: K01, K02, K03 (zustand() ohne Tuning/Lage/Zustand), K05, K19 (Abschleppen ab 69 %), K27 (eigene fort bei mehr als 4 fremden, eigene außer Sicht), K47 (Wrack nah außer Sicht), K56 (voll ohne kaputte), K58, K60 (Holen/Reparatur löscht Tuning), K64 (Panzer-Masse im Faktor f) grün; K23 rot in H3, in H6 grün; K06, K07, K78 gleichwertig bzw. Frage.
Fragen: Tuning an jedem Wagen? Nitro ab Werk? Panzer-Masse und +35 %? Holen nur zu Öffnungszeiten? Reparatur sauber? Abschleppen und Halter? Kaufen in der Fahndung? Ein Händler für alles? Zahlen 40/60/30 m, Tuning sofort? Garage beim Neuladen?

## Behebung (29.11.2026, 07:2x, Fassung 2; Bauzettel Abschnitt „Fassung 2“, Wahlen W51–W54)
1. Vorbild-Zeile berichtigt (altes Spiel; aus GTA nur Garagen als Arten und Tuner), LB23.
2. Tuning an jedem Wagen (wie im alten Spiel); H9 fremder Wagen tunbar mit Wirkung; Gegenprobe M46 (nur eigene) rot.
3. Nitro ab Werk (`D.k3ah.nitro_ab_werk`, alt/40-world.js `nitro:true`); H9 Turbo GT; M72, M73.
4. Panzer: +35 % Haltbarkeit ab Stufe 2 (schaden.js PANZER.haltbar); Masse wirkt im Faktor f (gewollt, im Bauzettel); H9 Wand und gegen 1 300 kg; M75.
5. Reparatur schwarz zuerst (H7, M34 umgekehrt); 15 % gegen 750 DM: Frage im Kurzstand.
6. Abschleppen von der Fahrbahn, Halter, TÜV/Lachgas: Fragen (W54), nicht gebaut.
7. frei() in Kaufen, Holen, Tunen (H2, H6; M64, M74).
8. Wrack im Blick kostet 15 % (H7; M66).
9. Holen am Händler ohne Versetzen, anderswo im Blick „im_blick“ (H6; M67, M68).
10. kein_platz beim Holen geprüft (H6; M69); Betriebe: pleite = zu (H2; M65); Ladenkasse von Wirtschaft I: gewollt (der Laden verkauft), Wirkung auf die Monatsrechnung nicht geprüft – im Kurzstand.
11. `D.k3ah.reparatur` gelesen (M71); Probe-Zettel liest `AH.R`.
12. Speichern und Sonntag: Bauzettel Fassung 2 (Fragen).
13. Breite aus dem Katalog (H1; M70); schaden_probe.js ist eine Datei der Spur (keine gemeinsame Datei, kein Vermerk nötig), Kopf und Kommentar nennen B8; „neben mich“ nimmt kein Wrack (die Wand prüft die Probe nicht – nur Probe).
14. Bauzettel H2 auf 39/41 m berichtigt; H6 prüft Tuning; H9 Wagen gegen Wagen.
Fehlervarianten: K01–K03 (H10), K05 (H6), K19, K47, K60 (H7), K27 (H5), K56 (H2), K58 (H6), K64 (H9) sind jetzt Fälle der Prüfung; K23 in H6 nicht eigens (H3 deckt den Stellplatz); K06, K07, K78 gleichwertig bzw. Frage.
