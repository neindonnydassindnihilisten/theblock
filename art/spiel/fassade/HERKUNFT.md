# EG-Bausatz HF1 (Lauf H 26, 10.12.2026, 08:5x) – Herkunft

Modell `openai/gpt-image-2.6/flare/edit`, Qualität hoch, Vorlagen Referenz 4 (`p4_kiosk`) und 6 (`p2_kleinstadt`), für Bild 4 und 5 dazu das Schaufenster Putz als drittes Bild (gleicher Bausatz). Bildbeschreibung freigegeben 10.12., 03:25 („Halte dich an die festen Stilvorlagen.“); Wortlaut je Bild: `quelle/prompts.json`; Adressen: `quelle/urls.json` (in `docs/plan/originale.json`). **Bereich HF1: 5 von 5 fal-Bildern verbraucht** (je Motiv der erste Versuch, kein zweiter).

Hier liegen nur die Vorschauen (341 × 512 bzw. 384 × 256 bzw. 512 × 171; rund 70–120 px/m). Die Originale (1024 × 1536 / 1536 × 1024 / 1536 × 512) lassen sich aus der Arbeitsumgebung nicht laden – **bitte sichern** (`tools/Originale laden.command`). Beim Einbau der Originale neu schneiden (`python3 tools/karte3/fassade_teile.py`).

| Nr | Motiv | Selbstprüfung | Pflicht-Stilprüfung (zweiter Prüfer) |
|---|---|---|---|
| 1 | Schaufenster Putz (`quelle/schau_putz.png`) | Glas als reine Magenta-Fläche, gerade Kanten; Glas 18–69 % der Höhe statt 12–74 % (wird geschnitten) | passt mit Befund: Konturen dünner und blasser als `eg_gruender`, Rahmen ohne Profil, Risse teils wie Filter |
| 2 | Schaufenster Klinker (`quelle/schau_klinker.png`) | Glas kam **durchsichtig** statt Magenta (wird mit erfasst) | passt mit Befund: **Klinker wirkt wie Fototextur mit Filter** (stärkster Befund) |
| 3 | Türen (`quelle/tueren.png`) | Öffnungen magenta; Pflasterstreifen unten mitgezeichnet (wird abgeschnitten) | passt mit Befund: Haustür-Flügel leicht perspektivisch, bleiben nach dem Ausschnitt stehen; Ladentür ohne Türblatt |
| 4 | Band über der Ladenzone (`quelle/band_verworfen.png`) | **nein:** ganze Ladenfront statt Streifen | **verworfen** (Inhalt falsch; in einer Scheibe ein schriftähnliches Zeichen, nicht sicher) |
| 5 | Wandstücke Putz/Klinker (`quelle/wand.png`) | ja, Kellerfenster, Sockel, Gesims | passt mit Befund: Klinker wie Bild 2, Putz-Abplatzungen wie Craquelé-Muster |

Kein echtes Logo, keine Schrift (bis auf das unsichere Zeichen in Bild 4). Nach Plan 4a („nie ‚fast passt‘ einbauen“) kommt **keines der Bilder ins Spiel**, bevor es überarbeitet ist – Überarbeitung braucht neue Bilder (Kontingent verbraucht → Frage 24).

## Schnitte (`tools/karte3/fassade_teile.py`)
Stückweise linear auf die Tabelle `daten/haustypen.json` (9 Felder: Ränder fest, Mitte gezogen), 100 px/m, Magenta bzw. durchsichtig → Loch. **Das Glasfeld wird danach im fertigen Bild gemessen** (nicht aus der Tabelle) → `teile.json` (`glas_m`, `gemessen_px`, `mitte_versatz_m` der Türen). Teile: `hf_schau_42|36` mit `_el`/`_er`/`_el_er` (ganzer Pfeiler am Wandende), dieselben mit `_klinker`, `hf_tuer_42|36` (1,6 m breit, bis Kämpfer), `hf_haustuer_42|36` (1,9 m). Gegenproben: `HF_MUT=sockel|rand|tuer HF_AUS=<ordner>`.
Grenze: das Strecken verzerrt Sockel und Wand (Sockel rund 0,55-fach gestaucht); Glas und Rahmen sitzen. Wandstücke (Bild 5) noch nicht geschnitten.
