# Kurzstand Spur D „Stadtdesign“ (Fassung 2, 29.11.2026, Lauf 1, Stand 18:1x)

Zweig `claude/ausbau-stadt` (abgezweigt von `f9005ac`). Auftrag `2026-11-29-1537-stadtdesign`, System `stadtdesign`. Sperre `auto-lauf-d.json`, Wahlen `wahlen-d.md` (WD1–WD23), Lehren `lehren-d.md` (LD1–LD11). Bauzettel: `bauzettel-versorgung-ab.md` (D1, Verbindungsplan), `-banken-ab.md` (D2), `-lebensmittel-ab.md` (D3), `-wachen-ab.md` (D4), `-villen-ab.md` (D5), `-aerzte-ab.md` (D6).

## Antwort auf die Frage des Projektinhabers („sinnvoll platziert?“)
Vorher nein: 3 Banken und 1 Post für 82 592 Bewohner (Nordvorstadt ohne), 6 Lebensmittelmärkte (Nordvorstadt ohne), eine Wache, 33 Zellen ohne Halteplatz, Wohlhabende zufällig, keine Ärzte, keine Schulen. Jetzt (gemessen mit `pruef_versorgung.py`, Fußweg auf dem Gehwegnetz):
| Art | vorher | jetzt | halber Weg vorher → jetzt | Soll (Quelle) |
|---|---|---|---|---|
| Banken | 3 | 33 (11 im Kern am Markt) | 802 → 180 m | ≥ 33 (Ost 2000: 1 je 2 455) |
| Automaten | 4 | 45 | 777 → 164 m | ≥ 38 (1996: 1 je 2 181) |
| Post | 1 | 12 | 948 → 271 m (größter 2 047 → 807) | ≥ 12, alle ≤ 2 000 m |
| Lebensmittelmärkte | 6 | 21 | 519 → 223 m (Nordvorstadt 715 → ~150) | 8–24 |
| Apotheken | 11 | 16 | 371 → 290 m | 16–21 |
| Arztpraxen (Daten) | 0 | 46 | – → 150 m | 46 |
| Wachen | 1 | 2 (zweite nur Daten) | 940 → 756 m | 2 |
| Zellen ohne Halteplatz | 33 | 0 (+12 in Plattenhöfen, gewollt) | | 0 |
| Grundschulen | 0 | 0 | | 22 → **Karten-Chat** |
Kaufkraft über die Kapazität nach auswärts (Wirtschaft I, 91 Tage): 49,9 → 37,3 Mio. DM; Läden in Not 18 → 22 (von 327 → 406). Läden je 1 000: Nordvorstadt 3,1 → 4,1, Ostvorstadt 3,0 → 3,9, Altstadt 5,8 → 7,8, Platte 2,0–2,3 → 2,6–2,8, Bahnhofsviertel 2,0 (unverändert, LD8).

## Stand der Pakete
- **D1** fertig: `tools/karte3/pruef_versorgung.py` (Selbsttest 5/5), `pruef_d_gleich.py` (Formen, Netze, Hauptspieldatei gegen f9005ac; Selbsttest 5/5), `mess_kaufkraft_d.cjs`, `plan_versorgung_d.py` (Planbilder `art/karte3/probe-versorgung/`). Ausgangswerte `art/karte3/versorgung-ausgangswert.*`, `kaufkraft-ausgangswert.json`.
- **D2** fertig, Fassung 2 nach dem zweiten Prüfer (19 Befunde, alle behandelt): `laeden.py` AUSBAU-D `versorgung_d`.
- **D3** fertig, Fassung 3/4 nach dem zweiten Prüfer (18 Befunde): Lebensmittelmärkte nur an Hauptstraßen, Bekleidung/Schuhe im Kern mit halber Dichte (Messung „in Not“, WD16), Getränke gestrichen.
- **D4** fertig (`polizei_daten.py`): Zellen mit Halteplatz, in der Platte auch Höfe; zweite Wache nach Fußweg.
- **D5** fertig (`wirtschaft_daten.py`, `daten/wirtschaft.json` → `wohlhabend_viertel`): Siedlung der 30er 25 %, Altstadt verstreut 25 %, Teich 50 %. Rundgang des zweiten Prüfers über die ganze Stadt: Befunde unten.
- **D6** Arztpraxen als Daten (`aerzte_d.py` → `aerzte-d.json`).
- Probe-Spieldatei `dist/der-block-karte3-probe-d.html` mit 12 Sprungpunkten „Test: Stadt – …“ (Gruppe „Neu zum Testen“), Ladetest siehe unten. Hauptspieldatei byte-gleich (sha1 3af4500c…).

