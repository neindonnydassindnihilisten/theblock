# Kurzstand Strang M (Stand 09.12.2026, 17:3x – K1a fertig, K1b offen)

## Stand
- **K1a fertig** (Lauf M 09.12., 16:19–17:3x, Auftrag 2026-12-09-1619-k1, Bauzettel `bauzettel-basis-mh.md`): Kesselhaus als Basis – Rechnung und Handlungen. **K1 geteilt:** K1a Kern (fertig), **K1b in der Welt** (nächster Lauf), K1c nur falls nötig.
  - Kern `src/k3/basis.js` (`K3.Basis3`, Klasse `Basis`, Stufe `folgen`, ohne Zufall): Ort aus `D.innen` (Umriss, Stellflächen, Ebene über `spieler.h`); **Anfang** `neues_spiel()` → knast → anwalt → schluessel → unterwegs (Figur am Bahnhofsvorplatz, Bargeld 0: Startgeld als Honorar an den Anwalt, W-K1-1; Ziel Kesselhaus-Tür) → Betreten = angekommen (Ereignis `basis_angekommen`); **Speichern** am Bett; **Schlafen** am Bett = Uhr +8 h (Sprung wie Taxi, ein Schritt danach); **Kleiderschrank** (Kleidung als Daten, alle je getragenen Kleidungen, auf `wohnen_frei`); **Lager** für Waffen und Ware an den 6 Lagerplätzen (Waffe bleibt in Polizei II als eine Wahrheit, Munition in schuss.js, Ware aus der Tasche von ware.js); **geführter Einstieg** kesselhaus → geld → einkauf → auto mit `[Hinweis …]`; Zustand als JSON (`zustand_lies/zustand_schreibe`, prüft alles, kaputt = nichts geändert).
  - Aktionsschicht `aktionen.js` (MH-M K1): Orte `kh_bett`, `kh_schrank`, `kh_lager`; Handlungen Schlafen, Speichern (Kesselhaus), Kleidung wechseln, Waffe/Ware ins Lager und heraus.
  - `spielstand.js` (MH-M K1): drinnen im Kesselhaus darf man speichern wie in der eigenen Wohnung (gilt auch für „Speichern“ im Pausenmenü, sobald K1b die Basis an die Welt hängt).
  - **Noch nicht in der Spieldatei:** Anhängen an die Welt (`T.Ba`, Seite und `gesamt_c.js`) erst in K1b – ein neues System ändert die Prüfsumme der Welt, Node und Seite müssen es gleichzeitig bekommen (F58). Die Hauptfassung ist darum unverändert (sha1 81ca9eeb3384).
  - **Quellen-Check „basis“ nicht bestanden** (neues System, Register noch nie abgeglichen): die Bestätigung `--abgeglichen` war in diesem Lauf nicht möglich (Freigabe verweigert). Gelesen sind alle Docs der Leseliste außer `entscheidungen.md` ganz (dort die Abschnitte 11.11. 22:02/22:23/22:53, 18.11. 19:52). Nach strang-lauf.md 5 nicht umgangen – **der Projektinhaber oder ein späterer Lauf mit Freigabe bestätigt den Abgleich.**
