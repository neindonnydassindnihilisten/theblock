# Bauzettel Taxi (ÖPNV II, Teil 9b) – Fassung 2 (nach dem zweiten Prüfer)

Gamedesign-Lauf 11, 26.11.2026, Auftrag 2026-11-26-1523-gamedesign (Bezug 2026-11-25-1056). Automatischer Lauf ohne Rückfrage; alle Wahlen „entschieden nach Vorschlag, 25.–27.11., kippbar“ (gamedesign-1125.md, Wahlen Lauf 11).

## 1. Was gebaut wird
1. **Taxis im Verkehr sind frei oder besetzt.** Der Verkehr erzeugt schon heute rund 8 % Taxis (`verkehr.js`, Klasse `taxi`). Der Kern würfelt je Taxi einmal: frei mit 60 %. Freie haben ein Dachschild (Platzhalter in der Probe).
2. **Winken am Straßenrand:** zu Fuß, nicht in einer Fahrt; das nächste freie Taxi **in Sicht** bis 120 m Luftlinie, das auf dem kürzesten Fahrweg bis 400 m zu einem freien Bordsteinplatz bis 40 m vom Spieler kommt (gewählt nach Fahrstrecke, nicht Luftlinie – erfahrungen.md 4), bekommt den Auftrag „halte dort“ (je Taxi der nächste freie Platz beim Spieler, den es erreicht). Ist es schon am Platz vorbei, fährt es um den Block, wenn die Runde bis 400 m ist. Es bremst ruhig (Bremsweg v²/(2 · 2,5 m/s²) + 5 m, mindestens 8 m). Kein solches Taxi: „kein Taxi“. Solange ein Taxi kommt oder die Zentrale sucht, geht weder Winken noch ein zweiter Anruf.
3. **Taxistand:** zwei Stände (am Bahnhof und am Markt, je am Halt der Buslinie), je zwei Plätze, auf denen Taxis stehen. Wer bis 5 m an einem stehenden Taxi ist, steigt ein. Fährt eines ab, rückt nach 5 Spielminuten ein neues nach – nur ungesehen. Ein leerer Standplatz bleibt für andere Autos gesperrt (Marke `taxistand`; StVO Zeichen 229).
4. **Anruf aus der Telefonzelle** (Zellen aus Polizei I, `polizei-daten.json`): bis 3 m an der Zelle; die Zentrale schickt ein Taxi, das außer Sicht (110–230 m) in den Verkehr kommt und zum freien Bordsteinplatz nächst der Zelle fährt. Findet sich kein Anfahrtsweg, versucht es die Zentrale 60 echte Sekunden lang; dann „kein Taxi“. Hat die Zelle keinen Bordsteinplatz bis 40 m (33 von 162 Zellen, meist an Hauptstraßen ohne Parkstreifen), kommt gleich „kein Platz“. Steigt der Spieler vorher in ein anderes Taxi oder hat er Fahndungsstufe 2, bricht die Zentrale ab.
5. **Wartet:** Ein gerufenes oder gewunkenes Taxi wartet 60 echte Sekunden (30 Spielminuten) am Platz, ein Taxi am Ziel 20 echte Sekunden; dann fährt es als freies Taxi in den Verkehr (im Blick) oder verschwindet (außer Sicht). Am Stand warten sie immer.
6. **Einsteigen** bis 5 m an einem stehenden Taxi, zu Fuß; **Ziel wählen** aus einer Liste: die 19 Viertel (Bordsteinplatz nächst der Mitte des Viertels, im Viertel) und die beiden Taxistände. Dann fährt das Taxi als Auto im Verkehr auf dem kürzesten Weg zum freien Platz am Ziel (Platz beim Losfahren belegt). Losfahren nur mit einer Lücke auf der Spur und nur, wenn man mindestens den Grundpreis (3,00 DM) bar dabei hat.
7. **Echt mitfahren:** Spieler = Körpermitte des Taxis, jede Runde (wie Mitfahren im Bus). **Aussteigen unterwegs**, wenn das Taxi in der Spur am Bordstein steht oder langsamer als 1 m/s ist (Ampel): man zahlt, was der Zähler zeigt, steigt rechts aus; das Taxi fährt frei weiter (ohne den alten Weg). Verschwindet das Taxi unterwegs (Verkehr nimmt es heraus), endet die Fahrt mit dem Zählerstand, der Spieler steht neben der letzten Lage. Am Ziel steigt man auf der Gehwegseite aus (2 m neben dem Platz).
8. **Vorspulen** (nur ohne Fahndung): Uhr springt um die Fahrzeit des restlichen Wegs (Länge ÷ (0,7 × Straßentempo), wie der Fahrplan des Busses), Verkehr geräumt wie bei einem Sprung, man steht am Ziel.
9. **Preis:** Grundpreis 3,00 DM, dann je volle Teilstrecke ein Schritt von 10 Pf (1,93 DM je km = alle 51,8 m; nachts 2,10 DM je km), abgerundet wie ein Taxameter; der Nachttarif gilt nach der Uhrzeit bei der Abfahrt (22–6 Uhr); gemessen am gefahrenen Weg (echt) bzw. an der Länge des restlichen Wegs (vorgespult). Bezahlt bar, Schwarzgeld zuerst, an die Kasse `kasse:taxi` (bleibt in der Stadt). Reicht das Bargeld nicht: nichts wird abgebucht, der Betrag steht als offene Forderung (Zahl, Ereignis `fahrpreis_offen`; Folgen später).
10. **Fahndung:** ab Stufe 2 hält kein Taxi (winken, Anruf, Stand, Einsteigen); Vorspulen nur ohne Fahndung (wie Bus).

