# Kurzstand Spur B „Verkehr und Autos“ (Ausbau-Läufe 27.–29.11.2026)

Fassung 5, 29.11.2026 (Lauf 8, Opus 5.5; Lauf 8 baute B6 und beginnt danach B7). Zweig `claude/ausbau-verkehr`. Anweisung: `docs/plan/ausbau-lauf-b.md`, Plan: `docs/plan/ausbau-1127.md` (Nachtrag 5: Ende **29.11.2026, 21:30**, Zusammenführen 22:00, nur Spuren A und B, ohne Pausen – jeder Lauf startet am Ende den nächsten: `fire_trigger` mit `trig_01Fs4UUx9R6udSeEb2r4rV5e`, erst nach Sperre frei und Hochladen).

## 1. Stand
- **B1 Befunde Verkehr** (B1a–B1e) ✔ – `test/k3-verkehr-b1.cjs` (V1–V15), zweiter Prüfer behandelt.
- **B2 Wagentypen** ✔ – `src/k3/wagentypen.js`, `test/k3-wagentypen.cjs` 6/6.
- **B3 Verkehrsdynamik** ✔ – markierte Stellen in `verkehr.js`, `test/k3-dynamik.cjs` (jetzt D1–D15), G7 Taxi vorbestehend (W27).
- **B4 Passanten reagieren auf Autos und Unfälle** ✔ – `src/k3/verkehrsleute.js`, `test/k3-verkehrsleute.cjs` 15/15, Gegenproben 83/83.
- **B5 Polizei als Autos im Verkehr** ✔ (Lauf 7) – neuer Kern `src/k3/polizeiwagen.js` (polizei.js, polizei2.js unverändert: Haken an `fahre`/`lage` der Instanz). Nah (bis 245 m, außer Sicht, mit Platz) ein 4,8-m-Wagen im Verkehr, fern die Einheit von Polizei I; fort ab 255 m außer Sicht (auf einer Spur, nie wartend an Rot); Weg der Einheit als Bögen; Streife ≤ 8 m/s, Einsatz nach dem Ausrücken mit Blaulicht (1,2 × Straße, ≤ 17 m/s); weich halten, Waise steht ohne Blaulicht; Polizei II „kurz“: bis 30 m aussteigen, sonst um den Block; Zugriff mit Wagen = Ankunft. **B5b:** `unfall_meldung` → nächste freie Streife fährt hin, steht 20 Spielminuten. `verkehr.js` (markiert B5): Einsatzwagen neben dem Platzmacher (D14), bei Rot ≤ 30 km/h (D15). Prüfung `test/k3-polizeiwagen.cjs` P1–P15 (Fassung 2), Gegenproben `test/k3-polizeiwagen-mutationen.cjs`, Ladetest `test/k3-polizeiwagen-welt.cjs`, zweiter Prüfer (33 Befunde) behoben. Messdateien `art/karte3/ausbau-b/b5-*.txt`. Bauzettel `bauzettel-polizeiwagen-ab.md` Fassung 2, Wahlen W34–W38.
- **B6 Autos klauen** ✔ (Lauf 8) – neuer Kern `src/k3/autoklau.js` (npc.js, polizei.js, polizei2.js unverändert: drei Arten über `eintragen()` in `N3.ARTEN` vor dem Bau). Zu Fuß bis 1,5 m, Taste F: geparkt (Platz `fest`) 3 s aufbrechen (15 % Alarm: Klasse `laerm`, 30 s alle 5 s, Polizei bis 20 m ohne Sicht meldet den Aufbruch), im Verkehr (Zufallsverkehr ≤ 1 m/s, ≤ 6 m, keine Kern-Wagen) 1,5 s Fahrer herausziehen (Wagen gehalten; Fahrer erst am Ende, meldet nach Gesetzestreue, sonst flieht er und zeigt an). Besitzer zeigt nach 30–240 Spielminuten an → Sachfahndung (bis 40 m, nachts 24 m, Lücke 60 s; lackiert → nicht mehr). Stehengelassen: gerade auf der Spur nach 1 s ein stehender Wagen im Verkehr (`typ 'stehengelassen'`, B3a fährt vorbei, F steigt wieder ein), sonst Hindernis; Plätze darunter `klau`; fort ab 250 m außer Sicht, höchstens 4. `verkehr.js` (markiert B6): `hindernisAuf` in `platzFrei` und im Spurwechsel. Prüfung `test/k3-autoklau.cjs` K1–K16 (läuft mit 4 GB), Gegenproben 88/88, Ladetest `test/k3-autoklau-welt.cjs`, zweiter Prüfer (17 Befunde) behoben. Bauzettel `bauzettel-autoklau-ab.md` Fassung 2, Wahlen W39–W45.
- **Spur A kann B1–B6 hereinholen.** Danach: **B7 Schaden, Unfälle, Werkstatt** (hört `unfall`, `rempler`, `angefahren`; Abschleppen), B8 Händler/Garage/Tuning, B9 Straßenrennen.

