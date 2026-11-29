# Kurzstand Spur A „Geld und Aufstieg“ (Fassung 8, 29.11.2026, 01:22, Lauf 9)

Zweig `claude/ausbau-geld` (nie main, claude/karte3, claude/gamedesign, andere Spuren). Anweisung: `docs/plan/ausbau-lauf-a.md`, Plan: `docs/plan/ausbau-1127.md` (seit Abschnitt 5, Nachtrag 28.11.: **Opus 5.5, nur Spuren A und B, Ende 29.11.2026, 21:30**, Zusammenführen 29.11., 22:00, ohne Pausen – jeder Lauf startet am Ende den nächsten: `fire_trigger` „trig_01KLV2XdVRVynqWmVt8xiWvQ“, erst nach Sperre frei und Hochladen). Sperre: `docs/plan/auto-lauf-a.json`. Wahlen: `docs/plan/wahlen-a.md` (neu: „entschieden nach Vorschlag, 27.–29.11., kippbar“). Lehren: `docs/plan/lehren-a.md` (LA1–LA18). Commits enden mit „Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>“.

## 1. Stand der Pakete
| Paket | Stand |
|---|---|
| A1 Offene Punkte 5.1 | fertig (Lauf 1–3) |
| A2 Anstellung (`arbeit.js`) | **fertig**: Gegenproben 130/130 (`art/karte3/arbeit-gegenproben-nachlauf.txt`), Gesamtwelt 5/5 (5/5) |
| A3 Kleinkram: Pfand, Musik, Tagelohn (`kleinkram.js`) | **fertig**: Fassung 2 nach dem zweiten Prüfer, Prüfung 10/10, Gegenproben 132/132 (126 im vollen Lauf, Rest nach Lücken-Fällen einzeln, `art/karte3/kleinkram-gegenproben-nachlauf.txt`), Gesamtwelt 6/6 (8/8), Ladetest ok |
| A4 Aufstieg: Ruf als Leiter (`aufstieg.js`) | **fertig**: Fassung 2, Prüfung 9/9, Gegenproben 60/60, Gesamtwelt 4/4 (3/3), Ladetest ok |
| A5a Wohnung, A5b Mietshaus (`immobilien.js` Fassung 3) | **fertig**: Daten (21 Wohnungen, 14 Mietshäuser), Prüfungen 7/7 und 7/7, Gegenproben 49/49 (V17 nach Berichtigung einzeln, LA13) und 33/33, Gesamtwelt 5/5 (5/5), zweite Prüfer beide eingearbeitet, Ladetest ok (nach LA14) |
| A6a Ware und Ticken (`ware.js` Fassung 2) | **fertig**: Prüfung 11/11, Gegenproben 80/80 (76 im vollen Lauf, 4 nach Lücken-Fällen einzeln, `art/karte3/ware-gegenproben-nachlauf.txt`), Gesamtwelt 6/6 (10/10), zweiter Prüfer (27 Befunde) eingearbeitet, Ladetest ok |
| A6b Labor in der eigenen Wohnung (`labor.js` Fassung 2) | **fertig** (Lauf 7–8): Prüfung 7/7, Gegenproben 56/60 voll, 59/59 nach Nachlauf (`art/karte3/labor-gegenproben-nachlauf.txt`), Gesamtwelt 6/6 (7/7), zweiter Prüfer (10 Befunde, 7 von 16 Varianten grün) eingearbeitet, Ladetest ok |
| A8a Fundsachen (`fund.js` Fassung 2) | **fertig** (Lauf 9): Prüfung 9/9, Gegenproben 116/123 voll, 123/123 nach Nachlauf (`art/karte3/fund-gegenproben-nachlauf.txt`), Gesamtwelt 5/5 (8/8), zweiter Prüfer (20 Befunde, 15 von 16 Varianten grün) eingearbeitet, Ladetest ok (`art/karte3/ausbau-a-welt-lauf9.txt`) |
| A8b Flohmarkt | **nächstes Paket** (Vorschlag im Bauzettel `bauzettel-fund-ab.md` Abschnitt 7) |
| A7 Jobs am Steuer | erst nach B1–B4 der Spur B (29.11., 00:05: Spur B läuft, `erledigt` B1, B2, B3 (G7 Taxi offen); B4: Kern, Prüfung, Probe, zweiter Prüfer offen) |
| A9 Telefon-Aufträge · A10 Sucht · A11 Speichern | offen (vor A7) |

