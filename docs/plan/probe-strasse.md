# Probe-Straße am Kesselhaus – neuer Motor (Fassung 6, Stand 12.11.2026, 18:05)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Probe-Straße am Kesselhaus (Karte 2, vor dem finalen Stil). Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

Neu gefasst: Diese Fassung ersetzt die Fassungen 1–4 mit ihren Nachträgen. Die Geschichte der Aufträge steht in `entscheidungen.md` und `auftraege.json`.
Gehört zu Bildplan Stufe 2 (Einbau-Probe) und Gesamtplan Phase 2 („zuerst eine Probe-Straße“). **Eigene Datei `dist/probe-strasse.html`; das alte Spiel (V55) ist unberührt.**
Bau: `python3 tools/probe_strasse.py` (Daten und Bilder) + `tools/probe_motor.html` (Motor, WebGL2 ohne Bibliothek).

## 1. Was die Probe zeigt
- **Ausschnitt aus Karte 2** (Preset `der-block-v82-entwurf12`, abgenommen und gesperrt, nur gelesen): Felder 258–394 × 183–334 = 408 × 453 m. Hauptstraße südlich des Kesselhauses, Altbau-Block gegenüber, Bunker-Gelände, Kesselhaus mit Zufahrt, Hof, Schornstein und Mauerresten; im Norden Bahndamm und zwei Plattenbauten. 43 Bauten, 10 Autos, 190 Bäume, 33 Dinge am Straßenrand, 6 Passanten. **Die Probe ist flach** – die Höhen der Karte sind nicht eingebaut.
- **Drei Sichten** (1, 2, 3 oder V): von oben (Mausrad = Höhe 16–90 m), Third Person als Schulterkamera (Regler Abstand 1,2–6 m, Seite links/rechts, Höhe; Mausrad, Taste C wechselt die Schulter; im Browser gespeichert; weicht Wänden aus), Ego als Brustkamera.
- **Boden:** acht große Texturen nach einer Maske aus den Kartenfeldern gemischt; Hauptstraße als maßstäblicher Querschnitt (Gehweg, Bordstein, Rinnstein, Parkstreifen, Asphalt, Mittellinie), Zebrastreifen, 60 flache Details.
- **Häuser:** Körper aus den Grundrissen mit einzelnen Wänden und Dachflächen (Altbau, Platte, Damm, Bunker, Bude, Schuppen, Kesselhaus).
- **Autos:** Profil-Faltung – Höhenprofil aus der Seitenansicht, Draufsicht als durchgehende Haut, Front und Heck bis zur Nasen- und Heckhöhe. Räder sind Teil des Seitenbilds.
- **Bäume, Stadtmöbel, Kleinkram, Passanten:** flache Aufsteller, die sich zur Kamera drehen. In der Sicht von oben haben Bäume eine runde Krone; **Stadtmöbel und Kleinkram werden von oben gar nicht gezeichnet** (es gibt nur ihre Seitenansicht).
- **Kollision:** Häuser, Mauern, Autos als Vielecke; Laternen, Bäume, Dinge, Schornstein als Kreise.

## 2. Spielfigur
- Start als **Raucher** (keine Charakterwahl am Anfang; Taste F öffnet sie, zweite Figur: Typ mit Goldkette als einfacher Aufsteller ohne Bewegung).
- **Gliederpuppe in drei Ansichten** (`tools/glieder.py`, Daten `art/probe/glieder/`): Seite 7 Teile mit Gelenken, vorn und hinten je Kopf, Rumpf, zwei Beine, ein Arm (gespiegelt). Taste G schaltet auf die älteren gezeichneten Gehphasen zurück.
- **Bewegungen aus dem Code** (`puppeS`, `puppeV`, `zustand()`): stehen, gehen, rennen, rauchen (nur Seitenansicht), springen, klettern. Eine Hinfall-Bewegung liegt im Code, wird aber von nichts ausgelöst.
- **Springen und Klettern ganz einfach** (Stand 17:26): Leertaste springt, immer gleich hoch. Leertaste am Baum = klettern, W/S hoch und runter, Leertaste = abspringen. **Keine Mechaniken:** keine Puste, keine Fitness, kein Verstecken, kein Drüberspringen, kein Sturz – die werden später einzeln entworfen (Arbeitsregeln, Fehlerliste F8).
- **Von oben:** flaches Bild der Figur genau von oben (Raucher aus der Goldketten-Draufsicht abgeleitet).
- **Ego-Sicht als Brustkamera** (Kamerahöhe 1,45 m): am oberen Rand das Kinn von hinten-unten, daraus hängt die **gezeichnete Kippe in sieben Stufen**. Bei einem Ruck (springen, landen, losrennen, klettern, schnelle Drehung) oder nach 14 s fällt gezeichnete Asche (vier Einzelbilder) und die Kippe ist eine Stufe kürzer; nach dem Stummel kommt nach 3 s die nächste (vorläufig automatisch). Glut und Rauch als Effekt fehlen. Die ältere Hand mit Kippe ist ausgeblendet (Taste H).

