# Bauzettel S – Spielrunde: Kampf mit Maus gegen echte Leute (Strang H, Lauf 21, 10.12.2026)

Auftrag 2026-12-10-0350-schleife. Rahmen „Ja, beide Stränge, 3 Tage“ (09.12., 00:00); Vorrang nach `strang-lauf.md` 10c/10d (Mittagsfassung 10.12., 12:00; Maßstab des Projektinhabers 10.12., 03:35: „grobe Systeme schon funktionieren, sodass man etwas Spaß haben kann, wie mit Waffen oder Leuten interagieren, vor der Polizei fliehen bzw kämpfen“). Vorgabe im Kurzstand H: „Kampf-Prototyp P muss bis 10:15 in der Hauptfassung gegen echte Leute und Polizei wirken“.

## Bestand (gemessen vor dem Bau, Hauptfassung frisch gebaut, sha1 c8e2188dadaa)
- Die Kerne der Schleife sind da und verbunden: `schuss.js`, `nahkampf.js` → Ereignisse → `kampfreaktion.js` (Taten), `npc.js` (Zeugen fliehen, gaffen, melden), `polizei.js` (Melder geht zur Zelle, Fahndung, Streife), `polizei2.js` (Zugriff, Festnahme, Abschütteln).
- **Es fehlte die Hand:** Kampf gegen Läufer ging nur über Knöpfe (Menü L „Kampf: schießen/zuschlagen“, Entwickler-Menü). Maus und Tasten wirkten nur im Testgelände des Kampf-Prototyps gegen dessen drei Papierpuppen.
- Erkundung `/tmp`: ein Schuss am Markt → nach rund 45 echten Sekunden meldet ein Zeuge (Stufe 1, 2 Punkte), eine Streife fährt aus rund 800 m an (rund 1–2 min). Die Polizei erkennt den Spieler nur mit Beschreibung des Zeugen oder wenn eine Einheit die Tat sieht (Entscheidung 11.11.).
- **Polizisten sind keine Läufer:** Streifen sind Wagen auf dem Spurnetz, der Zugriff zu Fuß ist ein gerechneter Abstand. Auf Polizei schießen geht deshalb nicht (gehört zu N1 „Polizei sichtbar“, Strang M, und einem eigenen Schritt danach).

## Was gebaut wird
1. **Schicht `tools/karte3/kampf_welt_schicht.js`** (Block `MH-H S` in `welt3.py`, Schalter `MH_HS=1`; `?kampfwelt=0` aus): Maus links auf der Bildfläche = Schuss (`schuss.js` `schiesse()`, gehalten im Takt der Waffe weiter) bzw. Faustschlag/Schlagwaffe (`nahkampf.js` `schlag()`); Taste R = nachladen (`lade()`). Ort und Blick wie die Proben (`gleiche_ab`). Nicht im Auto, nicht in der Flug-Kamera, nicht im Testgelände von P. Klicks auf Menüs zählen nicht (nur Ziel = Bildfläche).
2. Rückmeldung: Fadenkreuz (Schulter/Ich-Sicht), Mündungsblitz, Treffermarke, Klang aus Klangerzeugung. Treffer, Schaden, Munition, Taten rechnen nur die Kerne.
3. Sprungpunkt **„Test: Spielrunde – Waffe, Leute, Polizei“** am Markt (Stelle von „Test: Gesamt – Markt“), Text „So probierst du die Schleife“.

## Was nicht
Keine Änderung an Kernen, Motor (`welt_motor.html`), `fahren.js`, Karte, Bildern; keine Polizei-Figuren (N1), kein Waffenrad, keine neuen Zahlen (Fahndungszeiten bleiben die der Regel „nur mit Zeugen“). 0 fal-Bilder, keine Namen.

## Was unbemerkt falsch sein kann, und womit gemessen
Vor dem Bau geschrieben: `test/k3-spielrunde-welt.cjs` (echte Maus- und Tastenereignisse über Playwright auf der Bildfläche).
- SR1 Sprungpunkt in „Neu zum Testen“; SR2 Pistole über den Entwickler-Knopf; SR3 Maus links trifft den Läufer 8 m vor der Figur (Schuss gezählt, Leben sinkt); SR3c R lädt; SR3b ohne Schusswaffe Faustschlag trifft.
- SR4 Leute reagieren (Reaktionen und Fliehen > 0); SR5 Fahndung > 0 in ≤ 120 s; SR6 Streife ≤ 60 m bei laufender Fahndung in ≤ 240 s; SR7 Polizei handelt (Zugriff oder Schuss) – die Figur schießt noch einmal, sobald eine Streife bis 40 m da ist; SR8 Abschütteln (500–700 m weg, keine Streife in 200 m) → Fahndung 0 in ≤ 300 s.
- Grenzen in echten Sekunden = Spielsekunden / Tempo der Uhr (30).
- Ausgangswert auf der Hauptfassung ohne Schicht: `art/karte3/spielrunde/sr-vorher-lauf21.txt` (SR1, SR3, SR3b, SR3c, SR5–SR8 rot; SR2 dort durch einen Fehler des Tests rot – Knopf liegt in `#uiFenster`, behoben).
- Gegenprobe `--gegenprobe ohneschicht` (`?kampfwelt=0`) → SR3 rot.
- Zufall: Melder und Streifen hängen vom Bildtakt ab – zwei Läufe sind nicht gleich (gemessen: einmal keine Meldung in 240 s, einmal Meldung nach 36 s). Darum SR7 mit „nachlegen“ wie ein Spieler.

## Woran fertig
Welttest grün, Gegenprobe rot, Ladetest grün, zweiter Prüfer ohne offene Befunde, Sprungpunkt und Anleitung für die Mittagsfassung; danach Bau der Hauptfassung mit `MH_HS=1` durch den Lauf, der die Mittagsfassung baut.

