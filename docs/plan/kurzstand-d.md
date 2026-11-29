# Kurzstand Spur D „Stadtdesign“ (Fassung 3, 29.11.2026, Lauf 3, Stand 20:4x)

Zweig `claude/ausbau-stadt` (abgezweigt von `f9005ac`). Aufträge `2026-11-29-1537-stadtdesign` (Lauf 1–2) und `2026-11-29-1957-antworten-d` (Lauf 3, Antworten b, c, d, f), System `stadtdesign`. Sperre `auto-lauf-d.json`, Wahlen `wahlen-d.md` (WD1–WD31), Lehren `lehren-d.md` (LD1–LD14). Bauzettel: `bauzettel-versorgung-ab.md` (D1, Verbindungsplan), `-banken-ab.md`, `-lebensmittel-ab.md`, `-wachen-ab.md`, `-villen-ab.md`, `-aerzte-ab.md`, `-wohngebiet-ab.md` (D6b), **`-antworten-ab.md` (Lauf 3)**.

## Antwort auf die Frage des Projektinhabers („sinnvoll platziert?“)
Vorher nein; jetzt (gemessen mit `pruef_versorgung.py`, Fußweg auf dem Gehwegnetz, Daten **Fassung 6b**):
| Art | vorher (f9005ac) | jetzt | Soll (Quelle) |
|---|---|---|---|
| Banken | 3 | 33 (halber Weg 802 → 184 m) | ≥ 33 (Ost 2000: 1 je 2 455) |
| Automaten | 4 | 46 | ≥ 38 (1996: 1 je 2 181) |
| Post | 1 | 13 (größter Weg 2 047 → 807 m; neu: Platte West) | ≥ 12, alle ≤ 2 000 m |
| Lebensmittelmärkte | 6 | 23 (halber Weg 216 m) + 16 Eckläden | 8–24; Eckläden 1 je 4 000 im Altbau (WD27) |
| Bekleidung / Schuhe | 11 / 1 | 40 / 12 (Kern an Einkaufsstraßen, 7 bzw. 2 in den Vorstädten) | 1 je 2 130 / 7 100 (HGZ 93, mit Umland, Antwort d) |
| Reisebüros | 4 | 14 (5 Altstadt, 1 für beide Platten) | 1 je 6 100 (Nationalatlas Bd. 10) |
| Apotheken, Drogerien | 11, 2 | 16, 6 | 1 je 5 000, 1 je 13 000 |
| Arztpraxen (Daten) | 0 | 46 | 1 je 1 795 |
| Wachen | 1 | 2 (zweite nur Daten) | 2 |
| Zellen ohne Halteplatz | 33 | 0 (+12 in Plattenhöfen, WD20) | 0 |
| Wohngebietszentrum Platte | lückenhaft | je Viertel Lebensmittel, Bank, Post, Apotheke, Bäcker (Goldene Kruste), Fleischer, Gaststätte, Friseur | WD24 |
| Grundschulen | 0 | 0 | 22 → **Karten-Chat** |
Läden je 1 000 Bewohner: Altstadt 5,8 → 9,8 · Nordvorstadt 3,1 → 4,7 · Ostvorstadt 3,0 → 4,4 · Hafenvorstadt 8,3 · Platte West 2,3 → 3,4 · Platte Ost 2,0 → 3,3 · Bahnhofsviertel 2,0 (LD8). `pruef_versorgung`: **10 → 1 Befund** (Grundschulen). Läden gesamt 327 → 465 offene (480 mit leeren und Betrieben; 138 der Spur D).

