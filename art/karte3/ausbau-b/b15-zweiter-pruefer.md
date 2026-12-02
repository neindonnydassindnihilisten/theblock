# Zweiter Prüfer Lauf 15 (30.11.2026, 08:1x–08:2x) – Prüfcode von Lauf 15 (Kern unverändert, 429665ea)

Auftrag nach `docs/plan/pruefer-vorlage.md` („Was davon gibt es in echt nicht?“; Befunde sind Fehler; eigene Fehlervarianten). Geprüft: V7 Fassung 8 und V14 Fassung 8 in
`test/k3-verkehr-b1.cjs`, die nachgeführten Stellen (C07–C09, A09/A10, M76, Q13), C10–C12 mit V7, der Wächter `test/k3-gegenproben-stellen.cjs`, Befund D27.

## Befunde und Behebung
1. **V7 (b) „Spurwechsel mit dem Heck auf der Linie davor“ baute einen neuen Wagen ohne Linie davor** (kein `her`) – die echte Lage (Heck auf dem Bogen in die Spur) fehlte; Fehlervariante e7 blieb grün. **Behoben (V7 Fassung 8b):** (b) jetzt an Wagen des Verkehrs, die aus einem Bogen in die Spur kamen (`a.d < l`, eigene Spur kennt die Linie davor), `a.quer` kurz gesetzt (3 m, halb), ohne Schritt, zurückgesetzt; 200 Fälle, davon 84 mit d ≥ l − 2.
2. **(b) im Kern über den Spurwechsel nicht erreichbar** (`a.d > min(8, 0,3 L)`; der gebaute Wagen stand bei 0,4 l). **Behoben mit 1** (die Fälle liegen jetzt dort, wo der Kern Spurwechsel mit Heck davor wirklich hat: nach einem Bogen; gezählt im Langlauf V4: 2 von 65 450 Spurwechsel-Schritten – selten, aber erreichbar).
3. **(b) bestätigte nur die Bedingung des Kerns, auch wo es keine Linie davor gab.** **Behoben mit 1** (nur noch Wagen mit gemerkter Linie davor – dort trägt die Begründung in `hinten()`: „das ist der gefahrene Weg“).
4. **C10 hieß gefangen über eine kaum erreichbare Lage; uneinheitlich zu D27.** Mit 1 fängt V7 jetzt die echte Lage (C10, e7 rot). Unterschied zu D27 festgehalten: D27 ändert auf der Karte nichts (Parkverbot 123 = 123 Plätze, gleichwertig), C10 ändert eine im Spiel seltene, aber erreichbare Lage (rot über V7).
5. **V7 prüfte beide Lagen nur bei d = 0,4 l** (e1 `a.d >= a.l - 2`, e2 Heck vor dem Anfang geklemmt blieben grün). **Behoben:** (a) bei d = 0,15 l, 0,5 l, l − 1,5, l − 0,5 (200 Fälle, 100 mit d ≥ l − 2), (b) mit Mindestzahl nahe l (`Fall leer` sonst).
6. **Der Wächter meldete fehlende Dateien nicht als Fehler.** **Behoben (Fassung 2):** „Datei fehlt“ ist ein Fehler.
7. **Nicht prüfbare Listen nur gezählt; `src/k3/…`-Pfade fälschlich „außerhalb“; neue Listen still übersprungen.** **Behoben:** Pfade mit `src/k3/` werden geprüft (jetzt 1 116 Einträge in 23 Listen), andere Formate je Liste mit Anzahl genannt, eine Liste ohne Zuordnung (weder Spur B noch ANDERE) macht rot.
8. **Selbsttest schwach (nur „2-mal“, jeder Fehler zählte), nicht in `k3-pflicht-b.sh`.** **Behoben:** drei verfälschte Kopien (verdoppelt, fehlt, Datei fehlt), jede muss genau den verfälschten Eintrag melden, dazu der unveränderte Kern grün; steht jetzt in `k3-pflicht-b.sh`.

Nicht beanstandet: die nachgeführten Stellen (gleiche Zeile, gleicher Ersatz), nichts gelockert, zweiter V14-Lauf setzt `NB.lang_m` im `finally` zurück, erster Lauf unverändert.

## Fehlervarianten des Prüfers (Kopien unter dem Scratchpad, nicht im Repository) – nach der Behebung
| Nr. | Änderung | Prüfung | vorher | nach Fassung 8b |
|---|---|---|---|---|
| e1 | `a.quer && a.d >= a.l - 2` | V7 | grün | **rot** |
| e2 | Heck bis 1 m vor dem Spuranfang an den Anfang geklemmt | V7 | grün | **rot** |
| e3 | Rest vor der ältesten Linie × 0,9 | V7 | rot | rot |
| e7 | Heck auch versetzt, wenn `her` gesetzt ist | V7 | grün | **rot** |
| e4, e8 | `sperrt13` 3 m bzw. 1,5 m zu früh frei | V14 | rot (nur der Lauf ohne B1f) | rot |
| e5, e6 | Freigabe-Zeile entfernt; Grenze 6 → 8 m | V14 | rot | rot |
Unveränderter Kern: V7 und V14 grün. e1, e2, e3, e7 stehen jetzt als Gegenproben C18–C21 in `test/k3-verkehr-b1-mutationen.cjs` (Liste V7,V8,V9,V10,V14).

## Hinweis des Prüfers (kein Fehler)
Der zweite V14-Lauf verlangt, dass G13 die Prüfnetze allein schafft; im Spiel ist B1f nie aus. Gewollt (eine Prüfung je Regel, LB35/LB38): fällt B1f einmal weg oder wird umgebaut (Vorschlag „gemeinsames Belegen der Engstelle“, W67), bleibt G13 gemessen.
