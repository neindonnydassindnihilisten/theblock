# Bauzettel F1 – Auto-Bild der fahrbaren Wagen (Strang H, 09.12.2026, 02:49)

Auftrag 2026-12-09-0249-f1. Okay: „Ja, jetzt beheben“ (09.12., 01:19) auf die Frage „Fehler Auto-Bild beim Einsteigen im nächsten Lauf beheben (vor dem Kampf-Prototyp)?“; Rahmen „Ja, beide Stränge, 3 Tage“ (09.12., 00:00).

## Fehler
„Gezeichnete Autotexturen verschwinden, wenn man sich in ein Auto setzt“ (09.12., 01:18). Ursache (nachgelesen 02:50): `welt3.py` setzt das Bild-Auto nur bei `KB_AN=1` ein, und das gilt nur im Block des Verkehrs (`if(K3V){KB_AN=1;…`). Die fahrbaren Wagen des Motors (`karren`, `welt_motor.html` Z. 449) – Startwagen, geklaute Wagen (`autoklau_probe.js` legt den Verkehrswagen als neuen `karren`-Eintrag an), gekaufte Wagen (`autohaendler_probe.js`) – laufen davor mit `KB_AN=0` und werden immer als farbiger Kasten gezeichnet. Darum wird ein Bild-Wagen beim Klauen zum Kasten.

## Was gebaut wird
1. Haken in `welt3.py` (Block `D.get('autobild')`): die `karren`-Schleife läuft mit `KB_AN=2` (Bild an, Zähler „fahrbar“), der Verkehr weiter mit `KB_AN=1`.
2. Neigung: `neige(i0,k)` verschiebt bisher nur Ecken in `autoV`. Bei Bild-Wagen liegen die Ecken in `ABV[key]` (gleiches Format, 8 Zahlen je Ecke). Der Haken merkt sich vor dem Zeichnen des eigenen Wagens die Längen aller `ABV`-Listen und neigt danach die neuen Ecken dort mit derselben Rechnung (`neigeAB`).
3. Zähler `window.__autoBild.fahrbar` (Bild) und `.fahrbarKasten` (Kasten mit Länge 2,5–6,5 m), `.neigeAB` (geneigte Bild-Ecken).
4. Sprungpunkt „Test: Auto-Bild – einsteigen“ in „Neu zum Testen“ (Startwagen am Bahnhof).

## Was nicht
`welt_motor.html`, `fahren.js`, Bilder, Karte: unverändert. Keine neuen Bilder (0 von 5 im Bereich F1). Laster über 6,5 m und Zweiräder bleiben Kästen (wie im Verkehr). Ego-Sicht im eigenen Wagen zeichnet ihn weiter nicht (Motor).

## Was unbemerkt falsch sein kann, und womit gemessen
`test/k3-autos-bild-karren.cjs` (vor dem Bau geschrieben):
- AF1 jeder fahrbare Wagen 2,5–6,5 m wird als Bild gezeichnet (`fahrbar` = Zahl solcher Wagen in Sichtweite, `fahrbarKasten` = 0).
- AF2 nach dem Einsteigen und 3 s Fahrt wird der eigene Wagen weiter als Bild gezeichnet (Kamera hinter der Figur).
- AF3 Draufsicht über dem eigenen Wagen: Bildausschnitt mit/ohne `?autobild=0` deutlich verschieden (mittlere Abweichung > 4).
- AF4 Neigung: beim Bremsen aus voller Fahrt werden Bild-Ecken geneigt (`neigeAB` > 0), Wagen bleibt Bild.
- AF5 keine Seitenfehler; Verkehr weiter als Bild (AB2-Zähler `n` > `fahrbar`).
- Gegenprobe: `?autobild=0` → AF1 rot. Ausgangswert: Hauptfassung vor dem Bau → AF1, AF2 rot.

## Woran fertig
AF1–AF5 grün auf der neu gebauten Hauptfassung, Gegenprobe rot, Ausgangswert rot, `k3-autos-bild.cjs` weiter grün, Ladetest grün, zweiter Prüfer ohne offene Befunde.

## Quellen
- `docs/plan/mechaniken-plan.md` Abschnitt 6 (Stand 09.12., 01:19): Ursache und Vorschlag, Okay.
- `docs/plan/strang-lauf.md` Punkt 7, 8 (Stand 09.12., 01:30): Prüfung zuerst, Motor nur über Haken.
- `docs/plan/bauzettel-nacht-0712.md` (Stand 07.12.): Autos als Bild, Grenzen 2,5–6,5 m, Schalter `?autobild=0`, Stil-Befunde der Autos offen („erstmal egal“, Mechaniken-Plan 1, Punkt 2).
- `docs/plan/pruefer-vorlage.md` (Stand 15.11.): zweiter Prüfer, Befunde sind Fehler.

## Annahmen (an den Daten geprüft, 09.12., 02:50)
- `karren`-Einträge haben `f` aus `AFARBE` (Motor Z. „karren=(D.autos||[]).map(…AFARBE…)“): ja; geklaute Wagen behalten Länge und Farbe (Kopf `autoklau_probe.js`).
- `ABV[key]` und `autoV` haben dasselbe Eckenformat (8 Zahlen, x,y,z zuerst): ja (`fq` in `autoBild` schiebt 8 Werte je Ecke; `kasten` im Motor ebenso).
- `ABV` wird zu Beginn der `karren`-Schleife geleert und erst nach dem Verkehrsblock gezeichnet (`_ADRAW` vor `spurenZeichnen`): ja, also landen die fahrbaren Wagen im selben Zug.
