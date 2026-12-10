# Bauzettel Ü1 – Ein Speicherweg (Strang M, 10.12.2026)

Auftrag 2026-12-10-0719-ue1, Rahmen „Ja, beide Stränge, 3 Tage“ (09.12., 00:00); Reihenfolge vom Projektinhaber 10.12., 03:25 (Überholung Punkte 1–3 als Ü1–Ü3), 10d(5): „M1b kommt direkt nach der Spielrunde, zusammen mit Ü1 (Speichern)“. Beleg: `/mnt/project-files/2-stand-und-berichte/the-block-ueberholung-1012.md` Punkt 1.

## Befund vor dem Bau
- `spielstand.js` (Fassung 4) speichert eine feste Liste von 16 Teilen und die Stadt-Zahlen. Kesselhaus (`basis.js`), Growhaus, Bauen und der Grundstock des Fortschritts (`statistik.js`) reisten getrennt als `ba`, `gh`, `bau`, `stat` in der „Seite“ des Menüs (`menue_schicht.js`, fünf Hüllen um `Sp.lade`, Seite gesucht über gleiche Zeit und gleichen Ort). Leben und satt (`leben.js`) standen in keinem der beiden Wege.
- Gemessen (Ausgangswert `art/karte3/ue1/speicherweg-ausgangswert.txt`, 1 von 6): nach Speichern → JSON → frische Welt → Laden ist das Leben wieder 100 statt 57, satt 0, Kesselhaus/Growhaus/Bauen frisch.

## Was gebaut ist
- `spielstand.js` Fassung 5 (Block „MH-M Ü1“): `anmelden(name, {lies, pruefe, schreibe, neu?})`, `anmelden_kern(name, kern)` für Kerne mit `zustand_lies/zustand_pruefe/zustand_schreibe`, `abmelden`, `angemeldet`, `fehlende()` (jedes Objekt in T und jedes System der Welt mit `zustand_lies`, das nicht angemeldet ist). `lies()` schreibt den Block `zusatz`; `lade()` prüft erst jeden angemeldeten Teil (fehlt → `fehlt:zusatz.<k>`, kaputt oder fremd → `kaputt:zusatz.<k>`), dann das Siegel (deckt `zusatz`), schreibt zuletzt. Fassung 4 lädt weiter, die angemeldeten Kerne bleiben dann frisch (`neu()`).
- `melde_kerne_an(Sp, T, neu)` – eine Stelle für Node (`gesamt_c.js`) und Seite (`menue_schicht.js`): Leben (`T.L`), Basis (`Ba`), Growhaus (`Gh`), Bauen (`Bau`). `teil_statistik(St, T, halter)`: Fortschritt als Teil (lesen = Grundstock, schreiben = Basis neu).
- `leben.js`: `zustand_lies/pruefe/schreibe` (Leben, satt_bis, Krankenhaus; Liegen zählt in echter Zeit und wird nicht gespeichert). `basis.js`, `growhaus.js`, `bauen.js`: Prüfung aus `zustand_schreibe` als `zustand_pruefe` herausgelöst (gleichwertig, `zustand_schreibe` ruft sie).
- `menue_schicht.js`: die Seite trägt nur noch Kopfdaten (Zeit, Ort, Bargeld, Ruf, Wohnung); die vier Hüllen um `Sp.lade` sind durch die Anmeldung ersetzt; nach dem Laden setzen sich Basis- und Bau-Schicht zurück (`nachLaden`). Die alten Gegenproben (`basisGegenprobe=seite`, `growhausGegenprobe=seite|laden`, `bauGegenprobe=seite|laden`, `menueGegenprobe=stat_seite|stat_laden`) wirken weiter: „seite“ = Kern nicht angemeldet, „laden“ = Kern liest, schreibt nicht.

## Nicht gebaut
- Keine neue Spielregel, keine Bilder, keine Kartenänderung. Laden weiter nur in eine frische Welt (Runde 0). Ü2 (Zeitsprung) und Ü3 (Preistabelle) sind eigene Pakete. Die übrigen 16 festen Teile bleiben feste Liste (sie haben keine `zustand_lies`-Hülle; ein Umbau aller 16 wäre groß, W-Ü1-1).

