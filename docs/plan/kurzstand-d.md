# Kurzstand Spur D „Stadtdesign“ (Fassung 4, 29.11.2026, Lauf 4, Stand 22:43)

Zweig `claude/ausbau-stadt` (abgezweigt von `f9005ac`). Aufträge `2026-11-29-1537-stadtdesign` (Lauf 1–2), `2026-11-29-1957-antworten-d` (Lauf 3, Antworten b, c, d, f), `2026-11-29-2105-rundgang-d` (Lauf 4, zweiter Prüfer über die ganze Stadt), System `stadtdesign`. Sperre `auto-lauf-d.json`, Wahlen `wahlen-d.md` (WD1–WD37), Lehren `lehren-d.md` (LD1–LD17). Bauzettel: `bauzettel-versorgung-ab.md` (Verbindungsplan), `-banken-ab.md`, `-lebensmittel-ab.md`, `-wachen-ab.md`, `-villen-ab.md`, `-aerzte-ab.md`, `-wohngebiet-ab.md`, `-antworten-ab.md`, **`-rundgang-ab.md` (Lauf 4)**. Daten heute: **Fassung 7b** (git `72bd954`).

## Antwort auf die Frage des Projektinhabers („sinnvoll platziert?“)
Vorher nein; jetzt (gemessen mit `pruef_versorgung.py`, Fußweg auf dem Gehwegnetz, Fassung 7b):
| Art | vorher (f9005ac) | jetzt | Soll (Quelle) |
|---|---|---|---|
| Banken | 3 | 34 (halber Weg 802 → 182 m; Altstadt 7, Nordvorstadt 14, Ostvorstadt 6) | ≥ 33 (Ost 2000: 1 je 2 455); Mischung Sparkasse : Genossenschaft : Großbank 56 : 26 : 18 % (Ost 2000: 52 : 32 : 16) |
| Automaten | 4 | 47 | ≥ 38 (1996: 1 je 2 181) |
| Post | 1 | 13 (größter Weg 2 047 → 807 m) | ≥ 12, alle ≤ 2 000 m |
| Lebensmittelmärkte | 6 | 24 (halber Weg 221 m) + 15 Eckläden | 8–24; Eckläden 1 je 4 000 im Altbau (WD27) |
| Bekleidung / Schuhe | 11 / 1 | 40 / 12; im Kern an der Fußgängerzone 14 + 9, an Sammelstraßen 7, keine in Gassen | 1 je 2 130 / 7 100 (HGZ 93, mit Umland, Antwort d) |
| Reisebüros | 4 | 14 (Altstadt 4) | 1 je 6 100 (Nationalatlas Bd. 10) |
| Apotheken, Drogerien | 11, 2 | 18, 7 | 1 je 5 000, 1 je 13 000 |
| Arztpraxen (Daten) | 0 | 46 | 1 je 1 795 |
| Wachen | 1 | 2 (zweite nur Daten) | 2 |
| Zellen ohne Halteplatz | 33 | 0 (+12 in Plattenhöfen, WD20) | 0 |
| Grundschulen | 0 | 0 | 22 → **Karten-Chat** |
Läden je 1 000 Bewohner: Altstadt 5,8 → 9,2 · Nordvorstadt 3,1 → 4,9 · Ostvorstadt 3,0 → 4,5 · Hafenvorstadt 8,5 · Platte West 2,3 → 3,4 · Platte Ost 2,0 → 3,3 · Bahnhofsviertel 2,0 (LD8). Läden 327 → 469 offene (484 mit leeren und Betrieben). `pruef_versorgung`: **13 → 2 Befunde** (Grundschulen; Eckladen Ostvorstadt 3 von 4 – jede freie Ecke an einer Wohnstraße liegt dort unter 150 m von Lebensmitteln, die nächste 148 m; das Viertel ist versorgt, das Soll 1 je 4 000 ist eigene Wahl → Frage i).

