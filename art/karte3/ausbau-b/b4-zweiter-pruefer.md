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

## Behebung (Lauf 6, 29.11., 00:1x–00:5x; Bauzettel Fassung 2, Wahl W33)
| Befund | Behebung | geprüft durch |
|---|---|---|
| 1, 2 Hupen an Rot | vor Läufer und Spieler nie, solange der Wagen an Rot wartet (`amRot`) | L1, L2 neue Szenen an Rot; Gegenproben E38, E39 |
| 3 Hupen im ersten Grün | Ungeduld mit eigener Uhr ohne Rotzeit | L3 Schlange bis 10 s nach Grün; E09, E37 |
| 4 Opfer geht auf dem Übergang weiter | Tempo 0 für die Dauer des Liegens, danach zurück (auch wenn eine neue Reaktion übernimmt) | R3 Opfer auf dem Übergang (0,04 m bewegt, danach 1,3 m/s); R32 |
| 5 Raser fest 54 km/h, dahinter, Gehweg | 1,2 × Tempo der nächsten Spur, ohne Spur 8 m/s; nur neben/vor dem Wagen | L5 Raser ohne Spur, Läufer dahinter; E15, E42, E43 |
| 6 Parkrempler wie Unfall | eigene Art `rempler` unter 4 m/s Unterschied | L5 Rempler; E45 |
| 7 Polizei rufen ohne Telefon | zur nächsten Zelle oder Wache (Entfernungsfeld von Polizei I), dort telefonieren, dann melden | R3 Weg zur Zelle (284 von 285 kürzer), Meldung an der Zelle, Zelle am Markt (4 Anrufer, 1 Meldung); R14, R30, R31 |
| 8 Sirene nur am Probe-Knopf | bleibt (Polizei als Autos ist B5); im Bauzettel und Sprungpunkt-Text gesagt | – |
| 9 Wagen fährt Läufer an, streift Geparkten | `angefahren` bzw. `rempler` vom Verkehr | L6 neue Szenen; E52, E53 |
| 10 Ausweichen nur vor dem Spieler | vor dem Einsatzwagen eilen Läufer auf der Fahrbahn weg (Ziele der Sirene); vor Wagen des Verkehrs bleibt es offen (sie fahren nicht auf Gehwegen) | L4 Ziele; E49–E51 |
| 11, 12 Texte | Sprungpunkt-Texte neu gefasst (Rot, Zelle, 14 km/h) | gelesen gegen `REGELN` |
| 13 Melder angefahren | so gewollt (wer angefahren wird, liegt, auch ein Melder; Polizei I setzt ihn danach fort); W31-Text genauer in W33 | – |
| 14 Zufallsstrang | im Kopf des Kerns gesagt (Fliehen würfelt in NPC I) | – |
| 15 `b4-test.txt` veraltet | neu geschrieben | – |
| 16, 19 Fälle und Varianten grün | Szenen ergänzt (Spieler 25 m vorn, ein Läufer 18 m vor dem Hupenden, zweimal am selben Läufer, fahrende Wagen, Taxi, quer rutschend, drei Wagen, Dauer flieht/gafft); Varianten als E37–E53, R26–R33 | Gegenproben 83 |
| 17 F72 (`r.zeige`, Kopie der Gewichte) | Verhalten nach 1 s gemessen (stehend 6 929 ohne Ausnahme, gehend 700 von 713); die Gewichte sind die Tabelle des Bauzettels (W30) in der Prüfung | R3 |
| 18 R2 kippt ohne Fehler | Wahrnehmung an der Lage im Augenblick, in dem der Kern rechnet (Haken an `reagiere`), statt davor | R2; N2 (schauen 2–4,01 s) wieder grün |
| 18 Stärke | dazu Einzelversuche (je Art 300, Ereignis 1 m neben dem Läufer) und Bänder nach Jähzorn, Angst, Gesetz, Alter; 1 400 Ereignisse; 300 Ausweichende (R4) | R09, R10, R12, R26–R29 |
| 20 Flut-Grenze | je Wagen höchstens alle 10 s (nachgerechnet), insgesamt höchstens 1 je s; L8 mit dir auf der Fahrbahn (45-mal in 5 min von 6 Wagen) | L8 |
| 21 Reaktionen blockieren Zeugen | Schweren 0,5/1,5/2,5 zwischen denen von NPC I | R5 (c): 15 Angehupte nehmen eine Bedrohung wahr; R33 |
| 22 Tempo längs | Vektor (vx, vy) | L5 quer rutschend; E46 |
Offen (Bauzettel Fassung 2, „Was weiter nicht“): Polizei kommt (B5), Ausweichen vor Wagen des Verkehrs, Fahren auf dem Gehweg nur über die Grenze ohne Spur; ohne Gegenprobe: „nicht vor einem Liegenden hupen“, „Raser im Sprung“, Dauer des Wegeilens.