Nicht gebaut: Straßenbahn (Paket 9c, nächster Lauf); Halten am Fahrbahnrand oder in zweiter Reihe ohne Bordsteinplatz (Spielregel: nur am Bordsteinplatz – F22; Frage); Gebühr des Anrufs in der Zelle; Sonn- und Feiertagstarif; Ziele „eigene Markierung, nächster Laden je Art, eigene Immobilie, auf der Karte zeigen“ (erfahrungen.md 4 – später, wenn es Karte und Immobilien gibt); Folgen einer offenen Fahrpreis-Forderung; Fahrer als Figur, Sicht „hinten im Taxi“, Taxameter als Bild, Rauchen (erfahrungen.md 4 – später); Wartezeit-Tarif; Taxi fahren als Job (Jobs sind nicht Teil der Läufe); Fahrer, der bei Fahndung unterwegs anhält.

## 2. Was unbemerkt falsch sein kann – und womit gemessen wird
- Taxi „teleportiert“ an den Platz (parkt, ohne hingefahren zu sein) → T1 misst die Lage des Wagens jede Runde (Sprung ≤ 3 m je Runde) und die Ankunft am Platz.
- Besetzte oder unsichtbare Taxis halten trotzdem → T1 mit besetztem Taxi, mit Taxi außer Sicht, an der 120-m-Grenze beidseitig.
- Gerufenes Taxi erscheint im Blick oder zu nah → T2 misst Erscheinungsort (Abstand, Sicht).
- Preis rechnet mit Luftlinie oder falschem Tarif → T5 misst den Weg selbst (Lage je Runde) und rechnet den Preis aus der eigenen Tabelle; Nacht 21:59 / 22:00 beidseitig.
- Vorspulen schenkt oder stiehlt Zeit → T6 rechnet die Fahrzeit aus dem eigenen Weg (`V.weg` auf eigener Verkehrs-Instanz).
- Geld aus dem Nichts → Summe aller Töpfe vor/nach jeder Fahrt gleich.
- Plätze bleiben belegt („Leichen“) → `pruefe()` des Kerns und eigene Zählung der Marke `taxi` im Verkehr gegen die stehenden Taxis.
- Verkehr verändert sich ohne Taxi-Handlung → T10 Prüfsumme mit/ohne Kern (ohne Stände) gleich.

