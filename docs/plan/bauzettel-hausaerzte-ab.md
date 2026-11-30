# Bauzettel „Hausärzte nach der Regel der Praxen“ (Spur D, Lauf 5, Paket N3, 30.11.2026, 01:5x)

Auftrag `2026-11-30-0105-nacht-d`. System `stadtdesign`. Offener Punkt aus dem zweiten Prüfer N1/N2 (Befund 2, Runde 2 Befund 3): „Über die Hälfte der Praxen in der Nordvorstadt liegt an den Rändern des Viertels … Ursache ist allein der Filter ‚Tür an Haupt- oder Sammelstraße‘“. Zahn- und Fachärzte haben die Ursache seit Fassung 8c/8d nicht mehr; die 46 Hausarztpraxen (Lauf 1, WD22) noch. Entschieden nach Vorschlag, 30.11., kippbar (WD44).

## Was
- `tools/karte3/aerzte_d.py`, Hausarzt-Schleife (außer Platte): dieselbe Regel wie Zahnärzte (WD41) – Wohnhaus mit mindestens 2 Geschossen, eigener Zufallsstrang (`SAAT`-arzt) gewichtet mit den Bewohnern, ein Haus eine Praxis, 80 m zur nächsten Hausarztpraxis (wie bisher). Zahl (46, 1 je 1 795) und Verteilung auf die Viertel bleiben; das Ärztehaus der Platte bleibt.
- **Prüfung zuerst:** `pruef_versorgung.py` misst je Art den Anteil der Praxen bis 30 m vom Rand ihres Viertels gegen den Anteil der Bewohner dort (Befund über dem Doppelten); Gegenprobe „Zahnärzte an den Rand gelegt (Kette)“.

## Was nicht
Keine neue Zahl, keine Läden, keine Häuser; kein Kern liest `aerzte-d.json`. Die Kennungen A01–A46 bleiben, ihre Häuser ändern sich (nur Daten zur Probe).

## Verbindungsplan
Wie `bauzettel-fachaerzte-ab.md` (liest wirtschaft.json, gehwege.json, laeden.json, lage.json, haeuser.json; schreibt nur aerzte-d.json; Leser Prüfung und Probe). Was nie passieren darf: Zahl je Viertel ändert sich; Hausarzt-Weg 90 % über 1 000 m; neue Paare (Prüfung Paare); Praxis im eingeschossigen Haus.
- **Ausgangswert** (Fassung 8d, 01:5x): `art/karte3/probe-versorgung/versorgung-n3-ausgangswert.txt` – Befund „arzt: 15 von 41 Praxen bis 30 m vom Rand ihres Viertels (37 %; Bewohner dort 16,8 %)“; Zahnärzte 11/46, Fachärzte 7/55 ohne Befund.

## Quellen
- Zahl: Ärztestatistik 1996 (WD22, unverändert). Lage: keine Quelle für die Lage von Praxen; SB10 nennt nur Läden an Hauptstraßen – eine Praxis im Obergeschoss braucht keine Ladenfront (WD41).
- Regeln: LD19 (derselbe Rechenweg auf wenigen Kandidaten ergibt Muster), F56.

## Annahmen
1. Zufall nach Bewohnern hält den Weg: vorher halber Weg 151 m, 90 % 299 m; nachher 148 / 303 m (gemessen) – Soll 90 % ≤ 1 000 m.
2. Kein Kern liest die Hausärzte (Annahme 1 aus `bauzettel-fachaerzte-ab.md`, grep).
3. Zahn- und Fachärzte werden danach gesetzt und sehen die neuen Hausarzt-Häuser (ein Haus, eine Praxis) – ihre Lage ändert sich mit (gemessen: Paare 1/46, 3/55; Rand 8/46, 9/55).

## Ergebnis (Fassung 8e)
Rand bis 30 m: Hausärzte 15/41 → 8/41, Zahnärzte 8/46, Fachärzte 9/55 (Bewohner 16,8 %); Paare unter 20 m 1/46, 3/55; Fachärzte in Ringen 1,06 / 0,64 / 0,69; Versorgung 2 Befunde (alt); Selbsttest 17/17.
