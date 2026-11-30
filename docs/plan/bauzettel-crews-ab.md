# Bauzettel Crews und Reviere – zwei Crews, Respekt je Crew, ohne Sprühen (Ausbau-Lauf C 4, 29.11.2026) – Paket C5, Fassung 3

Fassung 2 (29.11.2026, nach dem zweiten Prüfer): Abschnitte 1, 4, 5 nachgezogen, Abschnitt 6 neu (Befunde und was daraus wurde). **Fassung 3 (29.11.2026, Lauf 8; Projektinhaber 29.11., 21:3x: „Etwas schwächer“): Faustschaden 3 statt 8 – Abschnitt 7.**

Auftrag 2026-11-29-1315-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Unterwelt: … Crews und Reviere“; Paket „C5 Crews und Reviere (zwei Crews: Meile und Hafenleute, Respekt je Crew; ohne Sprühen)“). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle. Namen, Farben, Bosse: Platzhalter (`entscheidungen.md`, Crews: „Namen, Farben, Bosse: Platzhalter, kommen vom Projektinhaber“).

## 1. Was gebaut wird
Ein Rechenkern `src/k3/crews.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach der Kampfreaktion, eigener Zufallsstrang `crews`). Abhängigkeiten nur als Übergabe (F68): Fußgänger `F`, NPC I `N`, Nahkampf `K`, Leben `L`, Polizei I `P`, Daten `D` (Reviere), Rückruf `im_auto()`.
1. **Zwei Crews** (Platzhalter `[Crew Meile]`, `[Crew Hafen]`) mit Revier aus ganzen Vierteln von Karte 3 (`art/karte3/lage.json`, Abschnitt `viertel`; Daten `art/karte3/crews-daten.json` aus `tools/karte3/crews_daten.py`):
   - `[Crew Meile]` – die Kiezgrößen von der Meile, „kommen aus dem Plattenbau“: Reviere „Hafenvorstadt mit der Meile“ und „Platte Ost“ (dort: „Revier der Kiezgrößen“, „Zuhause der Kiezgrößen“).
   - `[Crew Hafen]` – die Hafenleute: Reviere „Hafen West“ und „Stadthafen“ („Revier der Hafenleute“; Schmuggel über Kai und Speicher).
   - Die Brache bleibt „Ort ohne Macht“; alle übrigen Viertel gehören keiner Crew.
2. **Mitglieder:** Von den Läufern, die im Revier einer Crew zuerst gesehen werden, ist jeder zehnte (fest nach Nummer, `wuerfel(saat, 'crew-mitglied', nr)`) ein Mitglied dieser Crew; Alte nie, Benannte aus Leute II nie (sie haben Wohnung, Arbeit, Tagesplan). Mitglieder bekommen das Bandenprofil aus GTA 3 (Angst 20, Jähzorn 65, Gesetz 10; `re3-studie.md` 26) – in NPC I mischen sie sich eher ein und melden kaum. Die Zugehörigkeit gilt, solange der Läufer lebt und in der Blase ist (sie wandert mit ihm auch aus dem Revier hinaus). Jedes zweite Mitglied trägt eine Pistole (fest nach Nummer).
3. **Respekt je Crew** von −100 bis +100, am Anfang 0 – „am Anfang ignorieren sie den Spieler“. Was ihn ändert:
   - Spieler schlägt ein Mitglied (Ereignis `nahkampf_treffer`, je Opfer höchstens alle 20 s, gezählt ab dem letzten gezählten Schlag): −5; schießt eins an (`schuss_treffer`): −10; stirbt es (`person_tot`): dazu −15 (ein Toter durch Schuss kostet also −25).
   - Dabei bekommt die andere Crew +1 / +2 / dazu +3 („Feind meines Feindes“, **A**). Nur Ereignisse mit Auslöser Spieler zählen.
   - Schüsse des Spielers im Revier (Tat `schuesse` der Kampfreaktion, Ort im Revier): −2.
   - Mit der Zeit zurück zur 0: 2 Punkte je Spielstunde, in ganzen Punkten (1 Punkt je halbe Spielstunde; ein Sprung der Uhr zählt mit, Zurückstellen nicht; **A**; wie die „Provokation klingt ab“ in San Andreas, `re3-studie.md` 15).
   Jede Änderung durch eine Tat meldet `crew_respekt` (Crew, alt, neu, Grund); das Zurück zur 0 meldet nichts.
4. **Haltung der Crew aus dem Respekt:** über −20 „lässt dich“ (ignoriert); bis −20 „feindlich“: Mitglieder, die dich im **eigenen Revier** sehen (bis 25 m, ohne Wand), gehen auf dich zu und schlagen zu; bis −50 „Krieg“: Bewaffnete schießen dazu bis 30 m. Ab +20 „mag dich“ (in C5 ohne Folgen; Aufträge der Crews kommen mit C6/C7 oder Spur A).
5. **Vergeltung sofort:** Wer ein Mitglied schlägt oder anschießt, wird von den Mitgliedern derselben Crew in 20 m um das Opfer 60 s lang angegriffen – egal wo und egal wie hoch der Respekt (Gruppe wie in San Andreas: „Ereignisse werden an Freunde und Gruppe weitergesagt“, `re3-studie.md` 12–13).
6. **Angriff:** höchstens vier Angreifer zugleich (`erfahrungen.md` 5 [W]: „höchstens 4 greifen gleichzeitig an“), die nächsten. Ein Angreifer geht auf den Spieler zu (Reaktion „einmischen“ von NPC I mit dem Zielpunkt 4 m hinter dem Spieler, weil NPC I 5 m vor dem Ziel anhält; alle 2 s und sobald er steht neu) und schlägt bis 1,5 m alle 1,2 s mit 8 Punkten; ein Bewaffneter schießt im Krieg oder in der Vergeltung bis 30 m ohne Wand alle 1,5 s, trifft mit 0,3, 15 Punkte. Schaden nur über `leben.js` (`schaden(n, 'schlag' | 'schuss', { von: 'crew' })`). Erst einen Takt zielen bzw. ausholen, auch nach jedem Wechsel zwischen Faust und Pistole. Vor den Schüssen ihrer eigenen Crew fliehen Mitglieder nicht. Das Opfer selbst gehört nicht zur Vergeltung (es wehrt sich im Nahkampf oder flieht). Jeder Crew-Schuss meldet `gefahr` (die Art, die NPC I schon kennt: „Platzhalter für Schuss und Explosion“, 150 m; Leute fliehen, keiner meldet, keiner geht hin), Auslöser `crew`, mit der Crew in den Daten – dafür braucht NPC I keine neue Zeile.
7. **Wann nicht:** nicht auf einen gesperrten Spieler (Krankenhaus, Gewahrsam, drinnen, Fahrgast; jede Runde), nicht ins Auto; ein Angreifer, der liegt (umgehauen, schwer, tot; Nahkampf `liegt`), greift nicht an; wer flieht (Nahkampf-Haltung „flieht“), greift nicht an.
8. **Bullen:** Ist eine Fahndung offen (Stufe ≥ 1) und eine Einheit bis 40 m an einem Angreifer, hört er auf und flieht 60 s lang („Gangmitglieder hauen ab, wenn Bullen kommen“, `erfahrungen.md` 5 [W]).
9. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Crews (Probe)“ (Respekt und Haltung je Crew, Revier unter dir, Mitglieder in der Nähe, Angreifer, Zähler), Knöpfe („Respekt [Crew Meile] auf −60“, „… auf 0“, „nächstes Mitglied hierher“), zwei Sprungpunkte „Test: Crews – …“.

## 2. Was nicht gebaut wird
Sprühen, Tags, Graffiti, Blöcke erobern, Revierkämpfe in Wellen, Gegenangriffe, Block-Einnahmen und Schutzgeld (Paket später; Frage an den Projektinhaber); Crew-Autos und Fahrten; Bosse, Namen, Farben, Kleidung (Platzhalter); eigene Crew des Spielers und Mitläufer; Crews kämpfen untereinander ohne den Spieler; Aufträge der Crews; Zeichnen der Mitglieder (der Motor bleibt unverändert – Mitglieder sind nur im Zettel zu sehen). Keine Änderung an `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei und an den bestehenden Kernen (NPC I, Polizei I, Nahkampf, Schuss, Kampfreaktion: nur über ihre Schnittstellen).

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Fußgänger (`fuss.js`) | `F.leute`, `F.lage(m)` | ein Mitglied ohne Läufer; ein Mitglied, das ein Alter ist; Zugehörigkeit springt beim Wandern | C1, C6 |
| NPC I (`npc.js`) | `profil(m)`, `frei()`, `starte(m, 'einmischen' / 'fliehen', …)`, `ende(m, r)`, Art `gefahr` | Angreifer hinter der Wand gesehen; Leute melden Crew-Schüsse als Tat des Spielers; ein Angreifer läuft nach dem Ende weiter auf dich zu | C3, C4 |
| Nahkampf, Schuss (C2, C3) | Ereignisse `nahkampf_treffer`, `schuss_treffer`, `person_tot`; `K.liegt(m)`, `K.stand(m)` | Respekt ohne Ursache; ein Liegender oder Fliehender greift an | C2, C4 |
| Kampfreaktion (C4) | Tat `schuesse` (Ort) | Schüsse außerhalb des Reviers kosten Respekt | C2 |
| Leben (`leben.js`) | `schaden(n, art, { von: 'crew' })`, `gesperrt()` | Schaden gesperrt oder im Auto; Leben neben dem Kern | C4 |
| Polizei I (`polizei.js`) | `fahndung.stufe`, `einheiten`, `lage(u)` | Angreifer bleibt, obwohl die Polizei 40 m daneben steht | C5 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Reviere | Meile: Hafenvorstadt mit der Meile, Platte Ost; Hafen: Hafen West, Stadthafen | `lage.json` (Texte der Viertel), `entscheidungen.md` (Crews, 11.11., 22:23) |
| Anteil Mitglieder | jeder zehnte Läufer im Revier, keine Alten; jedes zweite Mitglied bewaffnet | **A** |
| Respekt | −100 … +100, Start 0; schlagen −5 (je Opfer alle 20 s), anschießen −10, stirbt es dazu −15; andere Crew +1 / +2 / +3; Schüsse im Revier −2; zurück zur 0 mit 2 je Spielstunde in ganzen Punkten | Reihenfolge wie die Punkte der Polizei (C4); Zahlen **A** |
| Haltung | > −20 lässt dich; ≤ −20 feindlich (im Revier, bis 25 m sehen); ≤ −50 Krieg (Waffen); ≥ +20 mag dich | **A** |
| Bandenprofil der Mitglieder | Angst 20, Jähzorn 65, Gesetz 10 | GTA 3, Typ „Bandenmitglied“ (`re3-studie.md` 26) |
| Vergeltung | Crew-Mitglieder in 20 m um das Opfer, 60 s | **A** (`re3-studie.md` 12–13: Gruppe) |
| Angriff | höchstens 4 zugleich; neu auf den Spieler alle 2 s (Zielpunkt 4 m hinter ihm); Faust bis 1,5 m, 1,2 s, 3 Punkte (Fassung 3; vorher 8); Pistole bis 30 m, 1,5 s, 0,3, 15 Punkte; erst einen Takt, auch nach einem Wechsel | 4: `erfahrungen.md` 5 [W]; Faust wie der Gegner im Nahkampf (C2, Gegenschlag); Pistole schwächer als die Polizei (C4), **A** |
| Bullen | Stufe ≥ 1 und Einheit bis 40 m: Angreifer flieht 60 s (Schwere 2) | `erfahrungen.md` 5 [W]; 40 m, 60 s **A** |
| Ereignisse | `crew_respekt` (0 m, 60 s), `crew_angriff` (25 m, 60 s), `gefahr` mit Auslöser `crew` (150 m, 60 s) | wie `schuss` (C3); `gefahr` aus `npc.js` |

