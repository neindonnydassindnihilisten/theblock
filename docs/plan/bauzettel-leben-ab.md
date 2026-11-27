# Bauzettel Leben – Leben, Verletzung, Tod, Krankenhaus (Ausbau-Lauf C 1, 27.11.2026, 17:11; Fassung 2 nach dem zweiten Prüfer, Lauf 2, 27.11.2026, 21:41) – Paket C1

Aufträge 2026-11-27-1709-ausbau-c (Lauf 1) und 2026-11-27-2107-ausbau-c (Lauf 2; bezug 2026-11-27-1607). Fassung 2 arbeitet die 20 Befunde des zweiten Prüfers ein (Abschnitt 6). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Kampf: Regeln und Zahlen ganz – Leben, Nahkampf, Schusswaffen …; Steuerung und Gefühl später mit dem Projektinhaber“; Umfang: „Leben, Tod, Krankenhaus“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–28.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
`src/k3/leben.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `folgen`, eigener Zufallsstrang `leben` – der Kern würfelt nicht). Abhängigkeiten nur als Übergabe (F68): Geld `G`, Polizei I `P` (optional), Inventar als Rückruf (Platzhalter-Inventar von Polizei II), Orte `art/karte3/leben-daten.json` aus `tools/karte3/leben_daten.py`, Rückrufe `geschuetzt()`, `im_auto()`, `offen(id)`, seit Lauf 2 `oeffnung(auf, tag, minute)` (Wirtschaft) und `nach_tod()` (Polizei II). Ohne Krankenhaus in den Daten startet der Kern nicht.
1. **Leben ist eine ganze Zahl 0–100**, Start 100. Angezeigt in **6 Stufen** (Stufe = Leben × 6 / 100, aufgerundet; 0 = tot). Die Zahl steht nur im Kern (eine Wahrheit).
2. **Schaden kommt nur über `schaden(betrag, art)`.** Arten: `sturz`, `auto` (angefahren), `schlag`, `schuss`, `stich`, `entwickler`. Der Betrag wird auf ganze Punkte gerundet (ab ,5 auf); ergibt das 0 – also unter einem halben Punkt –, passiert nichts. Für `schlag`, `schuss`, `stich` liefern die Pakete C2 und C3 die Beträge je Waffe; C1 legt nur die Skala fest.
3. **Sturz** `sturz(höhe)`: Schaden nach Fallhöhe (Tabelle in 4); **über** 10 m bleibt die Figur 0,7 echte Sekunden liegen (Tempo 0, kein Heilen) – bei genau 10 m nicht (`bewegung.md` 3.4: „über 10 m“). Das Liegen endet mit dem Tod.
4. **Angefahren** `angefahren(tempo)`: Schaden nach dem Tempo des Autos (Tabelle in 4).
5. **Verletzt:** ab Stufe 2 und darunter (Leben ≤ 33) geht die Figur mit 0,75-fachem Tempo (`tempo_faktor()`); der Kern meldet jede Verletzung als Ereignis `spieler_verletzt`.
6. **Kein Schaden**, solange der Spieler im Krankenhaus liegt, in Gewahrsam sitzt, drinnen ist (Unterschlupf, Lackierer) oder als Fahrgast in Bus, Bahn oder Taxi sitzt (Rückruf `geschuetzt()`; **A**, bis Kampf in Wagen und Räumen gebaut ist).
7. **Tod** (Leben 0), fester Ablauf: Bargeld weg (über `geld.js`, Senke `tod`; Konto und Verstecke bleiben), Waffen und Ware weg, Fahndung endet (keine Melder mehr unterwegs, alte Taten öffnen sie nicht neu), der Spieler liegt im **Krankenhaus** der Karte (der Kern hält ihn jede Runde am Krankenhaus-Punkt), Ereignis `spieler_tot`. Solange er dort liegt, bleibt die Fahndung aus – auch für eine Tat, deren Ereignis erst in der Runde nach dem Tod bei der Polizei ankommt; Polizei II vergisst, wen sie gerade sah (wie bei der Festnahme).
8. **Entlassung** 6 Spielstunden nach dem Tod vor dem Krankenhaus (Gehweg an der Plattenstraße), Leben 100, Ereignis `spieler_entlassen`. In der Probe springt die Uhr 2 echte Sekunden nach dem Tod auf die Entlassung (wie „bis morgen sitzen“ bei Polizei II; die 2 s, damit man den Zettel lesen kann: **A**; abschaltbar). Wird die Uhr zurückgestellt (Entwickler-Knopf), wandern die Fristen mit: es bleiben 6 Spielstunden ab dem Tod.
9. **Heilen** (nie von selbst):
   - **Krankenhaus, Behandlung:** bis 8 m am Krankenhaus-Punkt, rund um die Uhr, 120 DM bar (geht nach auswärts) → Leben 100.
   - **Apotheke, Verband:** bis 8 m vor der Tür einer offenen Apotheke (11 in der Karte), 12 DM in die Kasse des Ladens → +25, sofort angelegt.
   - **Imbiss, Essen:** bis 8 m vor der Tür eines offenen Imbisses (27 in der Karte), Preis der Mahlzeit aus den Daten der Wirtschaft (5,00 DM) in die Kasse → +10; danach 2 Spielstunden satt (kein weiteres Essen).
   - Alle drei nur zu Fuß, nicht im Krankenhaus, in Gewahrsam, drinnen oder als Fahrgast, nicht im Liegen nach einem Sturz, nicht mit vollem Leben, nicht ohne Geld; ein Laden nach einer Pleite (Stand „leer“ in `betriebe.js`) verkauft nichts. Bezahlt wird bar, Schwarzgeld zuerst (Vorgabe von `geld.js` `bezahle`). Ob ein Laden offen ist, rechnet die Wirtschaft (`wirtschaft.js` `offen`; ohne ihren Kern dieselbe Regel im Kern Leben). Von zwei Läden in 8 m gilt der nähere, bei gleichem Abstand die kleinere Kennung. Ein abgelehnter Kauf ändert nichts (keine Kasse, nicht satt).
10. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Entwickler-Menü „Leben (Probe)“ (Schaden je Art, Sturz, angefahren, Behandlung, Verband, Essen, Geld dazu), Zettel mit Leben, Stufe, Zustand; Sprungpunkte „Test: Leben – …“. Alles Sichtbare ist Platzhalter.

## 2. Was nicht gebaut wird
Kampf selbst (C2, C3), Reaktionen der Leute und der Polizei auf Verletzte (C4), Schutzweste oder Jacke als Schutz (kommt mit dem Waffenhandel, C3), Bluten, einzelne Körperteile, Bank zum Ausruhen (die Welt hat noch keine Bänke als Plätze), Ertrinken (Schwimmen ist nicht gebaut), „ins Wasser: kein Schaden“ aus `bewegung.md` 3.4 (der Kern kennt keinen Untergrund; wer `sturz()` ruft, lässt Wasser weg – kommt mit dem Schwimmen), Rettungswagen als Fahrzeug, Krankenschein und Versicherung, höchstes Leben durch Training (San Andreas), Verband zum Mitnehmen, das Tod-Wort und jedes Bild (Platzhalter `[Tod]`). Keine Änderung an bestehenden Kernen, am Motor, an der Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Geld (`geld.js`) | `verliere_bar('tod')`, `bezahle` (Kasse des Ladens), `vernichte` (Senke `auswaerts`), Töpfe `sp:bar`, `kasse:<Laden>` | Geld aus dem Nichts oder verloren; Konto oder Versteck beim Tod weg; Heilen ohne Bezahlen; halb gebucht; Kasse nach abgelehntem Kauf | L5, L7, L8, L9, L10 (Bilanz im Langlauf), L11. **Nicht messbar:** in welche Senke (`tod`, `auswaerts`) vernichtetes Geld geht – `geld.js` prüft die Senke nur auf Gültigkeit und zählt eine Summe (Befund 15; Frage für das Zusammenführen) |
| Polizei I (`polizei.js`) | `taten`, `melder`, `ende_melder`, `laden`, `ende`, `fahndung` | nach dem Tod läuft die Fahndung weiter oder öffnet sich durch eine alte Tat neu – auch ohne laufende Fahndung und für eine Tat in der Runde des Todes; Polizei I ändert sich ohne Tod | L5, L10 (Gleichlauf mit und ohne Leben), L11 |
| Polizei II (`polizei2.js`) | `inventar` (Rückruf), `gewahrsam`, `drin` (über `geschuetzt()`) | Schaden oder Tod in Gewahrsam oder drinnen; Waffen nach dem Tod noch da; Festnahme im Krankenhaus | L5, L10 |
| Mitfahren, Taxi, Straßenbahn | `fahrt` (über `geschuetzt()`) | Tod als Fahrgast (die Fahrt liefe ohne Fahrgast weiter) | L10 |
| Orte (`leben-daten.json`) | Krankenhaus-Punkt, Apotheken und Imbisse (Punkt vor der Tür, Öffnungszeiten, Preis) | Kaufen im geschlossenen Laden oder fern der Tür; Entlassung in einer Wand | L6–L9, Ladetest |
| Ereignisse (Fundament) | `spieler_verletzt`, `spieler_tot`, `spieler_entlassen`, `spieler_geheilt` | Ereignis ohne Ursache (Schaden 0, Heilen abgelehnt) | L1, L5, L6 |
| Probe (Motor) | `tempo_faktor()`, `krankenhaus.ort`, `window.__sp` | Figur läuft aus dem Krankenhaus; Wartezustand ohne Ende (verbindungen.md 2.12) | L6, Ladetest |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Leben | 0–100, Start 100 | Skala der Vorbilder: Waffenwerte in `re3-studie.md` 27/28 gelten für 100 (Faust 8, Schläger 21, Pistole 25); **A**, dass wir dieselbe Skala nehmen |
| Stufen der Anzeige | 6 | `erfahrungen.md` 2 [K] „Leben in 6 Stufen“ (in `bewegung.md` 8/10 „offen bis Kampf und Körper“) – hier nach Vorschlag entschieden |
| Sturz | 4 m → 0, 10 m → 20, 20 m → 50, 40 m → 95, dazwischen gerade Linie; über 40 m → 100 | `bewegung.md` 3.4, entschieden 14.11., 02:45 („Fallen: wie 3.4“): „bei 10 m etwa ein Fünftel“, „etwa die Hälfte bei 20 m“, „etwa 40 m fast tödlich“; 95 für „fast tödlich“ und „über 40 m tödlich“: **A** |
| Liegen nach Sturz | über 10 m, 0,7 echte s (in echter Zeit gezählt, keine eigene Runden-Zahl im Kern) | `bewegung.md` 3.4 („über 10 m: umfallen und liegen bleiben (SA 0,7 s)“); im Liegen kein Heilen: **A** |
| Ereignisse des Kerns | Reichweite 0, Dauer 60 Spielsekunden | wie `festnahme` in `polizei2.js` (Meldung an Kerne und Anzeige, keine Wahrnehmung durch Leute); **A**, bis C4 die Reaktionen baut |
| Angefahren | 10 km/h → 0, 30 → 20, 50 → 75, 65 → 100, dazwischen gerade Linie | Crashtest der DEKRA mit Dummy (AUTO BILD, 27.06.2012): 30 km/h „glimpflich“, 50 km/h „lebensgefährliche Verletzungen“, 65 km/h „kaum zu überleben“ – die Stufen sind belegt, die Punkte dazu **A** |
| Verletzt | Stufe ≤ 2 (Leben ≤ 33), Tempo × 0,75 | **A** (in GTA gibt es das nicht; damit „Verletzung“ spürbar ist) |
| Tod: Bargeld | alles weg, Konto und Verstecke bleiben | Entscheidung 25.11. (`gamedesign-1125.md` 3 „Geld“: „Verlust: Bargeld weg, Konto und Verstecke bleiben (Tod, Überfall auf den Spieler)“); damit entfällt „krankenhaus 300“ aus `preise.json` (GTA 3: 1 000 fest, VC/SA 100, GTA IV 10 %, GTA V 5 % – gta.wiki „Wasted“) |
| Tod: Waffen | weg | `re3-studie.md` 8/R37 („Krankenhaus, 1.000 Geld weg, Waffen weg“); gta.wiki „Wasted“ (GTA 3, VC, SA: Waffen weg; ab GTA IV bleiben sie) |
| Tod: Ware | weg | **A** (wie bei der Festnahme, Entscheidung 25.11. „Waffen und Ware eingezogen“) |
| Tod: Fahndung | endet | **A** (aus dem Gedächtnis: in GTA ist sie nach dem Tod weg; auf den gelesenen Seiten steht es nicht) |
| Krankenhaus-Zeit | 6 Spielstunden (12 echte Minuten, in der Probe übersprungen) | **A** (aus dem Gedächtnis: GTA 3 lässt 6 Stunden vergehen; auf den gelesenen Seiten steht es nicht) |
| Leben nach der Entlassung | 100 | **A** (wie GTA) |
| Wiedereinstieg | das eine Krankenhaus der Karte | `re3-studie.md` 8 („Wiedereinstieg am nächstgelegenen Punkt“), `gta2-studie.md` 3; `lage.json`: eine Sonderfläche „Krankenhaus“ |
| Behandlung | 120 DM, sofort, rund um die Uhr | `daten/preise.json` → `praxis` 120 (aus dem alten Spiel, geschätzt); sofort und rund um die Uhr: **A**. In echt 1996: Kassenpatienten zahlten im Krankenhaus 12 DM je Tag (neue Länder 9 DM), höchstens 14 Tage (bpb, „Zuzahlungen in der GKV 1975–2012“) – Frage an den Projektinhaber |
| Abstand zu Tür und Krankenhaus | 8 m | wie Polizei II (`laden_m`) |
| Verband | 12 DM, +25 | `daten/preise.json` → `verband` 12 (dieselbe Zahl wie „Arznei“ 12,00 DM der Apotheken in `daten/wirtschaft.json`); +25: **A** |
| Essen | Preis aus `daten/wirtschaft.json` (Imbiss „Döner oder Mahlzeit“ 5,00 DM), +10, satt 2 Spielstunden | Vorbild San Andreas (`re3-studie.md` 36: „die gesunde Wahl gibt Leben statt Kalorien“); +10 und 2 Stunden: **A** |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md`; „Ja, Claude entscheidet“, kippbar): 2 „Leben in 6 Stufen“ – bleibt als Anzeige, gerechnet wird mit 100 · 2 „Jacke als Schutz“ – offen bis C3 · 2 „Bank: Leben kriecht hoch“ – bleibt (Entscheidung 14.11.), gebaut erst, wenn es Bänke als Plätze gibt · 5 „Tod heißt …“ – Platzhalter `[Tod]`, Wort vom Projektinhaber · 9 „Klinik oder Praxis (heilen)“ – bleibt: Krankenhaus 120 DM · 10 „Verband nahe der Klinik“ als Fundsache – offen (Fundsachen sind Spur A) · 19 „Extraleben“ – bleibt weg.

