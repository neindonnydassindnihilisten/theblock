# Kurzstand Strang M (Stand 10.12.2026, 12:4x – Ü3a gebaut und geprüft auf der Probe; nächstes: Störliste des Projektinhabers, sonst Ü2c / M1c)

## Stand Ü3a (Lauf M 10.12., 11:18–12:4x, Auftrag 2026-12-10-1140-ue3, Bauzettel `bauzettel-waren-mh.md`)
- **Eine Tabelle:** `daten/wirtschaft.json` – Preise je Ware in `arten.*.waren` (einzige Preisstelle), neu Block `wirkung` je Warenname. Je Ware ein Eintrag (Wunsch 03:26): Kleidungsladen Pullover 49, Jeans 89, Windjacke 79, T-Shirt 19,90, Lederjacke 249 DM; Imbiss Döner 5, Currywurst 3,50, Pommes 2,50, Cola 2 DM; jedes Essen eigenes Leben/Sattzeit (W-Ü3-1…6).
- **Ein Kauf:** neuer Kern `src/k3/waren.js` (`K3.Waren3`: darf → Wirtschaft bucht → wirkt). Theke (`laden_theke.js`, MH-M Ü3) und die Aktionen Essen, Neue Kleidung kaufen, Verband kaufen (`aktionen.js`, `machbar.js`) rufen ihn; Menü L zeigt je Ware eine Zeile mit Preis. `leben.js`/`polizei2.js`: `ware_darf_frage` (ohne Zähler), Leben/Sattzeit aus der Tabelle.
- **Spielstand:** Name je Ware; Stände von vorher laden weiter (`spielstand.js` MH-M Ü3, W-Ü3-5).
- Probe `dist/probe-m.html` sha1 **2cbb9fbac19a**, Ladetest ok. Hauptfassung unverändert (Mittagsfassung ed8f3ce51da4) – Ü3 kommt ohne Schalter mit dem nächsten Bau; in `erledigt_m` erst nach der nächsten Mittagsfassung (10d).
- **Offen:** Probe-Knöpfe (Polizei II, Leben) und das alte Spielfassungs-Menü (ohne MH_M) rechnen fest 139/12/5 DM (W-Ü3-6, Entfernen nur nach Rückfrage); Essen als Aktion nur am Imbiss (Bäckerei, Fleischer, Café, Currywurst-Bude nur an der Theke – zweiter Prüfer Befund 7, Frage).

## Gemessen (Ü3a)
- Node `test/k3-waren.cjs` WA1–WA5 (286 Käufe an allen Stores mit Aktionsort, 2 288 Machbar-Lagen): Ausgangswert **0 von 5**, jetzt **5 von 5**; Gegenproben **7 von 7 rot** (`art/karte3/ue3/`).
- `test/k3-waren-spielstand.cjs` WS1–WS3 **grün** (alter Stand mit 67 Läden anderer Warenliste lädt), Gegenprobe streng rot.
- Welt auf der Probe: `test/k3-waren-welt.cjs` **ALLES GRÜN** (Menü L: Döner/Currywurst/Pommes, fünf Kleidungsstücke mit Preis; Aktion und Theke: Currywurst 4,52 DM, +10); `k3-laden-wirkung-welt.cjs` grün (Soll jetzt aus der Tabelle).
- Alte Tests: `k3-laden-theke` grün (vorher grün), Gegenproben 8/8; `k3-laden-wirkung` grün nach Umstellung des Solls auf die Tabelle (LM50; vor der Umstellung rot, weil es „Döner oder Mahlzeit“/+10 fest erwartete); `k3-aktionen` 8 von 8 (vorher 8 von 8; erster Lauf nachher 6/8 fand fehlende Nähe-Prüfung – behoben); `k3-leben` vorher 10/11 (L10 schon rot), nachher Zeitgrenze – **nicht gemessen**; `k3-polizei2` bricht vorher wie nachher ab (`git show 148d447`, flacher Klon); `k3-machbar` nachher **nicht gemessen** (läuft bei Laufende).
- Zweiter Prüfer: 7 Befunde – 2, 3, 4, 5, 6 behoben; 1 und 7 als Frage/Wahl (oben offen).
- fal 0. Quellen-Check „wirtschaft“ nicht bestanden (gamedesign-1125.md, erfahrungen.md – braucht den Abgleich), nicht umgangen; Lesenachweis der Leseliste nicht geführt (F16).

## Fragen an den Projektinhaber (Ü3)
- Passen die Waren und Preise (Lederjacke 249 DM, Jeans 89 DM, Döner 5 DM …) und die Wirkung je Essen (Döner +15, 3 h satt)? Soll eine Lederjacke mehr können als eine Windjacke (z. B. Ansehen, Schutz)?
- Soll „Essen“ auch an Bäckerei, Fleischer, Café und Currywurst-Bude als Aktion gehen (heute dort nur an der Theke)?
- Die alten Probe-Knöpfe „Kleidung kaufen (139 DM)“ / „Verband (12 DM)“ entfernen oder auf den neuen Kauf umlegen?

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

## Ältere Stände
- M1b, K3b, K1b, K1a, Abendfassung 09.12., U-Pakete: siehe git-Fassung dieses Kurzstands vor Ü3 (Commit vor 2026-12-10 12:4x).
