# THE BLOCK – Übergabe der Gamedesign-Läufe (Fassung 4, 25.11.2026, nach Lauf 4)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Plan, Entscheidungen und Regeln der Läufe: `docs/plan/gamedesign-1125.md` (eigene Wahlen in Abschnitt 3, „Wahlen Lauf 1/2/3/4“). Sperre: `docs/plan/auto-lauf.json`. Hauptspieldatei `dist/der-block-karte3.html` bleibt unverändert (derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich – nachgemessen 25.11., Lauf 4, md5 da3b6c53…); alles Neue steckt in der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` (13,0 MB).

**Tiefe wie GTA (Projektinhaber, 25.11.2026, 13:46):** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“ – alle weiteren Pakete schlank (Regeln: `gamedesign-1125.md`, Nachtrag am Ende von Abschnitt 3). Geld und Wirtschaft I bleiben, wie sie sind („So lassen“, 13:48).

## Stand
| Paket | Lauf | Stand | Kern | Prüfung |
|---|---|---|---|---|
| 1 Geld | 1 (25.11., 11:30–12:12) | fertig, geprüft; Lauf 4: Buchung `buche_schwarz` dazu | `src/k3/geld.js` | `test/k3-geld.cjs` 17/17, 37 Gegenproben; `test/k3-geld-welt.cjs` |
| 2 Wirtschaft I | 2 (25.11., 12:13–13:26) | fertig, geprüft | `src/k3/wirtschaft.js` | `test/k3-wirtschaft.cjs` 17/17, 53 Gegenproben; `test/k3-wirtschaft-welt.cjs` |
| 2b Lieferwagen | 3 (25.11., 15:18–16:39) | fertig, geprüft | `src/k3/lieferwagen.js` | `test/k3-lieferwagen.cjs` 10/10, 23 Gegenproben; `test/k3-lieferwagen-welt.cjs` |
| 3 Wirtschaft II (Betriebe) | 4 (25.11., 18:18–19:47) | fertig, geprüft | `src/k3/betriebe.js` | `test/k3-betriebe.cjs` 10/10, 52 Gegenproben (Mutationen in `test/k3-betriebe-mutationen.cjs`, Ergebnis `art/karte3/betriebe-test.txt`); `test/k3-betriebe-welt.cjs` |

- claude/karte3: keine neuen Commits seit dem Abzweig (geprüft 25.11., 18:18), nichts zusammenzuführen.

### Paket 3 Betriebe in Kürze (Bauzettel `docs/plan/bauzettel-betriebe-gd.md`, Fassung 2)
- **Pleite:** 14 Spieltage in Folge in Not (Kasse unter einem Monat Fixkosten) → Laden zu, Schild „zu vermieten“, Restkasse an die Gläubiger, Angestellte ohne Stelle. Nach 14 Tagen (je weitere Pleite doppelt, bis 112) neuer Laden gleicher Art mit einem Platz weniger, alte Angestellte wieder.
- **Überfall** (Platzhalter ohne Waffe): 7 s echt bis 8 m vor dem offenen Laden bleiben; Beute = Geld am Tresen (Tagesumsatz × vergangener Teil der Öffnungszeit, höchstens 5 000 DM) als Schwarzgeld; danach 7 Tage nur ein Viertel am Tresen. Ereignis `ueberfall_laden` für NPC und Polizei.
- **Schutzgeld:** 250 DM (kleiner) / 500 DM (mittlerer Einzelladen) je Woche, montags fällig, sammelt bis 4 Wochen, abholen zu Öffnungszeiten als Schwarzgeld. Nicht bei Ketten und Filialen.
- **Eigener Betrieb:** Einzelladen kaufen für 2 Jahresgewinne (mindestens 3 Monate Fixkosten), **nur mit sauberem Geld** (Bargeld, dann Konto). Gewinn über 2 Monaten Fixkosten sammelt sich im Einnahmen-Fach (sauber, abholen vor Ort).
- **Waschen:** Schwarzgeld ins Wasch-Fach; je Tag wird höchstens die Hälfte des Vortagsumsatzes sauber, 15 % Umsatzsteuer gehen ab.
- Kern Wirtschaft unverändert (Hülle um jede Spielminute, schließt über die Felder des Ladens); `src/k3/lieferwagen.js`, `verkehr.js`, `fahren.js`, `tools/welt_motor.html` unverändert.

