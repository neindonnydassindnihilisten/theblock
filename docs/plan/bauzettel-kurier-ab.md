# Bauzettel A7a – Kurier vom Kiosk (Spur A „Geld und Aufstieg“, Lauf 18–19, 30.11.2026)

Auftrag 2026-11-30-0108-ausbau-a (bezug 2026-11-27-1607; Okay „Offene Punkte abarbeiten (Vorschlag)“, 30.11., 00:31 – „sobald B frei oder fertig ist, A7“). Zweig `claude/ausbau-geld`. Teil a von A7 „Jobs am Steuer“ (Taxi fahren, Kurier, Lieferfahrer, Bus- und Straßenbahnfahrer).

**Warum jetzt und nur dieser Teil (nach Vorschlag, 30.11., kippbar):** Spur B ist fertig, ihr Zweig lässt sich hier aber nicht ohne Konflikte hereinholen (Anweisung: dann nicht). Der Kurier braucht den Verkehr nicht: er geht zu Fuß oder hält mit dem eigenen Auto an der Tür – das Auto liest er über dieselbe Übergabe wie die Telefon-Aufträge (`auto () → { id, v }`; in Spur B ist `T.auto` ein Wagen mit `id` und `v`, nachgeprüft in `bauzettel-steuer-ab.md`). Taxi fahren, Lieferfahrer, Bus und Bahn brauchen den Verkehr von Spur B und bleiben für den Zusammenführ-Lauf.

## 1. Was gebaut wird
Kern `src/k3/kurier.js` (Hülle wie `fundament.js`, Stufe „folgen“, eigener fester Zufall, Geld nur über `geld.js`):
- (Fassung 1; seit Fassung 3 gilt Abschnitt 6) Am Kiosk (Art `kiosk`, geöffnet, bis 8 m an Tür oder Mitte) eine **Runde annehmen**: 6 Päckchen an 6 Haustüren von Wohnhäusern bis 400 m vom Kiosk (gewählt nach festem Zufall aus Saat, Kiosk, Spieltag und Runde; je zwei Ziele mindestens 30 m auseinander). Die Päckchen gehen der Reihe nach; das jeweils nächste Ziel ist bekannt.
- **Frist je Päckchen:** Weg Luftlinie × 1,32 ÷ 4,25 m/s + 24 echte Sekunden (wie der Kurier der Telefon-Aufträge, Stufe 1), ab Annahme bzw. ab dem vorigen Päckchen.
- **Übergabe:** zu Fuß bis 2 m an der Haustür (wie `telefon.js kurier_m`) oder im eigenen Auto bis 8 m und langsamer als 1 m/s (wie `fahrgast_m`, `steht_v`).
- **Lohn:** je Päckchen 12 DM, jedes weitere geschaffte der Runde 2 DM mehr (`daten/preise.json` „kurier“: je 12, mehr 2) – sauber, im Augenblick der Übergabe aus dem Topf der Bewohner über die Kasse des Kiosks (wie Lohn in `arbeit.js`: Topf → Kasse → Bargeld, die Kasse bleibt gleich; fehlt dem Topf sauberes Geld, wird gekürzt).
- **Ende der Runde:** alle 6 übergeben; Frist verpasst (die übrigen Päckchen gehen zurück, nichts mehr verdient); aufgeben; Gewahrsam; Festnahme. Höchstens 3 Runden je Kiosk und Spieltag.
- **Sperren:** keine Runde als Gesuchter (ab Stufe 1, wie Arbeit), im Gewahrsam, als Fahrgast, drinnen, während einer Schicht der Anstellung, eines Tagelohns, der Straßenmusik oder eines Telefon-Auftrags (eine Tätigkeit zur Zeit – Leiter A12); Speichern während einer Runde gesperrt (wie Telefon-Auftrag).
- **Ereignis** `job_kurier` an der Haustür (Klasse „job“, `npc.js` ARTEN, markiert AUSBAU-A): Leute in der Nähe sehen die Übergabe (Jobs melden ihre Vorgänge, `ausbau-lauf-a.md` 6).

## 2. Was nicht gebaut wird
Kein Taxi, kein Lieferfahrer, kein Bus und keine Bahn (Verkehr von Spur B); kein Fahrrad, kein Moped; kein Ruf (ein sauberer Nebenjob); kein Trinkgeld; keine Namen, Sätze, Bilder (Platzhalter); keine Wege über das Fußnetz (Luftlinie × 1,32 wie die Telefon-Aufträge).