## 2. Pflichtprüfungen (nach jeder Änderung an `verkehr.js` oder `gesamt.js`; `sh test/k3-pflicht-b.sh <stand>`, ~6 min allein)
| Prüfung | letzter Stand (b6, 29.11., nach B6 Fassung 2: hindernisAuf) |
|---|---|
| `k3-verkehr` (Belastungsprobe 600 Autos) | Rückgabewert 1 wie seit Beginn (keine Messlatte) |
| `k3-blase`, `k3-fuss`, `k3-lieferwagen`, `k3-strassenbahn` | ok / 10/10 |
| `k3-oepnv`, `k3-taxi` | 10/10 – erst nach `git fetch --deepen=400 origin claude/ausbau-verkehr` (F78) |
| `k3-gesamt` | 11/12 – G7 Taxi (saat 52: 99 s), vorbestehend (W27); baut jetzt auch Polizeiwagen und Autoklau (markiert) |
| `k3-dynamik` | 15/15 (`b6-dynamik.txt`) |
| Ladetests der Spur | B1, B2, B3, B4, B5, B6 ok (`b6-welt.txt`) |
Vergleichsstand: `test/k3-stand-b.json` (verkehr.js, taxi.js, lieferwagen.js, wagentypen.js, verkehrsleute.js, polizeiwagen.js, autoklau.js) – nach jeder Änderung neu eintragen (sonst `k3-gesamt` G10 und P13 rot). `art/karte3/gesamt-messung.json` vor dem Commit `git checkout`.

## 3. Schnittstellen
- **Fundament** `K3.Welt`: `melde_an(name, stufe, system)` (Reihe: stadt, leute, verkehr, bewegung, folgen), `schritt()` 1/30 s, `uhr`, `ereignisse.melde/hoere` (Grenze 200 je Spielminute, `melde` gibt die Nummer), `spieler`, `zufall.strang(name)`.
- **Verkehr** `new Verkehr(netz, {sichtbar, neuesZiel, angekommen, melde})`; Wagen `{nr, seg, d, v, l, klasse, typ, weg (Bögen), frei, ziel, parkziel, warten, steht, haengt, fahrstil, einsatz, platz, links, vmax, wunsch, fort, her}`; `neu`, `entferne(a, grund)`, `koerper`, `kasten`, `imBlick`, `imBlickBei`, `kastenBei`, `platzFrei(seg, d, v, l)`, `amRot(seg)`, `licht(bogen)`, `weg(vonR, nachR)`, `hindernisse`, `stoesse`, `belegt` (`Plaetze`), `machtPlatz`, `heckAuf`. Blase nimmt jeden Wagen außer Sicht ab 260 m (`R_WEG`).
- **Polizei I** (`polizei.js`, nicht ändern): `einheiten` {id, art streife/sperre/sek, zustand streife/einsatz/sucht/steht/anfahrt/halt (+ `zugriff` Polizei II, `unfall` B5b), r, d, zr, zd, weg (Richtungen), modus, ab}, `plane(u, r, d, modus)`, `fahre`, `lage`, `punkt`, `punkt_bei`, `nahe_punkte`, `stelle(u, r, d, {halt})`, `tat`, `meldung(T, quelle, beschr, wer)`, `ende()`, `fahndung`, `R`, `RLEN`, `melder`, `feld`, `tel`, `wache`, `erlaubt`. **Polizei II**: `zugriff`, `fahre_zu`, `bewege` (`kurz`, `fuss`), `z.festnahmen`.
- **Polizeiwagen (B5)** `new Polizeiwagen({polizei, verkehr, v3, sichtbar, typen})`, Stufe 'folgen', `verbinde(welt)` (hört unfall, angefahren, unfall_meldung); `hat(u)` → {u, a}, `wagen` (Map), `waisen`, `wartet(u)`, `unfaelle`, `z`; Wagen `a.typ 'polizei'`, `a.einheit`, `a.blaulicht`. In `gesamt.js` mit `M.PW` (markiert).
- **Autoklau (B6)** `new Autoklau({verkehr, fuss, npc, polizei, v3, sichtbar, wuerfel, farben, spieler_auto, einsteigen(w), lage(w), geist(w, an), frei})`, Stufe 'folgen' plus `W.melde_an('autoklau_vor', 'stadt', AK.vor_system())`; `versuche()` → {ok, art park|verkehr|eigen, grund}; `wagen` [{id 'G…', x, y, a, v, l, b, farbe, herkunft, merkmal, gesucht, anzeige_t, geist}], `alarm(p, tag)`, `klaubar(a)`, `z`; Ereignisse `auto_aufbruch`, `auto_raub`, `auto_alarm`, `auto_geklaut` {wagen, herkunft, fahrer, wie}, `auto_angezeigt`, `auto_erkannt`. In `gesamt.js`: `M.AK`, geklautes Auto = `T.auto`.
- **Verkehr ↔ Leute (B4)** Ereignisse `hupen`, `sirene` (für `a.einsatz`), `raser`, `rempler`, `beinahe`, `unfall`, `angefahren`, `unfall_meldung` {ereignis, art, nr}.
- **Motor** (gesperrt): zeichnet Verkehrswagen nach Länge, Farbe nach Nummer; `__k3zeichne`-Kette für Platzhalter; `k3sicht(p, spieler)`.