## Gemessen (Prüfung Betriebe, 25.11.2026)
- Überfall: Kiosk 12 Uhr 841 DM, zweiter am selben Tag 42 DM, Spielstart 14 Uhr 1 149 DM, Tankstelle 13 Uhr 1 752 DM (Berliner Zeitung 1995: rund 2 300 DM je Tankstellenüberfall), Supermarkt 13 Uhr 5 000 DM (Obergrenze).
- Eigene Kneipe L101: Preis 270 000 DM; 40 Tage später 21 798 DM sauber abgeholt (davon 4 250 DM gewaschen nach Steuer); an die Bewohner nur noch die Löhne.
- Langlauf ohne Spieler 180 Spieltage: 29 Pleiten, im Schnitt 1,6 % der Läden je Monat (je Monat 0 0 6 9 9 5), 26 Neueröffnungen; über 12 Monate 0 0 6 9 9 5 10 7 4 1 2 2. Ohne „Nachmieter kleiner“ stieg es bis 11 je Monat (Läden, die sich nie tragen, alle 2 Monate pleite).
- Schutzgeld 26 Wochen lang jede Woche bei je 8 Läden abgeholt: Kioske 1 Pleite (L030, auch ohne Schutzgeld), Kneipen 0, Imbisse 2; rund 6 000 DM je Laden.
- Geld- und Wirtschaftsprüfung in allen Läufen 0 (kein Pfennig aus dem Nichts).
- Zweiter Prüfer: 31 Befunde, 9 grüne Fehlervarianten – behoben, als A markiert oder unten als Frage (Bauzettel, Abschnitt „Zweiter Prüfer“). Neuer Fehler **F67** (Prüfung nur im eingeschwungenen Zustand, Spielstart nicht geprüft).