## Stand der Pakete
- **D1–D5, D6 Ärzte** fertig (Lauf 1, Einzelheiten in Fassung 2 dieses Kurzstands, git `3e43ce7`).
- **Lauf 3 – Antworten b, c, f, d** fertig und vom zweiten Prüfer geprüft (19 Befunde über Fassung 5, behoben in Fassung 6/6b, offen 7, 8, 9, 14 mit Grund – `bauzettel-antworten-ab.md`):
  - (b) Haupt-, Sammel-, Schnellstraßen: höchstens 4 Läden je 100 m, mindestens 12 (WD25); Wohnstraßen 12. Prüfung L8.
  - (c) Bekleidung/Schuhe im Kern (Altstadt bis 300 m um den Markt) ohne Mindestabstand, aber nur an Fußgängerzone/Haupt-/Sammelstraße, dann Gassen, höchstens 4 je 100 m (WD28, WD29). Prüfung L14, L24.
  - (f) Art `eckladen` (Platzhalter `[Eckladen n]`, Feld `flaeche_m2` 80–200), Eckhaus an Wohnstraße im Altbau, 150 m zu Lebensmitteln, 80 m zu Kiosk/Getränke (WD27, WD31). Prüfung L23. In `daten/wirtschaft.json → arten.eckladen` (Gruppe `supermarkt`).
  - (d) volle Dichte Bekleidung/Schuhe; **Schnittstelle `daten/wirtschaft.json → umland_d`** (Zufluss Bekleidung 1,0, WD26, vom Ergebnis her gewählt).
- **D6b** (Wohngebietszentrum Platte, Reisebüros) mitgebaut; Reisebüros 30 % im Kern (WD30).
- Werkzeuge: `pruef_laeden.py` (L23, L24, Obergrenze je 100 m; Gegenproben 28/28), `pruef_versorgung.py` (Selbsttest 9/9), `mess_kaufkraft_d.cjs` (neu: „in Not“ je Art). Ausgangswert `art/karte3/versorgung-antworten-ausgangswert.txt`, nachher `-nachher.txt`; Planbild `art/karte3/probe-versorgung/lauf3-eck-bekleidung-reise.png` (Fassung 5).
- `pruef_d_gleich.py` 0 Befunde (Formen, Netze, Hauptspieldatei sha1 3af4500c… unverändert); Bestand 342 Läden unverändert. Wohnungen in Vorderhäusern 44 647 → 44 208 (Erdgeschosse wurden Läden).

## Kaufkraft und „in Not“ (Wirtschaft I, 91 Tage, `mess_kaufkraft_d.cjs`)
Über die Kapazität nach auswärts 49,9 (f9005ac) → 37,3 (Fassung 4) → **32,1 Mio. DM**. Läden in Not 18 → 22 → **54 von 465**: Bekleidung 22 von 40, Schuhe 4 von 12 (erwartet, solange der Kern `umland_d` nicht liest – LD11, WD26), **Reisebüros 14 von 14** (Umsatz je Laden und Monat 36 268 → 13 236 DM), Kneipen 6, Kiosk 3, Imbiss 2, Blumen 2, Trödel 1.
**Offen, nächster Lauf:** Bauzettel D6b, Annahme 3 sagt: „ist die Zahl in Not der Reisebüros über der Hälfte, wird wie WD16 die Dichte halbiert“ – heute alle 14. Nicht mehr gebaut (Zeit; ein Datenlauf hätte die Prüfungen der Kerne ungültig gemacht). Vorher messen, wie viele der 4 alten Reisebüros schon am Stand f9005ac in Not waren (dann liegt es am Modell, nicht an der Dichte).

## Schnittstelle für den Zusammenführ-Lauf und Spur A (Antwort d)
`daten/wirtschaft.json → umland_d`: `zufluss_anteil` je Kategorie (heute nur `bekleidung: 1.0`), `ziel: "Markt mit Rathaus"`. Vorschlag zum Einbau in `src/k3/wirtschaft.js` (Spur D ändert keine Kerne): je Monat und Kategorie k fließen `Bewohner × ausgaben_kopf[k] × (1 − abfluss[k]) × zufluss_anteil[k]` DM über `schoepfe('auswaerts')` in die Kassen der Läden mit Kategorie k, verteilt wie die Kaufkraft eines Hauses am Ziel (nächste `laeden_je_art` Läden). Danach „in Not“ der Bekleidung messen; ist sie unter einem Viertel, gilt WD26.
Neue Art `eckladen`: liest jeder Kern über `T.arten`; `bevoelkerung3.py` kennt sie nicht als Einkaufsziel der Benannten (EINKAUF-Liste) – Spur A/C beim Zusammenführen entscheiden, ob Benannte dort einkaufen.