- **U3c fertig** (Lauf M 09.12., 15:19–15:5x, Auftrag 2026-12-09-1519-u3c, Bauzettel `bauzettel-statistik-mh.md`): Seite „Fortschritt“ im Pausenmenü (Gegencheck 09.12.: Ruf, Besitz, Sammelsachen, Taten).
  - Kern `src/k3/statistik.js` (`K3.Statistik3`, liest nur): Tage in der Stadt; Ruf (Ruf, Arten, geschaffte große Dinger, nächstes und was fehlt); Besitz (alle Geld-Töpfe des Spielers: Bargeld, Konto, Verstecke, Fächer; davon schwarz; Wohnungen, Mietshäuser, Betriebe, Labore, Autos); Sammelsachen (Tonträger n von 40); 18 Taten aus Zählern der Kerne. Zähler stehen nicht im Spielstand → `grundstock()` beim Speichern in die Seite des Menüs (`seite.stat`), `basis_nach_laden()` danach.
  - `menue.js` MH-M U3c: Eintrag „Fortschritt“ nach „Laden“, Zustand `fortschritt` (Esc/Zurück → Pause), `seite_neu` nimmt `meta.stat`. `menue_schicht.js`: Seite zweispaltig, „Zurück“ oben; Hüllen um `Sp.speichere` (Grundstock) und `Sp.lade` (Basis, auch für den Ladeweg der Probe A11). `menue_frueh.js`: Rad und Mausbewegung bei offenem Menü nicht an die Kamera. `welt3.py`: Kern vor der Menü-Schicht, Sprungpunkt „Test: Fortschritt – Seite im Pausenmenü“. `test/k3-menue.cjs` MN2 auf den neuen Eintrag nachgezogen.
  - Hauptfassung des Zweigs sha1 **81ca9eeb3384** (MH_M=1 MH_H=1, Stand nach U3b + U3c; H2a weiter per Schalter draußen) in `dist/`. **Nicht als AKTUELL abgelegt:** die AKTUELL-Datei im Projekt ist seit 15:52 die Fassung mit **Licht** (sha1 6ee2d917f711, aus einem anderen Zweig, noch nicht in u7fbq2) – sie zu ersetzen hätte das Licht entfernt. U3c liegt als `0-spielversionen/2026-12-09-1554_hauptspiel-raster-stadt-u3c-ohne-licht.html` daneben (README). Sobald das Licht im Zweig ist, bringt der nächste Bau beides zusammen (Abendfassung).
- **U3b fertig** (Lauf M 09.12., 14:18–15:2x, Auftrag 2026-12-09-1418-u3b, Bauzettel `bauzettel-beutel-mh.md`): Beutel (Inventar) und Telefon.
  - Kern `src/k3/beutel.js` (`K3.Beutel3`, ohne Seite, liest nur): `lies(T)` vier Reiter (Waffen mit Hand/Magazin/Stück und Klick = `waffe_waehlen`; Währung = Bargeld; Sammlung = Ausrüstung, Tasche, Beute, Ware, Fundsachen, Pfand, Tonträger; Stand = Plätze, Gewicht, Tempo, Leben, vermummt, sichtbar), `Beutel` (Bedienung als Automat), `hoerer(T)` (klingelt in 25 m, Angebot ohne Kontrolle, Auftrag mit Restzeit in echten s, Kontrolle erst nach dem Abholen und nur in 30 m ums Ziel), `ziel(T)`.
  - Schicht `tools/karte3/beutel_schicht.js`: **Taste Tab** (Grundbelegung „Beutel öffnen“, W-U3b-1 – J war in drei Tests die freie Taste, LM30), Klick/Enter rüstet aus über die Aktionsschicht, Hörer oben links, Ziel des Auftrags über `SP.zielSetzen` (nur wenn kein eigenes Ziel), Meldungen über die Anzeige; schließt bei Pause/Stadtplan/drinnen/Gewahrsam. `menue_frueh.js` MH-M U3b: Tasten, Maus, Mausbewegung und Rad bei offenem Beutel zuerst an ihn (Esc schließt ihn statt Pause). `menue.js`: Tab in der Grundbelegung, aus „belegt“ genommen.
  - Sprungpunkte „Test: Beutel – Waffen und Ausrüstung“ (legt Pistole, Messer, 3 Flaschen, Sturmhaube hinein), „Test: Telefon – klingelnde Zelle“ (an die nächste klingelnde Zelle).
  - Hauptfassung sha1 **3130685ef4ab** (MH_M=1 MH_H=1, **mit H1d** von Lauf H; H2a bleibt per Schalter draußen) als AKTUELL_2026-12-09 im Projekt; U3a-Stand umbenannt in `2026-12-09-1400_hauptspiel-raster-stadt-u3a.html`; README nachgezogen.
  - `test/k3-menue-welt.cjs` MW6 nachgezogen (seit U2 rot, weil I belegt ist → freie Taste J), jetzt 8 von 8.