## Prüfung (vor dem Bau geschrieben)
`test/k3-speicherweg.cjs` (Node, echte Welt aus den Daten der Spieldatei wie `k3-aktionen-welt.cjs`):
- SW1 jeder Kern mit Zustand steht im Stand (Soll unabhängig: jedes Objekt in T/W mit `zustand_lies`, Inhalt gleich), `fehlende()` leer.
- SW2 Speichern → JSON → frische Welt → Laden: Uhr, Bargeld, Leben 57, satt, Basis, Growhaus, Bauen, Fortschritt gleich; zweiter Durchgang gleich.
- SW3 kaputter oder fehlender oder fremder Teil → abgelehnt mit Grund, nichts geändert. SW4 Siegel deckt `zusatz`. SW5 Fassung 4 lädt, Kerne frisch. SW6 abgemeldeter Kern erscheint in `fehlende()`.
- Ausgangswert 1 von 6 (SW5 war schon grün: Fassung 4 lud ohnehin – ohne Aussage); jetzt 6 von 6. Gegenproben: leben_fehlt (SW1, SW2 …), satt (SW2), siegel (SW4), halb (SW3/SW4), alt (SW5) – 5 von 5 rot (`art/karte3/ue1/`).

## Quellen
- Überholung 10.12. Punkt 1 (`the-block-ueberholung-1012.md`, Stand 10.12.) – „Jedes System meldet sich dort mit drei Schritten an: lesen, prüfen, schreiben.“
- `mechaniken-plan.md` Zeile Ü1 (Stand 10.12., 03:3x) – Prüfregel und Gegenprobe.
- `verbindungen.md` Grundsatz 9 (Stand 13.11.) – „Gespeichert wird wenig … Nicht jede Figur.“ (Zusatz trägt nur Spieler- und Besitzzustand).
- `bauzettel-spielstand-ab.md` (29.11.) – prüfen vor schreiben, Siegel, frische Welt.
- `mehrspieler.md` über basis.js/growhaus.js – Zustand als JSON.
- Quellen-Check „spielstand“: nicht bestanden, weil `erfahrungen.md` seit dem letzten Abgleich geändert wurde (Commit 5683d8d4: nur die Stand-Tabelle Abschnitt 23 – gelesen, nichts zum Speichern). `--abgeglichen` wurde in diesem Lauf verweigert – nicht umgangen (wie K1a).

## Annahmen
- Basis, Growhaus, Bauen prüfen in `zustand_schreibe` vollständig, bevor sie schreiben – gelesen (`basis.js` Z. 163–176, `growhaus.js` Z. 176–198, `bauen.js` Z. 265–293); herausgelöst ohne Änderung des Inhalts; Node `k3-basis`, `k3-growhaus`, `k3-bauen` danach gelaufen (Ergebnis im Kurzstand).
- In der Seite ist der Spielstand `A.a11.sp` mit der Teile-Tabelle der Probe; Basis und Bauen hängen dort schon (`basis_schicht.js` Z. 16, `bau_schicht.js` Z. 15); Leben hängt als System an derselben Welt (`leben_probe.js` → `verknuepfe` → `W.melde_an('leben')`) – in der Welt nachgemessen (Kurzstand, `fehlende()` in der Seite).
- `statistik.basis_nach_laden(T, null)` gibt eine gültige Basis (Test ST5 der Statistik deckt null und Kaputtes).
- Leben nach dem Laden: `t_alt` der frischen Welt ist null, die Uhr springt vorwärts → satt_bis wird nicht verschoben (`leben.js` Z. 206 verschiebt nur beim Zurückstellen).

## Ü1b – Eigene Autos und Inventar (Lauf M 10.12., 08:18, Auftrag 2026-12-10-0818-ue1b)
Rest aus dem zweiten Prüfer Ü1 (Befund 3): `autohaendler.js` (besitz) und `inventar.js` (getragen, Ablagen) hatten keinen Teil im Spielstand – nach Laden waren eigene Wagen und Ausrüstung weg.

### Was gebaut ist
- `spielstand.js` (Block MH-M Ü1b): `teil_autos(AH)` und `teil_inventar(I, Im)`, angemeldet in `melde_kerne_an` (eine Stelle für Node und Seite), Feld `nachgereicht` (W-Ü1b-2). Autos: je Wagen Kennung, Modell, Kaufpreis, Wrack, Lage über `AH.lage()` (in der Seite der Wagen des Motors), Zustand, Tuning, Farbe, Maße, dazu `n`; Laden legt heile Wagen über `AK.aufnehmen` + `AH.gestellt` ab (wie beim Kauf, einsteigbar), Wracks bleiben in der Garage. Inventar: geprüft mit den Regeln des Kerns (`I.pruefe()` auf einer Kopie, zwei Hände, Ablage bekannt).
- `menue_schicht.js` (MH-M Ü1b): übergibt `AH`, `I`, `Im` an `melde_kerne_an`; Gegenprobe `?ue1bGegenprobe=seite`.
- Nicht geändert: `autohaendler.js`, `inventar.js`, Karte, Bilder (fal 0).

