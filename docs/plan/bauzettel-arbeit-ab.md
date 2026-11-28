# Bauzettel A2 – Jobs: Anstellung bei Läden und Betrieben (Spur A „Geld und Aufstieg“) – Fassung 2 (28.11.2026, 02:50, Lauf 3)

Aufträge 2026-11-27-2122-ausbau-a (Lauf 2: Fassung 1) und 2026-11-28-0139-ausbau-a (Lauf 3: zweiter Prüfer, Kern neu gefasst), bezug 2026-11-27-1607. Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1: „Jobs: … Anstellung bei Läden und Betrieben …“; Abschnitt 4: Reihenfolge A2). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–28.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

**Was Fassung 2 ändert:** Der zweite Prüfer fand an Fassung 1 elf Fehler im Kern und 27 von 31 eigenen Fehlervarianten, die die Prüfung nicht bemerkte (Abschnitt 7). Fast alle Geld-Fehler kamen aus einer Bauweise – die Kasse zahlte den Lohn vor, der Ausgleich kam erst zur Lohnzahlung des Ladens. Der Kern ist deshalb neu gefasst, nicht geflickt: der Lohn kommt aus dem Topf der Bewohner und läuft im selben Augenblick über die Kasse.

## 1. Was gebaut ist
Ein Rechenkern `src/k3/arbeit.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, rechnet aus der Spieluhr, braucht keinen Zufall, Geld nur über `geld.js`):
1. **Stelle annehmen** am Laden (bis 8 m an Tür oder Ladenmitte, wie Betriebe), wenn er offen ist, Ungelernte nimmt und einen Platz hat, den kein Benannter besetzt. Eine Stelle zur selben Zeit. Nicht: im Gewahrsam, gesucht, im Wagen (Auto, Bus, Bahn, Taxi), im eigenen Betrieb, bei Sperre.
2. **Schicht arbeiten:** am Laden beginnen, solange er offen ist; sie endet bei Ladenschluss, nach 8 Stunden am Spieltag, wenn der Spieler geht (über 25 m, oder in einen Wagen steigt), festgenommen wird, kündigt, den Laden kauft oder der Laden pleitegeht. **Bezahlt wird nur, solange der Spieler am Laden gesehen wurde** – wer weggeht und vorspult, bekommt nichts dazu. Zeitsprünge sind in jeder Lage erlaubt.
3. **Lohn:** je volle Viertelstunde, 9,60 DM je Stunde, sauber, sofort am Schichtende.
4. **Geldweg:** Topf der Bewohner (`hh:lohn`) → Kasse des Ladens → Spieler, zwei Buchungen im selben Augenblick, nur sauberes Geld. **Keine Kasse der Stadt ändert sich durch den Job, an keinem Tag.** Der Spieler bekommt, was sonst über den Topf an die Bewohner ginge; den Haushalten fehlt es im Folgemonat im Topf und kommt ihnen – wie jede Lücke des Topfs – als Einkommen von auswärts (die Geldmenge der Stadt wächst also um den Lohn, Abschnitt 8). Hat der Topf zu wenig sauberes Geld (gemessen: nie unter 4,66 Mio. DM), gibt es nur, was da ist; nichts bleibt offen. Deckel: ein Platz = 1 650 DM gezahlter Lohn im Spielmonat, für den Spieler, nicht je Stelle.
5. **Minuten je Spieltag:** 8 Stunden gelten je Spieltag für den Spieler (nicht je Stelle); bei einer Schicht über Mitternacht zählen die Minuten vor Mitternacht für den alten, die danach für den neuen Tag. Ein Laden, der rund um die Uhr offen ist, hat um Mitternacht keinen Ladenschluss.
6. **Zuverlässigkeit:** drei Arbeitstage des Ladens in Folge (Montag–Freitag, an denen er öffnet) ohne mindestens 60 Minuten Schicht → Stelle weg, derselbe Laden stellt 14 Spieltage ab dem Rauswurf nicht wieder ein. Der Tag der Einstellung zählt nicht; ein Tag, an dem der volle Monatslohn schon verdient ist („Monat voll“), zählt nicht. Kündigen geht jederzeit (die laufende Schicht wird bezahlt), ohne Sperre.
7. **Gesucht:** ab Fahndungsstufe 1 keine Einstellung und kein Schichtbeginn; eine laufende Schicht läuft weiter. Die Arbeit versteckt nicht.
8. **Ereignisse an die Leute** (NPC I, markierte Stelle in `npc.js`: Klasse „job“): Schichtbeginn und -ende (Passanten schauen), während der Schicht alle 30 Spielminuten „Kundschaft“ (einzelne gehen hin und bleiben kurz stehen), „Laden unbesetzt“, wenn der Spieler mitten in der Schicht geht (Passanten bleiben stehen und schauen). Die Ereignisse liegen am **Sichtpunkt des Ladens** (`npc-daten.json`), an dem NPC I auch die Ereignisse der Betriebe sieht – nicht am Türpunkt der Wirtschaftsdaten, der bei 76 Läden in der Hauswand liegt. Festnahme und Pleite melden kein „Schichtende“ (das melden Polizei und Betriebe).
9. **Zum Nachlesen:** `arbeit.zuletzt` (letzte Schicht, Grund für „Stelle weg“) für die Anzeige; Ereignisse `arbeit_schicht_ende`, `arbeit_stelle_weg` (Reichweite 0, nur für Zuhörer im Code; beim Vorspulen kann der Kanal sie verwerfen).
10. **Sichtbar** in der Probe-Spieldatei der Spur (`tools/karte3/ausbau_a_probe.js`, Gruppe „Ausbau A2 (Probe): Arbeit“; Zettel als Platzhalter) mit fünf Sprungpunkten „Test: A2 – …“ und Ladetest; in der Gesamtwelt (`gesamt.js`, markierte Stelle) mit Polizei, Gewahrsam und „im Wagen“ verbunden.

## 2. Was nicht gebaut ist
Kein Minispiel und keine Handgriffe bei der Arbeit (Zeit vergeht, mehr nicht), kein Trinkgeld, keine Lohnstufen oder Beförderung (Aufstieg ist Paket A4), keine Lohnsteuerkarte, kein Arbeitsamt, keine Stellenanzeigen, keine zweite Stelle, keine offene Lohnforderung. Wer seinen Arbeitgeber überfällt, behält die Stelle (keine Regel dafür – Frage im Kurzstand). Benannte merken sich nicht, dass sie den Spieler bei der Arbeit gesehen haben. Fahrjobs (A7) und Kleinkram (A3) sind eigene Pakete. Keine Namen, Sätze, Bilder (Platzhalter). `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert. Speichern der Stelle: Paket A11.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Arbeit ↔ Geld | `buche(hh:lohn → kasse, 'lohn_ausgleich', nur_sauber)` und sofort `buche(kasse → sp:bar, 'lohn', nur_sauber)` | Geld aus dem Nichts; Schwarzgeld als Lohn; Lohn über dem Deckel; Lohn für Zeit, in der der Spieler nicht am Laden war; Lohn am Laden vorbei | `k3-arbeit` A1, A3, A4, A5 |
| Arbeit ↔ Wirtschaft I | liest `laeden` (ap, benannte, auf, kasse), `pool` (Topf der Bewohner); eigene Rechnung `fenster()` für das Ende des Öffnungsfensters, in A8 für jeden Laden und jede halbe Stunde einer Woche gegen `wirtschaft.offen` geprüft | irgendeine Kasse oder ein Haushalt hat durch den Job einen anderen Stand; mehr Tage in Not oder Pleiten durch den Job | A4 (jeder Topf an jedem Tag, 62 Tage), Langlauf (240 Tage im schwachen Laden), A9 |
| Arbeit ↔ Betriebe | liest je Schritt `S` (Stand, Pleiten-Zähler, eigener Betrieb) | Schicht in einem geschlossenen Laden; Stelle im eigenen Betrieb; nach einem Zeitsprung über Pleite und Neueröffnung Lohn vom Nachmieter oder Rauswurf mit Sperre | A2, A5 |
| Arbeit ↔ Polizei I/II | Haken `fahndung()` (Stufe), `gewahrsam()` | gesucht eingestellt; Schicht läuft im Gewahrsam weiter | A2, A5; `k3-arbeit-gesamt` GA2, GA3 (echte Polizei); Ladetest |
| Arbeit ↔ Auto, Bus, Bahn, Taxi | Haken `unterwegs()` (Gesamtwelt: eigenes Auto, Mitfahren Bus, Mitfahren Bahn, Taxi) | im Wagen vor der Tür eingestellt oder bezahlt | A2, A5; `k3-arbeit-gesamt` GA4 (eigenes Auto gemessen; Bus, Bahn, Taxi nur am Code der Verknüpfung gelesen) |
| Arbeit ↔ Leute I | `ereignisse.melde('job_schicht' / 'job_kundschaft' / 'job_unbesetzt')` am Sichtpunkt des Ladens; `npc.js` ARTEN, Klasse „job“ (Sicht 12 / 15 / 15 m, Hören 0 / 0 / 6 m stehen dort; die Reichweite des Ereignisses ist für andere Zuhörer) | ein Job-Ereignis macht Zeugen, Meldungen oder Panik; Ereignisse ohne Schicht; ein Schwall nach einem Zeitsprung; ein Ort, den kein Passant sieht | A7, A8; `k3-npc` |
| Arbeit ↔ Uhr | rechnet aus der Spieluhr; Tageswechsel je Schritt nachgeholt | Schicht ohne Ende; Arbeit über Ladenschluss oder über 8 Stunden je Spieltag bezahlt; Zustände, die für immer hängen (Sperren, Minuten vergangener Tage) | A3, A6 |
| Arbeit ↔ Prüfsumme | `zustand()` mit Laden der Stelle, Schicht, Sperren je Laden, Minuten je Tag | zwei verschiedene Verläufe mit gleicher Prüfsumme | A9 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Stundenlohn auf die Hand | 9,60 DM (1 650 DM netto im Monat ÷ 172 Stunden = 40 Stunden × 4,3 Wochen; auf 10 Pfennig gerundet) | `daten/wirtschaft.json` `lohn_netto`; Gegenprobe Statistik siehe Quellen; **A** |
| bezahlt wird | je volle Viertelstunde, nur für Zeit am Laden | **A** |
| höchstens am Spieltag | 8 Stunden (480 echte Minuten, auch unbezahlte), für den Spieler | Vollzeit; **A** |
| Deckel im Spielmonat | 1 650 DM gezahlter Lohn (ein Platz), für den Spieler; eine Schicht zählt zum Monat ihres Beginns | `lohn_netto` |
| Nähe (annehmen, beginnen) | 8 m an Tür oder Ladenmitte | wie Betriebe `nah_m`, `_nah` |
| Arbeitsplatz verlassen | über 25 m von Tür und Ladenmitte, oder im Wagen | **A** |
| Arbeitstag zählt | ab 60 Minuten Schicht an diesem Spieltag | **A** |
| Stelle weg | nach 3 Arbeitstagen in Folge ohne Schicht; Sperre 14 Spieltage ab dem Rauswurf bei diesem Laden | **A** |
| gesucht | ab Fahndungsstufe 1 keine Einstellung, kein Schichtbeginn | **A**; Entscheidung 25.11. (Fahndung nach Beschreibung) |
| nimmt Ungelernte | Kiosk, Späti, Imbiss, Currywurst, Kneipe, Hafenkneipe, Café, Bäckerei, Fleischer, Supermarkt, Discounter, Kaufhalle, Getränke, Getränkemarkt, Tankstelle, Videothek, Waschsalon, Trödel, Blumen, Klamotten, Schuhe, Drogerie, Baumarkt, Fischhalle, Spielhalle, Club, Hotel, Lager, Spedition, Schrottplatz, Werkstatt, Reifen, Bootswerft | **A**; alle anderen Arten verlangen eine Ausbildung |
| freier Platz | Plätze des Ladens minus dort angestellte Benannte ≥ 1 | Daten (`ap`, `benannte`) |
| Kundschaft | während der Schicht alle 30 Spielminuten ein Ereignis, Sicht 15 m: hingehen 25, schauen 15, nichts 60 (Gewichte); nach einem Zeitsprung höchstens eines | **A** |
| Schichtbeginn/-ende | Ereignis, Sicht 12 m: schauen 30, nichts 70 | **A** |
| Laden unbesetzt | Ereignis, Sicht 15 m, hören 6 m: stehen bleiben 30, schauen 40, nichts 30 | **A** |