## 2. Was es gibt
20 Kerne in `src/k3/` (neu in Spur A: `arbeit.js`, `kleinkram.js`, `aufstieg.js`, `immobilien.js`, `ware.js`, `labor.js`, `fund.js`), jeder mit `test/k3-<system>.cjs` und Mutationen `test/k3-<system>-mutationen.cjs`. Zusammenbau: `src/k3/gesamt.js` (`baue(M, D, o)`; Arbeit mit `M.AR`, Kleinkram mit `M.KK`, Aufstieg mit `M.AU`, Immobilien mit `M.IM` und `D.k3im`, Ware mit `M.WA`, Labor mit `M.LA` (nur mit Immobilien und Ware), Fund mit `M.FD` und `D.k3fd`, je an der Stelle „AUSBAU-A“). Gesamtprüfungen der Spur: `test/k3-arbeit-gesamt.cjs`, `test/k3-kleinkram-gesamt.cjs`, `test/k3-aufstieg-gesamt.cjs`, `test/k3-immobilien-gesamt.cjs`; Mietshaus: `test/k3-mietshaus.cjs`; Ware: `test/k3-ware-gesamt.cjs`; Labor: `test/k3-labor-gesamt.cjs`; Fund: `test/k3-fund-gesamt.cjs`. Daten Fund: `tools/karte3/fund_daten.py` → `art/karte3/fund-daten.json`. **Stellen der Gegenproben:** `node test/k3-stellen-einmal.cjs` (nach jeder Änderung an Kern oder gesamt.js; Soll: nur die 16 „P V“-Mehrfachstellen der Immobilien, LA18). Daten Immobilien: `tools/karte3/immobilien_daten.py` → `art/karte3/immobilien-daten.json`. Probe der Spur: `tools/karte3/ausbau_a_probe.js` (Gruppen „Ausbau A1–A6b (Probe)“), eingebaut in `tools/karte3/welt3.py` (Block AUSBAU-A, nur mit `AUSBAU_A=1`). Ladetest: `test/k3-ausbau-a-welt.cjs`.

## 3c. Lauf 9 – gemessen (29.11., 00:04–01:55, Opus 5.5)
- **A8a Fundsachen** (`fund.js` Fassung 2): Tonnenplätze (Altbau an der Haustür als Stellvertreter für den Hof, Plattenbau 8 Müllplätze), 18 Container, Sperrmüll am Termin des Viertels (Vorabend 16 Uhr bis 9 Uhr, 8 % der Plätze), leer 24 Spielstunden, Bewohner wirken, Kleingeld 0,50–5 DM, Tonträger-Sammlung (40 Platzhalter-Nummern), Trödler kauft zu einem Drittel (Geld wie Pfand: Topf → Kasse → Spieler).
- Langlauf (Fassung 1, 34 Tage, Runde ohne Wege): rund 28 DM je Tag; zu Fuß rund 5,70 DM je Spielstunde, unter dem Tagelohn. Fassung-2-Werte: `art/karte3/fund-test.txt`.
- **Zweiter Prüfer:** 20 Befunde, 15 von 16 eigenen Varianten grün – alle eingearbeitet (Fassung 2, F9 mit 11 Fällen, Gegenproben „Prüfer V…“); Lehre LA19.
- Ein falsch hergeleiteter Sollwert gestrichen (Topf der Bewohner – die Wirtschaft füllt ihn laufend); 3 gleichwertige Gegenproben gestrichen (gemessen).
- `k3-gesamt` mit Fund 11/12 (nur G4, alter Befund Spur B; `art/karte3/gesamt-test-lauf9.txt`; Vergleichsstand fund.js 51ef6bd, Klon dafür vertieft: `git fetch --deepen=120`, F78). Hauptspieldatei byte-gleich; Mutationslisten: nur die 16 bekannten „P V“-Stellen nicht genau einmal; Quellen-Check „fund“ bestanden. Abnahme: eigene Punkte erfüllt; offen wie Lauf 5–8 (Entscheidungsliste heute, 21:30 als Stoppzeit – für den Zusammenführ-Lauf).

