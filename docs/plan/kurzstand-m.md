# Kurzstand Strang M (Stand 10.12.2026, 11:1x – Mittagsfassung abgelegt, Ü2b1 gebaut und geprüft; nächstes Ü2c bzw. Ü3)

## Stand Ü2b1 (Lauf M 10.12., 10:42–11:1x, Auftrag 2026-12-10-1042-ue2b, Bauzettel `bauzettel-zeitsprung-mh.md` Abschnitt Ü2b1)
- `fundament.js` `springe(sekunden, dann, o)` (dann bei Uhr = Ziel vor dem Schritt; `{ schritt: false }` ohne Schritt); `wirtschaft.js` `springe` setzt die Startminute (Sprung als erster Schritt rechnete 1 statt 121 Minuten); Bauen-Arbeit, Taxi- und Bus/Bahn-Vorspulen gehen über die Regel (Taxi/Bus ohne Schritt, wie vorher – W-Ü2b-2).
- Prüfung `test/k3-zeitsprung-b.cjs`: Ausgangswert 0/6, jetzt 6/6, Gegenproben 9/9 rot; alte Tests wie vor Ü2b (zeitsprung 6/6, bauen 11/11, taxi 8/10, mitfahren 9/10 – rote T2/T10/M10 auch auf dem Stand vorher); Mutationen M6/T6 auf neue Stellen (LM60), beide rot.
- Probe `dist/probe-m.html` sha1 **4797a02a6da6**, Ladetest ok. Hauptfassung unverändert (Mittagsfassung ed8f3ce51da4) – Ü2b1 kommt mit dem nächsten Bau ohne Schalter mit.
- **Offen Ü2c:** Licht-Sprungpunkte (`licht_schicht.js` Z. 117) und rund 20 Vorspul-Knöpfe der Proben setzen die Uhr direkt; übrige Eigenwege je Kern prüfen. Zweiter Prüfer Befunde 6/7 vermerkt.
- Abnahme 11:1x: Anforderungen 1–3 erfüllt, 4 teilweise (Ü2c). Rot: Quellen-Check „zeitsprung“ und damit Startbefehl (neues System, nie abgeglichen – braucht den Projektinhaber, nicht umgangen); Lesenachweis (Leseliste in diesem Lauf nicht ganz gelesen – F16, nicht nachgetragen); Übergabe-Pfade AKTUELL_… (vorbestehend). Lehre LM61, Wahlen W-Ü2b-1…3.
- Container: shapely, scipy, networkx, scikit-image, matplotlib nachinstalliert (stehen schon in requirements.txt außer networkx – nicht nachgetragen, prüfen).
- **Nächstes:** nach 10d zuerst, was den Projektinhaber beim Spielen der Mittagsfassung am meisten stört; sonst Ü3, dann M1c-Rest bzw. Reihenfolge 6b.

## Mittagsfassung 10.12. (Lauf M 10:18–10:3x, Auftrag 2026-12-10-1018-mittag, strang-lauf.md 10c/10d)
- Bau `LICHT=1 MH_M=1 MH_H=1 MH_H2=1 MH_HS=1` + übliche Schalter (`SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A–D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json`, `haeuser_probe.py`), Zweig 010c252 (mit Ü1, Ü1b, Ü2a, Stand H bis Lauf 27; HF1-Probe MH_HF/MH_HFP aus). sha1 **ed8f3ce51da4**, 42,4 MB.
- Ladetest **ok** (`art/karte3/mittag-1012/ladetest.txt`, Blatt geprüft); `test/k3-spielrunde-welt.cjs` auf genau dieser Datei **ALLES GRÜN** (Fahndung 2 über Zeugen, Streife nach 80 s, Zugriff 84 s, abgeschüttelt 168 s; `spielrunde-welt.txt`).
- Projektordner: `AKTUELL_2026-12-10-1200_testfassung.html`, vorige umbenannt in `2026-12-10-0706_hauptspiel-raster-stadt-n1.html`; Anleitung `NEU_2026-12-10-1200_zum-testen.md` (Kopie `docs/plan/mittag-1012.md`); README nachgezogen.
- `erledigt_m` + M1b, N1, N2, Ü1, Ü1b, Ü2a; `erledigt_h` + HS (Spielrunde) nach 10d(3).
- Neu installiert in diesem Container: shapely, scipy, networkx, scikit-image, matplotlib (Bau brach sonst ab).
- **Bekannt für den Projektinhaber:** auf Polizisten schießen/schlagen geht noch nicht (Beamte sind kein Ziel – Strang H „Polizei als Ziel“).


## Stand Ü2a (Lauf M 10.12., 09:17–09:5x, Auftrag 2026-12-10-0919-ue2, Bauzettel `bauzettel-zeitsprung-mh.md`)
- **Zeitsprung-Regel im Fundament:** `fundament.js` (MH-M Ü2) `Welt.springe(sekunden)` – Uhr auf Ziel, je System einmal `springe(von, bis, welt)` (falls vorhanden), dann ein Schritt (Uhr Ziel + eine Runde wie vorher, W-Ü2-2). `Ereignisse.melde` nimmt `t` (Zeit des Geschehens); Grenze 200 je Spielminute des Geschehens (W-Ü2-1), Zählung bleibt eine Spielwoche.
- `wirtschaft.js` (MH-M Ü2): `lieferung_bestellt`/`lieferung_da` mit der Zeit ihrer Minute. **Die Flut kam aus der Wirtschaft, nicht aus `lieferwagen.js`** (LM42 korrigiert, LM59).
- Schlafen (`basis.js`) und Speichern (`spielstand.js`) gehen über `W.springe`. **Ü2b offen:** Taxi, Mitfahren, Bauen-Arbeit, Krankenhaus, Uhr-Taste, übrige Eigenwege; Befund: `wirtschaft.js` setzt seine Minute erst im ersten Schritt – ein Sprung als allererster Schritt überspringt die Zeit.
- Gegenproben anderer Tests auf die neue Stelle gesetzt (`k3-spielstand-mutationen.cjs` SP3/Befund 9, `k3-basis-mutationen.cjs` Schlafen) – LM60.
- Probe `dist/probe-m.html` sha1 9bc5aa968aad (`LICHT=1 MH_M=1 MH_H=1 MH_H2=1 MH_HS=1`, Ü1 + Ü1b + Ü2a, Stand H bis Lauf 26). Hauptfassung unverändert (baut die Mittagsfassung).
- **Für die Mittagsfassung (Lauf 10:17):** Ü2a ist im Zweig; der Bau nimmt es automatisch mit (kein eigener Schalter, Kernänderung). In `erledigt_m` erst nach der Mittagsfassung (10d).

