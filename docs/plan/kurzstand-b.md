# Kurzstand Spur B „Verkehr und Autos“ (Ausbau-Läufe 27.–29.11.2026)

Fassung 2, 28.11.2026, 17:2x (Lauf 5, Opus 5.5). Zweig `claude/ausbau-verkehr`. Anweisung: `docs/plan/ausbau-lauf-b.md`, Plan: `docs/plan/ausbau-1127.md` (Nachtrag 5: Ende **29.11.2026, 21:30**, Zusammenführen 22:00, nur Spuren A und B, ohne Pausen – jeder Lauf startet am Ende den nächsten: `fire_trigger` mit `trig_01Fs4UUx9R6udSeEb2r4rV5e`, erst nach Sperre frei und Hochladen).

## 1. Stand
- **B1 Befunde Verkehr** (B1a–B1e): Kern fertig; Prüfung `test/k3-verkehr-b1.cjs` Fassung 5 (V1–V15) grün ohne Gegenproben; 96 Gegenproben (`test/k3-verkehr-b1-mutationen.cjs`) laufen in Lauf 5 im Kurzmodus (Ergebnis: `art/karte3/ausbau-b/b1e-gegenproben-kurz.txt`; grün gebliebene im vollen Modus nachlaufen lassen). Zweiter Prüfer B1b–B1d: 19 Befunde, alle behandelt (`b1bcd-zweiter-pruefer.md`, Abschnitt Behebung). Ladetest `test/k3-verkehr-b1-welt.cjs` Fassung 3 ok.
- **B2 Wagentypen**: Kern `src/k3/wagentypen.js` + markierte Stellen in `verkehr.js` (Blase, neu, platzFrei, Bewegen, Parkverbot) und `gesamt.js`; Probe mit `D.k3typ`, `tools/karte3/wagentypen_probe.js`, Sprungpunkte „Test: Verkehr B – Wagentypen Hafen (Tag)“ und „… Meile (Nacht)“. Prüfung `test/k3-wagentypen.cjs` 6/6 ohne Gegenproben; 25 Gegenproben laufen nach B1. **Offen in B2:** Gegenproben lesen, Ladetest `test/k3-wagentypen-welt.cjs` (+ `--gegenprobe` an der Gamedesign-Probe), Pflichtprüfungen nach der B2-Änderung an `verkehr.js`, zweiter Prüfer (B1e und B2 zusammen), beheben.
- Danach: **B3 Verkehrsdynamik**, **B4 Passanten reagieren auf Autos und Unfälle** (Spur A wartet auf B1–B4), dann B5–B9.

## 2. Ausgangswerte der Pflichtprüfungen (nach jeder Änderung an `verkehr.js` neu, Ausgaben `art/karte3/ausbau-b/<stand>-nach-*.txt`)
| Prüfung | letzter Stand (b1e2, 28.11., 16:5x, Kern B1e) |
|---|---|
| `k3-verkehr` (Belastungsprobe 600 Autos) | Rückgabewert 1 wie seit Beginn (0 Zusammenstöße, 0 Rot; 167 als hängend entfernt, vorher 223; „angekommen“ rot) – keine Messlatte |
| `k3-blase`, `k3-fuss` | ok |
| `k3-gesamt` | 12/12 |
| `k3-oepnv`, `k3-taxi`, `k3-lieferwagen`, `k3-strassenbahn` | 10/10 |
Befehl für alle acht: `sh test/k3-pflicht-b.sh <stand>` (~5 min; je Test `node test/k3-<t>.cjs`, verkehr/blase/fuss ohne Schalter, die übrigen mit `--ohne-gegenproben`; Ausgaben `art/karte3/ausbau-b/<stand>-nach-<t>.txt`, Rückgabewerte `<stand>-nach-rueckgabewerte.txt`).
Vergleichsstand für geänderte Dateien: `test/k3-stand-b.json` (Prüfsummen von verkehr.js, taxi.js, lieferwagen.js, wagentypen.js) – nach jeder Änderung neu eintragen, sonst wird `k3-gesamt` G10 rot. `art/karte3/gesamt-messung.json` schreibt `k3-gesamt` neu: vor dem Commit `git checkout` (Zusammenführen).

## 3. Schnittstellen
- **Fundament** `K3.Welt`: `melde_an(name, stufe, system)`, `schritt()` 1/30 s, `uhr` (`stunde`, `fenster`, `werktag`, `stelle(h)`), `ereignisse.melde/hoere`, `spieler {x, y, blick}`, `zufall.strang(name)`.
- **Verkehr** `new Verkehr(netz, {sichtbar, neuesZiel, angekommen, melde})`, rechnet jede 3. Runde. Wagen `a = {nr, seg, d, v, l, klasse, weg, ziel, parkziel, warten, haengt, steht, frei, typ, wunsch, modell, vmax, her}`. `neu(seg, d, {klasse, laenge, modell, vmax, stil, v, weg, typ})`, `entferne`, `fahrt`, `platzFrei(seg, d, v, l)`, `lage`, `koerper`, `kasten`, `teile`, `imBlick`, `darf` (G1–G13, `grund`, `wer`), `konflikt13`, `heckIm`, `parkverbot()` (7,5 m überall + `LAENGSTE` 12 m auf `LANG_KL`), `amRot(seg)`, `imNachbarbogen`. Zähler `V.z`. Regel 18: `warten > 45 && haengt > 45` und ungesehen.
- **Blase** `new Blase(V, {beleg, viertel, sichtbar, faktor, typen})`: mit `typen` Modell je Wagen (Strang „typ“), ohne wie vorher.
- **Wagentypen** `new Wagentypen(D.k3typ, {viertel})`: `waehle(klasse, x, y, uhr, z, {max_l})`, `modell(id)`, `optionen(m)`, `zonen(x, y)`, `besonders`, `laengste`.
- **Motor** (gesperrt): zeichnet Karte-3-Wagen mit `c.l`, Breite/Höhe nach Länge; baut Blase ohne Typen – `wagentypen_probe.js` setzt `B.o.typen`.
- **Kerne auf dem Verkehr**: Bus 12 m, Bahn 18,1 m, Taxi 4,6 m, Lieferwagen 7,5/5,2 m, eigene Plätze ('taxi', 'taxistand', 'liefer', 'oepnv'); Taxi und Lieferwagen meiden das Parkverbot (B1e). **Leute** (`npc.js`, für B4): Ereignisse über `welt.ereignisse`.