## Prüfungen anderer Kerne, die durch die neuen Daten andere Zahlen messen
Auf Fassung 4 (Lauf 1, 18:0x–18:2x): Geld 17/17, Wirtschaft 17/17 und 53/53 (W8 liest `wohlhabend_viertel` – Spur A übernehmen), Betriebe **9/10** (B4: erster Supermarkt), Lieferwagen **8/10** (L1, L10), NPC I **9/10** (N4), Polizei I **8/10** (P5 Zellen, P10 feste Bewohnerzahl), NPC II, Polizei II, ÖPNV, Mitfahren, Straßenbahn, Taxi 10/10, Gesamt 11/12 (G4 wie vorher). Ursachen und Empfänger: Fassung 2 dieses Kurzstands (git `3e43ce7`).
**Auf Fassung 6b (Lauf 3, 20:40–20:55, `--ohne-gegenproben` wo vorhanden):** Geld 17/17, Wirtschaft 17/17 und 53/53, Polizei II, ÖPNV, Mitfahren, Straßenbahn, Taxi grün, Gesamt 11/12 (G4 wie immer).
| Prüfung | Fassung 4 | Fassung 6b | Ursache |
|---|---|---|---|
| Betriebe | 9/10 (B4) | **8/10** (B4, **B3 neu**) | B3: Langlauf 180 Tage 4,2 % Pleiten je Monat (Grenze 3 %) – mehr Läden in Not (54, oben), v. a. Reisebüros und Bekleidung ohne Umland; B8 war im ersten Lauf rot nur wegen flacher Git-Kopie (Vergleich gegen 3e4d052), nach `git fetch --deepen` grün |
| Lieferwagen | 8/10 (L1, L10) | **6/10** (L1, L10, **L4, L7 neu**) | mehr Läden → andere Lieferungen in den Szenen der Spieltage 4–5 (L4: 2 Wagen im Bild erschienen; L7: 2 Abfahrten außerhalb der Zeit) – nicht weiter untersucht, Spur B |
| NPC I | 9/10 (N4) | 9/10 (N4) | wie Fassung 4 |
| NPC II | 10/10 | **9/10** (**B3 neu**) | Gerücht nach Überfall „nicht weitergetragen“ – Szene hängt an Laden und Benannten; Ursache nicht gemessen, Spur C |
| Polizei I | 8/10 (P5, P10) | 8/10 (P5, P10) | wie Fassung 4 |
Keine Prüfung wurde gelockert (F56).
Zahlen, die sich gegen Fassung 4 verschieben: Läden 406 → 465 offene, Kennungen der Spur-D-Läden (LD14 – alle Daten aus einem Lauf übernehmen), Wohnungen −439 gegen f9005ac, Kleidungsläden für Polizei II 20 → 40, Prüfsummen der Probeläufe.