- **U3a fertig** (Lauf M 09.12., 13:18–14:0x, Auftrag 2026-12-09-1318-u3a, Bauzettel `bauzettel-karte-mh.md`): Stadtplan und Minikarte nach den Entscheidungen 09.12., 00:36/00:37. **U3 geteilt:** U3a Karte (fertig), **U3b Inventar/Beutel (Taste I, Reiter Währung = Portemonnaie) und Telefon**, **U3c Statistikseite im Pausenmenü**.
  - Kern `src/k3/karte.js` (`K3.Karte3`, ohne Seite): 8 Gruppen, Emailleschild je Art (Kürzel eindeutig), Filter (JSON), Hinweis mit Erklärung = `A.ziele` der Aktionsschicht mit der Figur am Ort (danach zurück), Blinkphase, Beschriftung je Zoom, Ping (60 s, ersetzen, löschen), Lage auf der Minikarte (innen/Randpfeil).
  - Haken MH-M U3 in der Karte vom 03.12. (`spiel_ui.js`): alle Orte als Schilder, Treffer = Schildfläche, Filter je Gruppe gemerkt (`theblock-karte-filter`), Hinweis „Hier: …“, Position blinkt (Takt 250 ms), Straßen ab 0,45, Ping per Rechtsklick nur auf Stadtplan und Minikarte, Taste aus der Belegung (Kopfzeile, Minikarte). Ohne Kern (Bau ohne MH_M) wie am 03.12.
  - `menue_frueh.js`: bei offenem Stadtplan erreicht die rechte Maustaste die Kampfprobe nicht (Befund 12). `welt3.py`: karte.js vor spiel_ui.js, Sprungpunkt „Test: Karte – Stadtplan und Ping“.
  - Hauptfassung sha1 **8601a731c223** (MH_M=1 MH_H=1, H2a bleibt per Schalter draußen) als AKTUELL_2026-12-09 im Projekt; U2-Stand umbenannt in `2026-12-09-1224_hauptspiel-raster-stadt-u2.html`; README nachgezogen.
- **U2 fertig** (Lauf M 09.12., 11:18–12:3x, Auftrag 2026-12-09-1119-u2, Bauzettel `bauzettel-anzeige-mh.md`): Anzeige (HUD) und Meldungen.
  - Kern `src/k3/anzeige.js` (`K3.Anzeige3`, ohne Seite): `lies(T)` aus Geld, Leben, Polizei, Schuss/Wurf/Nahkampf, Uhr; `schritt(t, s)` liefert das Bild; `blick`, `melde`; Zustand als JSON.
  - Schicht `tools/karte3/anzeige_schicht.js` (nach allen anderen): Geld nur 4 s nach jeder Änderung des Bargelds (oben rechts, Stand und Änderung); **I** Blick ins Portemonnaie (Bargeld, davon schwarz); **Z** (deutsche Tastatur: Y) Blick aufs Handgelenk (Digitaluhr, Wochentag) – halten oder tippen 2,5 s; Fahndung nur bei Stufe ≥ 1 (Lampen, Meldung bei Erhöhung und Ende); Leben unter dem Höchstwert oder 4 s nach Änderung; Waffe in der Hand; Wagen im Auto; Meldungsreihe (3, ×n). Kleine Hilfe oben links mit den belegten Tasten.
  - Leiste, Handy und alte Meldung der Spielschicht aus (spiel.js schreibt nichts mehr hinein, MH-M U2); im Kampfgelände zeigt die Kampfprobe ihre Waffe.
  - Hinweis „[E]“, Fußzeilen von Menü L, Drinnen-Ansicht, Betragszeile und Begrüßung nennen die Taste aus der Belegung (`window.__tname` in `menue_frueh.js`) – offener Befund U1b erledigt.
  - `menue.js`: Grundbelegung + Z „Auf die Uhr sehen“, I „Ins Portemonnaie sehen“; X (Schnelllauf im Motor) gesperrt.
  - Sprungpunkte „Test: Anzeige – Geld, Uhr und Portemonnaie“ (Kiosk), „Test: Anzeige – Waffe und Fahndung“ (Waffenhändler).
  - Hauptfassung gebaut mit `MH_M=1 MH_H=1` aus dem Stand nach H1b fertig (innen_gen.js von ddb9111, H2a halbfertig ohne Schalter bleibt draußen), Ladetest ok.