**Erfahrungen Punkt für Punkt** (`erfahrungen.md` 7; „Ja, Claude entscheidet“, kippbar): „Vier Crews“ – fällt weg (seit 11.11.: zwei Crews) · „Blöcke erobern per Graffiti, Tag-Duell, crossen“ – nicht in C5 (ohne Sprühen) · „Revierkämpfe in Wellen; Respekt je Crew“ – Respekt je Crew gebaut, Wellen später · „Block-Einnahmen“ – später · „Gang-Balance (reich/arm)“ – später · „Blackbook, Style-Editor“ – nicht in C5 · „Crew-Farbe färbt die Oberfläche“ – Design, Frage · „zwei Crews von Anfang an, ignorieren den Spieler zuerst“ – so gebaut (Respekt 0 = lässt dich).

## 5. Prüfung zuerst (`test/k3-crews.cjs`, vor dem Kern; Ausgangswert `art/karte3/crews-ausgangswert.txt`)
Sollwerte in `SOLL` (F66), Gegenproben als Mutationen in `test/k3-crews-mutationen.cjs`. Welt wie die Probe (`gesamt.js` `baue`, Objekt D der Gamedesign-Probe, F58) mit Leben, Nahkampf, Schuss, Kampfreaktion und Crews über ihre `verknuepfe()`; jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6); Grenzen beidseitig (F70).
| Prüfung | Was |
|---|---|
| C1 Reviere und Mitglieder | jedes Revier-Viertel aus `lage.json` gehört genau einer Crew, die Brache keiner; Anteil Mitglieder in den Revieren über viele Läufer 10 % ± 3, keine Alten, außerhalb keine neuen; Bewaffnete 50 % ± 10; fest nach Nummer (zweimal gleich) |
| C2 Respekt | jede Ursache einzeln: −5 / −10 / dazu −15, andere Crew +1 / +2 / +3, Schüsse im Revier −2 und außerhalb 0; Grenzen −100 und +100; Schläge an einem Opfer nach 19,9 s nicht, nach 20 s wieder; zurück zur 0 genau eine halbe Spielstunde je Punkt (eine Runde vorher nicht), Sprung und Zurückstellen der Uhr; drei Schläge in 20 s; fremde Quellen; Ereignis `crew_respekt` mit Feldern |
| C3 Haltung und Sicht | −19 lässt dich, −20 feindlich; feindlich nur im eigenen Revier, bis 25 m (25 ja, 25,1 nein), nicht hinter der Wand; −49 ohne Waffen, −50 mit |
| C4 Angriff | höchstens 4 zugleich, die nächsten; Faust bis 1,5 m, Takt 1,2 s mit Ober- und Untergrenze, 3 Punkte über Leben (Fassung 3); Pistole 30 m, 1,5 s, Trefferanteil 0,3 über viele, 15 Punkte; erst einen Takt; gesperrt (jede Runde), im Auto, liegend, fliehend nicht; Crew-Schüsse als `gefahr` (keiner meldet, Leute fliehen, keine Tat für die Polizei und die Kampfreaktion) |
| C5 Vergeltung und Bullen | ein Schlag an einem Mitglied: Mitglieder derselben Crew in 20 m greifen 60 s an (20,1 m nicht; nach 60 s Schluss), auch außerhalb des Reviers und bei Respekt 0; Stufe ≥ 1 und Einheit 40 m: Angreifer flieht (40,1 m nicht) |
| C6 Langlauf, Gleichlauf, Zustand | 4 echte Minuten Kampf an der Meile; Selbstprüfungen aller Kerne, Geld; alle Systeme mit und ohne Crews gleich, solange niemand kämpft; Prüfsumme zweimal gleich; jedes Feld im Zustand; alle Kerne unverändert gegen den Stand dieses Laufs |

