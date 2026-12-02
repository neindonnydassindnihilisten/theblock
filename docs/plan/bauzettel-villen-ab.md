# Bauzettel D5: Wohlhabende Häuser nach Vorbild und Rundgang Stadtbild (Fassung 1, 29.11.2026)

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D), Umfang „Villen und Stadtbild prüfen“. Grenze aus dem Auftrag: **Umwidmung bestehender Häuser, keine neuen Grundstücke.**

## Ausgangswert
5 % der Bewohner sind „wohlhabend“ (`daten/wirtschaft.json` → `wohlhabend_anteil`), verteilt nach `wohlhabend_viertel` (Altstadt 60 %, Nordvorstadt 40 %) auf **zufällige** ganze Häuser (`wirtschaft_daten.py`, Würfel je Haus): 285 Häuser, davon 230 Giebelhäuser der Altstadt, 48 Gründerzeit, 4 Siedlungshäuser – über die Viertel gestreut, ohne bessere Lage. Die Ostvorstadt („am Teich die besseren Häuser: Erker, Eckturm“, `viertel-karte3.md`) hat keine.

## Was (nur `tools/karte3/wirtschaft_daten.py`, Block AUSBAU-D)
Die 5 % bleiben; gewählt werden ganze bestehende Häuser in drei Lagen, je die nächsten zuerst („erste Reihe“):
| Lage | Viertel | Anteil der Wohlhabenden | Vorbild |
|---|---|---|---|
| am Stadtteich | Ostvorstadt | 50 % | `viertel-karte3.md` (angenommen 17.11.): „am Teich die besseren Häuser“ |
| um Markt und Kirche | Altstadt | 30 % | sanierte Bürgerhäuser im Kern (eigene Wahl; Hansestädte: Kaufmannshäuser am Markt, `stadtbau-regeln.md` Lübeck/Stralsund) |
| am Volkspark | Nordvorstadt | 20 % | Wohnen am Park (eigene Wahl) |

## Was nicht
Keine Villen als neue Bauform und keine neuen Grundstücke (Formen und Grundstücke gehören dem Karten-Chat). Echte Villen (freistehend, Garten, 1–2 Geschosse) bräuchten neue Grundstücke am Teich – **Auftrag an den Karten-Chat** im Kurzstand. `daten/wirtschaft.json` bleibt unverändert (Anteil 5 %, Einkommen).

## Quellen
- `viertel-karte3.md` Fassung 3 (17.11.2026), Zeile Ostvorstadt; `stadtbau-regeln.md` Abschnitt Vorbildstädte (Lübeck: Kaufmannshäuser; Stralsund: Dielenhaus).
- Gamedesign-Bericht 5.2 („Villen für die Wohlhabenden?“).

## Annahmen (an den Daten geprüft)
- **A1** Um den Stadtteich (bis 250 m) stehen in der Ostvorstadt 226 Häuser mit 6 988 Bewohnern – genug für 50 % der rund 4 100 Wohlhabenden (gezählt 29.11., 16:3x).
- **A2** Die Schicht des Hauses lesen Wirtschaft I (Einkommen, Ausgaben), NPC II (Benannte) und – auf Spur A – Immobilien; die Zahl der Wohlhabenden bleibt gleich, nur ihr Ort ändert sich (Kaufkraft verschiebt sich in die Ostvorstadt).

## Rundgang Stadtbild
Zweiter Prüfer über die ganze Stadt nach D2–D5: „Was wirkt unlogisch platziert?“ – Befunde im Kurzstand, Liste für D6 und den Karten-Chat.