## Gemessen (Ü2a)
- Node `test/k3-zeitsprung.cjs` ZS1–ZS6: Ausgangswert erste Fassung **1 von 6**, geschärfte Fassung auf altem Kern **2 von 6** (`art/karte3/ue2/zeitsprung-ausgangswert.txt`: 299 verworfen in 10 Tagessprüngen, 321 bei 3 Tagen am Stück); jetzt **6 von 6** (`zeitsprung-lauf.txt`: 0 verworfen, größte Minute 4); Gegenproben **4 von 4 rot** (`zeitsprung-gegenproben.txt`). ZS6 (Wirtschaft Sprung = Minutenweg) ist nur Wache, keine Aussage über Ü2a (zweiter Prüfer Befund 5).
- Alte Node-Tests nach Ü2a: fundament grün, basis 9/9, bauen 11/11, speicherweg 6/6, spielstand 6/6, stadtstand 5/5 (Gegenproben-Läufe siehe `art/karte3/ue2/alte-tests-nach-ue2a.txt`).
- Welt `test/k3-speicherweg-welt.cjs` auf der Probe **3 von 3** (Speichern im Browser über `springe`).
- Gegenproben anderer Tests: `k3-basis-mutationen.cjs` **27 von 27** (auch „Schlafen ohne Nachrechnen“ auf der neuen Stelle); `k3-spielstand-mutationen.cjs` und `k3-stadtstand-mutationen.cjs` bei Laufende noch nicht fertig – **nicht gemessen**.
- Ladetest auf der Probe 9bc5aa968aad **ok** (`ladetest-ue2a.txt`; zwei erste Läufe stürzten bei voller Speicherlast ab – 4 Gegenproben-Läufe gleichzeitig, nicht gewertet).
- Zweiter Prüfer: 7 Befunde, alle eingearbeitet oder vermerkt (Bauzettel Abschnitt Prüfung).
- Abnahme 09:5x: Anforderungen 1–3 erfüllt, 4 teilweise (Ü2b). Rot: Quellen-Check „zeitsprung“ (neu, nie abgeglichen), Startbefehl (derselbe Grund), Lesenachweis (Leseliste nicht ganz gelesen – F16, nicht nachgetragen), Übergabe-Pfade AKTUELL_… (vorbestehend).
- Quellen-Check „zeitsprung“ nicht bestanden (neues System, nie abgeglichen) – nicht umgangen. Startbefehl lief nach der Prüfung, vor dem Kern.
- Vor Ü2a gemessen (für die Mittagsfassung mit Ü1b): `k3-spielstand.cjs` 6/6, `k3-stadtstand.cjs` 5/5 (`alte-tests-nach-ue1b.txt`; Gegenproben-Lauf abgebrochen, Neulauf nach Ü2a).

## Stand Ü1b (Lauf M 10.12., 08:18–09:0x, Auftrag 2026-12-10-0818-ue1b, Bauzettel `bauzettel-speicherweg-mh.md` Abschnitt Ü1b)
- **Eigene Autos und Inventar im Spielstand:** `spielstand.js` (MH-M Ü1b) `teil_autos(AH)`, `teil_inventar(I, Im)`, angemeldet in `melde_kerne_an` (Node und Seite); `menue_schicht.js` übergibt AH, I, Im (Gegenprobe `?ue1bGegenprobe=seite`). Damit ist `fehlende({ streng: true })` leer – Ü1 ist vollständig.
- Wagen stehen nach dem Laden, wo sie standen (Lage, Zustand, Tuning, Farbe), sind einsteigbar, Bordsteinplatz gleich gesperrt; Wracks bleiben in der Garage; Kennungen laufen weiter (E3 nach E1, E2). Inventar: Getragenes, Beute, Tasche, Sturmhaube auf, Ablagen.
- „Nachgereicht“ (W-Ü1b-2): ein Stand von Ü1 ohne die zwei Teile lädt, Autos/Inventar leer. Zweites Laden in Runde 0 jetzt abgelehnt.
- Wahlen W-Ü1b-1…3, Lehren LM57–LM58. `autohaendler.js`, `inventar.js` unverändert. fal 0.
- **In `erledigt_m` (Ü1, Ü1b) erst nach der Mittagsfassung** (10d). Probe `dist/probe-m.html` sha1 29c6f1d155a9 (`MH_H2=1 MH_HS=1`, Stand H bis Lauf 25).

## Gemessen (Ü1b)
- Node `test/k3-speicherweg-b.cjs`: Ausgangswert **1 von 5**; nach Kern 5/5; neue Prüfungen aus dem zweiten Prüfer vor der Behebung **4 von 7** (`speicherweg-b-vor-befunden.txt`), jetzt **7 von 7** (`speicherweg-b-lauf.txt`); Gegenproben **10 von 10 rot**. Ü1-Test `k3-speicherweg.cjs` weiter 6/6.
- Welt `test/k3-speicherweg-b-welt.cjs` auf der Probe **3 von 3**, Gegenprobe `seite` rot. Der erste Welttest fand einen Fehler (geladenes Wrack: Lage `y: undefined`, nächster Stand unladbar) – Prüfung zuerst, dann behoben (LM58).
- Ladetest auf der Probe sha1 29c6f1d155a9: **ok** (`ladetest-ue1b.txt`).
- Alte Node-Tests `k3-spielstand.cjs` und `k3-stadtstand.cjs` nach Ü1b **nicht gemessen** (über 4,5 min, Zeitgrenze abgebrochen; `_frisch()` geändert – der Lauf um 10:17 lässt sie vor der Mittagsfassung im Hintergrund laufen). `k3-speicherweg.cjs` 6/6.
- Abnahme `2026-12-10-0818-ue1b` (09:0x): Anforderungen 1–3 erfüllt, 4 teilweise (Hauptfassung = Mittagsfassung). Rot: Quellen-Check „spielstand“, Startbefehl (derselbe Grund), Lesenachweis (ausbau-1127, verbindungen, erfahrungen, pruefer-vorlage nicht ganz gelesen – F16, nicht nachgetragen), Übergabe-Pfade AKTUELL_… (vorbestehend).
- Zweiter Prüfer: 9 Befunde – 1, 2, 4, 5, 7, 8, 9 behoben; 6 kein Fehler; **offen:** 3 (`inventar.js` `packe_beute` nimmt kg als Zeichenkette – Vorschlag `typeof kg === 'number'`, Okay nötig) und Lage eines Wagens gegen die Karte (nicht geprüft).
- Quellen-Check „spielstand“ weiter nicht bestanden (wie Ü1, nicht umgangen). Startbefehl lief erst nach dem Kern (08:3x) – Reihenfolge falsch, vermerkt.

## Fragen an den Projektinhaber (Ü1b)
- Sollen eigene Wagen nach dem Laden dort stehen, wo du sie abgestellt hast (gebaut), oder alle beim Händler/in einer Garage am Kesselhaus?

## Stand Ü1 (Lauf M 10.12., 07:19–08:xx, Auftrag 2026-12-10-0719-ue1, Bauzettel `bauzettel-speicherweg-mh.md`)
- **Ein Speicherweg:** `spielstand.js` Fassung 5 mit Anmeldung (`anmelden`, `anmelden_kern`, `abmelden`, `angemeldet`, `fehlende`) und Block `zusatz`. Angemeldet: **Leben** (Lebenspunkte, satt, Krankenhaus – neu `zustand_*` in `leben.js`), **Kesselhaus**, **Growhaus**, **Bauen** (`zustand_pruefe` herausgelöst), **Fortschritt** (`teil_statistik`), **Waffen und Munition** (`teil_waffen`: Besitz in Polizei II, Munition in schuss.js – vorher gar nicht gespeichert). Eine Stelle für Node und Seite: `melde_kerne_an` (gesamt_c.js bzw. menue_schicht.js).
- Laden prüft jeden Teil vor dem Schreiben, Siegel deckt `zusatz`; Fassung 4 lädt weiter, alte Seiten übernehmen Kesselhaus/Growhaus/Bauen/Fortschritt einmal aus der Seite (W-Ü1-2, Befund 6).
- Menü-Schicht: Seite ohne Teilzustände; Probe A11 „Laden (Seite neu)“ wartet, bis die Kerne angemeldet sind (Befund 1).
- **In `erledigt_m` erst nach der Mittagsfassung** (10d). Probe `dist/probe-m.html` (mit `MH_H2=1 MH_HS=1`, Stand H bis Lauf 24). Die Hauptfassung baut der Lauf um 10:17 (Mittagsfassung) – dann mit Ü1.
- **Offen (zweiter Prüfer Befund 3, nächstes Paket Ü1b):** eigene Autos (`autohaendler.js` besitz) und Getragenes/Abgelegtes (`inventar.js`) stehen noch in keinem Spielstand; `fehlende({ streng: true })` nennt sie (`SP.OFFEN`). Waffe in der Hand wird nicht gespeichert (Start mit Faust).