## 6. Zweiter Prüfer (Lauf 4, 29.11.2026) – Befunde und was daraus wurde
Eigener Agent nach `pruefer-vorlage.md` gegen Fassung 1; 14 Befunde, 22 eigene Fehlervarianten, **18 grün**. Jeder Befund ist behoben und in C1–C6 geprüft oder hier als offen benannt; die 18 grünen Varianten stehen als Zeilen in `test/k3-crews-mutationen.cjs`.
| Nr. | Befund | Was daraus wurde |
|---|---|---|
| 1 | Angreifer ohne Waffe kommen nie heran (NPC I hält 5 m vor dem Ziel an): 0 Schläge in 20 s | Zielpunkt 4 m hinter dem Spieler, neu, sobald er steht; Fall „er kommt heran“ (C4) |
| 2 | das Opfer rächt sich selbst, mit doppeltem Schaden (Nahkampf und Crew) | das Opfer gehört nicht zur Vergeltung |
| 3 | der Schütze und seine Leute fliehen vor der eigenen `gefahr` | Mitglieder fliehen nicht vor den Schüssen der eigenen Crew (NPC I bleibt unverändert: die Flucht endet in derselben Runde) |
| 4 | Töten −25/+5 im Bauzettel, −15/+3 im Kern | Bauzettel: „stirbt es, dazu −15 / +3“ |
| 5 | das Abklingen meldet `crew_respekt` nicht | Bauzettel: „jede Änderung durch eine Tat“; Prüfung: Abklingen meldet nichts |
| 6 | Benannte und Personen aus NPC II wechseln die Crew (neue Nummer je Auftritt) | Benannte sind keine Mitglieder |
| 7 | nach einem Wechsel Faust/Pistole kein neues Ausholen oder Zielen | Takt neu bei jedem Wechsel |
| 8 | Schwellen werden fast nie genau erreicht (stetiges Abklingen) | Rückkehr zur 0 in ganzen Punkten (Lehre LC10) |
| 9 | Vergleich „Kerne unverändert“ gegen HEAD | fester Stand 88ab635 |
| 10 | 18 von 22 Varianten grün | je Variante ein Fall und eine Gegenprobe (Abschnitt 5) |
| 11 | falsche Fundstelle `erfahrungen.md` 6 | richtig: Abschnitt 5 |
| 12 | `re3-studie.md` 16 trägt keine Haltungsstufen | Haltung **A** |
| 13 | Fluchtwerte ohne Bauzettel | in Abschnitt 4 (60 s, Schwere 2, **A**) |
| 14 | Bandenprofil ohne Bauzettel | in Abschnitt 1 und 4 mit `re3-studie.md` 26 |
| **offen** | wie nah ein Angreifer ohne Waffe kommen soll; ob Crew-Mitglieder bei eigener Gefahr ganz ausgenommen werden sollen (Änderung an NPC I) | Fragen an den Projektinhaber im Kurzstand |

