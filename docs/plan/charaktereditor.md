# Charaktereditor im neuen Look – Aufbau (Fassung 2, 12.11., 14:30)

Frage des Nutzers (14:18): „Wie bekommen wir es hin, dass der Charaktereditor so divers ist wie möglich, sodass man die Menschen vom Charaktersheet hinbekommen kann?“

## Grundsatz: Ebenen statt fertiger Figuren
Jede Kombination als eigenes Bild wäre unbezahlbar (2 Geschlechter × 8 Körperbauten × 5 Hauttöne × 3 Zustände × 3 Alter × Köpfe × Kleidung …). Stattdessen wird die Figur aus Ebenen zusammengesetzt, die alle auf demselben Grundblatt sitzen (gleiche Pose, Kopf- und Fußlinie – bei den Körperbauten auf ±2 px gemessen).

| Ebene | Was | Wie erzeugt | Anzahl (Schätzung) |
|---|---|---|---|
| Körper | Geschlecht × Körperbau (6 + **ausgemergelt** + **sehr dick**) × Zustand (gepflegt, abgerissen, eklig) | Bearbeitung des Grundblatts (wie heute) | 2 × 8 × 3 = 48 |
| Hautton | 5 Töne: hell, rosig, mediterran/olive, braun, dunkel | erst Test: Umfärben per Werkzeug (Hautfarbe im Bild verschieben); wenn das im Buntstift-Look schlecht aussieht, je Körper erzeugen | 0 oder ×5 |
| Alter | jung, mittel, alt | Kopf: eigene Fassungen; Körper: „alt“ als Bearbeitung (schlaffe Haut, Altersflecken) | Köpfe ×3, Körper +16 |
| Kopf | Gesichtsform, Nase, Ohren, Kiefer, Augen; Herkunft; Übertreibung dezent bis grotesk | Bearbeitung des Grundblatts „ersetze NUR den Kopf“ → sitzt automatisch an der richtigen Stelle, dann am Hals ausgeschnitten; Kopf kahl | je Geschlecht ~12 × 3 Alter = 72 |
| Haare und Bart | Glatze, Halbglatze, Iro, Vokuhila, Dutt, Locken, Zopf …; Bärte | Bearbeitung „setze NUR diese Frisur auf“, Unterschied ausschneiden | ~30 |
| Haut-Extras | Behaarung, Tattoos, Narben, Sommersprossen | durchsichtige Auflagen je Körperbau | ~5 × 8 |
| Haltung | aufrecht, gebeugt, Hohlkreuz, Schultern hängend | im Gelenk-System (Wirbelsäule/Nacken drehen) – kostet keine Bilder | 0 |
| Größe, Breite | klein bis groß | im Motor skalieren (±10 %) | 0 |
| Kleidung | Unterhemd, Shirts, Trainingsanzug, Hemd+Krawatte, Rock, Jeans, Shorts, Armeehose, Schuhe … | „anziehen“ auf dem Grundblatt, 4 Passformen (schmal, normal, breit, dick) statt je Körperbau | ~40 × 4 = 160 |
| Accessoires | Kippe, Goldkette, Brille, Ohrring, Handtasche, Aktenkoffer, Kappe, Uhr | einzelne Teile mit Ankerpunkt (Mund, Hals, Hand, Ohr) | ~30 |

Freistellen: GPT Image liefert kein Alpha. Das cremefarbene Papier ist gleichmäßig → per Werkzeug als Hintergrund entfernen (Test nötig), sonst Freistell-Modell.

## Nachbau-Test mit dem Charaktersheet (Vorlage `art/stil/vorlagen/chatgpt_01_typen.png`)
| Figur | braucht | haben wir |
|---|---|---|
| Kettenraucher | ausgemergelt, gebeugte Haltung, Unterhemd, Jogginghose, Schlappen, Kippe, Kopf grotesk, mittel-alt | dünn ja; ausgemergelt, Haltung, Kopf, Kleidung fehlen |
| Dicke Frau | sehr dick, klein, Hängebrust, Cellulite, Dutt, Leoparden-Minirock, Badelatschen, Handtasche, Ohrringe | „dick“ zu schwach; sehr dick, Größe, Rest fehlen |
| Mann mit Goldkette | dunkle Haut, normal/kräftig, T-Shirt, Jeansshorts, Turnschuhe, Kappe rückwärts, Goldkette, Ohrring | Hautton fehlt (wichtigste Lücke) |
| Büromann | alt, Glatze, Brille, Hemd, Krawatte, Anzughose, Aktenkoffer | Alter, Glatze, Kleidung fehlen |
| Punk | sehnig, Iro, Tattoos, Unterhemd, Armeehose, Springerstiefel, Ohrringe | sehnig ja; Iro, Tattoos, Kleidung fehlen |

