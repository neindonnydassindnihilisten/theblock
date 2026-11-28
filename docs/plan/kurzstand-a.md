# Kurzstand Spur A „Geld und Aufstieg“ (Fassung 3, 28.11.2026, 16:05, Lauf 5)

Zweig `claude/ausbau-geld` (nie main, claude/karte3, claude/gamedesign, andere Spuren). Anweisung: `docs/plan/ausbau-lauf-a.md`, Plan: `docs/plan/ausbau-1127.md` (seit Abschnitt 5, Nachtrag 28.11.: **Opus 5.5, nur Spuren A und B, Ende 29.11.2026, 21:30**, Zusammenführen 29.11., 22:00, ohne Pausen – jeder Lauf startet am Ende den nächsten: `fire_trigger` „trig_01KLV2XdVRVynqWmVt8xiWvQ“, erst nach Sperre frei und Hochladen). Sperre: `docs/plan/auto-lauf-a.json`. Wahlen: `docs/plan/wahlen-a.md` (neu: „entschieden nach Vorschlag, 27.–29.11., kippbar“). Lehren: `docs/plan/lehren-a.md` (LA1–LA9). Commits enden mit „Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>“.

## 1. Stand der Pakete
| Paket | Stand |
|---|---|
| A1 Offene Punkte 5.1 | fertig (Lauf 1–3) |
| A2 Anstellung bei Läden und Betrieben (`src/k3/arbeit.js`) | **fertig**: Gegenproben Fassung 2 130 von 130 (118 im vollen Lauf, 12 nach Speicher-Abbruch einzeln, `art/karte3/arbeit-gegenproben-nachlauf.txt`) |
| A3 Kleinkram: Pfand, Straßenmusik, Tagelohn (`src/k3/kleinkram.js`) | Fassung 2 nach dem zweiten Prüfer; Prüfung 10/10, Gesamtwelt 6/6 (8/8), Ladetest ok; voller Gegenproben-Lauf (134) läuft |
| A4 Aufstieg: Ruf als Leiter (`src/k3/aufstieg.js`) | **fertig**: Fassung 2 nach dem zweiten Prüfer, Prüfung 9/9, Gegenproben 60/60, Gesamtwelt 4/4 (3/3), Ladetest ok |
| A5a Immobilien: Wohnung (`src/k3/immobilien.js`) | Kern, Prüfung 6/6, Gesamtwelt 4/4, Probe; Gegenproben (31), Ladetest, zweiter Prüfer offen |
| A5b Mietshaus mit Miete | offen (Plan: Bauzettel A5 Abschnitt 6) |
| A6 Ware und Ticken | offen |
| A7 Jobs am Steuer | erst nach B1–B4 der Spur B (`git show origin/claude/ausbau-verkehr:docs/plan/auto-lauf-b.json`, Feld erledigt; dann `git merge origin/claude/ausbau-verkehr`) |
| A8 Fundsachen und Flohmarkt · A9 Telefon-Aufträge · A10 Sucht · A11 Speichern | offen (vorziehen, solange A7 wartet) |

## 2. Was es gibt
15 Kerne in `src/k3/` (neu in Spur A: `arbeit.js`, `kleinkram.js`), jeder mit `test/k3-<system>.cjs` und Mutationen `test/k3-<system>-mutationen.cjs`. Zusammenbau: `src/k3/gesamt.js` (`baue(M, D, o)`; Arbeit mit `M.AR`, Kleinkram mit `M.KK`, je an der Stelle „AUSBAU-A“). Gesamtprüfungen der Spur: `test/k3-arbeit-gesamt.cjs`, `test/k3-kleinkram-gesamt.cjs`. Probe der Spur: `tools/karte3/ausbau_a_probe.js` (Gruppen „Ausbau A1/A2/A3 (Probe)“), eingebaut in `tools/karte3/welt3.py` (Block AUSBAU-A, nur mit `AUSBAU_A=1`). Ladetest: `test/k3-ausbau-a-welt.cjs`.

## 3. Lauf 5 – gemessen
- **A3 Prüfung** `test/k3-kleinkram.cjs`: 10 von 10 (K1–K9 und K10 „Befunde des zweiten Prüfers“). K10 B1–B5 am Kern Fassung 1 je einzeln rot (`art/karte3/kleinkram-ausgangswert-lauf5.txt`).
- **A3 Gesamtwelt** `test/k3-kleinkram-gesamt.cjs`: 6 von 6, Gegenproben der Verknüpfung 8 von 8 (Fassung 1; Lauf mit Fassung 2: siehe Commit-Log).
- **Zweiter Prüfer A3** (Lauf 5): 8 Befunde im Kern (3 zahlten Geld doppelt: Schicht im Zeitsprung neben Tagelohn bzw. Musik, Tagelohn und Musik zugleich; Tagelohn im gekauften Betrieb; Lied vom Vortag gegen den neuen Tag), 17 von 18 Fehlervarianten grün → alle als Fälle in die Prüfung, als Mutationen in die Liste (134).
- **Messwerte A3:** 154 Stellen; Langlauf 34 Tage: Pfand 4,29 DM/Tag, Musik 5,09 DM/Tag (6 Passanten), Tagelohn 32 DM; alle 8 663 Töpfe außer Bargeld und Topf der Bewohner gleich wie ohne Kleinkram. **Gesamtwelt: am Markt 0–1 Läufer in 12 m (36 in der Blase) – Musik bringt dort fast nichts.**
- **Vergleichsstände** nachgeführt: `npc.js` e3596b7 (k3-polizei, k3-polizei2, k3-gesamt), `arbeit.js` dcaab24 und `kleinkram.js` e3596b7 (k3-gesamt).
- **k3-gesamt G1** war schon seit A2 rot (die Prüfung baut ohne Arbeit, liest aber `ausbau_a_probe.js` mit `melde_an('arbeit')`); **G4** (Autos der Blase erscheinen im Bild) ist ein Befund des Verkehrs (Spur B). Stand und Vergleich am Stand vor Lauf 5: Commit-Log von Lauf 5.

