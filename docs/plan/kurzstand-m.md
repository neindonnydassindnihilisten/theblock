# Kurzstand Strang M (Stand 09.12.2026, 23:4x – K3a fertig: Bausystem als Kern; nächstes K3b)

## Stand
- **K3a fertig** (Lauf M 09.12., 23:19–23:5x, Auftrag 2026-12-09-2319-k3, Bauzettel `bauzettel-bauen-mh.md`): Bausystem am Kesselhaus – Kern, Bauplätze, Handlungen, nur Node. **K3 geteilt:** K3a (fertig), **K3b in der Welt** (nächster Lauf).
  - Bauplätze als Daten-Ergänzung: `tools/karte3/bauplaetze_daten.py` → `art/karte3/bauplaetze.json` (Rahmen am Tor aus den Körpern des Kesselhauses, keine Kartenänderung; 7 Plätze B1–B7, Prüfung P1–P5 grün, 3 Gegenproben rot, `bauplaetze-pruefung.txt`).
  - Kern `src/k3/bauen.js` (`K3.Bauen3`, Kurzname `Bau`, Stufe `folgen`, fester Zufall `K3.wuerfel`): 8 Bauteile in 2–3 Stufen (21 Stufen), Katalog je Platz; Baustoff liefern lassen (24 h), selbst holen im Transporter (bis 40, abladen nur auf dem Grundstück), klauen am geschlossenen Baumarkt (Ereignis `verdaechtiges_verhalten`); anfangen/arbeiten (2 h je Handlung, Baugrube → Rohbau → fertig); Schwarzbau: Brief 30 %, Besuch nach 48 h, Strafe 500 DM oder Abriss der jüngsten Stufe; Schmieren 300 DM wirkt 30 Tage; `nutzen()` als Werte; Zustand mit Ausgang der Ereignisse.
  - `aktionen.js` MH-M K3: 8 Handlungen `bau_*` mit `frage` an den Kern (Angebot = Kern); Lücke „bauen“ entfernt. `gesamt_c.js` MH-M K3: Bauen nach dem Growhaus als letztes System, nur mit `D.bau`.
  - **Für K3b:** `welt3.py` muss `art/karte3/bauplaetze.json` als `D.bau` einbetten und `bauen.js` nach `growhaus` laden; Schicht hängt `T.Bau` an (wie `basis_schicht.js`/`growhaus_schicht.js`); Zustand `bau` in die Seite des Menüs; Zwischenstände und Stufen als Platzhalter-Körper auf den Bauplätzen (Kästen, keine Bilder ohne Stilprüfung); Menü L: Bauteil wählen, Menge Baustoff; Sprungpunkte „Test: Bauen – …“; Welttest zuerst.
- **Befund für den Projektinhaber (LM42):** Nach jedem Zeitsprung meldet `lieferwagen.js` Hunderte Ereignisse in einer Spielminute; `fundament.js` verwirft alles über 200 – auch Ereignisse anderer Kerne (gemessen: amt_besuch, amt_brief, bau_lieferung; vermutlich auch basis_geschlafen). bauen.js umgeht es mit einem Ausgang; die Ursache ist nicht behoben (fremder Kern, kein Auftrag).

## Gemessen (K3a)
- Node `node --max-old-space-size=6000 test/k3-bauen.cjs` (BU1–BU11, rund 25 s, echte Welt aus D der Hauptfassung 8c4567670ae6): Ausgangswert ohne Kern **0 von 11** (`art/karte3/bauen-ausgangswert.txt`), jetzt **11 von 11** (`bauen-lauf.txt`). BU5 baut alle 21 Stufen über die Aktionsschicht.
- Gegenproben `test/k3-bauen-mutationen.cjs`: erster Lauf **51 von 53** (2 zahnlos: Garage-Material nur in BU5 sichtbar, Angebot „arbeiten“ ohne Baustelle ungemessen), nachgeschärft, Nachlauf 2 von 2 → **53 von 53**, Vergleichslauf leer (`bauen-gegenproben.txt`, `-nachlauf.txt`). Aktionsschicht `k3-aktionen.cjs` A1–A8 grün mit K3; ihre 33 Gegenproben brachen im Vergleichslauf ohne Ergebnis ab (Last durch gleichzeitige Läufe) – nicht gemessen.
- Zweiter Prüfer: 20 Befunde, eingearbeitet (Bauzettel Abschnitt 7); offen: Prüfsumme mit zwei Welten nicht eigens geprüft, Amt-Wahrscheinlichkeit nicht statistisch gemessen. Lehren LM42–LM44.
- fal-Bilder K: 0 von 5.

