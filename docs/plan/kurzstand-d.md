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
Ausgangswert am Stand f9005ac (Vergleichsordner, 29.11., 15:5x–16:4x, `--ohne-gegenproben`, Wirtschaft und Geld mit): alle grün, Gesamt 11/12 mit dem bekannten Befund G4 Verkehr. Auf den Daten der Spur D (Commit mit „Daten Fassung 4“, 29.11., 18:0x–18:2x):
| Prüfung | f9005ac | Spur D | Ursache (gemessen) | An wen |
|---|---|---|---|---|
| Geld `k3-geld` | 17/17 | 17/17 | – (45 Automaten, G11 grün) | – |
| Wirtschaft `k3-wirtschaft` | 17/17, 53/53 | 17/17, 53/53 | W8 liest die Viertel der Wohlhabenden aus `daten/wirtschaft.json` → `wohlhabend_viertel` (von Spur D angepasst) | Spur A: Zeile `wohlhabend_viertel` beim Zusammenführen übernehmen |
| Betriebe `k3-betriebe` | 10/10 | **9/10** | B4 nimmt den ersten Supermarkt (`wahl(...)[0]`) und erwartet mittags die Obergrenze 5 000 DM am Tresen; jetzt ist es ein neuer, kleinerer Platzhalter-Markt mit 4 995,94 DM | Spur A: Prüfung auf den Laden festlegen oder Obergrenze je Größe – Prüfung nicht gelockert |
| Lieferwagen `k3-lieferwagen` | 10/10 | **8/10** | L1 (Spieler kommt beim Entladen, ein Wagen steht schon da: L276, L048, L260) und L10 (7 Zusammenstöße mit fahrenden Wagen): die Szenen werden aus den Lieferungen der Spieltage 4–5 gewählt; mit mehr Läden andere (alte) Läden und neue Lkw-Läden – Schwäche des Kerns an Stellen, die vorher nie geprüft wurden (wie F71/F77) | Spur B (Verkehr) und Spur A |
| NPC I `k3-npc` | 10/10 | **9/10** | N4: im Langlauf flieht ein Läufer durch eine Tür ohne offenen Laden oder näher als 10 m am Tatort; mit `npc-daten.json` von f9005ac grün → hängt an den Türen der neuen Läden | Spur C (Leben, Reaktionen) |
| NPC II `k3-npc2` | 10/10 | 10/10 | – | – |
| Polizei I `k3-polizei` | 10/10 | **8/10** | P5: Fall „Überfall mit 3 Zeugen“ am Laden `LAEDEN[10]` – mit den Zellen von f9005ac grün, also hängt er an der Lage der Zellen (D4); P10: zählt fest 162 Zellen für 82 592 Bewohner, die Stadt hat jetzt 82 203 Bewohner (Wohnungen wurden Läden) → 161 | Spur C (Polizei); P10 Bewohnerzahl aus den Daten lesen |
| Polizei II, ÖPNV, Mitfahren, Straßenbahn, Taxi | je 10/10 | je 10/10 | – | – |
| Gesamt `k3-gesamt` | 11/12 | 11/12 | G4 wie vorher (Befund Verkehr) | – |
Andere Zahlen, die sich verschieben: Bewohner 82 592 → 82 203 (−255 Wohnungen in Vorderhäusern, weil Erdgeschosse Läden wurden), Benannte 2 478 → 2 466, Läden in der Wirtschaft 327 → 406, Prüfsummen der Probeläufe (Geld, Wirtschaft, NPC, Polizei), Kleidungsläden für Polizei II 11 → 20.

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

## Abnahme (29.11., 18:2x) und nächster Lauf
- `python3 tools/abnahme.py`: alles grün bis auf **„Übergabe vollständig“** – sie verlangt, dass `uebergabe.md` den Auftrag 2026-11-29-1529 (15:29, Wortlaut des Projektinhabers) erwähnt; die Ausbau-Läufe dürfen `uebergabe*.md` nicht ändern (`ausbau-1127.md` Abschnitt 3.4). Nicht umgangen – nachtragen im Zusammenführ-Lauf oder durch den Projektinhaber.
- Quellen-Check `stadtdesign` bestanden (abgeglichen 29.11.; gelesen wie im Hinweis in `quellen.json`).
- **Nächster Lauf (D6 weiter):** Platte als Dienstleistungszentrum (Bäckerei, Gaststätte, Fleischer in Platte Ost; Post in Platte West), Nordvorstadt Optiker/Buchladen/Reisebüro, gleiche Läden des Bestands zu dicht, „arm“ auch in unsanierten Altbauten?; danach zweiter Prüfer über Fassung 4 (Rundgang erneut). Vorher Kurzstand, `lehren-d.md`, Fehlerliste lesen; Prüfungen der Kerne nach jedem Datenlauf (Liste oben).
- Selbststart (fire_trigger der geplanten Aufgabe) um 18:3x von der Arbeitsumgebung abgelehnt – nicht umgangen; der stündliche Start um :37 und der Chat des Projektinhabers starten den nächsten Lauf.
