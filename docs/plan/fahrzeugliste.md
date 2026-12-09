# THE BLOCK – Fahrzeugliste 1996 (Vorschlag, 09.12.2026, 01:2x)

**Wunsch (09.12., 01:19):** „Wir brauchen so viele Autos wie möglich. in den 90ern gabs die coolsten Autos aus allen Generationen“. Alles **erfunden**, nur angelehnt an die Bauarten der Zeit, keine echten Modelle, Marken oder Schriftzüge. Namen sind Platzhalter `[…]` für das Namens-Sheet.

**Je Modell ein Bild** (Atlas wie heute: Seite, Draufsicht, Front, Heck auf einem Blatt), Innenraum je Gruppe einmal. Farben und Zustand (gepflegt, rostig, Beulen) kommen aus dem Spiel, nicht aus mehr Bildern.

| Gruppe (= fal-Bereich, je 5 Bilder) | Generation | Modelle (Bauart) |
|---|---|---|
| A Ost klein | 60er–80er | Kleinwagen mit Kunststoff-Karosse (vorhanden: ost), Kombi-Fassung, Kübel-Freizeitwagen, Dreitürer 80er, Kleinstwagen |
| B Ost groß | 60er–80er | Mittelklasse-Limousine 4-türig, Kombi, Lizenz-Limousine aus dem Osten (eckig), Geländewagen, Staatskarosse alt |
| C West klein | 70er–90er | Kompakt-Dreitürer (Hatchback) 70er, 80er, 90er; Kleinwagen 90er rund; Cabrio klein |
| D West Mittel- und Oberklasse | 60er–90er | Limousine 80er (vorhanden: west), Kombi lang, Oberklasse-Limousine 70er, Oberklasse 90er, Coupé 80er |
| E Sport, Kult, Tuning | 60er–90er | Sportcoupé 70er, Keilform-Sportwagen 80er, Muscle-Car-artig, Roadster 60er, getunter Kompakter 90er |
| F Transporter und Lieferwagen | 60er–90er | Ost-Lieferwagen (vorhanden: liefer), Bus-Transporter mit geteilter Scheibe 60er, Kastenwagen 80er, Pritsche, Campingbus |
| G Lkw und Bau | 70er–90er | Ost-Lkw kurz, West-Lkw mit Plane, Kipper, Müllwagen, Tanklaster |
| H Dienste (für M17) | 80er–90er | Streifenwagen, Krankenwagen, Notarzt, Feuerwehr Löschfahrzeug, Taxi |
| I Bus und Bahn | 70er–90er | Stadtbus, Gelenkbus, Straßenbahn (Wagen, für den ÖPNV) |
| J Zweiräder | 50er–90er | Moped Ost, Motorroller, Motorrad, Mofa, Fahrrad (für M16) |

**Summe:** 10 Gruppen × 5 = **50 Bilder**, davon 3 schon vorhanden. **Freigabe 09.12., 01:21 („Erst 20 Bilder“): zuerst nur die Gruppen A Ost klein, B Ost groß, C West klein, H Dienste (20 Bilder); die übrigen Gruppen erst nach dem Blick des Projektinhabers darauf.** Höchstens 3 Versuche je Bild, Selbstprüfung vor dem Einbau (gleiche Ansichten, keine Schrift, keine echte Marke erkennbar).

**Prüfung:** Bildrunde jedes Modells aus 8 Richtungen im Spiel; Prüfer-Frage „Erinnert es zu sehr an ein echtes Modell?“ (Befund = Fehler).

## Quellen
- `art/spiel/autos/HERKUNFT.md` (3 vorhandene Modelle, Atlas-Aufbau), `mechaniken-plan.md` Abschnitt 4a (fal 5 je Bereich), `daten/fahrzeuge.json` und `wagentypen.js` (Fahrwerte).

## Annahmen
- Ein Bild je Modell reicht für alle Außenansichten (so am 07.12. gemacht).

## Vorhandene Bilder geprüft (09.12., 01:2x; Hauptordner auf dem Mac und fal-Bibliothek)
| Bilder | Stil gegen `art/stil/final/03_autos.png` | Echte Vorbilder? | Ergebnis |
|---|---|---|---|
| `art/spiel/autos/` ost, west, liefer (07.12.) | passt: Buntstift, cremiges Papier, gedeckte Farben, Rost | keine erkennbare Marke | **bleiben** |
| Mac `Generierte Visuals/art/fpcar/` (16 Blätter: limo, taxi, cop, sani, bus, truck, van, sport, moped, eis, panzer, crew, kuli, filz, klammer, leucht; altes Spiel) | **passt nicht**: Filzstift, gesättigte flache Farben, weißes Papier, zu sauber | limo erinnert stark an eine US-Oberklasse, taxi an eine Ost-Limousine | **verworfen** für das Spiel; höchstens Ansichts-Aufbau als Anhalt |
| Mac `probe/strasse/` auto_trabant, auto_benz, auto_barkas | passt im Strich | **echte Modelle** (Namen und Form) | **verworfen** (Regel: keine echten Modelle) |
| `probe/art-direction/bilder_p5_fahrzeuge` = `art/stil/final/03_autos.png` | ist die Stil-Referenz | echte Marken sichtbar | nur Referenz, nie als Spielbild |
| fal-Bibliothek | nur die 7 Art-Direction-Vorlagen (12.11.) | – | keine Autos |
Folge: Die 20 freigegebenen Bilder werden neu erzeugt (wie am 07.12. mit Referenz 03 als Stilvorlage), jedes mit Pflicht-Stilprüfung.