## 3. Verbindungsplan
| Womit | Über | Was fließt | Was nie passieren darf |
|---|---|---|---|
| Verkehr (`verkehr.js`, unverändert) | Autos der Klasse `taxi`, `V.weg`, `parkziel`/`parks`, `belegt`, `geparkt`, `neu`/`entferne` | Taxi bekommt Weg und Zielplatz; am Platz nimmt der Verkehr es heraus, der Kern markiert den Platz `taxi` (der Motor zeichnet nur `fest`, die Blase parkt nur `fest` aus) | Taxi auf einer Spur, die der Verkehr nicht kennt (F22); Platz mit Marke ohne stehendes Taxi |
| Blase | räumt Stehende ab 120 m und alles über 260 m ab | Kern hält `steht` seines fahrenden Taxis auf 0 (wie Lieferwagen); Anfahrt bleibt ganz bis 250 m vom Spieler | gerufenes Taxi verschwindet still (→ Zähler `verloren`, Fahrt endet) |
| Geld (`geld.js`, unverändert) | `bezahle('kasse:taxi', …)` | Fahrpreis, Schwarzgeld zuerst | Pfennig aus dem Nichts; negatives Bargeld |
| Polizei I | Telefonzellen (`polizei-daten.json` → `telefone`), `fahndung()` (Stufe) | Ort des Anrufs; Sperre ab Stufe 2 | – |
| ÖPNV I | Halte `Bahnhof`, `Markt` (Ort der Stände), Parkverbot `oepnv` | Stände neben dem Halt, nie auf gesperrten Plätzen | Taxistand im Halteverbot des Busses |
| Mitfahren (Bus) | `fahrt` | nicht beides zugleich (Einsteigen gesperrt, solange man im Bus ist) | Spieler in Bus und Taxi |
| Fundament | fester Schritt, Stufe `folgen`, Zufallsstrang `taxi`, Ereignisse `taxi_haelt`, `taxi_fahrt_beginn`, `taxi_fahrt_ende`, `fahrpreis_offen` | – | Zufall außerhalb des eigenen Strangs |

## 4. Zahlen und Herkunft
| Zahl | Wert | Herkunft |
|---|---|---|
| Anteil Taxis im Verkehr | 8 % | `verkehr.js` (GTA 3, verkehr.md) – unverändert; **Spielzahl**: in einer Stadt um 80 000 waren 1996 weit unter 1 % der Autos Taxis (zweiter Prüfer) |
| frei | 60 % | **A**; erfahrungen.md 4: „Etwa 38 % der Taxis im Verkehr müssen frei sein, sonst kommt nie eins“ (Untergrenze) |
| Winken: Sicht, Luftlinie, Fahrweg | in Sicht, 120 m, 400 m | **A** (GTA: Taxi muss in der Nähe sein) |
| Bordsteinplatz bis | 40 m vom Spieler, 10 m von den Enden der Straße | **A**; 10 m wie Lieferwagen (StVO § 12, Kreuzung) |
| Einsteigen | 5 m | **A** |
| Anruf | 3 m an der Zelle, Anfahrt 110–230 m außer Sicht, ganzer Weg bis 250 m vom Spieler, bis 450 m lang, 60 s Versuche | wie Lieferwagen (Bauzettel Lieferwagen 4) |
| Warten | 60 s (gerufen), 20 s (am Ziel) echte Sekunden | **A** |
| Nachrücken am Stand | 5 Spielminuten, ungesehen | **A** |
| Tarif | 3,00 DM + 1,93 DM/km, nachts 2,10 DM/km | `preise.json` → `taxi` (Zahlen des alten Spiels; Belege für 1996 im Netz nicht gefunden – siehe Quellen) |
| Nacht | 22–6 Uhr | **A** (übliche Nachttarif-Zeit) |
| Taxameter | Schritt 10 Pf je volle Teilstrecke, abgerundet | **A** (Taxameter schalten nach jeder vollen Teilstrecke fort) |
| Grundpreis zum Losfahren | 3,00 DM bar | **A** (gegen Fahren ohne Geld ohne Ende) |
| Bremsweg zum Platz | v²/(2 · 2,5) + 5 m, mindestens 8 m | **A**; 2,5 m/s² unter dem „komfortablen“ Bremsen des Verkehrs (3,5 m/s²) |
| Vorspulen | Länge ÷ (0,7 × Straßentempo) | Faktor 0,7 aus ÖPNV I (gemessen, Bauzettel ÖPNV 4) |
| Fahndung | ab Stufe 2 kein Taxi | erfahrungen.md 4 („Ab 2 Sternen hält keiner“) |