## Gemessen (Ü1)
- Node `test/k3-speicherweg.cjs` SW1–SW6: Ausgangswert **1 von 6** (`art/karte3/ue1/speicherweg-ausgangswert.txt`; SW5 war ohne Aussage grün), jetzt **6 von 6** (`speicherweg-lauf.txt`); Gegenproben leben_fehlt, satt, siegel, halb, alt, waffen **6 von 6 rot**.
- Alte Node-Tests nach Ü1 (ohne Gegenproben-Nachlauf): spielstand 6/6 (Soll Fassung 5), stadtstand 5/5, basis 9/9, growhaus 10/10, bauen 11/11, statistik 7/7, menue 7/7. Gegenproben-Läufe von spielstand/stadtstand **nicht gemessen** (Zeit).
- Welt auf `dist/probe-m.html`: `test/k3-speicherweg-welt.cjs` **3 von 3** (angemeldet 6 Teile, `fehlende()` leer, Seite ohne Teilzustände, Laden mit Neuladen: Leben 57, satt, Bargeld, Kesselhaus, Growhaus, Bauen gleich – `art/karte3/ue1/speicherweg-welt.txt`); Gegenprobe `seite` 0/3 rot; Fortschritt-Welttest 7/7 (`statistik-welt-ue1.txt`); Ladetest ok (`ladetest.txt`). Welttests Kesselhaus/Growhaus/Bauen umgestellt (lesen `staende[nr].zusatz`), **nicht gelaufen** (je 4–8 min).
- Quellen-Check „spielstand“ nicht bestanden (`erfahrungen.md` geändert: nur Stand-Tabelle Abschnitt 23, gelesen); `--abgeglichen` in diesem Lauf verweigert – nicht umgangen.
- Zweiter Prüfer: 11 Befunde – 1, 2 (Probe statt Hauptfassung, Hauptfassung 10:17), 4, 5 (tote Verweise; `menue.js` liest alte Seiten weiter, absichtlich), 6, 7, 8, 10 behoben; 3 teilweise (Waffen ja, Autos/Inventar offen); 9 offen (Basis prüft „Waffe zugleich im Lager und in der Hand“ beim Laden nicht – erst wichtig mit Inventar); 11 teilweise (Welttest mit Gegenprobe seite).

