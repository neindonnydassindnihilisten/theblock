# Kurzstand Strang H (Stand 09.12.2026, 03:13)

## Was steht
- Lauf 1 (09.12., 00:48–02:22) hat **M0** gemacht (Anleitung 6b). Ergebnis: `kurzstand-m.md`, `pruefstand-m0.md`.
- Lauf 2 (09.12., 02:48–03:15) hat **F1 Auto-Bild der fahrbaren Wagen** fertig gemacht (Auftrag 2026-12-09-0249-f1, Bauzettel `bauzettel-autobild-mh.md`, Wahlen `wahlen-h.md`, Lehren `lehren-h.md`):
  - fahrbare Wagen (Startwagen, geklaute, gekaufte) werden wie der Verkehr als Bild gezeichnet, auch der eigene beim Fahren; die Neigung beim Bremsen/Lenken wirkt auf die Zeichnung;
  - Marken und Stände der Proben werden nicht mehr als Autobild gezeichnet (Befund des zweiten Prüfers, WH3).
  - Nur `tools/karte3/welt3.py` (Haken, markiert `MH-H F1`); `welt_motor.html`, `fahren.js`, Bilder, Karte unverändert. 0 neue Bilder (Bereich F1: 0 von 5).

## Gemessen
- `test/k3-autos-bild-karren.cjs` AF1–AF6: alter Stand AF1, AF2, AF6 rot (AF3/AF4 nicht erreichbar, Einsteigen am fehlenden Sprungpunkt); neuer Stand 6/6 grün; Gegenprobe `?autobild=0` 4 von 4 rot (AF1–AF4).
- `test/k3-autos-bild.cjs` AB1–AB4 grün (AB2 zählt jetzt „kein Wagen“ wie Laster und Zweiräder).
- Ladetest Hauptfassung grün. Hauptfassung `dist/der-block-spiel-raster-stadt.html` neu gebaut (sha1 be8263485fac, Befehl aus `uebergabe.md` plus `MH_H=1`), im Projekt als AKTUELL_2026-12-09.
- Zweiter Prüfer: 7 Befunde, alle behoben (Test geschärft: AF1/AF2 genaue Zahl, AF4 Wert gegen die Rechnung und nur beim Bremsen, AF3 nur das eigene Dach, AF6 neu, Gegenprobe wertet AF1–AF4, Test über den Sprungpunkt). Stilprüfung der drei Autobilder: alle „passt“ (Licht flach, als Textur vertretbar); Formen erinnern an echte Modelle der 80er ohne Logo (erlaubt seit 09.12., 01:25).

## Offen
- Nichts aus F1.

## Fragen an den Projektinhaber
- Keine neuen.

## Sprungpunkte
- „Test: Auto-Bild – einsteigen“ (Neu zum Testen): F, losfahren, bremsen – der Wagen bleibt gezeichnet; danach einen Verkehrswagen klauen.

## Nächstes Paket
- **P Kampf-Prototyp** (Plan Abschnitt 4, soll in die Abendfassung 09.12.), danach H0.

## Für jeden Lauf
- Siehe `kurzstand-m.md` „Für jeden Lauf“. Dazu: `dist/probe-h.html` ist im Repository verfolgt – nach dem Bau `git checkout -- dist/probe-h.html`, nicht committen.
