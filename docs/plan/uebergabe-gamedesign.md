# THE BLOCK – Übergabe der Gamedesign-Läufe (Fassung 5, 25.11.2026, nach Lauf 5)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Plan, Entscheidungen und Regeln der Läufe: `docs/plan/gamedesign-1125.md` (eigene Wahlen in Abschnitt 3, „Wahlen Lauf 1/2/3/4/5“). Sperre: `docs/plan/auto-lauf.json`. Hauptspieldatei `dist/der-block-karte3.html` bleibt unverändert (derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich – nachgemessen 25.11., Lauf 5, md5 da3b6c53…); alles Neue steckt in der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` (13,6 MB).

**Tiefe wie GTA (Projektinhaber, 25.11.2026, 13:46):** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“ – alle weiteren Pakete schlank (Regeln: `gamedesign-1125.md`, Nachtrag am Ende von Abschnitt 3). Geld und Wirtschaft I bleiben, wie sie sind („So lassen“, 13:48).

## Stand
| Paket | Lauf | Stand | Kern | Prüfung |
|---|---|---|---|---|
| 1 Geld | 1 (25.11., 11:30–12:12) | fertig, geprüft; Lauf 4: Buchung `buche_schwarz` dazu | `src/k3/geld.js` | `test/k3-geld.cjs` 17/17, 37 Gegenproben; `test/k3-geld-welt.cjs` |
| 2 Wirtschaft I | 2 (25.11., 12:13–13:26) | fertig, geprüft | `src/k3/wirtschaft.js` | `test/k3-wirtschaft.cjs` 17/17, 53 Gegenproben; `test/k3-wirtschaft-welt.cjs` |
| 2b Lieferwagen | 3 (25.11., 15:18–16:39) | fertig, geprüft | `src/k3/lieferwagen.js` | `test/k3-lieferwagen.cjs` 10/10, 23 Gegenproben; `test/k3-lieferwagen-welt.cjs` |
| 3 Wirtschaft II (Betriebe) | 4 (25.11., 18:18–19:47) | fertig, geprüft | `src/k3/betriebe.js` | `test/k3-betriebe.cjs` 10/10, 52 Gegenproben (Mutationen in `test/k3-betriebe-mutationen.cjs`, Ergebnis `art/karte3/betriebe-test.txt`); `test/k3-betriebe-welt.cjs` |
| 4 NPC I (Leute reagieren) | 5 (25.11., 21:18–22:36) | fertig, geprüft | `src/k3/npc.js` (Daten `tools/karte3/npc_daten.py` → `art/karte3/npc-daten.json`) | `test/k3-npc.cjs` 10/10, 40 Gegenproben (`test/k3-npc-mutationen.cjs`, Ergebnis `art/karte3/npc-test.txt`); `test/k3-npc-welt.cjs` |

- claude/karte3: keine neuen Commits seit dem Abzweig (geprüft 25.11., 21:18), nichts zusammenzuführen.

### Paket 4 NPC I in Kürze (Bauzettel `docs/plan/bauzettel-npc-gd.md`, Fassung 2)
- **Wahrnehmen:** Die Läufer (`fuss.js`, unverändert) sehen ein Ereignis bis zur Sichtweite seiner Art, ±100° um die Gehrichtung und nur ohne Hauswand dazwischen (Grundrisse aus `haeuser.json`), nachts × 0,6; sie hören es bis zur Hörweite, durch Wände halb so weit. Ereignisse: Überfall am Laden (Punkt vor der Ladentür), Schutzgeld, Überfall auf den Spieler, Streit und Gefahr (Probe), Panik.
- **Typ:** Gruppe der Gegend zur Uhrzeit (Belegung San Andreas) → Angst, Jähzorn, Gesetzestreue nach GTA Vice City `pedstats.dat` (±15), Alter aus den Benannten; Alte ängstlicher, mischen sich nie ein.
- **Reaktion:** ignorieren, schauen (2–4 s), gaffen (15–40 s, Blick zum Ort), fliehen (8–15 s, 3,5–5 m/s, weg vom Ort, nah am Ort manchmal in einen offenen Laden), Polizei rufen (60 s zügig weg, wird Zeuge, Ereignis `zeuge_will_melden` für Paket 6), einmischen (hin bis 5 m, 20 s stehen). Stärkere Ereignisse unterbrechen schwächere; danach Alltag. Wer flieht, gibt einmal „Panik“ weiter.
- **Auto des Spielers:** wer es kommen sieht oder hört, macht einen Schritt zur Seite (bis 1 m neben seiner Linie), auch Gaffer; vorbei, langsam, wegfahrend, Sprung: nichts.
- **Zeugen:** je Verbrechen alle Wahrnehmenden (sah/hörte, Abstand, Beschreibung nur gesehen und bis 25 m), ein Spieltag lang.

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

