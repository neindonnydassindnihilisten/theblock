# THE BLOCK – Fahrzeugliste 1996 (Vorschlag, 09.12.2026, 01:2x)

**Wunsch (09.12., 01:19):** „Wir brauchen so viele Autos wie möglich. in den 90ern gabs die coolsten Autos aus allen Generationen“. **Geändert 09.12., 01:25:** „Es sollten so nah wie möglich an echte Modelle angelehnt sein. Alles soll so authentisch und immersiv wie möglich gestaltet sein.“ Formen so nah wie möglich an echten Modellen der Zeit, aber **ohne echte Markennamen, Logos, Schriftzüge** und mit eigenen Spielnamen (Namens-Sheet), wie im Genre üblich. Namen sind Platzhalter `[…]` für das Namens-Sheet.

**Je Modell ein Bild** (Atlas wie heute: Seite, Draufsicht, Front, Heck auf einem Blatt), Innenraum je Gruppe einmal. Farben und Zustand (gepflegt, rostig, Beulen) kommen aus dem Spiel, nicht aus mehr Bildern.

| Gruppe (= fal-Bereich, je 5 Bilder) | Generation | Modelle (Bauart; Vorbilder der Zeit als Anlehnung) |
|---|---|---|
| A Ost klein | 60er–80er | Kleinwagen mit Kunststoff-Karosse (Trabant 601; Probe vorhanden), dessen Kombi, Kübel (Trabant Kübel), Kleinwagen 80er (Škoda-Heckmotor), Kleinstwagen (Zastava/Fiat-artig); vorhanden: ost |
| B Ost groß | 60er–80er | Mittelklasse (Wartburg 353), Kombi (Wartburg Tourist), eckige Lizenz-Limousine (Lada 2105/2107), Moskwitsch, Wolga als Staatskarosse |
| C West klein | 70er–90er | Kompakt 80er (Golf II, Kadett E), Kompakt 90er (Golf III, Astra), Kleinwagen (Polo, Corsa, Fiesta), Kult-Klein (Ente, Käfer), Cabrio (Golf Cabrio) |
| D West Mittel- und Oberklasse | 60er–90er | Mittelklasse (Mercedes W124 – Probe „Benz“ vorhanden), Kombi (Passat B3, Volvo 240), Oberklasse 70er (S-Klasse W116), BMW E30/E34, Audi 80/100; vorhanden: west |
| E Sport, Kult, Tuning | 60er–90er | Opel Manta, Ford Capri, Porsche 911/944, Mercedes SL R107, Golf GTI getunt, US-Straßenkreuzer der GIs |
| F Transporter und Lieferwagen | 60er–90er | Barkas B1000 (Probe vorhanden), VW-Bus T1/T2/T3, Ford Transit, Mercedes T1 „Bremer“, Pritsche; vorhanden: liefer |
| G Lkw und Bau | 70er–90er | IFA W50, IFA L60, Mercedes-Kurzhauber, Müllwagen, Tanklaster |
| H Dienste (für M17) | 80er–90er | Streifenwagen (grün-weiß, Passat/Wartburg), Krankenwagen (Kastenwagen), Notarzt (Kombi), Feuerwehr (W50-Löschfahrzeug), Taxi (hellelfenbein, W124) |
| I Bus und Bahn | 70er–90er | Ikarus-Gelenkbus, Stadtbus West, Tatra-Straßenbahn |
| J Zweiräder | 50er–90er | Simson Schwalbe und S51, MZ-Motorrad, Vespa-artiger Roller, Mofa, Fahrrad (für M16) |

**Summe:** 10 Gruppen × 5 = **50 Bilder**, davon 3 schon vorhanden. **Freigabe 09.12., 01:21 („Erst 20 Bilder“): zuerst nur die Gruppen A Ost klein, B Ost groß, C West klein, H Dienste (20 Bilder); die übrigen Gruppen erst nach dem Blick des Projektinhabers darauf.** Höchstens 3 Versuche je Bild, Selbstprüfung vor dem Einbau (gleiche Ansichten, keine Schrift, keine echte Marke erkennbar).

**Prüfung:** Bildrunde jedes Modells aus 8 Richtungen im Spiel; Prüfer-Fragen „Ist ein echtes Logo, Emblem oder ein Schriftzug zu sehen?“ (Befund = Fehler) und „Erkennt man das Vorbild der Zeit?“ (gewollt).

## Quellen
- `art/spiel/autos/HERKUNFT.md` (3 vorhandene Modelle, Atlas-Aufbau), `mechaniken-plan.md` Abschnitt 4a (fal 5 je Bereich), `daten/fahrzeuge.json` und `wagentypen.js` (Fahrwerte).

## Annahmen
- Ein Bild je Modell reicht für alle Außenansichten (so am 07.12. gemacht).

## Vorhandene Bilder geprüft (09.12., 01:2x; Hauptordner auf dem Mac und fal-Bibliothek)
| Bilder | Stil gegen `art/stil/final/03_autos.png` | Echte Vorbilder? | Ergebnis |
|---|---|---|---|
| `art/spiel/autos/` ost, west, liefer (07.12.) | passt: Buntstift, cremiges Papier, gedeckte Farben, Rost | keine erkennbare Marke | **bleiben** |
| Mac `Generierte Visuals/art/fpcar/` (16 Blätter: limo, taxi, cop, sani, bus, truck, van, sport, moped, eis, panzer, crew, kuli, filz, klammer, leucht; altes Spiel) | **passt nicht**: Filzstift, gesättigte flache Farben, weißes Papier, zu sauber | limo erinnert stark an eine US-Oberklasse, taxi an eine Ost-Limousine | **verworfen** für das Spiel; höchstens Ansichts-Aufbau als Anhalt |
| Mac `probe/strasse/` auto_trabant, auto_benz, auto_barkas | passt im Strich | echte Modelle (seit 01:25 gewollt), Embleme sichtbar | **wieder brauchbar** nach Überarbeitung: Embleme und Schrift entfernen, dann Pflicht-Stilprüfung (zählen zu A, D, F) |
| `probe/art-direction/bilder_p5_fahrzeuge` = `art/stil/final/03_autos.png` | ist die Stil-Referenz | echte Marken sichtbar | nur Referenz, nie als Spielbild |
| fal-Bibliothek | nur die 7 Art-Direction-Vorlagen (12.11.) | – | keine Autos |
Folge: Die Proben Trabant, Benz, Barkas werden überarbeitet (Embleme weg), die übrigen der 20 freigegebenen Bilder werden neu erzeugt (wie am 07.12. mit Referenz 03 als Stilvorlage), jedes mit Pflicht-Stilprüfung.