## 7. Fassung 3 – Stärke nach der Langlauf-Messung (Lauf 8, 29.11.2026)
**Wortlaut** (Projektinhaber 29.11., 21:3x, im Chat von Lauf 7, auf Frage 5): „Etwas schwächer“ – feindlich (−30) eher 45–60 echte s bis tot, Krieg (−60) rund 30 s, wenn der Spieler sich nicht wehrt. Nur eine REGELN-Zahl, als Wahl (`wahlen-c.md`), mit Gegenproben.
- **Messung vorher** (`art/karte3/c-langlauf-vorher.txt` und `c-langlauf.txt`, Fälle B/C, Saat 11, Spieler steht 5 echte Minuten vor dem Pfandhaus): feindlich tot nach 25 s (13 Schläge), Krieg nach 20 s (9 Schläge, 4 Schüsse, 2 Treffer).
- **Suchlauf** (außerhalb des Projekts, `regeln` an `verknuepfe`, Kern unverändert; Saaten 11, 3, 5 – die Zeit hängt stark davon ab, wie viele Mitglieder in der Nähe sind; Ziel gemessen wie der Fall der Messung, Saat 11):

| Variante | feindlich, tot nach (Saat 11 / 3 / 5) | Krieg, tot nach (Saat 11 / 3 / 5) |
|---|---|---|
| heute (Faust 8 Punkte, 1,2 s) | 25 / 81 / 293 s | 20 / 73 / nie |
| Faust 4 Punkte | 39 / 95 / nie | 31 / 82 / nie |
| Faust-Takt 2,4 s | 40 / 96 / nie | 31 / 82 / nie |
| **Faust 3 Punkte** | **50** / 106 / nie | **32** / 88 / nie |
| Faust 4 Punkte, 1,6 s | 49 / 105 / nie | 31 / 87 / nie |
| Faust 5 Punkte, 2,0 s | 49 / 105 / nie | 31 / 87 / nie |