## 5. Prüfung (zuerst geschrieben: `test/k3-taxi.cjs`, Ausgangswert `art/karte3/taxi-ausgangswert.txt`)
T1 Winken · T2 Anruf · T3 Stand · T4 Echt mitfahren · T5 Preis · T6 Vorspulen · T7 Aussteigen unterwegs · T8 Fahndung und Sperren · T9 Geld und Plätze · T10 Gleichlauf. Gegenproben als Mutationen des Kerns (`test/k3-taxi-mutationen.cjs`, F65, F68), je Zahl der Regeln eine (F71), jede auf Wirkung geprüft (F72). Daten wie die Probe-Spieldatei (F58): `spurnetz.json`, `oepnv-daten.json`, `polizei-daten.json`, `geld-orte.json`, `belegung-sa.json`, `lage.json`.

## Quellen
- `docs/plan/gamedesign-1125.md` (Stand 26.11.2026, Lauf 10): Entscheidung 25.11. „Taxi: winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle (alle drei)“, „echt mitfahren, mit Vorspulen“; Nachtrag 13:46 „Taxi wie in GTA (winken, mitfahren, vorspulen, zahlen)“.
- `docs/plan/erfahrungen.md` Abschnitt 4 (Stand 13.11.2026): Taxi des alten Spiels – Ziel-Liste, kürzester Weg, Vorspulen, Anteil zahlen beim früheren Aussteigen, „Ab 2 Sternen hält keiner“, Lehren (38 % frei, nach Fahrstrecke wählen, nicht dauernd neu planen). Nur Logik und Zahlen, kein Code aus `alt/`.
- `docs/plan/verbindungen.md` Abschnitt 1 (Stand 13.11.2026): GTA 2 „Taxis tragen sich in eine Liste ein, der Kunde holt sich das nächste“; Fahrer mit Ziel.
- `docs/plan/verkehr.md` (Stand 17.11.2026): „Taxi kürzt nicht vorschnell ab“; Taxi-Anteil 8 %.
- `docs/plan/re3-studie.md` R10 (Auftrag je Auto: Taxi, Bus, Polizei).
- `daten/preise.json` → `taxi` (grund 3, km 1,93, nachtKm 2,1).
- Netzsuche 26.11.2026 nach Taxitarifen 1996 (Rostock, Berlin, Schwerin) und Besetztquoten: nur heutige Tarife (taxi-rechner.de, Statista 36499 „Taxitarife in deutschen Städten bis 2025“) und Gutachten ab 2017 (Hamburg, Regensburg) – kein Beleg für 1996; deshalb bleiben die Zahlen aus `preise.json` (Frage im Schlussbericht).
- Fehlerliste `arbeitsregeln.md` (F22, F56, F58, F65–F72), Regeln der Läufe (Übergabe, „Regeln, die sich bewährt haben“).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| Der Verkehr erzeugt Taxis als Klasse `taxi` mit 4,6 m | `verkehr.js` Zeile 11 und `Blase.klasse` gelesen | ja, 8 % der erzeugten Wagen |
| Ein Auto mit `parkziel`, `ziel`, `parks` hält am Platz und wird vom Verkehr herausgenommen (`belegt` = `fest`, `geparkt`) | `Verkehr.schritt` Abschnitt 3 gelesen | ja; der Kern muss in derselben Runde auf `taxi` umstellen (die Blase parkt `fest` aus) |
| Ein Auto mit Freigabe (`a.frei`) darf seinen ersten Bogen nicht verlieren | `Verkehr.schritt` (Ende des Segments: `a.weg.shift()` nach `a.frei`) gelesen | Weg wird dann ab dem Bogen der Freigabe geplant |
| Zellen haben Lage | `polizei-daten.json` → `telefone` = `[id, x, y]`, 162 Einträge | ja |
| Die Halte „Bahnhof“ und „Markt“ gibt es | `oepnv-daten.json`: L2-H03 Bahnhof, L1-H04 Markt | ja |
| Viertel als Vielecke | `lage.json` → `viertel` (19, Feld `n`, `p`) | ja |
| Bordsteinplätze haben Richtung und Lage `s` | `spurnetz.json` → `parken` (6 972, `richtung`, `s`, `x`, `y`, `a`) | ja |