## 3a. Lauf 7–8 – gemessen (28.11., 19:10–19:15 und 23:08–29.11., 00:05, Opus 5.5)
- Lauf 7 endete nach Kern Fassung 1 und Prüfung 7/7 ohne Sperre frei (Herzschlag 19:10); Lauf 8 übernahm um 23:08.
- **A6b Fassung 2** nach dem zweiten Prüfer: „höchstens ein Labor“ war falsch gelesen (`IMMO.labor.max` = höchste Schicht, LA17) → ein Labor je eigener Wohnung; Takt wie das alte Spiel 1 Stück je Spielstunde; Verkauf und Rückkauf ohne Schritt behielt das Labor → Verkaufs-Zähler `verkauft_n` in `immobilien.js` (markiert); Abstand und Fahndung aus den Immobilien.
- Langlauf 30 Tage, täglich abgeholt: 360 Stück [Ware 9], Straßenwert Mitte rund 57 600 DM (ein Labor 45 000 DM, bezahlt nach rund 24 Spieltagen bei vollem Verkauf).
- Zwei Gegenproben fremder Listen fanden ihre Stelle doppelt (M22 Ware, GA3 Arbeit) – vor dem Lauf behoben (LA18); Suchskript `test/k3-stellen-einmal.cjs`.
- Danach grün: Ware 11/11, Immobilien 7/7, Mietshaus 7/7, Gesamtwelten Ware 6/6, Immobilien 5/5, Labor 6/6 (7/7); `k3-gesamt` 11/12 (nur G4, alter Befund Spur B; Vergleichsstände immobilien/ware/labor auf dc2bfdd); Ladetest ok; Hauptspieldatei byte-gleich.
- Abnahme: eigene Punkte erfüllt; offen wie Lauf 5–6 (Entscheidungsliste heute, Uhrzeit 21:30 als Stoppzeit, Quellen-Check „ware“ – Bestätigung nur durch Projektinhaber oder Zusammenführ-Lauf).

## 3. Lauf 6 – gemessen (28.11., 17:52–19:09, Opus 5.5)
- **A6a:** 5 Hehler (L007, L008 Hafenkneipen; L036 Spielhalle, L037 Wettbüro, L145 Pfandhaus – alle im Hafen und an der Meile). W4 (3 000 Läufer je Schicht): Ablehnung und Preis im Band ±0,02 / ±2 %. Langlauf 30 Tage (je Tag 12 Stück beim Hehler, 20 Läufer): rund 400 DM Gewinn je Tag. Gesamtwelt am Markt: 14–16 Verkäufe an 40 Läufern, 3 Zeugen, keiner ist Kunde; Streife bis 18 m mit freier Sicht meldet sofort (Stufe 1, Zugriff).
- **Zweiter Prüfer:** 27 Befunde, 25 von 30 eigenen Varianten grün – alle eingearbeitet (Kern Fassung 2, W11, Bauzettel Abschnitt 6, LA16).
- **Geänderte fremde Kerne (markiert):** `npc.js` (Art `ticken`, sehen 20 m), `polizei2.js` (Haken `o.ware_in_tasche` beim Einziehen), `gesamt.js` (Anmeldung). Vergleichsstände npc.js/polizei2.js auf b687a8f nachgeführt (`k3-polizei`, `k3-polizei2`, `k3-gesamt`); `k3-gesamt` mit Ware 11/12 (nur G4, alter Befund Spur B); Polizei I/II 10/10; alle Mutationslisten „Stelle genau einmal“ (174 Einträge auf npc/gesamt/polizei2).
- **Quellen-Check „ware“ nicht bestanden:** die Bestätigung `quellencheck.py ware --abgeglichen` wurde von der Umgebung gesperrt – nicht umgangen; bestätigt der Projektinhaber oder der Zusammenführ-Lauf (gelesen ist alles, Hinweis im Register).
- **Abnahme:** eigene Punkte erfüllt; offen wie Lauf 5 (Entscheidungsliste heute, 21:30 in `ausbau-lauf-b/c.md`, Übergabe ohne Aufträge von heute) und der Quellen-Check „ware“.
- Flacher Klon: vor Polizei-Prüfungen `git fetch --deepen=120 origin claude/ausbau-geld` (F78; 148d447 fehlte).