## Abnahme (Ü1)
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-10-0719-ue1`: Anforderungen 1–3 erfüllt, 4 teilweise (Hauptfassung baut die Mittagsfassung). Rot: Quellen-Check „spielstand“ (verweigert, s. o.); **Startbefehl** – mein Stempel von 07:2x ging verloren, weil ich `docs/plan/start.json` (gemeinsam mit H) vor dem Commit zurückgesetzt habe (LM54; nicht nachträglich neu gestempelt); Lesenachweis der Leseliste (nur Änderung von erfahrungen.md, verbindungen Grundsatz 9 und pruefer-vorlage gelesen – nicht nachgetragen, F16); Übergabe-Pfade AKTUELL_… (Projektordner, vorbestehend).

## Sprungpunkte (Ü1)
- Keine neuen Orte: Speichern wie bisher „Test: Kesselhaus – Bett (Schlafen, Speichern)“ und „Test: Menü – Speichern als Seite“; danach Esc → Laden.


## Stand N1/N2
- **N1 und N2 gebaut und abgelegt** (Lauf M 10.12., 06:18–07:0x, Auftrag 2026-12-10-0618-n1, Bauzettel `bauzettel-leute-mh.md`). In `erledigt_m` erst, wenn sie in der Mittagsfassung 12:00 spielbar sind (10d).
  - **N2 Ursache:** `welt_motor.html` Z. 457 zeichnet jeden Passanten mit `figur()` der Spielfigur; `luft`, `rennt`, `vy` wurden nicht umgesetzt → beim Springen sprangen alle 13 Leute im Bild mit. Z. 395: Ich-Sicht ließ alle Figuren weg. Behoben als Haken beim Bau (`welt3.py` Block „MH-M N1 Haken“, try/finally), Motor-Datei unverändert. Liegt nicht in H-Code.
  - **N1:** `tools/karte3/leute_bunt.js` – Kleidung oben/unten, Ärmel, Haut, Größe, Breite je Person nach Gruppe von NPC I (W-N1-1); Beamte zu Fuß beim Zugriff (zwei je Einheit, grüne Jacke, beige Hose, W-N1-2/3); Streifenwagen grün mit weißem Dach.
  - Sprungpunkt „Test: Leute – verschieden, Polizei zu Fuß“ (Neu zum Testen, Markt).
- **Hauptfassung** sha1 **bf595de90188** (`LICHT=1 MH_M=1 MH_H=1 MH_H2=1 MH_HS=1` + übliche Schalter, mit Stand H Lauf 23 bis f90624c) als AKTUELL_2026-12-10; vorige (Spielrunde) umbenannt in `2026-12-10-0545_hauptspiel-raster-stadt-spielrunde.html`; README nachgezogen.
- **Für H:** Beamte zu Fuß sind nur Figuren aus `__k3leuteZu` (Liste `window.__leute`, Feld `pol: 1`) – „Polizei als Ziel“ kann dort ansetzen.

## Gemessen (N1/N2)
- Welttest `test/k3-leute-welt.cjs` SP0–SP4 (am Zeichnen gemessen: Hüllen um figur/zustand/puppe, Farben je Teil über Haken `__n1dq`): Ausgangswert auf 8201f2a02025 **1 von 5** (`art/karte3/n1/leute-welt-ausgangswert.txt`); jetzt **5 von 5** (`leute-welt.txt`: 13 Leute → 10 Erscheinungen, Ich-Sicht 13 gezeichnet, 2 Beamte gezeichnet, Wagen grün mit Dach); Gegenproben `spiegel` SP1 rot, `gleich` SP3 rot; Ladetest ok. Bilder `vorher.jpg`/`nachher.jpg`.
- Zweiter Prüfer: 7 Befunde, 1–5 und 7 eingearbeitet; offen: SP4 setzt Zugriff von Hand (echter Ablauf in SR6/SR7 von H), Breite dehnt in der Seitenansicht die Schrittweite (Spanne verkleinert).
- Abnahme (07:0x): Anforderungen 1–3 erfüllt. Rot: Quellen-Check „npc“ und Lesenachweis (Leseliste in diesem Lauf nicht ganz gelesen – nicht umgangen, F16); Übergabe-Pfade AKTUELL_… (Projektordner, vorbestehend).
- fal-Bilder: 0.

## Fragen an den Projektinhaber (N1)
- Passen die Kleiderfarben je Gruppe und die grüne Polizei (W-N1-1/2)? Sollen Köpfe/Kleidung als gezeichnete Bilder kommen (fal, bis 5 – z. B. 3 Köpfe, Polizeiuniform, Trainingsanzug)?

## Nächstes
- 10:17: Mittagsfassung (strang-lauf.md 10c/10d) mit allen fertigen Paketen (`MH_HS=1`, N1/N2, M1b, **Ü1**), danach Ü1b (Autos, Inventar im Spielstand), Ü2, Ü3, M1c.

## Stand M1b
- **M1b gebaut und abgelegt** (Lauf M 10.12., 03:18–05:0x, Auftrag 2026-12-10-0319-m1b, Bauzettel `bauzettel-aktionen-mh.md` Abschnitt 10; Wunsch 10.12., 01:52). In `erledigt_m` erst, wenn es in der Mittagsfassung 12:00 spielbar ist (strang-lauf.md 10d).
  - Neu `src/k3/machbar.js` (`K3.Machbar3`): je Handlung „geht jetzt?“ an Feldern und reinen Prüfungen der Kerne (Bargeld, Konto, offen, Ding dabei, Lager voll, läuft schon, Gewahrsam …), ändert nichts (LM51). `aktionen.js` (MH-M M1b-10): `warum_nicht()`, `angebote_machbar()`. `autoklau.js` (MH-M M1b): Wagensuche als reine `kandidat()` herausgelöst (gleichwertig, zweiter Prüfer).
  - Schicht `aktionen_schicht.js` (M1b-10): Hinweis [E] und Menü L nur Machbares, erstes machbares Ziel; Auswahlzeilen nur, wenn sie gehen; Gegenprobe `?aktionenGegenprobe=machbar` = altes Menü. Am Kiosk 19 statt 59 Einträge.
  - Sprungpunkt „Test: Aktion – nur Machbares“ (Neu zum Testen, am Kiosk).
  - Wahlen W-M1b-1 bis 5 (`wahlen-m.md`), Lehren LM50–LM52.
- **Hauptfassung** sha1 **1aa733d0367d** als AKTUELL_2026-12-10 (F2-Stand daneben als `2026-12-10-0441_hauptspiel-raster-stadt-f2.html`), `dist/der-block-spiel-raster-stadt.html`; README und Nachtrag in `NEU_2026-12-09_zum-testen.md`. Schalter H der Spielrunde (MH_HS, Lauf H 21) nicht drin.
- **Davor F2** (Lenkrad doppelt, 02:18–03:2x): Einzelheiten in der git-Fassung dieses Kurzstands vor M1b.
- **Noch umzusetzen aus den Antworten 10.12., 01:49** (entscheidungen.md): Schlafen heilt; Start mit etwas Kleingeld; Baustoff klauen auch auf Baustellen in der Stadt; Laternen gelbes Natriumlicht; Nebenstraßen-Namen erst beim Hineinzoomen; K3-Bauteile als Bilder und fest. **Reihenfolge jetzt:** N1 (verschiedene Leute und Polizei), N2, dann Ü1–Ü3, M1c (strang-lauf.md 10d).
- **Bau nur nacheinander** (LM47).

## Gemessen (M1b)
- Node `test/k3-machbar.cjs` MB1–MB5 an 46 Zuständen (17 Orte × arm/voll, Nacht, eigener Betrieb/Wohnung, Unterschlupf, Lager voll, Gewahrsam, Stand leer, Straße nachts): **5 von 5** (`art/karte3/m1b/machbar-lauf.txt`); Ausgangswert ohne Filter **3 von 5** rot (`machbar-ausgangswert.txt`); Gegenproben streng, waffe, aus, musik, kuendigen, bus, geld **7 von 7 rot** (`machbar-gegenprobe-*.txt`, `machbar-gegenproben-alle.txt`). Die Lagedaten D las der Schlusslauf noch aus der H2-Fassung (gleiche Karte, nur Sprungpunkte anders).
- Welt `test/k3-machbar-welt.cjs` MW0–MW3: Ausgangswert auf c1c4eda025b5 rot, auf 1aa733d0367d grün, Gegenprobe rot (`machbar-welt*.txt`); Ladetest ok (`ladetest.txt`).
- Alter Welttest der Schicht `test/k3-aktionen-welt.cjs` umgestellt (LM50: Soll = machbare Angebote des Kerns; AW1 mit Basis/Growhaus/Bauen; Node-Welt mit deren Kernen und demselben Bargeld): **5 von 8** (`aktionen-welt-m1b.txt`). Die drei roten sind **schon auf der F2-Fassung rot** (Basislauf mit dem alten Test: 4 von 8, `aktionen-welt-alt-auf-f2.txt`), nicht von M1b – siehe Befunde. Gegenproben hinweis → AW3 rot, menue → AW5 rot (`aktionen-welt-gegenproben-m1b.txt`); ort/variante nicht gelaufen (AW2/AW7 schon vorher rot, also ohne Aussage).
- Zweiter Prüfer (Unteragent): 8 Befunde – 1–4, 8 behoben, 5 als Wahl W-M1b-2, 6 und 7 durch mehr Zustände und MW2 über alle weggelassenen Handlungen.

## Befunde für den Projektinhaber (nicht von M1b, nicht behoben – Okay nötig)
1. **Geldautomat-Sprungpunkte daneben:** „Test: Aktion – Geldautomat“ und „– Betrag am Geldautomaten“ liegen 4,9 m vom Automaten GA-L376, Reichweite `geld.js` `nah: 3`. Ursache: H1d (09.12., 12:59, `dinge_lage.py`) legte die Automaten neben die Tür; `welt3.py` (Blöcke MH-M M1c, Zeile 2184, und U1b, Zeile 2218) setzt den Sprungpunkt auf `tuer`. Vorschlag: Sprungpunkt auf `x/y` des Automaten (aus `D.k3g.automaten`). Okay?
2. **Meldung nach E zu kurz** (AW4): gemessen 10.12., 05:4x auf 1aa733d0367d (`/tmp`-Probe, nichts geändert): E an der Telefonzelle → „Taxi rufen (Telefonzelle): ok“ steht in `#azMeld`, ist aber nach 0,4–0,5 s weg, **während E noch gehalten wird**, und die Meldungsliste der Anzeige ist dann leer (gewollt: 3 s, `aktionen_schicht.js` `S.melde(t, 3)`). Direkt über `__aktionen().tue('taxi_rufen')` bleibt sie stehen. Ursache bis zur Codezeile **noch nicht gefunden**: `anzeige.js` löscht nur über `bis` (Echtzeit `performance.now`), `setze_zustand` ruft niemand – nächster Verdacht: eine Schicht, die auf gehaltenes E reagiert und die Anzeige neu anlegt.
   - Zu Befund 1: Die Koordination bat 10.12., 05:30, beide Sprungpunkte innerhalb von 3 m an den Automaten zu setzen. Das ist eine Codeänderung (`welt3.py`) – nach Regel 3 braucht sie das Okay des Projektinhabers selbst; die Bitte der Koordination ersetzt es nicht. Nicht gebaut, Vorschlag steht.

## Fragen an den Projektinhaber
- Passt „nur Machbares“ so, oder sollen abgelehnte Handlungen grau mit Grund dastehen (z. B. „Betrieb kaufen – [zu wenig Geld]“)? Gebaut ist: ganz weg (Wunsch-Wortlaut).

## Stand K3b
- **K3b fertig, K3 damit fertig** (Lauf M 10.12., 00:19–01:5x, Auftrag 2026-12-10-0019-k3b, Bauzettel `bauzettel-bauen-mh.md` Abschnitt 8): Bausystem in der Spieldatei.
  - Schicht `tools/karte3/bau_schicht.js` (nach dem Growhaus, vor der Menü-Schicht; Kern als letztes System `bauen`); `D.bau` aus `art/karte3/bauplaetze.json` (welt3.py MH-M K3b, keine Kartenänderung).
  - Kästen auf den Bauplätzen (Haken `__bauZeichne` vor dem Wagen-Durchgang, eigener Puffer): Baugrube dunkel/eingesenkt, Rohbau grau mit Anteil der Höhe, fertig in Farbe des Bauteils; B4/B5 (Karte trägt Stufe 1) erst ab Stufe 2 (W-K3b-2). Keine Kollision, keine Bilder.
  - Tafel rechts oben am Bauplatz und am Hof; Meldungen aus den Zählern des Kerns (nach Laden/Sprung neu angesetzt).
  - Menü L: Bauteil aus dem Katalog (nur mit genug Baustoff), Mengen für Liefern/Abholen bis Hof-/Ladungsgrenze und Bargeld (W-K3b-3). Zustand `bau` in der Seite (W-K3b-4).
  - **Fehler gefunden und behoben (LM45):** nach dem Schmieren war jeder Spielstand in einer frischen Welt unladbar („kaputt:stadt.geld“, Topf `person:amt` entsteht erst beim Schmieren) – `spielstand.js` MH-M K3b lässt ihn beim Laden entstehen bzw. fehlen.
  - Sprungpunkte (Neu zum Testen): „Test: Bauen – Bauplatz (anfangen und arbeiten)“, „– Baustoff im Baumarkt“, „– Amt (Brief und Schmieren)“.
