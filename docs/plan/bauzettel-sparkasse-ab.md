# Bauzettel „Abstand der Sparkassen-Filialen“ (Spur D, Lauf 6, Paket N11, 30.11.2026, 08:1x)

Auftrag `2026-11-30-0815-sparkasse-d` (Nachtauftrag 30.11., 00:31). System `stadtdesign`. Anlass: Rundgang des zweiten Prüfers Lauf 6, Befund 4 („zwei Sparkassen 156 m auseinander an derselben Sammelstraße“).

## Was
- `laeden.py` (`versorgung_d`, `frei`): eine neue Filiale „Schweinspart“ hält 250 m zu jeder anderen (Bestand eingeschlossen); findet sie keinen Platz, wird die Stelle eine Genossenschaftsbank (`[Bank n]`, Gruppe `genossenschaft`).
- **Prüfung zuerst** (`pruef_versorgung.py`): Befund „bank: Sparkassen-Filialen unter 250 m“ (Paare mit mindestens einer neuen Filiale) mit Gegenprobe „Sparkassen nebeneinander“. Ausgangswert (Fassung 10c, `versorgung-n11-ausgangswert.txt`): 3 Paare (L365–L367 156 m, L371–L373 236 m, L034–L370 249 m).

## Was nicht
- Hafenvorstadt so dicht wie der Kern (Befund 4, erster Teil): Rundung nach größten Resten – WD34 berichtigt, nicht gebaut.
- Großbanken am Markt (61–104 m): bleiben, Banken am Markt liegen in echt nebeneinander (SB10).

## Verbindungsplan
Schreibt `laeden.json` (Banken der Vorstädte an anderer Stelle, Kennungen danach rücken – LD14; ganze Kette neu). Wer es liest: alle Kerne über `wirtschaft.json`, `geld-orte.json` (Automaten an Banken: Sparkasse gebührenfrei, fremde Bank 4 DM – mehr Genossenschaftsbanken heißt mehr fremde Automaten für das Konto des Spielers). Was nie passieren darf: Bank ohne Automat (G11 in `k3-geld.cjs`), Sparkassen unter 250 m (Befund), Häuserformen ändern sich (`pruef_d_gleich.py`), **eine verschobene Bank verdrängt einen Markt aus dem einzigen passenden Haus** (zweiter Prüfer N11, Befund 4 – seit N11b werden die Märkte zuerst gesetzt, WD54), die Mischung Sparkasse : Genossenschaft kippt (Prüfung mit Gegenprobe).

## Quellen
- 250 m: eigene Wahl ohne Quelle (WD53). Zahl der Sparkassen-Stellen 2 : 1 gegen Genossenschaftsbanken in den Vorstädten: WD7 (Bankstellenstatistik 2000, neue Länder).
- Vorbilder: SB10, WD7, WD11, L6; Regeln F27, F56, LD18 (neue Bedingung kann spätere Zeilen verschieben – Prüfungen aller Arten der Gruppe lesen).

## Annahmen (vor dem Bau an den Daten geprüft)
1. Nur Sparkassen tragen einen Kettennamen unter den neuen Banken (geprüft: Gruppen `sparkasse` → „Schweinspart“, sonst Platzhalter).
2. Die Lage folgt weiter dem Gewinn an Weg (WD11); die Sparkasse nimmt die beste Stelle mit Abstand.

## Woran fertig
Kein Befund „bank: Sparkassen …“, Selbsttest grün, L1–L26 0, `pruef_d_gleich` 0, Geld G11 grün, Kerne mit Ursachen, Probe, zweiter Prüfer.

## Zweiter Prüfer N11 (08:4x, „N11 haltbar: nein“) → N11b
- 250 m halten alle (engstes Paar 258 m); kein Raster genau bei 250 m; kein Viertel ohne Sparkasse; Automat je Bank, Post 60 m, Abstände, 2 : 1 unverändert.
- **Befund 4:** die um 42 m verschobene Sparkasse L370 nahm das Haus G3136 – das einzige Haus ab 500 m² dort; der Markt L395 fiel weg (Ostvorstadt 5 → 4 Märkte), dafür passte ein Eckladen mehr. → N11b: Märkte zuerst (WD54).
- Rückfall auf die Genossenschaftsbank kam nie vor und war ungeprüft → Prüfung der Mischung mit Gegenprobe.
- Texte: WD53 (Rasterabstand), Sprungpunkt-Text „6/2“ (alle 8 ungesetzten Märkte tragen denselben Grund), veralteter Satz im Nachtrag Fassung 10 – berichtigt; nicht genannt waren Bewohner +7, 32 von 160 Telefonzellen an anderer Stelle (Auswahl der Reihe nach, hängt an den Bewohnern), 80 neue Kennungen – im Kurzstand.

## Ergebnis N11b (09:1x)
- Märkte zuerst: 15 neue Märkte (vorher 12), Lebensmittel 21 (Weg 235/483 m), 5 Märkte ohne Platz (3 Altstadt, 1 Nordvorstadt, 1 Hafenvorstadt), Eckläden Ostvorstadt 2 von 4 (Befund wie Fassung 10). Sparkassen 17 : Genossenschaft 8 in den Vorstädten (Prüfung ≥ 3 : 2), alle Sparkassen ≥ 250 m. Kennungen ab L343 neu (Märkte zuerst).
- Dazu WD55 (Zelle nicht vor der Wache) nach Polizei I P2.
- Nebenwirkungen gegen Fassung 10c (zweiter Prüfer N11b): 125 Läden mit neuen Kennungen, 69 von 160 Telefonzellen an anderer Stelle (11 statt 13 in Plattenhöfen), Weg zur Bank 182/381 → 188/385 m, zum Automaten 168/374 → 175/378 m. Zweiter Prüfer N11b: „haltbar: ja“ (Texte berichtigt, Gesamt auf den neuen Zellen nachgelaufen).
