# Bauzettel „Fachhandel nach Dichte“ (Spur D, Lauf 5, Paket N1, 30.11.2026, 01:0x)

Auftrag `2026-11-30-0105-nacht-d` (Nachtauftrag des Projektinhabers 30.11., 00:31: offene Punkte aus dem Schlussstand, Fragen nach Vorschlag, Namen und Design Platzhalter). System `stadtdesign`. Offene Punkte aus `kurzstand-d.md` Fassung 4: „Bäcker und Fleischer nach Dichte (je 13 für die Stadt, 1 je 6 300 – Lücke im Stadtbild, Rundgang 11)“, „Optiker und Buchläden (keine Quelle von 1996)“; Frage (l).

## Was
- **Fleischer nach Dichte:** neue Zeile `D7` am Ende von `VERSORGUNG_D` (`tools/karte3/laeden.py`): 1 je 3 700 Bewohner (82 592 eingefroren → 22 für die Stadt, heute 13), nach Bewohnern auf die Viertel (größte Reste), Platte höchstens eine (Deckel wie bisher), Bahnhofsviertel ohne neue Stellen (LD8, WD19), Lage nur an der Hauptlage (Haupt-, Sammel-, Schnellstraße, Eckhaus an der Einmündung, `haupt_lage`), mindestens 150 m zum nächsten Fleischer, gierig nach Weg (WD11). Platzhalter `[Fleischer n]`.
- **Bäcker bleiben 13** (Goldene Kruste, „13 Filialen“ in `ladenliste-v1.md`, Monopol O7 – Entscheidung des Projektinhabers; Spur D ändert keine beschlossene Zahl).
- **Optiker und Buchläden** bekommen eine Quelle und eine Messung in `pruef_versorgung.py`; gebaut wird nichts: Buchläden 4 ≥ 4; Optiker werden nur gezählt (4) – die Sammelzeile mit Computerläden ist keine belegte Obergrenze (Fassung 8b, zweiter Prüfer Befund 14).
- **Prüfung zuerst:** `pruef_versorgung.py` misst `fleischer` (Untergrenze 1 je 5 570 – nur Handel; Ziel 1 je 2 230 = Summe von Handel und Handwerk; Richtung der Abweichung unbelegt), `buchladen` (1 je 22 100), `optiker` (nur gezählt); Selbsttest um „Fleischer halbiert“ erweitert. Die Optiker-Obergrenze der Fassung 8 (mit Gegenprobe am Grenzfall) ist in Fassung 8b gestrichen, weil sie keine Quelle trägt.
- **Fassung 8 (Bau 01:0x):** erster Lauf ergab 5 Befunde L23 (neue Fleischer unter 150 m an Eckläden) → `frei()` hält für später gesetzte Lebensmittel den Abstand der Eckläden (WD38); zweiter Lauf L1–L26 0.

## Was nicht
Keine Bäckereien, keine neuen Arten, keine Namen, kein Bestand verschoben (342 bleiben), keine Häuser, Grundstücke, Netze; Kerne nicht geändert.

## Verbindungsplan (kurz; ganz in `bauzettel-versorgung-ab.md` Abschnitt 1)
- Womit verbunden: `laeden.py` → `haeuser.py` (Laden im Erdgeschoss eines eingefrorenen Wohnhauses) → `bevoelkerung3.py` (Arbeitsplätze) → `wirtschaft_daten.py` (Art `fleischer` kennt `daten/wirtschaft.json` schon) → Kerne Wirtschaft, Geld, NPC, Polizei, Betriebe, Lieferwagen.
- Was nie passieren darf: frühere Stellen ändern Lage oder Kennung (neue Zeile am Ende, LD14); neue Hausform (`pruef_d_gleich` 0); Fleischer in einer Gasse oder Wohnstraße ohne Ecke (L25); zwei Fleischer unter 150 m (eigene Wahl, gemessen am gesetzten Punkt); viele neue Fleischer „in Not“ (LD11).
- Wie gemessen: `pruef_versorgung.py` (Soll Fleischer), `pruef_laeden.py` (L1–L26, Gegenproben), `pruef_d_gleich.py`, `mess_kaufkraft_d.cjs 91` (in Not je Art), Prüfungen der Kerne.
- **Ausgangswert** (30.11., 01:0x, Fassung 7b): `art/karte3/probe-versorgung/versorgung-lauf5-ausgangswert.txt` – Fleischer 13 (Soll mindestens 15, Ziel 22), Buchläden 4/4, Optiker 4 (Obergrenze 6); Selbsttest 12/15 (die drei Gegenproben der Ärzte greifen erst mit den Daten aus Paket N2).

