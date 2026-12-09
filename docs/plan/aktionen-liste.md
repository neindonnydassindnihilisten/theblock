# THE BLOCK – Liste der Handlungen (Aktionsschicht, aus `src/k3/aktionen.js` erzeugt)

Erzeugt mit `node tools/aktionen_liste.cjs`. Eine Wahrheit: diese Liste ist die Tabelle im Kern. Bedingungen prüft der genannte Kern (seine Gründe stehen in seiner Antwort `grund`). Paket M1a/M1b = gebaut und geprüft (M1b: Kerne der Spur C, in der Prüfwelt über `src/k3/gesamt_c.js`); sonst das Paket, das die Lücke schließt.

## Taxi, Bus, Bahn

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Taxi heranwinken (`taxi_winken`) | Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“ | ueberall | taxi.js, `TX.winken()` | taxi_kommt | freies Taxi fährt an den nächsten Bordsteinplatz | M1a |
| Taxi rufen (Telefonzelle) (`taxi_rufen`) | Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“ | telefon | taxi.js, `TX.anrufen()` | taxi_kommt | Taxi kommt außer Sicht in den Verkehr und fährt her | M1a |
| Ins Taxi steigen (`taxi_einsteigen`) | Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“ | taxi | taxi.js, `TX.einsteigen()` | taxi_einsteigen | Figur sitzt im Taxi, Ziel wählen | M1a |
| Fahrziel nennen (`taxi_ziel`) | Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“ | fahrt_taxi | taxi.js, `TX.fahre(ziel)` | taxi_fahrt_beginn | Taxi fährt los, Taxameter läuft | M1a |
| Fahrt vorspulen (`taxi_vorspulen`) | Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“ | fahrt_taxi | taxi.js, `TX.vorspulen()` | taxi_fahrt_ende | Uhr springt, Figur steht am Ziel, Fahrpreis bezahlt | M1a |
| Aus dem Taxi steigen (`taxi_aussteigen`) | Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“ | fahrt_taxi | taxi.js, `TX.aussteigen()` | keins | Figur steht neben dem Taxi, Zähler bezahlt | M1a |
| Fahrschein am Automaten kaufen (Bus) (`bus_schein`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | halt_bus | oepnv.js, `O.kaufe_schein()` | keins | Schein im Portemonnaie, Bargeld weniger | M1a |
| In den Bus steigen (mit Schein oder beim Fahrer kaufen) (`bus_einsteigen`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | halt_bus | mitfahren.js, `MB.einsteigen('schein')` | fahrt_beginn | Figur fährt mit, Schein entwertet oder beim Fahrer bezahlt | M1a |
| Schwarz in den Bus steigen (`bus_schwarz`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | halt_bus | mitfahren.js, `MB.einsteigen('schwarz')` | fahrt_beginn | Figur fährt ohne Schein mit; Kontrolleure können kommen (60 DM) | M1a |
| Fahrt im Bus vorspulen (`bus_vorspulen`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | fahrt_bus | mitfahren.js, `MB.vorspulen(halt)` | fahrt_ende | Uhr springt bis zum Halt, Figur steigt dort aus | M1a |
| Aus dem Bus steigen (`bus_aussteigen`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | fahrt_bus | mitfahren.js, `MB.aussteigen()` | fahrt_ende | Figur steht am Halt neben dem Schild | M1a |
| Fahrschein am Automaten kaufen (Straßenbahn) (`tram_schein`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | halt_tram | strassenbahn.js, `S.kaufe_schein()` | keins | Schein im Portemonnaie, Bargeld weniger | M1a |
| In den Straßenbahn steigen (mit Schein oder beim Fahrer kaufen) (`tram_einsteigen`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | halt_tram | mitfahren.js, `MT.einsteigen('schein')` | fahrt_beginn | Figur fährt mit, Schein entwertet oder beim Fahrer bezahlt | M1a |
| Schwarz in den Straßenbahn steigen (`tram_schwarz`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | halt_tram | mitfahren.js, `MT.einsteigen('schwarz')` | fahrt_beginn | Figur fährt ohne Schein mit; Kontrolleure können kommen (60 DM) | M1a |
| Fahrt im Straßenbahn vorspulen (`tram_vorspulen`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | fahrt_tram | mitfahren.js, `MT.vorspulen(halt)` | fahrt_ende | Uhr springt bis zum Halt, Figur steigt dort aus | M1a |
| Aus dem Straßenbahn steigen (`tram_aussteigen`) | Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“ | fahrt_tram | mitfahren.js, `MT.aussteigen()` | fahrt_ende | Figur steht am Halt neben dem Schild | M1a |

## Polizei

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Neue Kleidung kaufen (`kleidung_kaufen`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | klamotten | polizei2.js, `Q.kaufe_kleidung()` | kleidung_neu | Figur trägt andere Kleidung; Beschreibung passt nicht mehr | M1a |
| Im Unterschlupf untertauchen (`untertauchen`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | unterschlupf | polizei2.js, `Q.rein()` | keins | Figur ist drinnen; Fahndung läuft ohne Sichtung aus | M1a |
| Unterschlupf verlassen (`auftauchen`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | drin | polizei2.js, `Q.raus()` | keins | Figur steht vor der Tür | M1a |
| Im Unterschlupf umziehen (`umziehen`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | drin | polizei2.js, `Q.umziehen()` | keins | andere Kleidung ohne Kauf | M1a |
| Wagen umlackieren lassen (`lackieren`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | werkstatt | polizei2.js, `Q.lackieren()` | keins; später: lackiert | Wagen 30 Spielminuten in der Werkstatt, danach andere Farbe | M1a |
| Uniform nehmen (`uniform`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | wache | polizei2.js, `Q.uniform()` | **keins – Tat ohne Ereignis, Lücke für M2** | Figur in Uniform; Polizei erkennt sie nicht als Gesuchte | M1a |
| Kaution zahlen (`kaution`) | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | gewahrsam | polizei2.js, `Q.kaution()` | freigelassen | Figur frei vor der Wache, Bargeld weniger | M1a |
| Bis morgen sitzen (`sitzen`) – automatisch | Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“ | gewahrsam | polizei2.js, `Q.frei('gesessen') im Schritt` | freigelassen | frei um 8 Uhr; keine Handlung nötig (Warten) | M1a |

## Geld

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Geld abheben (`abheben`) | Entsch. 25.11.: „Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke“; „Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe“ | automat | geld.js, `G.abheben(automat, pf)` | keins | Bargeld mehr, Konto weniger (Gebühr am fremden Automaten) | M1a |
| Geld einzahlen (Schalter) (`einzahlen`) | Entsch. 25.11.: „Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke“; „Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe“ | automat | geld.js, `G.einzahlen(automat, pf)` | keins; später: geld_einzahlung_ausweis | Konto mehr; ab 20 000 DM Ausweis (Ereignis) | M1a |
| Geld ins Versteck legen (`ins_versteck`) | Entsch. 25.11.: „Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke“; „Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe“ | versteck | geld.js, `G.ins_versteck(versteck, pf)` | keins | Bargeld weniger, Versteck voller (bleibt bei Tod und Raub) | M1a |
| Geld aus dem Versteck nehmen (`aus_versteck`) | Entsch. 25.11.: „Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke“; „Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe“ | versteck | geld.js, `G.aus_versteck(versteck, pf)` | keins | Bargeld mehr | M1a |
| Ins Portemonnaie sehen (`portemonnaie`) – anzeige | Entsch. 25.11.: „Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke“; „Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe“ | ueberall | geld.js, `G.stand('sp:bar')` | – | **Lücke:** Anzeige gehört zur Oberfläche (U2), keine Handlung am Kern | U2 |

## Wirtschaft

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Laden überfallen (`ueberfall`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | betriebe.js, `Be.ueberfall(laden)` | ueberfall_laden | nach dem Hierbleiben Beute aus der Kasse (schwarz), Zeugen, Viertel vorsichtig | M1a |
| Schutzgeld fordern (`schutzgeld_fordern`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | betriebe.js, `Be.schutzgeld_fordern(laden)` | schutzgeld_gefordert | Laden zahlt ab jetzt jede Woche | M1a |
| Schutzgeld abholen (`schutzgeld_abholen`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | betriebe.js, `Be.schutzgeld_abholen(laden)` | schutzgeld_abgeholt | Bargeld (schwarz) mehr | M1a |
| Betrieb kaufen (`betrieb_kaufen`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | betriebe.js, `Be.kaufen(laden)` | betrieb_gekauft | Betrieb gehört der Figur, Einnahmen sammeln sich | M1a |
| Einnahmen abholen (`einnahmen_abholen`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | betriebe.js, `Be.abholen(laden)` | keins | Bargeld (sauber) mehr | M1a |
| Schwarzgeld zum Waschen einlegen (`waschen`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | betriebe.js, `Be.einlegen(laden, pf)` | **keins – Tat ohne Ereignis, Lücke für M2** | Schwarzgeld weniger; kommt über die Kasse sauber zurück (Obergrenze) | M1a |
| Ware liefern (Lieferfahrer) (`lieferung`) | Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“ | laden | – | – | **Lücke:** Lieferfahrer (A7c) nie gebaut; der Lieferwagen-Kern fährt nur selbst | R1 |

## Leute

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Ansprechen (`ansprechen`) | Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“ | person | npc2.js, `N2.ansprechen(person)` | keins | Antwort [freundlich]/[knapp]/[abweisend], Person bleibt stehen, merkt sich die Figur | M1a |
| Bedrohen (auch Zeugen einschüchtern) (`bedrohen`) | Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“ | person | npc2.js, `N2.bedrohen(person)` | bedrohung | Person gibt nach (schweigt 7 Tage), flieht, wehrt sich oder geht melden | M1a |
| Geld abnehmen (`berauben`) | Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“ | person | npc2.js, `N2.berauben(person)` | raub_passant | Beute aus dem Haushalt (schwarz), wenn die Person nachgibt | M1a |
| Bestechen (`bestechen`) | Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“ | person | npc2.js, `N2.bestechen(person, dm)` | **keins – Tat ohne Ereignis, Lücke für M2** | Person nimmt (schweigt 14 Tage) oder lehnt ab | M1a |
| Melder aufhalten (dabeistehen) (`aufhalten`) – automatisch | Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“ | person | polizei.js, `im Schritt: Spieler bis 3 m am Melder, 15 Spielminuten → gibt auf (Wahl Lauf 7)` | keins | keine eigene Taste: wirkt durch Stehenbleiben | M1a |
| Leute reagieren aufeinander, Freunde (`beziehungen`) – automatisch | Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“ | person | npc2.js, `im Schritt (Freunde, Gerücht)` | keins | keine Handlung des Spielers | M1a |

## Jobs

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Stelle annehmen (`stelle_annehmen`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | laden | arbeit.js, `Ar.annehmen(laden)` | keins | Figur hat eine Stelle mit Stundenlohn | M1a |
| Schicht beginnen (`schicht_beginnen`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | laden | arbeit.js, `Ar.beginnen()` | job_schicht | Schicht läuft, Lohn am Ende | M1a |
| Schicht beenden (`schicht_beenden`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ueberall | arbeit.js, `Ar.beenden()` | arbeit_schicht_ende | Lohn bar (sauber) | M1a |
| Kündigen (`kuendigen`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ueberall | arbeit.js, `Ar.kuendigen()` | keins | keine Stelle mehr | M1a |
| Kurier-Runde annehmen (`kurier_annehmen`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | laden | kurier.js, `Ku.annehmen(kiosk)` | keins; später: job_kurier | Päckchen an Haustüren bringen | M1a |
| Kurier-Runde aufgeben (`kurier_aufgeben`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ueberall | kurier.js, `Ku.aufgeben()` | keins | Runde endet | M1a |
| Pfandflaschen abgeben (`pfand_abgeben`) | Ausbau 27.11. Umfang Aktivitäten: „Pfand, Fundsachen, Flohmarkt“; Jobs: „Kleinkram von der Straße“ | laden | kleinkram.js, `Kk.abgeben(laden)` | keins | Pfand bar | M1a |
| Gitarre kaufen (`gitarre_kaufen`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | laden | kleinkram.js, `Kk.kaufe_gitarre(laden)` | keins | Gitarre dabei | M1a |
| Straßenmusik spielen (`musik_spielen`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ueberall | kleinkram.js, `Kk.spiele()` | job_musik | Leute bleiben stehen, Münzen | M1a |
| Mit der Musik aufhören (`musik_aufhoeren`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ueberall | kleinkram.js, `Kk.hoere_auf()` | keins | Einnahmen bar | M1a |
| Als Tagelöhner anheuern (`tagelohn`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | laden | kleinkram.js, `Kk.anheuern(betrieb)` | job_tagelohn | Arbeit bis Feierabend, Lohn bar | M1a |
| Tagelohn abbrechen (`tagelohn_aufgeben`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ueberall | kleinkram.js, `Kk.aufgeben()` | keins | Tagelohn endet ohne Lohn | M1a |
| Selbst Taxi fahren (`taxi_fahren`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ort | – | – | **Lücke:** Jobs am Steuer: Taxizentrale und Verkehrsbetrieb fehlen in den Daten (A7b–d, Entscheidung 03.12.) | R1 |
| Bus fahren (Fahrer) (`bus_fahren`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ort | – | – | **Lücke:** Jobs am Steuer: Taxizentrale und Verkehrsbetrieb fehlen in den Daten (A7b–d, Entscheidung 03.12.) | R1 |
| Straßenbahn fahren (Fahrer) (`tram_fahren`) | Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“ | ort | – | – | **Lücke:** Jobs am Steuer: Taxizentrale und Verkehrsbetrieb fehlen in den Daten (A7b–d, Entscheidung 03.12.) | R1 |
| Ruf steigt durch Taten (`ruf`) – automatisch | Ausbau 27.11. Aufstieg: „Ruf als Leiter“ | ueberall | aufstieg.js, `im Schritt` | keins | keine Handlung des Spielers | M1a |

## Unterwelt

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Wohnung kaufen (`wohnung_kaufen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | wohnung | immobilien.js, `Im.kaufen(wohnung)` | keins | Wohnung gehört der Figur: Unterschlupf und Fach | M1a |
| Wohnung verkaufen (`wohnung_verkaufen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | wohnung | immobilien.js, `Im.verkaufen(wohnung)` | keins | Geld zurück | M1a |
| Geld ins Fach der Wohnung legen (`fach_einlegen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | wohnung | immobilien.js, `Im.einlegen(wohnung, pf)` | keins | Bargeld weniger, Fach voller | M1a |
| Geld aus dem Fach nehmen (`fach_heraus`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | wohnung | immobilien.js, `Im.herausnehmen(wohnung, pf)` | keins | Bargeld mehr | M1a |
| Mietshaus kaufen (`haus_kaufen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | mietshaus | immobilien.js, `Im.kaufe_haus(haus)` | keins | Miete sammelt sich im Mietfach | M1a |
| Mietshaus verkaufen (`haus_verkaufen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | mietshaus | immobilien.js, `Im.verkaufe_haus(haus)` | keins | Geld zurück | M1a |
| Miete abholen (`miete_abholen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | mietshaus | immobilien.js, `Im.miete_abholen(haus)` | keins | Bargeld (sauber) mehr | M1a |
| Ware beim Hehler kaufen (`hehler_kaufen`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | hehler | ware.js, `Wa.kaufe(hehler, sorte, n)` | **keins – Tat ohne Ereignis, Lücke für M2** | Ware in der Tasche, Bargeld weniger | M1a |
| Ware an einen Kunden verkaufen (`ticken`) | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | person | ware.js, `Wa.ticke(person, sorte)` | ticken | Bargeld (schwarz) mehr; Zeugen möglich | M1a |
| Labor in der eigenen Wohnung einrichten (`labor_einrichten`) | Ausbau 27.11. Umfang „Ware und Ticken“; Spur A Paket „Ware und Ticken (Hehler, Straßenpreis, Kunden, Labor)“ (ausbau-1127.md Abschnitt 2) | wohnung | labor.js, `La.einrichte(wohnung, sorte)` | **keins – Tat ohne Ereignis, Lücke für M2** | Wohnung stellt Ware her | M1a |
| Ware aus dem Labor holen (`labor_abholen`) | Ausbau 27.11. Umfang „Ware und Ticken“; Spur A Paket „Ware und Ticken (Hehler, Straßenpreis, Kunden, Labor)“ (ausbau-1127.md Abschnitt 2) | wohnung | labor.js, `La.abhole(wohnung)` | **keins – Tat ohne Ereignis, Lücke für M2** | Ware in der Tasche | M1a |
| Crews und Reviere (Respekt, Angriff) (`crews`) – automatisch | Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“ | person | crews.js, `im Schritt: hört nahkampf_treffer, schuss_treffer, person_tot, schuesse` | keins | keine eigene Taste: ein Schlag oder Schuss auf ein Mitglied senkt den Respekt seiner Crew (Schüsse im Revier auch), sie greift an (Prüfung A8) | M1b |
| Heist (`heist`) | Ausbau 29.11., 16:3x: „Heists ruhen“ | ort | heist.js | – | **Lücke:** ruht (Entscheidung 29.11.) | R2 |

## Aktivitäten

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Klingelndes Telefon abnehmen (`telefon_abnehmen`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | telefon | telefon.js, `Tf.abnehmen(zelle)` | keins | Angebot eines Auftrags | M1a |
| Auftrag annehmen (`auftrag_annehmen`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | telefon | telefon.js, `Tf.annehmen()` | auftrag_angenommen | Auftrag läuft (abholen, bringen) | M1a |
| Auftrag aufgeben (`auftrag_aufgeben`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | ueberall | telefon.js, `Tf.aufgeben()` | auftrag_ende | Auftrag endet ohne Lohn | M1a |
| Rennen starten (`rennen_starten`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | treff | rennen.js, `RN.starte()` | rennen_start | Countdown, Gegner, Tore | M1a |
| In eine Szene am Straßenrand eingreifen (`szenen`) – automatisch | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | person | szenen.js, `im Schritt: hört nahkampf_treffer, schuss_treffer` | keins | keine eigene Taste: Schlagen oder Schießen auf einen Beteiligten beendet die Szene (gestört), beide reagieren wie alle Leute (Prüfung A8) | M1b |
| Tonne oder Container durchwühlen (`wuehlen`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | fund | fund.js, `Fd.wuehle(ding)` | fund_wuehlen | Fundsachen in der Tasche | M1a |
| Fundsachen beim Trödler verkaufen (`fund_verkaufen`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | laden | fund.js, `Fd.verkaufe(laden)` | keins | Bargeld mehr, Tasche leer | M1a |
| Am Flohmarktstand kaufen (`floh_kaufen`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | stand | flohmarkt.js, `Fm.kaufe(stand, i)` | flohmarkt_handel | Ding in der Tasche | M1a |
| Am Flohmarktstand feilschen (`floh_feilschen`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | stand | flohmarkt.js, `Fm.biete(stand, i, pf)` | keins | Händler nimmt an oder nicht | M1a |
| Eigenen Flohmarktstand aufbauen (`floh_stand_auf`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | flohplatz | flohmarkt.js, `Fm.stand_auf(faktor)` | keins | Kunden kaufen aus der Tasche | M1a |
| Eigenen Stand abbauen (`floh_stand_zu`) | Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“ | ueberall | flohmarkt.js, `Fm.stand_zu()` | keins | Stand weg | M1a |

## Autos

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| In den eigenen Wagen ein- und aussteigen (`wagen_ein_aus`) | Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“ | auto | Motor | – | **Lücke:** Ein- und Aussteigen macht heute der Motor (Taste F); die Schicht übernimmt es beim Einbau als Haken, Motor gesperrt | M1c |
| Auto klauen (aufbrechen oder Fahrer rauszerren) (`auto_klauen`) | Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“ | ueberall | autoklau.js, `AK.versuche()` | auto_aufbruch | Figur sitzt im Wagen; Alarm, Besitzer, Zeugen | M1a |
| Wagen reparieren lassen (`reparieren`) | Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“ | werkstatt | schaden.js, `SC.repariere()` | keins; später: auto_repariert | Wagen heil, Bargeld weniger | M1a |
| Auto beim Händler kaufen (`auto_kaufen`) | Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“ | haendler | autohaendler.js, `AH.kaufe(modell)` | auto_gekauft | Wagen steht auf dem Hof | M1a |
| Eigenen Wagen holen (`auto_holen`) | Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“ | haendler | autohaendler.js, `AH.hole(id)` | auto_geholt | Wagen steht bereit | M1a |
| Wagen tunen (`tunen`) | Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“ | tuner | autohaendler.js, `AH.tune(art)` | auto_getunt | Wagen schneller | M1a |

## Technik

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Speichern (eigene Wohnung) (`speichern`) | Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“ | wohnung | spielstand.js, `Sp.speichere()` | keins | Spielstand (Uhr + 6 Spielstunden) | M1a |
| Spielstand laden (`laden_stand`) | Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“ | ueberall | spielstand.js, `Sp.lade(stand)` | – | **Lücke:** gehört ins Hauptmenü (U1); Kern fertig | U1 |
| Zigaretten kaufen (`kippen_kaufen`) | Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“ | laden | sucht.js, `Su.kaufe(laden)` | keins | Schachtel, Bargeld weniger | M1a |
| Rauchen (`rauchen`) | Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“ | ueberall | sucht.js, `Su.rauche()` | rauchen | Entzug weg, eine Kippe weniger | M1a |
| Ware nehmen (`ware_nehmen`) | Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“ | ueberall | rausch.js, `Ra.nimm(sorte)` | ware_nehmen | Rausch, später Absturz | M1a |

## Körper

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Essen am Imbiss (heilt) (`essen`) | Entsch. 14.11., 02:21 „Essen wirkt“ (geplant-nicht-im-plan.md 2); Ausbau 27.11. „Leben, Tod, Krankenhaus“ | imbiss | leben.js, `L.iss()` | spieler_geheilt | Leben mehr, satt für 2 Spielstunden, Bargeld weniger (Wirkung auf Figurwerte: M12) | M1b |

## Technik

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Im Krankenhaus behandeln lassen (`krankenhaus`) | Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“ | krankenhaus | leben.js, `L.behandeln()` | spieler_geheilt | volles Leben, 120 DM weniger | M1b |

## Kampf

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Zuschlagen (`schlagen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | ueberall | nahkampf.js, `K.schlag()` | keins; später: nahkampf_treffer | Schlag mit der Hand-Waffe auf den nächsten Läufer im Blick (Treffer, Umhauen, Geldbörse fällt); daneben ein Schlag in die Luft | M1b |
| Schießen (`schiessen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | ueberall | schuss.js, `Sw.schiesse()` | schuss | Schuss in Blickrichtung, Magazin eins weniger; Treffer, Panik, Polizei | M1b |
| Nachladen (`nachladen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | ueberall | schuss.js, `Sw.lade()` | keins | Magazin wird aus dem Vorrat gefüllt (Nachladezeit der Waffe) | M1b |
| Werfen (`werfen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | ueberall | wurf.js, `Wf.werfe()` | wurf; später: feuer, explosion | Flasche, Molli oder Granate fliegt zum Ziel im Blick; ein Stück weniger | M1b |
| Waffe in die Hand nehmen (Faust, Schlag-, Schuss- oder Wurfwaffe) (`waffe_waehlen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | ueberall | wurf.js, `Wf.waehle(waffe)` | keins | die Waffe ist in der Hand (eine Hand: die übrigen weg) | M1b |
| Waffe kaufen (`waffe_kaufen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | waffenhaendler | schuss.js, `Sw.kaufe(waffe)` | waffe_gekauft | Waffe im Inventar (Schusswaffe mit einer Packung), Bargeld weniger | M1b |
| Munition kaufen (`munition_kaufen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | waffenhaendler | schuss.js, `Sw.kaufe_munition(waffe)` | waffe_gekauft | eine Packung mehr im Vorrat, Bargeld weniger | M1b |
| Wurfwaffe kaufen (Flasche, Molli, Granate) (`wurf_kaufen`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | wurfladen | wurf.js, `Wf.kaufe(waffe)` | waffe_gekauft | ein Stück mehr im Inventar, Bargeld weniger | M1b |
| Geldbörse aufheben (`boerse_aufheben`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | boerse | nahkampf.js, `K.hebe_auf()` | geldboerse_genommen | Bargeld (schwarz) mehr, Börse weg | M1b |
| Verband kaufen (`verband`) | Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“ | apotheke | leben.js, `L.kaufe_verband()` | spieler_geheilt | Leben +25, 12 DM weniger | M1b |
| Ausrüstung kaufen (Werkzeug, Sturmhaube, Tasche) (`ausruestung`) | Ausbau 29.11., 16:3x (C8): „Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube … kaufen nur in passenden Läden zu deren Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung“ | ausruester | inventar.js, `I.kaufe(ding)` | ausruestung_gekauft | Ding im Inventar (Platz, Gewicht), Bargeld weniger | M1b |
| Sturmhaube aufsetzen (`sturmhaube_auf`) | Ausbau 29.11., 16:3x (C8): „Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube … kaufen nur in passenden Läden zu deren Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung“ | ueberall | inventar.js, `I.setze_auf()` | keins | vermummt: Beschreibung hilft der Polizei weniger, Leute finden es verdächtig | M1b |
| Sturmhaube absetzen (`sturmhaube_ab`) | Ausbau 29.11., 16:3x (C8): „Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube … kaufen nur in passenden Läden zu deren Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung“ | ueberall | inventar.js, `I.setze_ab()` | keins | nicht mehr vermummt | M1b |
| Im Versteck ablegen (`ablegen`) | Ausbau 29.11., 16:3x (C8): „Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube … kaufen nur in passenden Läden zu deren Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung“ | unterschlupf | inventar.js, `I.lege_ab(ding)` | keins | Ding liegt im Versteck (bleibt bei Festnahme) | M1b |
| Aus dem Versteck holen (`holen`) | Ausbau 29.11., 16:3x (C8): „Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube … kaufen nur in passenden Läden zu deren Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung“ | unterschlupf | inventar.js, `I.hole(ding)` | keins | Ding wieder im Inventar | M1b |

## Basis

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Schlafen (8 Stunden) (`kh_schlafen`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_bett | basis.js, `Ba.schlafen()` | basis_geschlafen | Uhr 8 Spielstunden weiter | K1 |
| Speichern (Kesselhaus) (`kh_speichern`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_bett | basis.js, `Ba.speichern()` | keins | Spielstand (Uhr + 6 Spielstunden) | K1 |
| Kleidung wechseln (`kh_anziehen`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_schrank | basis.js, `Ba.anziehen(kleidung)` | keins | andere Kleidung aus dem Schrank; Beschreibung passt nicht mehr | K1 |
| Waffe ins Lager (`kh_waffe_ablegen`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_lager | basis.js, `Ba.lege_waffe(waffe)` | keins | Waffe im Lager, nicht mehr bei der Figur | K1 |
| Waffe aus dem Lager (`kh_waffe_holen`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_lager | basis.js, `Ba.hole_waffe(waffe)` | keins | Waffe wieder bei der Figur | K1 |
| Ware ins Lager (`kh_ware_ablegen`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_lager | basis.js, `Ba.lege_ware(sorte, n)` | keins | Ware im Lager statt in der Tasche | K1 |
| Ware aus dem Lager (`kh_ware_holen`) | K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“ | kh_lager | basis.js, `Ba.hole_ware(sorte, n)` | keins | Ware wieder in der Tasche | K1 |
| Samen in einen Topf säen (`gh_saeen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | kh_lager | growhaus.js, `Gh.saee(sorte)` | keins | Pflanze im Topf, wächst, solange sie feucht ist | K2 |
| Pflanzen gießen (eine Flasche je Topf) (`gh_giessen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | kh_lager | growhaus.js, `Gh.giesse()` | keins | Töpfe 12 Spielstunden feucht | K2 |
| Ernten (`gh_ernten`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | kh_lager | growhaus.js, `Gh.ernte()` | growhaus_ernte | Ware in der Tasche | K2 |
| Plattenspieler an/aus (`gh_musik`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | kh_lager | growhaus.js, `Gh.musik()` | keins | mit Tonträger wachsen die Pflanzen schneller | K2 |
| Schoki pressen (`gh_pressen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | kh_lager | growhaus.js, `Gh.presse_schoki()` | **keins – Tat ohne Ereignis, Lücke für M2** | aus Ware 2 wird Ware 3 | K2 |
| Topf mit Erde kaufen (ins Kesselhaus) (`gh_topf_kaufen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | laden | growhaus.js, `Gh.kaufe_topf(laden)` | keins | ein Topf mehr am Lagerplatz | K2 |
| Presse kaufen (ins Kesselhaus) (`gh_presse_kaufen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | laden | growhaus.js, `Gh.kaufe_presse(laden)` | keins | Schoki pressen möglich | K2 |
| Wasser kaufen (Flaschen) (`gh_wasser_kaufen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | laden | growhaus.js, `Gh.kaufe_wasser(laden, n)` | keins | Flaschen zum Gießen dabei | K2 |
| Plattenspieler kaufen (ins Kesselhaus) (`gh_platte_kaufen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | laden | growhaus.js, `Gh.kaufe_plattenspieler(laden)` | keins | Musik im Growhaus | K2 |
| Samen beim Hehler kaufen (`gh_samen_kaufen`) | K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen | hehler | growhaus.js, `Gh.kaufe_samen(hehler, sorte, n)` | **keins – Tat ohne Ereignis, Lücke für M2** | Samen dabei, Bargeld weniger | K2 |

## Unterwelt

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| In eine Wohnung einbrechen (`einbruch`) | geplant-nicht-im-plan.md (Abgleich 09.12.) | ort | – | – | **Lücke:** kein Kern (einbruch.js geplant) | H4 |

## Wirtschaft

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Sonderläden (Hehler, Lackierer, Schrottpresse, Mixtape, Praxis, Bastler, Baumarkt, Tuner) (`sonderlaeden`) | geplant-nicht-im-plan.md (Abgleich 09.12.) | ort | – | – | **Lücke:** Orte als Daten an Läden fehlen | M4 |

## Basis

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Am Kesselhaus bauen (`bauen`) | geplant-nicht-im-plan.md (Abgleich 09.12.) | ort | – | – | **Lücke:** kein Kern (bauen.js geplant) | K3 |
| Einrichten (`einrichten`) | geplant-nicht-im-plan.md (Abgleich 09.12.) | ort | – | – | **Lücke:** kein Kern | K4 |

## Freizeit

| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |
|---|---|---|---|---|---|---|
| Glücksspiel (`gluecksspiel`) | geplant-nicht-im-plan.md (Abgleich 09.12.) | ort | – | – | **Lücke:** kein Kern | M13 |
| Billard, Basketball, Tanzen (`freizeit`) | geplant-nicht-im-plan.md (Abgleich 09.12.) | ort | – | – | **Lücke:** kein Kern | M14 |

Zusammen: 133 Zeilen, davon 113 in M1a/M1b gebaut, 14 Lücken bzw. andere Pakete, 6 automatisch (keine Handlung des Spielers).
