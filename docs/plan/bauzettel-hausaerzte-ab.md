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
1. Zufall nach Bewohnern hält den Weg: vorher halber Weg 151 m, 90 % 299 m; nachher 150 / 291 m (Fassung 8e; erster Bau 148 / 303 m) – Soll 90 % ≤ 1 000 m.
2. Kein Kern liest die Hausärzte (Annahme 1 aus `bauzettel-fachaerzte-ab.md`, grep).
3. Zahn- und Fachärzte werden danach gesetzt und sehen die neuen Hausarzt-Häuser (ein Haus, eine Praxis) – ihre Lage ändert sich mit (Fassung 8e gemessen: mit anderer Praxis unter 20 m 0/46, 3/55; Rand 6/46, 12/55).

## Ergebnis (Fassung 8e, nach zweitem Prüfer N3)
Erster Bau: Zufall je Viertel neu gesät (Prüfer N3 Befund 1) – behoben: ein Strang für alle Viertel; fehlende Plätze in `nicht_gesetzt` (Befund 4); Prüfung Paare für alle drei Arten und jede Nachbarpraxis (Befund 3); Kommentare, `stand`, `quelle`, toter Code (`an_strasse`, `spurnetz.json`) bereinigt (Befund 6).
Rand bis 30 m: Hausärzte 15/41 → 4/41, Zahnärzte 6/46, Fachärzte 12/55 (Bewohner 16,8 %); mit einer anderen Praxis unter 20 m: 1/41, 0/46, 3/55; westlichste 70 m der Stadt 2 von 159 Praxen (Bewohner 1,8 %; Befund 2); Weg Hausarzt 150/291 m; Fachärzte in Ringen 1,01 / 0,64 / 0,72 (zweiter Ring steigt – offen, kippbar); Versorgung 2 Befunde (alt); Selbsttest 17/17.

## Nachtrag Fassung 9b (03:1x)
Nach dem Bau von N6 zog der Zufall mit den neuen Bewohnerzahlen 7 von 55 Fachärzten unter 20 m an eine andere Praxis (Prüfung „Paare“ rot). Seitdem halten Zahn- und Fachärzte 20 m zu jeder anderen Praxis (WD41): Paare 0/41, 0/46, 0/55; Rand 4/41, 2/46, 10/55; Ringe 1,06 / 0,61 / 0,72.

## Zweiter Prüfer N3 (30.11., 01:5x, Fassung 8e erster Bau)
9 Befunde, „Baureif: nein“ (Feld `pruefer_n3`): 1, 3, 4, 6–8 behoben; 2 nach dem Strang-Fix gemessen (2/159 am Stadtrand); 5 als eigene Wahl in WD41 benannt, Ärztehäuser in früheren Poliklinik-Gebäuden außerhalb der Platte nicht gebaut (keine Quelle gelesen); 9 Text in WD42 berichtigt.