## 5. Prüfung zuerst (`test/k3-leben.cjs`, vor dem Kern; Ausgangswert `art/karte3/leben-ausgangswert.txt`)
Sollwerte in `SOLL` des Tests (F66), Gegenproben als Mutationen in `test/k3-leben-mutationen.cjs` (F65, F68, F73), Daten wie die Probe (F58): `leben-daten.json`, `geld-orte.json`, Objekt `D` der Gamedesign-Probe für die Welt mit Polizei.
| Prüfung | Was |
|---|---|
| L1 Schaden und Stufen | Betrag genau, Rundung, unbekannte Art und Betrag ≤ 0 abgewiesen, nie unter 0; Stufen an allen Grenzen; Ereignis mit Art und Betrag; Tag 0 |
| L2 Sturz | Tabelle an jedem Knick und dazwischen, knapp darunter und darüber; Liegen ab 10 m genau 0,7 s (Ober- und Untergrenze), darunter nicht |
| L3 Angefahren | Tabelle an jedem Knick und dazwischen, in m/s gegeben |
| L4 Verletzt | Tempo 0,75 bei Leben 33, 1 bei 34; nach Heilen wieder 1 |
| L5 Tod | Bargeld (sauber und schwarz) an die Senke `tod`, Konto und Versteck unverändert; Waffen und Ware weg; mit Fahndung: Stufe 0, keine Melder, alte Tat öffnet nicht neu, keine Festnahme danach; Spieler am Krankenhaus; Ereignis mit Daten; ohne Geld-Kern und ohne Polizei |
| L6 Krankenhaus und Entlassung | drin: kein Schaden, kein Heilen, Tempo 0; Entlassung genau nach 6 Spielstunden (eine Runde vorher nicht), auch wenn die Uhr springt und über Mitternacht; Leben 100; Ereignis |
| L7 Behandlung | 120 DM nach auswärts, schwarz zuerst; 8 m beidseitig; 119,99 DM reicht nicht; gesund abgewiesen; nachts und sonntags |
| L8 Verband | 12 DM in die Kasse der Apotheke; +25, höchstens 100; Öffnungszeiten beidseitig (werktags, samstags, sonntags); 8 m; Pleite; zu wenig Geld |
| L9 Essen | Preis aus den Daten in die Kasse; +10; satt 2 Spielstunden beidseitig; Öffnungszeiten; 8 m |
| L11 Befunde des zweiten Prüfers (Lauf 2) | 20 Fallgruppen: Liegen und Tod, Daten der Ereignisse, im Krankenhaus festgehalten, genau 8 m, Rückgaben, abgelehnter Kauf, Schwarzgeld, Öffnungszeiten gleich `wirtschaft.js` (Sekunde, Mitternacht), zwei Läden, Zähler, Verknüpfung, satt auf die Sekunde, krummes Tempo, im Liegen kein Heilen, kein Start ohne Krankenhaus, Uhr zurück, Tod ohne Fahndung, Tat in der Runde des Todes |
| L10 Zustände, Gleichlauf, Langlauf | geschützt in Gewahrsam, drinnen, als Fahrgast; im Auto kein Heilen; Prüfsumme zweimal gleich; Polizei I und II mit und ohne Leben gleich; Langlauf 30 Spieltage: Leben immer 0–100, Geld-Bilanz 0, jeder Tod eine Entlassung; Kerne unberührt; Daten frisch; Probelauf |
Messgrößen des Langlaufs (für die Feinabstimmung): Treffer bis zum Tod je Art, Kosten für „von 10 auf 100“ je Weg, Anteil der Woche, in dem eine Apotheke offen ist, Entfernung zur nächsten Apotheke.

