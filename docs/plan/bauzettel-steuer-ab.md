# Bauzettel A7 – Jobs am Steuer (Spur A „Geld und Aufstieg“) – ENTWURF, Lauf 15, 29.11.2026, 16:05

**Stand: Entwurf vor dem Zusammenführen mit Spur B.** Gebaut wird erst, wenn die Sperre der Spur B „frei“ ist und `claude/ausbau-verkehr` hereingeholt ist (`ausbau-lauf-a.md` Punkt 6; um 15:37 lief dort B1g). Dann: Abschnitte 3–5 gegen den neuen Verkehr nachlesen (Wagentypen B2, Dynamik B3, Passanten B4, Schaden B7), Annahmen neu prüfen, Prüfung zuerst. Okay: Wortlaut 27.11., 16:07 mit „Jobs: Fahrjobs (selbst Taxi fahren, Kurier), … Lieferfahrer, dazu eigener Wunsch: „Straßenbahnfahrer, Busfahrer etc.““ (`ausbau-1127.md` Abschnitt 1) und Nachtrag 16:31 („Jedes Job-Paket meldet seine Vorgänge als Ereignisse an die Leute-Kerne“). Wahlen kippbar.

## 1. Was gebaut werden soll (Vorschlag)
Ein Kern `src/k3/steuer.js` mit vier Jobs, jeder als Anstellung auf Zeit (Schicht) bei einem Betrieb der Wirtschaft, Lohn sauber aus der Kasse des Betriebs (wie `arbeit.js`), der Wagen kommt vom Betrieb:
1. **Taxi fahren** (erfahrungen.md 7 „Taxi-Job im Taxi: Fahrgast wartet am Straßenrand, Ziel meist in einem anderen Viertel, Zeitlimit, Trinkgeld nach Tempo und Schicht, keins bei viel Schaden“): Fahrgast am Bordstein (Plätze der Taxi-Kerns), Ziel in einem anderen Viertel, Fahrpreis nach Tarif (`preise.json` taxi: 3 DM + 1,93 DM/km, nachts 2,10), Anteil des Fahrers [Zahl A], Trinkgeld nach Zeit, keins bei Schaden (B7).
2. **Kurier vom Kiosk** (erfahrungen.md 7 „6 Päckchen an Haustüren, jedes mit Zeitlimit, Lohn steigt“): zu Fuß oder im Wagen; Lohn je Päckchen steigt.
3. **Lieferfahrer:** die Lieferungen der Wirtschaft (`wirtschaft.lieferungen`) selbst fahren – vom Großhandel zum Laden, pünktlich zur Lieferzeit; der Lieferwagen-Kern lässt diese Lieferung dann aus.
4. **Bus- und Straßenbahnfahrer:** eine Runde der Linie nach Fahrplan (`oepnv.js`, `strassenbahn.js`), an jedem Halt halten; Fahrgäste steigen ein und aus; zu spät → Ärger (Ereignis).
Jeder Job meldet seine Vorgänge als Ereignisse (`job_taxi_winkt`, `job_taxi_faehrt`, `job_kurier_uebergabe`, `job_liefer_entladen`, `job_bus_halt`, `job_bus_zu_spaet`) an `npc.js`/`npc2.js` (Arten der Klasse „job“, markiert AUSBAU-A), damit Passanten winken, warten, einsteigen, schimpfen.

## 2. Was nicht gebaut wird
Fahren selbst (`fahren.js` gesperrt – der Kern liest nur „sitzt im Wagen X mit Tempo v“ wie die Telefon-Aufträge), kein neues Bild, keine Namen und Sprüche (Platzhalter), keine Uniform.