- **U1b fertig** (Lauf M 09.12., 10:18–11:1x, Auftrag 2026-12-09-1019-u1b, Bauzettel `bauzettel-betrag-mh.md`; Wunsch 09:41 „simples Menü zum anpassen“): Betragsmenü.
  - Die sechs Geld-Handlungen (abheben, einzahlen, ins/aus Versteck, Fach einlegen/leeren) haben im Menü L je einen Eintrag „… – Betrag wählen …“ → Betragszeile: W/S bzw. ↑/↓ ± Schritt, A/D bzw. ←/→ ± 100 DM, Q höchstens, **Enter** ausführen, Esc/Rücktaste zurück; Zeilen klickbar. Gebühr am fremden Automaten sichtbar; Höchstwert 0 = „nichts möglich“, Enter fragt den Kern nach dem Grund (W-U1b-1…3).
  - Grenzen in `aktionen_schicht.js` (Block BETRAG, aus Töpfen und Regeln der Kerne), Zeile in eigener Datei `tools/karte3/betrag_schicht.js` (vor spiel.js eingebaut, Mauswächter vor der Kampfprobe), `spiel.js` nur 4 Haken + `MK`. Feste Varianten der sechs entfernt. Kerne unverändert.
  - Sprungpunkt „Test: Aktion – Betrag am Geldautomaten“ (eigene Bank mit Schalter) in „Neu zum Testen“.
- **U1 fertig** (Lauf M 09.12., 08:18–09:2x, Auftrag 2026-12-09-0818-u1, Bauzettel `bauzettel-menue-mh.md`): Hauptmenü und Pause.
  - Kern `src/k3/menue.js` (`K3.Menue3`, ohne Seite): Menü-Automat (haupt, spiel, pause, einst, laden, seite, frage, beendet, warte_taste), Einstellungen (Auflösung 100/75/50 %, Lautstärke, stumm, Startsicht, Tasten mit Tausch; Esc/1–4 fest, Tasten anderer Schichten gesperrt), Seitenbuch (jede Speicherung eine Seite, alle Reste bleiben, die jüngsten 4 voll).
  - Schicht `tools/karte3/menue_frueh.js` (erstes Skript nach `<body>`: Tasten- und Mauswächter, Ton-Regler, `window.__pause`) und `menue_schicht.js` (Blatt, abgerissene Seite mit Resten, Befehle; Hülle um `Sp.speichere`, auch Handlung „Speichern“ und Probe A11 werden Seiten). `welt3.py` MH-M U1: Haken `if(!window.__pause)schritt(dt)` und Auflösungsfaktor im Motor beim Bau, 2 Sprungpunkte.
  - Datei startet im Hauptmenü (Welt steht); Esc = Pause; Speichern nur nach den Regeln von A11 (eigene Wohnung); Laden in der frischen Welt direkt, sonst Neuladen (`#menue-laden=<nr>`, `#menue-neu`).
  - Unter Automatisierung ist das Menü aus, außer `?menue=1` (W-U1-1) – die alten Welttests laufen unverändert.
  - Hauptfassung neu gebaut mit `MH_M=1 MH_H=1` (sha1 0593f6da03b0), Ladetest ok.

