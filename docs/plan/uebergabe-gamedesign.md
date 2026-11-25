# THE BLOCK – Übergabe der Gamedesign-Läufe (Fassung 2, 25.11.2026, nach Lauf 2)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Plan, Entscheidungen und Regeln der Läufe: `docs/plan/gamedesign-1125.md` (eigene Wahlen in Abschnitt 3, „Wahlen Lauf 1/2“). Sperre: `docs/plan/auto-lauf.json`. Hauptspieldatei `dist/der-block-karte3.html` bleibt unverändert (derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich); alles Neue steckt in der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` (13,0 MB).

## Stand
| Paket | Lauf | Stand | Kern | Prüfung |
|---|---|---|---|---|
| 1 Geld | 1 (25.11., 11:30–12:12) | fertig, geprüft | `src/k3/geld.js` | `test/k3-geld.cjs` 17/17, 37 Gegenproben (31 Mutationen); `test/k3-geld-welt.cjs` |
| 2 Wirtschaft I | 2 (25.11., 12:13–13:26) | fertig bis auf sichtbare Lkw (→ 2b) | `src/k3/wirtschaft.js`, Tabellen `daten/wirtschaft.json`, Daten `art/karte3/wirtschaft.json` aus `tools/karte3/wirtschaft_daten.py` | `test/k3-wirtschaft.cjs` 17/17, 53 Gegenproben (48 Mutationen in `test/k3-wirtschaft-mutationen.cjs`, 5 Datenfehler); `test/k3-wirtschaft-welt.cjs` |

- claude/karte3: keine neuen Commits seit dem Abzweig (geprüft 12:12), nichts zusammenzuführen.

### Paket 2 Wirtschaft I in Kürze (Bauzettel `docs/plan/bauzettel-wirtschaft-gd.md`)
- 327 Läden mit Kasse (Geld-Topf), Lager je Ware, Preis aus der Tabelle (Kippen, Zeitung, Flachmann aus `daten/preise.json`), bis +30 % bei Mangel, Nachbestellung unter halbem Soll, Lieferung am nächsten Tag 6–10 Uhr (bezahlt bei Lieferung), Verkauf nur an Öffnungstagen, Kapazität nach Arbeitsplätzen; Lohn, Abgaben, Gewerbemiete und Entnahme im Monatstakt (Kette: Gewinn nach auswärts).
- 3 371 Häuser (80 114 Bewohner ohne die Benannten) als Zahlen: Einkommen, Miete, feste Ausgaben, tägliche Einkäufe bei den nächsten Läden; 5 % Wohlhabende (Altstadt, Nordvorstadt).
- 2 478 Benannte mit Lohn/Rente/Amt, Miete (nur mit eigener Wohnung) und je Besuch aus dem Tagesplan einem Kauf.
- Gebühren der Geldautomaten fließen an Bank und Post. Vorspulen rechnet vollständig nach.

## Gemessen (Langlauf 91 Spieltage)
- Geldmenge 47,3 → 45,9 → 45,7 Mio. DM; Summe aller Töpfe = Zufluss − Abfluss an jedem Tag; nichts negativ.
- 8 948 Lieferungen, kein Fach länger als 3 Tage leer; 18 von 327 Läden „in Not“ (Kasse unter einem Monat Fixkosten) – Kandidaten für Pleite in Paket 3.
- Benannte: 8,6 % der Besuche ohne Geld (vor allem ohne Arbeit), 0 bei geschlossenem Laden.
- 49,9 Mio. DM Kaufkraft gingen über die Kapazität der Läden hinaus nach auswärts → die Karte hat wenige Läden für ihre Bewohner.
- Umsatz je Laden und Monat: Kaufhalle 375 000, Supermarkt 257 000, Bäckerei 84 000, Kiosk 62 000, Kneipe 24 000, Friseur 24 000 DM.
- Ein Spieltag der ganzen Stadt rund 33 ms in Node; im Spiel verteilt auf 1 440 Spielminuten.