## Prüfungen anderer Kerne, die durch die neuen Daten andere Zahlen messen
Ausgangswert am Stand f9005ac: alle grün (Gesamt 11/12 mit dem bekannten Befund G4 Verkehr). Auf den Daten der Spur D (Stand 18:1x): siehe Abschnitt „Kerne“ unten (wird am Ende des Laufs eingetragen).

## Was fehlt, was falsch liegt – offen (aus D1 und dem Rundgang)
**Karten-Chat (braucht Grundstücke, Formen oder Teilung):**
1. Grundschulen (Soll 22, lage.json nennt „Schule“ in Nordvorstadt und Platte West ohne Fläche), Kitas und Spielplätze in den Plattenhöfen.
2. Kirchen nur in der Altstadt (2); Nordvorstadt (31 000) ohne Kirche; Friedhof, Feuerwehr, Schwimmhalle, Bibliothek, Gericht fehlen.
3. Bahnhofsviertel: Teilung so, dass Läden in Häuser kommen, ohne die Häuser neu zu bauen (LD8); 8 Stellen der Spur D dort nicht gesetzt (Bank, 2 Lebensmittel, 2 Apotheken, Drogerie …).
4. Tankstellen nur 2 (Kaufkraft 1,56 Mio. DM verpasst) – eigene Grundstücke an Ausfallstraßen.
5. Villen als Bauform (freistehend, Garten) am Teich; Wachen als eigenes Gebäude mit Hof und Einsatzwagen.
**Daten (spätere Läufe der Spur D):** Platte Ost ohne Bäckerei, Gaststätte, Fleischer (Dienstleistungszentrum); Platte West ohne Postamt; Nordvorstadt ohne Optiker, Buchladen, Reisebüro; „arm“ nur in der Platte (unsanierte Altbauten der Hafenvorstadt?); gleiche Läden des Bestands dicht beieinander (Getränke L228/L230 73 m, Apotheken L084/L085 84 m).
**Fragen an den Projektinhaber:** (a) Namen der Platzhalter `[Bank n]`, `[Postamt n]`, `[Supermarkt n]`, `[Bekleidung n]`, `[Schuhe n]`, `[Apotheke n]`, `[Drogerie n]`; (b) Obergrenze 12 Läden je Straße (L8) auch für Hauptstraßen? (sperrt viele Plätze); (c) Mindestabstand 50 m gleicher Art (L14) auch für Bekleidung in der Innenstadt?; (d) Umland-Kaufkraft in Wirtschaft I (dann volle Bekleidungsdichte, WD16); (e) zweite Wache auch in den Kernen Polizei I/II (lesen nur `wachen[0]`); (f) Kleine Lebensmittelläden an Wohnstraßen-Ecken (Konsum/HO, 80–200 m²) als eigene Art?
**Sprungpunkte (Probe, H → „Neu zum Testen“):** Test: Stadt – Bank Schweinspart (neue Stelle, Nordvorstadt) · Bank [Platzhalter] (Genossenschaftsbank) · Großbank am Markt [Platzhalter] · Postamt [Platzhalter] · Bank in der Platte · Supermarkt [Platzhalter] (Nordvorstadt) · Bekleidung im Kern [Platzhalter] · Drogerie [Platzhalter] · Apotheke [Platzhalter] · zweite Wache (Polizeistation, nur Daten) · Telefonzelle mit Halteplatz · wohlhabendes Haus am Teich.

## Befehle
- Ganze Kette (rund 13 min): `python3 tools/karte3/stadt.py --aus <arbeitsordner>/stadt-d.html`, dann `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`, `node tools/karte3/oepnv_daten.cjs`, `node tools/karte3/tram_daten.cjs`, `aerzte_d.py` – Rückgabewert jedes Schritts lesen (LD4).
- Messen: `python3 tools/karte3/pruef_versorgung.py [--selbsttest]`, `python3 tools/karte3/pruef_d_gleich.py [--selbsttest]`, `node tools/karte3/mess_kaufkraft_d.cjs 91`.
- Probe: `GAMEDESIGN=1 AUSBAU_D=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-d.html`; Ladetest aus einem Arbeitsordner `node /home/claude/theblock/test/karte3-lade.cjs <datei>`.
- Für den Zusammenführ-Lauf: die Daten in `art/karte3/` dieses Zweigs sind fertig gebaut; wer `laeden.py` neu laufen lässt, braucht `art/karte3/versorgung-nachfrage.json` (eingefroren, WD4).