## 3. Verbindungsplan (vorläufig)
| Womit | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Steuer ↔ Arbeit | eine Anstellung zur Zeit (`arbeit.js stelle`), Schicht-Sperren | zwei Schichten zugleich; Lohn doppelt | P1 |
| Steuer ↔ Taxi, ÖPNV, Straßenbahn, Lieferwagen | Linien, Halte, Plätze, Lieferungen | Bus der Linie fährt doppelt (Kern und Spieler); Lieferung doppelt geliefert | P2–P4 |
| Steuer ↔ Geld | Lohn aus der Kasse des Betriebs (Topf der Bewohner wie `arbeit.js`), Fahrpreis vom Fahrgast-Haushalt | Geld aus dem Nichts; Schwarzgeld wird sauber | P5 |
| Steuer ↔ Leute | Ereignisse der Klasse „job“ | Ereignis ohne Vorgang; Vorgang ohne Ereignis | P6 |
| Steuer ↔ Polizei | Fahndung sperrt den Schichtbeginn | Job als Gesuchter | P1 |

## Quellen
- `docs/plan/ausbau-1127.md` Abschnitt 1 und 4 (gelesen 29.11.2026).
- `docs/plan/erfahrungen.md` Abschnitt 7 und 8 (Taxi-Job, Kurier, Ruf: Taxi-Fahrt 1, Kurier 1).
- `daten/preise.json` taxi (Tarif), autos taxi/bus (Preise).
- Kerne (Köpfe gelesen 29.11., 16:00): `taxi.js`, `oepnv.js`, `lieferwagen.js`, `arbeit.js`, `telefon.js` (Fahrdienst: „im eigenen Auto bis 8 m unter 1 m/s“).

## Annahmen (vor dem Bau neu prüfen – Stand Spur B ändert sie)
1. Der Spieler im Wagen ist für die Kerne `T.auto = { id, v }` (wie `telefon.js` Fahrdienst) – nach dem Zusammenführen gegen Spur B (B6 Autos klauen, B7 Schaden) prüfen.
2. Ein Bus des Spielers darf den Bus des Kerns derselben Fahrt nicht verdoppeln – `oepnv.js` muss die Fahrt dann auslassen (Haken nötig, markiert).
3. **Geprüft 29.11., 16:07 (`art/karte3/wirtschaft.json`, 327 Läden):** es gibt eine Spedition (1), Lager (7), Post (1), Kioske (33) – **keinen** Taxi-Betrieb und **keinen** Verkehrsbetrieb (Bus, Straßenbahn). Taxi- und Busfahrer brauchen also einen Arbeitgeber außerhalb der Wirtschaft (Taxistand des Taxi-Kerns, Betriebshof des ÖPNV) oder neue Daten – Frage an den Projektinhaber bzw. Wahl beim Bau.

## Nachgeprüft vor dem Zusammenführen (Lauf 18, 30.11.2026, 03:0x; noch nicht gebaut)
- **Spur B ist fertig** (Sperre „fertig“, 30.11., 01:51; Stand `claude/ausbau-verkehr` 429665e). Hereinholen in diesen Zweig: 8 Konflikte (Kurzstand Abschnitt 1 und 9) – nach Anweisung kein Merge hier; A7 baut der Zusammenführ-Lauf auf dem gemeinsamen Stand.
- **Annahme 1 hält:** In Spur B ist das Auto des Spielers `T.auto` ein Wagen-Objekt mit `id`, `x`, `y`, `a`, `v` (aus `autoklau.js`, `einsteigen(w)` setzt `T.auto = w`); `polizei2.js` liest daraus `{ id, farbe }` und `tempo`. Das passt zur Übergabe `auto () → { id, v }` der Telefon-Aufträge – der Kern Steuer kann dieselbe Übergabe benutzen.
- **Annahme 3 hält auch mit Spur D:** `claude/ausbau-stadt` (Stand 30.11., 03:02, Sperre „läuft“) hat 495 Läden, darunter Spedition 1, Lager 7, Post 13, Kiosk 33 – weiter **kein** Taxi-Betrieb und **kein** Verkehrsbetrieb. Taxi- und Busfahrer brauchen also einen Arbeitgeber außerhalb der Läden (Vorschlag für den Zusammenführ-Lauf, kippbar: Taxistand des Taxi-Kerns bzw. Endhaltestelle der Linie als Arbeitgeber, Lohn aus dem Topf der Bewohner wie `arbeit.js`) oder neue Daten von Spur D.
- Zu lesen vor dem Bau (Spur B): `verkehrsleute.js` (Passanten reagieren auf Autos – Ereignisse für „Fahrgäste an der Haltestelle“), `schaden.js` (Trinkgeld „keins bei viel Schaden“), `polizeiwagen.js`.

