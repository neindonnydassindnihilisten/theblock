# Bauzettel A9 – Telefon-Aufträge (Spur A „Geld und Aufstieg“, Lauf 11, 29.11.2026, 04:55; Fassung 2 nach dem zweiten Prüfer, Abschnitt 6)

Auftrag 2026-11-29-0450-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Aktivitäten: Telefon-Aufträge“; Ideen-Durchgang `erfahrungen.md` 12: „Ja, Claude entscheidet“; Abschnitt 4: A9 vor A7, solange Spur B läuft). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`, Lauf 11). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/telefon.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, fester Zufall aus Saat, Zelle und Zeitfenster, Geld nur über `geld.js`) und die Ortsdaten `art/karte3/telefon-daten.json` (Werkzeug `tools/karte3/telefon_daten.py`):
1. **Klingelnde Münztelefone** (erfahrungen.md 12: „klingelndes Münztelefon, Boss der Crew am Apparat“): die 162 Telefonzellen von Polizei I (eine Wahrheit). Je **Viertel klingelt eine Zelle**, gelost je **Zeitfenster von 6 Spielstunden** (fester Zufall; dieselbe Zelle kann wieder gelost werden). Am Apparat: **[Auftraggeber]** (Platzhalter – Crews und Bosse sind Spur C, Paket C5).
2. **Abnehmen** zu Fuß bis 3 m (wie der Taxi-Anruf an der Zelle): ein **Angebot** (Art, Stufe, Lohn, Frist, Orte). **Annehmen** an derselben Zelle im selben Fenster; danach läuft der Auftrag. Höchstens ein Auftrag zugleich; solange er läuft, klingelt keine Zelle. **Fassung 2:** nach einem angenommenen Auftrag klingelt im selben Fenster keine Zelle mehr (höchstens ein Auftrag je Fenster); ein Angebot verfällt beim Fensterwechsel und wenn der Spieler über 3 m weggeht.
3. **Zwei Arten** (die übrigen acht alten Arten brauchen Kampf, Crews, Autos klauen oder Rennen und warten – Abschnitt 2):
   - **Kurier:** Paket an einer Haustür abholen (zu Fuß bis 2 m), an einer anderen Haustür abgeben (zu Fuß bis 2 m). Abholen in 5 echten Minuten, Abgeben in der **Frist** (Weg auf dem Gehwegnetz ÷ Tempo der Stufe + 24 s; Tempo Fassung 2: 3,5 / 4,25 / 5,0 m/s).
   - **Fahrdienst:** ein **[Fahrgast]** (Platzhalter) wartet an einem Bordsteinplatz. Im **eigenen Auto** bis 8 m heranfahren und anhalten (unter 1 m/s): er steigt ein. In der Frist (Fahrzeit ohne Verkehr ÷ Anteil der Stufe + 20 s) zum Ziel-Bordstein, dort bis 8 m anhalten: er steigt aus. Steigt der Spieler vorher aus oder wechselt das Auto, ist der Fahrgast weg.
4. **Stufen nach Ruf** (Ruf als Leiter, A4): Stufe 0 ab Ruf 0, Stufe 1 ab 12, Stufe 2 ab 35 (die Schwellen von Juwelier und Transporter). Höhere Stufe: mehr Lohn, knappere Frist (Stufe 2 beim Kurier knapp unter Rennen 5,6 m/s). Das Angebot hat die höchste Stufe, die der Ruf beim Abnehmen erlaubt.
5. **Lohn** bei Erfolg: Kurier 500 DM, Fahrdienst 300 DM (`daten/preise.json` → auftrag), × (1 + 0,5 × Stufe) (Fassung 2; 500 / 750 / 1 000 bzw. 300 / 450 / 600 DM), auf 10 DM gerundet, **Schwarzgeld bar** von auswärts (`schoepfe(… 'w', 'auswaerts')` – der Auftraggeber steht außerhalb der Stadt-Wirtschaft, bis die Crews eigene Töpfe haben). **Ruf +3** (`aufstieg.gib('auftrag')`).
6. **Scheitern:** Frist um, Abholfrist um (auch beim Fahrdienst: 5 echte Minuten, Auto holen eingeschlossen), Festnahme (Zähler von Polizei II), Fahrgast weg, Aufgeben. Kein Lohn, kein Ruf, sonst nichts (Ruf sinkt nie – offene Frage aus A4).
7. **Sperren:** Abnehmen und Annehmen nicht im Gewahrsam, nicht drinnen, nicht unterwegs (Bus, Bahn, Taxi), nicht im eigenen Auto, nicht ab Fahndung Stufe 2 (wie Taxi-Anruf). Übergaben des Kuriers nur zu Fuß draußen.
8. **Ereignisse** `auftrag_angenommen`, `auftrag_uebergabe` (Reichweite 10 m), `auftrag_ende` – nur zum Mitzählen und für die Anzeige; Leute und Polizei reagieren in A9 **nicht** (offen, Frage).
9. **Sichtbar** in der Probe-Spieldatei der Spur (Zettel „Telefon-Auftrag“, Marken an klingelnden Zellen und Zielen, Sprungpunkte „Test: A9 – …“), Ladetest; in der Gesamtwelt (`gesamt.js`, markierte Stelle) angemeldet.

## 2. Was nicht gebaut wird
Kein Gespräch, keine Stimme, keine Sprüche (Platzhalter); keine Arten mit Kampf (Abrechnung, Großreinemachen, Stellung halten, Laster abfangen, Knallbonbon – Spur C pausiert), kein Auto besorgen (B6 Autos klauen läuft in Spur B), kein Rennen (B9), kein Crossing (Sprühen ist weg, C5 „ohne Sprühen“); keine Crews und kein Respekt je Crew; kein wachsender Lohn je erledigtem Auftrag (altes Spiel: +15 % je Auftrag ohne Grenze – gestrichen, die Stufen tragen das Wachstum); kein Paket als Ware (Polizei II zieht es nicht ein, die Festnahme beendet den Auftrag); keine Wegweiser im Motor (`welt_motor.html` gesperrt – die Probe zeigt Marken).

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Telefon ↔ Geld | `schoepfe('sp:bar', lohn, 'w', 'auswaerts')` beim Erfolg, sonst nichts | Geld ohne Erfolg; zweimal Lohn; sauberes Geld; Geld aus einem Topf der Stadt | T1 (zwei Welten: jeder Topf außer Bargeld gleich), T5 |
| Telefon ↔ Aufstieg | `gib('auftrag')` beim Erfolg; `ruf` beim Abnehmen (Stufe) | Ruf ohne Erfolg; Stufe über dem Ruf | T5, T6 |
| Telefon ↔ Polizei I | liest `telefone` (Lage), `fahndung.stufe` | Zelle, die es bei Polizei I nicht gibt; Annehmen ab Stufe 2 | T2, T7 |
| Telefon ↔ Polizei II | liest `z.festnahmen` (Zähler, LA7/LA10) und `gewahrsam` | Auftrag überlebt eine Festnahme (auch im Zeitsprung) | T7 |
| Telefon ↔ Fahren (eigenes Auto) | Übergabe `auto()` → `{id, v}` oder nichts | Fahrgast steigt in ein fahrendes Auto, bleibt nach dem Aussteigen drin | T4 |
| Telefon ↔ Mitfahren, Taxi, Bahn | Übergabe `unterwegs()` | Abnehmen oder Übergabe als Fahrgast | T7 |
| Telefon ↔ Ereignisse | `melde` je Annahme, Übergabe, Ende | mehr als 4 Ereignisse je Auftrag (angenommen, 2 Übergaben, Ende); Ereignis ohne Vorgang | T8 |
| Telefon ↔ Uhr | Fenster aus `uhr.t`; Fristen als Spielzeit-Ende (echte Sekunden × Tempo beim Annehmen) | Auftrag ohne Ende (Grundsatz 12); Frist hält über einen Zeitsprung | T3, T4 (Sprung) |

## 4. Regeln mit Zahlen (alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
| Regel | Zahl | Herkunft |
|---|---|---|
| klingelnde Zellen | eine je Viertel (7), je Fenster 6 Spielstunden (12 echte Minuten); nach einem angenommenen Auftrag keine mehr im Fenster | GTA 2: Telefone je Bande; hier ohne Crews je Viertel (A) |
| Abnehmen, Annehmen | zu Fuß bis 3 m an der Zelle | wie Taxi-Anruf (`taxi.js`) |
| Stufen | Ruf 0 / 12 / 35 | `aufstieg.js` (Juwelier 12, Transporter 35); altes Spiel: Stufe nach Respekt −30 / 20 / 50 (umgedeutet) |
| Lohn | Kurier 500 DM, Fahrdienst 300 DM, × (1 + 0,5 × Stufe), auf 10 DM | `daten/preise.json` auftrag; Rundung aus `alt/src/65-missions.js` (gelesen); dort × (1 + Stufe) mit Wachen am Ziel – ohne Kampf halber Zuschlag (Fassung 2, Befund 1) |
| Ruf | +3 je Erfolg | `erfahrungen.md` 8 („Auftrag 3“), `aufstieg.js` quellen |
| Abholfrist | 300 echte s | A (Grundsatz 12: „Nichts hängt für immer“); längster Abholweg 500 m Netz zu Fuß 217 s |
| Kurier-Frist | Netz ÷ (3,5 / 4,25 / 5,0 m/s) + 24 s | altes Spiel: Luftlinie ÷ 5,5 + 24 (umgedeutet auf den Netzweg); Motor: gehen 2,3 m/s, rennen 5,6 m/s |
| Fahrdienst-Frist | Fahrzeit ohne Verkehr ÷ (0,5 / 0,6 / 0,7) + 20 s | altes Spiel: Luftlinie ÷ 5 + 20 (umgedeutet); 0,7 wie Vorspulen im Taxi (`gamedesign-1125.md`) |
| Übergabe Kurier | zu Fuß bis 2 m | altes Spiel 1,2 / 1,4 Felder (umgedeutet) |
| Fahrgast | im eigenen Auto bis 8 m, unter 1 m/s | Bordstein liegt 2,2 m neben der äußeren Spur (gemessen); 1 m/s wie Aussteigen im Taxi |
| Wege je Zelle | 4 Kurier (Abholung 80–500 m Netz von der Zelle, Abgabe 400–1 200 m Netz weiter), 4 Fahrdienst (Fahrgast 80–500 m Luftlinie, Ziel 600–2 000 m Fahrweg) | A |
| Art und Weg des Angebots | fester Zufall (Saat, Zelle, Fenster): Kurier oder Fahrdienst je 50 %, einer der 4 Wege; ohne Übergabe „eigenes Auto“ nur Kurier | A |
| Ereignisse | Übergabe 10 m, Dauer 60 Spielsekunden | A; Dauer wie `fund.js` (ereignis_s) |

## 5. Prüfung zuerst (`test/k3-telefon.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/telefon-ausgangswert.txt` = „Kern fehlt“)
- **T1 Geld stimmt:** zwei Welten (mit und ohne Aufträge, 3 Spieltage, 6 Aufträge): jeder Topf außer Bargeld nach jedem Spieltag gleich; Bargeld genau + Summe der Löhne, alles Schwarzgeld; `geld.pruefe()` 0.
- **T2 Zellen und Klingeln:** Zellen = Telefone von Polizei I (Kennung und Lage); je Fenster und Viertel genau eine klingelnde Zelle, aus der reinen Funktion nachgerechnet über 2 Tage; Wechsel genau an der Fenstergrenze (5:59:59 / 6:00:00); keine klingelt, solange ein Auftrag läuft; die angenommene Zelle schweigt bis zum nächsten Fenster.
- **T3 Kurier:** Abnehmen genau 3,0 m ja, 3,1 m nein; Abholung genau 2,0 m ja, 2,1 m nein; Frist genau auf der Grenze (ein Schritt davor geschafft, danach gescheitert) für alle drei Stufen; Abholfrist ebenso; Abgabe nur am richtigen Haus.
- **T4 Fahrdienst:** einsteigen nur im eigenen Auto bis 8 m unter 1 m/s (1,0 m/s nein); aussteigen am Ziel ebenso; Spieler steigt aus → gescheitert; anderes Auto → gescheitert; Frist auf der Grenze; Zeitsprung über die Frist → gescheitert.
- **T5 Lohn und Ruf:** Lohn je Art und Stufe genau (500/1 000/1 500, 300/600/900 DM), Schwarzgeld; Ruf +3 nur bei Erfolg, nie beim Scheitern; zweiter Aufruf zahlt nicht noch einmal.
- **T6 Stufe nach Ruf:** Ruf 11/12, 34/35 → Stufe 0/1, 1/2; Stufe fest ab dem Abnehmen.
- **T7 Sperren:** Gewahrsam, drinnen, unterwegs, im Auto, Fahndung 2 (1 geht) – bei Abnehmen, Annehmen und Kurier-Übergabe; Festnahme beendet den Auftrag, auch wenn der Zähler im Zeitsprung steigt.
- **T8 Ereignisse und Gleichlauf:** je Auftrag genau angenommen, Übergaben (Kurier 2, Fahrdienst 2), Ende; zwei gleiche Welten gleiche Prüfsumme, andere Saat anderes Angebot; Prüfsumme sieht Phase und Frist.
- Langlauf (Messgröße): 3 Spieltage je Fenster ein Auftrag an der nächsten klingelnden Zelle, Wege zu Fuß bzw. im Auto mit Bezugstempo; Lohn je echte Stunde gegen Tagelohn (8 DM/h) und Ticken.
- Gegenproben als Mutationen des Kerns (`test/k3-telefon-mutationen.cjs`): je Regel und Zahl mindestens eine; Gesamtwelt `test/k3-telefon-gesamt.cjs` (Ausgangswert zuerst).

## 6. Gebaut und gemessen (Lauf 11, 29.11.2026; Fassung 2)
- **Daten:** 162 Zellen in 7 Vierteln, 648 Kurier- und 648 Fahrdienst-Wege (`telefon-daten.json`, byte-gleich bei zweitem Lauf). Kurier-Netzweg 403–1 198 m (Median 869 m), Fahrdienst 604–1 998 m Fahrweg, 54–205 s ohne Verkehr (Median 121 s).
- **Prüfung** `test/k3-telefon.cjs`: Ausgangswert „Kern fehlt“; Fassung 1 8/8 mit 96/96 Gegenproben (10 zuerst grün, Fälle ergänzt); Fassung 2 8/8 mit **113/113** (`art/karte3/telefon-test.txt`); die neuen Fälle am Kern Fassung 1 gemessen: 7 von 8 Prüfungen rot (F79).
- **Langlauf** (3 Spieltage = 2,4 echte Stunden, je Fenster ein Auftrag an der nächsten klingelnden Zelle, Bezugstempo zu Fuß 4,0 m/s, Auto holen 60 s, fahren 0,7 × ohne Verkehr): 12 Aufträge, alle geschafft, Ruf von 0 auf 36 (Stufe 0/1/2: 4/8/0), 5 600 DM schwarz = **rund 2 330 DM je echte Stunde** (Tagelohn 240 DM je echte Stunde). Fassung 1 hätte ohne Pause und mit × (1 + Stufe) rund 4 500 DM je echte Stunde gebracht.
- **Gesamtwelt** `test/k3-telefon-gesamt.cjs`: Ausgangswert 0/5, dann 5/5 mit 10/10 Gegenproben (echtes Geld, Aufstieg, Polizei I und II, eigenes Auto, Fahrgast-Kerne).
- **Probe der Spur:** Gruppe „Ausbau A9 (Probe): Telefon-Aufträge“, Zettel, Säulen und Ziel-Kästchen; Sprungpunkte „Test: A9 – Telefon-Auftrag: Kurier“ und „… Fahrdienst“; Ladetest ok (`art/karte3/ausbau-a-welt-lauf11.txt`); Hauptspieldatei byte-gleich.
- Fehler am ersten Lauf: die Prüfung nahm den Grenzschritt der Frist einen Schritt zu spät (Schleifenbedingung); im Ladetest las ich die Abholung nach einem zweiten Sprung, die Abholung war schon beim Aussteigen geschehen; eine Zeile der Verknüpfung wiederholte eine Zeile der Ware (LA18 erneut, mit dem Suchskript gefunden).

### Befunde des zweiten Prüfers (A9, Lauf 11; 14 Befunde, 16 von 28 eigenen Fehlervarianten grün)
1. Höhere Stufe ohne Gegengewicht (alt: Wachen am Ziel) → **Lohn × (1 + 0,5 × Stufe), Kurier Stufe 2 mit 5,0 m/s** (Frage an den Projektinhaber: Risiko statt Lohnabschlag?).
2. Bis 7 Aufträge je Fenster, 19-facher Tagelohn → **höchstens ein Auftrag je Fenster**; jetzt rund 10-fach (Frage).
3. Abholfrist beim Fahrdienst ungeprüft → Regel genannt (5 echte Minuten, Auto holen eingeschlossen), Fall auf der Grenze.
4. `ereignis_s` ohne Quelle → wie `fund.js`, in der Tabelle.
5. Angebot verfällt nie → **verfällt beim Fensterwechsel und beim Weggehen** (Fälle in T2, T7).
6. Text „eine andere“ falsch (6 % dieselbe) → Text „neu gelost“; „angenommene erst im nächsten Fenster wieder“ → Pause beschrieben.
7. Zettel „Ruf +3“ fest → aus `aufstieg.R.quellen.auftrag`, ohne Aufstieg kein Ruf-Text.
8. Knopf „Zeitfenster vorspulen“ ließ einen laufenden Auftrag scheitern → nur ohne Auftrag.
9. Zellen ohne Polizei I aus den eigenen Daten → Gesamtwelt übergibt `|| []` (wie Taxi).
10. Langlauf 1 statt 3 Tage, falsch beschriftet → 3 Tage, ein Auftrag je Fenster, Stufen gezählt.
11. Rundung ungeprüft → Fall mit 333 DM über `regeln` (330 / 500 / 670 DM).
12. Prüfsumme ohne Auto-Kennung, Tempo; Lücken bei Festnahmen-Stand, Lohn, Angebot → in der Prüfsumme, Fälle in T8.
13. Ohne Geld Absturz beim Erfolg, ohne Auto unlösbare Fahrdienste, Buchung ungeprüft → klarer Fehler beim Bau, ohne Auto nur Kurier, Lohn und Ruf nur nach Buchung (Grund „buchung“; die Buchung von auswärts kann heute nicht scheitern – gleichwertig, keine Gegenprobe).
14. Probe mit fester Saat 1 → wie alle Proben der Spur (offen, für den Zusammenführ-Lauf).
- Grüne Varianten V1, V6, V7/V26, V15, V17–V20, V27 sind Fälle und Gegenproben („Prüfer V…“); V24 ist in Fassung 2 gleichwertig (das Fenster räumt das Angebot schon), V8, V22, V23, V28 gleichwertig/harmlos.

## Quellen
- `docs/plan/ausbau-1127.md` (Stand 29.11.2026, ganz gelesen): Umfang „Aktivitäten: Telefon-Aufträge“, Abschnitt 4 (A9 vor A7), Abschnitt 5 (Nachtrag, Ende 29.11., 21:30).
- `docs/plan/erfahrungen.md` (Stand 13.11.2026; Abschnitte 8, 12, 19–21, 23 gelesen): „klingelndes Münztelefon, Boss der Crew am Apparat; zehn Arten …“; „Ruf als Leiter: … Auftrag 3“.
- `docs/plan/verbindungen.md` (Fassung 3, ganz gelesen): Grundsatz 12 „Nichts hängt für immer“, Plätze (Telefon), Grundsatz 2 (Ereignisse wirken in der nächsten Runde).
- `docs/plan/pruefer-vorlage.md` (ganz gelesen): zweiter Prüfer, „Was davon gibt es in echt nicht?“.
- `daten/preise.json` → auftrag (Kurier 500, Fahrdienst 300 DM; altes Spiel); `daten/erfahrung-altes-spiel.json` → RUF_FOR (auftrag 3), TPL (Formeln in `alt/src/65-missions.js`, nur gelesen: Stufe über Respekt, Lohn × (1 + Stufe) × (1 + 0,15 × erledigt) auf 10 DM, Kurier-Frist Weg ÷ 5,5 + 24, Fahrdienst Weg ÷ 5 + 20, Übergabe 1,2–1,4 Felder, Fahrgast steigt bei stehendem Auto bis 2,4 Felder ein).
- `docs/plan/bauzettel-polizei-gd.md` (Telefonzellen: 162, Statista 4415), `bauzettel-taxi-gd.md` (Anruf an der Zelle bis 3 m; Sperre ab Stufe 2), `gamedesign-1125.md` (Vorspulen im Taxi 0,7 × Straßentempo).
- `tools/welt_motor.html` (nur gelesen): gehen 2,3 m/s, rennen 5,6 m/s.
- Netz (29.11.2026, gesucht „Fahrradkurier Stundenlohn 1996“): keine Tabelle gefunden – die Löhne bleiben Spielwerte des alten Spiels (Verbrecherlohn, kein Marktlohn).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Die 162 Zellen liegen auf dem Gehwegnetz** – `polizei-daten.json` → telefone `[Punkt, x, y]`, der Punkt ist ein Knoten von `gehwege.json` (Dijkstra startet dort; alle 162 erreichen Haustüren in 80–500 m).
2. **Jede Zelle hat Wege beider Arten** – gemessen: 648 Kurier- und 648 Fahrdienst-Wege, keine Zelle ohne.
3. **Zellen liegen mindestens 60 m auseinander** (gemessen 60,35 m) – Abnehmen bis 3 m trifft nie zwei Zellen.
4. **Der Netzweg ist der Weg, den man geht** – Umweg Netz/Luftlinie Median 1,32, 90 % 1,60 (gemessen); die Frist rechnet mit dem Netzweg, nicht mit der Luftlinie (das alte Spiel nahm die Luftlinie).
5. **Bordsteinplätze liegen an der Spur** – gemessen 2,16–2,23 m von der äußeren Spur ihrer Richtung; 8 m reichen auch aus der zweiten Spur.
6. **Fahrzeit ohne Verkehr aus dem Spurnetz** – Länge ÷ Straßentempo je Richtung (8,3 / 13,9 m/s), Knoten mit 5 m/s über ihren Halbmesser; Median 121 s für 1 238 m (10,4 m/s).
7. **Abholung und Abgabe sind verschiedene Häuser bzw. Plätze** – gemessen: kein Weg mit gleichem Anfang und Ende, Kurier mindestens 86 m Luftlinie, Fahrdienst mindestens 303 m.
8. **Viertel der Zelle** = Viertel des nächsten Hauses (`wirtschaft.json`), 7 Viertel; jede hat Zellen (11–57).
9. **Ein Abholort kann neben einer Zelle liegen** (0,5 m gemessen) – unschädlich: Abnehmen braucht „kein Auftrag“, Abholen „Auftrag läuft“.
10. **Die Festnahme ist am Zähler `Q.z.festnahmen` zu sehen** (wie Ware A6a), nicht nur am Zustand `gewahrsam` (Zeitsprung, LA7).
