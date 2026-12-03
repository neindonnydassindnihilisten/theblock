# Bauzettel: Autos als Rechteck statt Kreis (Auftrag 2026-12-03-1741-autos-haengen)

Stand 03.12.2026, 17:49: Okay des Kollegen („Echtes Auto-Rechteck, im Motor (Vorschlag)“).

## Befund (nachgewiesen, vor dem Bau)
Nach jedem Aussteigen steht die Figur fest. Gemessen in der Spielfassung und in der Hauptspieldatei: 0 m in allen vier Richtungen. Ursache in `tools/welt_motor.html`:
- Z. 593 `einAus` setzt die Figur 1,65 m neben die Wagenmitte.
- Z. 80 `gang(x,z,.38)` fragt `autoImWeg` ohne Ausnahme.
- Z. 521 `autoImWeg` sperrt einen Kreis von 0,42 × Länge + r (2,23 m) um jede Wagenmitte.

Dazu hält ein Wagen etwa 2 m vor einem zweiten Motor-Wagen an einer unsichtbaren Wand.

## Was gebaut wird
`autoImWeg` prüft das Rechteck des Wagens (Länge × Breite in seiner Richtung `k.b`, wie in `autoFrei`) plus Rand r. Aussteigen (1,65 m neben der Mitte) liegt dann außerhalb (halbe Breite + 0,38 = 1,28 m). Sonst nichts.

## Was nicht
Keine Änderung an Fahrphysik (`src/k3/fahren.js`), Verkehr oder Schaden. Die anderen Fälle (eigenes Auto gegen Verkehr, Verkehr untereinander) werden nur nachgestellt und gemeldet, nicht geändert.

## Bilder
Keine.

## Grenzen
Die Hauptspieldatei ändert sich (der Motor steckt in jeder Datei). Ob `stadt.py` sie heute byte-gleich erzeugt, wird vorher gemessen. Ohne Grafikkarte ist Fahren langsam (etwa 2 Bilder je Sekunde), deshalb misst der Test Wege und Abstände, nicht das Gefühl.

## Prüfung vorher (`test/k3-aussteigen-welt.cjs`)
| Nr. | Was | Soll |
|---|---|---|
| A1 | aussteigen, dann in vier Richtungen gehen | weg vom Auto mindestens 0,2 m je Richtung, in mindestens 3 von 4 Richtungen |
| A2 | zu Fuß in ein stehendes Auto laufen | Figur bleibt außerhalb des Rechtecks (Abstand zur Kante ≥ 0,2 m) |
| A3 | auf einen zweiten Motor-Wagen zufahren | Lücke zwischen den Wagen ≤ 1,0 m (heute rund 2,4 m) und ≥ 0 |
| A4 | danach rückwärts | Wagen bewegt sich ≥ 0,3 m |

Gegenprobe: `?autoKreis=1` schaltet den alten Kreis ein – A1 muss rot werden.

## Woran fertig
A1–A4 grün, Gegenprobe rot, Fahrtests `k3-fahren-welt.cjs` und Spieltests (SF, UI) grün, Ladetest ok, Hauptspieldatei neu gebaut und das neue sha1 notiert.

## Quellen
- Messung 03.12.2026, 17:4x (Skript `/tmp/lade/haengen3.cjs`, Ergebnis in `auftraege.json`, Feld `befund`).
- `tools/welt_motor.html` Z. 80, 351, 521, 593 (gelesen 03.12.).
- `autoFrei` (gleiche Datei): Wagenrichtung `fx = sin b, fz = −cos b`.

## Annahmen
- **`k.b` ist die Richtung des Wagens wie in `autoFrei` und `einAus`.** Geprüft am Code.
- **`k.L` und `k.B` sind Länge und Breite in Metern.** Geprüft: Wagen aus „Auto hierher“ hat 4,4 × 1,8.
- **Die Hauptspieldatei ist mit `stadt.py` reproduzierbar.** Wird vor dem Bau gemessen (Neubau mit unverändertem Motor gegen 3af4500c…).

## Ergebnis (18:30)
- **Gebaut:** `autoImWeg` (welt_motor.html Z. 521–523) prüft das Rechteck. Mit `?autoKreis=1` läuft wieder der alte Kreis (Gegenprobe).
- **Gemessen:**
  - Nach dem Aussteigen kommt die Figur in alle vier Richtungen weg (0,36–0,69 m in 2 s, vorher 0).
  - Heranfahren an einen zweiten Wagen endet mit 0,2–0,3 m Lücke (vorher Überlappung, danach festgesteckt).
  - Rückwärts mit Gang R geht (0,8–1,0 m in 5 s).
  - Fahrtest der Welt: 10,5 km, 0 Hänger. Ladetest beider Dateien ok. Belege: `art/karte3/aussteigen-pruefung.txt`.
- **Hauptspieldatei:** Nur der Motor-Block ist ersetzt, neues sha1 c2f47f8405d7.
  - `stadt.py` baut heute eine andere Datei, weil sich die Kerne von Spur B seit dem letzten Hauptbau geändert haben (erster Unterschied in `verkehr.js`).
  - Rücktausch des Blocks ergibt wieder 3af4500c… Damit ist belegt, dass sich nur dieser Block geändert hat.
- **Nachgestellt:**
  - Eigenes Auto rammt ein stehendes Verkehrsauto: Der Unfall wird gezählt, das eigene Auto kommt rückwärts weg, das Verkehrsauto steht weiter.
  - **Nicht nachgestellt:** Verkehr untereinander.
