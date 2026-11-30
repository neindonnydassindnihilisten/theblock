# Bauzettel D6: Arztpraxen als Daten zur Probe (Fassung 1, 29.11.2026)

> **Stand 30.11.2026 (Lauf 5):** Die Lage der Hausarztpraxen (gierig nach Weg an Haupt- und Sammelstraßen, unten) ist ersetzt durch WD44 (`bauzettel-hausaerzte-ab.md`: Zufall nach Bewohnern, Wohnhaus mit mindestens 2 Geschossen). Zahl und Weg-Soll gelten weiter. Dazu kamen Zahn-, Fachärzte und ein Gesundheitszentrum (`bauzettel-fachaerzte-ab.md`).

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D), Umfang „Alles andere was noch dazu gehört“ – Punkt 10 der Liste aus D1 (`kurzstand-d.md`): die Stadt hat keine Ärzte (Soll 46).

## Was
`tools/karte3/aerzte_d.py` → `art/karte3/aerzte-d.json`: 46 Praxen (1 je 1 795 Bewohner), nach Bewohnern auf die Wohnviertel verteilt (`laeden.verteile_d`); je Viertel gierig das Wohnhaus mit Tür an einer Haupt- oder Sammelstraße (bis 20 m von der Spur), das die mit Bewohnern gewichtete Luftlinie am stärksten verkürzt, mindestens 80 m zur nächsten Praxis; Platte: alle Praxen des Viertels im Wohnhaus nächst der Ladenzeile (Ärztehaus). Feld `geschoss: 1`.

## Was nicht
Kein Laden, keine Änderung an Häusern, Wohnungen, Läden oder Kernen; kein Kern liest die Datei (Krankheit und Heilung baut Spur C – Hinweis im Kurzstand). Keine Namen.

## Quellen
- Bundesärztekammer, Ärztestatistik 1996: 45 687 niedergelassene Allgemein- und praktische Ärzte am 31.12.1996 (= 1 je 1 795 EW); Sozialatlas Rostock 1997, Karte II.3.1 (Vertragsärzte 1,9 je 1 000, Stadtmitte 6,3, Lichtenhagen 0,9).
- Niederlassung in Wohnhäusern nach dem Ende der Polikliniken (1990–1992): Rundgang des zweiten Prüfers D5 B2 (nicht an einer Quelle geprüft).

## Annahmen
- **A1** Jedes Wohnhaus mit Tür hat einen Punkt im Gehwegnetz (`gehwege.json` → `tueren`) – geprüft: 3 445 Türen für 3 371 Häuser.
- **A2** Genug Häuser an Haupt-/Sammelstraßen je Viertel – geprüft im Lauf: 46 von 46 gesetzt.

## Messen
`pruef_versorgung.py` (arzt: Anzahl ≥ 46, 90 % ≤ 1 000 m Fußweg); Ausgangswert 0 Praxen, gemessen 29.11., 17:5x: 46 Praxen, halber Weg 150 m, 90 % 309 m.