Abnahme-Regel für den Editor: Alle fünf müssen sich nachbauen lassen; neue Typen aus der Typenliste kommen als weitere Prüffiguren dazu.

## Reihenfolge (Vorschlag)
1. Körper ergänzen: ausgemergelt, sehr dick; kräftig und Mann-normal neu.
2. Hautton-Test (Umfärben gegen Erzeugen) und Freistell-Test.
3. Kopf-Test: 3 Köpfe auf dem Grundblatt tauschen, ausschneiden, auf andere Körperbauten setzen.
4. Danach Haare, Alter, Kleidung in 4 Passformen, Accessoires.
5. Nachbau der fünf Sheet-Figuren als Beweis.

## Entscheidungen 12.11., 14:25
- **„1. Auf jeden Fall, halte dich an die Charaktersheets“** – Hautfarben und Herkunft wie im Sheet und der Stadt der 90er (Ost): hell bis dunkel, auch vietnamesisch, afrodeutsch, türkisch, russlanddeutsch, jugoslawisch.
- **„2. Darf ruhig realistisch grotesk im Sinn von Karikatur werden, wie gesagt, Charaktersheets“** – Köpfe so überzeichnet wie im Sheet (große Nasen, Lippen, Tränensäcke). Die Grundkörper-Frau mit kleiner Nase bleibt neutral als Grundblatt; die Karikatur steckt im Kopf-Teil.
- **„3. Plane alles ein, aber lass uns erstmal drei Charakter-Presets machen, aus denen man mischen kann, nicht zu viel auf einmal. Erst System bauen.“**
- **„Noch nicht zu viele Körperbauten einbauen, nur vorbereiten, damit solche Dinge für später möglich sind.“**

## Erste Stufe: drei Presets und das System
Presets aus dem Charaktersheet (Wahl Claude, beide Geschlechter, drei Körperbauten, helle und dunkle Haut):
| Preset | Körper | Kopf | Kleidung | Accessoires |
|---|---|---|---|---|
| Kettenraucher | Mann dünn | hager, Tränensäcke, große Nase, Stoppeln, wirres Haar | schmuddeliges Unterhemd, graue Jogginghose, Schlappen | Kippe |
| Dicke Frau | Frau dick | rundes Gesicht, Doppelkinn, blonder Dutt, schwere Lider | Top, Leoparden-Minirock, rosa Badelatschen | Handtasche, Ohrringe |
| Goldkette | Mann normal | dunkle Haut, breite Nase, volle Lippen, Kappe rückwärts | schwarzes T-Shirt, Jeansshorts, weiße Turnschuhe mit Socken | Goldkette, Ohrring |

**Teile werden immer auf dem Grundblatt erzeugt** (Bearbeitung „NUR Kopf / NUR Kleidung / NUR Accessoires“), damit sie an der richtigen Stelle sitzen. Das Werkzeug `tools/editor_teile.py` stellt frei (Papier weg) und löst jedes Teil als Differenz zum Grundblatt heraus (Methode „anziehen“). Der Kopf wird oberhalb der Halslinie ausgeschnitten.

**Mischen:** Köpfe passen auf jeden Körper (Halsbreite kann abweichen – sichtbar, wird bei der Gelenkfigur mit einem Halsstück gelöst). Kleidung trägt eine **Passform** (schmal, normal, breit, dick) und passt nur auf Körper derselben Passform; die Seite zeigt nicht passende Kleidung ausgegraut. Accessoires haben einen Ankerpunkt.

**Hautton** als Regler: Haut wird per Werkzeug umgefärbt (Körper und Kopf auf denselben Ton), 5 Stufen.

**Vorbereitet, nicht gebaut:** weitere Körperbauten (sehnig, kräftig, Bierbauch liegen schon als Blätter vor, ausgemergelt, sehr dick), Alter, Haltung, Größe, Behaarung, Tattoos, Zustand als Regler. Die Datenbeschreibung `daten/editor/teile.json` hat dafür schon Felder.