## 4. Befehle
- Prüfungen: `node test/k3-verkehr-b1.cjs [--kurz] [--nur V13] [--ohne-gegenproben]` (voll ohne Gegenproben ~6 min) · `node test/k3-wagentypen.cjs [--ohne-gegenproben]` (~2 min).
- Gegenproben in einer Arbeitskopie laufen lassen (`git worktree add -f <ordner> HEAD`), damit Änderungen am Kern den Lauf nicht verfälschen; höchstens zwei Prozesse (2 Kerne).
- Probe: `AUSBAU_B=1 GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arbeitsordner> --aus dist/der-block-karte3-probe-b.html` (~25 s); danach `sha1sum` der Hauptspieldatei prüfen.
- Ladetests aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-verkehr-b1-welt.cjs`, `…/k3-wagentypen-welt.cjs` (je einige Minuten).
- Start, Abnahme: `python3 tools/start.py verkehr <auftrag>` · `python3 tools/abnahme.py`. Hochladen: `git -c push.negotiate=true push origin HEAD:claude/ausbau-verkehr`.

## 5. Regeln (Anhang E der Übergabe, verdichtet) und Lehren der Spur
1. Gegenproben = Mutationen des Kerns, je Regel und Zahl eine; Vergleichslauf im selben Modus muss „ROT:“ leer zeigen. 2. Sollwerte in eigener Tabelle; nie Grenzen verschieben, wenn etwas rot wird (F56) – Ursache im Kern suchen. 3. Kern erst nach dem Ausgangswert. 4. Jeder Fall prüft, dass er etwas enthält. 5. Sicht am ganzen Wagen mit eigener Sicht. 6. Spielstart und größter Fall. 7. Vorlauf von Szenen messen. 9. Ladetest je Kern in der Bildschleife. 10. Sprungpunkt-Texte gegen Kern und Daten lesen. 11. Zweiter Prüfer früh, Befunde sind Fehler. 12. Uhrzeiten aus `date`, Auftrag vor der Arbeit.
- Lehren `docs/plan/lehren-b.md`: LB1 Prüfnetze für Stellen, die die Karte nicht hat (`test/k3-pruefnetz.cjs`); LB2 Zahlen nur mit Messdatei; LB3 Sperren für alle Schreiber; LB4 Kurzmodus am unveränderten Kern prüfen; LB5 Haltestellen messen; LB6 neue Felder in `neu()`.

## 6. Pakete
B1 ✔ (Gegenproben laufen) · B2 (siehe 1) · B3 Verkehrsdynamik (Dichte nach Uhrzeit, Stau und Auflösung, Überholen haltender Busse und Lieferwagen, Fahrstile, Einsatzfahrten mit Vorrang) · B4 Passanten reagieren auf Autos und Unfälle (Hupen, zu schnelle/zu nahe Autos, Beinahe-Unfälle, Zusammenstöße: ausweichen, schimpfen, gaffen, helfen, Polizei rufen; als Ereignisse an `npc.js`) · B5 Polizeiwagen · B6 Autos klauen · B7 Schaden, Unfälle, Werkstatt · B8 Händler, Garage, Tuning · B9 Straßenrennen.

## 7. Offen, Fragen an den Projektinhaber
- Motor: Breite und Höhe je Modell zeichnen (`c.b`, `c.h` statt nach der Länge); Draufsicht mit großer Kamerahöhe; Autos werden bis 700 m gezeichnet, die Blase rechnet bis 260 m.
- Kern `lieferwagen.js`: Ausparken springt 2 m (aus Lauf 1). `k3-gesamt-welt` vergleicht `gesamt.js` mit der Gamedesign-Probe (dort noch der alte Stand) – Sache des Zusammenführens.
- Wahlen W1–W20 (`wahlen-b.md`) sind kippbar, u. a. W12 (Regel 18 nicht an Rot), W15 (Zonen → Viertel), W18 (Fahrstil gedämpft), W19 (Parkverbot für 12 m).

## 8. Sprungpunkte der Spur (Probe `dist/der-block-karte3-probe-b.html`, Gruppe „Neu zum Testen“)
- Test: Verkehr B – Autos erscheinen ganz außer Sicht (behoben) · Bus biegt ab, Gegenverkehr wartet aufs Heck (behoben) · Bus an der Ampel neben dem Nachbarbogen (behoben) · Bus und Rechtsabbieger nebeneinander, wer länger wartet, fährt (behoben) · Parkverbot am Knick, Lkw streift nicht (behoben) · Wagentypen Hafen (Tag) · Wagentypen Meile (Nacht).