## Gemessen (Prüfung NPC I, 25.11.2026)
- Wahrnehmung: in 334 Ereignissen an 5 Stellen × 3 Uhrzeiten für jeden Läufer selbst nachgerechnet – 0 reagierten, ohne wahrnehmen zu können, 0 fehlten.
- Langlauf (alle Typen gemischt, 5 Stellen × 3 Uhrzeiten): beim Überfall am Laden fliehen 46 % der Wahrnehmenden, 22 % rufen die Polizei, 18 % schauen, 8 % gaffen, 3 % mischen sich ein; beim Streit ignorieren 33 %, schauen 18 %, gaffen 16 %, mischen sich ein 19 %, fliehen 10 %; bei „Gefahr“ fliehen 38 %, schauen 42 %.
- Überfall, ängstlicher und gesetzestreuer Typ: fliehen 58 %, Polizei rufen 23 %, einmischen 0 %; jähzorniger und mutiger Typ: einmischen 8 %, fliehen 24 %, melden 25 %.
- Streit mit mindestens 3 Sehenden (436 Fälle, im Mittel 4,3 Sehende): in 89 % mischt sich mindestens einer ein (Philpot 2019: 91 % aller Konflikte).
- Auto mit 50 km/h auf einen Läufer zu: er weicht bei 14,5 m aus, von 0,6 auf 2,1 m neben der Bahn; von hinten erst ab 11 m (gehört).
- Flucht an einer offenen Ladentür hinein 34 % (Ziel 40 %), an Wohnhaustüren nie.
- Dichte der Läufer (Hauptspiel): an der belebtesten Stelle am Markt im Schnitt 1,4 Läufer je 15-m-Feld – große Zuschauermengen gibt es heute kaum.
- Zweiter Prüfer: 27 Befunde, 10 grüne Fehlervarianten – behoben oder unten als Frage; danach 40 von 40 Gegenproben rot. Neuer Fehler **F68** (Gegenproben zählten, obwohl der verfälschte Kern nicht lud).

## Probe-Spieldatei bauen und prüfen
- Bauen: `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/gd-arb --aus dist/der-block-karte3-probe-gamedesign.html` (rund 30 s; `wirtschaft_daten.py` nur, wenn Bevölkerung oder Läden neu sind).
- Prüfen: `node test/k3-geld.cjs` (5 s); `node test/k3-wirtschaft.cjs` (rund 6 min); `node test/k3-lieferwagen.cjs --ohne-gegenproben` (rund 35 s); `node test/k3-betriebe.cjs --ohne-gegenproben` (rund 25 s; mit Gegenproben rund 25 min, im Hintergrund); `node test/k3-npc.cjs --ohne-gegenproben` (rund 35 s; mit Gegenproben rund 15 min, im Hintergrund); aus einem Arbeitsordner `node test/k3-geld-welt.cjs`, `k3-wirtschaft-welt.cjs`, `k3-lieferwagen-welt.cjs`, `k3-betriebe-welt.cjs`, `k3-npc-welt.cjs` (alle ok, 25.11., Lauf 5).

