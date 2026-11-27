# Bauzettel Spurwechsel beim Einsetzen – Restlücke 3.9 (Gamedesign-Lauf 17, 27.11.2026, 09:18; Fassung 2 nach Messung und zweitem Prüfer, 09:4x) – Paket 10d

Auftrag 2026-11-27-0918-gamedesign (Bezug 2026-11-25-1056). System `oepnv`. Keine neue Spielregel; nur berichtigt, was die Prüfung zeigt.

## 1. Was gebaut wird
- **Prüfung G12/P10 „Spurwechsel beim Einsetzen“** in `test/k3-gesamt.cjs` (vor jeder Änderung, Ausgangswert `art/karte3/spurwechsel-ausgangswert.txt`), fünf Fälle an einem echten Stück der Linie 1.
- **Berichtigung in `src/k3/oepnv.js`:** Der Schritt prüft Platz und Sicht an der Stelle, an die der Bus wirklich kommt (Zielspur, neue Hilfe `zielspur(q, w)`); `setze` nutzt dieselbe Hilfe (eine Wahrheit) und behält seine eigene Prüfung.
- **Gegenproben R01–R06** in `test/k3-gesamt-mutationen.cjs`; nachgeführte Stellen H04, H07, X02 (Gesamt) und O3, O4, O6 (ÖPNV I – O3 und O6 waren schon seit Lauf 15 nicht mehr zu finden).
- **Vergleichsstand** `oepnv.js` in `k3-gesamt`, `k3-mitfahren`, `k3-strassenbahn`, `k3-taxi`: von 091c419 auf b0d6ad6 (Commit dieser Berichtigung).

## 2. Was nicht gebaut wird
Keine neue Regel für Warten, Takt, Sicht; `verkehr.js`, `fahren.js`, `fuss.js`, Motor, Hauptspieldatei unverändert. Straßenbahn: kein Fall (alle Bögen der Linie T1 gehen innen → innen, gezählt: 0 Stücke mit Spurwechsel). Taxi und Lieferwagen setzen am Bordsteinplatz ein (kein Spurwechsel-Weg) – nicht Teil der Lücke.

## 3. Verbindungsplan
| Womit verbunden | Richtung | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Verkehr (`platzFrei`, Spuren `S<r>_<i>`, Bögen `von`) | liest | Bus kommt in eine Spur, in der ein Auto zu nah hinter dem Heck oder vor der Nase steht | P10 (b), (c), Kasten-Überlappung |
| Fahrplan (`lage_fern`, `weg_ab`) | liest | Bus fährt fern weiter, obwohl ihn nur ein Auto in der Zielspur am Einsetzen hindert (unsichtbar vorbei, Befund G-3) | P10 (b), (c): Verspätung wächst |
| Warten hinter Autos (Wahl Lauf 14) | gleiche Regel | Bus wartet, obwohl die Spur, in die er käme, frei ist | P10 (d) |
| Sicht (2.3, Lauf 14) | gleiche Regel | Bus erscheint im Blick, oder wartet, nur weil die Zielspur im Blick ist | P10 (e) |
| Straßenbahn (`extends Oepnv`), Mitfahren (`setze` stehend) | erben/rufen | Änderung am Verhalten der Bahn oder beim Aussteigen nach dem Vorspulen | `k3-strassenbahn`, `k3-mitfahren`, `k3-gesamt` G7, G8, G11 |

## 4. Regeln mit Zahlen (alle schon beschlossen, **A** = Annahme ohne Quelle)
- Fahrend eingesetzt wird in die Spur, aus der der nächste Bogen geht, an der entsprechenden Stelle (Länge anteilig) – Stand seit Lauf 9 (`setze`).
- Platz besetzt → fern an der Stelle warten, höchstens 60 echte s (Bus) – Wahlen Lauf 14; im Blick beginnt kein Warten und kein Einsetzen, ein schon wartender Wagen wartet weiter – Wahlen Lauf 14 und `bauzettel-feinabstimmung-gd.md` 2.3. Neu ist nur, dass Platz und Sicht für die Spur gelten, in die der Bus wirklich kommt.
- **Damit geändert (kein neues Verhalten, sondern die Lauf-14-Regel an der richtigen Stelle):** Die Übergabe (Fassung 16, Abschnitt 8 und Anhang B (c)) beschrieb den Stand vor diesem Lauf: „ist sie besetzt, wartet er nicht, sondern versucht es weiter“. Das war die Lücke – an den 19 Stücken fuhr ein Bus bei besetzter Zielspur fern unsichtbar weiter (Befund G-3, den Lauf 14 für alle anderen Stellen behoben hat). Jetzt wartet er dort wie überall. Frage an den Projektinhaber im Bericht.
- Szene: Spieler 180 m quer zum Stück, Auto 3 m hinter dem Heck bzw. 12 m vor der Nase, 3 echte s (**A**, Prüfgrößen in `SOLL_P.p10`). 12 m: bis rund 10 m vor der Nase sieht `platzFrei` der eigenen Spur das Auto in der Nachbarspur ohnehin (gemessen: 10 m alter Kern wartet, 12 m alter Kern wartet nicht).

