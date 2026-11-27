# Bauzettel A2 – Jobs: Anstellung bei Läden und Betrieben (Spur A „Geld und Aufstieg“, Lauf 2, 27.11.2026, 21:22)

Auftrag 2026-11-27-2122-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1: „Jobs: … Anstellung bei Läden und Betrieben …“; Abschnitt 4: Reihenfolge A2). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–28.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/arbeit.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener Zufallsstrang, Geld nur über `geld.js`):
1. **Stelle annehmen** an der Tür eines offenen Ladens oder Betriebs, der Ungelernte nimmt und einen Platz hat, den kein Benannter besetzt. Eine Stelle zur selben Zeit.
2. **Schicht arbeiten:** an der Tür beginnen, solange der Laden offen ist; die Schicht endet von selbst bei Ladenschluss oder nach 8 Stunden am Spieltag, oder wenn der Spieler geht (über 25 m von der Tür), festgenommen wird oder der Laden schließt (Pleite). Lange Schichten spult die Probe vor (Knopf); der Kern rechnet aus der Uhr und kommt mit jedem Zeitsprung zurecht.
3. **Lohn:** je volle Viertelstunde, 9,60 DM je Stunde, sauber, aus der Kasse des Ladens auf die Hand – sofort am Schichtende. Hat die Kasse zu wenig sauberes Geld, bleibt der Rest als Forderung stehen und wird am nächsten Schichtende mitgezahlt.
4. **Kein Geld aus dem Nichts, keine Mehrkosten für den Laden:** der Spieler besetzt einen der Plätze, deren Lohn der Laden sonst am Monatsersten an die Bewohner zahlt; was er dem Spieler im Monat schon gezahlt hat, bekommt die Kasse unmittelbar vor der Lohnzahlung aus dem Topf der Bewohner zurück (Buchung, keine Schöpfung). Deckel: ein Platz = 1 650 DM im Spielmonat.
5. **Zuverlässigkeit:** drei Arbeitstage des Ladens in Folge (Montag–Freitag, an denen er öffnet) ohne Schicht von mindestens einer Stunde → Stelle weg, derselbe Laden stellt 14 Spieltage nicht wieder ein. Kündigen geht jederzeit ohne Folge.
6. **Gesucht:** ab Fahndungsstufe 1 keine Einstellung und kein Schichtbeginn. Die Arbeit versteckt nicht: der Spieler steht an der Tür des Ladens, die Polizei sieht ihn wie sonst.
7. **Ereignisse an die Leute** (NPC I, kleine markierte Stelle in `npc.js`: neue Klasse „job“): Schichtbeginn und -ende an der Tür (Passanten schauen), während der Schicht alle 30 Spielminuten „Kundschaft“ (einzelne Passanten gehen zur Tür und bleiben kurz stehen), Arbeitsplatz mitten in der Schicht verlassen („Laden unbesetzt“: Passanten bleiben stehen und schauen).
8. **Sichtbar** in der Probe-Spieldatei der Spur (`tools/karte3/ausbau_a_probe.js`, Gruppe „Ausbau A2 (Probe): Arbeit“; Zettel als Platzhalter-Text) mit Sprungpunkten „Test: A2 – …“ in „Neu zum Testen“ und Ladetest; in der Gesamtwelt (`gesamt.js`, markierte Stelle) angemeldet.

