# THE BLOCK – Studie: Wie GTA 3, Vice City und San Andreas gebaut sind (Fassung 2, 11.11.2026)

Quellen (von Fans nachgebauter Quelltext, C++):
- GTA 3 und Vice City: https://github.com/hottabxp/re3 (Hauptzweig = GTA 3, Zweig `miami` = Vice City)
- San Andreas: https://github.com/gta-reversed/gta-reversed

Lokale Lesekopien: `/home/claude/quellen/re3` und `/home/claude/quellen/sa` (nicht im Projekt-ZIP).
Gehört zu: `the-block-gta2-studie.md`, `the-block-verkehr.md`, `the-block-npc-system.md`, `the-block-strassenbau.md`, `the-block-verbindungen.md`, `the-block-entscheidungen.md`.

## 0. Regeln für den Umgang
- **Nur lesen, nur Prinzipien und Größenordnungen übernehmen. Kein Code wird kopiert oder übersetzt.**
- Die Autoren von re3 erlauben den Code nur zum Lernen, Dokumentieren und für Mods; er läuft nur mit den Original-Spieldateien. Take-Two hat 2021 geklagt, die Klage wurde im April 2023 fallen gelassen.
- GTA rechnet in Metern. Bei uns ist 1 Feld = 3 m. Umgerechnete Werte stehen in Klammern.
- **Grafik und Stil bleiben unsere eigenen** (Entscheidung 11.11.: gezeichnet, leicht „abgefuckt", mit Karos). Aus den Vorbildern kommt nur, wie die Systeme funktionieren.

## 1. Umfang und Tiefe (ehrlich)
- **GTA 3:** rund 200.000 Zeilen in 19 Modulen. Jedes Modul ist durchgesehen. Im Wortlaut gelesen: Wegenetz, Verkehr, Fahraufträge, Ampeln, Erzeugen und Entfernen von Autos und Leuten, Zonen, Ereignisliste, Fahndung, Reaktionen der Passanten, Polizei zu Fuß, Straßensperren, Spielschleife, Tod und Festnahme. Über Aufbau, Zahlen und Kommentare gelesen: großes Verhaltensmodul, Nahkampf, Fahrphysik, Schaden, Garagen, Pickups, Missions-Skripte, Waffen, Darstellung, Wetter, Kamera, Ton, Speichern.
- **Vice City:** nur die Unterschiede zu GTA 3.
- **San Andreas:** rund 240.000 Zeilen in 947 Dateien. Durchgesehen sind die Systeme, die GTA 3 nicht hat: Aufgaben, Ereignisse, Entscheidungstabellen, Beziehungen, Gruppen, Tageszeit-Bevölkerung, Bandenkriege, Werte und Fähigkeiten, Nahkampf, Innenräume, Läden. **Ein Teil der Funktionen ist dort noch nicht nachgebaut** (zum Beispiel die genauen Formeln für Fett, Muskeln, Respekt).
- **Nicht in diesen Quellen:** Casino, Einbrüche, Fitnessstudio, Verabredungen und alle Missionen. Die stecken in den Missions-Skripten der Originalspiele, nicht im Motor. Das ist selbst eine Erkenntnis (Abschnitt 9).

---

# Teil A: GTA 3

## 2. Wenig gleichzeitig, sehr gut verwaltet
- Höchstens **140 Figuren und 110 Fahrzeuge** gleichzeitig (PS2: 90 und 70); Vice City hat dieselben Grenzen. Normaler Verkehr: etwa 30 Autos.
- Die Stadt wirkt voll, weil alles knapp außerhalb des Blicks entsteht und verschwindet und weil Tabellen je Stadtteil bestimmen, wer auftaucht.
- Folge für uns: 400 benannte Personen sind Daten und werden erst in der Nähe zu Figuren.

## 3. Ablauf eines Spielschritts
Feste Reihenfolge, jeder Teil hat seinen Platz:
Eingaben → Nachladen → Zonen → Uhr und Wetter → **Missions-Skripte** → Züge, Hubschrauber → Ereignisliste → Feuer → **Bevölkerung** → Waffen → geparkte Autos → **Welt (alle bewegten Dinge: erst Steuerung, dann Kollision in mehreren Durchgängen)** → Unfälle → Pickups → Garagen → Müll → Kamera → Sichtzonen → Tod und Festnahme → Schatten, Lichter → Telefone → **Verkehr erzeugen, Straßensperren, ferne Autos entfernen**.
- Nur Dinge in der Liste „bewegt sich" werden gerechnet; was still steht, fällt heraus.
- Kollision: bis zu sechs Durchgänge je Schritt; wer danach noch feststeckt, wird als „steckt fest" markiert und gebremst.

## 4. Wegenetz
- Graph aus Knoten und Verbindungen, getrennt für Autos und Fußgänger. GTA 3: bis 4.930 Knoten, Vice City 9.650.
- Entsteht **aus den Straßenstücken**: Jedes Stück bringt bis zu 12 Knoten mit (äußere an den Kanten, innere in der Mitte); äußere Knoten benachbarter Stücke rasten ein.
- Verbindung: Spuren je Richtung (0 = Einbahn), Ampel-Art, „kreuzt Fahrbahn".
- Knoten: **Höhe**, Sackgasse, abgeschaltet, Übergang zwischen Stadtteilen, Gruppe.
- Prüfung beim Laden: unzulässige Stücke melden, getrennte Netze zählen, Sackgassen markieren, vereinzelte Fußgänger-Knoten entfernen.
- **Straßendichte** = Summe (Spuren × Länge) im Umkreis von 80 m ÷ 2.500.
- Straßen lassen sich für Missionen gebietsweise abschalten.

## 5. Verkehr
### 5.1 Zwei Stufen
- **Schiene:** Position aus einer Kurve zwischen zwei Verbindungen, abhängig von der Zeit. Keine Physik.
- **Echte Physik**, wenn: angefahren; Wenden nötig; 15 Sekunden Gegenüberstehen (einer darf ausweichen); Polizei im Einsatz; Fahrer wird angegriffen oder flieht; zufällig nach 30 Sekunden (jedes achte Auto).

### 5.2 Entstehen und Verschwinden
- Kamera von oben: rundum in 40 m (13 Felder). Zu Fuß: abwechselnd weit vorn (120 m, 40 Felder) und nah seitlich außerhalb des Blicks (40 m). Schnell im Auto (über 72 km/h): fast nur weit vorn in schmalem Winkel. Langsam im Auto: öfter seitlich.
- Prüfungen vor dem Erzeugen: nichts im Umkreis von 10 m; Stelle ist über das Netz mit dem Spieler verbunden; Richtung erlaubt; Weiterfahrt vorhanden; Boden höchstens 7 m von der erwarteten Höhe.
- Verschwinden: sichtbar ab 130 m (43 Felder) mit Ausblenden; unsichtbar ab 50 m (17 Felder); stehend und unsichtbar ab 25 m nach 5 Sekunden, **nie an der roten Ampel**. Wracks nach 60 Sekunden, wenn keiner hinsieht.
- Spielstart: 50 Versuche auf einen Schlag.
- **Geparkte Autos** sind eigene „Erzeuger" an festen Orten mit Modell, Farbe, Alarm- und Abschließ-Wahrscheinlichkeit.

### 5.3 Wer fährt wo
- Tabelle je Stadtteil, **Tag und Nacht getrennt**: Dichte, Anteile der Autoklassen (arm, reich, Chef, Arbeiter, besonders, groß), Polizei, je Bande, Rest Taxi.
- Reisetempo: normal 27–42 km/h, Chefwagen 36–54, arme Kisten 21–30, große Wagen drei Viertel davon, Streife 36–48.

### 5.4 Bremsen
- Prüffeld 11 m um das Auto. Für jedes Auto davor: Würden sich die bewegten Rechtecke treffen? Daraus ein Faktor 0–1 für das Tempo.
- Bremsen zehnmal schneller als Beschleunigen.
- **Mehr als 5 m höher oder tiefer wird ignoriert** → Brücken über Straßen ohne Sonderregel.
- Fußgänger: Sicherheitsabstand 3 m.

### 5.5 Abbiegen, Spuren, Ampeln
- Linke Spur darf links, rechte rechts, mittlere nur geradeaus; bei ein oder zwei Spuren immer auch geradeaus. Nach 15 Fehlversuchen werden die Regeln gelockert, zuletzt wird gewendet.
- Spurwechsel mit 25 %, nur auf Abschnitten über 14 m. Spurbreite 5 m.
- **Eine Ampel-Uhr für die ganze Stadt** (16,4 s): Richtung A 5 s grün + 1 s gelb, Richtung B ebenso, dann 4,4 s Fußgänger. Die Richtung ergibt sich aus der Ausrichtung der Ampel.

### 5.6 Fahraufträge
- Jedes Auto: **Auftrag** (herumfahren, zu einem Ort, rammen, blockieren, anhalten, Notfall …) + **Fahrstil** (hält, bremst, weicht aus, pflügt durch, ignoriert Ampeln) + **Zwischenhandlung** (warten, zurücksetzen, Handbremswende, ausscheren).

## 6. Fahrphysik
- Auto = ein starrer Körper mit vier **Federbeinen**: Je Rad ein Strahl nach unten; je weiter die Feder zusammengedrückt ist, desto stärker drückt sie den Wagen hoch; dazu Dämpfung. Das ergibt Wippen, Neigen und Springen von selbst.
- Vorder- und Hinterräder getrennt: Haftung, Antrieb vorn/hinten, Bremsverteilung, Handbremse lässt hinten rutschen.
- Schaden getrennt nach **Türen, Blechen, Lichtern, Rädern, Motor**; Teile fliegen ab; Reifen platzen.
- Unter 250 von 1.000 Lebenspunkten brennt der Wagen und explodiert nach 5 Sekunden.
- **Fahrwerte als Tabelle** je Fahrzeug: Masse, Haftung, Bremskraft und Verteilung, Lenkeinschlag, Federung, Antrieb, Schadensfaktor, Wert.
- Untergründe als Tabelle: Haftung je Paar aus Reifen und Belag.

## 7. Passanten
### 7.1 Entstehen und Verschwinden
- Entstehen 40–50 m (13–17 Felder) entfernt entlang der Fußwege, unsichtbar schon ab der Hälfte; neue Figuren werden eingeblendet.
- Verschwinden ab 51 m, unsichtbar ab 25 m. Tote nach 60 Sekunden; es bleibt ein Kreideumriss.
- Erlaubte Anzahl = (Leutedichte + Verkehrsdichte des Stadtteils) × Straßendichte.
- Je Stadtteil, Tag und Nacht: Dichte, Anteil Polizei, Anteil je Bande, **Gruppe ziviler Typen**.
- Banden in **Gruppen von 1 bis 4 mit Anführer**.

### 7.2 Wie eine Figur „denkt"
1. **Zustand** (rund 60): was der Körper tut.
2. **Ziel** (rund 35): was sie erreichen will. Es gibt ein gemerktes vorheriges Ziel, zu dem sie zurückkehrt.
3. **Ereignisse**: gemeinsame Liste für die Welt, höchstens 64 Einträge mit Art, Ort, Täter, Ablaufzeit.
4. **Typ und Charakter**: Tabelle je Typ, wen er als Bedrohung sieht und wem er ausweicht; dazu **Angst, Jähzorn, Gesetzestreue** je Figur.
- Jede Figur führt eine kurze, nach Entfernung sortierte Liste der **nächsten Figuren** und prüft nur diese.
- Gefahren-Prüfung in fester Reihenfolge: Explosion → Schüsse → Tote im Umkreis von 20 m → bedrohliche Typen in Sicht (bis 60 m).
- **Waffe in Sicht:** ängstlich und gesetzestreu → fliehen oder die Tat melden; jähzornig → angreifen; sonst weggehen.
- **Angegriffen:** Angst gegen Jähzorn des Angreifers entscheidet über Zurückschlagen oder Flucht; wer selbst nur Fäuste hat und einer Schusswaffe gegenübersteht, flieht. Banden rufen ihre Leute.
- **Von sich aus:** hübschen Leuten und teuren Autos nachschauen; plaudern (nur mit passendem Typ, nah genug, nicht auf der Fahrbahn, 10–14 Sekunden); Kriminelle klauen das teuerste stehende Auto im Umkreis oder rauben jemanden aus (alle 5 Sekunden eine Chance).
- Schlendern: am Knoten die Verbindung wählen, die zur bisherigen Richtung passt, nur bei freier Sicht; an markierten Übergängen auf die Fußgängerphase warten.
- Ausweichen: Schritt zur Seite oder Hechtsprung vor Autos.
- Rund 40 Sprech-Anlässe (verärgert als Fahrer, Auto geklaut, Flucht, beraubt, Taxi rufen, Plaudern …).

### 7.3 Nahkampf (GTA 3)
- Tabelle der Schläge: Zeitfenster für den Treffer, Fenster für die Folge-Kombination, Reichweite, Trefferhöhe, Schaden.
- Getroffene reagieren je nach Richtung und Höhe; am Boden Liegende können getreten werden.

## 8. Polizei und Fahndung
- **Punkte je Tat:** Waffe zeigen 5, schlagen 5, rücksichtslos fahren 5, rote Ampel 10, Auto klauen 15, jemanden überfahren 18, auf jemanden schießen 30, Polizisten schlagen 45, auf Polizisten schießen 80.
- **Stufen:** ab 40 / 200 / 400 / 800 / 1.600 / 3.200 Punkten.
- Je Stufe: höchstens Polizisten in der Verfolgung (1, 3, 4, 6, 8, 10), höchstens Polizeiwagen (1, 2, 2, 2, 3, 3), Straßensperren ab Stufe 3, Hubschrauber ab 3, Sondereinheit 4, Bundespolizei 5, Armee 6.
- **Eine Tat zählt erst, wenn sie gemeldet ist** (Warteschlange); bei Polizei im Umkreis von 14 m sofort.
- Punkte sinken um 1 je Sekunde, nur bis Stufe 1 und nur ohne Polizei im Umkreis von 18 m.
- Gebiete mit schwächerer Fahndung und Gebiete ohne Polizei.
- **Polizisten zu Fuß:** Nur so viele wie die Stufe erlaubt sind „in der Verfolgung"; der am weitesten entfernte wird abgelöst. Stufe 1: Schlagstock und Festnahme, ab Stufe 2 Pistole. Polizisten bemerken Alarmanlagen im Umkreis von 20 m und geklaute Polizeiwagen.
- **Polizeiwagen:** Stufe 1 nur blockieren; mit jeder Stufe öfter rammen. Tempo steigt bis über die Höchstgeschwindigkeit des Wagens.
- **Straßensperren:** an vorgemerkten breiten Straßenstücken im Umkreis; Wagen quer, Besatzung erscheint erst, wenn der Spieler näher als 51 m ist.
- **Tod:** Krankenhaus, 1.000 Geld weg, Waffen weg. **Festnahme:** Wache, Waffen weg, Strafe nach Stufe. Wiedereinstieg am nächstgelegenen Punkt.
- Polizeifunk meldet Tat, Gegend und Wagenfarbe.

## 9. Missionen, Garagen, Pickups
- **Missionen sind Skripte auf dem Motor.** Der Motor bietet rund 1.150 kleine Befehle (Figur erzeugen, Ziel setzen, „ist Spieler in Gebiet?", Zeit, Text, Kamera …); alle Missionen und Nebenbeschäftigungen sind daraus zusammengesetzt. Ein Hauptskript läuft immer, dazu jeweils eine Mission. In San Andreas hängen kleine Skripte zusätzlich an Gegenständen und Figuren und starten, wenn man in ihre Nähe kommt.
- **Garagen** als Arten: Lackierer (Fahndung weg), Bombenladen, Schrottpresse, Sammel-Garagen (bestimmte Autos abliefern), Unterschlupf-Garage (behält Autos), Missions-Garagen. Je Art feste Öffnungs- und Schließabstände.
- **Pickups** als Arten: im Laden, auf der Straße (kommt wieder), einmalig, einmalig mit Ablauf, Geld, Sammelstück. Wiederkehr nach Art: 30 Sekunden bis 12 Minuten.
- Statistik über alles (Strecken, Tote, Missionen, Rekorde) und daraus ein „krimineller Rang".

## 10. Welt, Darstellung, Ton
- **Sektoren von 40 × 40 m** (13 Felder) mit Listen je Art.
- **Höhe ist überall echt**: Boden per senkrechtem Strahl in die Kollisionsform; Knoten tragen Höhe; keine festen Ebenen.
- **Nachladen** je Modell mit Vorrang; das am längsten Ungenutzte fliegt raus. Autos und Leute-Typen werden passend zum Stadtteil geladen; erzeugt wird nur, was geladen ist.
- **Zwei Detailstufen** für Gebäude; Überblenden beim Wechsel. Vice City fügt Verdeckung hinzu (was hinter großen Gebäuden liegt, wird nicht gezeichnet).
- **Sichtzonen** und Gebiete mit Eigenschaften (Kamera näher, Treppe, kein Regen, keine Polizei).
- Gegenstände am Straßenrand sind in der Ferne Attrappen und werden innerhalb von 80 m „echt".
- **Tageszeit-Tabelle:** je Wetter und Stunde Lichtfarbe, Himmelsfarben, Schattenstärke, Nebel, Sichtweite. Vier Wetterarten.
- Kleinkram, der die Welt lebendig macht: Müll, der im Wind weht (nur im Umkreis von 18 m), Bremsspuren, Glasscherben, Blutspuren an Reifen, Kreideumrisse, bewegliche Schilder, Laternenschein, Schatten unter allem.
- Rund 45 Kamera-Arten, darunter die klassische Draufsicht.

---

# Teil B: Was Vice City dazubringt
- **Anziehungspunkte:** Geldautomat, Sitzbank, Bushaltestelle, Imbissstand, Unterstand bei Regen, Eiswagen. Figuren gehen hin, **stellen sich in eine Schlange**, benutzen den Punkt und gehen weiter. Dazu neue Ziele: zur Haltestelle gehen und warten, sich sonnen, jemanden anpöbeln.
- **Banden als Daten:** je Bande Fahrzeug, zwei Figuren-Modelle, zwei Waffen.
- **Vorbereitete Polizei-Szenen** an festen Stellen: zwei Streifenwagen in der Gasse, Wagen blockiert oder rammt von der Seite, Polizisten zu Fuß. Ausgelöst, wenn der Spieler mit Fahndung dort vorbeikommt.
- **Nagelbänder**, Motorräder, mehr Tatarten (Hubschrauber beschießen 400 Punkte, hässliche Waffe gegen Passanten 35).
- Mehr Leute-Gruppen (67 statt 31), doppelt so großes Wegenetz.
- Immobilien und Geschäfte sind auch hier Skript, nicht Motor.

---

# Teil C: San Andreas

## 11. Aufgaben statt Zustände
- Jede Figur hat **fünf Plätze für Hauptaufgaben nach Rang**: körperliche Reaktion (stürzen, getroffen) → kurze Reaktion auf ein Ereignis → längere Reaktion → eigentliche Aufgabe → Grundverhalten (zum Beispiel schlendern). Der höchste belegte Platz gewinnt; ist er fertig, läuft darunter weiter. **So kehrt eine Figur nach einer Störung von selbst zu ihrem Alltag zurück.**
- Dazu **sechs Nebenplätze**, die gleichzeitig laufen: angreifen, ducken, sprechen, Gesichtsausdruck, Teil-Bewegung, Blick und Arm.
- Aufgaben sind **einfach** (ein Handgriff) oder **zusammengesetzt** (erzeugen Unteraufgaben). Rund 560 Bausteine, darunter: an der Ampel warten und schauen, um Autos, Feuer und Hindernisse herumgehen, jemanden grüßen, schubsen, mit jemandem dealen, zu zweit gehen, an ein Auto lehnen, auf den Bus warten, bei Regen unterstellen, Telefon benutzen, klettern, Deckung suchen, Verletzten behandeln, im Auto schreien und aussteigen, Straßenwut.

## 12. Ereignisse und Entscheidungstabellen
- Rund 80 Ereignisarten, darunter: Schuss gehört, Schuss pfiff vorbei, Waffe auf mich gerichtet, Toter gesehen, **panische Person gesehen**, Polizist gesehen, lautes/leises Geräusch, fast überfahren, aus dem Auto gezerrt, jemand steigt in mein Auto, Feuer nah, wenig Leben, hübsche Person, hübsches Auto, Wut auf den Spieler (wenig/viel), Bekannter in Sicht (mag/respektiert/mag nicht/hasst).
- Ereignisse haben Rang; je Figur wird das wichtigste behandelt.
- **Entscheidungstabellen (als Daten):** Je Ereignis bis zu sechs mögliche Reaktionen mit **Wahrscheinlichkeiten, getrennt danach, wer es ausgelöst hat: neutral, Spieler, Freund, Feind.** Verschiedene Tabellen für verschiedene Charaktere (hart, feige, Polizist, Bande …). Verhalten ändert man, indem man Tabellen ändert.
- **Beziehungen:** Jede Figur hat fünf Listen von Typen: respektiert, mag, egal, mag nicht, hasst.
- Ereignisse werden an **Freunde und Gruppe weitergesagt** (eigene Warteschlangen dafür).

## 13. Gruppen
- Gruppe = Anführer + bis zu 7 Mitglieder, mit **eigener Gruppen-Intelligenz**: Die Gruppe bekommt ein Ereignis und verteilt Aufgaben an ihre Mitglieder (du greifst an, du gibst Deckung, du folgst).
- Wie viele dem Spieler folgen, hängt am Respekt: ab 10 Respekt 2, dann 3, 4, 5, 6, höchstens 7 (ab 800).
- Trennt sich ein Mitglied weiter als 60 m, fällt es heraus.

## 14. Bevölkerung nach Tageszeit
- Tabelle: **Art der Gegend × Werktag/Wochenende × 12 Zeitfenster (je 2 Stunden)**.
- Je Eintrag: höchstens Leute, höchstens Autos, Anteile Dealer / Banden / Polizei / Übrige, und die Anteile von **18 Leute-Gruppen**: Arbeiter, Geschäftsleute, Nachtschwärmer, Bauern, Strandleute, Parkleute, lässig-reich, lässig-normal, lässig-arm, Prostituierte, Kriminelle, Golfer, Bedienstete, Unterhalter …
- Wochenende beginnt Samstag 20 Uhr, endet Montag 20 Uhr.
- „Zwielichtigkeit" einer Gegend = Dealer-Stärke und Banden-Dichte; sie beeinflusst, was dort passiert.

## 15. Bandenkriege
- Jede Zone hat **Stärke je Bande**. Wer am stärksten ist, dem gehört sie.
- **Angriff:** Wer in einer fremden Zone mehrere Bandenmitglieder tötet, erhöht die „Provokation"; über einer Schwelle beginnt der Krieg. Provokation klingt mit der Zeit ab.
- **Drei Wellen**, jede stärker; zwischen den Wellen liegen Pickups. Zahl der Gegner etwa 6 bis 10 je nach Schwierigkeit; Treffsicherheit der Gegner sinkt/steigt mit der Schwierigkeit.
- **Schwierigkeit = Anteil der Stadt, den man schon hält.**
- Sieg: Einfluss in der Zone wächst. Wer wegläuft (weiter als 150 m oder 30 Sekunden draußen), verliert.
- **Gegenangriff:** Alle 11 bis 27 Minuten wird eine eigene Zone angegriffen, die an Feindgebiet grenzt. Man wird benachrichtigt und hat Zeit je nach Entfernung (mindestens 4 Minuten). Kommt man nicht: Zone verloren und 30 Respekt weg.
- Während eines Kriegs werden die Straßen von Passanten geräumt.

## 16. Werte und Fähigkeiten
- Rund 220 Werte. Die wichtigen: Fett, Ausdauer, Muskeln, höchstes Leben, Ausstrahlung, Lungenvolumen, Respekt (gesamt, aus Missionen, aus Kleidung, aus Fitness, aus der Freundin), Fahr-, Flug-, Motorrad-, Fahrrad-Können, **je Waffe ein eigenes Können**, Glücksspiel-Können.
- **Regeln als Daten:** Für jede Tätigkeit steht in einer Datei, wie lange man sie tun muss und wie viel der Wert dann steigt (zum Beispiel: so viele Sekunden sprinten → Ausdauer +x). Tätigkeiten haben außerdem eine „Anstrengung", die Fett abbaut.
- Das Spiel meldet Änderungen sofort mit kleinem Balken („Ausdauer +").
- Fett und Muskeln wirken über Faktoren auf Tempo, Schlagkraft und Aussehen.
- Dazu Ausgaben-Statistik je Bereich (Waffen, Mode, Immobilien, Essen, Friseur, Tattoo, Glücksspiel …).

## 17. Nahkampf und Kampfstile
- Vier **waffenlose Stile** und je Nahkampfwaffe ein eigener Satz, alles als Daten: je Schlag Reichweite, Zeitfenster für Treffer, Fenster für die nächste Kombination, Trefferhöhe, Schaden.
- Abläufe: Kombination aus bis zu drei Schlägen plus Abschluss, **Blocken**, Tritt gegen Liegende, Schlag aus dem Lauf, Schlag mit der Pistole, lautloser Messerangriff von hinten.
- Blocken wird durch harte Treffer gebrochen.

## 18. Innenräume, Läden, Kleidung
- **Ein- und Ausgänge** sind Daten: Marker draußen, Ziel drinnen, Öffnungszeiten, Schalter (nur zu Fuß, Autos erlaubt, Gruppe darf mit, Einbruch möglich, Belohnung …). Innenräume liegen in eigenen „Welten"; Leute und Dinge gehören zu genau einer.
- Innenräume werden teils **automatisch möbliert** (Möbelgruppen).
- **Läden als Daten:** eine Datei mit Preisen, Ladenarten und Waren; jede Ware kann Werte ändern (Fett, Respekt, Ausstrahlung, Leben, Ausdauer, Kalorien).
- Kleidung in Schichten mit Regeln, was zusammen geht; Kleidung gibt Respekt und Ausstrahlung.
- Gespräche mit Passanten: kurze Wortwechsel mit zustimmender oder ablehnender Antwort des Spielers.

## 19. Fahndung in San Andreas
- Stufen ab 50 / 180 / 550 / 1.200 / 2.400 / 4.600 Punkten. Polizisten in der Verfolgung: 1, 3, 4, 6, 8, 10; zusätzlich erzeugte Polizisten zu Fuß 1, 2, 4, 5, 6, 7.
- Mehr Tatarten: auf jemanden zielen, zu schnell fahren, Auto beschädigen, Messerangriff, Fahrzeug zerstören.

---

# Teil D: Was wir übernehmen (Prinzipien)

| Nr. | Prinzip | Woher | Wohin bei uns |
|---|---|---|---|
| R1 | Höhe als echte Zahl überall; „höher/tiefer als etwa 5 m wird ignoriert" statt fester Ebenen | 3 | Generator, Prüfer, Verkehr, Kollision |
| R2 | Verkehr in zwei Stufen (Schiene, echte Physik) mit klaren Auslösern | 3 | Verkehr |
| R3 | Entstehen je nach Tempo und Blick; nie sichtbar in der Nähe | 3 | Verkehr, Passanten |
| R4 | Verschwinden: sichtbar weit, unsichtbar nah, nie an der roten Ampel | 3 | Verkehr |
| R5 | Erlaubte Menge = Dichte des Viertels × Straßendichte | 3 | Generator liefert Straßendichte |
| R6 | Tabellen je Viertel: Autoklassen, Leute-Gruppen, Polizei, Banden | 3 | Viertel-Daten |
| R7 | Stau-Löser nach 15 s | 3 | Verkehr |
| R8 | Abbiegen nach Spur; Regeln lockern nach Fehlversuchen | 3 | Verkehr |
| R9 | Eine Ampel-Uhr für die Stadt | 3 | Verkehr, Übergänge |
| R10 | Auftrag + Fahrstil + Zwischenhandlung je Auto | 3 | Taxi, Bus, Polizei, Verfolger |
| R11 | Weltweite Ereignisliste mit Ort, Täter, Ablaufzeit | 3 | Grundbaustein Ereignisse |
| R12 | Tat zählt erst, wenn gemeldet | 3 | Zeugen (bei uns strenger) |
| R13 | Punkte je Tat, Stufen mit festen Obergrenzen für Polizei | 3, SA | Fahndung |
| R14 | Welt in Sektoren mit Listen je Art; nur Bewegtes wird gerechnet | 3 | Grundbaustein Leistung |
| R15 | Fahrwerte, Waffen, Schläge, Untergründe als Tabellen | 3, SA | Daten neben `PREIS` |
| R16 | Stadt beim Start sofort füllen | 3 | Verkehr, Passanten |
| R17 | Feste Reihenfolge im Spielschritt | 3 | Grundbaustein Schleife |
| R18 | Auto als Körper auf vier Federn; Schaden nach Teilen | 3 | Fahrphysik (mit Höhe) |
| R19 | Geparkte Autos als feste Erzeuger mit Eigenschaften | 3 | Generator (Parkplätze) |
| R20 | Garagen und Pickups als Arten mit Regeln | 3 | Läden, Unterschlupf, Funde |
| R21 | Missionen und Beschäftigungen als Skripte aus kleinen Befehlen; kleine Skripte hängen an Orten und Dingen | 3, SA | Aufträge, Minispiele, Growhaus, Glücksspiel |
| R22 | Anziehungspunkte mit Warteschlange (Automat, Bank, Haltestelle, Imbiss, Unterstand) | VC, SA | Generator setzt sie, Passanten nutzen sie |
| R23 | Vorbereitete Polizei-Szenen an festen Stellen | VC | Generator markiert Gassen und Engstellen |
| R24 | Banden als Daten (Wagen, Leute, Waffen) | VC | Crews |
| R25 | Aufgaben in fünf Rängen + sechs Nebenplätze; Rückkehr zum Alltag von selbst | SA | NPC-System (Kern) |
| R26 | Aufgaben als Bausteine, einfach und zusammengesetzt | SA | NPC-System |
| R27 | Entscheidungstabellen: Ereignis → Reaktionen mit Wahrscheinlichkeit je Verhältnis (neutral, Spieler, Freund, Feind) | SA | NPC-System, Charaktere |
| R28 | Beziehungen in fünf Stufen je Typ; bei uns zusätzlich je benannter Person | SA | Bevölkerung, Erinnerung |
| R29 | Ereignisse weitersagen an Freunde und Gruppe; „panische Person gesehen" | SA | Zeugen, Gerüchte |
| R30 | Gruppen mit eigener Intelligenz, die Aufgaben verteilt | SA | Crews, Polizei, Mitläufer |
| R31 | Bevölkerung nach Gegend × Werktag/Wochenende × 2-Stunden-Fenster | SA | Bevölkerungsplan |
| R32 | Revierkampf: Stärke je Zone, Provokation, drei Wellen, Gegenangriff, Schwierigkeit nach Besitz | SA | Crews (später) |
| R33 | Fähigkeiten wachsen durch Tun, Regeln als Daten, sofortige Rückmeldung | SA | Fähigkeiten, Körper |
| R34 | Kampfstile als Datensätze; Kombination, Blocken, Tritt am Boden | SA | Kampf (mit Sleeping Dogs: Konter, Griff, Umgebung) |
| R35 | Ein- und Ausgänge als Daten mit Schaltern; Innenräume als eigene Welten | SA | Gebäude, Immobilien, Einbruch |
| R36 | Läden als Datei: Preise, Arten, Waren mit Wirkung auf Werte | SA | Marken, Läden |
| R37 | Tod und Festnahme: fester Ablauf, nächster Wiedereinstieg, Kosten nach Stufe | 3 | Klinik, Wache |
| R38 | Tageszeit-Tabelle für Licht, Himmel, Nebel je Wetter | 3 | Darstellung (in unserem Stil) |
| R39 | Kleinkram: wehender Müll, Bremsspuren, Scherben, Kreideumriss | 3 | Darstellung (in unserem Stil) |
| R40 | Jede Figur prüft nur ihre nächsten Nachbarn | 3 | Leistung |

## 20. Wo wir weiter gehen wollen
- Benannte Personen mit Wohnung, Arbeit, Tagesablauf und Erinnerung (die Vorbilder: alle namenlos, ohne Gedächtnis).
- Zeugen, die wirklich sehen und melden müssen.
- Fahrräder, kaufbare Immobilien mit Mietern, Growhaus, Lotto.
- Vom Generator gebaute und geprüfte Karte statt Handarbeit.

## 21. Offen
- Vor dem Bau des jeweiligen Systems den passenden Teil noch einmal im Wortlaut lesen (Verhalten, Nahkampf, Fahrphysik).
- Was in den Missions-Skripten steckt (Casino, Einbruch, Fitnessstudio), ist hier nicht enthalten; dafür gelten unsere Recherchen zu San Andreas und eigene Entwürfe.

---

# Teil E: Bauplan – wie so ein Spiel als Ganzes aufgebaut ist (ergänzt 11.11., 20 Uhr)

## 22. Kartendateien: was vorliegt und was nicht
- **Die Karten der Originalspiele liegen nicht vor.** Beide Nachbauten enthalten nur Programmcode und brauchen die gekauften Spieldateien für Karte, Modelle, Texturen und Ton. Im re3-Paket liegen nur Menü-Grafiken, Übersetzungstexte, eine Partikel-Tabelle und zwei Test-Skripte.
- **Das Kartenformat ist aber vollständig aus dem Lader ablesbar** (`FileLoader`). Es besteht aus Textdateien:

| Datei | Inhalt je Zeile |
|---|---|
| Hauptliste | Reihenfolge, in der alles geladen wird: Texturpakete, Kollisionsdateien, Modellpakete, Definitionsdateien, Platzierungsdateien, Kartenzonen |
| Definitionen: Gegenstand | Nummer, Modellname, Texturpaket, Zahl der Detailstufen, **Sichtweite je Stufe**, Schalter (zum Beispiel nass, durchsichtig, nur nachts) |
| Definitionen: Zeit-Gegenstand | wie oben, dazu **Uhrzeit an / aus** (beleuchtete Fenster, Leuchtreklame) |
| Definitionen: Fahrzeug | Nummer, Modell, Texturpaket, Art, **Verweis auf Fahrwerte**, Name, Klasse, Häufigkeit, Stadtteil, Regeln für Anbauteile, Radgröße |
| Definitionen: Figur | Nummer, Modell, Texturpaket, **Typ, Charakterwerte, Bewegungssatz**, welche Autoklassen sie fahren darf |
| Definitionen: Wege | je Straßenstück bis zu 12 Knoten: Art (außen/innen), nächster Knoten, kreuzt Fahrbahn, Lage mit Höhe, Breite, **Spuren links/rechts** |
| Definitionen: Effekte am Modell | Licht (Farbe, Reichweite, Größe, Schatten), Partikel (Rauch, Dampf), **Anziehungspunkt** (Art, Richtung, Wahrscheinlichkeit) |
| Platzierung: Gegenstand | Nummer, Name, **Lage mit Höhe**, Größe, Drehung |
| Platzierung: Zone | Name, Art, Kasten (zwei Ecken mit Höhe), Stadtteil |
| Platzierung: Sichtzone | Mittelpunkt, Kasten, Schalter, **Nachlass bei der Fahndung** |
| Platzierung: Pickup | Art, Lage |
| Kollision | je Modell: Kugel und Kasten außen herum, dazu Kugeln, Kästen, Linien und Dreiecke, jedes mit **Untergrund-Art** |

- **Erkenntnis:** Die Karte ist *Definition* (was es gibt) plus *Platzierung* (wo es steht). Wege, Lichter und Anziehungspunkte hängen **am Modell**, nicht an der Karte: Wer ein Straßenstück oder eine Bank hinstellt, bekommt Wegknoten und Sitzplatz automatisch mit.
- **Unser Generator ist damit auf dem richtigen Weg und bleibt aktuell.** `block.json` entspricht Definition plus Platzierung in einem. Was ihm gegenüber diesem Format noch fehlt: Höhe an jeder Stelle (R1), Anziehungspunkte (R22), geparkte Autos als Erzeuger (R19), Straßendichte (R5), Tabellen je Viertel nach Uhrzeit (R6, R31), Sichtweiten und Detailstufen je Gebäude, Untergrund-Art je Fläche, Zonen mit Fahndungs-Nachlass, Stellen für Polizei-Szenen (R23). Das sind Erweiterungen, kein Neubau.

## 23. Die Bausteine und wie sie zusammenhängen
1. **Modell-Verzeichnis:** Jede Art von Ding (Haus, Auto, Figur, Laterne) hat einen Eintrag mit Aussehen, Kollisionsform, Sichtweite und Art-spezifischen Daten. Alles in der Welt verweist per Nummer darauf.
2. **Dinge in der Welt, in Stufen:** Ort → Ding (hat Modell, ist sichtbar, hat Kollision) → **bewegliches Ding** (Masse, Geschwindigkeit, Kräfte) → Figur / Fahrzeug / Gegenstand. Daneben **Gebäude** (bewegen sich nie; Straßenstücke sind Gebäude, die Wegknoten tragen) und **Attrappen** (Dinge am Straßenrand, die erst in der Nähe „echt" werden). Figuren teilen sich in Spieler, Zivilist, Polizist, Rettungskraft; Fahrzeuge in Auto, Boot, Zug, Hubschrauber, Flugzeug, in Vice City Motorrad.
3. **Feste Vorräte:** Für jede Art gibt es eine feste Höchstzahl an Plätzen (140 Figuren, 110 Fahrzeuge, 450 Gegenstände, 5.500 Gebäude). Nichts wird im laufenden Spiel „irgendwie" angelegt; das hält Tempo und Speicher berechenbar.
4. **Welt in Sektoren:** Jedes Ding steht in den Listen der Sektoren, die es berührt. Alle Suchen (wer ist in der Nähe, womit stoße ich zusammen, was muss gezeichnet werden) laufen darüber.
5. **Verweise:** Wer sich ein anderes Ding merkt (Ziel, Fahrer, Bedrohung), trägt sich bei ihm ein; verschwindet das Ding, werden alle Verweise sauber gelöscht.
6. **Start-Reihenfolge:** Texte, Ton, Uhr → Fahrwerte, Untergründe, Charakterwerte, Tageszeit-Tabelle → Vorräte → Kamera, Wege, Wetter, Zonen → Welt → Partikel, Bewegungen → **Karte laden (Definitionen, dann Platzierungen)** → Zonen fertigstellen → **Wegenetz zusammensetzen** → Wasser → Nachladen starten, erste Autos und Leute laden → Darstellung, Radar, Waffen → Ampeln auf der Karte suchen → Straßensperren, Bevölkerung → Skripte, Banden → Garagen, Pickups, Müll … → Sichtzonen auflösen → Züge, Flugzeuge → erstes Skript starten.
7. **Schritt-Reihenfolge:** siehe Abschnitt 3.
8. **Zeichen-Reihenfolge:** Himmel → Straßen → alles andere Feste → Boote → Wasser → gerade eingeblendete Dinge → Fahrzeuge und Figuren → Regen → Glas → Schatten → Bremsspuren → Müll → Lichthöfe → Partikel → Nebel. Durchsichtiges zuletzt, von hinten nach vorn.
9. **Spielstand** = nacheinander geschriebene Blöcke: Grundwerte, Skripte mit ihren Variablen, Vorräte (Figuren, Fahrzeuge, Gegenstände), Garagen, Wegenetz-Schalter, Kräne, Pickups, Telefone, Wiedereinstiegspunkte, Radar-Markierungen, Zonen, Banden, geparkte Autos, Statistik, Typ-Tabellen. Die laufende Stadt (Verkehr, Passanten) wird **nicht** gespeichert, sie entsteht neu.
10. **Daten statt Code:** Fahrwerte, Waffen, Schläge, Charaktere, Typ-Beziehungen, Untergründe, Tageszeit-Licht, Bevölkerung, Läden, Partikel, Texte liegen in Dateien. Der Code ist der Motor, das Spiel steckt in den Daten und Skripten.

## 24. Lesestand je Modul
| Modul | GTA 3 | San Andreas |
|---|---|---|
| Wegenetz, Verkehr, Ampeln, Fahraufträge | im Wortlaut | Verkehr großteils nicht nachgebaut |
| Erzeugen/Entfernen von Leuten, Zonen | im Wortlaut | Tabellen und Aufbau gelesen |
| Fahndung, Polizei, Straßensperren | im Wortlaut | Stufen und Taten gelesen |
| Reaktionen der Passanten | im Wortlaut (Kernfunktionen) | Aufbau (Aufgaben, Ereignisse, Tabellen) gelesen; einzelne der 560 Aufgaben nicht |
| Karten-Lader, Start, Schritt, Zeichnen, Spielstand | im Wortlaut bzw. vollständige Reihenfolge | nicht eigens gelesen |
| Nahkampf | Aufbau und Tabelle | Aufbau und Tabelle |
| Fahrphysik, Schaden | Ablauf über Kommentare | nicht gelesen |
| Kollision, Darstellung, Partikel, Wetter | Überblick | nicht gelesen |
| Kamera (GTA 3: Verfolgerkamera zu Fuß und im Auto, Draufsicht, Blickwinkel) | im Wortlaut gelesen am 12.11., 5:40 | Werte in `the-block-sichten-animationen.md`, Abschnitt 2a |
| Ton (rund 18.000 Zeilen) | nur Sprech-Anlässe und Polizeifunk | nur Zahl der Sprech-Anlässe (364) |
| Missions-Skripte (rund 1.150 Befehle) | Aufbau und Befehlsliste | nicht gelesen |
| Menüs, Steuerung, Konsolen-Teile | bewusst ausgelassen | bewusst ausgelassen |

Regel: Vor dem Bau eines Systems wird die Zeile „Überblick" oder „Aufbau" für dieses System auf „im Wortlaut" gebracht und diese Tabelle nachgezogen.

---

# Teil F: Zahlen aus den Original-Datendateien (ergänzt 11.11., 20:30)

Der Projektinhaber hat die `data`-Ordner von GTA 3, Vice City und San Andreas auf seinem Rechner freigegeben. Sie werden **dort gelesen und nicht kopiert**; in den Projektordner und ins ZIP kommt nichts davon. Übernommen werden Maße und Verhältnisse, keine Inhalte.
- GTA 3: `Downloads/1379268102_standartnaya_papka_data/data`
- Vice City: `Desktop/funstuff/DER BLOCK/Files/1350288941_data/data`
- San Andreas: `Desktop/funstuff/DER BLOCK/Files/data`

**Stand 20:45: Alle drei Ordner sind durchgesehen** (jede Datei geöffnet, die für uns wichtigen ausgewertet; Abschnitte 25 bis 36). Nicht lesbar: die übersetzten Missions-Skripte (`main.scm`), die binären Sichtzonen-Tabellen, aufgezeichnete Verfolgungsfahrten und die Kollisionsdateien. Die mitgelieferten `main.sc` sind nur kurze Testskripte der Entwickler.

## 25. Karte von GTA 3 in Zahlen
- Ausdehnung rund 4,2 × 3,1 km. 2.935 verschiedene Gegenstände, **8.689 Platzierungen** (korrigiert: die erste Zählung hatte doppelt vorhandene Dateien mitgezählt).
- **1.122 platzierte Straßenstücke aus 447 verschiedenen Bausteinen**, benannt nach Spuren und Länge (ein-/zweispurig, 5, 10, 20, 50 m). Die Straße ist ein Baukasten aus kurzen Stücken; die acht häufigsten Bausteine decken ein Drittel der Stadt.
- 29 Stadtteile von im Mittel **410 × 430 m**; 744 Sichtzonen; nur 5 Stellen mit Nachlass bei der Fahndung.
- 1.131 Lichter und 53 Rauch-/Dampfquellen hängen an Modellen; **Anziehungspunkte gibt es in GTA 3 erst 15** (das System kam mit Vice City richtig).
- 24 Gegenstände, die nur zu bestimmten Uhrzeiten erscheinen (Fenster hell ab 19 Uhr bis 3 oder 4 Uhr, Tag- und Nachtfassung von Leuchtreklame).
- Häufigste Stücke: gerade Stücke mit 2 inneren Knoten; Kreuzungen als Stücke mit 6 oder 8 Außenknoten.
- **Abstand der Wegknoten: im Mittel 15 m** (meist 8 bis 29 m), also 5 Felder bei uns. San Andreas: 11,6 m (4,5 bis 26 m).
- **Spuren:** je eine pro Richtung an 44 % der Anschlüsse, je zwei an 28 %, Einbahn mit zwei Spuren an 27 %. Drei Spuren je Richtung fast nie.
- **Höhe:** Straßen liegen zwischen 0 und 80 m über dem Wasser, die Hälfte unter 18 m, 10 % über 43 m; dazu Tunnel bis 56 m unter null. Typisch sind **Plateaus** (viele Straßen bei 10 bis 15 m und bei 20 bis 25 m) mit Rampen dazwischen, nicht stetiges Gefälle.
- Sichtweite der Gegenstände: im Mittel 220 m, Kleinkram 100 m, Großes bis 3 km.
- San Andreas zum Vergleich: 30.587 Auto-Knoten, 37.650 Fußgänger-Knoten, in 64 Kacheln aufgeteilt.

## 26. Typen und Charaktere (GTA 3)
- **Typ-Tabelle:** Zivilisten fürchten Waffen, Explosionen und Tote. Jede Bande sieht alle anderen Banden als Bedrohung und meidet nur die eigene. Kriminelle fürchten Polizei und Polizeiwagen. Polizei und Rettung weichen nur Passanten aus.
- **Charakter je Typ** (Angst / Jähzorn / Gesetzestreue, 0–100), dazu Schlagkraft und Empfindlichkeit:

| Typ | Angst | Jähzorn | Gesetzestreue | Schlagkraft | steckt ein |
|---|---|---|---|---|---|
| Polizist | 10 | 30 | 100 | 1,0 | 1,0 |
| Bandenmitglied | 20 | 65 | 10 | 1,0 | 1,0 |
| Typ von der Straße | 45 | 30 | 30 | 1,0 | 1,0 |
| Anzugträger | 35 | 60 | 60 | 0,8 | 1,2 |
| Vernünftiger | 65 | 30 | 70 | 0,7 | 1,1 |
| Streber | 45 | 10 | 40 | 0,5 | 1,7 |
| Alter Mann / Alte Frau | 40 / 80 | 10 | 40 | 0,4 / 0,3 | 2,5 / 3,0 |
| Harter Kerl | 30 | 70 | 50 | 1,1 | 1,5 |
| Obdachloser | 40 | 50 | 20 | 0,9 | 1,6 |
| Tourist | 100 | 20 | 70 | 0,8 | 1,8 |
| Krimineller | 30 | 55 | 10 | 1,2 | 1,3 |
| Taxifahrer | 70 | 80 | 30 | 0,8 | 1,5 |
| Verrückter | 0 | 100 | 0 | 1,0 | 1,0 |
| Einkäuferin | 30 | 75 | 50 | 1,5 | 1,5 |

- Dazu Schalter je Typ: schlägt nur mit der Faust, kann treten, kann Rundtritt, weicht nicht aus, geht nach einem Treffer zu Boden, trägt Einkaufstüten, gerät bei Waffen in Panik.
- **35 Charaktere reichen GTA 3 für die ganze Stadt.** Bei uns bekommt jede benannte Person eigene Werte, namenlose Passanten nehmen den Typ.

## 27. Kampf in Zahlen
- **GTA 3:** 12 Schläge. Jeder hat ein Treffer-Fenster von 2 bis 4 Bildern (zum Beispiel Bild 5 bis 8), Reichweite 0,3 bis 0,4 m, Schaden 1 bis 3. Nur Jab und Haken haben ein Fenster für die Folge-Kombination.
- **San Andreas, vier Stile:** Jeder Stil = drei Schläge + Bodenangriff + Laufangriff + Block. Unterschiede liegen in Tempo und Schaden:
  - Standard: 6 / 9 / 15 Schaden, schnelle Fenster.
  - Boxen: 10 / 7 / 16, erster Schlag tief.
  - Kung-Fu: 6 / 9 / 15, langsamer Beginn, lange Ketten.
  - „Harter Kerl": 12 / 15 / **200** (der dritte Schlag ist ein Niederschlag).
  - Bodenangriff überall 25. Baseballschläger 18 / 18 / 25, Messer 10 / 10 / 25.
- Lehre: Stile unterscheiden sich über wenige Zahlen und eigene Bewegungen; ein Stil ist ein Datensatz von etwa zehn Zeilen.

## 28. Fahrzeuge und Waffen in Zahlen (GTA 3)
- Fahrwerte je Fahrzeug, 30 Spalten. Spannweiten: Masse 1.450 kg (Taxi) bis 5.500 kg (Bus, Müllwagen); Höchsttempo 110 bis 240 km/h; Gänge 4 bis 5; Antrieb vorn, hinten oder Allrad; Haftung 0,58 (Müllwagen) bis 1,1 (Sportwagen); Lenkeinschlag 30 bis 35 Grad; Schwerpunkt bei Sportwagen tiefer.
- Untergründe: Haftung je Paarung aus fünf Arten (Gummi, hart, Straße, lose, nass); Gummi auf Straße 4,5, auf nass 2,4, auf lose 3,2.
- Waffen: Pistole Reichweite 30 m, Schaden 25, 12 Schuss; Schrotflinte 15 m, Schaden 100; Sturmgewehr 75 m; Scharfschützengewehr 100 m, Schaden 125; Faust 8, Schläger 21.

## 29. Bevölkerung nach Uhrzeit (San Andreas)
- 20 Arten von Gegenden, je Werktag und Wochenende, je 12 Zeitfenster.
- **Die Höchstzahlen sind klein:** in einer Wohngegend 6 bis 18 Leute und 12 bis 15 Autos gleichzeitig um den Spieler; Vergnügungsviertel bis 20 Leute; Park 4 bis 8; Bandengebiet konstant 8 Leute, 9 Autos.
- Tagesgang Wohngegend (arm): nachts 6, vormittags 12, mittags 16, abends 12 bis 16, spät 8.
- Vergnügungsviertel: **nachts voll (20), morgens leer (8)**, also umgekehrt.
- Industrie: voll zum Schichtbeginn (6 bis 10 Uhr: 20) und Feierabend (18 Uhr: 20).
- Wer unterwegs ist, wechselt: Wohngegend arm mittags 80 % Arme, 20 % Normale; nachts um 2 Uhr 50 % Arme, 20 % Prostituierte, 20 % Kriminelle. Vergnügungsviertel nachts 70 % Nachtschwärmer.
- Dealer werden tagsüber auf die Hälfte gedrückt, Banden auf 70 bis 80 %; Polizei bleibt gleich.

## 30. Fähigkeiten in Zahlen (San Andreas)
- Ausdauer: nach **300 Sekunden** Sprinten +10 (von 1.000), Radfahren +50, Schwimmen (180 s) +50.
- Fahrkönnen: nach 300 Sekunden Fahren +20; Motorrad nach 180 s +25; Fahrrad nach 120 s +50.
- Muskeln +10 je Trainingseinheit; Fett −15 und Muskeln −15 nach jeweils 150 Sekunden ohne Essen bzw. Training.
- Höchstes Leben +20 nach 600 Sekunden Bewegung; −10 beim Tod.
- **Waffenkönnen wächst je Treffer:** Pistole +0,8, Maschinenpistole +0,4, Schrot +0,6 je Kugel, Sturmgewehr +3, Scharfschützengewehr +10; Rückmeldung nach 20 bis 100 Treffern.
- Lehre: Man braucht je Fähigkeit nur drei Zahlen: wie lange, wie viel, wann die Rückmeldung kommt.

## 31. Folgen für unseren Generator und Prüfer
- Wegknoten alle rund 5 Felder (15 m); heute sind unsere Kanten länger. Für weiche Kurven und Höhe brauchen wir Zwischenknoten.
- Höhe als **Plateaus mit Rampen**: passt zu „Hafen unten, Stadt oben". Realistisch im Verhältnis heißt für unsere Karte (1,5 km): wenige Stufen von je 5 bis 10 m, Brücken und Bahn 5 bis 7 m über der Straße.
- Spurverteilung prüfen: Mehrheit eine Spur je Richtung, etwa ein Viertel zwei, Einbahnstraßen etwa ein Viertel.
- Bevölkerung: Höchstzahlen je Gegend und Uhrzeit als Tabelle in die Kartendaten (R31). Für unsere Draufsicht mit größerem Blickfeld müssen die Zahlen höher liegen als 6 bis 20; das wird beim Grenzen-Messen festgelegt.

## 32. GTA 3: was sonst noch in den Daten steckt
- **Leute je Stadtteil:** 31 Gruppen zu je 8 Figuren-Typen, fast immer als Paar Tag/Nacht (Rotlicht, Klein-Italien, Chinatown, Hafen, Sozialbau, Industrie, Stadion, Krankenhaus, Baustelle, Einkauf, Uni, Park, Flughafen, Villenviertel). Nachts werden zwei bis vier der acht Typen durch Kriminelle, Prostituierte und Abgerissene ersetzt. **Acht Typen je Gegend reichen für den Eindruck.**
- 83 Figuren-Modelle, 61 Fahrzeuge. Jedes Fahrzeug hat Klasse (arme Familie, reiche Familie, Chef, Arbeiter, groß, Taxi) und Häufigkeit; jede Figur hat Typ, Charakter, Bewegungssatz und die Autoklassen, die sie fahren darf.
- **Gegenstände zum Umfahren:** 169 Einträge mit Masse, Luftwiderstand, Federn, „ab welcher Kraft reißt es aus dem Boden" und was beim Aufprall passiert (Modell wechseln, zerbrechen, ganz zersplittern; Sonderfälle Laterne, Karton, Zaunteil).
- **Autofarben:** Farbtabelle plus je Auto bis zu acht erlaubte Paare; jede Farbe hat einen Namen für den Polizeifunk.
- 68 Partikel-Arten als Tabelle (Funken, Blut, Reifenqualm, Auspuff, Regenspritzer, Laub, Patronenhülsen …).
- Licht: 4 Wetterarten × 24 Stunden, je Zeile rund 40 Werte.
- Züge und Hochbahn: Gleise als Punktlisten mit Höhe; Stationen mit Halt.
- Wasser als Liste von Rechtecken mit Höhe.

## 33. Vice City in Zahlen
- **Wege sind nicht mehr an Modelle gebunden**, sondern liegen als eigene Datei mit festen Koordinaten vor (709 Auto-Gruppen, 1.140 Fußgänger-Gruppen). Das ist der Schritt hin zu unserem Weg: das Netz ist eigene Wahrheit.
- Knoten haben neu: **Mittelstreifen-Breite**, **Tempoklasse** (40 % langsam, 58 % normal, 2 % schnell) und Schalter (ein Viertel der Knoten ist als „hier nicht erzeugen" o. Ä. markiert).
- Knotenabstand im Mittel **10,7 m** (GTA 3: 15 m). Fast alles eine Spur je Richtung; die Stadt ist flach (Straßen 9 bis 16 m).
- **165 kleine Zonen nach Charakter** statt 29 großer Stadtteile: Straße, Tourist, Strand, Ghetto, Reich, Laden, Club, Golf, Hafen, Flughafen, Baustelle, Bandengebiet. Mittlere Größe **240 × 140 m**. Dazu 12 große Zonen nur für den Namen auf dem Bildschirm.
- 344 Verdecker-Kästen (was dahinter liegt, wird nicht gezeichnet).
- Neue Charaktere: Strandleute, Skater, Feigling. Waffen bekommen Plätze (Gruppen) und mehr Zeitpunkte je Bewegung.

## 34. San Andreas: Aufbau der Kartendaten
- 14.052 Gegenstände, 160 Zeit-Gegenstände, 212 Fahrzeuge, 276 Figuren, 50 Waffen-Modelle. 378 Zonen, mittlere Fläche 3,7 Hektar (rund 190 × 190 m).
- Platzierungsdateien enthalten neue Abschnitte:
  - **Ein-/Ausgänge (376):** Lage, Größe des Markers, Ziel, Blickrichtung, Innenraum-Nummer, Schalter, Name, Himmelsfarbe, wie viele Gruppenmitglieder mit hinein dürfen, **Öffnungszeit** (322 immer offen, 32 von 20 bis 6 Uhr, 19 von 23 bis 6 Uhr). 109 Innenräume werden mehrfach benutzt: viele Läden derselben Kette teilen sich einen Innenraum.
  - **Garagen (52)** als Kasten mit Art und Name.
  - **Verdecker (2.024), Sichtzonen (2.532), Tonzonen (310), Lichtzonen (8).**
- Anziehungspunkte an Modellen (97): mit Art, Richtung, Wahrscheinlichkeit und teils dem **Namen eines kleinen Skripts**, das die Figur dort ausführt.
- **Automatisch verteilter Kleinkram:** Tabelle „Untergrund → Gegenstand, mittlerer Abstand, Mindestabstand, Drehung, Größe von–bis" (Büsche, Steine, Kakteen). Dazu Gras und Pflanzen je Untergrund.
- **Untergründe:** rund 180 Arten mit Haftung, Nässe-Faktor, Bremsspur-Art, Funken, weiche Landung, durchsichtig für Kamera, durchschießbar, Sand, Wasser, Geräusch.
- **Möbel für Innenräume:** Gruppen (Laden, Büro, Wohnzimmer, Küche, Schlafzimmer) mit Untergruppen (Regale links/Mitte/rechts, Kassen, Sofas, Fernseher) und Platzbedarf, „darf vors Fenster", „ist hoch", **„ist klaubar"**, dazu je Möbel eine **Wohlstands-Spanne**. Innenräume werden daraus automatisch eingerichtet.
- Leute- und Auto-Gruppen: je Leute-Gruppe aus der Bevölkerungstabelle eine Liste von Figuren und eine Liste von Autos, die diese Leute fahren (Arbeiter: Lieferwagen, Laster, Taxi; Reiche: Sportwagen, Limousinen; Arme: alte Kisten, Fahrräder).
- Figuren-Definition neu: Flags wie „kauft Drogen", Lieblings-Radiosender, Stimme, Autoklassen einschließlich Mofa, Motorrad, Fahrrad, „zu Fuß".

## 35. San Andreas: Charakter und Reaktionen (ausgewertet)
- Charakterwerte wie in GTA 3, neu dazu **Schussfreude** und die **zugeteilte Entscheidungstabelle** (Gruppenmitglied, Polizist, normal, hart, schwach).
- Beziehungen: Zivilisten respektieren einander; Polizei hasst Kriminelle und Dealer, respektiert Rettung; jede Bande hasst alle anderen.
- **Entscheidungstabellen, Beispiele** (Wahrscheinlichkeit; vier Werte = Auslöser neutral / Spieler / Freund / Feind):

| Ereignis | normal | hart | schwach |
|---|---|---|---|
| Schuss gehört | fliehen (Fremder 95, Spieler 70), ducken bei Feind 50, im Auto wegfahren | meist nichts (95), bei Spieler 30 zurückschlagen, 20 fliehen | wie normal, aber nie kämpfen |
| Schaden bekommen | kämpfen 20 (bei Spieler 60), fliehen 20 (bei Spieler 40) | kämpfen 20 (bei Spieler 100) | fliehen 50 (bei Spieler 100) |
| Aus dem Auto gezerrt | fliehen 75, kämpfen 10, **Auto zurückklauen 15** | kämpfen (Spieler 100), Auto zurückklauen 25 | immer fliehen |
| Toter gesehen | nachsehen 70, fliehen 20 | nachsehen 50, nichts 30 | fliehen 80 (bei Freund nachsehen 60) |
| Jemand steigt in mein Auto | aussteigen und fliehen 50, **im Auto schreien und aussteigen 50** | bei Spieler: kämpfen | wie normal |
| Fast überfahren | aus dem Weg springen | ebenso | ebenso |

  - Polizist: bei fast allem „Verbrecher stellen", aber nur wenn Spieler oder Feind der Auslöser war; ruft respektierte Kollegen.
  - Bandenmitglied: bei fast allem zuerst **„Gruppe informieren"**; die Gruppe entscheidet dann gemeinsam.
  - Dieb: schaut bei Schüssen hin, greift bei Schaden heimlich von hinten an.
- Lehre: Drei Tabellen (normal, hart, schwach) plus Polizei und Bande tragen die ganze Stadt. Der Unterschied „wer hat es ausgelöst" macht die Figuren glaubwürdig: Auf einen Fremden reagiert man anders als auf den Spieler.

## 36. San Andreas: Läden, Fähigkeiten, Waffen (ausgewertet)
- **Laden-Datei:** Abschnitt „Preise" je Warenart (Auto-Teile, Kleidung, Frisuren, Tattoos, Essen, Waffen, Möbel, Geschenke, Immobilien) und Abschnitt „Läden", in dem jeder Laden-Typ auflistet, welche Waren er führt (fünf Waffenläden mit verschiedenem Sortiment, drei Friseure, drei Tuning-Werkstätten nach Auto-Szene, Kleiderläden nach Preisklasse, vier Imbiss-Ketten).
  - Kleidung und Frisur: Preis plus **Respekt und Ausstrahlung** (rote Haare: Respekt +10; weißes Unterhemd: Ausstrahlung +3).
  - Essen: Kalorien 20 / 40 / 70 für klein / mittel / groß zu 2 / 5 / 10 Dollar; die gesunde Wahl gibt Leben statt Kalorien.
  - Waffen: Preis und mitgelieferte Munition (Pistole 200 für 30 Schuss, Schrotflinte 600 für 15).
- **Rückmeldungen:** Tabelle „ab welchem Wert kommt welche Meldung" (Fett ab 250, 400, 600, 800, 950; Muskeln ab 100, 200, 400, 600, 800; Respekt ab 10, 60, 160, 330, 540, 800; Waffenkönnen ab 40 „Gangster", ab 200+ „Profi").
- **Waffen mit Könnensstufen:** Jede Waffe steht dreimal in der Tabelle (schlecht, normal, Profi) mit Reichweite, Genauigkeit, Tempo beim Zielen und Magazin. Pistole: Reichweite 30 → 35 m, Genauigkeit 0,75 → 1,0 → 1,25; als Profi beidhändig mit doppeltem Magazin. Eine vierte Zeile gilt für Polizisten.
- Kleidung: Regeln, was zusammen geht und was was verdeckt.
- Fahrwerte: 210 Fahrzeuge, dazu eigene Zusatzzeilen für Motorräder (13), Flugzeuge (24), Boote (12) und Bewegungssätze beim Einsteigen (30).
- 14.142 Zeilen Ton-Ereignisse, also rund 7.000 benannte Geräusche und Sprech-Anlässe.

## 37. Was das für unsere Karte bedeutet (Ergänzung zu Abschnitt 31)
- **Zonen kleiner und nach Charakter:** Vice City und San Andreas nutzen Zonen von rund 150 bis 250 m Kantenlänge mit einer Charakter-Art. Unsere sechs Viertel (je 300 bis 500 m) sollten in kleinere Zonen mit Art zerfallen (Meile, Wohnstraße arm, Laden, Hafenkante, Park, Bandengebiet …); die Art wählt Bevölkerungstabelle und Autos.
- **Acht Figuren-Typen je Zone und Tageszeit** genügen; nachts zwei bis vier davon austauschen.
- **Eingänge mit Öffnungszeiten und geteilte Innenräume:** Alle Filialen einer Kette nutzen denselben Innenraum. Das passt zu unseren Marken.
- **Kleinkram nach Untergrund automatisch verteilen** (Müll, Unkraut, Scherben nach Bodenart und Schicht) statt einzeln setzen; haben wir im Ansatz, jetzt als Tabelle.
- **Innenräume automatisch einrichten** nach Raumart und Wohlstand, mit Kennzeichen „klaubar": Grundlage für Einbrüche.
- **Straßenbausteine nach Spuren und Länge** (5, 10, 20, 50 m): Unser Generator erzeugt Kanten frei; für Malpläne und Texturen lohnt es sich, Kanten in solche Standardlängen zu teilen.