## Probe-Spieldatei bauen und prüfen
- Bauen: `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s; `wirtschaft_daten.py` nur, wenn Bevölkerung oder Läden neu sind).
- Prüfen: `node test/k3-geld.cjs` (5 s); `node test/k3-wirtschaft.cjs` (rund 6 min); `node test/k3-lieferwagen.cjs --ohne-gegenproben` (rund 35 s); `node test/k3-betriebe.cjs --ohne-gegenproben` (rund 25 s; mit Gegenproben rund 25 min, im Hintergrund); aus einem Arbeitsordner `node test/k3-geld-welt.cjs`, `k3-wirtschaft-welt.cjs`, `k3-lieferwagen-welt.cjs`, `k3-betriebe-welt.cjs` (alle ok, 25.11., Lauf 4).

## Was der Projektinhaber ansehen soll (Probe-Spieldatei, H → „Neu zum Testen“)
- **„Test: Betriebe – Kiosk“** – Entwickler-Menü „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“: Zettel links zählt herunter, Beute blendet als Bargeld ein (Portemonnaie P: schwarz). Dann „Schutzgeld fordern“, „1 Spielwoche vorspulen“, „Schutzgeld abholen“.
- **„Test: Betriebe – Kneipe“** – im Menü „Geld (Probe)“ sauberes Geld dazu, dann „Betrieb kaufen“, „1 000 DM Schwarzgeld einlegen“, ein paar Tage vorspulen, „Einnahmen abholen“.
- **„Test: Betriebe – Supermarkt (Kette)“** – Überfall bringt höchstens 5 000 DM; kaufen und Schutzgeld gehen nicht; „Pleite erzwingen“ zeigt „ZU VERMIETEN“.
- Worauf achten: Fühlt sich die Beute richtig an (Kiosk mittags rund 800–1 100 DM)? Sind 250 DM Schutzgeld je Woche richtig? Gemessen (26 Wochen, jede Woche abgeholt, je 8 Läden): von 8 Kiosken ging einer pleite (L030, der auch ohne Schutzgeld pleitegeht), von 8 Kneipen keine, von 8 Imbissen zwei; je Laden rund 6 000 DM im halben Jahr – Schutzgeld schadet also kaum. Passt der Weg „sauberes Geld → Betrieb kaufen → waschen“?
- Weiter offen zum Ansehen aus Lauf 1–3: „Test: Lieferung – Transporter (kiosk)“, „Test: Lieferung – Lkw (getraenke)“, „Test: Geld – …“ (drei), „Test: Wirtschaft – …“ (drei).
- Alles Sichtbare ist Platzhalter (Kästen, Zettel, Schild); Aussehen, Namen und Bedienung legt der Projektinhaber fest.

## Offen / Fragen für den Schlussbericht
- **Betriebe:** (1) „Überfall leert die Kasse“ – hier nur der Tresen (höchstens 5 000 DM), das Geschäftsgeld bleibt; soll ein Überfall den Laden stärker treffen (ganze Kasse, dann eher Pleite)? (2) Preise eigener Betriebe sind hoch (Kneipe 270 000 DM, eine Bäckerei hätte 875 800 DM gekostet), weil Wirtschaft I hohe Spannen hat – Preise deckeln oder Wirtschaft I nachjustieren? (3) Kauf nur mit sauberem Geld: ohne Jobs (später) kommt sauberes Geld heute nur über den Entwickler-Knopf – so gewollt („erst arbeiten, dann kaufen“)? (4) Bank-, Post- und Gewerbe-Überfall als eigener Heist später? Tankstellen-Pächter erpressbar? (5) Verkauf des eigenen Betriebs, Leerstand selbst pachten, Personal und Preise im eigenen Laden? (6) Schutzgeld „groß“ (1 000 DM) trifft heute keinen Einzelladen.
- **Lieferwagen:** Halten in zweiter Reihe; Ladezonen oder Rampen (L019, L031, L032 ohne Lkw); getrennte Lieferanten je Ware; Bäckerei früher (5–7 Uhr); Ausparken springt 2 m zur Spur.
- **Befund Verkehr (für den Verkehr-/Fahren-Chat):** Lkw-Rechteck schwenkt beim Abbiegen mit dem Heck zum Bordstein und streift Geparkte nahe der Kreuzung.
- **Anzeige des Geldes:** Änderung, neuer Stand oder beides? (jetzt: Bargeld beides, Konto nur die Änderung)
- **Zahl der Banken und Läden:** rund 30 Bankstellen nach Quellen, die Karte hat 3 Banken und 1 Post; Kaufkraft übersteigt die Läden der Karte (49,9 Mio. DM in 3 Monaten nach auswärts) – mehr Läden im Generator oder so lassen?
- **Kinder im Haushalt:** Schüler und „zu Hause“ zahlen keine Miete (Haushalt) – so gewollt?
- Annahmen ohne Quelle (in den Bauzetteln mit **A** markiert).

## Nächstes Paket
**Paket 4 – NPC I** (schlank nach dem Nachtrag 13:46): Ereignisse, Wahrnehmung (sehen, hören), Reaktionen je Typ wie GTA (fliehen, gaffen, Polizei rufen, einmischen), Zeugen im Umkreis mit Sicht. Hängt an Fundament und `src/k3/fuss.js`; Ereignisse aus Paket 3 (`ueberfall_laden`, `schutzgeld_gefordert`, `schutzgeld_abgeholt`) sind die ersten Auslöser. Danach Paket 5 (NPC II).

## Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65) in einer eigenen Datei, je Regel mindestens eine; höchstens 2 gleichzeitig laufen lassen.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung (Lauf 3: 5 von 8 grün, Lauf 4: 9 grün, danach 0).
3. **Werte, gegen die der Test misst, stehen in einer eigenen Tabelle des Tests** (F66); wird eine Prüfung rot, zuerst die Fälle ausgeben und die Ursache im Kern suchen, nie die Grenze verschieben.
4. Neue Kommentare nur auf eigene Zeile (F59).
5. Szenen im Verkehr: erst messen, wie lange die Anfahrt wirklich dauert (Median/90 %), dann den Vorlauf setzen.
6. **Jede Regel auch am Spielstart (Tag 0) und am größten Fall der Daten prüfen; Grenzen auf beiden Seiten knapp; Langläufe über mindestens zwei volle Kreisläufe** (F67). Der Ladetest der Probe-Spieldatei startet am Tag 0 und findet so, was der Node-Test ab Tag 7 nicht sieht.

## Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft |
| 2 | 25.11., 12:13–13:26 | 2 Wirtschaft I | fertig ohne sichtbare Lkw (→ 2b), geprüft |
| 3 | 25.11., 15:18–16:39 | 2b Lieferwagen | fertig, geprüft (10/10, 23 Gegenproben, Ladetest) |
| 4 | 25.11., 18:18–19:47 | 3 Wirtschaft II (Betriebe) | fertig, geprüft (10/10, 52 Gegenproben, Ladetest) |