## 5. Prüfungen
| Prüfung | Was |
|---|---|
| `test/k3-arbeit.cjs` A1 Geld stimmt | `geld.pruefe()`, `wirtschaft.pruefe()`, `arbeit.pruefe()` 0 nach jedem Fall und jedem Tag; Langlauf (nur im vollen Lauf): 240 Spieltage im schwachen Laden L140 gegen denselben Lauf ohne Job |
| A2 Stelle annehmen | jeder Ablehnungsgrund einzeln, Grenzen beidseitig (7,9 / 8,1 m an Tür und an der Ladenmitte; eine Minute vor und bei Öffnung und Schluss, auch nach Mitternacht; Stufe 0/1; Sperre 13,9 / 14 Tage), Spielstart Tag 0, Samstag und Sonntag, eigene Wochenend-Zeiten über Mitternacht, im Wagen |
| A3 Schicht und Lohn | Viertelstunden (44 / 45 / 59 Minuten), 8 Stunden (eine Schicht, zwei, drei; echte Minuten; für den Spieler über zwei Stellen), Ladenschluss, Kneipe über Mitternacht (Minuten je Tag), Laden rund um die Uhr, Samstag, Zeitsprünge (mit und ohne Schritt), Monatsdeckel (eine Stelle, zwei Stellen, Schicht über den Monatsersten, „Monat voll“ erreicht) |
| A4 Laden zahlt nicht mehr | zwei Welten mit und ohne Job über 62 Tage (Kiosk; Kneipe mit genau einem freien Platz; Nacht zum Monatsersten): **jeder der 8 663 Geldtöpfe außer Bargeld des Spielers und Topf der Bewohner nach jedem Spieltag gleich**; Buchungen Lohn und Ausgleich je Laden; Geldmenge = Lohn + Rundungsrest; Topf ohne sauberes Geld; Deckel zählt nur Gezahltes |
| A5 Schicht endet | verlassen 24 / 26 m; Festnahme; Pleite; Fahndung; kündigen in der Schicht; im Wagen; weggehen und vorspulen; aus der Ferne beenden; Sprung über Pleite und Neueröffnung; Laden gekauft |
| A6 Zuverlässigkeit | Fehltage, Wochenende, Ruhetag, 59 / 60 Minuten, Nachtschichten (23:30–1 Uhr, 22:30–0:30), Rauswurf bei laufender Schicht, Sperre nach Zeitsprung ab dem Rauswurf, Vergessen (Sperren, Minuten), Rauswurf nachlesbar, Kündigen |
| A7 Ereignisse und Leute | Zahl, Ort (Sichtpunkt), Reichweite, Absender; Tabelle der Arten in `npc.js` gegen die Sollwerte; mit Leuten an Kiosken und an 8 Läden mit verdecktem Türpunkt: Passanten nehmen wahr, gehen hin, schauen; keine Zeugen, Meldungen, Panik |
| A8 Daten des Spiels | jeder Laden hat eine Antwort; Öffnungszeiten Arbeit = Wirtschaft (jeder Laden, jede halbe Stunde einer Woche); Ort der Ereignisse = Sichtpunkt für jeden Laden mit Stelle |
| A9 Gleichlauf | Probelauf zweimal gleich; Welt mit Kern ohne Job = Welt ohne Kern; Prüfsumme unterscheidet Laden der Stelle, der Schicht, der Sperre |
| Gegenproben | `test/k3-arbeit-mutationen.cjs`: 130 Mutationen des Kerns und der Job-Arten in `npc.js`, darunter die Varianten des zweiten Prüfers |
| `test/k3-arbeit-gesamt.cjs` GA1–GA5 | „bei der Arbeit“ in der Gesamtwelt mit allen Kernen: Schicht, echte Fahndung, echte Festnahme mit Gewahrsam und Freilassung, im eigenen Auto, Gleichlauf; 5 Gegenproben der Verknüpfungen in `gesamt.js` |
| `test/k3-ausbau-a-welt.cjs` | Ladetest der Probe-Spieldatei: fünf Sprungpunkte, Kiosk (Schicht, Lohn, Kasse unverändert, Ort der Ereignisse, Polizei der Seite), Bank, Kneipe, Hotel (rund um die Uhr, weggehen und vorspulen), Laden mit Tür in der Hauswand |

