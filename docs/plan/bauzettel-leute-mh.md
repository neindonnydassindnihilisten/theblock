# Bauzettel N1/N2 – verschiedene Leute und Polizei, kein Spiegeln (Strang M, 10.12.2026)

Auftrag 2026-12-10-0618-n1, Rahmen „Ja, beide Stränge, 3 Tage“ (09.12., 00:00), Vorrang strang-lauf.md 10c/10d. Wunsch des Projektinhabers 10.12., 03:33: „Bitte mach auch wieder unterschiedliche NPCs rein und auch Polizei usw. Bis jetzt ist es immer noch überall der gleiche dude“; Fehler „Leute spiegeln die Eingaben“ (gemeldet 10.12., 03:33).

## Befund vor dem Bau (N2, Ursache bis zur Codezeile)
- `tools/welt_motor.html` Z. 457: jeder Passant wird mit `figur()` der Spielfigur gezeichnet; die Schleife setzt nur `geht, phase, y, rauchU, steh` um. `zustand()` (Z. 373) liest `sp.luft` und `sp.rennt`, `puppeS/puppeV` lesen `sp.vy`/`sp.y` → springt oder rennt die Figur, werden alle Leute springend/rennend gezeichnet. Gemessen: 13 von 13 Leuten „luft“, sobald die Spielfigur springt (`art/karte3/n1/leute-welt-ausgangswert.txt`).
- Z. 395: `if(kam.modus===2)return;` gilt für jede Figur → in der Ich-Sicht sah man keine Leute (13 gerufen, 0 gezeichnet).
- N1: alle Leute sind dieselbe Puppe („Kettenraucher“), nur mit 8 blassen Tönen (`K3TON`, Unterschied ≤ 0,25) → 1 unterscheidbare Erscheinung unter 13. Polizisten zu Fuß gab es nicht (Zugriff = gerechneter Abstand), Streifenwagen hatten eine Zufallsfarbe.

## Was gebaut ist
- `welt3.py` Block „MH-M N1 Haken“ (nur `MH_M=1 SPIEL=1`, Motor-Datei unverändert, jede Stelle genau einmal): Schleife setzt `luft=false, rennt=nach Tempo, vy=0` und stellt danach alles zurück (try/finally); Ich-Sicht lässt nur die eigene Figur weg; Farbe je Teil (Kopf = Haut, Rumpf = Oberteil, Arme = Ärmel oder Haut, Beine/Füße = Hose) und Statur (Größe, Breite) im Zeichnen; Streifenwagen über `__k3autoFarbe`.
- `tools/karte3/leute_bunt.js`: Erscheinung je Läufer aus Nummer und Gruppe von NPC I (liest `profil()`, entfernt das angelegte `m.npc` wieder – Zeichnen ändert die Simulation nicht); Beamte zu Fuß: je Einheit im Zugriff zwei Figuren in Uniform vom Wagen zur Spielfigur (Weg = `u.fuss` aus polizei2.js); Streifenwagen grün mit weißem Dach.
- Sprungpunkt „Test: Leute – verschieden, Polizei zu Fuß“ (Neu zum Testen, Markt).
- Gegenproben: `?spiegel=1` (Kopplung wieder an), `?leutebunt=0` (alle gleich).

## Nicht gebaut
- Keine neuen Bilder (eine Puppe, ein Gesicht); keine Mützen; Beamte zu Fuß sind nicht treffbar (eigener Schritt, gehört zu „Polizei als Ziel“ in Strang H). Keine Änderung an Kernen.

## Prüfung (vor dem Bau geschrieben)
`test/k3-leute-welt.cjs`: SP1 Spiegel, SP2 Ich-Sicht, SP3 ≥ 5 Erscheinungen unter ≥ 10 Leuten (Farben am Zeichnen gemessen, Haken `__n1dq`), SP4 Beamte zu Fuß gezeichnet und anders als jeder Zivile, Streifenwagen eigene Farbe, Dach gezeichnet. Ausgangswert 1/5, jetzt 5/5; Gegenproben spiegel (SP1 rot), gleich (SP3 rot). Ladetest ok.

## Zweiter Prüfer (7 Befunde)
1 try/finally – behoben; 2 Zeichnen legte `m.npc` an – behoben; 3 Beamte liefen auf der Stelle, Takt von der Bildrate – behoben; 4 SP3 maß Daten statt Zeichnung – behoben (Haken `__n1dq`); 5 SP4: Dach jetzt geprüft, „>160 m gilt als gezeichnet“ entfernt; Zugriff und Wagenfarbe weiter von Hand gesetzt bzw. direkt gefragt (offen, ehrlich: der echte Ablauf steckt im Welttest der Spielrunde SR6/SR7); 6 Breite dehnt in der Seitenansicht die Schrittweite – Spanne verkleinert (0,92–1,12), offen; 7 Dach auch für verwaiste Wagen – behoben.

## Quellen
- `mechaniken-plan.md` Paket N1/N2 (Stand 10.12., 03:3x) – Prüfregel „≥ 10 Leute, ≥ 5 Erscheinungen, Polizei anders; Gegenprobe alle gleich“.
- `src/k3/npc.js` Z. 61–73 PROFIL (Gruppen nach GTA-3-Pedtypen, Stand 25.11.) – Gruppe als Grundlage der Kleidung.
- `bauzettel-spielrunde-mh.md` (Lauf 21/22, 10.12.) – „Polizisten sind keine Läufer“, Zugriff zu Fuß als Abstand (`polizei2.js` u.fuss).
- `strang-lauf.md` Punkt 8 (Motor nur über Haken), 10c/10d.
- Quellen-Check „npc“ (start.py) nicht bestanden, Leseliste in diesem Lauf nicht ganz gelesen – nicht umgangen, im Kurzstand vermerkt.

## Annahmen
- Grundbild der Puppe ist hell (Unterhemd, graue Hose) → Farbfaktoren wirken sichtbar. Geprüft am Atlas `art/probe/glieder/atlas.png` und am Bild `art/karte3/n1/nachher.jpg`.
- `P.lage(u)` liefert Weltmeter {x,y} wie `F.lage` (gleiche Nutzung in polizei_probe.js) – geprüft: Beamte 6 m neben der Figur gezeichnet (SP4).
- `profil()` würfelt fest aus Saat und Nummer (`W(this.saat, …, m.nr)`), ohne Zufallsstrom – gelesen npc.js Z. 127–142.