## 3b. Lauf 5 – gemessen (28.11., 13:33–17:31, Opus 5.5)
- **A3:** 154 Pfandstellen; Langlauf 34 Tage Pfand 4,29 DM/Tag, Musik 5,09 DM/Tag (6 Passanten), Tagelohn 32 DM; jeder Topf außer Spieler/Topf der Bewohner gleich wie ohne Kleinkram. Gesamtwelt: am Markt 0–1 Läufer in 12 m – Musik bringt dort fast nichts.
- **A4:** mit einem Überfall und einem Raub je Werktag: Juwelier (12) Tag 4, Transporter (35) Tag 14, Bank (70) Tag 28. Nach einem Sprung über 8 Tage verwirft der Ereignis-Kanal 651 Ereignisse – Ruf deshalb aus Zählern (LA10).
- **A5:** 21 Wohnungen (90 000 / 180 000 / 468 000 DM), 14 Mietshäuser (12 Jahresmieten, z. B. M1: 7 695 DM Miete im Monat, 1 108 080 DM); Miete über den Haken `vermieter` der Wirtschaft: alle übrigen Töpfe an jedem Tag gleich wie ohne Besitz.
- **Zweite Prüfer:** A3 8 Befunde/17 von 18 Varianten grün; A4 8/16 von 16; A5a 0 Geldfehler/18 von 19; A5b 2 offene Punkte/14 von 16 – alle eingearbeitet (Fälle, Mutationen), Kerne A3, A4 neu gefasst.
- **Vergleichsstände** (`k3-gesamt`, `k3-betriebe` B8, `k3-polizei`, `k3-polizei2`) auf die neuen Stände der geänderten Kerne nachgeführt; `k3-gesamt` G1 war seit A2 rot (Arbeit fehlte im Zusammenbau der Prüfung) – jetzt mit Arbeit, Kleinkram, Aufstieg, Immobilien; **G4 (Autos der Blase erscheinen im Bild) ist ein alter Befund des Verkehrs (Spur B)**, rot schon vor Lauf 5.
- **Schlusslauf** (17:00–17:31): Gegenproben Mietshaus 33/33, Immobilien 49/49, Gesamtwelt Immobilien 5/5; ohne Gegenproben grün: Polizei II 10/10, Betriebe 10/10, Gesamtwelten Aufstieg 4/4, Kleinkram 6/6, Arbeit 5/5; `k3-gesamt` 11/12 (nur G4, alter Befund Spur B). `k3-wirtschaft` 17/17, Gegenproben 52/53: die Gegenprobe „Haus zahlt keine Miete“ fand ihre Stelle nicht mehr, weil A5b die Miete in den Haken `vermieter` gelegt hat (eigener Fehler) – an die neue Stelle gesetzt (markiert), einzeln nachgelaufen: erkannt (rot W11). Alle Mutationslisten danach auf „Stelle genau einmal“ geprüft: keine weitere. Ladetest der Spur zuerst rot an A5b (Mietfach nach „1 Spielmonat vorspulen“ leer, LA14), Knopf berichtigt, Probe neu gebaut, Ladetest ok; Hauptspieldatei unverändert.
- **Abnahme** (`tools/abnahme.py`): eigene Fehler behoben (Pflichtfragen, Lesenachweis, Anforderungen der drei Aufträge von Lauf 5). Offen, nicht Sache der Spur: Entscheidungsliste heute, Uhrzeit 21:30 in `ausbau-lauf-b.md`/`ausbau-lauf-c.md` (Stoppzeit, keine Zeit eines Ereignisses), Übergabe nennt die Aufträge von heute nicht (`uebergabe.md` darf die Spur nicht ändern) – für den Zusammenführ-Lauf.
- Geänderte fremde Kerne (markiert, AUSBAU-A): `npc.js` (Job-Arten), `betriebe.js` (`kassiert_pf`), `polizei2.js` (Haken `unterschlupfe`), `wirtschaft.js` (Haken `vermieter`), `gesamt.js` (Anmeldungen).