## 4. Befehle
- Prüfungen: `node test/k3-autoklau.cjs [--ohne-gegenproben] [--nur K1,K9]` (~45 s ohne, ~15 min mit Gegenproben) · `node test/k3-polizeiwagen.cjs [--ohne-gegenproben] [--nur P1,P9]` (ohne Gegenproben ~12 min, mit über 1 h auf 2 Kernen) · `B5_LIB=1` liefert die Hilfen · `node test/k3-dynamik.cjs [--nur D14,D15]` · `node test/k3-verkehrsleute.cjs --ohne-gegenproben`.
- Einzelne Gegenprobe: Kopie von `src/k3/*.js` verfälschen, `node test/k3-<x>.cjs --kerne <ordner> --mutation --nur <Prüfungen>` → `ROT: …` (ein Abbruch zählt jetzt als rot).
- Probe: `AUSBAU_B=1 GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arbeitsordner> --aus dist/der-block-karte3-probe-b.html` (~25 s); danach `sha1sum dist/der-block-karte3.html` (3af4500c…).
- Ladetests aus einem Arbeitsordner: `node /home/claude/theblock/test/k3-autoklau-welt.cjs [<datei> --gegenprobe]`, `k3-polizeiwagen-welt.cjs [--gegenprobe <gamedesign-probe>]`, ebenso `k3-verkehrsleute-welt`, `k3-dynamik-welt`, `k3-wagentypen-welt`, `k3-verkehr-b1-welt`.
- Start, Abnahme: `python3 tools/start.py polizei <auftrag>` · `python3 tools/abnahme.py`. Hochladen: `git -c push.negotiate=true push origin HEAD:claude/ausbau-verkehr`.

## 5. Regeln (Anhang E, verdichtet) und Lehren der Spur
1. Gegenproben = Mutationen des Kerns, je Regel und Zahl eine; Vergleichslauf im selben Modus muss „ROT:“ leer zeigen. 2. Sollwerte in eigener Tabelle; nie Grenzen verschieben, wenn etwas rot wird (F56). 3. Kern erst nach dem Ausgangswert. 4. Jeder Fall prüft, dass er etwas enthält. 5. Sicht am ganzen Wagen. 6. Spielstart und größter Fall. 7. Vorlauf messen. 9. Ladetest je Kern. 10. Sprungpunkt-Texte gegen Kern und Daten lesen. 11. Zweiter Prüfer früh, Befunde sind Fehler. 12. Uhrzeiten aus `date`, Auftrag vor der Arbeit.
- Lehren `docs/plan/lehren-b.md` LB1–LB20 (LB13 `node --check` und Kommentare nur auf eigene Zeilen – in Lauf 8 wieder passiert, `node --check` fand es nicht: nach jeder Ersetzung auch die Zeile lesen; LB14 Gegenprobe an der einzigen Stelle; LB17 alle Ladetests der Spur; neu: LB18 Ereignis mit Dauer nur, wenn einer es liest; LB19 was nie wegfährt, ist ein stehender Wagen; LB20 Speicher bei vielen Welten).