## 3. Verbindungsplan
| Womit | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Kurier ↔ Geld, Wirtschaft | Topf der Bewohner → Kasse des Kiosks → Bargeld, im selben Augenblick | Geld aus dem Nichts; Lohn doppelt; Lohn ohne Übergabe; Schwarzgeld | K3, K5 |
| Kurier ↔ Betriebe | Kiosk offen, nicht pleite | Runde an einem Kiosk, der zu oder pleite ist | K1 |
| Kurier ↔ Arbeit, Kleinkram, Telefon | Zähler und Zustände der Kerne (LA7) | zwei Tätigkeiten zugleich | K2 |
| Kurier ↔ Polizei I/II | Fahndung, Gewahrsam, drinnen, Festnahmen-Zähler | Runde als Gesuchter; Runde läuft im Gewahrsam weiter | K2, K4 |
| Kurier ↔ Auto des Spielers | `auto () → { id, v }` | Übergabe aus dem fahrenden Auto | K3 |
| Kurier ↔ Leute I | Ereignis `job_kurier` | Ereignis ohne Übergabe; Übergabe ohne Ereignis | K6 |
| Kurier ↔ Spielstand | Speichern gesperrt während einer Runde | Runde halb gespeichert | K7 |

## 4. Was unbemerkt falsch sein kann und womit gemessen wird
Frist nur am Schrittende geprüft (Zeitsprung über die Frist zahlt trotzdem – LA7) → K4 mit Vorspulen; Lohnstufe falsch gezählt (verpasste zählen mit) → K3 mit Zählung je Päckchen; Ziele weit oder doppelt → K1 über alle Kioske; Geld aus dem Nichts → `geld.pruefe` in jedem Fall; Spielstart, anderer Starttag, Mitternacht, Pleite des Kiosks während der Runde → K4/K5. Ausgangswert: Prüfung vor dem Kern (alles rot, „Kern fehlt“).

## Quellen
- `docs/plan/erfahrungen.md` Abschnitt 12 (gelesen 30.11.2026): „**Kurier** vom Kiosk (6 Päckchen an Haustüren, jedes mit Zeitlimit, Lohn steigt)“.
- `daten/preise.json` (gelesen 30.11.2026): `kurier` {je: 12, mehr: 2}.
- `src/k3/telefon.js` (gelesen 30.11.2026): Frist Kurier Weg ÷ 4,25 + 24 s (Stufe 1), Übergabe 2 m zu Fuß, 8 m und < 1 m/s im Auto.
- `src/k3/arbeit.js` (gelesen 30.11.2026): Lohn Topf → Kasse → Bargeld, nur sauber, Kürzung; gesucht ab Stufe 1.
- `docs/plan/ausbau-1127.md` Abschnitt 1, 4 und Nachtrag 30.11., 00:31 (gelesen 30.11.2026).

## Annahmen (vor dem Bau an den Daten geprüft)
1. Jeder Kiosk hat Wohnhäuser bis 400 m mit Gehwegtür – zu prüfen in K1 über alle Kioske der Daten (`wirtschaft.json` häuser mit `b` > 0, `gehwege.json` tueren); Kioske ohne 6 Ziele bieten keine Runde an (Grund `keine_ziele`).
2. 3 Runden je Kiosk und Tag, 400 m, 30 m Abstand: Annahmen A (kippbar).
3. Die Kasse des Kiosks braucht keine Deckung (das Geld kommt aus dem Topf der Bewohner, wie bei Pfand und Lohn).

## 5. Nachtrag Lauf 19 (30.11.2026, Auftrag 2026-11-30-0558-ausbau-a; übernommen nach Limit)
- **Gemessen statt angenommen:** Prüfung 7/7, Gegenproben Fassung 1 **47 von 51** (`art/karte3/kurier-test.txt` des Laufs): nicht erkannt „Pleite egal beim Annehmen“ (gleichwertig – die Pleite nimmt dem Laden die Öffnungszeiten, gestrichen), „Häuser ohne Bewohner“ (Regel stand zweimal im Kern, LA18 – jetzt nur `tueren_aus`), „Lohn bleibt in der Kasse“ (Mutation brach die Klammer, Kern lud nicht, F68 – berichtigt), „Prüfsumme ohne Runde“ (K7 sah nur Zähler – neuer Fall: dieselbe Runde zu anderer Zeit).
- **Fassung 2 des Kerns:** (a) beginnt während der Runde eine andere Tätigkeit, endet die Runde (Wahl E4); (b) die Prüfsumme kennt die verbrauchten Runden je Kiosk (vorher nur je Tag – zwei Welten mit Runden an verschiedenen Kiosken hatten nach dem Aufgeben dieselbe Summe); (c) Haustüren an einer Stelle. Ausgangswert der neuen Fälle am Kern Fassung 1: 5 von 7 (`kurier-lauf19-ausgangswert.txt`).
- **Verknüpfung in `gesamt.js`:** drei Zeilen wiederholten die Telefon-Stelle wörtlich – drei Gegenproben der Telefon-Gesamtprüfung fanden ihre Stelle zweimal (`k3-stellen-einmal`), eigene Zeilen jetzt. Neue Gesamtprüfung `test/k3-kurier-gesamt.cjs` (GK1–GK5: angemeldet, Haustüren der Probe = `tueren_aus`, ganze Runde mit echtem Geld; Festnahme, Gewahrsam, drinnen, Fahndung; Auto und Fahrgast; eine Tätigkeit zur Zeit; Spielstand gesperrt, Gleichlauf, unberührt) mit 17 Gegenproben; Ausgangswert an der Verknüpfung von Lauf 18: 3 von 5 (`kurier-gesamt-ausgangswert.txt`).