## Was der Projektinhaber ansehen soll (Probe-Spieldatei, H → „Neu zum Testen“)
- **„Test: Leute – Markt (Streit, Gefahr)“** – warten, bis Leute nah sind, dann Entwickler-Menü „Leute (Probe)“ → „Streit hier (laut)“: Kästchen über den Köpfen (gelb schaut/gafft, orange mischt sich ein, rot flieht, blau ruft Polizei); dann „Gefahr hier“: die meisten fliehen, Panik steckt an. Zettel rechts: was gerade los ist und die Werte des nächsten Läufers (Gruppe, Angst, Jähzorn, Gesetz).
- **„Test: Leute – Überfall mit Zeugen (Kiosk)“** – „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“; danach zeigt der Zettel die Zeugen (sahen es, können dich beschreiben, wollen melden).
- **„Test: Leute – Auto auf Leute zu“** – einsteigen (F), mit 20–50 km/h auf Leute auf dem Gehweg zu: sie springen auf die andere Seite des Gehwegs.
- Worauf achten: Fühlen sich die Anteile richtig an (beim Überfall flieht knapp jeder Zweite, jeder Fünfte ruft die Polizei, kaum einer mischt sich ein)? Mischen sich bei einem Streit zu viele ein (jeder Fünfte, der es wahrnimmt)? Reicht der Schritt zur Seite (1 m) oder soll ein Hechtsprung her?
- **„Test: Betriebe – Kiosk“** – Entwickler-Menü „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“: Zettel links zählt herunter, Beute blendet als Bargeld ein (Portemonnaie P: schwarz). Dann „Schutzgeld fordern“, „1 Spielwoche vorspulen“, „Schutzgeld abholen“.
- **„Test: Betriebe – Kneipe“** – im Menü „Geld (Probe)“ sauberes Geld dazu, dann „Betrieb kaufen“, „1 000 DM Schwarzgeld einlegen“, ein paar Tage vorspulen, „Einnahmen abholen“.
- **„Test: Betriebe – Supermarkt (Kette)“** – Überfall bringt höchstens 5 000 DM; kaufen und Schutzgeld gehen nicht; „Pleite erzwingen“ zeigt „ZU VERMIETEN“.
- Worauf achten: Fühlt sich die Beute richtig an (Kiosk mittags rund 800–1 100 DM)? Sind 250 DM Schutzgeld je Woche richtig? Gemessen (26 Wochen, jede Woche abgeholt, je 8 Läden): von 8 Kiosken ging einer pleite (L030, der auch ohne Schutzgeld pleitegeht), von 8 Kneipen keine, von 8 Imbissen zwei; je Laden rund 6 000 DM im halben Jahr – Schutzgeld schadet also kaum. Passt der Weg „sauberes Geld → Betrieb kaufen → waschen“?
- Weiter offen zum Ansehen aus Lauf 1–3: „Test: Lieferung – Transporter (kiosk)“, „Test: Lieferung – Lkw (getraenke)“, „Test: Geld – …“ (drei), „Test: Wirtschaft – …“ (drei).
- Alles Sichtbare ist Platzhalter (Kästen, Zettel, Schild); Aussehen, Namen und Bedienung legt der Projektinhaber fest.