## 6. Ausgangswerte
- Fassung 1: `art/karte3/arbeit-ausgangswert.txt` („Kern fehlt“, vor dem ersten Kern).
- Fassung 2: `art/karte3/arbeit-ausgangswert-lauf3.txt` – die neuen Fälle am Kern der Fassung 1: 1 von 9 Prüfungen (A3 Mitternacht, rund um die Uhr, Rauswurf nach „Monat voll“; A4 76 Topf-Stände anders; A5 vorspulen, Sprung über Pleite, gekaufter Laden; A6 Nachtschichten, Rauswurf nicht nachlesbar; A7/A8 Ort der Ereignisse, 5 von 8 Läden mit verdecktem Türpunkt ohne Wahrnehmung; A9 Prüfsumme; Langlauf: Tage in Not 59 statt 47, Pleite des Ladens 1 statt 0). Nicht am alten Kern gemessen (nach dem Ausgangswert ergänzt, decken neue Regeln oder Gegenproben ab): beenden nach Zeitsprung ohne Schritt, aus der Ferne beenden, Deckel zählt nur Gezahltes, Minuten vergangener Tage, im Wagen.

## 7. Zweiter Prüfer (28.11.2026, eigener Agent, änderte nichts)
Ergebnis an Fassung 1: **27 von 31 eigenen Fehlervarianten grün**, 11 Fehler im Kern, 35 Befunde zum Abgleich Bauzettel ↔ Kern ↔ Prüfung. Dazu die eigenen Gegenproben von Lauf 2 frisch: 86 von 90 (zwei brachen die Prüfung ab, zwei blieben grün).
| Fehler (gemessen vom Prüfer) | Behoben in Fassung 2 durch |
|---|---|
| 1 Deckel → „Monat voll“ → Fehltage → Rauswurf mit Sperre | „Monat voll“ ist kein Fehltag (A3, Fall „Monat über zwei Stellen“) |
| 2 Laden mit einem freien Platz zahlt drauf; 3 Ausgleich an den Nachmieter; 8 nicht gezahlter Lohn verbraucht den Deckel; 9 der Job treibt schwache Läden in die Pleite (L063, L140) | neuer Geldweg ohne Vorab-Stand und ohne Forderung (A4 jeder Topf an jedem Tag; Langlauf L140: Tage in Not 47 / 47, Pleiten 0 / 0) |
| 4 Zeitsprung über Pleite und Neueröffnung: Lohn vom Nachmieter, Rauswurf mit Sperre | Pleiten-Zähler der Betriebe; bezahlt bis zuletzt am offenen Laden (A5) |
| 5 Job-Ereignisse an einem Punkt, den kaum ein Passant sieht (84 von 211 Läden mit Tür) | Sichtpunkt des Ladens (A7, A8); **offen:** 32 von 236 Läden mit Stelle haben auch dort keinen Gehweg in Sicht (Daten der Karte) |
| 6 Prüfsumme unterscheidet Verläufe nicht | `zustand()` erweitert (A9) |
| 7 weggehen und vorspulen zahlt die volle Schicht | bezahlt nur bis zuletzt am Laden gesehen (A5) |
| 10 der Lohn ist am Ende Geld von auswärts; Langlauf maß einen Tag zu früh | **nicht geändert, so benannt** (Abschnitt 1.4, 8); Langlauf über 240 Tage, Messung am Ende |
| 11 Rauswurf-Meldung geht beim Vorspulen verloren | `arbeit.zuletzt` zum Nachlesen, die Probe liest dort (A6) |
| Abgleich: 24-Stunden-Laden hat um Mitternacht „Ladenschluss“; Türabstand; eigene Öffnungsrechnung; Sicht an zwei Stellen; „eigener Zufall“; Ereignisse fehlen im Verbindungsplan | Kern (rund um die Uhr), A2 (Ladenmitte), A8 (gegen `wirtschaft.offen`), A7 (Tabelle in `npc.js`), dieser Bauzettel |
| Eigene Befunde: Minuten nach Mitternacht zählten für keinen Tag; wer den Laden kauft, behielt die Stelle; kein Fall „bei der Arbeit“ mit allen Kernen; im Wagen eingestellt | Minuten je Spieltag (A3, A6); Stelle weg (A5); `k3-arbeit-gesamt`; Haken `unterwegs` |
Nicht behoben, bekannt: nach einem Zeitsprung wird „Schichtende“ zum Zeitpunkt des Sprungziels gemeldet (Ereignisse wirken in der nächsten Runde); `z.ereignisse` zählt auch Meldungen, die der Kanal verwirft.