## Quellen
| Quelle | Was | Stand |
|---|---|---|
| Q-ED1 Bestand „Methode anziehen“ (`figuren.md` 3) | Teil = Differenz zum Grundkörper-Blatt mit drei Ansichten | drin |
| Q-ED2 Weg A „Figur aus Teilen mit Gelenken“ (`sichten-animationen.md` 4) | gleiche Grundpose, später in Gelenkteile zerlegen | offen – Grundpose gleich, Zerlegen kommt mit dem Motor |
| Q-ED3 Charaktersheet (`art/stil/vorlagen/chatgpt_01_typen.png`) | Nachbau-Test, Typen, Grad der Karikatur | drin |
| Q-ED4 Alter Baukasten „Dein Style“ (`figuren.md` 3) | Hauttöne als Regler, freie Teile, Kippe/Kette als Teile | drin |
| Q-ED5 Erkennbar im Auto (`figuren.md` 1, `sichten-animationen.md` 3) | Kopf und Schultern als eigenes Bild | offen |
| Q-ED6 Bildgröße 64 px/m, Figur ~115×230 px nah (`sichten-animationen.md` 3) | Teile werden größer erzeugt und im Motor verkleinert | offen |

## Ergebnis erste Stufe (12.11., 14:40)
Gebaut und geprüft:
- **Werkzeug** `tools/editor_teile.py`: `bauen` (Ebenen aus den Blättern), `pruef` (Prüfbilder), `figur` (Figur aus Ebenen). Freistellen per Flutung vom Rand mit Bleistiftstrichen als Wand; Kleidung = alles außer unveränderter Haut; Zubehör = Differenz (auch außerhalb der Figur, z. B. Kippe); Kopf = alles über der Halslinie.
- **Hilfsmasken** (neu, Standard): je Grundkörper eine Bearbeitung mit flächig magentafarbener Unterwäsche, je Kopf eine mit magentafarbener Gesichtshaut. Grund: blasse Haut und vergilbtes Feinripp haben fast dieselbe Farbe; ohne Maske wurde Kleidung mitgefärbt und eine schwarze Kappe hautfarben.
- **Köpfe auf fremden Körpern** werden je Ansicht auf Halslinie und Halsmitte des Zielkörpers verschoben; Zubehör an Mund, Ohr und Hals wandert mit.
- **Hautton**: Regler „Kopf“ (Körper nimmt den Ton des Kopfes an) und 5 Töne (hell, rosig, olive, braun, dunkel; Lab-Werte in `daten/editor/teile.json`, dunkel am Goldketten-Kopf gemessen). Färbt Körper, sichtbare Haut in der Kleidung und Gesicht.
- **Passform**: Kleidung nur auf Körpern derselben Passform (Seite graut den Rest aus).
- **Probeseite** `dist/editor-probe.html` (alles eingebettet, ohne Server): Presets, Körper, Kopf, Kleidung, Zubehör, Hautton; Vorbereitetes als Liste „kommt später“. Prüfbilder `art/editor/pruef/`.
- **Daten**: `daten/editor/teile.json` (Körper, Teile, Presets, Hauttöne, Vorbereitetes: Körperbauten, Passform je Körperbau, Regler, Ebenen-Reihenfolge); `art/editor/teile.json` (gemessene Halslinien, Hauttöne).

Grenzen (bekannt):
- Bilder sind die 768×512-Vorschauen (der Download der Originale 1536×1024 ist aus der Arbeitsumgebung gesperrt). Für das Spiel reicht das (Figur ~480 px hoch, Spiel braucht ~230 px nah); Originale bleiben unter `url`.
- Halsbreiten verschiedener Körper passen nicht immer genau (kleiner Absatz am Hals).
- Zubehör in der Hand (Handtasche) sitzt auf anderem Körperbau daneben – Hand-Ankerpunkte kommen mit der Gelenkfigur.
- Augen und Lippen werden beim Hautton mitgefärbt (Maske deckt das ganze Gesicht).
- Leichter heller Saum an manchen Umrissen (Papierrest beim Freistellen).

Kosten dieser Stufe: 9 Teile + 6 Hilfsmasken = 15 Bearbeitungen. Jeder weitere Kopf: 2 (Kopf + Maske), jedes Kleidungs-Set: 1 je Passform, Zubehör: 1.