## 3. Messwerte und Grenzen
| Wert | Zahl |
|---|---|
| Dreiecke je Bild | rund 1.800 |
| Zeichenrufe je Bild | 53 (oben) bis 73 |
| Dateigröße | 9,4 MB (alles eingebettet) |
| Bilder je Sekunde | in der Testumgebung nicht messbar (ohne Grafikkarte, fester Takt 20/s). Rückmeldung des Projektinhabers 15:31: „Bildrate super“ und 16:39: „flüssig und hochaufgelöst“ |
- **Lastgrenzen:** am 13.11. auf dem Rechner des Projektinhabers gemessen (Apple M5): bis 1.075 Häuser, 4.750 Bäume, 250 Autos und 407 Figuren bei 120 Bildern/s, höchstens 2,3 ms je Bild (Tabelle in `weltaufbau.md` 9). Nicht gemessen: schwächere Geräte, viele verschiedene Bilder. Dafür ist seit 17:55 eine **Lastprobe** eingebaut (Taste L oder `?last=1`): zehn Stufen bis zum 25-Fachen der Szene und 400 gehenden Gliederpuppen, Ergebnis als Tabelle zum Kopieren. Die Zahlen vom Rechner des Projektinhabers stehen aus.
- Alle Spielbilder stammen aus 768-Pixel-Vorschauen; die Originale (1024 × 1536) liegen im Ordner „Generierte Visuals“ des Projektinhabers und sind noch nicht eingebaut.
- Tests laufen ohne Grafikkarte: Überlappungen in der Tiefe sieht man dort nicht (Fehlerliste F7).

## 4. Offen
- **Die Probe wird nicht weiter ausgebaut** (Vorschlag, Entscheidung E1 in `weltaufbau.md`): Das Viertel soll mit einem allgemeinen Kachel-Aufbau aus den Kartendaten entstehen; die Punkte unten sind dort eingeplant.
- Gelände mit Höhe; Lastgrenzen; Spielbilder aus den Originalen.
- Stadtmöbel, Kleinkram und Bäume räumlich bzw. mit Draufsicht; alles, was zu einer normalen Stadt gehört (Zäune gibt es in Karte und Probe noch nicht).
- Autos: eigene Räder, Lack an der Dachkante.
- Figuren (ruhen seit 17:27): eigene Arme je Ansicht (zwei Bildaufträge vom Modell abgelehnt), Passanten bewegen, Mechaniken einzeln, Editor ↔ Gliederpuppe – siehe `bildpipeline.md`.
- Kein Verkehr, kein Ton, keine Nacht, keine Innenräume.
- Die Litfaßsäule trägt einen echten Bandnamen und drei Köpfe: vor einer Veröffentlichung ersetzen.

## 5. Bilder
Bausteine in `tools/prompt.py` (`probe`, `gehen`, `obenfix`, `obengold`, `glieder2`, `raucherfertig`, `hintenfix`, `kinn2`, `kippestufen`), Bilder und Links in `art/probe/strasse/`, `art/probe/glieder/`, `art/probe/ego/` (jeweils `urls.json`), Prüfbilder in `art/probe/strasse/pruef/`, `art/probe/glieder/` (`bewegungen.png`, `baum.png`, `pruef_teile*.png`) und `art/probe/ego/pruef_ego.png`.

## Quellen
| Quelle | Was | Stand |
|---|---|---|
| Q-PS1 Gesamtplan Phase 2 | zuerst eine Probe-Straße; drei Kameras; Papierfigur; Regler Kamerahöhe; Grenzen messen | drin (Grenzen: offen, Q-PS5) |
| Q-PS2 `sichten-animationen.md` 2/3 | drei Kameras; Figur in drei Ansichten; Daumenkino-Takt | drin (Figur jetzt nach Weg A, Gliederpuppe) |
| Q-PS3 `architektur.md` (Kesselhaus) | Baukörper, Schauseite, Schornstein 25 m, Zufahrt, Mauern | drin |
| Q-PS4 `charaktereditor.md` | Passanten und zweite Figur aus den Editor-Ebenen | drin |
| Q-PS5 Gesamtplan Phase 2: Grenzen als Zahlen | Lastprobe auf echter Grafikkarte | gemessen 13.11. (Apple M5): 120 Bilder/s in allen Stufen, höchstens 2,3 ms je Bild; Tabelle in `weltaufbau.md` 9. Schwächere Geräte und Bildspeicher nicht gemessen |
| Q-PS6 Karte 2: Höhe (R1) | Gelände mit Höhe | offen – Probe ist flach |
| Q-PS7 Entscheidung 13:51 | Wände einzeln, Dach nur Dachfläche | drin |
