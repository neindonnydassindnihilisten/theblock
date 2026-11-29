# Zweiter Prüfer B1f, Runde 2 (Lauf 10, 29.11.2026, ~13:0x; Stand 02b0b42; nichts im Repository geändert)

## Neue Fehler durch Fassung 2
1. **Gegenseitiges Warten für immer:** Steht der Hintere, gibt der Vordere nach; steht dann auch der Vordere, gibt der Hintere weiter nach. Gemessen: 58 von 337 Fällen (8 Engstellen 12/4,4 m, beide im Stand ohne Berührung, 40 s), ohne Regel 0. Im Bild nimmt Regel 18 sie nicht heraus.
2. Ein Wagen im Bogen sieht einen Wagen im parallelen Bogen nicht mehr (234 parallele Bogenpaare; nicht gemessen).
3. Wer steht, sieht keine Gefahr, bis er anfährt (hängt mit 1 zusammen).

## Befunde aus Runde 1
- Offen: 1 (Vollbremsung bis 9 m/s² ist geblieben; N8 erst ab 40 m), 4 (Heck noch am Knick, Nase im Ausfahrtbogen; für 12 m kein Fall gefunden), 6 (Bus von oepnv.js ohne Länge gesetzt), 8, 9, 13 (siehe neuer Fehler 1).
- Teilweise: 3 (Bremsen im Bogen), 5 (Spurwechsel-Versatz), 11 (N4 nur 6 Richtungen), 12 (neue Sollwerte ohne Quelle: n8_folge, vor_n8, n11_vor, n12_*).
- Behoben: 2, 7, 10.

## Fehlervarianten (6 gebaut)
- Rot: W1 Vorausschau endet 10 m vor dem Spurende (N8), W2 Rand 0,06 m (N8), W4 steh_v 3,0 (N5), W6 Bögen davor nicht angesehen (N8).
- Grün: **W3** Gleichstand bis 1 m statt 1 µm; **W5** kein echter Kasten des anderen bei t = 0.

## Behebung (Lauf 10, 13:0x–13:3x)
- 1 → Regel 8 („stehen alle, fährt einer“, verkehr.md): stehen beide und wartet einer länger als seine Geduld (STIL.geduld_s), fährt der, der länger wartet (bis 0,15 s gleich: kleinere Nummer); Prüfung N14 (48 Fälle, 60 s: alle kommen weiter, Schritte mit Berührung 275 gegen 346 ohne Regel). N11 läuft dafür 15 s (kleinste Geduld).
- W3 → N10 prüft dazu „Nr. 1 liegt 0,5 m hinten“. Dabei gefunden: wer in der Reihe zuerst fuhr, lag beim Vergleich schon einen Schritt weiter – die Lage für „wer hinten liegt“ ist jetzt die vor dem Schritt (V.nbVor).
- W5: gleichwertig in allen Prüfungen (der Kasten von t = 0 trägt nur Versatz und Heck im Bogen; N12 zeigt den Spurwechsel ohne Berührung).
- 2: Gestrichen nach Messung, weil Fehlervariante M12 in keiner Prüfung rot wurde. Wer im Bogen ist, sieht die Nachbarspur, sobald der andere auf ihr ist.
- 1 (Runde 1): Die Vollbremsung bleibt für spät Gesehenes (N7, Start 15 m davor) – wie das IDM selbst, das bis 9 m/s² bremst.
- 4, 6: Bleiben Fragen beziehungsweise Befunde (Kurzstand).