## Schlussstand
**Fertig und geprüft**
- D1–D5, D6 Ärzte (Lauf 1), D6b Wohngebietszentrum und Reisebüros (Lauf 2), Antworten b, c, f, d (Lauf 3) – je mit zweitem Prüfer.
- Reisebüros in Not (Lauf 4): gemessen, schon am Stand f9005ac 4 von 4 in Not; nach der Tabelle des Kerns tragen sich höchstens 2 Reisebüros für die Stadt → keine Halbierung (WD32), Ursache im Kern (unten).
- Rundgang über die ganze Stadt (Lauf 4): zweiter Prüfer über Fassung 6b, 13 Befunde → Fassung 7; zweiter Prüfer über Fassung 7, 12 Befunde → Fassung 7b. Behoben: Fußgängerzone zuerst und gemischt (WD33, WD36, WD37), Hauptlage ohne 150-m-Kreis, Kernanteil statt zusätzlich (WD34), `verteile_d` mit Deckel richtig, Anteil des Bahnhofsviertels an die Nachbarn (WD19), Post 300 m (WD8), Bankenmischung an Ost-Zahl geprüft (WD7), 1993 als 1996 (WD35), zwei Bevölkerungszahlen erklärt (WD4). Prüfungen neu: L24 (Stufe im Kern), L25 (Hauptlage), L26 (Mischung) – Ausgangswert Fassung 6b L24 20, L25 10; jetzt L1–L26 0, Gegenproben 31/31.
- Werkzeuge: `pruef_laeden.py`, `pruef_versorgung.py` (Selbsttest 9/9, neu „Stellen ohne Platz“), `pruef_d_gleich.py` 0 Befunde (Formen, Netze, Hauptspieldatei sha1 3af4500c… unverändert, Bestand 342 gleich), `mess_kaufkraft_d.cjs`.
- Probe `dist/der-block-karte3-probe-d.html` mit 17 Sprungpunkten, Ladetest ok (`art/karte3/probe-versorgung/ladetest-d.txt`).
**Angefangen:** nichts.
**Offen (nicht gebaut, „nichts Neues anfangen“, 20:09)**
- Aus D6: Optiker und Buchläden (keine Quelle von 1996), Bäcker und Fleischer nach Dichte (je 13 für die Stadt, 1 je 6 300 – Lücke im Stadtbild, Rundgang 11), „arm“ auch in unsanierten Altbauten, gleiche Läden des Bestands dicht beieinander (Getränke L228/L230 73 m; Apotheken L084/L085 84 m, L083/L126 106 m, L208/L210 135 m – Rundgang 12; Spur D ändert den Bestand nicht).
- Rundgang 7: nur Hausärzte; Zahn- und Fachärzte, Polikliniken im Altbau fehlen. Rundgang 8: Leerstand 15 von 484 (3 %) – keine Quelle. Rundgang 9: nichts am Stadtrand („grüne Wiese“).
- Banken am Markt 59–71 m auseinander, alle Geschäftsbanken am Markt (WD12 erlaubt Dichte im Kern) – bleibt als eigene Wahl.
- Bestand: `frei_kand` nimmt Straßen mit „Meile“ im Namen von der Obergrenze aus – das trifft auch die 23 Nebenstraßen „Hafenvorstadt mit der Meile, Nebenstraße n“ (Code des Bestands, nicht geändert).
**Fragen an den Projektinhaber:** (a) Namen der Platzhalter (`[Bank n]`, `[Postamt n]`, `[Supermarkt n]`, `[Bekleidung n]`, `[Schuhe n]`, `[Apotheke n]`, `[Drogerie n]`, `[Reisebüro n]`, `[Fleischer n]`, `[Gaststätte n]`, `[Eckladen n]`); (g) Obergrenze 12 auch für kurze Nebenstraßen je 100 m?; (h) Reisebüros: Nachfrage im Kern Wirtschaft I prüfen lassen (Vorschlag) oder nur 2 Reisebüros?; (i) Eckläden: Soll 1 je 4 000 als Untergrenze oder nur dort, wo 150 m kein Lebensmittel ist (Ostvorstadt 3/4)?; (j) Zahn-/Fachärzte und Polikliniken in die Daten?; (k) Leerstand höher als 3 %?; (l) Bäcker und Fleischer dichter (Zahl gesucht)?; (m) Mischung der Fußgängerzone (WD37: zwei Drittel, 25 m) und Fußgängerzone ohne Obergrenze (WD36) so recht?
**Aufträge für den Karten-Chat:** 1. Grundschulen (Soll 22), Kitas, Spielplätze; 2. Kirchen außerhalb der Altstadt, Friedhof, Feuerwehr, Schwimmhalle, Bibliothek, Gericht; 3. Bahnhofsviertel teilen, damit dort Läden in Häuser passen (LD8; dort heute keine Lebensmittel, Apotheke, Drogerie – sein Anteil liegt bei den Nachbarn, WD19); 4. Grundstücke ab 400 m² an der Hauptlage der Altstadt für 2 Lebensmittelmärkte (nicht gesetzt); 5. Tankstellen (nur 2); 6. Villen als Bauform, Wache als eigenes Gebäude; 7. Einkaufsort am Stadtrand („grüne Wiese“, Rundgang 9).
**Sprungpunkte** (Probe, H → „Neu zum Testen“): Test: Stadt – Bank Schweinspart (neue Stelle, Nordvorstadt) · Bank [Platzhalter] (Genossenschaftsbank) · Großbank am Markt [Platzhalter] · Postamt [Platzhalter] · Bank in der Platte · Supermarkt [Platzhalter] (Nordvorstadt) · Bekleidung im Kern [Platzhalter] · Drogerie [Platzhalter] · Apotheke [Platzhalter] · Eckladen [Platzhalter] (Nordvorstadt) · Einkaufsstraße im Kern (Bekleidung nebeneinander) · Reisebüro [Platzhalter] (Nordvorstadt) · Gaststätte Platte Ost [Platzhalter] · **Fußgängerzone (Bekleidung, Fassung 7)** · zweite Wache (Polizeistation, nur Daten) · Telefonzelle mit Halteplatz · wohlhabendes Haus am Teich.