## 6. Zweiter Prüfer (Lauf 2, 27.11.2026) – Befunde und was daraus wurde
Eigener Agent nach `pruefer-vorlage.md`; 20 Befunde, 40 eigene Fehlervarianten des Kerns, davon 34 gezählt und **30 grün** (nur 4 erkannt). Jeder Befund ist behoben oder hier als offen benannt.
| Nr. | Befund | Was daraus wurde |
|---|---|---|
| 1, 2 | Reichweite/Dauer der Ereignisse und „Schwarzgeld zuerst“ ohne Quelle | Abschnitte 1.9 und 4 nennen sie jetzt mit Herkunft bzw. als **A** |
| 3 | 0,5 Punkte Schaden werden 1 Punkt | Regel 1.2 genau gefasst (gerundet; unter einem halben Punkt nichts) – Kern unverändert |
| 4 | Liegen bei genau 10 m | Kern berichtigt: erst **über** 10 m (Quelle) |
| 5 | „ins Wasser: kein Schaden“ fehlt | steht jetzt unter „nicht gebaut“ |
| 6 | zweite Öffnungsregel neben der Wirtschaft | die Wirtschaft rechnet (Rückruf); die Regel im Kern ist ihr gleich und wird gegen sie geprüft (L11 g) |
| 7 | eigene Runden-Zahl im Kern | Liegen zählt echte Zeit aus dem Spielschritt |
| 8, 14 | Tat in der Runde des Todes öffnet eine Fahndung; Polizei II merkt sich, wen sie sah | Fahndung bleibt in jeder Runde im Krankenhaus aus; Rückruf `nach_tod` |
| 9 | Tod ohne Krankenhaus in den Daten bucht halb | der Kern startet ohne Krankenhaus nicht |
| 10 | Entlassung am falschen Ort, wenn der Spieler versetzt wird | der Kern hält ihn im Krankenhaus jede Runde am Krankenhaus-Punkt |
| 11 | Uhr zurückgestellt verlängert Krankenhaus und satt | Fristen wandern mit |
| 12 | Heilen im Liegen ungeregelt | neue Regel: im Liegen kein Heilen (**A**, `wahlen-c.md`) |
| 13 | abgelehnter Kauf legt eine Kasse an | Geld wird vor dem Anlegen geprüft |
| 15 | Senke nicht messbar | **offen** (geld.js zählt keine Summe je Senke; Frage für das Zusammenführen) – im Verbindungsplan vermerkt |
| 16 | Prüfung mit erfundenem Stand „pleite“ | Prüfung nimmt den echten Stand „leer“ |
| 17–20 | Texte: Startgeld 50 DM, „gleich“ gegen 2 s, Zettel „offen“ nur nach Uhrzeit, Text für den Test verbogen | Sprungpunkt nennt „200 DM bar dazu“; 2 s als **A** in 1.8; der Zettel fragt den Kern („verkauft“); Text gerade gezogen |
Die 30 grünen Varianten haben je einen Fall in L11 und eine Zeile in `test/k3-leben-mutationen.cjs` (Namen „L11 …“); 6 gelten als gleichwertig (dort am Ende begründet). Teil C des Prüfers (Ladetest): Sprung der Uhr auf die Runde genau, Zettel mit Stufe und Betrag, jeder Knopf einmal, Verknüpfung der Seite mit Auto, drinnen, Fahrgast, Stand „leer“, Wirtschaft. **Nicht gebaut:** eine Station „verletzt im Auto“ (der Motor bewegt die Figur im Auto nicht; die Bremse wirkt nur auf die Figur zu Fuß – nachgelesen, nicht gemessen).

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3 | 27.11., 16:31 | Paket C1, „Regeln und Zahlen ganz“, Grenzen der Spur | – |
| `erfahrungen.md` 2, 5, 9, 10, 19 | Fassung 1, 13.11. | 6 Stufen, Klinik heilt, Verband; Platzhalter für das Tod-Wort | gerechnet wird mit 100 Punkten; Jacke, Bank, Fundsache offen |
| `bewegung.md` 3.4, 8, 10 | 14.11., 02:45 | Fallhöhen und Liegen („über 10 m“) | 95 und „über 40 m tödlich“ als Lesart; „ins Wasser: kein Schaden“ nicht gebaut (Abschnitt 2) |
| `gamedesign-1125.md` 3 (Geld, Polizei, Lücken) | 25.11. | Bargeld weg beim Tod; Platzhalter-Inventar | – |
| `re3-studie.md` 8, R37, 27, 28, 30, 36 | Fassung 2, 11.11. | Tod als fester Ablauf, Wiedereinstieg am Krankenhaus, Skala 100, Essen gibt Leben | kein fester Geldbetrag (Entscheidung 25.11.); „höchstes Leben“ nicht gebaut |
| `gta2-studie.md` 3 | 10.11. | Wiedereinstieg als Ort der Karte | – |
| `vorbilder.md` (RDR: Aussehen und Zustand als Signal) | Fassung 2, 11.11. | Ereignisse „verletzt“, „tot“ für spätere Reaktionen | Reaktionen erst in C4 |
| `verbindungen.md` 2, 3 | Fassung 3 | eine Wahrheit, Ereignisse in der nächsten Runde, nichts hängt für immer | – |
| `daten/preise.json`, `daten/wirtschaft.json` | 13.11. / 25.11. | Verband 12, Praxis 120, Mahlzeit 5,00 | Krankenhaus 300 entfällt |
| gta.wiki, „Wasted“ (https://gta.wiki/w/Wasted), gelesen 27.11.2026 | – | Tod in GTA 3/VC/SA: fester Betrag und Waffen weg, nächstes Krankenhaus; IV/V: Anteil des Bargelds | Zeitsprung und Fahndung stehen dort nicht (**A**) |
| bpb, „Zuzahlungen in der GKV 1975–2012“ (https://www.bpb.de/medien/256718/Zuzahlungen_in_der_GKV_1975-2012.pdf), gelesen 27.11.2026 | – | Krankenhaus 12 DM je Tag (neue Länder 9 DM) ab 1994, höchstens 14 Tage; Arznei 4/6/8 DM (1996) | nicht gebaut, nur als Vergleich für die Frage „Behandlung 120 DM oder wie in echt“ |
| AUTO BILD, „Fußgänger-Crashtest“ (https://www.autobild.de/artikel/fussgaenger-crashtest-3418257.html), 27.06.2012, gelesen 27.11.2026 | – | 30 / 50 / 65 km/h: glimpflich / lebensgefährlich / kaum zu überleben | Punkte je Stufe **A** |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Es gibt genau ein Krankenhaus mit Gehweg zur Plattenstraße | `lage.json` (`sonderflaechen`, `hauptstrassen`), `gehwege.json` | ja: Ring [1409, 560, 1604, 800], Plattenstraße bei y = 560, Gehwegstück 747–748 (174 m) bei y = 569,4; Punkt (1506,3 / 569,4), 6,6 m vor dem Platzhalter-Körper P3286 (Nordkante y = 576) |
| Das „Hospital (Stift)“ der Altstadt ist kein zweites Krankenhaus | `lage.json` (`vorbild`: „Heiligen-Geist-Hospital: Kirche, Wohnflügel um einen Hof“) | ein Stift, kein Krankenhaus – nicht benutzt (Frage an den Projektinhaber) |
| Jede Apotheke und jeder Imbiss hat einen Punkt vor der Tür | `wirtschaft.json`, `npc-daten.json` | 11 von 11 Apotheken, 27 von 27 Imbissen; die 8 Currywurst-Buden haben keine Tür im Gehwegnetz und fehlen deshalb |
| Öffnungszeiten | `wirtschaft.json` | Apotheken werktags 7:00–18:30, samstags 7:00–14:00, sonntags zu; Imbisse täglich 10–22 Uhr |
| `Geld.verliere_bar('tod')` nimmt das ganze Bargeld und nur das | `src/k3/geld.js` Zeile 165–171 | ja (Topf `sp:bar`, Senke `tod` in der Bilanz, Ereignis `geld_verloren`) |
| Polizei I lässt sich wie bei der Festnahme beenden | `src/k3/polizei2.js` (`festnahme`), `src/k3/polizei.js` (`ende`, `ende_melder`) | ja: Taten als gemeldet, Melder beenden, Laden-Anrufe leeren, `ende()` |
| Der Kern kann die Figur nicht bewegen, die Probe schon | `tools/welt_motor.html` (`window.__sp`), `polizei2_probe.js` (`halte`) | ja; Tempo-Faktor und Festhalten setzt die Probe, der Ladetest prüft es |
| Die nächste Apotheke zum Krankenhaus | `leben-daten.json` | 328 m Luftlinie |
