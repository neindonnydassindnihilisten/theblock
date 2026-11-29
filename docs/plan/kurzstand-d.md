# Kurzstand Spur D „Stadtdesign“ (Fassung 1, 29.11.2026, Lauf 1)

Zweig `claude/ausbau-stadt` (abgezweigt von `f9005ac`, gemeinsamer Stand der Spuren A, B, C). Auftrag `2026-11-29-1537-stadtdesign`, System `stadtdesign` (quellen.json). Sperre `docs/plan/auto-lauf-d.json`, Wahlen `wahlen-d.md`, Lehren `lehren-d.md`. Okay-Wortlaut: `auftraege.json`.

## Stand
- **D1 Bestandsaufnahme:** fertig. `tools/karte3/pruef_versorgung.py` (Fußweg auf dem Gehwegnetz je Bewohner, Sollwerte mit Quelle, Selbsttest 5/5), Ausgangswert `art/karte3/versorgung-ausgangswert.txt` (13 Befunde). Bauzettel `bauzettel-versorgung-ab.md` (Verbindungsplan der Spur).
- **D2 Banken, Automaten, Post:** Regel gebaut (`laeden.py` AUSBAU-D `versorgung_d`, `geld_orte.py`), Kette läuft – siehe unten.
- D3 Lebensmittel und Läden nach Kaufkraft: Bauzettel `bauzettel-lebensmittel-ab.md`, Tabelle steht in `laeden.py` (PAKETE_D noch ohne D3).
- D4 Wachen und Telefonzellen: Code vorbereitet (Arbeitskopie), noch nicht eingebaut.
- D5 Villen und Stadtbild, D6 weitere Punkte: offen.

## Was fehlt, was falsch liegt (Liste aus D1 = „Alles andere was noch dazu gehört“, nach Wichtigkeit)
| Nr | Befund (Ausgangswert) | Soll (Quelle) | Paket |
|---|---|---|---|
| 1 | Banken 3, halber Fußweg 802 m, 37 % über 1 km; Nordvorstadt, Ostvorstadt, Meile, Platte ohne Bank | ≥ 34 (Ost 2000), Ziel 44 | D2 |
| 2 | Automaten 4 | ≥ 38 | D2 |
| 3 | Post 1 (Bahnhofsviertel), größter Weg 2 047 m | 12–17, alle ≤ 2 000 m | D2 |
| 4 | Lebensmittelmärkte 6, keiner in Nordvorstadt, Bahnhofsviertel, Meile; Kaufkraft 49,9 Mio. DM in 3 Monaten über die Kapazität | 8–24; halber Weg ≤ 500 m | D3 |
| 5 | Kleidung, Drogerie, Schuhe, Getränke weit unter Einwohner je Geschäft (HGZ 1993) | Tabelle D3 | D3 |
| 6 | Apotheken 11, Meile und Bahnhofsviertel ohne | 17–21 | D3 |
| 7 | 33 von 162 Telefonzellen ohne Halteplatz bis 40 m | 0 | D4 |
| 8 | eine Wache für 82 592 Bewohner, Ostvorstadt halber Weg 1 231 m, Platte 1 352–1 397 m | 2 | D4 (nur Daten – Kerne lesen `wachen[0]`) |
| 9 | Wohlhabende zufällig in Altstadt (230 Giebelhäuser) und Nordvorstadt; keine Villen | „am Teich die besseren Häuser“ (viertel-karte3) | D5 |
| 10 | Ärzte 0 (Soll 46 Allgemeinärzte) | 1 je 1 795 | D6 (neue Art „arzt“ als Daten?) |
| 11 | Grundschulen 0 (Soll 22), nur 2 Kirchen (beide Altstadt) | 1 je 3 760 | Karten-Chat (Sonderflächen) |
| 12 | Haltestellen: 90 % ≤ 712 m – in Ordnung (Nordvorstadt 90 % 864 m) | 90 % ≤ 800 m | – |
| 13 | Bahnhofsviertel 2,0 Läden je 1 000 (zwei Läden je Block, L10) | ~5 (Brandenburg 1993) | Karten-Chat (Teilung Bahnhofsviertel) |

## Befehle
- Messen: `python3 tools/karte3/pruef_versorgung.py [--json aus] [--selbsttest]`; `node tools/karte3/mess_kaufkraft_d.cjs 91`; `python3 tools/karte3/pruef_d_gleich.py [--selbsttest]` (Formen, Netze, Hauptspieldatei gegen f9005ac).
- Ganze Kette (rund 12 min): `python3 tools/karte3/stadt.py --aus <arbeitsordner>/stadt-d.html`, dann `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`, `node tools/karte3/oepnv_daten.cjs`, `node tools/karte3/tram_daten.cjs` – Rückgabewert jedes Schritts lesen (LD4).
- Probe-Spieldatei: `GAMEDESIGN=1 AUSBAU_D=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-d.html`.

## Regeln aus Anhang E (übernommen)
Prüfung vor dem Bau mit Ausgangswert; Werte der Prüfung in eigener Tabelle (F66); Gegenproben, die etwas ändern (F72); Vergleichs-Commit im Klon (F78, `git fetch --deepen`); Rückgabewert lesen (F23); Ladetest der Probe; zweiter Prüfer, Befunde sind Fehler.