## 4. Schnittstellen, die Spur A benutzt
- **Fundament** (`K3`): `Welt({saat, uhr:{start,tempo}})`, `melde_an(name, stufe, system)`, `schritt()`, `laufe(spielsek)`, `laufe_echt(s)`, `pruefsumme()` (System: `zustand()` Zahlenliste, `pruefe()` Zähler „soll 0“). `ereignisse.melde(art, {x,y,reichweite,dauer,von,daten})` wirkt nächste Runde (Grenze 200 je Spielminute), `ereignisse.hoere(fn, arten)`, `zaehler`. `K3.wuerfel`.
- **Geld** (`G3.Geld`, Pfennig): `stand(id)` gibt den Topf (`.s`, `.w`; Werte kopieren, F69), `buche(von, nach, b, grund, {wie})`, `buche_schwarz` (kommt schwarz an), `bezahle(nach, b, {grund, nurSauber})` (Schwarzgeld zuerst), `schoepfe` nur start/entwickler/auswaerts, `vernichte`, `pruefe()`. Topf der Bewohner: `wirtschaft.pool.id` (`hh:lohn`). **Geld nur über diese Buchungen, kein Zwischenstand (LA6).**
- **Wirtschaft I**: `laeden` (Map: art, x, y, auf, kasse, ap, benannte), `offen(L, tag, mi)`.
- **Betriebe**: `S` (stand, pleiten, eigen, handel), `kaufbar(id)`, `kaufen(id)`, `pleite_erzwingen(id)`.
- **Arbeit** (`AR.Arbeit`): `stelle`, `schicht`, `z.schichten` (Zähler beendeter Schichten – so erkennt der Kleinkram eine Schicht im Zeitsprung), `annehmen`, `beginnen`, `beenden`, `zuletzt`.
- **Ware** (`WA`): `Ware({ wirtschaft, geld, betriebe, aufstieg, daten, laeufer(x,y,r), kunde(q), festnahmen, gewahrsam, unterwegs, drin, saat })`: `hehler()`, `hehler_hier()`, `einkaufspreis(s)`, `kaufe(id, sorte, n)`, `ticke(nr, sorte)`, `einlege(sorte, n)` (nur bis zur Grenze, nie Geld), `tasche`, `in_tasche()`, `z`, `zuletzt`; `WA.kunde_aus_npc2(N2, jetzt)` (Kunde wie beim Raub). Ereignis `ticken` (opfer = Kunde).
- **Labor** (`LA`): `Labor({ immobilien, ware, geld, fahndung, gewahrsam, unterwegs })`: `einrichte(wohnung, sorte)`, `abhole(wohnung)`, `labor(id)` (räumt auf, rechnet bis jetzt), `lager(id)`, `naechstes_s(id)`, `labore` (Map), `z`. **Immobilien:** je Wohnung `verkauft_n` (Verkaufs-Zähler).
- **Kleinkram** (`KK`): `stellen(o)`, `neu_flaschen(saat, tag, id)`, `Kleinkram({wirtschaft, geld, betriebe, arbeit, daten, sicht, stellen, leute(x,y,r), fahndung, gewahrsam, unterwegs, saat, gitarre})`: `abgeben(id)`, `kaufe_gitarre(id)`, `spiele()`, `hoere_auf()`, `tagelohn_auskunft(id)`, `anheuern(id)`, `aufgeben()`, `beutel`, `gitarre`, `musik`, `tagelohn`, `zuletzt`.
- **Leute I** (`N3`): `ARTEN` (Klasse „job“: job_schicht, job_kundschaft, job_unbesetzt, job_pfand, job_musik, job_tagelohn – markierte Stelle AUSBAU-A), `z.je`, `z.wahrgenommen`, `zeugen`. **Leute II** (`M2`), **Polizei I/II** (`P.tat`, `P.meldung`, `P.fahndung.stufe`, `Q.festnahme()`, `Q.gewahrsam`), **Läufer** (`FU.Fuss`: `leute`, `lage(m)`).
- Daten der Seite `D`: k3v, k3f, k3g, k3w, k3wt, k3n, k3n2, k3p, k3p2, k3oe, k3sb. Node-Gesamtprüfungen lesen D aus `dist/der-block-karte3-probe-gamedesign.html`.