## 6. Zweiter Prüfer (Lauf 19, 30.11.2026) und Fassung 3
13 Befunde, 19 von 23 Fehlervarianten grün (davon 5 gleichwertig). Behoben bzw. entschieden (Wahl E6, nach Vorschlag, 30.11., kippbar):
1. **Übergabe aus dem Auto** – bleibt (altes Spiel: „zu Fuß oder mit allem, was fährt“), die Begründung im Kern war falsch („wie Telefon“: der Telefon-Kurier übergibt nur zu Fuß); 8 m ist der Abstand Bordstein–Tür des Fahrdiensts. Neu: eigene Frist im Auto (6,0 m/s = 3,5 × 5,5 ÷ 3,2 nach dem Verhältnis des alten Spiels).
2. **Umweg 1,32** – hat eine Quelle (gemessener Median Netzweg ÷ Luftlinie, `bauzettel-telefon-ab.md` Annahme 4); im Kern jetzt genannt.
3. **Tempo** – 3,5 m/s wie Telefon-Stufe 0 (Einstiegsjob der Leiter), nicht Stufe 1.
4./5. **Ziele** – jetzt eine Kette wie im alten Spiel (`door(f,35,110)`): jedes nächste Ziel 35–110 m vom vorigen Punkt, das erste 35–110 m von der Kiosktür (nie an der Tür), je zwei mindestens 30 m auseinander; gemessen 31 von 33 Kiosken mit Angebot (K1, Soll ≥ 80 %).
6. **Schnell-Zuschlag** gebaut: Lohn × (1 + 0,5 × Rest der Frist ÷ Frist), auf 10 Pf (altes Spiel `deliver`, Kommentar in `src/05-preise.js`). Eine Runde bringt 102–153 DM.
7. **Wer zahlt** – bleibt: die Empfänger (Topf der Bewohner) zahlen die Zustellung, der Kiosk reicht durch (wie Lohn in `arbeit.js`); kein Geld aus dem Nichts.
8. **Spielstand** – Teil „kurier“ (Spieltag, Runden an diesem Tag, Nummer), `spielstand.js` Fassung 4; alte Stände (Fassung 3) werden abgelehnt.
9. **Grenze je Spieler** – höchstens 3 Runden je Spieltag für den Spieler (nicht je Kiosk): höchstens ~460 DM am Tag.
10. **Eine Tätigkeit zur Zeit** – auch eigener Flohmarkt-Stand und laufender Überfall (wie `spielstand.kann`). Gesucht während der Runde läuft weiter (nur der Beginn ist gesperrt, wie die Schicht der Arbeit).
11. **Auskunft** zählt nichts mehr (die Anzeige fragt sie in jedem Bild; Prüfsumme hing an der Anzeige).
12. **Tagesstand** statt einer Liste je Kiosk und Tag (wächst nicht mehr).
13. **Welches Auto** – jedes, das der Spieler fährt (`T.auto`), wie im alten Spiel; „eigenes“ im Text gestrichen.
- Grüne Varianten als Gegenproben eingetragen (Namen „P …“): V1, V2, V4, V5, V7, V8, V10, V12, V15, V17, V19, G1 (in der Gesamtprüfung); gleichwertig: V3 (Tempo ändert sich nie), V6, V9 (Grund der Buchung liest keine Regel), V13, V14, V21, V22, dazu „Pleite egal beim Annehmen“ (die Pleite nimmt die Öffnungszeiten).
- Neue Fälle: Mitternacht (ein Kiosk rund um die Uhr offen, weil heute alle um 22 Uhr schließen), Tempo 60, Frist ±0,4 s, Kiosk mit Tür abseits der Mitte, rückwärts fahrendes Auto, Kasse sauber und schwarz einzeln, halbe Frist → 1,25-fach, Ereignis mit Haus und Nummer, Selbstprüfung an kaputter Runde, Speichern/Laden am selben Tag (GK5).
