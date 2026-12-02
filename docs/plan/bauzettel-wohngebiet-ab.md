# Bauzettel D6b „Wohngebietszentrum der Platte und Reisebüros“ (Spur D, Lauf 2, 29.11.2026, 18:5x)

Auftrag `2026-11-29-1537-stadtdesign` (Okay des Projektinhabers 15:29–15:4x, Umfang „Alles andere was noch dazu gehört“ = Liste aus D1, Kurzstand Fassung 2 „Daten (spätere Läufe der Spur D)“). System `stadtdesign`.

## Was
1. **Wohngebietszentrum der Platte:** je Plattenviertel mindestens eine Stelle jeder Art der Grundausstattung (Lebensmittelmarkt, Sparkasse/Bank, Post, Apotheke, Bäcker, Fleischer, Gaststätte, Friseur). Heute fehlen: Platte West Post und Fleischer; Platte Ost Bäcker, Fleischer, Gaststätte. Also 5 neue Läden im Erdgeschoss eines Riegels an der Ladenzeile (wie D2/D3 in der Platte).
2. **Reisebüros nach Bewohnern:** 1 je 6 100 Einwohner → 13 für die Stadt (heute 4: Altstadt 1, Ostvorstadt 2, Bahnhofsviertel 1; Nordvorstadt mit 31 000 Bewohnern keines). Lage wie D2/D3: an Haupt-/Sammelstraßen, gierig nach Weg, 150 m Abstand.

## Was nicht
- Optiker und Buchläden (Nordvorstadt ohne): keine Zahl von 1996 gefunden (Statista nicht abrufbar, bpb nur 2002/03) – nicht gebaut, offen (Frage an den Projektinhaber oder nächster Lauf mit Quelle).
- Bäcker und Fleischer nach Dichte für die ganze Stadt (heute 12 bzw. 11, 1 je rund 7 000 – 1996 sicher dichter): keine geprüfte Zahl, nicht gebaut; Wirtschaft I misst bei beiden Kaufkraft über Kapazität (1,4 bzw. 1,2 Mio. DM in 91 Tagen) – offen.
- Keine Änderung an Häusern, Grundstücken, Netzen; Bahnhofsviertel ohne neue Stellen (LD8). Namen nur Platzhalter.

## Verbindungsplan (kurz; ganz in `bauzettel-versorgung-ab.md` Abschnitt 1)
- Womit verbunden: `laeden.py` → `haeuser.py` (Laden im Riegel ≤ 20 m, LD3) → `wirtschaft_daten.py` (Läden, Bewohner der Vorderhäuser) → `npc_daten.py`, `npc2_daten.py` (Türen), `geld_orte.py` (Automat an jeder Post, G11), `polizei_daten.py` (Zelle an jeder Post), `polizei2_daten.py`.
- Was nie passieren darf: neue Form eines Hauses oder Pavillon (pruef_d_gleich 0), Kennungen der bestehenden Läden ändern sich (die neuen Einträge stehen am Ende von `VERSORGUNG_D`), Läden in Not steigen stark (LD11), Prüfungen der Läden L1–L22 rot.
- Wie gemessen: `pruef_versorgung.py` (neu: Reisebüro-Soll und „Wohngebietszentrum“ je Plattenviertel; Selbsttest 7/7 mit zwei neuen Gegenproben), `pruef_d_gleich.py`, `pruef_laeden.py`, `mess_kaufkraft_d.cjs 91` (in Not je Art), Prüfungen der Kerne (Liste im Kurzstand).

## Quellen
- Reisebüros: Nationalatlas Bundesrepublik Deutschland, Bd. 10 „Freizeit und Tourismus“, S. 124–127 (Institut für Länderkunde, um 1999/2000, Karten Stand 1998): „In beiden Teilen Deutschlands kommen etwa 6100 Einwohner auf ein Reisebüro.“ – „Eine offizielle Statistik der Reisebürobranche wird in Deutschland nicht geführt.“ (https://archiv.nationalatlas.de/wp-content/art_pdf/Band10_124-127_archiv.pdf; Stand gelesen 29.11.2026). Jahr ein bis drei Jahre nach 1996 – Abweichung hingenommen.
- Wohngebietszentrum: MieterEcho 2018, „Vom Neubaugebiet zur Großwohnsiedlung“ (https://www.bmgev.de/mieterecho/alle-ausgaben/2018/me-single/article/vom-neubaugebiet-zur-grosswohnsiedlung/): Wohnkomplex für „etwa 6.000 Menschen“ mit „eine Kaufhalle oder sogenannte Dienstleistungswürfel“. Die Komplexrichtlinie (Anordnung 7.12.1985, GBl. I Nr. 35) ist auf den gelesenen Seiten 396–398 nur genannt, ihr Inhalt nicht gelesen. **Welche Arten im Würfel waren, ist eigene Wahl (WD24).**
- Vorbildstädte (`stadtbau-regeln.md` SB8, SB10): Rostock-Südstadt, Stralsund-Grünhufe – Läden an der Ladenzeile der Platte; Läden an Hauptstraßen, Dichte fällt vom Zentrum.
- Regeln: `ausbau-1127.md` Abschnitt 3, Anhang E der Gamedesign-Übergabe (Prüfung mit eigener Soll-Tabelle, F66), Fehlerliste F56, F66, F79; Lehren LD3, LD5, LD8, LD11.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Plattenviertel haben je etwa 2 650 und 3 680 Bewohner – zusammen ungefähr ein Wohnkomplex (6 000); je Viertel ein Zentrum ist reichlich, aber jedes Viertel hat schon eine Ladenzeile mit Kaufhalle/Discounter, Bank, Apotheke. Geprüft: `versorgung-d6b-ausgangswert.txt` Zeile „Wohngebietszentrum“.
2. Am Riegel neben der Ladenzeile ist Platz für 2–3 weitere Läden mit ≤ 20 m zum Riegel – geprüft erst beim Bau (`nicht_gesetzt_d`).
3. **(Lauf 4: gemessen, Annahme falsch – schon die 4 alten Reisebüros waren am Stand f9005ac alle in Not; Ursache im Modell, keine Halbierung, WD32, `art/karte3/probe-versorgung/reisebueros-not-d.txt`.)** Reisebüros haben in Wirtschaft I geringe Nachfrage (4 Läden, 36 268 DM Umsatz je Laden und Monat, 5 530 DM über Kapazität): 13 Läden teilen sie dreifach – Gefahr „in Not“ (LD11). Gemessen nach dem Bau; ist die Zahl in Not der Reisebüros über der Hälfte, wird wie WD16 die Dichte halbiert (eigene Wahl, aufgeschrieben).
4. Neue Einträge am Ende von `VERSORGUNG_D` lassen alle Stellen von D2/D3 gleich (Kennungen und Lage) – **gilt nicht mehr ab Lauf 3:** Antwort d änderte die D3-Zeilen (volle Bekleidungsdichte), damit rückten die Kennungen der Spur-D-Läden (zweiter Prüfer Lauf 3, Befund 9; LD14). Der Bestand (342) bleibt gleich (geprüft).

## Woran fertig
`pruef_versorgung.py` ohne die Befunde „reisebuero“ und „Wohngebietszentrum“ (Grundschulen bleiben: Karten-Chat), `pruef_d_gleich.py` 0, Läden L1–L22 0, in Not gemessen, Prüfungen der Kerne neu gelaufen, Probe-Spieldatei mit Sprungpunkten „Test: Stadt – Gaststätte Platte Ost [Platzhalter]“, „Test: Stadt – Reisebüro Nordvorstadt [Platzhalter]“ und Ladetest, zweiter Prüfer.