- **Befund für den Projektinhaber (LM42, weiter offen):** nach Zeitsprüngen verwirft `fundament.js` Ereignisse (über 200 je Spielminute, `lieferwagen.js`); bauen.js umgeht es mit einem Ausgang.
- Davor: K3a (Kern, Bauplätze, Handlungen; Node 11/11, Gegenproben 53/53), K2 (Growhaus), K1 (Kesselhaus) – Einzelheiten in der git-Fassung dieses Kurzstands vor K3b.

## Gemessen (K3b)
- Welttest `test/k3-bauen-welt.cjs` (BW0–BW7, ~8 min, `?menue=1`): Ausgangswert auf der Hauptfassung vor K3b **0 von 8** (`art/karte3/bauen-welt-ausgangswert.txt`); jetzt **8 von 8** (`bauen-welt.txt`); Gegenproben letztes, varianten, tafel, zeichnen, stufe, menge, seite, laden **8 von 8** rot (`bauen-welt-gegenproben.txt`; ein erster Durchgang mit drei Läufen gleichzeitig stürzte ab – nicht gewertet).
- Node: `k3-bauen.cjs` 11/11; `k3-spielstand.cjs` SP1–SP6 grün nach der Änderung; deren Gegenproben brach die Zeitgrenze ab – **nicht gemessen**.
- Zweiter Prüfer: 16 Befunde – eingearbeitet 1–5, 7–10, 12, 13 teilweise (Mengen, Auswahl gegen Baustoff/Geld); geprüft und offen siehe unten.
- fal-Bilder K: 0 von 5.

## Offen aus dem zweiten Prüfer K3b
- Befund 11: Gegenprobe „letztes“ benennt nur um (Reihenfolge selbst nicht verfälscht).
- Befund 13: Abholen im Transporter, Abladen, Klauen, Meldungen und die Tafel am Hof nicht im Welttest (Node BU2–BU4 decken den Kern).
- Befunde 15/16: Laden über die Probe A11 (Stand ohne Seite) setzt den Bau frisch, das Geld beim Amt bleibt – Geld und Bau können auseinanderlaufen (wie Basis und Growhaus, Befund 11 K2b).
- Befunde 7/8: Laden ohne Neuladen geht nur in einer frischen Welt (`spielstand.js` „nicht_frisch“); nach dem Spielen lehnt es ab, der Bau bleibt unberührt (BW6 misst es).

## Stand K1b
- **K1b fertig** (Lauf M 09.12., 18:19–19:4x, Auftrag 2026-12-09-1819-k1b, Bauzettel `bauzettel-basis-mh.md` Abschnitte 7–10): Kesselhaus als Basis in der Spieldatei. **K1 damit fertig** (K1c nicht nötig).
  - Anhängen: Node `gesamt_c.js` (Modul `BA`, letztes System) und Seite `tools/karte3/basis_schicht.js` (nach der Aktionsschicht, vor der Menü-Schicht; dieselbe Welt `T`, letztes System). Der Spielstand der Probe A11 hat eine eigene Teile-Tabelle → `T.Sp.T.Ba` wird mitgesetzt.
  - Höhe der Figur aus dem Motor (`steht`/`bodenY` + `sp.y`) vor und nach jedem Motorschritt → Bett nur auf der Empore (auch nicht von unten aus der Halle).
  - „Neues Spiel“ (Hauptmenü, auch `#menue-neu`) → drei Ladeblätter (Platzhalter des Kerns), Welt steht, weiter mit Enter/Leertaste/Klick, Esc = Pause; danach Bahnhofsvorplatz, 0 DM, Ziel Kesselhaus-Tür; beim Betreten Einstieg mit Hinweiszeile oben Mitte. Unter Automatisierung nur mit `?anfang=1` (W-K1b-1).
  - Tasten und Maus unter dem Blatt fängt `menue_frueh.js` (MH-M K1b) vor allen Schichten (LM38). Laden schließt das Blatt.
  - Menü L: Auswahl für Kleidung wechseln, Waffe ins/aus dem Lager, Ware 1/10/alles (an Lager- und Taschengrenze gekappt).
  - Basis-Zustand reist in der Seite des Menüs (`ba`, wie `stat`), nach jedem Laden zurückgeschrieben (W-K1b-5).
  - Kern nach dem zweiten Prüfer: Munition reist mit ins Lager, je Waffe ein Lagerplatz, Speichern im Kesselhaus nur am Bett (auch Pause) – `basis.js`, `spielstand.js`.
  - Sprungpunkte (Neu zum Testen): „Test: Kesselhaus – Bett (Schlafen, Speichern)“, „– Kleiderschrank“, „– Lager (Waffe und Ware)“, „– Neues Spiel (Anfang)“.
- **Hauptfassung** sha1 **883985d24dec** (`LICHT=1 MH_M=1 MH_H=1`, mit dem Stand von H bis Lauf H 13; ohne MH_H2) als AKTUELL_2026-12-09 im Projektordner; Abendfassung umbenannt in `2026-12-09-1740_hauptspiel-raster-stadt-abend.html`; README und Nachtrag in `NEU_2026-12-09_zum-testen.md`. Ladetest ok, Welttest 9/9 auf dieser Datei.
- **Abendfassung 09.12.** abgelegt um 17:42 (sha1 09295aec8c58, `abend-0912.md`). Ab jetzt baut jeder Bau der Hauptfassung mit `LICHT=1`.
- **Abendfassung 09.12. fertig** (Lauf M 09.12., 17:18–17:42, Auftrag 2026-12-09-1718-abend, strang-lauf.md Punkt 10): Hauptfassung mit F1, P, M1, U1, U1b, H1c, H1b, U2, U3a, H1d, U3b, U3c **und Licht** (seit dem Zusammenführen 16:18 im Zweig) – Bau `LICHT=1 MH_M=1 MH_H=1` (ohne MH_H2; K1a ohne Welt), sha1 **09295aec8c58**, 42 MB. Ladetest grün an allen 25 Stellen (`art/karte3/abend-0912-ladetest.txt`, Bilder geprüft: Licht und U-Schichten zusammen). „Neu zum Testen“ nur noch die Stellen von heute: die 10 „Test: Spiel – …“ vom 03.12. stehen in „Spielfassung (03.12.)“ (`welt3.py` MH-M Abend, W-Abend-1). Im Projektordner: AKTUELL_2026-12-09 (vorige Licht-Fassung umbenannt in `2026-12-09-1552_hauptspiel-raster-stadt-licht.html`), Abendliste `0-spielversionen/NEU_2026-12-09_zum-testen.md` (je System ein Absatz, Fragen beider Stränge, Bilder: keine neuen), README nachgezogen; Kopie `docs/plan/abend-0912.md`. `abend` = 2026-12-09 in `auto-lauf-mh.json`. **Ab jetzt baut jeder Bau der Hauptfassung mit `LICHT=1`.**
- **K1a fertig** (Lauf M 09.12., 16:19–17:3x, Auftrag 2026-12-09-1619-k1, Bauzettel `bauzettel-basis-mh.md`): Kesselhaus als Basis – Rechnung und Handlungen. **K1 geteilt:** K1a Kern (fertig), **K1b in der Welt** (nächster Lauf), K1c nur falls nötig.
  - Kern `src/k3/basis.js` (`K3.Basis3`, Klasse `Basis`, Stufe `folgen`, ohne Zufall): Ort aus `D.innen` (Umriss, Stellflächen, Ebene über `spieler.h`); **Anfang** `neues_spiel()` → knast → anwalt → schluessel → unterwegs (Figur am Bahnhofsvorplatz, Bargeld 0: Startgeld als Honorar an den Anwalt, W-K1-1; Ziel Kesselhaus-Tür) → Betreten = angekommen (Ereignis `basis_angekommen`); **Speichern** am Bett; **Schlafen** am Bett = Uhr +8 h (Sprung wie Taxi, ein Schritt danach); **Kleiderschrank** (Kleidung als Daten, alle je getragenen Kleidungen, auf `wohnen_frei`); **Lager** für Waffen und Ware an den 6 Lagerplätzen (Waffe bleibt in Polizei II als eine Wahrheit, Munition in schuss.js, Ware aus der Tasche von ware.js); **geführter Einstieg** kesselhaus → geld → einkauf → auto mit `[Hinweis …]`; Zustand als JSON (`zustand_lies/zustand_schreibe`, prüft alles, kaputt = nichts geändert).
  - Aktionsschicht `aktionen.js` (MH-M K1): Orte `kh_bett`, `kh_schrank`, `kh_lager`; Handlungen Schlafen, Speichern (Kesselhaus), Kleidung wechseln, Waffe/Ware ins Lager und heraus.
  - `spielstand.js` (MH-M K1): drinnen im Kesselhaus darf man speichern wie in der eigenen Wohnung (gilt auch für „Speichern“ im Pausenmenü, sobald K1b die Basis an die Welt hängt).
  - **Quellen-Check „basis“ nicht bestanden** (neues System, Register noch nie abgeglichen): die Bestätigung `--abgeglichen` war in diesem Lauf nicht möglich (Freigabe verweigert). Gelesen sind alle Docs der Leseliste außer `entscheidungen.md` ganz (dort die Abschnitte 11.11. 22:02/22:23/22:53, 18.11. 19:52). Nach strang-lauf.md 5 nicht umgangen – **der Projektinhaber oder ein späterer Lauf mit Freigabe bestätigt den Abgleich.**
