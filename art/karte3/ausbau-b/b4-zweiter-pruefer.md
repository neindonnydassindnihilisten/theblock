# Zweiter Prüfer B4 Verkehr ↔ Leute (29.11.2026, 23:5x–00:0x, Lauf 6; eigener Agent, ändert nichts; Stand 6f55471)

Jeder Befund ist ein Fehler. Skripte des Prüfers unter /tmp/claude-0/pruefer4/ (nicht im Repository). Behebung: Abschnitt unten.

**Ergebnis:** 22 Befunde, 20 von 28 eigenen Fehlervarianten grün. Schwerste: Hupen an Rot (1–3), Opfer läuft auf dem Übergang weiter (4), R2 kippt bei einer Änderung ohne Wirkung (18).

### 1. Was es in echt so nicht gibt
1. Wagen an Rot hupt Läufer an, die bei Grün queren (Fall (a) ohne `amRot`; Szene: 3× gehupt bei Rot).
2. Wagen hinter dem Spieler-Auto hupt an Rot (Fall (b) ohne `amRot`).
3. Bei Grün wird sofort gehupt („ungeduld“: `warten` stammt aus der Rotzeit, der Vordermann steht im ersten Grün-Schritt noch).
4. Das Opfer „liegt“ auf dem Übergang und geht weiter (`npc.js` gibt Stehenden auf einem Übergang ihr Tempo zurück; 2,25–3,17 m in 2 s).
5. Raser-Schwelle fest 54 km/h, unabhängig vom Straßentempo (706 Richtungen 30 km/h, 478 mit 50, 8 mit 70); Läufer hinter dem Wagen zählen mit; Fahren auf dem Gehweg wird nicht erkannt.
6. Parkrempler mit 7 km/h an einem leeren Auto wirkt wie ein schwerer Zusammenstoß (60 m Hörweite, helfen, Polizei); nicht nach Tempo gestuft.
7. „Polizei rufen“ = 60 s weggehen, ohne Telefon; Polizei I kennt die Zellen.
### 2. Anforderung nicht umgesetzt
8. Sirene nur an Wagen mit `a.einsatz` (setzt nur der Probe-Knopf); Einsätze von Polizei I fahren nicht als Wagen.
9. Wagen des Verkehrs fährt Läufer an (`fuss.js` zählt es) und streift Geparkte – kein Ereignis.
10. Ausweichen nur vor dem Spieler-Auto (NPC I); nicht vor Einsatzwagen oder zu nahen Wagen des Verkehrs.
### 3. Text oder Wahl behauptet, was der Kern nicht tut
11. „nie in der Schlange an Rot“ (Sprungpunkt, W29) gilt nur für Fall (c).
12. „ruft die Polizei (geht zur Zelle)“ falsch; „0,6 m – der hupt dann“ ohne „ab 4 m/s Unterschied“.
13. Melder werden doch unterbrochen, wenn sie angefahren werden (Opfer-Zweig vor der Melder-Prüfung).
14. „eigener Zufallsstrang“ stimmt nicht ganz: Fliehen über `N.starte` würfelt im Strang von NPC I.
15. `b4-test.txt` veraltet (R6 40 s, L7 216 Ereignisse).
### 4. Prüfung
16. 20 von 28 Fehlervarianten grün (Liste unten).
17. F72: R2 nutzt eine wörtliche Kopie von `gewichte()`; R1–R4 lesen nur `r.zeige` (P15 „Opfer flieht statt zu liegen“ grün).
18. R2 wird rot ohne Fehler im Kern (schauen 2–4,01 s → rot): Wahrnehmung vor dem Ereignis statt zwei Schritte später; P07, P08 nur dadurch rot.
19. Fälle leer ohne rot: hupen/beinahe-Ziel flieht; Dauer gaffen/helfen/melden nie geprüft; L5 (d)(e) nur gegen Stehende (P13, P20); L5 (f) ohne Taxi (P12); L6 ein Paar (P22); R4 nur 6 Fälle; Rot in (a)/(b) und Wechsel auf Grün ungeprüft; L8 „Markt: nichts“ bestanden.
20. Flut-Grenze L8 150 je 5 min, gemessen 3.
### 5. Schnittstellen
21. Reaktionen dieses Kerns blockieren Zeugen für NPC I (Schwere 1: schauen bei Sirene blockiert Schutzgeld, Bedrohung, Streit; Polizei rufen nach Unfall blockiert Raub-Meldung).
22. Probe zählt nur Tempo längs des Wagens – quer rutschend kein Unfall unter 2 m/s Längstempo.

### Fehlervarianten des Prüfers
P01 Hupen vor Spieler bis 30 m grün · P02 Ziel Spieler-Hupen bis 40 m grün · P03 Raser-Umkreis 13 m rot · P04 Beinahe ohne Sperre je Läufer grün · P05 Hupen nach knapp vorbei ohne Sperre grün · P06 Gaffen 2–3 s grün · P07 Polizei rufen 8 s rot (nur Befund 18) · P08 Helfen 12 s rot (nur Befund 18) · P09 Wegeilen 12 s grün · P10 nie auf der Fahrbahn grün · P11 Unfall doppelt fliehen grün · P12 stehendes Taxi kein Unfall grün · P13 Unfall nach eigenem Tempo grün · P14 danach wie gesehen grün · P15 Opfer flieht grün · P16 schimpfen = fliehen rot · P17 Polizei rufen = fliehen rot · P18 Alte helfen grün · P19 Raser im Sprung grün · P20 knapp vorbei nach eigenem Tempo grün · P21 Raser sehen 15 m rot · P22 eine Sperre für alle Paare grün · P23 Sperre angefahren 4 s grün · P24 Opfer Schwere 1 grün · P25 angehupt halb so oft schimpfen grün · P26 Beinahe gesehen doppelt schimpfen rot · P27 Bremsen nur alle 30 s grün · N1/N3 ohne Wirkung grün · N2 ohne Wirkung rot (falscher Alarm).

## Behebung (Lauf 6)
(folgt)