## Gemessen (K1a)
- Node `node --max-old-space-size=6000 test/k3-basis.cjs` (BA1–BA9, ~30 s, echte Welt aus D der Hauptfassung): Ausgangswert ohne Kern **0 von 9** (`art/karte3/basis-ausgangswert.txt`), jetzt **9 von 9** (`basis-lauf.txt`); Gegenproben `test/k3-basis-mutationen.cjs` **25 von 25** (Vergleichslauf leer; eine Gegenprobe „Hand bleibt“ war gleichwertig, BA6 nachgeschärft und im Nachlauf rot – LM35) (`basis-gegenproben.txt`).
- Fremde Prüfungen nach dem Umbau von aktionen.js/spielstand.js: `test/k3-aktionen.cjs` A1–A8 grün, Vergleichslauf leer (Zeilen K1 in A1 mit Herkunft, Wirkung und Ort verweisen auf den Beleg `basis-lauf.txt`; die 33 Gegenproben der Aktionsprüfung liefen in 15 min nicht durch – nicht gemessen); `test/k3-spielstand.cjs --ohne-gegenproben` SP1–SP6 grün (die 110 Gegenproben brauchen über 30 min – nicht gemessen).
- Zweiter Prüfer: steht aus (K1b, zusammen mit der Welt).
- fal-Bilder K1: 0 von 5.

## Gemessen (U3c)
- Node `node --max-old-space-size=6000 test/k3-statistik.cjs` (ST1–ST7, ~10 s, echte Welt aus D, ST5b echte Runde `Sp.speichere` → Seite → JSON → frische Welt → `Sp.lade`): Ausgangswert ohne Kern **0 von 7** (`art/karte3/statistik-ausgangswert.txt`), jetzt **7 von 7** (`statistik-lauf.txt`); Gegenproben `test/k3-statistik-mutationen.cjs` **21 von 21**, Vergleichslauf leer. Menü-Node 7/7.
- Welttest `test/k3-statistik-welt.cjs` (SW0–SW6, ~8 min, `?menue=1`): Ausgangswert auf 3130685ef4ab **0 von 7**; jetzt **7 von 7** (`statistik-welt.txt`, Bild `statistik-welt.jpg`): Werte = Kerne nach echtem Schuss, Speichern → Laden mit Neuladen, Laden an der Seite vorbei (Sp.lade wie A11), Hauptmenü → Laden ohne Neuladen; Welt-Gegenproben stat_seite, stat_laden, rad **3 von 3**. Ladetest ok (`statistik-ladetest.txt`).
- Zweiter Prüfer: 12 Befunde, eingearbeitet (Bauzettel); offen: Prüfung „Zähler fremder Leute bleiben 0“ (in der Node-Welt entstehen keine Leute – gemessen, wäre zahnlos), Speichern über die Handlung „Speichern“ nicht eigens im Welttest (dieselbe Hülle wie MW5). Lehren LM33–LM34.
- fal-Bilder U3c: 0 von 5.

## Gemessen (U3b)
- Node `node --max-old-space-size=6000 test/k3-beutel.cjs` (BT1–BT8, ~10 s, echte Welt aus D der Hauptfassung, Klicks über `A.tue`): Ausgangswert ohne Kern **0 von 8** (`art/karte3/beutel-ausgangswert.txt`), jetzt **8 von 8** (`beutel-lauf.txt`); Gegenproben `test/k3-beutel-mutationen.cjs` **27 von 27**, Vergleichslauf leer (`beutel-gegenproben.txt`).
- Welttest `test/k3-beutel-welt.cjs` (BU0–BU7, ~5 min, `?menue=1`): Ausgangswert auf 8601a731c223 **0 von 8**; jetzt **8 von 8** (`beutel-welt.txt`, Bild `beutel-welt.jpg`); Welt-Gegenproben esc, haken, hand, maus, ziel **5 von 5** (`beutel-welt-gegenproben.txt`). Ladetest der Hauptfassung ok (`beutel-ladetest.txt`). Menü-Welttest 8/8, Menü-Node 7/7.
- Erster Welttest fand einen echten Fehler: Klick auf eine Waffe tat nichts (Liste alle 250 ms neu gebaut; `closest('[data-reiter]')` traf den Behälter) – LM31.
- Zweiter Prüfer: 12 Befunde, eingearbeitet (Bauzettel). Offen: Pointer-Lock ohne Grafikkarte nicht messbar (Projektinhaber: Sicht 1, einmal klicken, Tab, Waffe anklicken); Schließen bei Festnahme nicht im Welttest; A/D/W/S nach Umbelegung im offenen Beutel. Lehren LM30–LM32.
- fal-Bilder U3b: 0 von 5.