## Für den Zusammenführ-Lauf und Spur A
- **Alle Daten mit Ladenkennungen aus einem Lauf übernehmen** (LD14): die ganze Kette unten auf diesem Zweig bauen, nicht einzelne Dateien.
- **Schnittstelle Umland (Antwort d):** `daten/wirtschaft.json → umland_d` (`zufluss_anteil` je Kategorie, heute `bekleidung: 1.0`, `ziel: "Markt mit Rathaus"`). Vorschlag zum Einbau in `src/k3/wirtschaft.js`: je Monat und Kategorie k fließen `Bewohner × ausgaben_kopf[k] × (1 − abfluss[k]) × zufluss_anteil[k]` DM über `schoepfe('auswaerts')` in die Kassen der Läden mit Kategorie k, verteilt wie die Kaufkraft eines Hauses am Ziel (nächste `laeden_je_art` Läden). Danach „in Not“ der Bekleidung messen (heute 19 von 40, Schuhe 5 von 12); unter einem Viertel gilt WD26.
- **Reisebüros (WD32):** Nachfrage im Kern = freizeit 55 DM × 0,06 × 0,7 = 2,31 DM je Kopf und Monat; Spanne 12 %, Fixkosten 9 900 DM → höchstens 2 tragen sich. Schon am alten Stand 4 von 4 in Not. Den Anteil oder die Kosten im Kern prüfen (Umsatz je Reisebüro 1996 nicht gefunden).
- **Neue Art `eckladen`:** liest jeder Kern über `T.arten`; `bevoelkerung3.py` kennt sie nicht als Einkaufsziel der Benannten – Spur A/C entscheiden.
- **Zweite Wache (Antwort e):** Polizei I/II lesen nur `wachen[0]` – beim Zusammenführen.
- `uebergabe.md` erwähnt die Aufträge 1529, 1957-antworten-d und 2105-rundgang-d nicht (Ausbau-Läufe dürfen sie nicht ändern) – nachtragen.
- Vor den Prüfungen der Kerne `git fetch --deepen` (F78), nicht während (LD16).

