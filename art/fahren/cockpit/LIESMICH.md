# Bilder für Ego am Steuer (Karte 3)

Am 18.11.2026 unverändert aus dem alten Spiel kopiert (`alt/art/fp/out`, Auftrag 2026-11-18-1432 „… mit Egoperspektive, schalt und lenkrad ui und armaturenbrett …“).
Sie sind vor dem finalen Stil gezeichnet und bleiben Platzhalter, bis es neue Bilder gibt (vorher fragen, Regel 4).

| Bild | Was | Masken |
|---|---|---|
| `innen` | ganzes Auto von innen (Scheiben frei) | `_skin`, `_sleeve` |
| `dash` | nur das Armaturenbrett (Ersatz, wenn `innen` fehlt) | `_skin`, `_sleeve` |
| `lenkrad` | Lenkrad mit zwei Händen | `_skin`, `_sleeve` |
| `lenkrad1` | Lenkrad mit einer Hand (beim Schalten) | `_skin`, `_sleeve` |
| `schalt` | Schalthand am Knüppel | `_skin`, `_sleeve` |
| `tippen` | Finger am Radio | `_skin`, `_sleeve` |

`meta.json`: Größe und Ankerpunkte je Bild (aus `alt/art/fp/out/meta.json`, nur diese sechs Einträge).
Die `_skin`- und `_sleeve`-Masken färben Haut und Ärmel ein (`src/k3/cockpit.js`, `Bilder`).