## Gemessen (U3a)
- Node `node --max-old-space-size=6000 test/k3-karte.cjs` (KA1–KA8, echte Welt aus D der Hauptfassung): Ausgangswert ohne Kern **0 von 8** (`art/karte3/karte-ausgangswert.txt`), jetzt **8 von 8** (`karte-lauf.txt`); Gegenproben `test/k3-karte-mutationen.cjs` **17 von 17**, Vergleichslauf grün (`karte-gegenproben.txt`).
- Welttest `test/k3-karte-welt.cjs` (KW0–KW7, rund 6 min mit Ping-Ablauf, `?menue=1`): Ausgangswert auf der Hauptfassung vor U3a (1f8e694f540e) **0 von 8** (`karte-welt-ausgangswert.txt`); jetzt **8 von 8** (`karte-welt.txt`); Welt-Gegenproben kreis, erklaerung, blink, strassen, pingwelt, filter, taste **7 von 7** rot wie erwartet (`karte-welt-gegenproben.txt`). Bilder `art/karte3/karte-welt/`.
- Alter Karten-Test `test/k3-spiel-ui-welt.cjs` (03.12.) auf der neuen Fassung: UI0–UI7 ok (Befund 14 nicht eingetreten). Ladetest ok (`karte-ladetest.txt`).
- Zweiter Prüfer: 14 Befunde, eingearbeitet (Bauzettel); offen: Filter auf der Minikarte nicht eigens gemessen; „nicht in der Welt“ ohne Messung der 3D-Szene (der Ping hat keinen Weg dorthin); Linksklick im Kampfgelände schießt bei offenem Stadtplan (alt seit 03.12.). Lehren LM27–LM29.
- fal-Bilder U3a: 0 von 5.

## Gemessen (U2)
- Node `node --max-old-space-size=6000 test/k3-anzeige.cjs` (AZ1–AZ9, rund 2 s, AZ9 mit echter Welt aus D der Hauptfassung: Kauf am Kiosk über die Aktionsschicht, Schaden über `L`, Fahndung über `P.meldung`): Ausgangswert ohne Kern 0 von 9 (`art/karte3/anzeige-ausgangswert.txt`), jetzt **9 von 9**; Gegenproben `test/k3-anzeige-mutationen.cjs` **20 von 20**, Vergleichslauf leer (LM25). Menü-Kern nach der Grundbelegung: MN **7 von 7**, Gegenproben 21 von 21.
- Welttest `test/k3-anzeige-welt.cjs` (AW0–AW7, rund 4 min, `?menue=1`): Ausgangswert auf der Hauptfassung vor U2 **0 von 8** (sichtbar „DM 50“ und „11:00“ – `anzeige-welt-ausgangswert.txt`); jetzt **8 von 8** auf der Probe (`anzeige-welt.txt`); Gegenproben dauer AW0, geld AW1, taste AW3, meldung AW6 rot wie erwartet.
- Fremde Welttests nach U2 (Probe): Aktionen **8 von 8**, Betrag **9 von 9**. Spielfassung SF5, Kampfprobe W5, Zugang C5 sind rot – **schon vor U2 genauso rot** auf der Hauptfassung 0886a10a4b9c (gleiche Werte; SF5/C5: Menü L zeigt seit M1c die Aktionsschicht statt der Knöpfe; W5 Bildvergleich 3,4) – nicht durch U2, nicht geflickt (Vorgabe 4b).
- Zweiter Prüfer: 17 Befunde, behoben bzw. als Wahl/Frage vermerkt (Bauzettel). Lehren LM24–LM26.
- fal-Bilder U2: 0 von 5.

