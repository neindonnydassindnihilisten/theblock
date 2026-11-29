# Kurzstand Spur B „Verkehr und Autos“ (Ausbau-Läufe 27.–29.11.2026)

Fassung 3, 29.11.2026, 01:1x (Lauf 6, Opus 5.5; Lauf 6 endet hier nach B4 und startet Lauf 7 für B5). Zweig `claude/ausbau-verkehr`. Anweisung: `docs/plan/ausbau-lauf-b.md`, Plan: `docs/plan/ausbau-1127.md` (Nachtrag 5: Ende **29.11.2026, 21:30**, Zusammenführen 22:00, nur Spuren A und B, ohne Pausen – jeder Lauf startet am Ende den nächsten: `fire_trigger` mit `trig_01Fs4UUx9R6udSeEb2r4rV5e`, erst nach Sperre frei und Hochladen).

## 1. Stand
- **B1 Befunde Verkehr** (B1a–B1e) ✔ – `test/k3-verkehr-b1.cjs` (V1–V15), Gegenproben voll 29/33 (C10–C12, D27 grün, siehe Lauf 5), zweiter Prüfer behandelt.
- **B2 Wagentypen** ✔ – `src/k3/wagentypen.js`, `test/k3-wagentypen.cjs` 6/6, Gegenproben 29/31 (T08, T20 grün), zweiter Prüfer (B1e/B2) behandelt.
- **B3 Verkehrsdynamik** ✔ – markierte Stellen in `verkehr.js` (Vorbeifahren, Einsatz, Fahrstile, Pulk), `test/k3-dynamik.cjs` D1–D13 13/13, Gegenproben 69/69, zweiter Prüfer (21 Befunde) behoben (Lauf 5). Lauf 6: G7 Taxi in `k3-gesamt` gemessen und als vorbestehend belegt (W27, LB10).
- **B4 Passanten reagieren auf Autos und Unfälle** ✔ (Lauf 6) – neuer Kern `src/k3/verkehrsleute.js` (npc.js unverändert, W28), Prüfung `test/k3-verkehrsleute.cjs` L1–L8, R1–R7 (15/15), Gegenproben `test/k3-verkehrsleute-mutationen.cjs` 83 von 83 rot (`art/karte3/ausbau-b/b4-test.txt`), Ladetest `test/k3-verkehrsleute-welt.cjs` ok, Gegenprobe an der Gamedesign-Probe rot, zweiter Prüfer (22 Befunde) behoben (`b4-zweiter-pruefer.md`, Abschnitt Behebung). Bauzettel `bauzettel-verkehrsleute-ab.md` Fassung 2.
- **Spur A kann B1–B4 hereinholen** (Jobs am Steuer). Danach: **B5 Polizei als Autos im Verkehr** (nutzt `a.einsatz` aus B3b → Sirene und Ausweichen aus B4; hört `unfall_meldung`), B6 Autos klauen, B7 Schaden/Unfälle/Werkstatt (hört `unfall`, `rempler`, `angefahren`), B8 Händler/Garage/Tuning, B9 Straßenrennen.

## 2. Pflichtprüfungen (nach jeder Änderung an `verkehr.js` oder `gesamt.js`; `sh test/k3-pflicht-b.sh <stand>`, ~5 min)
| Prüfung | letzter Stand (b4b, 29.11., 01:0x, nach B4 Fassung 2) |
|---|---|
| `k3-verkehr` (Belastungsprobe 600 Autos) | Rückgabewert 1 wie seit Beginn (keine Messlatte) |
| `k3-blase`, `k3-fuss`, `k3-lieferwagen`, `k3-strassenbahn` | ok / 10/10 |
| `k3-oepnv`, `k3-taxi`, `k3-polizei`, `k3-polizei2` | 10/10 – erst nach `git fetch --deepen=400 origin claude/ausbau-verkehr` (flacher Klon ohne alte Vergleichs-Commits, F78) |
| `k3-npc`, `k3-npc2` | ok |
| `k3-gesamt` | 11/12 – G7 Taxi (saat 52: 99 s statt ≤ 90 s), vorbestehend: über 20 Läufe am Stand vor Spur B 2-mal über 90 s, jetzt 3-mal (`art/karte3/ausbau-b/g7-taxi-saaten.txt`, W27) |
Vergleichsstand der Spur: `test/k3-stand-b.json` (Prüfsummen von verkehr.js, taxi.js, lieferwagen.js, wagentypen.js, verkehrsleute.js) – nach jeder Änderung neu eintragen, sonst wird `k3-gesamt` G10 rot. `art/karte3/gesamt-messung.json` schreibt `k3-gesamt` neu: vor dem Commit `git checkout`.

