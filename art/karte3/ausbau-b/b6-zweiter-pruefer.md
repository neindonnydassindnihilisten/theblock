# Zweiter Prüfer B6 „Autos klauen“ (29.11.2026, 04:1x–04:3x; eigener Agent, Vorlage docs/plan/pruefer-vorlage.md)

Bericht des Prüfers in Kurzform (Wortlaut im Lauf, hier je Befund verdichtet). Jeder Befund ist ein Fehler; die Behebung steht unten.

## Befunde
1. **Alarm geht an die Bürger statt an die Polizei** (`auto_alarm` sehen 25 m mit Sichtprüfung, hören 40 m ohne Quelle; wer nur hört, kann melden → Fahndung ohne Beschreibung). Quelle re3-studie 7.2/8: „Polizisten bemerken Alarmanlagen im Umkreis von 20 m“.
2. **Eine Tat zählt doppelt:** Aufbruch und Alarm sind zwei Taten (gemessen 4 statt 2 Punkte, Streife 19 m). Die Quelle zählt „Auto klauen“ einmal.
3. **Die 30 s Alarm wirken nicht:** NPC I und Polizei I werten ein Ereignis nur beim Entstehen aus; Sprungpunkt sagt „30 s, weit zu hören“.
4. **Ein stehengelassener Wagen sperrt die Spur für immer** – gegen verkehr.md Regel 9 („stehenden Hindernissen ausweichen (auch über die Gegenspur, wenn frei)“) und GTA; B3a gilt nur für Wagen in `V.autos`.
5. **Der beraubte Fahrer meldet immer** (Profil, Gesetzestreue und „schweigt“ aus NPC II nicht beachtet; GTA 3: fliehen 75, kämpfen 10, zurückklauen 15).
6. **Die Wagenwahl sperrt das geparkte Auto:** der nächste Wagen überhaupt wird gewählt, erst danach „klaubar“/„zu schnell“ (Taxi 0,1 m, geparktes Auto 0,6 m → „nicht_klaubar“).
7. **Abbruch beim Herausziehen hinterlässt einen Fahrer auf dem Gehweg**, der Wagen fährt weiter (Läufer, `auto_raub` und Meldung schon beim Versuch).
8. **Der Verkehr parkt in einen stehengelassenen Wagen** (freier Bordsteinplatz unter dem Wagen; Sperre `klau` fällt nach 3 m weg; auch Lieferwagen und Taxi).
9. **Die Probe sperrt Fahrgäste nicht** (`frei()` ohne Bus, Bahn, Taxi; gesamt.js sperrt sie).
10. **Die Prüfsumme sieht den Kern nicht** (kein `zustand()`; Math.random statt Zufallsstrang bliebe grün).
11. **Zahlen der Sachfahndung doppelt geführt** (`erkennen_m`, `nacht` im Kern statt aus `P.R`).
12. **„Kennt das Auto“ ohne Sichtprüfung:** alle ungemeldeten Taten bekommen das Auto beim Einsteigen, auch wenn der Zeuge nur hörte oder weg ist.
13. **K8 prüft die 60-s-Lücke nur am Ende** (Variante „Lücke nie gemerkt“: nach 5 s wieder erkannt, bei 55 s Stufe 0 → grün); ebenso „lackiert“.
14. **K8 und K6 lösen grob auf:** Abstand vom Wagen gemessen, erkannt wird vom Spieler (1,85 m daneben); Stützstellen 37/45, 24/40, 21,6/30 m – Raub sehen 38 m und Nacht 0,75 blieben grün.
15. **Ungeprüft:** Reichweite von Alarm und Raub für Zeugen; Stufe nach der Sachfahndung; Alarm-Zeuge macht den Wagen gesucht; Raub-Wagen vor der Meldung nicht gesucht; Sachfahndung bei laufender Fahndung; Fahrgast gesperrt; Wagen am Rand des Blicks; Platz während des Aufbruchs belegt; Abbruch beim Herausziehen; Doppelzählung bei Alarm.
16. **Bauzettel und Kopf des Kerns stimmen nicht mit dem Stand** (verkehr.js ist geändert, npc.js nicht; drei Arten, nicht vier; W39–W44 statt W39–W43).
17. **Sprungpunkt-Texte:** „Alarmanlage (30 s, weit zu hören)“ (Befund 3); „eine Streife, die es sieht … das Auto“ vermischt Streifen- und Zeugenfall.

## Fehlervarianten des Prüfers (`test/k3-autoklau.cjs --kerne … --mutation --nur …`, Fassung 1)
| Name | Stelle | ROT |
|---|---|---|
| k-0 Kontrolle | `im_auto` entfernt | K13 |
| k-1 | auto_alarm hören 40 → 4 | grün |
| k-2 | Schwere auto_gesucht 1 → 3 | grün |
| k-3 | Alarm nicht in `taten` | grün |
| k-4 | Höchstzahl ohne `x !== drin` | grün (gleichwertig) |
| k-5 | gesamt.js `frei()` ohne Fahrgast | grün |
| k-6 | Anzeige mit Math.random | grün |
| k-7 | Rücksprung bei laufender Fahndung entfernt | grün |
| k-8 | `w.erkannt` nie gesetzt | grün |
| k-9 | Raub-Wagen gleich gesucht | grün |
| k-10 | `hind_abstand` 1,5 → 6 | grün (fast gleichwertig) |
| k-11 | `imBlick` nur die Mitte | grün |
| k-12 | kein Abbruch, wenn der Platz nicht mehr `fest` ist | grün |
| k-13 | auto_raub hören 15 → 60 | grün |
| k-14 | verkehr.js `hindernisAuf` 1,1 → 0,3 m | K10 |
| k-15 | `T.merkmale` auch nach der Meldung | grün (fast gleichwertig) |
| k-16 | nacht 0,6 → 0,75 | grün |
| k-17 | erkennen_m 40 → 44 | K8 |
| k-18 | auto_raub sehen 30 → 38 | grün |

Fragen des Prüfers an den Projektinhaber: Melden Bürger einen Autoalarm, oder bemerkt ihn nur die Polizei bis 20 m? Fährt der Verkehr um stehengelassene Autos herum? Meldet der beraubte Fahrer immer?

## Behebung (Fassung 2, 29.11., 04:4x–05:0x)
Alle 17 Befunde behoben, Einzelheiten im Bauzettel Abschnitt 4 und in den Wahlen W40 Fassung 2, W44, W45. Fehlervarianten des Prüfers als Gegenproben übernommen (test/k3-autoklau-mutationen.cjs): k-1 → M32f, k-2 → M39e, k-3 entfällt (Alarm keine Tat; M32e/M32g), k-5 → M76, k-6 → M75, k-7 → M39b, k-8 → M39c, k-9 → M39d, k-11 → M77, k-12 → M72, k-13 und k-18 über die genauen Stützstellen (K6), k-16 → M39; dazu M23–M23c (Fahrer), M64–M74 (stehender Wagen, Platzsperre, Wahl, Zustand). k-4 und k-10 gleichwertig (der gefahrene Wagen ist immer im Blick; Kreisabstand: von hinten hält der Verkehr am hinteren Kreis), k-15 fast gleichwertig (nach der Meldung liest Polizei I die Merkmale der Tat nicht mehr).