## Gemessen (U1b)
- Welttest `test/k3-betrag-welt.cjs` (BW0–BW8, rund 4 min, aus `/tmp/test-m`, mit `?menue=1`): Ausgangswert auf der Hauptfassung vor U1b 0 von 8 bzw. Fassung 2 (`art/karte3/betrag-welt-ausgangswert.txt`); jetzt **9 von 9** auf Probe (`art/karte3/betrag-welt.txt`); Gegenproben **13 von 13** (`art/karte3/betrag-welt-gegenproben.txt`). Alter Welttest `k3-aktionen-welt.cjs` auf der Hauptfassung **8 von 8** (AW7: leere Betragsvariante an fremden Orten erlaubt, W-U1b-4). Ladetest der Hauptfassung ok (`art/karte3/betrag-ladetest.txt`).
- Zweiter Prüfer: 14 Befunde, 12 behoben, 1 teilweise (Leertaste, „Menü von außen geschlossen“ ungeprüft), 1 offen (Fußzeilen nennen feste Tasten trotz Umbelegung – alle Menüs, U2). LM20–LM22.
- fal-Bilder U1b: 0 von 5.

## Gemessen (U1)
- Node `node --max-old-space-size=6000 test/k3-menue.cjs` (MN1–MN7, ~5 s; mit echter Welt aus D der Hauptfassung): Ausgangswert 0 von 7 (`art/karte3/menue-ausgangswert.txt`), jetzt **7 von 7**; Gegenproben `test/k3-menue-mutationen.cjs` **21 von 21** (eine gleichwertige ersetzt, LM13).
- Welttest `test/k3-menue-welt.cjs` (MW0–MW7, ~3,5 min, aus `/tmp/arb-m`): Ausgangswert auf der alten Hauptfassung 0 von 7; jetzt **8 von 8** auf Probe und Hauptfassung (`art/karte3/menue-welt.txt`); Gegenproben start, pause, tasten, seite, aufl (`art/karte3/menue-welt-gegenproben.txt`).
- Ein Spielstand ≈ 0,58 MB (Wirtschaft 320 KB, Geld 179 KB) → 4 volle Seiten.
- Zweiter Prüfer: 25 Befunde, behoben (Bauzettel Abschnitt „Zweiter Prüfer“; LM17–LM19). Ungeprüft: Esc bei gefangener Maus (Pointer-Lock) und Esc in der Drinnen-Ansicht.
- fal-Bilder U1: 0 von 5.

## Gemessen (M1a/M1b: siehe git-Fassung dieses Kurzstands vor U3b; Offen M1a: Auto klauen überall angeboten, W-M1-4)

## Gemessen (M1c)
- Welttest `test/k3-aktionen-welt.cjs` (Playwright, AW0–AW7, rund 4 min; aus `/tmp/arb-m`): Ausgangswert auf der alten Hauptfassung 0 von 8 (`art/karte3/aktionen-welt-ausgangswert.txt`); jetzt **8 von 8** (`art/karte3/aktionen-welt.txt`). AW2: an allen 6 Sprungpunkten Ort-Angebote der Seite = Node (gesamt.js + gesamt_c.js auf D derselben Datei).
- Gegenproben (`--gegenprobe=<art>`): hinweis, e, menue, teil, ort, kampf, variante, feilschen, direkt – Beleg `art/karte3/aktionen-welt-gegenproben.txt`.
- Zweiter Prüfer: 17 Befunde, alle behoben (u. a. Feilschen nicht in 50-Pf-Schritten, Beträge nicht wie die Probe, E hätte „Betrieb kaufen“ ausgelöst, Menü-Eintrag wirkte am nächsten statt am gezeigten Ort, Test an vier Stellen zahnlos – LM14–LM16).