- U3c, U3b, U3a, U2, U1b, U1: siehe git-Fassung dieses Kurzstands vor K3a.

## Gemessen (K1b)
- Welttest `test/k3-basis-welt.cjs` (KB0–KB8, ~4 min, `?menue=1&anfang=1`): Ausgangswert auf 09295aec8c58 **0 von 9** (`art/karte3/basis-welt-ausgangswert.txt`); jetzt **9 von 9** (`basis-welt.txt`, Bild `basis-welt.jpg`); Welt-Gegenproben hoehe, ziel, varianten, seite, blatt (`basis-welt-gegenproben.txt`).
- Node `test/k3-basis.cjs` 9 von 9 jetzt über `gesamt_c.js` (Gegenprobe ohne Basis in gesamt_c: 0 von 9); Gegenproben `k3-basis-mutationen.cjs` **27 von 27** (3 neue K1b; „Hand bleibt“ gestrichen, gleichwertig – LM37).
- Ladetest `test/karte3-lade.cjs` ok (`basis-ladetest.txt`); er springt mit `__sprung` an den Haken vorbei (Sprung-Zugaben der Schichten dort nicht sichtbar).
- Zweiter Prüfer: 16 Befunde – behoben 1–9, 11–16 (Kern, Schicht, Test); offen: Befund 10 teilweise (Höhe im Test über `steht` gesetzt, nicht durch Gehen; Höhe im Auto/anderen Häusern nicht gemessen). Der nachgeschärfte Welttest fand selbst noch einen Fehler (Klick am Blatt: `preventDefault` auf `pointerdown` schluckt `mousedown`).
- fal-Bilder K1: 0 von 5.

## Gemessen (K1a): siehe git-Fassung dieses Kurzstands vor K2b

## Gemessen (U3c)
- Node `node --max-old-space-size=6000 test/k3-statistik.cjs` (ST1–ST7, ~10 s, echte Welt aus D, ST5b echte Runde `Sp.speichere` → Seite → JSON → frische Welt → `Sp.lade`): Ausgangswert ohne Kern **0 von 7** (`art/karte3/statistik-ausgangswert.txt`), jetzt **7 von 7** (`statistik-lauf.txt`); Gegenproben `test/k3-statistik-mutationen.cjs` **21 von 21**, Vergleichslauf leer. Menü-Node 7/7.
- Welttest `test/k3-statistik-welt.cjs` (SW0–SW6, ~8 min, `?menue=1`): Ausgangswert auf 3130685ef4ab **0 von 7**; jetzt **7 von 7** (`statistik-welt.txt`, Bild `statistik-welt.jpg`): Werte = Kerne nach echtem Schuss, Speichern → Laden mit Neuladen, Laden an der Seite vorbei (Sp.lade wie A11), Hauptmenü → Laden ohne Neuladen; Welt-Gegenproben stat_seite, stat_laden, rad **3 von 3**. Ladetest ok (`statistik-ladetest.txt`).
- Zweiter Prüfer: 12 Befunde, eingearbeitet (Bauzettel); offen: Prüfung „Zähler fremder Leute bleiben 0“ (in der Node-Welt entstehen keine Leute – gemessen, wäre zahnlos), Speichern über die Handlung „Speichern“ nicht eigens im Welttest (dieselbe Hülle wie MW5). Lehren LM33–LM34.
- fal-Bilder U3c: 0 von 5.

## Gemessen (M1a, M1b, M1c, U1, U1b, U2, U3a, U3b: siehe git-Fassung dieses Kurzstands vor K1b; Offen M1a: Auto klauen überall angeboten, W-M1-4)

## Für jeden Lauf
- Projekt liegt unter `/home/user/theblock`; Tests verweisen auf `/home/claude/theblock` → `ln -sfn /home/user/theblock /home/claude/theblock`.
- Klon vertiefen (Wächter brauchen alte Commits, F78): `git fetch --filter=blob:none --unshallow origin claude/project-thread-u7fbq2`.
- `start.py` mit `TZ=Europe/Berlin` aufrufen (sonst Stempel in UTC, Abnahme sieht keinen Start nach dem Auftrag).
- Tests schreiben Ausgaben ins Projekt (`art/karte3/*probelauf*.json`, Bilder in `art/karte3/innen/`): vor dem Commit `git checkout -- art/karte3/` für alles, was nicht zum Paket gehört.