## 2. Was nicht gebaut wird
Kein Minispiel und keine Handgriffe bei der Arbeit (Zeit vergeht, mehr nicht), kein Trinkgeld, keine Lohnstufen oder Beförderung (Aufstieg ist Paket A4), keine Lohnsteuerkarte, kein Arbeitsamt, keine Stellenanzeigen, keine zweite Stelle. Fahrjobs (A7) und Kleinkram (A3) sind eigene Pakete. Keine Namen, Sätze, Bilder (Platzhalter in eckigen Klammern). `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert. Speichern der Stelle: Paket A11.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Arbeit ↔ Geld | `buche(kasse → sp:bar, 'lohn', nur_sauber)`, `buche(hh:lohn → kasse, 'lohn_ausgleich')` | Geld aus dem Nichts; Schwarzgeld als Lohn; Lohn über dem Deckel; Lohn für nicht gearbeitete Zeit | `k3-arbeit` A1, A3, A4; `geld.pruefe()` nach jeder Handlung |
| Arbeit ↔ Wirtschaft I | liest `laeden` (ap, benannte, auf, kasse, tuer), `offen(L, tag, mi)`; Hülle um `laden_monat` (wie Betriebe um `minute_rechnen`) | der Laden zahlt durch den Spieler mehr Lohn als ohne ihn; Wirtschaft ohne Spieler-Job rechnet anders als vorher | A4 (Monatsvergleich mit und ohne Job), A9 (Gleichlauf ohne Job = ohne Kern) |
| Arbeit ↔ Betriebe | liest `S` (stand, eigen); hört `laden_pleite` | Schicht in einem geschlossenen Laden; Stelle im eigenen Betrieb | A2, A5 |
| Arbeit ↔ Polizei I/II | Haken `o.fahndung()` (Stufe), `o.gewahrsam()` | gesucht eingestellt; Schicht läuft im Gewahrsam weiter | A2, A5; Gesamtwelt (Regel 11 des Kurzstands) |
| Arbeit ↔ Leute I | `welt.ereignisse.melde('job_schicht' / 'job_kundschaft' / 'job_unbesetzt')`; `npc.js` ARTEN, Klasse „job“ | ein Job-Ereignis macht Zeugen, Meldungen oder Panik; Reaktionen ohne Schicht; mehr als 200 Ereignisse je Spielminute | A7; `k3-npc` (unverändert grün) |
| Arbeit ↔ Uhr | Minuten aus der Spieluhr, Tageswechsel | Schicht ohne Ende (verbindungen.md 2.12); Arbeit über Ladenschluss oder über 8 Stunden hinaus bezahlt | A3, A6 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Stundenlohn auf die Hand | 9,60 DM (1 650 DM netto im Monat ÷ 172 Stunden = 40 Stunden × 4,3 Wochen; auf 10 Pfennig gerundet) | `daten/wirtschaft.json` `lohn_netto` (Wirtschaft I, Lauf 2); Gegenprobe Statistik siehe Quellen; **A** |
| bezahlt wird | je volle Viertelstunde | **A** (kein Pfennig-Kram, kein Abrunden auf ganze Stunden) |
| höchstens am Spieltag | 8 Stunden (480 Minuten) | Vollzeit; **A** |
| Deckel im Spielmonat | 1 650 DM (ein Platz) | `lohn_netto`; folgt aus Regel 4 oben |
| Nähe zur Tür (annehmen, beginnen) | 8 m | wie Betriebe `nah_m` |
| Arbeitsplatz verlassen | über 25 m von der Tür | **A** (ein Schritt vor die Tür ist erlaubt) |
| Arbeitstag zählt | ab 60 Minuten Schicht | **A** |
| Stelle weg | nach 3 Arbeitstagen in Folge ohne Schicht (Montag–Freitag, an denen der Laden öffnet); Sperre 14 Spieltage bei diesem Laden | **A** |
| gesucht | ab Fahndungsstufe 1 keine Einstellung, kein Schichtbeginn | **A**; Entscheidung 25.11. (Fahndung nach Beschreibung) |
| nimmt Ungelernte | Kiosk, Späti, Imbiss, Currywurst, Kneipe, Hafenkneipe, Café, Bäckerei, Fleischer, Supermarkt, Discounter, Kaufhalle, Getränke, Getränkemarkt, Tankstelle, Videothek, Waschsalon, Trödel, Blumen, Klamotten, Schuhe, Drogerie, Baumarkt, Fischhalle, Spielhalle, Club, Hotel, Lager, Spedition, Schrottplatz, Werkstatt, Reifen, Bootswerft | **A** (Aushilfe hinter Theke, an der Kasse, im Lager); alle anderen Arten (Bank, Amt, Post, Apotheke, Optiker, Friseur …) verlangen eine Ausbildung |
| freier Platz | Plätze des Ladens minus dort angestellte Benannte ≥ 1 | Daten (`ap`, `benannte`) |
| Kundschaft | während der Schicht alle 30 Spielminuten ein Ereignis an der Tür, Sicht 15 m: hingehen 25, schauen 15, nichts 60 (Gewichte) | **A** |
| Schichtbeginn/-ende | Ereignis an der Tür, Sicht 12 m: schauen 30, nichts 70 | **A** |
| Laden unbesetzt | Ereignis an der Tür, Sicht 15 m, hören 6 m: stehen bleiben 30, schauen 40, nichts 30 | **A** |

## 5. Prüfung zuerst (`test/k3-arbeit.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/arbeit-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| A1 Geld stimmt | `geld.pruefe()` und `wirtschaft.pruefe()` 0 nach jeder Handlung und jedem Tag; Lohn nur sauber, nur aus der Kasse des Ladens |
| A2 Stelle annehmen | jeder Ablehnungsgrund einzeln (zu weit: 7,9 / 8,1 m; geschlossen 1 Minute vor/nach Öffnung; Art ohne Ungelernte; kein freier Platz; eigener Betrieb; leerer Laden; gesucht Stufe 0/1; schon eine Stelle; Sperre 13,9 / 14,1 Tage); am Spielstart (Tag 0) |
| A3 Schicht und Lohn | 2 h → 19,20 DM; 44 / 45 / 59 Minuten → 2 / 3 / 3 Viertelstunden; 8-Stunden-Grenze (zwei Schichten am Tag zusammen); Ladenschluss beendet (auch über Mitternacht offen: Kneipe); Zeitsprung mitten in der Schicht (eine Woche vor) zahlt nur bis Schichtende; Monatsdeckel |
| A4 Laden zahlt nicht mehr | derselbe Laden über 2 Spielmonate mit und ohne Job: Kasse nach zwei Monaten gleich; an den Buchungen gemessen: Kasse → Topf der Bewohner in beiden Welten gleich, Ausgleich Topf → Kasse genau einmal in Höhe des Lohns (nicht am Bestand des Topfs – siehe Annahme 3); Kasse ohne sauberes Geld → Forderung, später gezahlt |
| A5 Schicht endet | verlassen 24 / 26 m; Festnahme; Pleite des Ladens (Stelle weg); Fahndung beginnt während der Schicht (läuft weiter, neue beginnt nicht) |
| A6 Zuverlässigkeit | 2 Fehltage + Schicht → bleibt; 3 Fehltage → weg, Sperre; Wochenende und Ruhetage zählen nicht; Schicht unter 60 Minuten zählt nicht; Kündigen ohne Sperre |
| A7 Ereignisse | Beginn, Ende, Kundschaft alle 30 Minuten (Zahl in 4 h), unbesetzt nur bei „verlassen“; mit NPC I in einer eigenen Welt: Passanten reagieren (hingehen, schauen), keine Zeugen, keine Meldung, keine Panik; ohne Schicht kein Ereignis |
| A8 Daten des Spiels | jeder Laden der Daten hat eine Antwort (Stelle möglich oder Grund); Zahl der Läden mit Stelle > 100; Arten-Tabelle deckt nur vorhandene Arten |
| A9 Gleichlauf | Probelauf zweimal dieselbe Prüfsumme; Welt mit Kern ohne Job = Welt ohne Kern (Geldtöpfe gleich nach 40 Tagen) |
| Gegenproben | Mutationen des Kerns je Regel und Zahl (`test/k3-arbeit-mutationen.cjs`) |
| Langlauf | 60 Spieltage: an jedem Arbeitstag eine Schicht in einem Kiosk → Lohn je Monat, Geldmenge, Pleiten gegenüber dem Lauf ohne Job |

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Design – Jobs“, Abschnitt 2 und 4), Stand 27.11.2026: „Anstellung bei Läden und Betrieben“; „Jobspezifische Reaktionen: Jedes Job-Paket meldet seine Vorgänge als Ereignisse an die Leute-Kerne“; „Ja, Claude entscheidet“ (kippbar).
- **Leitidee** (`CLAUDE.md` 3, `erfahrungen.md` 8, Stand 13.11.2026): „klarkommen und aufsteigen“; gedachte Leiter „Pfand, Gitarre, Kurier, Taxi-Job → Aufträge und Überfälle → …“; „Kein Geld für: Töten, Stunts …“. Eine Anstellung im Laden gab es im alten Spiel nicht (`erfahrungen.md` 8, 9, 12 gelesen) – nichts übernommen, keine Idee verworfen.
- **Wirtschaft I** (`daten/wirtschaft.json`, `src/k3/wirtschaft.js` `laden_monat`, Stand 25.11.2026): Lohnkosten 3 000 DM je Platz, 1 650 DM netto; Benannte bekommen ihren Lohn einzeln, die übrigen Plätze gehen an den Topf der Bewohner (`hh:lohn`).
- **Betriebe** (`src/k3/betriebe.js`, Stand 27.11.2026, A1): `nah_m` 8, Stand offen/leer, eigener Betrieb, Ereignis `laden_pleite`.
- **Leute I** (`src/k3/npc.js`, Stand 26.11.2026): Ereignisarten mit Klasse, Reaktionen schauen, gaffen, einmischen (= hingehen und 20 s stehen), Zeugen nur bei Klasse „verbrechen“.
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2, Stand 11.–18.11.2026): eine Wahrheit; fester Takt; Ereignisse wirken in der nächsten Runde; eigener Zufall; nichts hängt für immer; erst messen.
- **Netzrecherche (27.11.2026):** Thüringer Landesamt für Statistik, Statistisches Monatsheft November 1997, „Aufsatz 11b“ (https://statistik.thueringen.de/analysen/Aufsatz-11b-1997.pdf), Erhebung **Oktober 1995** (nicht 1996): Angestellte im Handel 2 766 DM brutto im Monat (Frauen 2 318 DM), Arbeiterinnen 13,09 DM brutto je Stunde, bezahlte Wochenarbeitszeit 40,7–41,8 Stunden. Dazu passt 1 650 DM netto bzw. 9,60 DM netto je Stunde (rund 70 % von brutto). **Für 1996 selbst und für das Gastgewerbe kein Beleg gefunden** (Fachserie 16 Reihe 2.3, Oktober 1996, war nicht lesbar).
- **Fehlerliste** F56, F59, F65–F80, LA1–LA4; Regeln aus Anhang E der Übergabe (in `kurzstand-a.md` 5).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Jeder Laden hat Öffnungszeiten** – geprüft: 327 von 327 Läden in `art/karte3/wirtschaft.json` haben `auf` (Kneipe 11–25 Uhr über Mitternacht, Kiosk 6–22 Uhr, Werkstatt 7–18 Uhr, sonntags zum Teil zu).
2. **Fast jeder Laden hat einen Platz ohne Benannten** – geprüft: 97 Benannte arbeiten in Läden; 3 von 327 Läden haben keinen freien Platz, 302 Läden haben 3 Plätze.
3. **Der Lohn der unbenannten Plätze geht an einen Topf** – geprüft am Kern: `laden_monat` bucht `(ap − Benannte) × lohn_netto` von der Kasse an `hh:lohn` (`wirtschaft.js` Zeile 187); der Topf ist über `wirtschaft.pool.id` erreichbar. **Berichtigt nach dem ersten Lauf der Prüfung (27.11., 21:3x):** der Topf ist kein Bestand – `haus_monat` verteilt ihn jeden Monat an die Haushalte (`poolAnteil`), was fehlt, kommt als Einkommen von auswärts. Die erste Fassung von A4 verglich den Bestand des Topfs (Unterschied 3,15 DM statt 768 DM) und maß damit nichts; A4 misst jetzt die Buchungen.
4. **`laden_monat` lässt sich von außen umhüllen** – geprüft: `minute_rechnen` ruft `this.laden_monat(L, mon)`; Betriebe umhüllt `minute_rechnen` auf dieselbe Art (`betriebe.js` `verbinde`).
5. **32 Läden haben keine Tür in den Daten** (`tuer: null`) – geprüft; dort gilt die Mitte des Ladens (wie `betriebe.js` `_nah`).
6. **`einmischen` in NPC I ist „hingehen und stehen“ ohne weitere Folge** – geprüft: `npc.js` Zeilen 160–226 (geht zum Ort, steht 20 s bis 5 m, danach weiter); Zeugen, Meldung und Panik entstehen nur bei Klasse „verbrechen“ bzw. bei „fliehen“ ab Schwere 2.
7. **NPC I hört nur auf Arten, die beim Verbinden in der Tabelle stehen** – geprüft: `verbinde` ruft `hoere(…, Object.keys(ARTEN))`; die Job-Arten müssen deshalb in `npc.js` stehen (markierte Stelle), nicht nur im neuen Kern.
8. **Die Welt läuft in den Langläufen in Schritten von 60 Spielsekunden** (Tempo 1 800) – geprüft: `k3-betriebe.cjs` `welt()`; der Kern rechnet deshalb aus der Uhr, nicht aus gezählten Runden.
