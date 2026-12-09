# Wahlen Strang H (entschieden nach Vorschlag, 09.–11.12., kippbar)

## F1 Auto-Bild der fahrbaren Wagen (Auftrag 2026-12-09-0249-f1, 09.12.2026, 03:13)
- **WH1:** Die fahrbaren Wagen (`karren`) laufen mit `KB_AN=2` (Bild an, eigene Zähler), der Verkehr weiter mit `KB_AN=1`; nach der Schleife `KB_AN=0`. Vorschlag aus dem Plan (Abschnitt 6), Okay 09.12., 01:19.
- **WH2:** Neigung der Bild-Wagen mit derselben Rechnung wie `neige()` im Motor (`neigeAB` in `welt3.py`, Motor unverändert).
- **WH3:** Ein Kasten gilt nur als Wagen, wenn er mindestens 1 m hoch und 1,3 m breit ist (dazu wie bisher 2,5–6,5 m lang). Grund: der zweite Prüfer fand, dass Marken und Stände der Proben (Polizei-Marke 4,4 × 1,8 × 0,4 m, Marktstand 3,0 × 1,0 m) seit dem ersten Autobild-Bau als plattgedrückte Autos gezeichnet wurden. Wagen der Proben (Taxis, Lieferwagen, Renngegner, Absperrwagen: 1,3–1,45 m hoch, 1,7–1,8 m breit) bleiben Bilder.
- **WH4:** Sprungpunkt „Test: Auto-Bild – einsteigen“ 3 m hinter dem Startwagen (F reicht 3,4 m), damit man dort direkt einsteigen kann.

## P Kampf-Prototyp (Lauf H 3, 09.12.2026, 03:55; entschieden nach Vorschlag, 09.–11.12., kippbar)
- WP1 Teilung: Pa (Ablauf, Papierpuppe, Bildatlas) in diesem Lauf, Pb (fal-Phasen, höchstens 5, Stilprüfung) danach – erst muss der Ablauf stehen, sonst passen die Bilder nicht zu den Phasen.
- WP2 Testgelände im Hof bei (1041, 1172), 46 m vom Start: nächster Hof mit 22 × 16 m freier Fläche und Hauswand (Türen, Fenster); Kisten und Auto kommen als Daten dazu (keine Kartenänderung).
- WP3 Tasten nur im Gelände: Maus links Schlag/Schuss, rechts Kontern bzw. Zielen (wie Sleeping Dogs auf dem PC: Angriff und Konter auf der Maus), Leertaste Ausweichen (statt Springen), E Greifen, Q Deckung, R Waffe, 0 Runde neu.
- WP4 Zahlen: Faust 8 / 0,3 s, Gegner 8 je 1 s, Baseballschläger 21 (nahkampf.js); Pistole 25 / 12 Schuss / 1,5 s (schuss.js); Schütze 1,5 s / 40 % / 15 (Streife, kampfreaktion.js). Neu: Kette +15 % je Glied, ab Glied 4 Kopf; schwer ×2,5; Konter 15 (Kopf); Ausholen 0,7 s, Konterfenster die letzten 0,45 s; Ausweichen 0,35 s / 2,2 m; Kniestoß 14; Wurf 10; Umgebung 40; Kopf ×1,5 (nah) bzw. ×4 (Schuss), benommen 1,2 s; Hitstop 0,06 s, stark 0,09 s; Streuung 1° zielend, 4° Hüfte, ×3 blind, +2° je Schuss.
- WP5 Nur ein Gegner greift zugleich an, die anderen kreisen (Sleeping Dogs, Batman-Prinzip) – sonst ist Kontern nicht lesbar.
- WP6 Im Gelände zeichnet die Schicht auch die Spielfigur als Papierpuppe (die Motor-Figur hat keine Schlag-Phasen); außerhalb bleibt alles wie vorher.
- WP7 Deckung ohne Sonderregel: derselbe Strahl gegen Welt, Kisten und Autos entscheidet, ob ein Schuss durchgeht; geduckt 0,75 m, herausschauen 1,35 m.
- WP8 (nach dem zweiten Prüfer): Baseballschläger des Blockers reicht 1,7 m (nahkampf.js); sein Ausholen bleibt 0,7 s wie bei allen Gegnern (nicht 0,6 s Takt), damit der Konter-Zeitpunkt für alle gleich lesbar ist. Ein zu früher Konter sperrt das laufende Ausholen (kein zweiter Versuch, Sleeping Dogs: „zu früh oder zu spät heißt einstecken“). Q/E drehen im Gelände nicht die Kamera. Runde neu auf 0.