## Zweiter Prüfer (26.11.2026, Lauf 11; Vorlage `pruefer-vorlage.md`, eigene Fehlervarianten)
**Wichtigster Befund:** Die Gegenproben belegten nichts – mit `--kurz` war T1 schon beim unveränderten Kern rot („Fall leer“, 200 s reichten nicht für 15 Taxis), der Läufer verglich mit den grünen Prüfungen des vollen Laufs; so galt jede Mutation als „rot“ („46 von 46“). Ohne `--kurz` waren 7 der 46 grün, von 22 eigenen Varianten des Prüfers 16. Fehler **F73**.

**Behoben im Kern:**
1. Taxameter rechnet je volle Teilstrecke abgerundet (vorher kaufmännisch gerundet).
2. Leerer Standplatz bleibt gesperrt (Marke `taxistand`), sonst parkten Privatwagen auf dem Taxistand.
3. Winken, während die Zentrale sucht, gesperrt; die Zentrale bricht ab, wenn man schon fährt oder Stufe 2 hat.
4. Bremsweg statt fester 8 m (bei 50 km/h war es eine Vollbremsung).
5. Aussteigen unterwegs nur aus der Spur am Bordstein (vorher landete man bei zweispurigen Straßen auf der Nachbarspur).
6. `fahre()` ohne Weg nimmt das Taxi nicht mehr vom Stand (Weg wird vor dem Losfahren geplant).
7. Taxi verschwindet unterwegs: Spieler neben die letzte Lage (nicht auf die Fahrbahn), `geparkt` aufgeräumt.
8. Freigegebenes Taxi fährt nicht den alten Kundenweg weiter.
9. Losfahren nur mit Grundpreis in der Tasche (Fahren ohne Geld war unbegrenzt).
10. Je Taxi der nächste freie Platz beim Spieler (vorher der mit dem kürzesten Weg unter den vier nächsten).
11. Probe: Bus und Taxi zugleich gesperrt (der Kern Mitfahren fragt „im Auto?“ – in der Probe zählt das Taxi dazu; `mitfahren.js` unverändert).

**Behoben in der Prüfung:** Gegenproben ohne `--kurz`; ein Kern, der beim Aufbau abbricht, zählt nicht (F68); Anteil frei an 600 gesetzten Taxis (Band 0,54–0,66) statt 30 aus der Blase (0,45–0,75); Preis exakt am Taxameter (±0 Pf, nur an einer Schrittgrenze ±0,5 m Weg); Vorspulen mit Blase (sonst lief „Verkehr geräumt“ leer); T7 merkt sich die Taxi-Kennung, prüft 1–3 m/s (abgelehnt) und die Seite; T8 mit freiem Taxi in Sicht, Zelle mit Platz, zweitem Taxi und Grund je Sperre, dazu der Gegenfall ohne Fahndung; Warten oben begrenzt (61,5 s); nächster Platz beim Winken und an der Zelle, Anfahrt bis 450 m und 250 m vom Spieler, Lücke beim Losfahren, Standplätze nebeneinander, doppelter Ruf; alle grünen Varianten des Prüfers als Mutation (P1–P22) und je neue Regel eine (N1–N6).

**Vorgelegt (Fragen im Schlussbericht):** Halten nur am Bordsteinplatz (zweite Reihe?); 8 % Taxis im Verkehr (Spielzahl); Nachttarif nach der Abfahrtszeit, kein Sonn-/Feiertagstarif; Anruf kostenlos; Zielliste nur Viertel und Stände; freie Verkehrstaxis parken am Ziel wie jedes Auto der Blase (statt zum Stand zu fahren). „Schon am Platz vorbei, Runde bis 400 m“ ist nur auf der Seite „zu lang“ geprüft (die Runde an der Prüfstraße ist 1 493 m).