## 8. Messwerte (28.11.2026, Fassung 2)
MESSWERTE

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Design – Jobs“, Abschnitt 2 und 4), Stand 27.11.2026: „Anstellung bei Läden und Betrieben“; „Jobspezifische Reaktionen: Jedes Job-Paket meldet seine Vorgänge als Ereignisse an die Leute-Kerne“; „Ja, Claude entscheidet“ (kippbar).
- **Leitidee** (`CLAUDE.md` 3, `erfahrungen.md` 8, Stand 13.11.2026): „klarkommen und aufsteigen“; gedachte Leiter „Pfand, Gitarre, Kurier, Taxi-Job → Aufträge und Überfälle → …“; „Kein Geld für: Töten, Stunts …“. Eine Anstellung im Laden gab es im alten Spiel nicht (`erfahrungen.md` 8, 9, 12 gelesen) – nichts übernommen, keine Idee verworfen.
- **Wirtschaft I** (`daten/wirtschaft.json`, `src/k3/wirtschaft.js` `laden_monat`, Stand 25.11.2026): Lohnkosten 3 000 DM je Platz, 1 650 DM netto; Benannte bekommen ihren Lohn einzeln, die übrigen Plätze gehen an den Topf der Bewohner (`hh:lohn`).
- **Betriebe** (`src/k3/betriebe.js`, Stand 27.11.2026, A1): `nah_m` 8, Stand offen/leer, eigener Betrieb, Ereignis `laden_pleite`.
- **Leute I** (`src/k3/npc.js`, Stand 26.11.2026): Ereignisarten mit Klasse, Reaktionen schauen, gaffen, einmischen (= hingehen und 20 s stehen), Zeugen nur bei Klasse „verbrechen“.
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2, Stand 11.–18.11.2026): eine Wahrheit; fester Takt; Ereignisse wirken in der nächsten Runde; eigener Zufall; nichts hängt für immer; erst messen.
- **Netzrecherche (27.11.2026):** Thüringer Landesamt für Statistik, Statistisches Monatsheft November 1997, „Aufsatz 11b“ (https://statistik.thueringen.de/analysen/Aufsatz-11b-1997.pdf), Erhebung **Oktober 1995** (nicht 1996): Angestellte im Handel 2 766 DM brutto im Monat (Frauen 2 318 DM), Arbeiterinnen 13,09 DM brutto je Stunde, bezahlte Wochenarbeitszeit 40,7–41,8 Stunden. Dazu passt 1 650 DM netto bzw. 9,60 DM netto je Stunde (rund 70 % von brutto). **Für 1996 selbst und für das Gastgewerbe kein Beleg gefunden** (Fachserie 16 Reihe 2.3, Oktober 1996, war nicht lesbar).
- **Fehlerliste** F56, F59, F65–F80, LA1–LA4; Regeln aus Anhang E der Übergabe (in `kurzstand-a.md` 5).
- **Zweiter Prüfer** (28.11.2026, Bericht im Lauf 3; Skripte lagen im Arbeitsordner des Prüfers und sind nicht im Zweig): Abschnitt 7.
- **Lehren** LA1–LA8 (`lehren-a.md`).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Jeder Laden hat Öffnungszeiten** – geprüft: 327 von 327 Läden in `art/karte3/wirtschaft.json` haben `auf` (Kneipe 11–25 Uhr über Mitternacht, Kiosk 6–22 Uhr, Werkstatt 7–18 Uhr, sonntags zum Teil zu).
2. **Fast jeder Laden hat einen Platz ohne Benannten** – geprüft: 97 Benannte arbeiten in Läden; 3 von 327 Läden haben keinen freien Platz, 302 Läden haben 3 Plätze.
3. **Der Lohn der unbenannten Plätze geht an einen Topf** – geprüft am Kern: `laden_monat` bucht `(ap − Benannte) × lohn_netto` von der Kasse an `hh:lohn` (`wirtschaft.js` Zeile 187); der Topf ist über `wirtschaft.pool.id` erreichbar. **Berichtigt nach dem ersten Lauf der Prüfung (27.11., 21:3x):** der Topf ist kein Bestand – `haus_monat` verteilt ihn jeden Monat an die Haushalte (`poolAnteil`), was fehlt, kommt als Einkommen von auswärts. Die erste Fassung von A4 verglich den Bestand des Topfs (Unterschied 3,15 DM statt 768 DM) und maß damit nichts; A4 misst jetzt die Buchungen.
4. **`laden_monat` lässt sich von außen umhüllen** – geprüft: `minute_rechnen` ruft `this.laden_monat(L, mon)`; Betriebe umhüllt `minute_rechnen` auf dieselbe Art (`betriebe.js` `verbinde`).
5. **32 Läden haben keine Tür in den Daten** (`tuer: null`) – geprüft; dort gilt die Mitte des Ladens (wie `betriebe.js` `_nah`).
6. **`einmischen` in NPC I ist „hingehen und stehen“ ohne weitere Folge** – geprüft: `npc.js` Zeilen 160–226 (geht zum Ort, steht 20 s bis 5 m, danach weiter); Zeugen, Meldung und Panik entstehen nur bei Klasse „verbrechen“ bzw. bei „fliehen“ ab Schwere 2.
7. **NPC I hört nur auf Arten, die beim Verbinden in der Tabelle stehen** – geprüft: `verbinde` ruft `hoere(…, Object.keys(ARTEN))`; die Job-Arten müssen deshalb in `npc.js` stehen (markierte Stelle), nicht nur im neuen Kern.
8. **Die Welt läuft in den Langläufen in Schritten von 60 Spielsekunden** (Tempo 1 800) – geprüft: `k3-betriebe.cjs` `welt()`; der Kern rechnet deshalb aus der Uhr, nicht aus gezählten Runden.
9. **Der Topf der Bewohner hat immer genug sauberes Geld für einen Lohn** (Fassung 2) – geprüft: im Langlauf über 240 Spieltage vor jedem Schichtbeginn nie unter 4,66 Mio. DM sauber (`k3-arbeit` Langlauf); der zweite Prüfer maß bei 981 Lohnzahlungen in 3 Monaten nie unter 4,87 Mio. DM. Der Topf wird am Monatsersten über den Tag an die Haushalte verteilt, während die Läden ihn im selben Tag neu füllen.
10. **Was dem Topf fehlt, bekommen die Haushalte von auswärts** (Fassung 2) – geprüft am Kern: `haus_monat` bucht `Einkommen × Anteil` aus dem Topf und schöpft den Rest als Einkommen von auswärts (`wirtschaft.js` Zeile 121–124); gemessen: jeder Haushalt hat mit und ohne Job denselben Stand (A4).
11. **Jeder Laden hat einen Sichtpunkt in `npc-daten.json`** (Fassung 2) – geprüft: 327 von 327; 76 Läden mit Stelle haben einen Türpunkt, den kein Gehwegpunkt in 15 m sieht, aber einen sichtbaren Sichtpunkt; bei 32 von 236 Läden mit Stelle sieht auch den Sichtpunkt kein Gehwegpunkt in 15 m.
12. **Betriebe zählt die Pleiten je Laden** (Fassung 2) – geprüft: `betriebe.js` `pleite()` erhöht `s.pleiten`; der Zähler sinkt nie.