## Probe-Spieldatei bauen und prüfen
- Bauen: `python3 tools/karte3/wirtschaft_daten.py` (nur wenn Bevölkerung oder Läden neu sind), dann `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s).
- Prüfen: `node test/k3-geld.cjs` (5 s), `node test/k3-wirtschaft.cjs` (rund 6 min, im Hintergrund starten), dann aus einem Arbeitsordner `node test/k3-geld-welt.cjs` und `node test/k3-wirtschaft-welt.cjs`.

## Was der Projektinhaber ansehen soll (Probe-Spieldatei, H → „Neu zum Testen“)
- **„Test: Geld – Geldautomat Schweinspart (eigene Bank)“**, **„Test: Geld – Geldautomat Deutsch & Blank (fremde Bank)“**, **„Test: Geld – Versteck“** – P öffnet das Portemonnaie; Knöpfe im Entwickler-Menü „Geld (Probe)“.
- **„Test: Wirtschaft – Kiosk“**, **„Test: Wirtschaft – Supermarkt“**, **„Test: Wirtschaft – Kneipe“** – rechts der Laden-Zettel (Kasse, Umsatz, Lager/Soll, Preis, Lieferung); im Entwickler-Menü „Wirtschaft (Probe)“: „Stadt-Kennzahlen“, „Lager dieses Ladens leeren“ (Preis +30 %), „1 Spieltag vorspulen“ (am nächsten Morgen ist geliefert).
- Alles Sichtbare ist Platzhalter (Zettel); Aussehen, Namen der Waren und Bedienung legt der Projektinhaber fest.

## Offen / Fragen für den Schlussbericht
- **Anzeige des Geldes:** Änderung, neuer Stand oder beides? (jetzt: Bargeld beides, Konto nur die Änderung)
- **Zahl der Banken und Läden:** Nach Quellen hätte die Stadt rund 30 Bankstellen; die Karte hat 3 Banken und 1 Post. Ebenso übersteigt die Kaufkraft der 82 592 Bewohner die Läden der Karte (49,9 Mio. DM in 3 Monaten nach auswärts) – mehr Läden im Generator oder Grenze so lassen?
- **Kinder im Haushalt:** Schüler und „zu Hause“ zahlen jetzt keine Miete (Haushalt) – so gewollt?
- Annahmen ohne Quelle (Bauzettel, mit **A** markiert): Tagesgrenze, Kontoführung, Schalterzeiten, Ausgaben je Kopf, Abflüsse, Kapazität, Lohnkosten, Gewerbemiete, Bons.
- Autohändler, Fahrschule, Pfandhaus leben vereinfacht von Kundschaft von auswärts; Benannte kaufen nur die erste Ware eines Ladens.

## Nächstes Paket
**Tiefe wie GTA (25.11.2026, 13:46, Projektinhaber: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“):** alle weiteren Pakete schlanker – Regeln dazu in `gamedesign-1125.md`, Nachtrag am Ende von Abschnitt 3. Geld und Wirtschaft I bleiben so, wie sie sind (Antwort „So lassen“, 25.11.2026, 13:48). Für 2b heißt das: nur ein Lieferwagen in der Nähe des Spielers zur Lieferzeit, keine Fahrten durch die ganze Stadt.

**Paket 2b – Lieferungen als Lkw auf dem Spurnetz:** Das Ereignis `lieferung_bestellt` (mit Laden und Zeit 6–10 Uhr) wird zu einer Fahrt eines Lieferwagens vom Stadtrand (Gewerbe am Güterbahnhof) zum nächsten Parkplatz am Laden und zurück, im Verkehr (`src/k3/verkehr.js`, nicht `fahren.js`); fern nur Zahlen, nah sichtbar. Prüfung zuerst: jede Lieferung hat eine Fahrt, die Fahrt kommt im Fenster an, kein Lkw bleibt hängen. Danach **Paket 3 – Wirtschaft II** (Pleite und Neueröffnung – Messgröße „in Not“ steht schon –, Überfall-Folgen, Schutzgeld, eigene Betriebe, Waschen über `geld.wasche`).

## Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65) in einer eigenen Datei, je Regel mindestens eine; dazu verfälschte Datensätze für die Datenprüfungen.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung (Lauf 1: 9 von 12 grün; Lauf 2: 9 von 12 grün, danach 0).
3. Neue Kommentare nur auf eigene Zeile oder ans echte Zeilenende – F59 kam in Lauf 2 zweimal wieder (`geld_probe.js`, `test/k3-wirtschaft.cjs`), einmal fand `node --check` es nicht.
4. Messung im Test über Beobachtung der Aufrufe (Geld-Kern, `laden_tag`), nicht über Tagesfenster – ein Fenster von 00:00 bis 24:00 zählte die Minute 0 des nächsten Tags mit.
5. Uhrzeiten nur aus `date`; Auftrag mit `zeit` im Format `JJJJ-MM-TT HH:MM`; jeder Auftrag nach 12 Uhr muss mit Uhrzeit in `docs/plan/uebergabe.md` stehen (Abnahme).

## Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft |
| 2 | 25.11., 12:13–13:26 | 2 Wirtschaft I | fertig ohne sichtbare Lkw (→ 2b), geprüft |