## Fragen an den Projektinhaber
00000000000000. (K3b) Bausystem im Spiel so lassen? Baustellen und Stufen als einfarbige Kästen auf den Bauplätzen, Tafel rechts oben, alles über L (W-K3b-1…6, Bild `art/karte3/bau-schulter.jpg`). Sollen Bauteile als gezeichnete Bilder kommen (fal, bis 5 – welche zuerst: Carport, Garage, Schuppen?) und sollen gebaute Teile fest sein (Kollision)?
0000000000000. (K3a) Bausystem so lassen? 7 Bauplätze am Kesselhaus, 8 Bauteile in 2–3 Stufen, Baustoff 10 DM je Einheit (liefern +25 DM nach einem Tag, selbst holen im Transporter, klauen nachts am Baumarkt), Arbeit 2 h je Handlung, Amt: Brief bei 30 % der fertigen Stufen, Strafe 500 DM oder Abriss, Schmieren 300 DM für 30 Tage (W-K3-1…11). Namen der Bauteile (Design). Soll man auch Baustellen in der Stadt bestehlen können (dafür bräuchte die Karte Baustellen als Ort)?
000000000000. (K2b) Growhaus im Spiel so lassen? Tafel rechts oben am Lagerplatz statt sichtbarer Töpfe (W-K2b-4/5); sollen Töpfe und Pflanzen als Kästen oder gezeichnete Bilder (fal, bis 5) in die Halle? Eine Ernte dauert 48–96 Spielstunden (1,5–3 echte Stunden, Schlafen spult 8 h vor) – zu lang?
00000000000. (K2a) Growhaus so lassen? Töpfe an den Lagerplätzen im Kesselhaus, Samen beim Hehler, Wasser in Flaschen aus dem Getränkeladen, 3 Sorten (48/72/96 Spielstunden, 4/6/9 Stück), Plattenspieler mit Tonträger ×1,25, Schoki 2 → 3 Stück (W-K2-1…11). Soll man mit Kunden zusammen rauchen (Weed Firm)? Namen der Sorten (Design).
0000000000. (K1b) Anfang in der Spieldatei so lassen? „Neues Spiel“ zeigt drei Papierblätter mit Platzhaltern, dann Bahnhof mit 0 DM und Ziel Kesselhaus; Einstieg als Zeile oben (W-K1b-1…6). Texte der Blätter und Hinweise fehlen (Design/Sprüche). Ladebilder als gezeichnete Bilder (fal, bis 5)?
000000000. (K1a) Anfang so lassen? Ladebilder Knast → Anwalt → Schlüssel (nur Platzhalter-Text), dann stehst du am Bahnhofsvorplatz mit 0 DM (die 50 DM Startgeld nimmt der Anwalt als Honorar) und gehst selbst zum Kesselhaus (W-K1-1). Schlafen = 8 Stunden ohne Heilung – soll Schlafen heilen? Kleiderschrank, Lager (Waffen und Ware, bis 200 Stück) und der Einstieg in vier Schritten (Kesselhaus, erstes Geld, erster Einkauf, erstes Auto): passt das? Texte der Ladebilder und Hinweise (Design, Sprüche) fehlen.
00000000. (U3c) Fortschritt so lassen? Eine Seite im Pausenmenü mit Ruf, Besitz, Sammelsachen und 18 Taten (W-U3c-1…7, Bild `art/karte3/statistik-welt.jpg`). „Leute getötet“ zählt Schuss, Molli und Granate zusammen, „Raubversuche“ zählt auch missglückte – eigene Zähler (nur Schusswaffe, nur geglückte Raube) brauchten eine kleine Änderung in nahkampf.js/npc2.js: gewünscht? Waffen und Ware stehen nur im Beutel, nicht unter Besitz – so lassen? Erfolge oder eine Prozentzahl „Stadt erledigt“ (Design)?
0000000. (U3b) Beutel auf Tab so lassen? Vier Reiter (Waffen, Währung, Sammlung, Stand), Klick nimmt die Waffe in die Hand, Spiel läuft weiter (W-U3b-1…8). Soll der Hinweis „Kontrolle am Ziel“ nur in 30 m Umkreis kommen (wie das Ereignis des Kerns, jetzt so) oder gleich nach dem Abholen? Beutel und Hörer als gezeichnete Bilder (fal, bis 5)?
000000. (U3a) Stadtplan so lassen? Alle Läden als Emailleschilder in 8 Farbgruppen, Filter je Gruppe, Ping per Rechtsklick 60 s (W-U3a-1…7). In der Grundansicht stehen alle 357 Straßennamen – viele heißen „<Viertel>, Nebenstraße N“, das wirkt voll (Bild `art/karte3/karte-welt/karte-welt-plan.jpg`): Nebenstraßen erst beim Hineinzoomen? Schilder als gezeichnete Bilder (fal, bis 5)?
00000. (U2) Anzeige so lassen? Geld nur kurz bei Änderung, I = Portemonnaie, Z/Y = Blick aufs Handgelenk, kleine Hilfe oben links mit den Tasten (W-U2-1…7). Uhr und Börse als gezeichnete Bilder (fal, bis 5), und soll die Figur dabei den Arm heben?
0000. (U1b) Betragsmenü so lassen (Enter führt aus, Start 100 DM bzw. „alles“, Waschen/Bestechen fest, kein Eintippen; W-U1b-1…3)?
000. (U1) Start im Hauptmenü, Esc = Pause, Speichern nur in der eigenen Wohnung (bis das Kesselhaus kommt), 4 ladbare Seiten, alle Reste am Rand (W-U1-1…9) – so lassen? Aussehen nur als Platzhalter (Papier, keine Bilder) – sollen Bilder kommen (fal, bis 5)?
00. (M1c) beantwortet 09.12., 09:41: Taste E bleibt so (W-M1-9); Beträge über ein einfaches Menü zum Anpassen (→ U1b).
1. **Beantwortet 09.12., 09:41: Ja** (entscheidungen.md) – Wächter: `welt_motor.html` und alte Hauptspieldatei in den Bezugsstand `test/k3-stand-gesamt.json` aufnehmen (gleich streng, neuer Bezug)?
2. **Beantwortet 09.12., 09:41: Ja** – Fahrtest Teil 4: Schaden der Probe für diesen Teil abschalten (Regel im Spiel bleibt)?
3. **Beantwortet 09.12., 09:41: Ja** – Testzahlen an die Daten von D aus den Daten zählen (Vorschlag 6.6)?

## Sprungpunkte
- F2: „Test: Fahren – Ich-Sicht (ein Lenkrad)“ (Neu zum Testen).
- K3b: „Test: Bauen – Bauplatz (anfangen und arbeiten)“, „Test: Bauen – Baustoff im Baumarkt“, „Test: Bauen – Amt (Brief und Schmieren)“ (Neu zum Testen).
- K3a: keine (nur Node).
- K1b: „Test: Kesselhaus – Bett (Schlafen, Speichern)“, „Test: Kesselhaus – Kleiderschrank“, „Test: Kesselhaus – Lager (Waffe und Ware)“, „Test: Kesselhaus – Neues Spiel (Anfang)“ (Neu zum Testen); „Neues Spiel“ im Hauptmenü.
- U3c: „Test: Fortschritt – Seite im Pausenmenü“ (Neu zum Testen).
- U3b: „Test: Beutel – Waffen und Ausrüstung“, „Test: Telefon – klingelnde Zelle“ (Neu zum Testen).
- U3a: „Test: Karte – Stadtplan und Ping“ (Neu zum Testen).
- U2: „Test: Anzeige – Geld, Uhr und Portemonnaie“, „Test: Anzeige – Waffe und Fahndung“ (Neu zum Testen).
- U1b: „Test: Aktion – Betrag am Geldautomaten“ (Neu zum Testen).
- U1: „Test: Menü – Pause und Einstellungen“, „Test: Menü – Speichern als Seite“ (Neu zum Testen). Das Hauptmenü erscheint beim Öffnen der Datei.
- M1c: „Test: Aktion – Kiosk / Geldautomat / Telefonzelle / Bushalt / Waffenhändler / Imbiss“.