## Stand K2b
- **K2b fertig, K2 damit fertig** (Lauf M 09.12., 22:17–23:1x, Auftrag 2026-12-09-2217-k2b, Bauzettel `bauzettel-growhaus-mh.md` Abschnitt 7): Growhaus in der Spieldatei.
  - Schicht `tools/karte3/growhaus_schicht.js` (nach der Basis, vor der Menü-Schicht; Kern als letztes System `growhaus`): Tafel rechts oben am Lagerplatz (Töpfe dieses Platzes mit Sorte, %, feucht/trocken/reif; Samen, Wasser, Presse, Plattenspieler), aus bei Pause und Ladeblatt.
  - Menü L (`aktionen_schicht.js` MH-M K2b): säen mit Sortenauswahl, Wasser 1/6/bis voll, Samen 1 oder 5 je Sorte. Zustand in der Seite (`gh`, `menue.js`/`menue_schicht.js` MH-M K2b); Seite ohne Growhaus lädt frisch.
  - Sprungpunkte (Neu zum Testen): „Test: Growhaus – Säen und gießen“, „– Ernte, Schoki und Musik“, „– Einkauf im Baumarkt“.
  - Hauptfassung sha1 **8c4567670ae6** (`LICHT=1 MH_M=1 MH_H=1`, ohne MH_H2) als AKTUELL_2026-12-09 im Projektordner.
- **Offen aus dem zweiten Prüfer K2b** (gilt auch für K1b): Laden über die Probe A11 `#laden` beim Start lässt Basis und Growhaus frisch (Befund 11); Seite beim Laden über Zeit und Ort statt Nummer gesucht (Befund 12); Baumarkt-Sprung stellt die Uhr nicht (Befund 15). Töpfe und Pflanzen sind in 3D nicht zu sehen (W-K2b-5).

## Gemessen (K2b)
- Welttest `test/k3-growhaus-welt.cjs` (GW0–GW7, ~5 min, `?menue=1`): Ausgangswert auf 883985d24dec **0 von 8**; jetzt **8 von 8** (`art/karte3/growhaus-welt.txt`, Bild `growhaus-welt.jpg`); Gegenproben letztes, varianten, tafel, wasser, schritt, seite, laden **7 von 7** rot wie erwartet (`growhaus-welt-gegenproben.txt`). Ladetest ok (`growhaus-ladetest.txt`). Menü-Node 7/7. Basis-Welttest 9/9 auf 8c4567670ae6 (KB0 nachgezogen: nach der Basis darf nur das Growhaus kommen).
- Zweiter Prüfer: 16 Befunde, 13 behoben (Bauzettel Abschnitt 7), 3 offen (oben). Lehre LM41.
- fal-Bilder K: 0 von 5.

## Stand K2a
- **K2a fertig** (Lauf M 09.12., 20:18–21:2x, Auftrag 2026-12-09-2018-k2, Bauzettel `bauzettel-growhaus-mh.md`): Growhaus nach Weed Firm – Kern und Handlungen, nur Node. **K2 geteilt:** K2a Kern (fertig), **K2b in der Welt** (nächster Lauf).
  - Kern `src/k3/growhaus.js` (`K3.Growhaus3`, Kurzname `Gh`, Stufe `folgen`, ohne Zufall): Töpfe an den 6 Lagerplätzen der Halle (Ort und Ebene aus `Ba.stelle('lager')`), je Platz 4, 2 leere Töpfe von Anfang an; Einkauf Topf/Presse (Baumarkt L001), Wasser (Getränke- und Lebensmittelläden, bis 12 Flaschen), Samen (Hehler, Geld nach auswärts), Plattenspieler (Elektro); säen, gießen (12 h feucht, nicht aufaddiert), wachsen nur feucht, 24 h trocken → verwelkt, Musik ×1,25 nur mit Tonträger, ernten in die Tasche von ware.js (Rest bleibt reif), Schoki pressen 2 → 3; Verkauf und Rauchen über ware.js/rausch.js; `auffaellig()` und Ereignis `growhaus_ernte` für M3; Zustand als JSON (mit Zählern, streng geprüft).
  - `aktionen.js` MH-M K2: 10 Handlungen `gh_*` (5 am Lagerplatz über `kh_lager`, 5 an Läden/Hehler mit Radius `Gh.R.laden_m`); Lücke „growhaus“ entfernt. `gesamt_c.js` MH-M K2: Growhaus nach der Basis als letztes System (Modul `GH`). `test/k3-aktionen.cjs`: Zeilen K2 gelten über den Beleg `growhaus-lauf.txt` (wie K1).
  - **Für K2b:** `basis_schicht.js` muss `T.Gh` anhängen (sonst stehen die `gh_*`-Handlungen in der Seite ohne Kern – wie Befund AW7 in `fehlersuche-0912.md` für K1); Zustand des Growhauses in die Seite des Menüs (wie `ba`, W-K2-11); Menü L: Sorte beim Säen, Menge beim Wasser; Sprungpunkte „Test: Growhaus – …“; Welttest zuerst.