### Zweiter Prüfer Ü1b (9 Befunde) – eingearbeitet, Prüfung jeweils zuerst (LM40)
- Befund 1 (Autos-Prüfung zu großzügig): Modell, Name, Preis, Länge, Breite wie im Angebot; Farbe in der Farbtafel; Zustand 0–100; Wrack nur mit Zustand ≤ 0. Lage gegen die Karte: **nicht geprüft** (offen).
- Befund 2 (Inventar): Ablage nur, wenn der Kern sie kennt (`I.ablagen()`); nicht kaufbare Platzhalter (Tresorbohrer, Sprengmittel) abgelehnt; Beute mit leerer Art abgelehnt.
- Befund 3 (`packe_beute` nimmt kg als Zeichenkette): **offen** – Fehler in `inventar.js`, heute nur mit Zahlen aufgerufen; Vorschlag: `packe_beute` prüft `typeof kg === 'number'` (Okay nötig, nicht mein Kern).
- Befund 4 (Bordsteinplätze erst einen Schritt nach dem Laden gesperrt): Laden sperrt gleich (wie `autoklau.js` Z. 208).
- Befund 5 (zweites Laden in Runde 0): `_frisch()` lehnt ab, sobald eigene Wagen oder Ausrüstung geladen sind.
- Befund 6: kein Fehler (Speichern im Auto abgelehnt).
- Befunde 7–9 (Prüfungen zu schwach): neu SWB6 (Stand aus dem Kern-Weg: Tuning am Tuner, Nitro ab Werk, Wrack abgeschleppt, im Laden gekauft, kleine Beute), SWB7 (zweites Laden), SWB2 mit Sperre, 40 Schritten gegen die gespeicherte Welt und Einsteigen über `AK.versuche()`; Gegenproben sperre, zu_streng, doppelt.
- Ausgangswert der neuen Prüfungen vor der Behebung: **4 von 7** (`art/karte3/ue1/speicherweg-b-vor-befunden.txt`).

### Prüfung (vor dem Kern geschrieben)
- `test/k3-speicherweg-b.cjs` SWB1–SWB5: Ausgangswert **1 von 5** (SWB5 ohne Aussage grün); nach dem zweiten Prüfer SWB1–SWB7 **7 von 7**; Gegenproben autos_fehlt, tuning, wagen, zaehler, lager, pruef, streng, sperre, zu_streng, doppelt **10 von 10 rot** (`art/karte3/ue1/speicherweg-b-*.txt`).
- `test/k3-speicherweg-b-welt.cjs` WB0–WB2 auf `dist/probe-m.html` (sha1 29c6f1d155a9): **3 von 3**, Gegenprobe `seite` 0 von 3 (rot). Der erste Lauf fand einen Fehler: ein Wrack hat nach dem Laden in der Seite keinen Wagen des Motors, `AH.lage()` (lageM der Probe) gab dann `y: undefined` – der nächste Stand wäre unladbar gewesen. Prüfung „nach dem Laden wieder gelesen ist ladbar“ zuerst (auf der alten Probe rot, `speicherweg-b-welt-vorher-wrack.txt`), dann Behebung: Lage am Eintrag, wenn die Lage keine Zahl ist.
- Was unbemerkt falsch sein kann: Wagen nach Laden nur in den Daten, nicht im Motor (WB2 misst `karren.includes(w.k)`); Kennung doppelt nach neuem Kauf (SWB2); Laden schreibt halb (SWB4 prüft „nichts geändert“).

## Quellen
- Überholung 10.12. Punkt 1 (`/mnt/project-files/2-stand-und-berichte/the-block-ueberholung-1012.md`, Stand 10.12.) – „jedes System mit Zustand meldet sich an“.
- `mechaniken-plan.md` Zeile Ü1 (Stand 10.12.) – Prüfregel „Speichern → Laden gibt denselben Zustand inkl. … Besitz“.
- `erfahrungen.md` Abschnitt 3 (Autos, „bis 12 Stück“, Garage) – Stand 13.11.
- `bauzettel-autohaendler-ab.md` (29.11.) und `bauzettel-inventar-ab.md` (29.11.) – Felder der Kerne.
- `verbindungen.md` Grundsatz 9 (13.11.) – nur Spieler- und Besitzzustand speichern.

## Annahmen
- Ein frisch gebauter Autohändler hat keinen Besitz – gemessen (SWB2: „frische Welt hat schon eigene Wagen“ grün).
- `stelle()` macht einen Wagen über `AK.aufnehmen` + `gestellt` einsteigbar – gelesen (`autohaendler.js` Z. 64–69, `autohaendler_probe.js` Z. 18–27); im Welttest am Wagen des Motors gemessen.
- Ablagen sind Verstecke (`Q.D.unterschlupfe`) oder Wohnungen (`inventar.js` `ablagen()`) – gelesen Z. 138–143.
- Wracks sind nicht in `AK.wagen` (`autohaendler.js` `schritt()` nimmt sie heraus) – gelesen, in SWB2 als `in_ak:false` gemessen.