## Quellen
- Fleischer, Untergrenze: Landesamt für Datenverarbeitung und Statistik Brandenburg, Statistische Berichte G/HGZ-3/93 „Arbeitsstätten im Handel und Gastgewerbe, Land Brandenburg 1993“ (Dez. 1995), Tab. 3.1, WZ 52.22 „Eh. m. Fleisch, Fleischwaren, Geflügel u. Wild“: 456 Arbeitsstätten (Stichtag 30.04.1993; gelesen 30.11.2026 vom Rechercheur als Texterkennung des Scans, Zeilenzuordnung „nicht eindeutig geprüft“). Einwohner Brandenburg 2,54 Mio. angesetzt (nicht in der Quelle) → 1 je rund 5 570. Die Zählung erfasst die Ladengeschäfte des Lebensmittelhandwerks nicht (Stadt Nürnberg, Sonderbericht 1999/4 HGZ 1993, Kap. 2, wörtlich: „Ladengeschäfte des Lebensmittelhandwerks (Bäckereien, Metzgereien)“) – die Zahl ist also eine Untergrenze. West-Vergleich ohne Handwerk: Nürnberg 72 (≈ 1 je 6 900), München 202 (≈ 1 je 6 200), Einwohner angesetzt.
- Fleischer, Ziel: „Gab es 1996 noch 22.100 Meisterbetriebe“ (heimischelandwirtschaft.de, „Fleischerhandwerk“, ohne eigene Quellenangabe; Bund, ohne Filialen) → 1 je rund 3 700 bei 82 Mio. (angesetzt). **Schwache Quelle** – Geschäftsberichte des Fleischer-Verbands von 1996 nicht gefunden. Gewählt, weil die Handwerksbetriebe in der Untergrenze ganz fehlen (eigene Wahl WD38).
- Buchläden: HGZ-3/93 Brandenburg Tab. 3.1, WZ 52.47.2 „Eh. m. Büchern u. Fachzeitschriften“: 115 → 1 je rund 22 100 (Texterkennung). Vergleich: Ostdeutschland „bis zum Jahr 2000 auf mehr als 1100“ Buchhandlungen (Ch. Links, bpb APuZ 2009) ≈ 1 je 14 000 – Stand 2000, nicht 1996.
- Optiker: keine Zahl von 1996 gefunden (ZVA-Reihen ab 2012). Einzige Zahl: HGZ-3/93 Brandenburg WZ 52.48.4 „feinmech. u. opt. Erzeugn., Computern u. ä.“: 173 → 1 je 14 700 für Optik und Computer zusammen. Fassung 8 las das als Obergrenze; weil Optiker Handwerk sind und die Zählung Läden des Handwerks nicht sicher erfasst, ist es keine (Fassung 8b) – Optiker werden nur gezählt.
- **Quellenbefund für den Projektinhaber (nicht gebaut):** dieselbe Tabelle HGZ-3/93 nennt Bekleidung 945 (WD16/WD26 nutzen 1 190) und Schuhe 425 (dort 357); laut Rechercheur stammen 1 190 und 195 aus dem Schwesterheft HGZ-1/93 („Unternehmen“, nach dem Schwerpunkt des Unternehmens gezählt), 357 fand er dort nicht. Bekleidung und Schuhe sind Entscheidung d des Projektinhabers – Spur D ändert sie nicht, sondern legt den Befund vor (Kurzstand).
- Vorbildstädte (`stadtbau-regeln.md` SB10): Läden an Hauptstraßen und Ecken, Dichte fällt vom Zentrum.
- Regeln: `ausbau-1127.md` Abschnitt 3; F56 (nicht lockern); LD5, LD8, LD11, LD14, LD17.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Die Art `fleischer` kennen Generator, `daten/wirtschaft.json` und die Kerne schon (13 Läden im Bestand, Platzhalter `[Fleischer n]` aus D6b) – geprüft: `PLATZHALTER_D['fleischer']`, Art in `laeden.json` vorhanden.
2. Die neue Zeile am Ende ändert keine Kennung früherer Stellen – Prüfung nach dem Bau: Kennung, Art, Lage aller Läden außer den neuen gleich (Vergleich gegen Fassung 7b).
3. An der Hauptlage gibt es genug freie Wohnhäuser mit 150 m Abstand – sonst steht die Stelle in `nicht_gesetzt_d` (wird gemessen, nicht angenommen).
4. Mehr Fleischer tragen sich in Wirtschaft I: D6b maß 1,2 Mio. DM Kaufkraft über Kapazität bei den Fleischern in 91 Tagen – nach dem Bau mit `mess_kaufkraft_d.cjs 91` „in Not“ der Fleischer messen; mehr als ein Viertel in Not → Zahl prüfen statt behalten.
5. Die Bewohnerzahl der Messung (Fassung 8: 81 842; Fassung 7b 81 888) und des Plans (82 592) unterscheiden sich (WD4) – Soll der Prüfung 15, Plan 22; unkritisch.
6. Die Zahlen der HGZ-3/93 stammen aus der Texterkennung gescannter Hefte; der Rechercheur nennt die Zeilenzuordnung bei 52.22 „nicht eindeutig geprüft“ – Vorbehalt steht auch in `pruef_versorgung.py` (Befund 15).

## Zweiter Prüfer (N1 und N2 zusammen, 30.11., 01:2x, Fassung 8)
17 Befunde, „Baureif: nein“ (Wortlaut im Auftrag, Feld `pruefer_n1n2`). N1: Befund 5 (Fleischer neben Bank/Supermarkt – Bündel an der Hauptlage) und 7 (keine Fleischer an Wohnstraßen-Ecken, 150 m zu Eckläden) bleiben mit Grund (Kurzstand); 8 (Bahnhofsviertel ohne Fleischer) bleibt nach WD19/LD8 – Karten-Chat; 9 (WD38–WD42 fehlten) behoben; 10 (Untergrenze und Ziel zählen getrennte Gruppen) behoben – Ziel jetzt die Summe; 14 (Optiker-Obergrenze unbelegt) gestrichen; 15 Vorbehalt Texterkennung ergänzt; 16 Bewohnerzahl berichtigt; 17 Planbild jetzt gegen Fassung 7b (`lauf5-fleischer-7b.png`). N2 siehe `bauzettel-fachaerzte-ab.md`.