## 5. Befehle
- Probe der Spur: `AUSBAU_A=1 GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-a.html` (~50 s). Hauptspieldatei: dasselbe ohne `AUSBAU_A`/`GAMEDESIGN` mit `--aus <arb>/haupt.html`, dann `cmp <arb>/haupt.html dist/der-block-karte3.html`.
- Prüfen: `node test/k3-<system>.cjs --ohne-gegenproben`; voller Lauf ohne Schalter (Gegenproben, je Mutation ein Kindprozess, 2 zugleich). **Speicher: 8 GB; ein Arbeit-Kind braucht 1,9 GB, ein Kleinkram-Kind 1,5 GB – höchstens EIN Gegenproben-Lauf und keine Seite zugleich, vorher `free -m` (LA9 d); Läufe über 2 Minuten im Hintergrund, Ergebnis aus der Log-Datei mit „EXIT“ lesen (F23).**
- Ladetest aus einem Arbeitsordner: `cd <arb> && node /home/claude/theblock/test/k3-ausbau-a-welt.cjs`.
- Vergleichs-Commits (F78): `git cat-file -t 3e4d052` usw.; sonst `git fetch --deepen=60 origin claude/ausbau-geld`.
- Start: `python3 tools/start.py <system> <auftrag-id>`; Quellen: `python3 tools/quellencheck.py <system>` (ändert sich ausbau-1127.md, neu lesen, dann `--abgeglichen`); Abnahme: `python3 tools/abnahme.py`. Hochladen: `git -c push.negotiate=true push origin HEAD:claude/ausbau-geld`.

## 6. Regeln (Anhang E der Übergabe Gamedesign und Lehren der Spur)
1. Gegenproben als Mutationen des Kerns in eigener Datei, je Regel und Zahl mindestens eine; Liste nach jeder Änderung laden und zählen (LA2).
2. Zweiter Prüfer früh; seine grünen Fehlervarianten werden Fälle und Mutationen.
3. Sollwerte in eigener Tabelle des Tests; nie eine Grenze verschieben, um grün zu werden (F56, F66).
4. Kommentare auf eigener Zeile; nach jeder Ersetzung `node --check` (F59).
5. Abhängigkeiten über Übergaben; eine Gegenprobe zählt nur, wenn der verfälschte Kern lädt (F68).
6. Vorher-Werte als Zahl kopieren; Ereignisse erst nach einem weiteren Schritt zählen (LA8 b, LA9 b); „Fall leer“ ist rot (F80).
7. Jede Welt eine eigene Kopie der Daten; Zeit vergeht im Test an einem Ort ohne Wirkung (LA9 a); Fälle suchen ihre Stelle aus den Daten (LA9 c).
8. Zeitregeln beidseitig knapp und genau auf der Grenze; Spielstart und anderer Starttag; Langläufe über zwei Kreisläufe (F67, F70).
9. Jede Gegenprobe auf Wirkung prüfen; unveränderter Kern im Mutationsmodus „ROT:“ leer; Kern erst nach dem Ausgangswert (F72, F73).
10. Ladetest zu jedem Kern, der den Spieler bewegt oder bezahlt.
11. Jeder Zustand des Spielers (Fahrgast, drinnen, Gewahrsam, bei der Arbeit, spielt, Tagelöhner) mit allen Kernen prüfen, die ihn lesen (F75); **Zustände anderer Kerne über Zähler lesen, nicht nur über „jetzt“ (Zeitsprung, LA7)**.
12. Jeder Fall einer Berichtigung am alten Kern einzeln rot gemessen (F79).
13. Hilfetexte am Kern nachlesen; Sprungpunkte nach dem Bau in der Spieldatei suchen (F64, F80).
14. Uhrzeiten nur aus `date` (F25). Auftrag zuerst eintragen, dann `start.py` (LA4).
15. Neue Fälle: ganzes Leben jedes Zustands (entsteht, endet, Tageswechsel, Pleite, Kauf, Festnahme, Zeitsprung) und „was wird dadurch doppelt bezahlt?“ (LA3, LA6).

## 7. Sprungpunkte zum Ansehen (Probe-Spieldatei der Spur, „Neu zum Testen“)
A3: „Test: A3 – Pfand: Flaschen aufheben und am Kiosk abgeben“, „Test: A3 – Gitarre beim Trödel kaufen“, „Test: A3 – Straßenmusik am Markt“, „Test: A3 – Tagelohn am Betrieb (morgens)“ · A4: „Test: A4 – Ruf durch einen Ladenüberfall“ · A5: „Test: A5 – Wohnung kaufen (Unterschlupf und Fach)“, „Test: A5 – Mietshaus kaufen, Miete abholen“ · A6: „Test: A6 – Beim Hehler kaufen“, „Test: A6 – Ticken am Markt“ · A6b: „Test: A6b – Labor in der eigenen Wohnung“ · A8: „Test: A8 – Tonnen durchwühlen und beim Trödler verkaufen“, „Test: A8 – Container am Lager“ · dazu A1 (2) und A2 (5).

