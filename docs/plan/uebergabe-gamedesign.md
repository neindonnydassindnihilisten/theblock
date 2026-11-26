# THE BLOCK – Übergabe der Gamedesign-Läufe (Fassung 7, 26.11.2026, nach Lauf 7)

Zweig `claude/gamedesign` (nie `claude/karte3` oder `main`). Plan, Entscheidungen und Regeln der Läufe: `docs/plan/gamedesign-1125.md` (eigene Wahlen in Abschnitt 3, „Wahlen Lauf 1/2/3/4/5/6/7“). Sperre: `docs/plan/auto-lauf.json`. Hauptspieldatei `dist/der-block-karte3.html` bleibt unverändert (derselbe Bauweg ohne `GAMEDESIGN=1` ergibt sie byte-gleich – nachgemessen 26.11., Lauf 7, md5 da3b6c53…); alles Neue steckt in der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` (16,5 MB; Polizei I braucht nur rund 10 KB Orte).

**Tiefe wie GTA (Projektinhaber, 25.11.2026, 13:46):** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel, keep in mind“ – alle weiteren Pakete schlank (Regeln: `gamedesign-1125.md`, Nachtrag am Ende von Abschnitt 3). Geld und Wirtschaft I bleiben, wie sie sind („So lassen“, 13:48).

## Stand
| Paket | Lauf | Stand | Kern | Prüfung |
|---|---|---|---|---|
| 1 Geld | 1 (25.11., 11:30–12:12) | fertig, geprüft; Lauf 4: Buchung `buche_schwarz` dazu | `src/k3/geld.js` | `test/k3-geld.cjs` 17/17, 37 Gegenproben; `test/k3-geld-welt.cjs` |
| 2 Wirtschaft I | 2 (25.11., 12:13–13:26) | fertig, geprüft | `src/k3/wirtschaft.js` | `test/k3-wirtschaft.cjs` 17/17, 53 Gegenproben; `test/k3-wirtschaft-welt.cjs` |
| 2b Lieferwagen | 3 (25.11., 15:18–16:39) | fertig, geprüft | `src/k3/lieferwagen.js` | `test/k3-lieferwagen.cjs` 10/10, 23 Gegenproben; `test/k3-lieferwagen-welt.cjs` |
| 3 Wirtschaft II (Betriebe) | 4 (25.11., 18:18–19:47) | fertig, geprüft | `src/k3/betriebe.js` | `test/k3-betriebe.cjs` 10/10, 52 Gegenproben (Mutationen in `test/k3-betriebe-mutationen.cjs`, Ergebnis `art/karte3/betriebe-test.txt`); `test/k3-betriebe-welt.cjs` |
| 4 NPC I (Leute reagieren) | 5 (25.11., 21:18–22:36) | fertig, geprüft; Lauf 6: zwei Ereignisarten, Opfer kein Zeuge, Frage „schweigt er?“ | `src/k3/npc.js` (Daten `tools/karte3/npc_daten.py` → `art/karte3/npc-daten.json`) | `test/k3-npc.cjs` 10/10, 40 Gegenproben (`test/k3-npc-mutationen.cjs`, Ergebnis `art/karte3/npc-test.txt`); `test/k3-npc-welt.cjs` |
| 5 NPC II (merken, Gerüchte, ansprechen, Benannte) | 6 (26.11., 00:17–01:31) | fertig, geprüft | `src/k3/npc2.js` (Daten `tools/karte3/npc2_daten.py` → `art/karte3/npc2-daten.json`) | `test/k3-npc2.cjs` 10/10, 56 Gegenproben (`test/k3-npc2-mutationen.cjs`, Ergebnis `art/karte3/npc2-test.txt`); `test/k3-npc2-welt.cjs` |
| 6 Polizei I (melden, Stufen, Streifen, Suche, Beschreibung) | 7 (26.11., 03:18–04:36) | fertig, geprüft | `src/k3/polizei.js` (Orte `tools/karte3/polizei_daten.py` → `art/karte3/polizei-daten.json`) | `test/k3-polizei.cjs` 10/10, 73 Gegenproben (`test/k3-polizei-mutationen.cjs`, Ergebnis `art/karte3/polizei-test.txt`); `test/k3-polizei-welt.cjs` |

- claude/karte3: keine neuen Commits seit dem Abzweig (geprüft 26.11., 03:19), nichts zusammenzuführen.

### Paket 6 Polizei I in Kürze (Bauzettel `docs/plan/bauzettel-polizei-gd.md`, Fassung 2)
- **Orte:** 162 Telefonzellen auf dem Gehwegnetz (eine je 510 Einwohner wie die Telekom Mitte der 90er; dort, wo viele wohnen, dazu Post und Markt), eine Wache (Haus am Ort „Wache“ der Karte, Bahnhofsviertel). Jede Zelle hat einen Platz.
- **Melden:** Wer laut NPC I / NPC II die Polizei rufen will, geht zu Fuß (mindestens 1,8 m/s) auf kürzestem Weg zur nächsten Zelle oder Wache und telefoniert 2 Spielminuten – erst dann gibt es eine Meldung. Außer Sicht rechnet der Kern den Rest als Zahl. Trifft er unterwegs eine Streife (bis 30 m), meldet er dort. Ein überfallener Laden ruft nach 3 Spielminuten selbst an; Schutzgeld meldet niemand.
- **Verhindern:** Einschüchtern oder Bestechen (Leute II) bricht jede Meldung ab, auch am Telefon und außer Sicht. Aufhalten: bis 3 m bei ihm stehen – er bleibt stehen, ein Anruf beginnt danach von vorn; 15 Spielminuten am Stück → er gibt für heute auf. Vor dem Laden (bis 8 m) ruft das Personal nicht an. Wer flieht (NPC I), lässt die Zelle los.
- **Fahndung wie GTA 3:** Punkte je Tat einmal (Schwere; von der Polizei gesehen doppelt), Stufe 1/2/3 ab 1/6/12 Punkten, Sichtung +1 nach einer Lücke. Stufe 1: die nächste von 4 Streifen; Stufe 2: drei Streifen und nach 15 Spielminuten zwei Sperren (250–450 m, Haupt-/Sammelstraße); Stufe 3: nach 30 Spielminuten das SEK, das am letzten Ort bereitsteht.
- **Streifen auf dem Spurnetz:** Streife mit 8 m/s, Einsatz mit 1,2 × Straßentempo, 1 Spielminute Ausrücken; angekommen suchen sie Punkte im wachsenden Umkreis (40 m + 1 m je echter Sekunde) um den **letzten bekannten Ort** – die Polizei weiß nie, wo du bist, außer jemand meldet es oder sie sieht dich.
- **Sicht und Beschreibung:** erkennt dich bis 40 m (nachts 24 m) ohne Wand, wenn die Beschreibung passt (Kleidung zur Tatzeit, oder das Auto, wenn du darin sitzt); ohne Beschreibung nur bei einer Tat vor ihren Augen. Ende ohne Neues nach 20/40/60 Spielminuten (ab der letzten Meldung bzw. der Ankunft).
- Sichtbar in der Probe nur als **Marken auf der Fahrbahn** (blau Streife, rot Sperre, schwarz SEK), graue Säulen für Zellen, türkis über Meldern; keine Polizeiautos im Verkehr (`verkehr.js` unverändert).

### Paket 5 NPC II in Kürze (Bauzettel `docs/plan/bauzettel-npc2-gd.md`, Fassung 2)
- **Beförderung:** Wer Zeuge wird, wen du ansprichst, bedrohst, beraubst oder bestichst, wird Benannter (einmal je Läufer, höchstens 3 000): Wohnung in einem Hintergrund-Haus bis 300 m, Arbeit, Kneipe und Tagesplan von einem Vorbild aus seinem Viertel; der Plan gilt ab dem nächsten Spieltag. Profil (Angst, Jähzorn, Gesetz) bleibt.
- **Erinnerung:** eine Zahl `mag` (−100 bis 100, halbiert sich in 7 Spieltagen) und der letzte Vorfall. Nur wer dich erkennen kann (sah, bis 25 m), mag dich nach einer Tat weniger (−10 × Schwere); bedroht −40, beraubt −60, freundliches Gespräch +5 (einmal am Tag), Bestechung +10 / abgelehnt −10.
- **Freunde** (gleiche Arbeit, Kneipe, Wohnung; je Vierer, höchstens 9) erfahren es am nächsten Tag zur Hälfte; ein Freund bis 30 m in Sicht mischt sich ein.
- **Gerücht je Viertel** (0–100): +2 × Schwere je Sehendem (höchstens 20 je Tat); am nächsten Tag tragen es Benannte mit frischem Vorfall in die Viertel ihrer Wohnung, Arbeit und Kneipe; halbiert sich in 7 Tagen. Namenlose kennen dich dann vom Hörensagen (mag −20, Angst +10).
- **Wahl am nächsten Läufer bis 3 m:** Ansprechen (`[freundlich]`/`[knapp]`/`[abweisend]`, bei Groll weicht er aus), Bedrohen und Geld her (gibt nach – steht 4 s, flieht dann, schweigt 7 Tage –, flieht, stellt sich, ruft die Polizei), Bestechen (Schwelle nach Gesetzestreue und Schwere dessen, was er sah; nimmt er, schweigt er 14 Tage). Ein Schweigender ruft bei einer neuen Tat nicht die Polizei (NPC I fragt nach). Raub bringt Schwarzgeld aus seinem Haushalt (5–40 / 20–120 / 50–300 DM nach Schicht), danach ist die Tasche bis morgen leer.
- **Plaudern:** Läufer, die sich auf dem Gehweg begegnen, bleiben manchmal 8–20 s stehen (nie auf dem Übergang); eine Reaktion von NPC I beendet es.
- **Benannte sichtbar:** Wer laut Plan zu Fuß unterwegs, draußen (Grün) oder beim Treffen ist, erscheint außer Sicht als Läufer und geht zu seinem Ziel bzw. bleibt am Ort; endet der Abschnitt, geht er ungesehen ab. Drinnen nennt sie der Zettel vor dem Laden.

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

## Gemessen (Prüfung Polizei I, 26.11.2026)
- Melder: im Mittel 85 m bis zur nächsten Zelle (8 Startorte, 7 an einer Zelle, 1 an der Wache) – rund 47 echte Sekunden = 24 Spielminuten bis zum Anruf, dann 2 Spielminuten Gespräch; Gehzeit wie Weg ÷ 1,8 m/s (±8 %).
- Eintreffzeit (Meldung → erste Streife am Ort), 40 Einsätze zu 3/9/14/20 Uhr, Tag 0 dabei: Median 22,8 Spielminuten (10 % 12,0, 90 % 37,9); Fahrzeit genau wie die eigene Wegsuche des Tests (±5 %). Vergleich: Bochum 2014 15:20 min ab Alarmierung (echte Minuten; hier Spielminuten, siehe Fragen).
- Einheiten: 21 452 Lagen geprüft, alle auf einer Fahrbahn (höchstens 0,5 m neben der Spurlinie).
- Suche: 12 Fahndungen bis zum Ende verfolgt – letzter Ort fest, alle Suchziele im Umkreis, Ende 20 Spielminuten nach der Meldung bzw. Ankunft; auch mit dem Spieler 250 m daneben (andere Kleidung) sucht die Polizei am letzten Ort.
- Sicht: 30 Fälle (39/41 m am Tag, 23/25 m um 21 und 23 Uhr, Wand bei stehender und fahrender Einheit, Tat bei 25/33 m am Tag und 17/19 m nachts); erkannt spätestens nach 16 Runden (0,53 s).
- Ladetests der Probe-Spieldatei: `k3-polizei-welt.cjs` ok (Probelauf Seite = Node 1928996978; Überfall am Kiosk → Laden meldet, Stufe 1, Streife im Einsatz; Melder an der Zelle am Markt meldet), `k3-npc2-welt`, `k3-betriebe-welt`, `k3-wirtschaft-welt`, `k3-lieferwagen-welt` ok; `k3-geld-welt` kennt die neuen Punkte „Test: Polizei – …“ (Prüfkriterium unverändert, wie in Lauf 6). **`k3-npc-welt.cjs` ist rot** im Fall „Überfall am Kiosk“: bis 21:21 Uhr kommt niemand bis 20 m an den Spieler, der Überfall hat 0 Zeugen – **mit der Probe-Spieldatei aus Lauf 6 (Commit 7382d66) genau gleich** (gleiche Uhrzeit, gleiche Zahlen), also nicht durch Polizei I; in Lauf 6 als ok gemeldet. Ursache offen (Vorbedingung F69 wartet bis 900 Schritte, dann geht der Test trotzdem weiter) – nächster Lauf: Vorbedingung als Fehler „Fall leer“ werten und eine belebtere Stelle oder Uhrzeit wählen.
- Zweiter Prüfer: 33 eigene Fehlervarianten, **26 grün** – alle behoben (Prüfung erweitert, 31 neue Gegenproben), danach 73 von 73 rot. Neuer Fehler **F70** (Prüfung nur einseitig, nur Ruhezustände, Spieler immer fern).

## Gemessen (Prüfung NPC II, 26.11.2026)
- Überfall an der belebtesten Stelle am Markt (faktor 3): 3 Zeugen → 3 Beförderte, keiner ohne Kontakt (105 Läufer); Gerücht in der Altstadt 18, sonst 0; am nächsten Tag in 2 Viertel getragen; nach 7 Tagen die Hälfte.
- Ansprechen, mag +50, jähzornig: freundlich rund 72 %; mag −60, ängstlich: abweisend 56 %, ausweichen 25 %. Bedrohen, ängstlich: nachgeben 62 %, fliehen 23 %, melden 12 %; mutig und jähzornig (Geld her): stellt sich 61 %.
- Raub: 327 Raube mit Nachgeben über drei Gegenden (einfach 221, arm 91, wohlhabend 15), Beute immer im Rahmen und genau aus dem Haushalt; Bestechen 300 Fälle genau nach der Schwelle; Geld-Prüfung 0.
- Plaudern: im Mittel 3,7 % der Läufer am Markt (`p_fremd` 0,06 → 7,7 %, 0,04 → 7,0 %, 0,02 → 5,5 %, 0,01 → 3,7 %).
- Benannte sichtbar: am belebtesten Grün (G:38) 15–17 Uhr 10 Auftritte in 2 Spielstunden, höchstens 7 zugleich; in der ganzen Stadt sind zu jeder Stunde nur 0–21 Benannte zu Fuß unterwegs.
- Freunde: im Mittel 5,5 je Benanntem, höchstens 9.
- Probe-Spieldatei: Benannte zählen bei der Zahl der Läufer um den Spieler mit (sie sind Leute auf der Straße); am Markt um 15 Uhr sind bis 8 der rund 36 Läufer Benannte, die Namenlosen in der Nähe also etwas weniger. Die Ladetests NPC I und Geld warteten bzw. zählten deshalb falsch: NPC I wartet jetzt bis 900 s auf Zuschauer und vor dem Kiosk-Überfall auf jemanden bis 20 m (Vorbedingung, F69), Geld kennt die neuen Punkte „Test: Leute II – …“ – beide wieder ok, die Prüfkriterien sind unverändert.
- Zweiter Prüfer: 24 Befunde, 15 von 18 eigenen Fehlervarianten grün – behoben oder unten als Frage; danach 56 von 56 Gegenproben rot. Neuer Fehler **F69** (Vorher-Stand als Verweis, verworfene Ereignisse, leere Fälle).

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
- Prüfen: `node test/k3-geld.cjs` (5 s); `node test/k3-wirtschaft.cjs` (rund 6 min); `node test/k3-lieferwagen.cjs --ohne-gegenproben` (rund 35 s); `node test/k3-betriebe.cjs --ohne-gegenproben` (rund 25 s; mit Gegenproben rund 25 min, im Hintergrund); `node test/k3-npc.cjs --ohne-gegenproben` (rund 35 s; mit Gegenproben rund 15 min, im Hintergrund); `node test/k3-npc2.cjs --ohne-gegenproben` (rund 10 s; mit Gegenproben rund 7 min); `node test/k3-polizei.cjs --ohne-gegenproben` (rund 45 s; mit Gegenproben rund 25 min, im Hintergrund); aus einem Arbeitsordner `node test/k3-geld-welt.cjs`, `k3-wirtschaft-welt.cjs`, `k3-lieferwagen-welt.cjs`, `k3-betriebe-welt.cjs`, `k3-npc-welt.cjs`, `k3-npc2-welt.cjs`, `k3-polizei-welt.cjs` (Stand siehe Abschnitt „Läufe“).

## Was der Projektinhaber ansehen soll (Probe-Spieldatei, H → „Neu zum Testen“)
- **„Test: Polizei – Überfall am Kiosk (Zeugen melden)“** – „Betriebe (Probe)“ → „Überfall (7 s hierbleiben)“, dann weggehen: Zeugen (türkis) gehen zur nächsten Zelle (graue Säule), der Laden ruft nach 3 Spielminuten an, eine Streife (blaue Marke) kommt mit Blaulicht und sucht um den Tatort. Zettel links unten: Stufe, Punkte, letzter Ort, Beschreibung, Melder, Einheiten. Probier: einem Melder folgen und neben ihm stehen bleiben (er bleibt stehen); ihn unter „Leute II“ bedrohen (er schweigt); im Menü „Polizei (Probe)“ die Kleidung wechseln und an einer Streife vorbeigehen („Streife hierher“).
- **„Test: Polizei – Telefonzelle am Markt“** – „Leute (Probe)“ → „Streit hier“ oder „Leute II“ → „Bedrohen“: wer die Polizei ruft, kommt meist zu dieser Zelle; ist sie besetzt, wartet der Nächste.
- **„Test: Polizei – Wache“** – wer hier näher ist als an einer Zelle, geht durch die Tür der Wache.
- Worauf achten: Ist die Zeit bis zur Meldung (rund 50 echte Sekunden) und bis zur Streife (noch einmal rund 45 echte Sekunden) zu lang oder richtig für „Flucht vom Tatort ist möglich“? Reicht 40 m zum Erkennen? Fühlt sich „Kleidung wechseln und vorbeigehen“ richtig an?

- **„Test: Leute II – Markt (ansprechen, bedrohen, bestechen)“** – warten, bis jemand bis 3 m herankommt, dann Entwickler-Menü „Leute II (Probe)“ → Ansprechen / Bedrohen / Geld her / Bestechen 20–100 DM. Der Zettel rechts unten zeigt, wer er jetzt ist (Benannter N…, Vorbild, ab wann sein Plan gilt), was er von dir hält und das Gerücht im Viertel. Danach „Betriebe (Probe)“ → Überfall am Kiosk: Zeugen werden Benannte, das Gerücht steigt; „1 Spieltag vorspulen“ trägt es in andere Viertel.
- **„Test: Leute II – Benannte im Grün (15 Uhr)“** – im Menü „Uhr auf 15:00“: Benannte kommen außer Sicht dazu (weißes Kästchen) und gehen, wenn ihr Plan es sagt. Hellblaue Kästchen: Leute, die plaudern.
- Worauf achten: Sind die Antworten glaubhaft verteilt (ein Gegrollter weicht aus, ein Ängstlicher gibt nach)? Reicht „mag“ als eine Zahl? Plaudern zu oft oder zu selten (jeder 27. Läufer am Markt)? Sieht man Benannte zu selten, um sie wiederzuerkennen?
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
- **Polizei I:** (1) Polizeiwagen als Autos im Verkehr (mit Blaulicht, Vorfahrt) statt Marken – dazu muss `verkehr.js` etwas lernen (Verkehr-/Fahren-Chat)? (2) Zeitmaß: Melder und Streifen bewegen sich in echten Sekunden, Fristen laufen in Spielzeit (1 s = 30 Spielsekunden) – eine Meldung dauert so rund 25 Spielminuten, die Streife rund 23 Spielminuten; so lassen (GTA-Gefühl: knapp eine Minute bis die Polizei da ist) oder Melder und Streife „schneller“ rechnen? (3) Nur eine Wache für 82 592 Einwohner (Karte); mehr Reviere? Ist das Haus am Ort „Wache“ wirklich als Wache gemeint? (4) Zelle besetzt: der Nächste wartet, statt zur nächsten freien zu gehen. (5) Handys 1996 (wenige Geschäftsleute) – sollen manche sofort anrufen können? (6) Ein Zeuge, der in einen Laden flieht, ruft von drinnen an (Annahme: Laden hat Telefon). (7) Laden-Regel „ruft nicht an, solange der Täter davor steht“ ist eine Spielregel. (8) Rolle des SEK (steht bereit, Zugriff kommt mit Paket 7?). (9) Polizei je Schicht des Viertels (alte Idee) verworfen – so lassen?
- **NPC II:** (1) Raub nimmt das Geld aus dem Haushalt (`hh:<Haus>`) statt aus einer eigenen Tasche je Person – eigene Tasche (ein Topf mehr je Beförderten)? (2) Benannte sind auf der Straße selten (3 % der Einwohner, meist drinnen); soll man Beförderte gezielt wiedertreffen (z. B. sie öfter vor ihrem Haus zeigen)? (3) „Aus den Zahlen seines Hauses“ heißt hier Wohnung und Schicht vom Haus, Arbeit und Plan von einem Vorbild im Viertel; für die 285 wohlhabenden Häuser gibt es kein Vorbild dieser Schicht – wohlhabende Benannte anlegen? (4) Tiefe: „kennt dein Gesicht“, Hörensagen und Deckel beim Gerücht gehen etwas über „mag / mag nicht, letzter Vorfall“ hinaus – so lassen? (5) Wirkung der Erinnerung auf Preise und Läden ist nicht gebaut. (6) Sätze für Ansprechen, Bedrohen, Bestechen (Platzhalter `[freundlich]` …) vom Projektinhaber.
- **NPC I:** (1) „Einmischen“ ist hingehen und stehen – soll es beruhigen, trennen, schimpfen sein (Sprüche vom Projektinhaber), beim Überfall auch angreifen (Kampf später)? (2) „Jung“ wirkt noch nicht; Alter hängt nicht an der Uhrzeit. (3) Ausweichen höchstens 1 m neben der Gehweglinie – Gehwege haben in den Daten keine Breite, ob dort Platz ist, ist nicht gemessen. (4) Zuschauer sind selten (Läufer-Dichte des Hauptspiels) – mehr Läufer an Plätzen und vor Läden? (5) Ladenpersonal (Benannte drinnen) als Zeuge eines Überfalls – Paket 6? (6) Wer durch eine Tür flieht, ist danach weg (Paket 5 könnte ihn als Benannten wiederkommen lassen).
- **Betriebe:** (1) „Überfall leert die Kasse“ – hier nur der Tresen (höchstens 5 000 DM), das Geschäftsgeld bleibt; soll ein Überfall den Laden stärker treffen (ganze Kasse, dann eher Pleite)? (2) Preise eigener Betriebe sind hoch (Kneipe 270 000 DM, eine Bäckerei hätte 875 800 DM gekostet), weil Wirtschaft I hohe Spannen hat – Preise deckeln oder Wirtschaft I nachjustieren? (3) Kauf nur mit sauberem Geld: ohne Jobs (später) kommt sauberes Geld heute nur über den Entwickler-Knopf – so gewollt („erst arbeiten, dann kaufen“)? (4) Bank-, Post- und Gewerbe-Überfall als eigener Heist später? Tankstellen-Pächter erpressbar? (5) Verkauf des eigenen Betriebs, Leerstand selbst pachten, Personal und Preise im eigenen Laden? (6) Schutzgeld „groß“ (1 000 DM) trifft heute keinen Einzelladen.
- **Lieferwagen:** Halten in zweiter Reihe; Ladezonen oder Rampen (L019, L031, L032 ohne Lkw); getrennte Lieferanten je Ware; Bäckerei früher (5–7 Uhr); Ausparken springt 2 m zur Spur.
- **Befund Verkehr (für den Verkehr-/Fahren-Chat):** Lkw-Rechteck schwenkt beim Abbiegen mit dem Heck zum Bordstein und streift Geparkte nahe der Kreuzung.
- **Anzeige des Geldes:** Änderung, neuer Stand oder beides? (jetzt: Bargeld beides, Konto nur die Änderung)
- **Zahl der Banken und Läden:** rund 30 Bankstellen nach Quellen, die Karte hat 3 Banken und 1 Post; Kaufkraft übersteigt die Läden der Karte (49,9 Mio. DM in 3 Monaten nach auswärts) – mehr Läden im Generator oder so lassen?
- **Kinder im Haushalt:** Schüler und „zu Hause“ zahlen keine Miete (Haushalt) – so gewollt?
- Annahmen ohne Quelle (in den Bauzetteln mit **A** markiert).

## Nächstes Paket
**Paket 7 – Polizei II** (schlank nach dem Nachtrag 13:46): Loswerden (Kleidung wechseln – Merkmal `kleidung`, Auto wechseln/Lackierer – Merkmal `auto`, Untertauchen in Wohnung/Versteck, Uniform), Festnahme (Einheit bis wenige Meter, Spieler in Sicht), Wache, Kaution oder bis morgen sitzen, Waffen und Ware aus einem Platzhalter-Inventar eingezogen; Schnittstellen aus Polizei I: `fahndung` (Stufe, letzter Ort, Beschreibung), `einheiten`, `merkmale()`, Ereignisse `fahndung_stufe`, `fahndung_ende`, `gesichtet`, `ende()`. Danach Paket 8 (ÖPNV I).

**Erledigt in Lauf 7: Paket 6 – Polizei I** (schlank nach dem Nachtrag 13:46): Zeuge geht melden (Telefonzellen und Wache als Orte nach Vorbild, z. B. Reviere je Einwohner 1996), wer ihn aufhält oder einschüchtert, verhindert die Meldung (`npc2.schweigt(id)`, Zeugen-Einträge `will_melden`, Ereignis `zeuge_will_melden` aus NPC I und NPC II), Stufen wie GTA mit „Zeuge muss melden“, Streifen auf dem Spurnetz, Suche am letzten bekannten Ort, Beschreibung (`beschreibung` der Zeugen, `kennt` der Benannten). Danach Paket 7 (Polizei II: loswerden, Festnahme).

## Regeln, die sich bewährt haben (für die nächsten Läufe)
1. Gegenproben als **Mutationen des Kerns** (F65) in einer eigenen Datei, je Regel mindestens eine; höchstens 2 gleichzeitig laufen lassen.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung (Lauf 3: 5 von 8 grün, Lauf 4: 9 grün, danach 0).
3. **Werte, gegen die der Test misst, stehen in einer eigenen Tabelle des Tests** (F66); wird eine Prüfung rot, zuerst die Fälle ausgeben und die Ursache im Kern suchen, nie die Grenze verschieben.
4. Neue Kommentare nur auf eigene Zeile (F59).
5. Szenen im Verkehr: erst messen, wie lange die Anfahrt wirklich dauert (Median/90 %), dann den Vorlauf setzen.
7. **Ein Kern holt Abhängigkeiten über Übergaben, nicht über Pfade; eine Gegenprobe zählt nur, wenn der verfälschte Kern lädt** (F68). Der Test zeigt je Mutation, welche Prüfung rot wurde.
8. **Vorher-Werte als Zahl kopieren, nicht als Verweis; wer in einer Schleife viele Ereignisse auslöst, nimmt eine eigene Welt (Grenze 200 je Spielminute); jeder Fall prüft zuerst, dass er etwas enthält** (F69). Wo die Welt keine Zeugen sicher liefert, die Liste bauen und über die Schnittstelle des Kerns geben (`verarbeite`).
9. **Zeitregeln mit Ober- und Untergrenze, Sichtregeln in allen Zuständen der Beobachter, Grenzen beidseitig, „nie passieren darf“ mit dem Spieler nah aber unsichtbar prüfen** (F70).
6. **Jede Regel auch am Spielstart (Tag 0) und am größten Fall der Daten prüfen; Grenzen auf beiden Seiten knapp; Langläufe über mindestens zwei volle Kreisläufe** (F67). Der Ladetest der Probe-Spieldatei startet am Tag 0 und findet so, was der Node-Test ab Tag 7 nicht sieht.

## Läufe
| Lauf | Zeit | Paket | Ergebnis |
|---|---|---|---|
| 1 | 25.11., 11:30–12:12 | 1 Geld | fertig, geprüft |
| 2 | 25.11., 12:13–13:26 | 2 Wirtschaft I | fertig ohne sichtbare Lkw (→ 2b), geprüft |
| 3 | 25.11., 15:18–16:39 | 2b Lieferwagen | fertig, geprüft (10/10, 23 Gegenproben, Ladetest) |
| 4 | 25.11., 18:18–19:47 | 3 Wirtschaft II (Betriebe) | fertig, geprüft (10/10, 52 Gegenproben, Ladetest) |
| 5 | 25.11., 21:18–22:36 | 4 NPC I (Leute reagieren) | fertig, geprüft (10/10, 40 Gegenproben, Ladetest) |
| 6 | 26.11., 00:17–01:31 | 5 NPC II (merken, Gerüchte, ansprechen, Benannte) | fertig, geprüft (10/10, 56 Gegenproben, Ladetest) |
| 7 | 26.11., 03:18–04:36 | 6 Polizei I (melden, Stufen, Streifen, Suche, Beschreibung) | fertig, geprüft (10/10, 73 Gegenproben, Ladetest) |