## 5. Prüfung zuerst (G12/P10)
Stück L1/1 `S62_1` (82 m, nächster Bogen 5 aus `S62_0`), Lage im Fahrplan festgehalten, alle anderen Busse weg, kein übriger Verkehr:
| Fall | Soll | Ausgangswert (vor der Berichtigung) |
|---|---|---|
| (a) Zielspur frei | eingesetzt in `S62_0`, Weg beginnt mit Bogen 5, kein Warten | ✔ |
| (b) Auto 3 m hinter dem Heck in der Zielspur | nicht eingesetzt, wartet | **✗ wartet 0,0 s – fährt fern weiter** |
| (c) Auto 12 m vor der Nase in der Zielspur | nicht eingesetzt, wartet | in Fassung 1 mit 6 m ✔ (über `platzFrei` der eigenen Spur, das das Auto auch dort sieht – prüfte also nichts, zweiter Prüfer 10); mit 12 m am alten Kern gemessen: **✗ wartet nicht** |
| (d) Auto 3 m hinter dem Heck in der eigenen Spur, Zielspur frei | eingesetzt in `S62_0`, kein Warten | **✗ wartet 2,9 s, nicht eingesetzt** |
| (e) Zielspur im Blick, eigene außer Sicht | weder eingesetzt noch Warten | ✔ |
| (f) Zielspur im Blick und besetzt (zweiter Prüfer 9) | weder eingesetzt noch Warten | ✔ (alter Kern prüfte die eigene, freie Spur) |
Gegenproben: R01 (eigene Spur statt Zielspur – der Stand vor Lauf 17), R02 (kein Spurwechsel), R03 (Zielspur 20 m weiter), R04 (Platz der eigenen Spur, Sicht der Zielspur – halber alter Stand), R05 (falsche Spur), R06 (Sicht der Zielspur im Schritt nicht geprüft – fällt nur in (f) auf: ohne Auto verhindert `setze` das Einsetzen selbst, mit Auto begänne das Warten; Fassung 1 nannte das fälschlich „nicht als Gegenprobe möglich“, zweiter Prüfer 2/9).

## 6. Was unbemerkt falsch sein kann
- Die Hilfe ändert für Stücke ohne Spurwechsel etwas (sie gibt dann `q` selbst zurück) → G7, G11, `k3-oepnv` müssen unverändert grün sein.
- Das Tempo beim Einsetzen kommt jetzt aus der Zielspur (`v0`) – an allen 19 Stücken in beiden Spuren gleich (13,89 m/s; gezählt vom zweiten Prüfer, nicht von G7/G11).
- Häufigkeit: 19 von 205 Spurstücken der drei Buslinien (1 305 m) haben vor dem nächsten Bogen einen Spurwechsel; die Bahn 0.