## 8. Fragen an den Projektinhaber
- **Straßenmusik:** in der echten Welt meist 0–1 Läufer in 12 m – bringt fast nichts. Mehr Läufer, größerer Umkreis oder ein Grundbetrag?
- **Festnahme:** Flaschenbeutel und Gitarre bleiben. Weg damit?
- **Ruf:** sinkt nie (auch nicht bei Festnahme); Schutzgeld bringt je Laden einmal Ruf, auch nach Pleite und neuem Pächter nicht wieder; derselbe Laden ab genau 7 Spieltagen wieder.
- **Immobilien:** Verkaufen und das Fach benutzen geht auch als Gesuchter (nur der Kauf ist gesperrt) – so lassen? Miete monatlich (ein Spielmonat ≈ 24 echte Stunden) – zu selten? Benannte im eigenen Mietshaus zahlen weiter nach auswärts – ins Mietfach? Wer viele Häuser kauft und bald verkauft, bekommt stark gekürzt (Topf der Bewohner leer, gemessen −58 %) – Käufer von auswärts?
- **Ware:** Ablehnung und Preis nach Schicht aus der alten Tabelle umgelegt (arm/einfach/wohlhabend = Schicht 1 / 2 / Mittel 3–4) – so? Ticken aus einem Unterschlupf gesperrt, Polizei und Leute sehen es bis 20 m – so? Keine Gerüchte über Ticken in Leute II – sollen sie? Namen der Sorten (Platzhalter [Ware 1]–[Ware 9]).
- **Labor:** Preis (45 000 DM) und „nur arm/einfach“ galten im alten Spiel für das Labor-**Haus**, hier auf die Einrichtung in der Wohnung umgedeutet – so? Ein Labor je Wohnung (mehrere möglich) – oder höchstens eins? Festnahme lässt das Labor (keine Razzia) – soll die Polizei es finden können? Verkauf der Wohnung: Labor weg ohne Geld – mitverkaufen?
- **Fundsachen:** Tonnen im Altbau an der Haustür, bis die Karte begehbare Höfe hat – so? Sperrmüll-Termin je Viertel (alle 30 Tage, Vorabend bis 9 Uhr) – so? Ankauf zu einem Drittel (Quelle 2012), Tonträger-Werte und Kram-Werte geschätzt. Festnahme lässt die Tasche – so? Sollen Passanten aufs Wühlen reagieren? Was soll die Tonträger-Sammlung bringen (keine geheimen Belohnungen)?
- Zahlen von 1996 nur teilweise belegt (Straßenpreise der Ware gar nicht, Suche ohne Tabelle): Tagelohn 8 DM/h, Pfand 25 Pf, Wohnung 180 000 DM, Mietshaus 12 Jahresmieten.

## 9. Nächstes Paket
**A8b Flohmarkt** (Vorschlag: `bauzettel-fund-ab.md` Abschnitt 7; Idee `ideen.md` 15.11., 01:09: wechselndes Angebot, Feilschen, eigener Stand; Versteigern offen). Ort: `fund-daten.json` `flohmarkt` (Grund 1033,5–1091,5 × 1928,5–1974,0, Altstadt, Kaistraße; „unter der Woche wenige Stände, am Wochenende voll“). Eigener Kern `src/k3/flohmarkt.js` (benutzt die Tasche von `fund.js` für den eigenen Stand), eigener Auftrag, Nachtrag im Bauzettel `bauzettel-fund-ab.md` (Abschnitt 7 ausbauen), Prüfung zuerst (`test/k3-flohmarkt.cjs`), Gegenproben, Gesamtwelt, Probe, Ladetest, zweiter Prüfer. Kein Kreislauf „beim Händler kaufen, beim Trödler oder am eigenen Stand teurer verkaufen“ (Untergrenzen messen). Danach A9 Telefon-Aufträge, A10 Sucht, A11 Speichern; vor A7 prüfen: `git show origin/claude/ausbau-verkehr:docs/plan/auto-lauf-b.json` (B4 in `erledigt`?).