## Abnahme
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-10-0218-f2` (03:2x): Anforderungen 1–3 erfüllt. Rot: Quellen-Check aller Systeme (fremd: verkehr, karte …); Lesenachweis für re3-studie, gta2-studie, verbindungen, vorbilder (in diesem Lauf nicht gelesen, nur Register-Abgleich der Änderung – nicht nachgetragen, F16); Übergabe-Pfade AKTUELL_… (Projektordner).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-10-0019-k3b` (10.12., 01:4x): Anforderungen 1–3 erfüllt (K3a Anforderung 4 jetzt erfüllt). Rot nur fremd: Quellen-Check „verkehr“ (`erfahrungen.md`); Start des Auftrags H2b3 (Lauf H fertig, Stempel jetzt von M); Übergabe-Pfade AKTUELL_… (Projektordner). Quellen „bauen“ bestanden.
- K3b: Hauptfassung sha1 **eb236aa2d41b** (`LICHT=1 MH_M=1 MH_H=1`, mit dem Stand von H bis Lauf H 18) als AKTUELL_2026-12-10 im Projektordner; K2b-Stand umbenannt in `2026-12-09-2310_hauptspiel-raster-stadt-k2b.html`; README und Nachtrag in `NEU_2026-12-09_zum-testen.md`. Ladetest ok, Welttest 8/8 auf eb236aa2d41b-Vorstufe 6ce67f1ff3f9 (danach nur der Blick des Sprungpunkts B1 gedreht – vorher stand die Kamera im Carport; Ladetest auf eb236aa2d41b ok).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-2319-k3` (10.12., 00:1x): Anforderungen 1–3 erfüllt, 4 (K3 als Ganzes) teilweise. Rot nur fremd: Quellen-Check „verkehr“ (`erfahrungen.md`); Übergabe-Pfade AKTUELL_… (Projektordner). Quellen „bauen“ abgeglichen (Leseliste ganz gelesen).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-2217-k2b` (23:1x): Anforderungen 1–3 erfüllt. Rot: Quellen-Check aller Systeme (fremd, „verkehr“; „growhaus“ selbst bestanden); Lesenachweis für mechaniken-plan.md, geplant-nicht-im-plan.md, immobilien.md, mehrspieler.md (in diesem Lauf nur abschnittsweise gelesen – nicht nachgetragen, F16); Übergabe-Pfade AKTUELL_… (Projektordner).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-2018-k2` (21:2x): Anforderungen 1–3 erfüllt. Rot nur fremd: Quellen-Check „verkehr“ (`erfahrungen.md`); Start und Lesenachweis des laufenden H-Auftrags h2a (20:49); Übergabe-Pfade AKTUELL_… (Projektordner). Quellen „growhaus“ abgeglichen (Leseliste ganz gelesen, LM36). `start.json` danach auf den Stempel von H (h2a) zurückgesetzt. Prüfung der Aktionsschicht `k3-aktionen.cjs` A1–A8 grün mit K2 (ihre 33 Gegenproben nicht abgewartet – nicht gemessen).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1819-k1b` (19:4x): Anforderungen 1–3 erfüllt. Rot: Quellen-Check (basis wartet weiter auf den Abgleich durch den Projektinhaber oder einen Lauf, der die Leseliste ganz liest – nicht umgangen); Übergabe-Pfade AKTUELL_… (Projektordner, nicht im Repository). `start.json` danach auf den Stempel von H (h2a) zurückgesetzt.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1718-abend` (17:42): Anforderungen 1–2 erfüllt; Pflichtfragen und Lesenachweis belegt. Rot nur fremd: Quellen-Check aller Systeme (verkehr, basis – basis wartet weiter auf den Abgleich); Übergabe-Pfade `0-spielversionen/AKTUELL_…` (liegen im Projektordner, nicht im Repository).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1619-k1` (17:17): Anforderungen 1–3 erfüllt. Rot: Quellen-Check „basis“ (neues System, Bestätigung `--abgeglichen` in diesem Lauf verweigert – nicht umgangen, LM36) und damit „Startbefehl“; fremd: Übergabe-Pfad AKTUELL_2026-12-07.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1519-u3c` (16:00): Anforderungen 1–3 erfüllt. Rot nur fremde Daueranforderungen: Quellen-Check „verkehr“ (`erfahrungen.md`); Übergabe-Pfad AKTUELL_2026-12-07. Fremde Welttests nach U3c auf der neuen Fassung: Menü 8/8, Beutel 8/8.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1418-u3b` (15:2x): Anforderungen 1–3 erfüllt. Rot nur fremde Daueranforderungen: Quellen-Check „verkehr“ (`erfahrungen.md`); Übergabe-Pfad AKTUELL_2026-12-07. Quellen „menue“ nach Lesen der H-Änderung an mechaniken-plan.md (H1d fertig, Hinweis schwebende Kästen) abgeglichen.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1318-u3a` (13:58): Anforderungen 1–3 erfüllt. Rot nur Daueranforderungen: Quellen-Check aller Systeme („verkehr“, fremd); Übergabe-Pfad AKTUELL_2026-12-07 und „Aufträge von heute in uebergabe.md“ (gemeinsame Übergabe, bekannt). Quellen „menue“ nach Lesen der H-Änderung an mechaniken-plan.md (H1d, Hinweis „Dinge erkennbar“) abgeglichen.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1119-u2` (12:1x): Anforderungen 1–3 erfüllt. Rot nur fremde Daueranforderungen (Quellen-Check „verkehr“; Übergabe-Pfad AKTUELL_2026-12-07; Start und Lesenachweis des laufenden H-Auftrags H2 – `start.json` danach auf den Stempel von H zurückgesetzt).
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-1019-u1b` (11:12): Anforderungen 1–3 erfüllt. Rot nur fremde Daueranforderungen (Quellen-Check „verkehr“: `erfahrungen.md` seit Abgleich geändert; Übergabe-Pfad AKTUELL_2026-12-07; Start und Lesenachweis des laufenden Auftrags H1b).
- U1b: Hauptfassung sha1 0886a10a4b9c (F1, P, M1, U1, H1c, U1b) als AKTUELL_2026-12-09 im Projekt, H1c-Stand umbenannt in `2026-12-09-1040_hauptspiel-raster-stadt-h1c.html`, README nachgezogen.
- Gemeinsamer Startstempel `docs/plan/start.json` gilt für beide Stränge (eine Datei, ein Stempel): beim Zusammenführen zählt der jüngste; vor der eigenen Abnahme `start.py` noch einmal laufen lassen, danach den Stempel des laufenden anderen Laufs nicht überschreiben.
- `TZ=Europe/Berlin python3 tools/abnahme.py 2026-12-09-0818-u1` (09:19): Anforderungen 1–4 erfüllt. Rot nur die zwei bekannten fremden Daueranforderungen (Quellen-Check „verkehr“: `erfahrungen.md` seit Abgleich geändert; Übergabe-Pfad AKTUELL_2026-12-07).
- Hauptfassung sha1 0593f6da03b0 im Projekt als AKTUELL_2026-12-09 (M1-Stand umbenannt in `2026-12-09-0757_hauptspiel-raster-stadt-m1.html`), README nachgezogen.

## Nächstes Paket
- **M1b** Aktionsmenü aufräumen (nur Machbares), dann **M1c** Dev-Menü (Wünsche 10.12., 01:52), dann die Antworten 01:49, dann **K4**, M2, M17, M18 …

- Hinweis von H (09.12., 13:39, `befund-dinge-tueren.md`): Dinge (Tonne, Container, Automat) sind einfarbige Kästen – Darstellung gehört zu Strang M (U oder M10); als Reserve notiert.
- Bau in einen eigenen, leeren Ordner – der Bau leert ihn (LM20). Bau der Hauptfassung (rund 75 s): `env LICHT=1 MH_M=1 MH_H=1 SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <ordner> --aus <datei>`.

## Licht (Paket L, 09.12., Auftrag 2026-12-09-1348-licht)
- Die Hauptfassung wird mit `LICHT=1` gebaut (Sonne, Schatten als Schraffur, Laternen, Fenster, Morgenhimmel; Schalter und Abschnitt MH-L in `welt3.py`). Ohne `LICHT=1` fällt das Licht beim nächsten Bau wieder heraus. Prüfung `node test/k3-licht-welt.cjs <datei>` (LI1–LI8, rund 25 min) und `node test/k3-licht.cjs`. Gemeinsame Haken: `__lichtKey` in `haus_innen_schicht.js` (Fassaden nah, über Ersetzung in welt3.py) und das Glas `P_GLAS` (H1b) – wer dort Zeilen ändert, muss die Ersetzung in MH-L mitziehen (der Bau bricht sonst mit „Licht: Stelle im Motor nicht genau einmal gefunden“ ab).
