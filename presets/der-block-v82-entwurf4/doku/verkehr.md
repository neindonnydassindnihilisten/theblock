# THE BLOCK – Verkehr: Regeln und Aufbau (Fassung 2, 11.11.2026, 23:40)

Fassung 2 bringt den Stand auf V81 und nimmt auf, was für Karte 2 und den neuen Motor geplant ist (Abschnitte „Stand", „Für Karte 2", „Offen"). Die Regeln 1–18 sind unverändert. Zum Netz selbst siehe `the-block-strassenbau.md` (S1–S22, N1).

Auftrag des Projektinhabers: „ein komplett neues, realistisches, reaktives Verkehrssystem", Vorbild GTA 2 (Code des Nachbaus) und moderne Verkehrssimulationen; vorher Regeln festlegen, damit Fehler gar nicht erst entstehen.

## Woher die Regeln kommen
- **GTA 2** (Nachbau `CriminalRETeam/gta2_re`, `CarAI.cpp`): Autos folgen Fahrpfeilen, planen die Abbiegung vor der nächsten Kreuzung (`PlanTurnAtNextJunction`), tasten jede Runde den Weg vor sich ab (`ScanAheadForObstacles`, `CheckRoadAhead`) und reagieren je nach Hindernis: Auto, Fußgänger, Gegenstand (`ReactToNearbyCar/Ped/Object`) – bremsen, auskuppeln, hupen. Einsatzfahrzeuge haben Vorrang. Wer von der Straße abkommt, sucht sie wieder (`seeking_road`), wer zu lange feststeckt, gilt als liegengeblieben. Zähler für „steht schon lange" und „weiche diesem Auto aus".
- **Intelligent Driver Model** (Treiber, Hennecke, Helbing 2000): eine Formel für Gas und Bremse aus eigenem Tempo, Abstand und Annäherung an den Vordermann. Kein Auffahren, keine Ruckelei.
- **SUMO** (DLR): Kreuzungen haben eigene Spuren je Abbiegung; für jede Spur steht fest, welche anderen ihr in die Quere kommen („Feinde") und wer Vorfahrt hat. Niemand fährt in eine Kreuzung, aus der er nicht wieder herauskommt („keep clear"). Kurventempo aus dem Radius. Ungeduld wächst mit der Wartezeit.
- **CARLA Traffic Manager**: Autos außerhalb des Geschehens laufen vereinfacht auf Schienen, in der Nähe mit echter Physik; neue Autos entstehen nur außerhalb der Sicht.

Wir übernehmen Prinzipien, keinen Code.

## Die Regeln (so gebaut, dass die alten Fehler nicht mehr möglich sind)
1. **Jede Spur ist eine Linie, jede Abbiegung auch.** Über die Kreuzung führt für jede erlaubte Richtung ein eigener Bogen. Es gibt keine geraden Sprünge mehr – damit kein Eckenschneiden, kein Gehweg, keine Gegenspur.
2. **Autos fahren auf der Linie, nicht ungefähr in ihre Richtung.** Ungestört liegt ein Auto exakt auf seiner Spur. Erst wenn es gestört wird (gerammt, weggeschoben, Fahrer in Panik), übernimmt die Fahrphysik; danach sucht es seine Spur wieder.
3. **Abstand nach Formel** (IDM): Wunschabstand = Mindestabstand + Tempo × Zeitlücke + Zuschlag beim Auffahren. Gilt für Vordermann, Haltelinie, Fußgänger, Wracks, den Spieler.
4. **Kurventempo aus dem Radius**, rechtzeitig vorher gebremst.
5. **Vorfahrt steht vorher fest:** Ampel vor allem anderen; sonst größere Straße vor kleinerer; bei gleichem Rang rechts vor links; Linksabbieger warten auf Gegenverkehr.
6. **Lücke prüfen:** Einfahren nur, wenn kein Auto mit Vorfahrt den eigenen Weg erreicht, bevor man ihn geräumt hat – und niemand, der schon in der Kreuzung ist, im Weg steht.
7. **Kreuzung freihalten:** Einfahren nur, wenn dahinter Platz ist.
8. **Keine Blockade für immer:** Wer lange wartet, nimmt kleinere Lücken; stehen alle, fährt einer.
9. **Reaktiv:** bremsen für Fußgänger, hupen, stehenden Hindernissen ausweichen (auch über die Gegenspur, wenn frei), für Blaulicht rechts ranfahren, blinken, Bremslicht.
10. **Geparkte Autos stehen am Bordstein**, nicht in der Spur, und nicht nahe an Kreuzungen.
11. **Neue Autos erscheinen nur außerhalb des Bildes.**
12. **Messen statt glauben:** `node test/verkehr-diag.cjs` zählt Gehweg, Gegenspur, Zusammenstöße, Stillstand, Auftauchen – vor und nach jeder Änderung.

Beim Testen dazugekommen:

13. **Haltelinien dürfen sich nicht berühren:** Treffen zwei Straßen spitz aufeinander, werden beide Spuren weiter vor der Kreuzung gekappt.
14. **Stummelspuren** (kürzer als ein Auto) zwischen zwei dicht liegenden Kreuzungen gehören zur Kreuzung: dort bleibt keiner stehen, ihre Ampel zählt nicht.
15. **Freie Fahrt verfällt**, wenn das Auto trotzdem 2,5 s steht. In der Kreuzung hält der, der später freie Fahrt bekam.
16. **Am Kartenrand** verlassen Autos die Stadt, statt zu wenden.
17. **Unfälle räumen sich:** Nach dem Streit steigen die Fahrer wieder ein. Ein Wrack ohne Fahrer, an dem keiner vorbeikommt, verschwindet (außer Sicht sofort, im Bild nach 26 s). Autos, die der Spieler gefahren hat, bleiben.
18. **Letzter Ausweg:** Wer länger als 45 s steht und nicht gesehen wird, verschwindet.

19. **Durchfahrten sind wirklich frei:** Kein Damm, kein Haus, keine Stütze auf einer Spur (Kartenregel S12b); jede Durchfahrt wird im Test durchfahren.
20. **Taxi kürzt nicht vorschnell ab** (V78): Abweichen vom Netz nur als letzter Ausweg.

## Aufbau im Code
`src/51-verkehr.js` (`Verkehr`), in Der Block. Taxi-Fahrten, Bus, Verfolger und Missionsautos fahren noch mit dem alten Wegenetz; der neue Verkehr behandelt sie als Hindernis. Die alte Stadt und die Kiez-Probe (mit altem Verkehr) werden mit dem neuen Motor herausgenommen.

## Stand, gemessen
- V76, gleicher Test vorher und nachher (Ostkreuz, 60 s): Autos auf dem Gehweg vorher 5,5 % der Zeit, danach 0,1 % (nur Taxis mit altem System). Fünf Stellen je 5 Minuten: keine Dauerblockade, Durchschnittstempo 2,1 bis 2,7 Felder pro Sekunde einschließlich Rotphasen.
- V79: Autos durch die drei Durchfahrten unter dem Bahndamm: West 35, Achse 43, Wall 53 (`test/unterfuehrung.cjs`).
- V80: Rechenzeit 1.000 Leute in der fernen Stufe 1,4 ms je Schritt (`test/grenzen.cjs`); Zeichnen noch ungemessen.

## Für Karte 2 und den neuen Motor (Gesamtplan Phase 4)
- **Höhe:** Jeder Wegknoten hat eine Höhe in Metern. Steigung wirkt auf Tempo und Bremsweg; Kuppen nehmen Sicht. Toleranz beim Zuordnen von Auto und Spur 5 m in der Höhe (Studie R1), damit Brücke und Straße darunter nicht verwechselt werden.
- **Zwei Stufen:** fern auf der Schiene (Spur, Stelle, Tempo), nah mit Fahrphysik; Erscheinen nach Blick und Tempo, nie im Bild.
- **Belegung aus der Karte:** Zahl und Art der Autos je Zonenart, Werktag oder Wochenende und Zeitfenster.
- **Auftrag und Fahrstil** je Auto (fahren, parken, liefern, fliehen; vorsichtig bis rücksichtslos).
- **Eine Ampel-Uhr** für die ganze Stadt; eigene Phase für Linksabbieger.
- **Mehrspurig, Einbahn, Abbiegen nach Spur, Parken, Fahrräder** (die Daten liefert die Karte schon).
- **Wegknoten alle 4–5 Felder** (N1) statt nur an Kreuzungen.

## Offen
- Taxi-Fahrten, Bus, Verfolger und Missionsautos auf das neue Netz umstellen.
- Vorrang für Fußgänger am Zebrastreifen; Fußgänger warten an Ampeln (Verbindungsplan Abschnitt 5).
- Fahrgefühl am Steilstück (22 %) im Fahrtest prüfen.