**Gewählt: Faust 3 Punkte** (entschieden nach Vorschlag, 27.–30.11., kippbar): die eine Zahl, die beide Ziele trifft (50 s und 32 s); im Krieg zählen danach vor allem die Schüsse. Pistole (15 Punkte, 0,3) unverändert.
- **Prüfung zuerst:** Sollwert in `test/k3-crews.cjs` auf 3 Punkte; Ausgangswert am Kern Fassung 2: **5 von 6** (`art/karte3/crews-ausgangswert-f3.txt`, rot C4 „Schaden: … 8“), danach 6 von 6. Gegenproben „C4 Faust 4 Punkte“ und „C4 Faust 2 Punkte“ statt 9/7. **Voller Lauf (29./30.11., 23:42–01:00): 185 von 185** (`art/karte3/crews-gegenproben-f3.txt`). Ladetest CREWS-WELT ok (Sollwert Faustschaden dort auf 3).
- **Messung nachher** (`art/karte3/c-langlauf.txt`, Lauf 8): feindlich tot nach **50 s** (34 Schläge; Ziel 45–60), Krieg nach **32 s** (19 Schläge, 12 Schüsse, 3 Treffer; Ziel rund 30) – beide im Ziel; die Messung hat die Ziele des Projektinhabers jetzt als Spalte „Ziel“ (vorher „Frage“).

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 5, 6 | 29.11. | Paket C5 „zwei Crews: Meile und Hafenleute, Respekt je Crew; ohne Sprühen“ | – |
| `entscheidungen.md` (Geschichte und Mächte 11.11., 22:02/22:23; Crews) | 11.11. | zwei Crews, Kiezgrößen aus dem Plattenbau, Hafenleute; ignorieren den Spieler zuerst; Namen Platzhalter | „Fischgesichter“ ist ein Schimpfname, kein Crew-Name – nicht verwendet |
| `erfahrungen.md` 5, 7 | Fassung 1, 13.11. | höchstens 4 greifen zugleich an, Gangmitglieder hauen ab, wenn Bullen kommen; Respekt je Crew | vier Crews und Sprühen fallen weg (s. o.) |
| `lage.json` (Viertel, Texte) | Karte 3 | Reviere als ganze Viertel | – |
| `re3-studie.md` 7.2, 12, 13, 15, 26 | Fassung 2, 11.11. | Banden rufen ihre Leute, Gruppe sagt weiter, Provokation klingt ab, Bandenprofil 20/65/10 | keine Wellen, keine Zonen-Stärke |
| `bauzettel-kampfreaktion-ab.md`, `bauzettel-nahkampf-ab.md`, `bauzettel-schusswaffen-ab.md` | Fassung 2, 29.11. | Ereignisse, Polizei schießt (Muster für Takt, Zielen, zugleich) | – |
| `leitfaden.md` G3 | 13.11. | keine alten Crews (Kings, Dogs, Bombers) | – |