## Aus A7a für die übrigen Jobs am Steuer (Lauf 19, 30.11.2026; Kurier gebaut als eigener Kern `kurier.js`, Bauzettel `bauzettel-kurier-ab.md`)
- **Der Kurier ist fertig und braucht `steuer.js` nicht** (Punkt 2 oben entfällt dort). Taxi fahren, Lieferfahrer, Bus und Bahn bleiben für den Zusammenführ-Lauf.
- **Lehren, die für die anderen drei gelten (aus dem zweiten Prüfer Lauf 19, LA32):** (1) vor dem Bauzettel das alte Spiel lesen (`alt/src/66-jobs.js`: Taxi-Job mit Wartezeit des Fahrgasts, Ziel, Frist `limit+20`, Abholen < 3,2 Felder und < 1,6 Felder/s, Trinkgeld nach Tempo); (2) „wie X“ nur nach Lesen der Stelle in X; (3) eine Tätigkeit zur Zeit in beiden Richtungen (`beschaeftigt` mit Schicht, Tagelohn, Musik, Telefon-Auftrag, eigenem Stand, Überfall, Kurier-Runde); (4) Tagesgrenze je Spieler, nicht je Arbeitgeber; (5) Tagesstand in den Spielstand (`spielstand.js` Teil je Kern, Fassung erhöhen); (6) was die Anzeige jedes Bild fragt, zählt nichts; (7) Zeilen in `gesamt.js` nie wörtlich aus einer anderen Stelle kopieren (`k3-stellen-einmal`).
- **Kurier in `beschaeftigt` der neuen Jobs:** `T.Ku && T.Ku.runde ? 'kurier' : …` – und umgekehrt die neuen Jobs in `beschaeftigt` des Kuriers (`gesamt.js`, Block A7a) und in `spielstand.kann`.

## Entscheidungen des Projektinhabers (03.12.2026, Auswahl im Chat; Auftrag 2026-12-03-0045-kurier-k3)
- **Reihenfolge:** „Taxi zuerst (Vorschlag)“. Danach kommen Lieferfahrer und Bus/Bahn, jeder Job mit eigenem Bauzettel.
- **Arbeitgeber:** „Neue Betriebe“, also Taxizentrale und Verkehrsbetrieb mit Gebäude. Der Auftrag an den Karten-Chat steht in `auftrag-karten-betriebe-taxi-oepnv.md`. Der Taxi-Job wird erst gebaut, wenn die Betriebe in den Daten sind.
- **Taxi-Lohn:** „45 % + Trinkgeld (Vorschlag)“. Der Fahrer bekommt 45 % des Fahrpreises nach Tarif (3 DM + 1,93 DM/km, nachts 2,10 DM/km), dazu Trinkgeld nach Tempo, keins bei Schaden.
- **Quelle für die 45 %** (gesucht am 03.12.):
  - Ein Gericht hat eine Vergütung von 45 % der Bareinnahme inklusive 7 % MwSt. für angemessen gehalten (iww.de, „Taxifahrer-Lohn: 45 Prozent der Bareinnahme sind angemessen“).
  - Berichte aus Berlin nennen eine Umsatzprovision von etwa 45 % (jungle.world).
  - In Österreich liegt die Umsatzbeteiligung bei 30–40 % (derstandard.at).
  - 45 % liegt damit am oberen Rand des Üblichen.