## 3. Schnittstellen
- **Fundament** `K3.Welt`: `melde_an(name, stufe, system)`, `schritt()` 1/30 s, `uhr`, `ereignisse.melde/hoere` (Grenze 200 je Spielminute), `spieler`, `zufall.strang(name)`.
- **Verkehr** `new Verkehr(netz, {sichtbar, neuesZiel, angekommen, melde})`; Wagen `{nr, seg, d, v, l, klasse, weg, warten, steht, fahrstil, einsatz, platz, vorbei, …}`; `neu`, `entferne`, `koerper`, `kasten`, `ueberlappen`, `hindernis(a, liste, weit)`, `hindernisse` (Spieler), `fussHindernisse` (Läufer auf der Fahrbahn), `amRot(seg)`, `stoesse` (Liste der Stöße: 'welt', 'geparkt'), `parkGitter`, `belegt` (`Plaetze`, sperrt 'fest' im Parkverbot; `kommtAn` umgeht es). `V3.STIL` (geduld_s je Fahrstil).
- **Verkehr ↔ Leute (B4)** `new Verkehrsleute({verkehr, fuss, npc, stil, spieler_auto, ist_melder, telefon, stumm})`, Stufe 'folgen'; Ereignisse `hupen`, `sirene`, `raser`, `rempler`, `beinahe`, `unfall`, `angefahren` (Daten `wer`, `auto`, `ziel`/`ziele`, `opfer`, `grund`, `v`, `geparkt`, `autos`), dazu `unfall_meldung` {ereignis, art, nr} an der Zelle; `hupe()` (Spieler); Reaktionen über `npc.starte` mit `r.zeige`/`r.vl`. `spieler_auto()` → `{x, y, a, v, vx?, vy?, l, b}`. In `gesamt.js` mit `M.VL` (markiert), `telefon` aus Polizei I.
- **NPC I** (`npc.js`, nicht ändern): `profil(m)`, `frei()`, `nacht()`, `R`, `r` (Map), `starte(m, art, schwere, ort, ev, dauer)`, Arten STEHT (gaffen, schauen) und BEWEGT (fliehen, melden, einmischen), Ausweichen vor dem Spieler-Auto (Schwere 4). **Polizei I**: `melder`, `feld`, `tel`, `wache.tuer`, `erlaubt(i)`, `rest(m)`; hört nur Verbrechen und `zeuge_will_melden`.
- **Motor** (gesperrt): Wagen `imAuto` {x, z, b, L, B, fz: {x, y, b, vx, vy}}, `imAutoFlag()`, `__einAus`, `__sp`, `__karren`, `__schritt(dt, 1)`; Horn auf Taste G.