## Was fehlt, was falsch liegt – offen
**Karten-Chat:** 1. Grundschulen (Soll 22), Kitas, Spielplätze; 2. Kirchen außerhalb der Altstadt, Friedhof, Feuerwehr, Schwimmhalle, Bibliothek, Gericht; 3. Bahnhofsviertel teilen, damit dort Läden in Häuser passen (LD8; 7 Stellen nicht gesetzt: Bank, 2 Lebensmittel, Drogerie, 2 Apotheken, dazu 1 Lebensmittelmarkt Altstadt); 4. Tankstellen (nur 2); 5. Villen als Bauform, Wache als eigenes Gebäude.
**Daten (nächster Lauf Spur D):** Reisebüros in Not (oben); Optiker, Buchläden in der Nordvorstadt (keine Quelle von 1996 gefunden); Bäcker und Fleischer nach Dichte (keine Quelle); „arm“ auch in unsanierten Altbauten?; gleiche Läden des Bestands dicht beieinander (Getränke L228/L230 73 m, Apotheken L084/L085 84 m).
**Fragen an den Projektinhaber:** (a) Namen der Platzhalter (`[Bank n]`, `[Postamt n]`, `[Supermarkt n]`, `[Bekleidung n]`, `[Schuhe n]`, `[Apotheke n]`, `[Drogerie n]`, `[Reisebüro n]`, `[Fleischer n]`, `[Gaststätte n]`, `[Eckladen n]`) – offen; (g) Obergrenze 12 auch für kurze Nebenstraßen je 100 m begrenzen? (Prüfer Befund 8: eine 25-m-Gasse darf 12 haben); (h) Reisebüros halbieren, wenn sie im Modell nicht tragen, oder Kosten/Umsatz der Reisebüros im Kern prüfen lassen?
**Für den Bericht / nächsten Ausbau (Antwort e):** zweite Wache auch in den Kernen Polizei I/II (lesen nur `wachen[0]`) – beim Zusammenführen, nicht durch Spur D.

## Sprungpunkte (Probe `dist/der-block-karte3-probe-d.html`, H → „Neu zum Testen“)
Lauf 1: Bank Schweinspart (Nordvorstadt) · Bank [Platzhalter] (Genossenschaftsbank) · Großbank am Markt · Postamt · Bank in der Platte · Supermarkt (Nordvorstadt) · Bekleidung im Kern · Drogerie · Apotheke · zweite Wache (nur Daten) · Telefonzelle mit Halteplatz · wohlhabendes Haus am Teich. **Lauf 3:** Test: Stadt – Eckladen [Platzhalter] (Nordvorstadt) · Einkaufsstraße im Kern (Bekleidung nebeneinander) · Reisebüro [Platzhalter] (Nordvorstadt) · Gaststätte Platte Ost [Platzhalter].

## Abnahme (29.11., 20:5x)
`python3 tools/abnahme.py`: alles grün bis auf **„Übergabe vollständig“** – `uebergabe.md` erwähnt die Aufträge 2026-11-29-1529 und 2026-11-29-1957-antworten-d nicht; Ausbau-Läufe dürfen `uebergabe*.md` nicht ändern (`ausbau-1127.md` 3.4) – nachtragen im Zusammenführ-Lauf. Auftrag 2026-11-29-1957-antworten-d: 6 erfüllt, 1 offen (Reisebüros in Not).

## Befehle
- Ganze Kette (Lauf 3: 7 min): `python3 tools/karte3/stadt.py --aus <arb>/stadt-d.html`, dann `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`, `node tools/karte3/oepnv_daten.cjs`, `node tools/karte3/tram_daten.cjs`, `aerzte_d.py` – Rückgabewert je Schritt (LD4).
- Messen: `pruef_laeden.py art/karte3/stadt-haeuser/laeden.json [--gegenprobe]`, `pruef_versorgung.py [--selbsttest]`, `pruef_d_gleich.py`, `node tools/karte3/mess_kaufkraft_d.cjs 91`.
- Probe: `GAMEDESIGN=1 AUSBAU_D=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-d.html`; Ladetest aus einem Arbeitsordner `node /home/claude/theblock/test/karte3-lade.cjs <datei>`.
- Wer `laeden.py` neu laufen lässt, braucht `art/karte3/versorgung-nachfrage.json` (eingefroren, WD4).

## Selbststart Lauf 3
fire_trigger um 20:58 von der Arbeitsumgebung abgelehnt (wie in Lauf 1) – nicht umgangen. Die geplante Aufgabe hat inzwischen die neue Anweisung „bis fertig“ (kein Stopp 21:30); der stündliche Start um :37 macht weiter: zuerst Reisebüros in Not (Anforderung 7), dann zweiter Prüfer über die ganze Stadt, dann Schlussstand und Sperre „fertig“.
