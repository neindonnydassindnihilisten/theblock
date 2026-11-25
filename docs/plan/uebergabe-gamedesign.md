# THE BLOCK – Übergabe der Gamedesign-Läufe (Fassung 1, 25.11.2026, nach Lauf 1)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Plan, Entscheidungen und Regeln der Läufe: `docs/plan/gamedesign-1125.md`. Sperre: `docs/plan/auto-lauf.json`. Hauptspieldatei `dist/der-block-karte3.html` bleibt unverändert; alles Neue steckt in der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html`.

## Stand nach Lauf 1 (25.11.2026, 11:30–12:12, Auftrag 2026-11-25-1135-gamedesign)
**Paket 1 Geld: fertig und geprüft.**
- Kern `src/k3/geld.js` (Hülle wie `fundament.js`, Stufe `folgen`, Node und Browser): Töpfe in Pfennig (Bargeld, Konto, Verstecke, Kassen, Banken, Personen), getrennt sauber/schwarz; eine Buchung für alles; Geld entsteht und vergeht nur an benannten Quellen/Senken; schwarz wird nur über `wasche` in der Kasse eines eigenen Betriebs sauber; Konto nimmt nie Schwarzgeld; Automat (10-DM-Schritte, 1 000 DM am Tag, fremd 4 DM bzw. 1 %), Schalter mit Zeiten und Mittagspause, Ausweis-Ereignis ab 20 000 DM am Tag (auch gestückelt), Kontoführung 6 DM je Spielmonat mit Rückstand, Verlust (Tod: Bargeld weg; Überfall: an den Räuber; Konto und Verstecke bleiben), Meldungen für die Anzeige. Geldautomaten sind Plätze im Fundament (R22).
- Orte `art/karte3/geld-orte.json` aus `tools/karte3/geld_orte.py`: 4 Automaten an den Türen der Banken (Schweinspart ×2 = eigene Bank mit Schalter, Deutsch & Blank) und der Post; 2 Platzhalter-Verstecke an Fußwegen.
- Bauzettel `docs/plan/bauzettel-geld-gd.md` (Verbindungsplan, Regeln mit Herkunft, Quellen, Annahmen, Ergebnis, zweiter Prüfer). Eigene Wahlen: `gamedesign-1125.md` Abschnitt 3, „Wahlen Lauf 1“.

- claude/karte3: keine neuen Commits seit dem Abzweig (geprüft 12:12), nichts zusammenzuführen.

## Gemessen
- `node test/k3-geld.cjs` (Fassung 2, rund 5 s): **17 von 17 Prüfungen, 37 von 37 Gegenproben** – davon **31 Mutationen des Kerns** (verfälschte Kopien von `geld.js`, jede macht mindestens eine Prüfung rot). Ausgangswert vor dem Kern: `art/karte3/geld-ausgangswert.txt`.
- Langlauf 12 Spielmonate, 20 000 Zufallshandlungen: 0 Fehler nach jeder Handlung (Bilanz des Tests = Summe aller Töpfe, nichts negativ, kein Schwarzgeld auf dem Konto), 12 Kontoführungen.
- Ladetest `test/k3-geld-welt.cjs` (aus einem Arbeitsordner starten): Probe-Spieldatei lädt ohne Fehler; Prüfsumme des Probelaufs in der Seite = Node (`art/karte3/geld-probelauf.json`); Orte gleich; Knöpfe am Automaten und Versteck wirken; P öffnet das Portemonnaie. Gegenprobe gegen die Hauptspieldatei: „Geld fehlt in der Seite“.
- Hauptspieldatei: derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich (`cmp`).

## Probe-Spieldatei bauen
`GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s). `welt3.py` hängt dann `src/k3/geld.js`, die Orte und `tools/karte3/geld_probe.js` an und zeigt in „Neu zum Testen“ nur die Gamedesign-Punkte.

## Was der Projektinhaber ansehen soll (Probe-Spieldatei, Entwickler-Menü H → „Neu zum Testen“)
- **„Test: Geld – Geldautomat Schweinspart (eigene Bank)“**: Zettel unten in der Mitte, Knöpfe 50/100/500 DM abheben, „Kontostand“, Schalter (nur sauberes Bargeld; Uhr startet Montag 14 Uhr). Vorher im Entwickler-Menü „+500 DM aufs Konto“.
- **„Test: Geld – Geldautomat Deutsch & Blank (fremde Bank)“**: 4 DM Gebühr, kein Schalter.
- **„Test: Geld – Versteck“**: alles hinein, alles heraus; dann „Tod (Bargeld weg)“ oder „Überfall auf mich“ – Versteck und Konto bleiben.
- **P** öffnet das Portemonnaie; jede Änderung blendet oben kurz ein („+100,00 DM → 150,00 DM“, „Konto −104,00 DM“).
- Alles ist Platzhalter (Zettel, unsichtbarer Automat); Aussehen und Bedienung legt der Projektinhaber fest.

## Offen / Fragen für den Schlussbericht
- **Anzeige:** Soll der eingeblendete Betrag die Änderung, den neuen Stand oder beides zeigen? (jetzt: beides beim Bargeld, beim Konto nur die Änderung)
- **Zahl der Banken:** Nach Quellen hätte eine Stadt mit 82 592 Einwohnern 1996/97 rund 30–38 Geldautomaten und 30–34 Bankstellen; die Karte hat 3 Banken und 1 Post. Mehr Banken in den Generator? (Änderung an Karte und Läden – nicht in diesen Läufen.)
- Annahmen ohne Quelle: Tagesgrenze 1 000 DM, Kontoführung 6 DM, Schalterzeiten mit Mittagspause, 1 % über 400 DM (Lesart einer verstümmelten Stelle).
- Verstecke: nur zwei Platzhalter; selbst anlegen und entdeckt werden kommt mit Polizei/NPC.

## Nächstes Paket
**Paket 2 – Wirtschaft I:** Waren, Lager, Kasse je Laden (Topf `kasse:<Laden>`), Preise aus `daten/preise.json`, Benannte kaufen (Lohn, Miete), Hintergrund-Kaufkraft je Haus, Schicht „wohlhabend“ (~5 %, Vorbild recherchieren), Lkw-Lieferungen auf dem Spurnetz; Prüfung: Geld entsteht und vergeht nur an benannten Quellen (Quellen/Senken „auswaerts“ füllen), keine negative Kasse, 30 Spieltage stabil; wohin die Bank-Töpfe fließen.

## Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65), je Regel mindestens eine; keine Prüf-Schalter im Kern.
2. Zweiter Prüfer früh laufen lassen (er fand 9 durchgerutschte Fehler).
3. Nach jeder JS-Änderung `node --check` (F59 kam einmal wieder).
4. Probe nur über `GAMEDESIGN=1`; danach Hauptspieldatei per `cmp` als unverändert belegen.
5. Uhrzeiten nur aus `date`; Auftrag mit `zeit` im Format `JJJJ-MM-TT HH:MM` (sonst vergleicht `regelcheck.py start` falsch).

## Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft (17/17, 37/37), Probe-Spieldatei |
