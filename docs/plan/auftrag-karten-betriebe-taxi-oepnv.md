# Auftrag an den Karten-Chat: Taxizentrale und Verkehrsbetrieb (03.12.2026)

**Von:** Welt-Chat, Zweig `claude/ausbau-gesamt`, für die Jobs am Steuer (Spur A, A7b–d).

**Entscheidung des Projektinhabers** (Auswahl, beantwortet am 03.12. nachts): Gefragt war, wer Taxi- und Busfahrer anstellt, wenn es keine Taxizentrale und keinen Verkehrsbetrieb gibt. Die Antwort: „Neue Betriebe“. Gemeint sind Taxizentrale und Verkehrsbetrieb als neue Betriebe mit Gebäude, gebaut vor dem Taxi-Job.

**Warum:** Laut Schlussstand A, Abschnitt „Nachgeprüft“, haben die Stadtdaten keinen Taxi-Betrieb und keinen Verkehrsbetrieb (495 Läden, darunter Spedition 1, Lager 7, Post 13, Kiosk 33). Die Jobs am Steuer sind wie `arbeit.js` als Anstellung bei einem Betrieb der Wirtschaft gedacht.

## Was gebraucht wird (Vorschlag, Lage und Aussehen mit dem Projektinhaber abstimmen)
1. **Taxizentrale:** ein Betrieb (Art zum Beispiel `taxizentrale`) mit Büro im Erdgeschoss und Hof oder Stellplätzen für mehrere Taxis. Dazu eine Einfahrt, an der der Spieler die Schicht beginnt und den Wagen holt.
2. **Verkehrsbetrieb:** ein Busbetriebshof mit Halle oder Abstellfläche und Werkstatt, außerdem ein Straßenbahndepot oder ein Gleisanschluss für die Linie T1. Die Daten kennen die Buslinien L1, L2, L3 (10, 6 und 10 Halte) und die Straßenbahn T1 (10 Halte). Naheliegend ist eine Lage an einer Endhaltestelle, das ist aber nicht geprüft.
3. **In den Daten:** Beide sollen als Läden bzw. Betriebe in `wirtschaft.json` stehen, mit Haus, Tür und Öffnungszeiten (Taxi rund um die Uhr, Verkehrsbetrieb ab etwa 4 Uhr), damit `arbeit.js` und der neue Kern `steuer.js` sie als Arbeitgeber finden.

## Was nicht dazugehört
- Namen, Schilder, Farben und Aussehen erfragt der Karten-Chat beim Projektinhaber, im Code bleiben es Platzhalter.
- Die Jobs selbst (Taxi fahren, Bus und Bahn fahren) baut der Welt-Chat danach (Bauzettel `bauzettel-steuer-ab.md`, wird neu gefasst).

## Woran der Welt-Chat erkennt, dass es fertig ist
`wirtschaft.json` hat mindestens einen Betrieb der Art Taxizentrale und einen Verkehrsbetrieb, je mit Haus und Tür am Gehweg. Die ganze Kette (`stadt.py` … `aerzte_d.py`) läuft, und die Prüfer der Karte bleiben ohne Befund.
