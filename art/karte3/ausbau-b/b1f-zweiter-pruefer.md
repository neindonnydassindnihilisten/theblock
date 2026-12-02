# Zweiter Prüfer B1f (Lauf 10, 29.11.2026, 11:0x–11:2x; Subagent, nichts im Repository geändert)

Geprüft: Fassung 1 der Regel (Kern verkehr.js B1f, Prüfung N1–N10 mit 21/21 Gegenproben rot, art/karte3/ausbau-b/b1f-test.txt).

## Befunde (sind Fehler)
1. NB.brems_max 9: Vollbremsung wegen der Nachbarspur (Quelle re3 5.4: „Faktor 0–1 für das Tempo“); bei Wallring-Tempo 13,89 m/s bis 7,5 m/s² (Start 30 m), 8,5 (45 m), 4,75 (60 m); Zähler harte_bremsung bleibt 0.
2. Vorausschau mit Anfahren ohne Grenze durch v0 oder vmax (aus 50 km/h in 4 s 76 km/h).
3. Bremsen im Bogen nach der Freigabe (G13); womöglich Stand in der Kreuzung (StVO § 11 Abs. 1).
4. Heck des langen Wagens am Knick, Nase schon in der Ausfahrt → nicht gesehen; r184 18,1/4,4 m mit Weg: 44 Zusammenstöße mit Regel (149 ohne).
5. Spurwechsel-Versatz (a.quer) nicht im vorausgerechneten Kasten.
6. oepnv.js setzt den Bus mit platzFrei ohne Länge (nicht gemessen).
7. Prüfung: Paare 18,1/4,4 und 12/2,1 fehlen; kein Kern-Wagen mit typ.
8. Prüfung rechnet mit dem Wagenmodell des Kerns (Sehne).
9. Abtastung und eigene Zählung erst ab d ≥ Länge.
10. Starttempo 9 m/s statt Spurtempo 13,89 m/s; N8 gilt nur bei 32 km/h.
11. Kein Fall mit Weg durch eine Engstelle nahe dem Spurende, keiner mit stehendem langen Wagen, keiner mit Spurwechsel; N4 nur die ersten 6 Richtungen.
12. Sollwerte ohne Quelle (vor 30, spaet 15, versatz ±8, v0 9, n1_leer_min, n2_min_stellen, n5_min_lang_paare, n3_klar, n3_dv, n4_paare, n9_*, n10_*, n5_durchsatz); N7 ohne Obergrenze.
13. „Beide warten aufeinander“ misst keine Prüfung eigens.
Dazu: Gleichstand nach Nummer ohne Quelle (selten, unschädlich); drei Spuren gibt es im Netz nicht; Hintermann des Bremsenden: 13 Fälle ohne Auffahren (in keiner Prüfung).

## Fehlervarianten, die grün blieben (V1–V9 gebaut; rot: V5, V6, V8, V9)
- V1 Spurwechsel ausgenommen (`if (!ca || a.quer) return 0;`)
- V2 stehende Nachbarn ausgenommen (`x.v < 0.3`) – echte Lücke: stehender 12-m-Wagen an der Engstelle, mit V2 20 Zusammenstöße
- V3 Kern-Wagen ausgenommen (`a.typ || x.typ`)
- V4 Wagen über 13 m ausgenommen
- V7 kein echter Kasten des anderen bei t = 0

## Rechenzeit (perf.cjs, unruhig neben einer Prüfung)
Ein Drittel lange Wagen: je Rechenschritt 0,25 → 0,36 ms (+44 %); alle lang: 0,18 → 0,50 ms (+170 %).
