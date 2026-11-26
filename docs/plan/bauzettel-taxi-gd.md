# Bauzettel Taxi (ÖPNV II, Teil 9b) – Fassung 1

Gamedesign-Lauf 11, 26.11.2026, Auftrag 2026-11-26-1523-gamedesign (Bezug 2026-11-25-1056). Automatischer Lauf ohne Rückfrage; alle Wahlen „entschieden nach Vorschlag, 25.–27.11., kippbar“ (gamedesign-1125.md, Wahlen Lauf 11).

## 1. Was gebaut wird
1. **Taxis im Verkehr sind frei oder besetzt.** Der Verkehr erzeugt schon heute rund 8 % Taxis (`verkehr.js`, Klasse `taxi`). Der Kern würfelt je Taxi einmal: frei mit 60 %. Freie haben ein Dachschild (Platzhalter in der Probe).
2. **Winken am Straßenrand:** zu Fuß, nicht in einer Fahrt; das nächste freie Taxi **in Sicht** bis 120 m Luftlinie, das auf dem kürzesten Fahrweg bis 400 m zu einem freien Bordsteinplatz bis 40 m vom Spieler kommt (gewählt nach Fahrstrecke, nicht Luftlinie – erfahrungen.md 4), bekommt den Auftrag „halte dort“. Kein solches Taxi: „kein Taxi“.
3. **Taxistand:** zwei Stände (am Bahnhof und am Markt, je am Halt der Buslinie), je zwei Plätze, auf denen Taxis stehen. Wer bis 5 m an einem stehenden Taxi ist, steigt ein. Fährt eines ab, rückt nach 5 Spielminuten ein neues nach – nur ungesehen.
4. **Anruf aus der Telefonzelle** (Zellen aus Polizei I, `polizei-daten.json`): bis 3 m an der Zelle; die Zentrale schickt ein Taxi, das außer Sicht (110–230 m) in den Verkehr kommt und zum freien Bordsteinplatz nächst der Zelle fährt. Findet sich kein Anfahrtsweg, versucht es die Zentrale 60 echte Sekunden lang; dann „kein Taxi“.
5. **Wartet:** Ein gerufenes oder gewunkenes Taxi wartet 60 echte Sekunden (30 Spielminuten) am Platz, ein Taxi am Ziel 20 echte Sekunden; dann fährt es als freies Taxi in den Verkehr (im Blick) oder verschwindet (außer Sicht). Am Stand warten sie immer.
6. **Einsteigen** bis 5 m an einem stehenden Taxi, zu Fuß; **Ziel wählen** aus einer Liste: die 19 Viertel (Bordsteinplatz nächst der Mitte des Viertels, im Viertel) und die beiden Taxistände. Dann fährt das Taxi als Auto im Verkehr auf dem kürzesten Weg zum freien Platz am Ziel (Platz beim Losfahren belegt).
7. **Echt mitfahren:** Spieler = Körpermitte des Taxis, jede Runde (wie Mitfahren im Bus). **Aussteigen unterwegs**, wenn das Taxi steht oder langsamer als 1 m/s ist (Ampel): man zahlt, was der Zähler zeigt; das Taxi fährt frei weiter. Am Ziel steigt man auf der Gehwegseite aus (2 m neben dem Platz).
8. **Vorspulen** (nur ohne Fahndung): Uhr springt um die Fahrzeit des restlichen Wegs (Länge ÷ (0,7 × Straßentempo), wie der Fahrplan des Busses), Verkehr geräumt wie bei einem Sprung, man steht am Ziel.
9. **Preis:** Grundpreis 3,00 DM + 1,93 DM je km (nachts 22–6 Uhr 2,10 DM je km), gerundet auf 10 Pf; gemessen am gefahrenen Weg (echt) bzw. an der Länge des restlichen Wegs (vorgespult). Bezahlt bar, Schwarzgeld zuerst, an die Kasse `kasse:taxi` (bleibt in der Stadt). Reicht das Bargeld nicht: nichts wird abgebucht, der Betrag steht als offene Forderung (Zahl, Ereignis `fahrpreis_offen`; Folgen später).
10. **Fahndung:** ab Stufe 2 hält kein Taxi (winken, Anruf, Stand, Einsteigen); Vorspulen nur ohne Fahndung (wie Bus).

Nicht gebaut: Straßenbahn (Paket 9c, nächster Lauf); Fahrer als Figur, Sicht „hinten im Taxi“, Taxameter als Bild, Rauchen (erfahrungen.md 4 – später); Wartezeit-Tarif; Taxi fahren als Job (Jobs sind nicht Teil der Läufe); Fahrer, der bei Fahndung unterwegs anhält.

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
| Anteil Taxis im Verkehr | 8 % | `verkehr.js` (GTA 3, verkehr.md) – unverändert |
| frei | 60 % | **A**; erfahrungen.md 4: „Etwa 38 % der Taxis im Verkehr müssen frei sein, sonst kommt nie eins“ (Untergrenze) |
| Winken: Sicht, Luftlinie, Fahrweg | in Sicht, 120 m, 400 m | **A** (GTA: Taxi muss in der Nähe sein) |
| Bordsteinplatz bis | 40 m vom Spieler, 10 m von den Enden der Straße | **A**; 10 m wie Lieferwagen (StVO § 12, Kreuzung) |
| Einsteigen | 5 m | **A** |
| Anruf | 3 m an der Zelle, Anfahrt 110–230 m außer Sicht, ganzer Weg bis 250 m vom Spieler, bis 450 m lang, 60 s Versuche | wie Lieferwagen (Bauzettel Lieferwagen 4) |
| Warten | 60 s (gerufen), 20 s (am Ziel) echte Sekunden | **A** |
| Nachrücken am Stand | 5 Spielminuten, ungesehen | **A** |
| Tarif | 3,00 DM + 1,93 DM/km, nachts 2,10 DM/km | `preise.json` → `taxi` (Zahlen des alten Spiels; Belege für 1996 im Netz nicht gefunden – siehe Quellen) |
| Nacht | 22–6 Uhr | **A** (übliche Nachttarif-Zeit) |
| Rundung | 10 Pf | **A** (Taxameter zählen in Schritten) |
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
