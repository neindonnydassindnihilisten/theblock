# Bauzettel Spielrunde – Waffe, Leute, Polizei mit Maus und Taste (Strang H, Läufe 21 und 22, 10.12.2026)

Aufträge 2026-12-10-0350-schleife (Lauf 21) und 2026-12-10-0450-schleife2 (Lauf 22, Fortsetzung nach abgebrochenem Lauf 21; Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00). Vorrang nach `strang-lauf.md` 10c/10d: Mittagsfassung 10.12., 12:00, Lieferschluss 10:15. Lauf 21 hat Welttest und Schicht geschrieben, aber diesen Bauzettel nur genannt; Lauf 22 holt ihn nach (LH45).

## Ziel
Die grobe Schleife aus 10c in der Hauptfassung spielbar: Waffe nehmen → mit **Maus links** schießen bzw. schlagen, **R** nachladen → Leute reagieren → Zeugen melden → Fahndung → Streife kommt, erkennt, greift zu (ab Stufe 2 schießt sie) → fliehen und abschütteln. Vorher ging Kampf gegen Läufer nur über Knöpfe im Menü L / im Entwickler-Fenster.

## Quellen
- Auftrag des Projektinhabers 10.12., 03:33 und 03:35 (`strang-lauf.md` 10c, Stand 10.12.): „Mit GTA ähnlich spielbar, meinte ich, dass grobe Systeme schon funktionieren, sodass man etwas Spaß haben kann, wie mit Waffen oder Leuten interagieren, vor der Polizei fliehen bzw kämpfen.“
- `mechaniken-plan.md` Abschnitt 4 (Stand 10.12.): „fehlt ein Glied davon (z. B. Waffe geben im Dev-Menü, Polizei verfolgt/kämpft), wird es vor N1/N2 geschlossen.“
- `bauzettel-schusswaffen-ab.md` (Stand 29.11.): Kern `schuss.js` – Ziel im Kegel, Takt, Magazin, Nachladen; „Zielen, Fadenkreuz, Mündungsfeuer, Ton gibt es nicht (Steuerung und Gefühl später)“ – diese Schicht ist das erste Stück davon.
- `bauzettel-nahkampf-ab.md` (Stand 29.11.): Kern `nahkampf.js` – Schlag, Gegner „wehrt“ sich (8 Punkte je s, lässt ab über 10 m).
- `bauzettel-kampfreaktion-ab.md` (Stand 29.11.): Taten aus Schüssen und Schlägen an NPC I und Polizei I; „eine Tat zählt erst, wenn sie gemeldet ist“ (GTA 3, `re3-studie.md` 8); Polizei schießt ab Stufe 2.
- Entscheidung 11.11. (Fahndung nur mit Zeugen, `entscheidungen.md`): darum keine Abkürzung zur Fahndung in der Schicht.
- `bauzettel-kampfprobe-mh.md` (Paket P, Stand 09.12.): Fadenkreuz, Mündungsblitz, Klang aus Klangerzeugung – gleiche Machart, ohne Bild.
- Regel „Eine Wahrheit“ (`strang-lauf.md` 7): Treffer, Schaden, Munition, Taten nur in den Kernen.

## Annahmen (vor dem Bau an den Daten bzw. im Spiel geprüft)
1. Der Kern `schuss.js` schießt in Blickrichtung `W.spieler.blick` auf den nächsten Läufer im Kegel – geprüft in Lauf 22 (`sr-lauf22.txt` SR3: Treffer 25 Punkte auf 8 m).
2. Die Seite hat den Knopf „Entwickler: Pistole in die Hand“ (`ermittlung_probe.js`, mit `AUSBAU_D=1`) – geprüft SR2 auf dem Bau mit allen Schaltern.
3. Der Motor fängt in Schulter-/Brust-Sicht die Maus beim ersten Klick und dreht die Kamera beim Ziehen (`welt_motor.html` Z. 289) – nachgesehen; darum schießt die Schicht dort nur bei gefangener Maus (Lauf 22, SR3d).
4. Die Polizei findet den Spieler am Tatort ohne Zusatz, wenn ein Zeuge ihn beschreibt oder eine Streife eine Tat sieht – gemessen in Lauf 22: mit einem zweiten Schuss vor der Streife Zugriff nach 103 s (`sr-lauf22.txt`); nur mit dem ersten Schuss und ohne Beschreibung sucht die Streife und gibt nach rund 150 s auf (Diagnose `d2`, Kurzstand) – so gewollt (Entscheidung 11.11.), kein Fehler.
5. Wer geschlagen wird, wehrt sich und kann die Figur töten; der Tod beendet die Fahndung (`leben.js` `fahndung_aus`) – gemessen: Lauf 21 maß SR5–SR8 rot, weil die Testfigur 4 min neben dem Gegner stand (Polizei I `nach_tod` 1). Ursache im Test, nicht im Spiel.

## Was gebaut ist
- Schicht `tools/karte3/kampf_welt_schicht.js` (Block `MH-H S` in `welt3.py`, nur mit `MH_HS=1`; `?kampfwelt=0` schaltet ab): Maus links = Schuss (Schusswaffe in der Hand; gehalten im Takt der Waffe) bzw. Faustschlag; R = nachladen; nicht im Auto, nicht in der Flug-Kamera, nicht im Testgelände des Kampf-Prototyps; in Schulter-/Brust-Sicht erst bei gefangener Maus (Lauf 22). Zeichnet Fadenkreuz, Mündungsblitz, Treffermarke, macht Klang.
- Sprungpunkt **„Test: Spielrunde – Waffe, Leute, Polizei“** am Markt in „Neu zum Testen“ mit Anleitung („So probierst du die Schleife“).

## Was nicht
Keine Polizisten als Figuren (N1, Strang M), kein Waffenrad, keine Streuung, keine Bilder, keine Namen/Sprüche, keine Änderung an Kernen, Motor, `fahren.js`, Karte.

## Prüfung (`test/k3-spielrunde-welt.cjs`, vor dem Bau geschrieben)
SR1 Sprungpunkt · SR2 Pistole über den Entwickler-Knopf · SR3d erster Klick in der Schulter-Sicht fängt nur die Maus · SR3 Maus links trifft · SR3c R lädt nach · SR3b Faust · (Lauf 22) Figur geht 15 m vom Geschlagenen weg · SR4 Leute reagieren und fliehen · SR5 Fahndung ≤ 120 s · SR6 Polizei ≤ 60 m binnen 240 s · SR7 Zugriff oder Polizeischuss · SR8 abschütteln. Gegenprobe `--gegenprobe ohneschicht` → SR3 rot.

## Gemessen
- Ausgangswert Lauf 21 (`sr-vorher-lauf21.txt`, Hauptfassung ohne Schicht): SR1–SR3 rot.
- Lauf 22 auf dem Bau mit `MH_HS=1` (vor SR3d): `sr-lauf22.txt` **alles grün** – Fahndung nach 37 s, Streife ≤ 60 m nach 98 s, Zugriff nach 103 s, abgeschüttelt nach 164 s (echte Sekunden, Uhr ×30). Erster Versuch mit dem Test von Lauf 21: SR8 brach am Test ab (Sperre ohne Lage, `sr-lauf22-sr8absturz.txt`), behoben im Test.
- Weitere Zahlen nach SR3d und Gegenprobe: Kurzstand H, Lauf 22.