## Für jeden Lauf
- Projekt liegt unter `/home/user/theblock`; Tests verweisen auf `/home/claude/theblock` → `ln -sfn /home/user/theblock /home/claude/theblock`.
- Klon vertiefen (Wächter brauchen alte Commits, F78): `git fetch --filter=blob:none --unshallow origin claude/project-thread-u7fbq2`.
- `start.py` mit `TZ=Europe/Berlin` aufrufen (sonst Stempel in UTC, Abnahme sieht keinen Start nach dem Auftrag).
- Tests schreiben Ausgaben ins Projekt (`art/karte3/*probelauf*.json`, Bilder in `art/karte3/innen/`): vor dem Commit `git checkout -- art/karte3/` für alles, was nicht zum Paket gehört.

## Fragen an den Projektinhaber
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
- U3c: „Test: Fortschritt – Seite im Pausenmenü“ (Neu zum Testen).
- U3b: „Test: Beutel – Waffen und Ausrüstung“, „Test: Telefon – klingelnde Zelle“ (Neu zum Testen).
- U3a: „Test: Karte – Stadtplan und Ping“ (Neu zum Testen).
- U2: „Test: Anzeige – Geld, Uhr und Portemonnaie“, „Test: Anzeige – Waffe und Fahndung“ (Neu zum Testen).
- U1b: „Test: Aktion – Betrag am Geldautomaten“ (Neu zum Testen).
- U1: „Test: Menü – Pause und Einstellungen“, „Test: Menü – Speichern als Seite“ (Neu zum Testen). Das Hauptmenü erscheint beim Öffnen der Datei.
- M1c: „Test: Aktion – Kiosk / Geldautomat / Telefonzelle / Bushalt / Waffenhändler / Imbiss“.

## Abnahme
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
- **K1b** Kesselhaus in der Welt: Basis an Seite und `gesamt_c.js` hängen (gleichzeitig, Prüfsumme), „Neues Spiel“ im Hauptmenü startet den Anfang (Ladebilder als Blatt, Platzhalter), Hinweis des Einstiegs in der Anzeige, Ziel über `SP.zielSetzen`, Kleiderschrank/Lager als Auswahl (Betragszeile bzw. Liste wie der Beutel), Spielhöhe `spieler.h` aus dem Motor, Sprungpunkte „Test: Kesselhaus – Bett / Schrank / Lager / Neues Spiel“, Welttest mit Ausgangswert, Hauptfassung, zweiter Prüfer über K1a+K1b. Dann K2–K4.

- Hinweis von H (09.12., 13:39, `befund-dinge-tueren.md`): Dinge (Tonne, Container, Automat) sind einfarbige Kästen – Darstellung gehört zu Strang M (U oder M10); als Reserve notiert.
- Bau in einen eigenen, leeren Ordner – der Bau leert ihn (LM20). Bau der Hauptfassung (rund 50 s): `env MH_M=1 MH_H=1 SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <ordner> --aus <datei>`.

## Licht (Paket L, 09.12., Auftrag 2026-12-09-1348-licht)
- Die Hauptfassung wird mit `LICHT=1` gebaut (Sonne, Schatten als Schraffur, Laternen, Fenster, Morgenhimmel; Schalter und Abschnitt MH-L in `welt3.py`). Ohne `LICHT=1` fällt das Licht beim nächsten Bau wieder heraus. Prüfung `node test/k3-licht-welt.cjs <datei>` (LI1–LI8, rund 25 min) und `node test/k3-licht.cjs`. Gemeinsame Haken: `__lichtKey` in `haus_innen_schicht.js` (Fassaden nah, über Ersetzung in welt3.py) und das Glas `P_GLAS` (H1b) – wer dort Zeilen ändert, muss die Ersetzung in MH-L mitziehen (der Bau bricht sonst mit „Licht: Stelle im Motor nicht genau einmal gefunden“ ab).
