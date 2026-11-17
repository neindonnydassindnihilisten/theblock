# Bauzettel: Wasser als eigene Fläche mit Uferkante – zum Okay

Stand 17.11.2026, 02:38 · Auftrag 2026-11-17-0225 (Antwort „4. Ja“: eigener kleiner Bauzettel nach der Teilung) · **nichts gebaut**

## Warum
- Der Wasserrand ist wellig: Er wird aus 3-m-Feldern gezeichnet und nicht aus dem Wasser-Vieleck. Das zeigt das Foto 013343 vom 17.11. („Wasserrand wellig“) und die Prüfung P8 Wasser mit 1 367 m² falsch gezeichnet.
- Für spätere Boote und für kaufbare Hafengebäude muss das Wasser eine genaue Fläche mit Kante sein (Wunsch in `ideen.md`, 17.11.).

## Was gebaut wird (nach Okay, nach der Teilung)
1. **Prüfung zuerst:**
   - P8 Wasser auf 0 m² (wie Grundstücke und Grün in L3).
   - P8g auch für Wasser (Form = Vieleck auf 1 cm).
   - Neu „Ufer“: Die Uferkante liegt höchstens 0,1 m neben dem Vielecksrand.
   - Ausgangswert ist L3: 1 367,5 m².
   - Gegenprobe: das Vieleck um 1 m verschoben.
2. **Wasser als eigene Form** aus `stand-l2.json` (3 Vielecke, 68,5 ha), mit derselben Technik wie die Grundstücke in L3 (`geo_boden.formen`). Der Wasserspiegel bleibt so hoch wie heute.
3. **Uferkante als Körper** nach der Art in `karte.json` → `ufer`:
   - Kaimauer 2,5 m (Stadthafen, Hafen West)
   - Böschung (Ufer Ost, Stadtteich)
   - Ufermauer (Teichgraben)
   - Wehr
   Jede Kante folgt genau dem Rand des Vielecks.
4. **Felder bleiben die grobe Spiellogik** (Schwimmen, Sturz). Boote würden später das Vieleck nutzen, nicht die Felder. Die Wasserfelder ändern sich nicht, außer wo P9 es verlangt.
5. Sprungpunkte „Test: Wasser – …“ für Stadthafen, Stadtteich, Teichgraben und Wehr. Dazu Ladetest und Sturzkarte (Klassen E und I: Hang und Ufer).

**Nicht in diesem Zettel:**
- Boote selbst
- Liegeplätze (kommen mit der Teilungsrunde Hafen/Gewerbe)
- Durchfahrtshöhe unter Brücken (eigene Messung, siehe unten)
- Wellen und Spiegelung

**Bilder:** keine fal-Bilder.

**Fertig, wenn:**
- P8 Wasser ist 0, P8g für Wasser ist 0, die Uferkante bleibt höchstens 0,1 m neben dem Vieleck.
- Ladetest bestanden, Sturzkarte ohne neue Stellen.
- Die Bilder von Stadthafen und Teich zeigen einen glatten Rand.

## Grenzen und Risiken
- Unter dem Wasser liegt heute das Gelände aus Feldern. Wo das Vieleck über ein Landfeld ragt, könnte man auf Wasser stehen. Das wird mit der Sturzkarte und P9 gemessen.
- **Nicht geprüft:** wie hoch die Brücken in Karte 3 über dem Wasser liegen. In `karte.json` gibt es eine Brücke (Teichgrabenbrücke); Kaistraße und Wallring liegen am Wasser. Messen vor dem Plan für Boote.

## Quellen
- `bauzettel-karte3-geometrie.md`, Abschnitt L3 und „Zweiter Prüfer L3“ Befund 2 (Wasser aus Feldern) – Stand 17.11., 01:10.
- `ideen.md`, Nachtrag 17.11., 02:25 (Boote als Wunsch) – Stand 17.11.
- `kartenregeln.md`: Anleger und Fähr-Ponton 0–1 m über dem Wasser; A28 Hafenrand mit Bootsschuppen und Werft – Stand Fassung 5.

## Annahmen (vor dem Bau an den Daten geprüft, 17.11., zwischen 02:33 und 02:38)
- `stand-l2.json` hat 3 Wasser-Vielecke mit zusammen 68,5 ha – gemessen.
- Die Uferarten stehen in `karte.json` → `ufer`: Kaimauer 2,5 m, Böschung, Ufermauer, Wehr – gelesen.
- Der Motor zeichnet Wasser heute aus Feldern (Feldart 4, `welt3.py`) – gelesen, Befund 2 des zweiten Prüfers L3.
