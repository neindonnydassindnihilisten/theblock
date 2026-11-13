# Änderungen des Kollegen in V7 (aus dem Code gelesen, 07.11.2026)

V7 wurde auf V5 aufgebaut (nicht auf V6) und in V8 mit V6 zusammengeführt. Gefunden im Vergleich V5 → V7:

- **Währung in Tonträgern:** 5 Kassetten = 1 Platte, 5 Platten = 1 CD (`TAPEV`=20, `LPV`=100, `CDV`=500 in 00-core.js; `money3`, `fmt`). HUD zeigt CDs, Platten, Kassetten.
- **Tonträger liegen herum** (Kassetten oft, Platten selten, CDs fast nie), ziehen sich wie Pfand zum Spieler.
- **Tonnen und Container treten** (Nahkampf, `kickProps` in 60-game.js): es scheppert, Kassetten fallen raus, jede Tonne gibt nur ein paar her.
- **Bäche mit Schanzen** quer durch Grünflächen (10-level.js), abseits der Fahrbahnen. Sprünge mit Landung, Wackeln, kurzer Zeitlupe, Fahrtwind-Strichen (`onJump`, `onLand`).
- **Schatten:** Schlagschatten für Objekte und Häuser (feste Richtung, tief stehende Sonne).
- Laternen auf beiden Straßenseiten versetzt.
- **Beutel (Q)** mit gezeichneten Symbolen für Waffen, Geld, Pfand, Farbe, Kaution, Zeitungen (`drawItemIcon` in 95-main.js).
- Handy-Uhr als „Knochen“ mit Antenne und Tastenblock.
