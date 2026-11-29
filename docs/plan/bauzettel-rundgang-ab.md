# Bauzettel „Rundgang über die ganze Stadt“ (Spur D, Lauf 4, 29.11.2026, 21:3x)

Auftrag `2026-11-29-2105-rundgang-d` (Projektinhaber 20:09: „Nur fertig machen (Vorschlag)“ – offene Pakete abschließen und prüfen; Liste: zweiter Prüfer über die ganze Stadt mit Behebung seiner Befunde). System `stadtdesign`. Keine neuen Arten, keine neuen D6-Punkte.

## Was
Der zweite Prüfer lief über alle Stellen der Spur D auf Fassung 6b (13 Befunde, Feld `pruefer_rundgang` im Auftrag). Behoben in den Grenzen der Spur D (Generator `laeden.py`, Prüfung `pruef_laeden.py`, Docs):
1. **Befunde 1–3 → WD33:** Hauptlage ohne den Kreis von 150 m um Markt und Meile; neu zählen Fußgängerzone und Häuser an der Kante des Markts (bis 12 m vom Platz). Bekleidung/Schuhe im Kern in Stufen: Fußgängerzone/Markt, dann Haupt-/Sammelstraße, Gassen zuletzt; die eigene Grenze 4 je 100 m entfällt im Kern (Quelle passt nicht zur Altstadt). Prüfungen: L24 neu (Stufe), L25 neu (Hauptlage aller neuen Läden im Haus).
2. **Befund 4 → WD34:** Kernanteil deckt den Anteil der Altstadt, nicht zusätzlich.
3. **Befund 5:** WD8 auf 300 m nachgezogen (Code und WD12 hatten 300 m).
4. **Befund 6:** Mischung der Banken an Ost-Zahlen geprüft (Bankstellenstatistik 2000) – passt, WD7 ergänzt, keine Änderung.
5. **Befund 10 → WD35**, **Befund 13 → WD4 ergänzt** (nur Docs).

## Was nicht (mit Grund, im Schlussstand)
- Befund 7 (nur Hausärzte), 8 (Leerstand), 9 (grüne Wiese am Stadtrand), 11 (Bäcker/Fleischer): neue Arten oder neue Flächen – „nichts Neues anfangen“ (20:09); offen, Fragen an den Projektinhaber bzw. Karten-Chat.
- Befund 12 (Apotheken-Paare des Bestands): Spur D ändert den Bestand nicht (342 gleich); offen.
- WD25 (4 je 100 m an Hauptstraßen, mindestens 12) bleibt für alle Läden: Antwort b des Projektinhabers; in der Altstadt ist die Grenze durch die Mindestzahl 12 je Straßenname weit.

## Quellen
- `stadtbau-regeln.md` SB10 „Dichte fällt vom Zentrum; Läden an Hauptstraßen und Ecken“, SB6 Altstadt-Parzellen 6–11 m (Stand gelesen 29.11., 21:1x); kartenregeln A26 über `bauzettel-laeden-karte3.md` (gelesen 21:1x).
- Bundesbank, Bankstellenstatistik 2000, Anlage 1 und 4, Stand 31.12.2000 (https://bundesbank.de/resource/blob/598438/a5e86722cfde8084b56df11ea909b33b/472B63F073F071307366337C94F8C870/bankstellenstatistik-2000-anlage-1-data.pdf; gelesen 29.11.2026, 21:2x): neue Länder ohne Berlin Sparkassen 2 745, Kreditgenossenschaften 1 703, Großbanken 383, Regional- und sonstige Kreditbanken 463 Bankstellen.
- Nationalatlas Bd. 10, S. 124–127 (Reisebüros, WD32): nur Zahl der Reisebüros (rund 16 200), kein Umsatz je Reisebüro (gelesen 29.11., 21:0x).
- Regeln: `ausbau-1127.md` Abschnitt 3, `pruefer-vorlage.md`, Anhang E der Gamedesign-Übergabe (3, 18); Fehler F27, F56; Lehren LD5, LD10, LD12, LD15.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Die Fußgängerzone zählte nur über den Kreis als Hauptlage – geprüft mit einer Analyse vor `versorgung_d`: im Kern 26 freie Grundstücke mit Wohnhaus an der Fußgängerzone, alle nur „Hauptlage“ durch den Kreis; dazu 125 Gassen im Kern und 46 Wohnstraßen an der Meile.
2. Die Häuser an der Kante des Markts haben teils Gassen als Straße (Nebenstraße 41, 81) – geprüft: 17 Grundstücke bis 12 m vom Platz, davon 5 an Gassen. Darum zählt die Kante des Markts selbst als Hauptlage.
3. Ohne Kreis bleibt im Kern genug Platz für Bekleidung/Schuhe ohne Gassen – geprüft im Probelauf: L24 0 (keine Gasse, solange Fußgängerzone/Markt oder Haupt-/Sammelstraße frei ist).
4. Die Altstadt verliert Supermärkte, weil an ihrer Hauptlage kaum Grundstücke ab 400 m² stehen – geprüft im Probelauf: 2 statt 1 Supermarkt der Altstadt nicht gesetzt (`nicht_gesetzt_d`); gemessen mit `pruef_versorgung.py` nach der Kette.
5. Der Bestand (342 Läden) bleibt gleich – geprüft nach der Kette mit `pruef_d_gleich.py`.
6. Ausgangswert vor dem Bau: auf Fassung 6b L24 20 und L25 10 Befunde (`art/karte3/probe-versorgung/laeden-fassung6b-ausgangswert-lauf4.txt`); im Probelauf beide 0, Gegenproben 29 von 29.

## Woran fertig
`pruef_laeden.py` L1–L25 0 und Gegenproben alle, `pruef_versorgung.py` nur Grundschulen (oder neue Befunde mit Grund), `pruef_d_gleich.py` 0, Prüfungen der Kerne neu gelaufen (Liste im Kurzstand), Probe-Spieldatei mit Sprungpunkt „Test: Stadt – Fußgängerzone (Bekleidung, Fassung 7)“ und Ladetest, Kurzstand mit Schlussstand.