- Davor: **K1b fertig** (siehe unten).

## Gemessen (K2a)
- Node `node --max-old-space-size=6000 test/k3-growhaus.cjs` (GH1–GH10, rund 30 s, echte Welt aus D der Hauptfassung 883985d24dec): Ausgangswert ohne Kern **0 von 9** (`art/karte3/growhaus-ausgangswert.txt`), jetzt **10 von 10** (`growhaus-lauf.txt`). GH6 spielt eine Ernte von Samen bis Verkauf über die Aktionsschicht (Samen beim Hehler, Wasser, säen, 4× gießen, 47 h nicht reif, 48,2 h ernten +4, rauchen, Verkauf an einen Läufer am Bahnhof).
- Gegenproben `test/k3-growhaus-mutationen.cjs`: erster Lauf 23 von 27 (4 zahnlos/gleichwertig, LM39), nach dem Nachschärfen siehe `art/karte3/growhaus-gegenproben.txt`.
- Zweiter Prüfer: 11 Befunde, alle eingearbeitet (Aufmerksamkeit nur wachsende, unterwegs, Wahlen nachgetragen, Zustand streng und mit Zählern, Uhr rückwärts, Ernte ohne Seiteneffekt, GH8 Tasche voll, GH7 Sprünge über Reife/Welken mit Musik, GH10 Ränder, GH9 kaputte Stände). Offen: Spielstand mit Growhaus (K2b).
- fal-Bilder K: 0 von 5.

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
- K3a: keine (nur Node); K3b bringt „Test: Bauen – …“.
- K1b: „Test: Kesselhaus – Bett (Schlafen, Speichern)“, „Test: Kesselhaus – Kleiderschrank“, „Test: Kesselhaus – Lager (Waffe und Ware)“, „Test: Kesselhaus – Neues Spiel (Anfang)“ (Neu zum Testen); „Neues Spiel“ im Hauptmenü.
- U3c: „Test: Fortschritt – Seite im Pausenmenü“ (Neu zum Testen).
- U3b: „Test: Beutel – Waffen und Ausrüstung“, „Test: Telefon – klingelnde Zelle“ (Neu zum Testen).
- U3a: „Test: Karte – Stadtplan und Ping“ (Neu zum Testen).
- U2: „Test: Anzeige – Geld, Uhr und Portemonnaie“, „Test: Anzeige – Waffe und Fahndung“ (Neu zum Testen).
- U1b: „Test: Aktion – Betrag am Geldautomaten“ (Neu zum Testen).
- U1: „Test: Menü – Pause und Einstellungen“, „Test: Menü – Speichern als Seite“ (Neu zum Testen). Das Hauptmenü erscheint beim Öffnen der Datei.
- M1c: „Test: Aktion – Kiosk / Geldautomat / Telefonzelle / Bushalt / Waffenhändler / Imbiss“.

## Abnahme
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
- **K3** (mechaniken-plan.md Abschnitt 4, Zeile K3), dann K4, M2, M17, M18 …

- Hinweis von H (09.12., 13:39, `befund-dinge-tueren.md`): Dinge (Tonne, Container, Automat) sind einfarbige Kästen – Darstellung gehört zu Strang M (U oder M10); als Reserve notiert.
- Bau in einen eigenen, leeren Ordner – der Bau leert ihn (LM20). Bau der Hauptfassung (rund 75 s): `env LICHT=1 MH_M=1 MH_H=1 SPIEL=1 SPIEL_KIT=1 SPIEL_BILDER=stadt SPIEL_RASTER=stadt SPIEL_BODEN=stadt GAMEDESIGN=1 AUSBAU_A=1 AUSBAU_B=1 AUSBAU_C=1 AUSBAU_D=1 INNEN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <ordner> --aus <datei>`.

## Licht (Paket L, 09.12., Auftrag 2026-12-09-1348-licht)
- Die Hauptfassung wird mit `LICHT=1` gebaut (Sonne, Schatten als Schraffur, Laternen, Fenster, Morgenhimmel; Schalter und Abschnitt MH-L in `welt3.py`). Ohne `LICHT=1` fällt das Licht beim nächsten Bau wieder heraus. Prüfung `node test/k3-licht-welt.cjs <datei>` (LI1–LI8, rund 25 min) und `node test/k3-licht.cjs`. Gemeinsame Haken: `__lichtKey` in `haus_innen_schicht.js` (Fassaden nah, über Ersetzung in welt3.py) und das Glas `P_GLAS` (H1b) – wer dort Zeilen ändert, muss die Ersetzung in MH-L mitziehen (der Bau bricht sonst mit „Licht: Stelle im Motor nicht genau einmal gefunden“ ab).
