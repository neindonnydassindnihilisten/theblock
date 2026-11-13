# THE BLOCK – Was wir von GTA 2 lernen (10.11.2026; Stand geprüft 11.11., 23:55)

**Einordnung (11.11.):** Die Abschnitte 1 bis 3 gelten weiter als Beschreibung von GTA 2. Abschnitt 4 ist überholt und unten neu gefasst. Seit dem 11.11. gilt zusätzlich die Studie der späteren Teile (`claude/the-block-re3-studie.md`): Bei uns hat die Welt **echte Höhe in Metern** statt acht Ebenen aus Würfeln, und es gibt **drei frei umschaltbare Sichten** (oben, Third Person, Ego).

Entscheidung des Projektinhabers: Blick **wie GTA 2** – „alles sieht so realistisch aus, die Häuser sind alle
unterschiedlich hoch und gleichen sich wenig, alle Stadtbaudetails sind dreidimensional".

Quellen: Kartenformat-Doku auf gtamp.com (GMP-Format, v8.2), der Nachbau des Spielcodes
`CriminalRETeam/gta2_re` (Kamera in `Source/Camera.cpp`/`Camera.hpp`). mapgenie.io ist für mich gesperrt –
die Verteilung der Orte (Telefone, Läden, Fundsachen) kommt über Screenshots vom Projektinhaber.

Wir übernehmen **Prinzipien**, nicht Karte, Grafiken oder Code.

## 1. Der Blick: eine echte Kamera, die senkrecht nach unten schaut

GTA 2 ist kein flaches Bild mit Schrägblick, sondern eine echte 3D-Stadt, über der eine Kamera hängt und
gerade nach unten schaut. Die Formel aus dem Spielcode (ohne die Festkomma-Schreibweise):

```
abstand  = (8 − höhe_des_punkts) + kamerahöhe
maßstab  = 1 / abstand
bild_x   = (welt_x − kamera_x) · bildmaßstab · maßstab + bildmitte_x
bild_y   = (welt_y − kamera_y) · bildmaßstab · maßstab + bildmitte_y
```

Was daraus folgt:
- **Alles kippt von der Bildmitte weg.** Ein Dach ist näher an der Kamera als der Boden, also wird es größer
  gezeichnet und rutscht nach außen. Man sieht deshalb immer die Hauswand, die zur Bildmitte zeigt – links
  vom Spieler die Ostwand, oben die Südwand usw. Beim Laufen drehen sich die Häuser mit.
- **Die Kamera hängt tief.** Zu Fuß ist das Auge nur etwa 7 Blöcke über der Straße. Ein dreistöckiges Dach
  wird dadurch rund 1,75-mal so groß gezeichnet wie der Boden darunter – deshalb wirken hohe Häuser so
  wuchtig.
- **Beim Fahren geht die Kamera hoch** (Höhe + Tempo, bis 14) und schaut in Fahrtrichtung voraus (nach
  oben/unten weiter als zur Seite, weil das Bild breiter als hoch ist). Bei Tempo sieht man mehr Stadt,
  die Häuser kippen weniger.
- Zu Fuß sieht man etwa 8 Blöcke Boden in der Breite; ein Block ist etwa eine Autolänge.

## 2. Woraus ein Haus besteht

Ein Haus ist in GTA 2 **kein gemaltes Bild**, sondern ein Stapel aus Würfeln (Karte 256 × 256 × 8). Jeder
Würfel hat fünf Seiten (Deckel oben, vier Wände), und **jede Seite bekommt ihre eigene kleine Kachel**
(64 × 64 Pixel, gerade von vorn bzw. gerade von oben gemalt, gut 990 Stück). Die Perspektive macht das Spiel.

Dass die Häuser so verschieden aussehen, kommt aus der Mischung:
- unterschiedliche Höhen (1–6 Stockwerke) direkt nebeneinander,
- je Stockwerk andere Wandkacheln (Laden unten, Fenster oben, mal Balkon, mal kaputt),
- Dachdeckel mit Details (Lüfter, Klima, Oberlicht),
- **Teil-Würfel und Schrägen** für Vorsprünge, Gesimse, Dachschrägen, Rampen, Treppen – das macht die
  „dreidimensionalen Stadtbaudetails".

Für uns heißt das: **fal malt nur noch Wände gerade von vorn und Dächer gerade von oben.** Den Blickwinkel
setzt das Spiel. Das ist dasselbe Prinzip, das bei uns mit „Fassaden + einzelne Dächer" am besten aussah.

## 3. Woraus eine Karte besteht (außer Häusern)

Aus den Zonenarten der Kartendatei – das ist die Liste dessen, was die Designer bewusst gesetzt haben:
- **Bodenarten:** Luft, Straße, Gehweg, Wiese.
- **Fahrpfeile** auf jedem Straßenfeld (normaler Verkehr) und rote Sonderpfeile (Abkürzungen für Polizei
  und Missionsautos, z. B. durch Parks).
- **Bezirksnamen**, die die ganze Karte abdecken, dazu **kleine Ortsnamen** für Plätze und Ecken.
- **Ampel-Kreuzungen**, mindestens eine Bildschirmbreite auseinander.
- **Bushaltestellen**, **Bahnhöfe** mit Ein-/Ausfahrt und Haltepunkt.
- **Gang-Reviere** als eigene Zonen.
- **Wiedereinstieg** nach dem Tod (Krankenhaus) und nach der Festnahme (Wache).
- **Lichter** als Punkte in der Karte (Laternen, Leuchtreklame), bis 8 Blöcke Radius, auch blinkend.
- **Bewegte Kacheln** (Wasser, flackernde Neonschilder).

## 4. Was davon bei uns gilt (Stand 11.11.)
- **Eine Stadt, mehrere Kameras:** entschieden. Von oben, Third Person und Ego zeigen dieselbe 3D-Szene; der neue Motor stellt alles in 3D dar (Gesamtplan Phase 2).
- **Bilder nur gerade von vorn und gerade von oben:** gilt. Daraus wurde der Architektur-Baukasten mit festen Maßen und Bausatz-Teilen (`claude/the-block-architektur.md`, `claude/the-block-bauauftrag.md`).
- **Häuser verschieden hoch, wenig Wiederholung, Details dreidimensional:** gilt; umgesetzt über Formbausteine (Erker, Eckturm, Giebel, Durchfahrt) statt Teil-Würfel.
- **Von oben sieht man nur die eigene Straße:** vom Projektinhaber ausdrücklich gewollt; Kamerahöhe per Regler.
- **Kartenschichten** (Fahrpfeile, Zonen, Ampeln, Haltestellen, Reviere, Lichter): sind in der Karte als Netz, Zonen, Plätze und Orte umgesetzt (`claude/the-block-verbindungen-karte2.md`).
- **Nicht übernommen:** die Welt aus Würfeln mit acht Ebenen; bei uns echte Höhe je Punkt.