## 4. Befehle
- Prüfungen: `node test/k3-verkehrsleute.cjs [--ohne-gegenproben] [--nur L5,R2]` (ohne Gegenproben ~60 s, mit ~25 min) · `node test/k3-dynamik.cjs` · `node test/k3-verkehr-b1.cjs [--kurz]` · `node test/k3-wagentypen.cjs`.
- Einzelne Gegenprobe: Kopie von `src/k3/*.js` verfälschen, `node test/k3-verkehrsleute.cjs --kerne <ordner> --mutation --nur <Prüfungen>` → `ROT: …`.
- Probe: `AUSBAU_B=1 GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arbeitsordner> --aus dist/der-block-karte3-probe-b.html` (~25 s); danach `sha1sum dist/der-block-karte3.html` (3af4500c…).
- Ladetests aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-verkehrsleute-welt.cjs [--gegenprobe <gamedesign-probe>]`, `…/k3-dynamik-welt.cjs`, `…/k3-wagentypen-welt.cjs`, `…/k3-verkehr-b1-welt.cjs`.
- Start, Abnahme: `python3 tools/start.py npc <auftrag>` · `python3 tools/abnahme.py`. Hochladen: `git -c push.negotiate=true push origin HEAD:claude/ausbau-verkehr`.

## 5. Regeln (Anhang E, verdichtet) und Lehren der Spur
1. Gegenproben = Mutationen des Kerns, je Regel und Zahl eine; Vergleichslauf im selben Modus muss „ROT:“ leer zeigen. 2. Sollwerte in eigener Tabelle; nie Grenzen verschieben, wenn etwas rot wird (F56). 3. Kern erst nach dem Ausgangswert. 4. Jeder Fall prüft, dass er etwas enthält. 5. Sicht am ganzen Wagen. 6. Spielstart und größter Fall. 7. Vorlauf messen. 9. Ladetest je Kern. 10. Sprungpunkt-Texte gegen Kern und Daten lesen. 11. Zweiter Prüfer früh, Befunde sind Fehler. 12. Uhrzeiten aus `date`, Auftrag vor der Arbeit.
- Lehren `docs/plan/lehren-b.md` LB1–LB12 (neu in Lauf 6: LB10 Grenze an zwei Saaten misst Glück; LB11 Wahrnehmung im Augenblick des Kerns messen; LB12 Verhalten statt Anzeige messen).

## 6. Offen, Fragen an den Projektinhaber
- **Abnahme** (01:1x): Anforderungen des Auftrags 6 von 6 erfüllt; rot bleiben (nicht von der Spur lösbar): Quellen-Check „npc“ (s. u.), Entscheidungsliste „heute“ (macht das Zusammenführen), Uhrzeiten F25 (die Stopp-Zeit 21:30 steht als künftige Uhrzeit in ausbau-1127.md, ausbau-lauf-b.md, kurzstand-b.md), Lesenachweis für typen.md, bevoelkerung.md, gta2-studie.md, vorbilder.md (in Lauf 6 nicht gelesen – für B4 nicht gebraucht).
- **Quellen-Check „npc“** meldet `gamedesign-1125.md` seit dem letzten Abgleich geändert; gelesen in Lauf 6, aber den Abgleich-Stempel (`quellencheck.py npc --abgeglichen`) durfte der Lauf nicht setzen (Werkzeug-Sperre) – bitte bestätigen.
- **G7 Taxi** (W27): Zentrale nach Zeit statt Länge wählen, Anfahrt bis 300 m oder Soll 120 s?
- **B4:** Polizei kommt nach einem Unfall erst mit B5; Hupen ist häufiger als nach StVO § 16 erlaubt (wie GTA) – passt das? Gewichte für Helfen/Gaffen ohne Quelle (Spielzahlen, W30). Sätze beim Schimpfen sind Platzhalter.
- **W26:** nachts kaum weniger Autos als tags (San Andreas popcycle) – passt das für 1996?
- Motor: Breite/Höhe je Modell zeichnen; Blaulicht und Horn des Einsatzwagens; Kästchen statt Gesten.
- Kern `lieferwagen.js`: Ausparken springt 2 m (Lauf 1). `k3-gesamt-welt` vergleicht `gesamt.js` mit der Gamedesign-Probe – Sache des Zusammenführens.
- Wahlen W1–W33 (`wahlen-b.md`) sind kippbar.

## 7. Sprungpunkte der Spur (Probe `dist/der-block-karte3-probe-b.html`, Gruppe „Neu zum Testen“)
- B1: Autos erscheinen ganz außer Sicht · Bus biegt ab, Gegenverkehr wartet aufs Heck · Bus an der Ampel neben dem Nachbarbogen · Bus und Rechtsabbieger nebeneinander · Parkverbot am Knick, Lkw streift nicht.
- B2: Wagentypen Hafen (Tag) · Wagentypen Meile (Nacht).
- B3: Autos fahren am haltenden Bus vorbei · Stau an der Ampel löst sich, Einsatzwagen.
- B4: **Test: Verkehr B – Leute reagieren auf dein Auto (Markt)** · **Test: Verkehr B – Unfall am Markt (Knopf)** · **Test: Verkehr B – Hupen an der Ampel (Bahnhof)**.

## 8. Nächstes Paket
**B5 Polizei als Autos im Verkehr** (statt Marken; Blaulicht über `a.einsatz` → Vorrang B3b, Sirene und Ausweichen B4; nutzt `polizei.js` über dessen Schnittstelle; `unfall_meldung` hören). Ablauf wie immer: Verbindungsplan → Bauzettel `bauzettel-polizeiwagen-ab.md` → Prüfung zuerst → Kern → Probe → zweiter Prüfer.