## Prüfungen anderer Kerne, die durch die neuen Daten andere Zahlen messen
Auf **Fassung 7b** (Lauf 4, 22:31–22:43, `--ohne-gegenproben` wo vorhanden, `art/karte3/probe-versorgung/kerne-d.txt`): Geld 17/17 (Gegenproben 37/37), Wirtschaft 17/17 (Gegenproben 53/53), Polizei II, ÖPNV, Mitfahren, Straßenbahn, Taxi 10/10, NPC II 10/10, Gesamt 11/12 (G4 wie immer, Befund Verkehr).
| Prüfung | Fassung 4 | Fassung 6b | Fassung 7b | Ursache |
|---|---|---|---|---|
| Betriebe | 9/10 (B4) | 8/10 (B4, B3) | 8/10 (B4, B3) | B4: erster Supermarkt mittags hat andere Beute (253 554 statt Obergrenze 500 000 – der Fall nimmt den ersten Supermarkt der Liste); B3: Langlauf 4,0 % Pleiten je Monat (Grenze 3 %) – mehr Läden in Not (52), v. a. Reisebüros und Bekleidung ohne Umland |
| Lieferwagen | 8/10 (L1, L10) | 6/10 | 8/10 (L1, L10) | andere Läden → andere Lieferungen in den Szenen (L1 Spieler beim Entladen, L10 8 Zusammenstöße mit fahrendem Wagen) – Spur B |
| NPC I | 9/10 (N4) | 9/10 | 9/10 (N4) | wie Fassung 4 |
| NPC II | 10/10 | 9/10 (B3) | 10/10 | – |
| Polizei I | 8/10 (P5, P10) | 8/10 | 8/10 (P5, P10) | P5 Szene am ersten Laden, P10 feste Zahl Zellen/Bewohner |
Keine Prüfung wurde gelockert (F56). Zahlen, die sich verschieben: Läden 469 offene, Kennungen der Spur-D-Läden (LD14), Wohnungen −480 gegen f9005ac, Bewohner 81 888, Kleidungsläden für Polizei II 40, Automaten 47, Prüfsummen der Probeläufe.

## Kaufkraft (Wirtschaft I, 91 Tage, `mess_kaufkraft_d.cjs`)
Über die Kapazität nach auswärts 49,9 (f9005ac) → 32,1 (Fassung 6b) → **31,3 Mio. DM**. Läden in Not 18 → 54 → **52 von 469**: Bekleidung 19 von 40, Schuhe 5 von 12 (ohne Umland im Kern), Reisebüros 14 von 14 (Kern, WD32), Kneipen 6, Kiosk 3, Imbiss 2, Blumen 2, Trödel 1.

## Befehle
- Ganze Kette (Lauf 4: 10 min): `python3 tools/karte3/stadt.py --aus <arb>/stadt-d.html`, dann `wirtschaft_daten.py`, `npc_daten.py`, `npc2_daten.py`, `geld_orte.py`, `polizei_daten.py`, `polizei2_daten.py`, `node tools/karte3/oepnv_daten.cjs`, `node tools/karte3/tram_daten.cjs`, `aerzte_d.py` – Rückgabewert je Schritt (LD4). `laeden.py --aus <ordner>` allein: 5 min.
- Messen: `pruef_laeden.py art/karte3/stadt-haeuser/laeden.json [--gegenprobe]`, `pruef_versorgung.py [--selbsttest]`, `pruef_d_gleich.py`, `node tools/karte3/mess_kaufkraft_d.cjs 91`.
- Probe: `GAMEDESIGN=1 AUSBAU_D=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arb> --aus dist/der-block-karte3-probe-d.html`; Ladetest aus einem Arbeitsordner `node /home/claude/theblock/test/karte3-lade.cjs <datei>`.
- Wer `laeden.py` neu laufen lässt, braucht `art/karte3/versorgung-nachfrage.json` (eingefroren, WD4).

## Abnahme (Lauf 4, Auftrag 2026-11-29-2105-rundgang-d)
`python3 tools/abnahme.py`: 7 erfüllt, 1 teilweise (Versorgung 2 Befunde: Grundschulen, Eckladen Ostvorstadt 3/4 – Frage i); Daueranforderungen grün bis auf **„Übergabe vollständig“** – `uebergabe.md` erwähnt die Aufträge 2026-11-29-1529, -1957-antworten-d und -2105-rundgang-d nicht; Ausbau-Läufe dürfen `uebergabe*.md` nicht ändern (`ausbau-1127.md` 3.4) → im Zusammenführ-Lauf nachtragen. Eigene Fehler der ersten Abnahme (Zitat nicht wörtlich, drei statt vier Probestellen, Okay ohne Feld `zeit`) behoben.

**Spur D fertig – 29.11.2026, 22:52** (Liste der geplanten Aufgabe abgearbeitet und geprüft; kein neues Paket).