## Quellen
- `docs/plan/uebergabe-gamedesign.md` (Fassung 16, 27.11., Lauf 16), Abschnitt 8: „nur die kleine Prüflücke aus Lauf 15 – Spurwechsel beim Einsetzen (Bus wechselt beim Einsetzen in die Spur des nächsten Bogens; ist sie besetzt, versucht er es weiter) mit Szene und Gegenprobe; nur berichtigen, was die Prüfung zeigt; **keine neue Spielregel**“.
- `docs/plan/bauzettel-feinabstimmung2-gd.md` (Fassung 2, 27.11., Lauf 15), Abschnitt 5: „Nicht gebaut (offen): Spurwechsel beim Einsetzen (3.9 Rest)“.
- `docs/plan/gamedesign-1125.md` (Stand Lauf 16), Wahlen Lauf 14: „deren Platz aber besetzt ist, bleibt fern an der Stelle stehen“; „neu beginnt das Warten nur außer Sicht“; Wahlen Lauf 9 (Fahrplan, Spuren).
- `docs/plan/verbindungen.md` (Fassung 3): 2.12 („Jeder Wartezustand hat ein Ende“), 3 („entstehen, verschwinden … im Bild“).
- `docs/plan/verkehr.md` (Stand 13.11.): „Spurwechsel nur mit Lücke“; `docs/plan/re3-studie.md` 5.5 (GTA 3: Spurwechsel mit 25 %, nur auf Abschnitten über 14 m).
- Fehlerliste F22, F69, F72a, F74, F76 (`arbeitsregeln.md`, Stand 27.11.).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| Es gibt auf den Linien Stücke, deren nächster Bogen aus der anderen Spur geht | gezählt über `weg_ab` aller Stücke der drei Linien | **bestätigt** – 19 von 205, z. B. L1/1 `S62_1` → Bogen 5 aus `S62_0` |
| Beide Spuren einer Straße laufen gleich gerichtet und gleich lang (Stelle anteilig) | `S62_0`/`S62_1` aus dem Spurnetz, Länge 82 m; Auswahl in P10 verlangt Längenunterschied < 1 m | **bestätigt** für den Fall |
| Vor der Berichtigung prüfte der Schritt nur die eigene Spur | `oepnv.js` Zeile 151–152 (Stand 091c419) gelesen, dann gemessen | **bestätigt** – Ausgangswert (b) und (d) rot |
| `platzFrei` sieht ein Auto vor der Nase auch in der Nachbarspur | gemessen: Fall (c) mit Auto nur in der Zielspur → `platzFrei` der eigenen Spur falsch | **bestätigt** (deshalb war (c) schon vorher grün) |
| Die Straßenbahn ist nicht betroffen | gezählt wie oben über ihre Linie | **bestätigt** – 0 Stücke |

## 7. Gemessen (27.11.2026, Lauf 17)
- Ausgangswert (Fassung 1 der Prüfung, alter Kern 091c419): (b) und (d) rot, G12 rot (`art/karte3/spurwechsel-ausgangswert.txt`).
- Nach der Berichtigung (b0d6ad6): P10 (a)–(f) grün; `k3-gesamt` 11/12 (G4 = Befund Verkehr, wie vorher); `k3-oepnv`, `k3-strassenbahn`, `k3-mitfahren`, `k3-taxi` je 10/10 (Vergleichsstand nachgeführt).
- Gegenproben und Ladetest: Ergebnis in der Übergabe (Fassung 17, Abschnitt 4.3).

## Zweiter Prüfer (27.11.2026, 09:3x–09:4x; Vorlage `pruefer-vorlage.md`; nur gelesen, eigene Nachzählung)
11 Befunde, davon 1 ohne Fehler (8: Kern regelgerecht) und 1 Einordnung (11: keine neue Spielregel). Behoben:
1. Sprungpunkt konnte den Fall nicht zeigen (eingesetzt wird nur 110–255 m vom Spieler) → Text: weggehen, warten, zurückgehen; „Straße 62“ → „Richtung 62 im Spurnetz“.
2./9. Sicht-Prüfung der Zielspur im Schritt war ungeprüft, Begründung „F72a“ falsch → Fall (f), Gegenprobe R06.
3. R04 hieß „Stand vor Lauf 17“ → umbenannt; den alten Stand bildet R01 nach.
4. Regel in Abschnitt 4 genauer (Quelle 2.3 im Bauzettel Feinabstimmung; schon wartender Wagen wartet im Blick weiter).
5. `v0` nicht „gemessen über G7/G11“ → Quelle berichtigt.
6. Widerspruch zur Übergabe („versucht es weiter“) → in Abschnitt 4 benannt, Frage im Bericht.
7. Probe-Spieldatei und Ladetest nicht nachgezogen → neu gebaut, `k3-gesamt-welt` kennt den fünften Sprungpunkt.
10. Fall (c) prüfte nichts (6 m) → 12 m, am alten Kern rot gemessen.