## Offen / Fragen für den Schlussbericht
- **NPC I:** (1) „Einmischen“ ist hingehen und stehen – soll es beruhigen, trennen, schimpfen sein (Sprüche vom Projektinhaber), beim Überfall auch angreifen (Kampf später)? (2) „Jung“ wirkt noch nicht; Alter hängt nicht an der Uhrzeit. (3) Ausweichen höchstens 1 m neben der Gehweglinie – Gehwege haben in den Daten keine Breite, ob dort Platz ist, ist nicht gemessen. (4) Zuschauer sind selten (Läufer-Dichte des Hauptspiels) – mehr Läufer an Plätzen und vor Läden? (5) Ladenpersonal (Benannte drinnen) als Zeuge eines Überfalls – Paket 6? (6) Wer durch eine Tür flieht, ist danach weg (Paket 5 könnte ihn als Benannten wiederkommen lassen).
- **Betriebe:** (1) „Überfall leert die Kasse“ – hier nur der Tresen (höchstens 5 000 DM), das Geschäftsgeld bleibt; soll ein Überfall den Laden stärker treffen (ganze Kasse, dann eher Pleite)? (2) Preise eigener Betriebe sind hoch (Kneipe 270 000 DM, eine Bäckerei hätte 875 800 DM gekostet), weil Wirtschaft I hohe Spannen hat – Preise deckeln oder Wirtschaft I nachjustieren? (3) Kauf nur mit sauberem Geld: ohne Jobs (später) kommt sauberes Geld heute nur über den Entwickler-Knopf – so gewollt („erst arbeiten, dann kaufen“)? (4) Bank-, Post- und Gewerbe-Überfall als eigener Heist später? Tankstellen-Pächter erpressbar? (5) Verkauf des eigenen Betriebs, Leerstand selbst pachten, Personal und Preise im eigenen Laden? (6) Schutzgeld „groß“ (1 000 DM) trifft heute keinen Einzelladen.
- **Lieferwagen:** Halten in zweiter Reihe; Ladezonen oder Rampen (L019, L031, L032 ohne Lkw); getrennte Lieferanten je Ware; Bäckerei früher (5–7 Uhr); Ausparken springt 2 m zur Spur.
- **Befund Verkehr (für den Verkehr-/Fahren-Chat):** Lkw-Rechteck schwenkt beim Abbiegen mit dem Heck zum Bordstein und streift Geparkte nahe der Kreuzung.
- **Anzeige des Geldes:** Änderung, neuer Stand oder beides? (jetzt: Bargeld beides, Konto nur die Änderung)
- **Zahl der Banken und Läden:** rund 30 Bankstellen nach Quellen, die Karte hat 3 Banken und 1 Post; Kaufkraft übersteigt die Läden der Karte (49,9 Mio. DM in 3 Monaten nach auswärts) – mehr Läden im Generator oder so lassen?
- **Kinder im Haushalt:** Schüler und „zu Hause“ zahlen keine Miete (Haushalt) – so gewollt?
- Annahmen ohne Quelle (in den Bauzetteln mit **A** markiert).

## Nächstes Paket
**Paket 5 – NPC II** (schlank nach dem Nachtrag 13:46): Beförderung Namenloser zu Benannten (Zeugen aus `npc.zeugen`, Angesprochene, Beraubte), Erinnerung der Benannten (mag / mag nicht, letzter Vorfall), Gerüchte als Zahl je Viertel, Ansprechen / Bedrohen / Bestechen als einfache Wahl (Sätze als Platzhalter), Leute untereinander; Benannte sichtbar. Hängt an `src/k3/npc.js` (Zeugenliste, Ereignis `zeuge_will_melden`, Profil je Läufer) und `src/k3/leute.js`. Danach Paket 6 (Polizei I: Zeuge geht melden).

## Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65) in einer eigenen Datei, je Regel mindestens eine; höchstens 2 gleichzeitig laufen lassen.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung (Lauf 3: 5 von 8 grün, Lauf 4: 9 grün, danach 0).
3. **Werte, gegen die der Test misst, stehen in einer eigenen Tabelle des Tests** (F66); wird eine Prüfung rot, zuerst die Fälle ausgeben und die Ursache im Kern suchen, nie die Grenze verschieben.
4. Neue Kommentare nur auf eigene Zeile (F59).
5. Szenen im Verkehr: erst messen, wie lange die Anfahrt wirklich dauert (Median/90 %), dann den Vorlauf setzen.
7. **Ein Kern holt Abhängigkeiten über Übergaben, nicht über Pfade; eine Gegenprobe zählt nur, wenn der verfälschte Kern lädt** (F68). Der Test zeigt je Mutation, welche Prüfung rot wurde.
6. **Jede Regel auch am Spielstart (Tag 0) und am größten Fall der Daten prüfen; Grenzen auf beiden Seiten knapp; Langläufe über mindestens zwei volle Kreisläufe** (F67). Der Ladetest der Probe-Spieldatei startet am Tag 0 und findet so, was der Node-Test ab Tag 7 nicht sieht.

## Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft |
| 2 | 25.11., 12:13–13:26 | 2 Wirtschaft I | fertig ohne sichtbare Lkw (→ 2b), geprüft |
| 3 | 25.11., 15:18–16:39 | 2b Lieferwagen | fertig, geprüft (10/10, 23 Gegenproben, Ladetest) |
| 4 | 25.11., 18:18–19:47 | 3 Wirtschaft II (Betriebe) | fertig, geprüft (10/10, 52 Gegenproben, Ladetest) |
| 5 | 25.11., 21:18–22:36 | 4 NPC I (Leute reagieren) | fertig, geprüft (10/10, 40 Gegenproben, Ladetest) |