## 4. Schnittstellen, die Spur A benutzt
- **Fundament** (`K3`): `Welt({saat, uhr:{start,tempo}})`, `melde_an(name, stufe, system)`, `schritt()`, `laufe(spielsek)`, `laufe_echt(s)`, `pruefsumme()` (System: `zustand()` Zahlenliste, `pruefe()` Zähler „soll 0“). `ereignisse.melde(art, {x,y,reichweite,dauer,von,daten})` wirkt nächste Runde (Grenze 200 je Spielminute), `ereignisse.hoere(fn, arten)`, `zaehler`. `K3.wuerfel`.
- **Geld** (`G3.Geld`, Pfennig): `stand(id)` gibt den Topf (`.s`, `.w`; Werte kopieren, F69), `buche(von, nach, b, grund, {wie})`, `buche_schwarz` (kommt schwarz an), `bezahle(nach, b, {grund, nurSauber})` (Schwarzgeld zuerst), `schoepfe` nur start/entwickler/auswaerts, `vernichte`, `pruefe()`. Topf der Bewohner: `wirtschaft.pool.id` (`hh:lohn`). **Geld nur über diese Buchungen, kein Zwischenstand (LA6).**
- **Wirtschaft I**: `laeden` (Map: art, x, y, auf, kasse, ap, benannte), `offen(L, tag, mi)`.
- **Betriebe**: `S` (stand, pleiten, eigen, handel), `kaufbar(id)`, `kaufen(id)`, `pleite_erzwingen(id)`.
- **Arbeit** (`AR.Arbeit`): `stelle`, `schicht`, `z.schichten` (Zähler beendeter Schichten – so erkennt der Kleinkram eine Schicht im Zeitsprung), `annehmen`, `beginnen`, `beenden`, `zuletzt`.
- **Kleinkram** (`KK`): `stellen(o)`, `neu_flaschen(saat, tag, id)`, `Kleinkram({wirtschaft, geld, betriebe, arbeit, daten, sicht, stellen, leute(x,y,r), fahndung, gewahrsam, unterwegs, saat, gitarre})`: `abgeben(id)`, `kaufe_gitarre(id)`, `spiele()`, `hoere_auf()`, `tagelohn_auskunft(id)`, `anheuern(id)`, `aufgeben()`, `beutel`, `gitarre`, `musik`, `tagelohn`, `zuletzt`.
- **Leute I** (`N3`): `ARTEN` (Klasse „job“: job_schicht, job_kundschaft, job_unbesetzt, job_pfand, job_musik, job_tagelohn – markierte Stelle AUSBAU-A), `z.je`, `z.wahrgenommen`, `zeugen`. **Leute II** (`M2`), **Polizei I/II** (`P.tat`, `P.meldung`, `P.fahndung.stufe`, `Q.festnahme()`, `Q.gewahrsam`), **Läufer** (`FU.Fuss`: `leute`, `lage(m)`).
- Daten der Seite `D`: k3v, k3f, k3g, k3w, k3wt, k3n, k3n2, k3p, k3p2, k3oe, k3sb. Node-Gesamtprüfungen lesen D aus `dist/der-block-karte3-probe-gamedesign.html`.

## 5. Befehle
- Probe der Spur: `AUSBAU_A=1 GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-a.html` (~50 s). Hauptspieldatei: dasselbe ohne `AUSBAU_A`/`GAMEDESIGN` mit `--aus <arb>/haupt.html`, dann `cmp <arb>/haupt.html dist/der-block-karte3.html`.
- Prüfen: `node test/k3-<system>.cjs --ohne-gegenproben`; voller Lauf ohne Schalter (Gegenproben, je Mutation ein Kindprozess, 2 zugleich). **Speicher: 8 GB; ein Arbeit-Kind braucht 1,9 GB – höchstens EIN Gegenproben-Lauf und keine Seite zugleich, vorher `free -m` (LA9 d); Läufe über 2 Minuten im Hintergrund, Ergebnis aus der Log-Datei mit „EXIT“ lesen (F23).**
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
„Test: A3 – Pfand: Flaschen aufheben und am Kiosk abgeben“, „Test: A3 – Gitarre beim Trödel kaufen“, „Test: A3 – Straßenmusik am Markt“, „Test: A3 – Tagelohn am Betrieb (morgens)“; dazu A1 (2) und A2 (5).

## 8. Fragen an den Projektinhaber
- **Straßenmusik in der echten Welt:** am Markt stehen meist 0–1 Läufer in 12 m – Musik bringt dort fast nichts. Mehr Läufer (Sache der Leute/Spur B), Zuhörer im größeren Umkreis oder ein Grundbetrag? (nicht verstellt)
- **Festnahme:** Flaschenbeutel und Gitarre bleiben (der Bauzettel regelt es nicht). Sollen sie bei der Festnahme weg sein?
- Tagelohn 32 DM für 4 h (8 DM/h, unter dem Nettolohn der Anstellung 9,60 DM) und Pfand 25 Pf: für 1996 nur teilweise belegt (Bauzettel „## Quellen“).

## 9. Nächstes Paket
A3 abschließen (Gegenproben 134 ganz, Gesamtwelt mit Fassung 2, Ladetest), dann A4 Aufstieg (Ruf als Leiter): eigener Auftrag, `start.py`, Verbindungsplan, Bauzettel `bauzettel-aufstieg-ab.md`, Prüfung zuerst.