Prinzipien der Studie im Register (`quellen.json`): **R24** Banden als Daten – drin (Reviere, Anteile, Waffen als Daten); **R30** Gruppen – drin nur als Vergeltung der Crew um das Opfer; R32 Revierkampf mit Wellen – offen (nur das Abklingen).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Die Viertel in `lage.json` sind Vielecke in Metern; „Hafen West“ und „Hafenvorstadt mit der Meile“ nennen im Text die Reviere | `lage.json` `viertel[].p`, `n`, `art` (29.11., 13:0x) | ja – x bis 767, y bis 2045 m bei 2304 m Kantenlänge; Texte „Revier der Hafenleute“, „Revier der Kiezgrößen“, „Zuhause der Kiezgrößen“ (Platte Ost) |
| NPC I kann einen Läufer auf einen Ort zugehen lassen (Reaktion `einmischen`, auch am Knoten zum Ort hin) | `src/k3/npc.js` `starte`, `weg` | ja – `einmischen` dreht zum Ort und wählt am Knoten die Kante zum Ort |
| Der Nahkampf kennt Liegende und Fliehende (`liegt(m)`, `stand(m).haltung`) | `src/k3/nahkampf.js` | ja |
| NPC I kennt die Art `gefahr` (150 m, Klasse Gefahr: keiner geht hin, keine Zeugen); Polizei I und Kampfreaktion werten sie nicht als Tat | `src/k3/npc.js` Zeilen 16 und 125, `polizei.js` (nur Klasse Verbrechen), `kampfreaktion.js` `QUELLEN` | ja |
| Die Kampfreaktion meldet `schuesse` mit dem Ort des Schützen | `src/k3/kampfreaktion.js` `verarbeite` | ja |