## 6. Offen, Fragen an den Projektinhaber
- **Nächster Lauf:** Lauf 7 und 8 starten den nächsten Lauf mit `fire_trigger`, wenn das Werkzeug da ist; sonst bleibt der stündliche Start als Rückfall (Lauf 7: abgelehnt, „Unsanctioned Communication“).
- **B6:** Wegfahrsperre (1996 bei teuren Neuwagen, Pflicht ab 1998) – teure Autos nur mit Schlüssel (Raub)? Polizeiwagen, Bus, Taxi, Lkw, Zweiräder klauen (GTA kann das)? Fahrer wehrt sich (Spur C) oder holt sich das Auto zurück (GTA 3: 15 %)? Kriminelle Passanten klauen selbst Autos (re3-studie 7.2)? Besitzer als benannte Personen (bevoelkerung.md: 340 von 900 haben ein Auto)? Alarm-Anteil 15 % ohne Quelle; Fahrwerte je Modell (fahren.js gesperrt, der geklaute Wagen fährt mit dem gewählten Fahrwerk). Der Fahrer erscheint am Gehweg statt auszusteigen (Läufer nur auf dem Gehwegnetz).
- **Abnahme:** rot bleiben (nicht von der Spur lösbar): Quellen-Check „polizei“ und „npc“ (`gamedesign-1125.md` seit dem Abgleich geändert; gelesen, den Stempel `--abgeglichen` darf ein Lauf nicht setzen – bitte bestätigen), Entscheidungsliste „heute“ (Zusammenführen), Uhrzeiten F25 (künftige Stopp-Zeit 21:30 in den Docs), Lesenachweis: npc-system.md, typen.md, bevoelkerung.md in Lauf 7 nur nach Stellen zur Polizei gelesen.
- **B5:** Streife 29 km/h (Polizei I) oder wie GTA 3 36–48 km/h? Polizei-Aussehen, Blaulicht, Martinshorn (Motor gesperrt: nur Balken-Platzhalter). Sperre quer statt auf der Spur? Verfolgung mit Blockieren/Rammen (GTA) – eigenes Paket? 20 Spielminuten am Unfall, 30 Spielminuten Warten auf eine freie Streife – passt das?
- **G7 Taxi** (W27): Zentrale nach Zeit statt Länge, Anfahrt bis 300 m oder Soll 120 s?
- **B4:** Hupen häufiger als StVO § 16 (wie GTA)? Gewichte Helfen/Gaffen ohne Quelle (W30); Sätze Platzhalter. **W26:** nachts kaum weniger Autos?
- Motor: Breite/Höhe je Modell; Kästchen statt Gesten. `lieferwagen.js`: Ausparken springt 2 m. `k3-gesamt-welt` vergleicht `gesamt.js` mit der Gamedesign-Probe – Sache des Zusammenführens.
- Wahlen W1–W38 (`wahlen-b.md`) sind kippbar.

## 7. Sprungpunkte der Spur (Probe `dist/der-block-karte3-probe-b.html`, Gruppe „Neu zum Testen“)
- B1: Autos erscheinen ganz außer Sicht · Bus biegt ab, Gegenverkehr wartet aufs Heck · Bus an der Ampel neben dem Nachbarbogen · Bus und Rechtsabbieger nebeneinander · Parkverbot am Knick, Lkw streift nicht.
- B2: Wagentypen Hafen (Tag) · Wagentypen Meile (Nacht).
- B3: Autos fahren am haltenden Bus vorbei · Stau an der Ampel löst sich, Einsatzwagen.
- B4: Leute reagieren auf dein Auto (Markt) · Unfall am Markt (Knopf) · Hupen an der Ampel (Bahnhof).
- B5: Streife im Verkehr (Bahnhof) · Polizei kommt zum Unfall (Markt) · Festnahme mit Streifenwagen.
- B6: **Test: Verkehr B – Auto aufbrechen (Bahnhof)** · **Test: Verkehr B – Fahrer herausziehen (Ampel Bahnhof)** · **Test: Verkehr B – gesuchtes Auto (Sachfahndung)**.

## 8. Nächstes Paket
**B7 Schaden, Unfälle im Verkehr mit Folgen, Werkstatt** (`ausbau-1127.md` Abschnitt 2). Ausgang: B4 meldet `unfall`/`rempler` (dv, auto/geparkt, wer 'spieler'|'verkehr'), `angefahren`; der Motor setzt `k.stoss` bei Wänden (Probe liest); `daten/preise.json`: `werkstatt` 750, `reparatur` 0,15 (Anteil des Preises), `lack` 1 800; Polizei II hat Werkstätten (Lackierer) als Orte; B5b schickt die Streife zum Unfall (20 Spielminuten) – Abschleppen danach. Ablauf wie immer: Verbindungsplan → Bauzettel `bauzettel-schaden-ab.md` → Prüfung zuerst → Kern → Probe → zweiter Prüfer.