## Quellen
- `strang-lauf.md` 10c/10d (Stand 10.12., 03:38) – Maßstab der Testfassung, Welttest der Schleife Pflicht.
- `mechaniken-plan.md` Abschnitt 4 (Stand 10.12., 03:34) – Testfassung geht vor, fehlende Glieder der Schleife vor N1/N2.
- `erfahrungen.md` Abschnitte 5 und 6 (Stand 09.12.) – Polizei verzögert, nur mit Zeugen; Waffen, Maus links.
- `bauzettel-kampfprobe-mh.md` (P) – Steuerung Maus links/R, Klang, Fadenkreuz.
- `bauzettel-schusswaffen-ab.md`, `bauzettel-nahkampf-ab.md`, `bauzettel-kampfreaktion-ab.md` – Schnittstellen `schiesse()`, `schlag()`, `lade()`, Taten.
- `entscheidungen.md` 11.11. – Fahndung nur mit Zeugen oder Sicht der Polizei.

## Annahmen
- A1 `schuss.js` und `nahkampf.js` brauchen nur Ort und Blick des Spielers; geprüft: die Proben (`schuss_probe.js`, `nahkampf_probe.js`) tun genau das (`gleiche_ab`), SR3/SR3b treffen.
- A2 Maus links auf der Bildfläche ist zu Fuß frei: geprüft im Motor (`cv` mousedown nur Zeigersperre/Kamera), Kampf-Prototyp nur im Gelände (`aktiv`), keine andere Schicht hört Maus links auf `cv`.
- A3 Taste R ist zu Fuß frei: im Motor nur Gang „R“ im Auto, in den Schichten nur im Testgelände von P.
- A4 Ein Fehlschuss ist eine Tat „Schüsse“: geprüft in `kampfreaktion.js` (Ereignis `schuss` ohne Ziel zählt).

## Lauf 22 (10.12., 04:49–): zweite Durchsicht und zweiter Prüfer
- **Maus fangen (SR3d):** in Schulter-/Brust-Sicht fängt der erste Klick die Maus (`welt_motor.html` Z. 289), Ziehen ohne gefangene Maus dreht die Kamera – vorher schoss jeder solche Klick mit. Jetzt schießt die Schicht dort nur bei gefangener Maus; von oben schießt jeder Klick geradeaus in Blickrichtung der Figur. Gegenprobe `--gegenprobe mausfrei` (`?kampfwelt=gegenprobe`).
- **Zweiter Prüfer (16 Befunde, Antwort sinngemäß im Auftrag 2026-12-10-0450-schleife2):** behoben 1–3 (WH99, siehe unten), 4 (Node-Test `test/k3-polizei-anwohner.cjs` AW1–AW5, Ausgangswert gegen den Kern von Lauf 21 1/5 `aw-vorher-lauf22.txt`, jetzt 5/5, Gegenproben 4/4 `aw-lauf22.txt`), 6/7 (Schicht aus bei Pause-Menü, Menü L, Beutel, Stadtplan, Basis-Blatt, Menü-Schicht, Drinnen-Ansicht; `mouseup` in der Erfassung), 8 (Grund kurz unter dem Fadenkreuz; Fadenkreuz aus, wenn der Kern sperrt), 9 (Hinweis bei `pointerlockerror`), 10/15 (Sprungpunkt-Text), 11 (SR5 nennt die Quelle, nur Zeuge/Anwohner/Polizei), 13 teilweise (SR9: Menü L offen – kein Schuss, kein Nachladen; Maus gedrückt, Menü auf, loslassen, zu – kein Weiterfeuern), 14 (SR6 nur Einheiten im Einsatz).
- **Offen:** 12 (SR3 nutzt `ziel_hin`, Blick und Kamera gleich – ein falscher Winkel fiele nicht auf; Ziel hinter der Figur nicht geprüft), 13 Rest (Beutel, Stadtplan, Drinnen, Auto, Flug einzeln im Welttest), 16 (Annahme „keine andere Schicht hört Maus links“ war falsch – Menü und Beutel fangen in der Erfassung; behoben durch Befund 6).
- **WH99 (entschieden nach Vorschlag, 09.–11.12., kippbar):** Anwohner melden ungemeldete **Schüsse** (nicht lautlose Tötungen) erst nach **1500 Spiel-s** (50 echte s, nach der Zeit eines Zeugen), nur wenn bei der Tat **Leute in 150 m** waren, und nicht, wenn ein Zeuge dieser Tat eingeschüchtert oder bestochen wurde (`T.geschwiegen`). Änderung in `polizei.js` nur in den markierten Stellen `MH-H S`.
- **Gemessen auf dem Bau mit allen Schaltern + `MH_HS=1` (haupt5):** `sr-haupt5-lauf22.txt` **ALLES GRÜN** (SR1–SR9): Fahndung nach 18 s über einen Zeugen, Streife ≤ 60 m nach 96 s, Zugriff nach 100 s, abgeschüttelt in 113 s. `k3-polizei.cjs`: nur P5 rot, am Kern vor Lauf 21 genauso (vorbestehend).

## Lauf 23 (10.12., 05:49–): Befunde 12 und 13 Rest
- Welttest SR3e (Kamera ≠ Körper) und SR9b (Beutel, Stadtplan, Drinnen, Auto, Flug einzeln) vor jeder Änderung; Ausgangswert rot nur durch zwei Testfehler (LH47); Schicht unverändert. Gegenproben `blickfigur` (SR3e rot) und `offenfrei` (SR9, SR9b Drinnen/Flug rot). Voller Lauf `art/karte3/spielrunde/sr-haupt-lauf23.txt` ALLES GRÜN. Befunde 12 und 13 geschlossen.
