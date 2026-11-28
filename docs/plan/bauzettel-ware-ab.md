# Bauzettel A6 – Ware und Ticken (Spur A „Geld und Aufstieg“, Lauf 6, 28.11.2026, 17:57)

Auftrag 2026-11-28-1753-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Unterwelt: … Ware und Ticken“; Abschnitt 2 und 4: Paket A6 „Hehler, Straßenpreis, Kunden, Labor“; Abschnitt 5: Opus, Ende 29.11., 21:30). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

**Geteilt:** A6a Hehler und Ticken (dieser Bauzettel Abschnitte 1–5), A6b Labor in der eigenen Wohnung (Abschnitt 7, eigener Schritt nach A6a). Grund: A6b hängt an Immobilien (A5a) und braucht eigene Fälle; lieber A6a fertig und geprüft.

## 1. Was gebaut wird (A6a)
Ein Rechenkern `src/k3/ware.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener fester Zufall aus Saat, Tag und Läufer – keine Abhängigkeit über Pfade, F68):
1. **Neun Sorten als Platzhalter** `[Ware 1]` … `[Ware 9]` (Kennungen `w1`–`w9`). Straßenpreis je Stück als Spanne in DM aus `daten/preise.json` → `ware` (in der Reihenfolge der Datei; die Namen dort sind die des alten Spiels und werden **nicht** übernommen – Namen sind Sache des Projektinhabers).
2. **Hehler:** sitzt im Hinterzimmer bestimmter Läden der Karte (Arten `pfandhaus`, `spielhalle`, `wettbuero`, `hafenkneipe` – 5 Orte), nur zu deren Öffnungszeiten und solange der Laden offen ist (nicht pleite). `kaufe(laden, sorte, n)`: zu Fuß, höchstens 8 m an Tür oder Mitte, Preis je Stück = halbe Mitte der Spanne, auf 50 Pf gerundet; bezahlt wird bar, Schwarzgeld zuerst; das Geld verlässt die Stadt (`geld.vernichte(…, 'auswaerts')` – Großhandel, wie die Ketten); nichts geht in die Kasse des Ladens (sonst änderte die Ware die Läden). Alles oder nichts.
3. **Tasche:** höchstens 30 Stück (alle Sorten zusammen).
4. **Ticken:** `ticke(nr, sorte)` – ein Läufer mit dieser Nummer steht höchstens 3 m vom Spieler (der Kern misst selbst über die Übergabe `laeufer(x, y, r)`). Jeder Läufer wird an einem Spieltag höchstens einmal gefragt. Er lehnt ab nach seiner Schicht (arm 15 %, einfach 22 %, wohlhabend 35 %; Mittel rund „ein Viertel will nicht“), sonst nimmt er 1 bis 3 Stück (gleich verteilt, höchstens was in der Tasche ist) zum Straßenpreis: Spanne × Faktor der Schicht (0,7 / 0,95 / 1,475), auf 50 Pf gerundet, je Verkauf ein Preis. Er zahlt aus dem Topf seines Haushalts (Übergabe `kunde(q)` → `{ topf, schicht, id, leer }`, genau wie der Raub in `npc2.js`: `kunde_aus_npc2` in `ware.js`); hat der Topf zu wenig, nimmt er nur so viele, wie er bezahlen kann, bei 0 „kein Geld“; nach einem Raub hat er bis zum nächsten Spieltag nichts dabei. Ohne Haushalt „kein_kunde“ (zählt nicht als gefragt). Die Sperre „einmal am Tag“ gilt je Person (Benannte über ihre Kennung). Unbekannte Schicht: wie „einfach“ (die Mehrheit der Häuser). Aus einem Unterschlupf heraus (Polizei II `drin`) nicht. Das Geld kommt beim Spieler **schwarz** an (`buche_schwarz`), im selben Augenblick (LA6).
5. **Ruf:** jeder Verkauf `aufstieg.gib('ticken')` (+1), höchstens 3 am Spieltag (wie der Raub).
6. **Ereignis:** jeder Verkauf meldet `ticken` am Ort des Kunden (Reichweite 10 m, `daten.opfer` = Kunde: der Kunde ist kein Zeuge). In `npc.js` neue Art `ticken` (Klasse `verbrechen`, sehen 20 m wie die Bedrohung, hören 0, Schwere 1; markierte Stelle AUSBAU-A): Zeugen sehen es, melden vielleicht; die Polizei bekommt es über ihre Liste der Verbrechen (Schwere 1 aus ihrem Vorgabewert) und sieht es, wenn eine Einheit in Sicht ist.
7. **Festnahme:** steigt der Zähler `festnahmen()` (Polizei II, `z.festnahmen`), ist die Tasche leer (beschlagnahmt; kein Geld). Zähler beim Anmelden = Grundstand; sinkt er (anderer Spielstand), nur neuer Grundstand. Polizei II zählt beim Einziehen die Tasche (Haken `ware_in_tasche`, markierte Stelle in `polizei2.js`). Im Gewahrsam und unterwegs (Auto, Bus, Bahn, Taxi): kein Kauf, kein Ticken.
8. **Anzeige** in der Probe-Spieldatei der Spur: Zettel „Ware“ (Tasche je Sorte, letzter Verkauf, Hehler in der Nähe), Gruppe „Ausbau A6 (Probe): Ware“ mit Knöpfen (beim Hehler kaufen, nächsten Läufer ansprechen). Sprungpunkte „Test: A6 – Beim Hehler kaufen“, „Test: A6 – Ticken am Markt“.

## 2. Was nicht gebaut wird
Keine Namen, Sätze, Bilder, Wirkungen oder Absturz der Ware (Paket A10 Sucht), kein Nehmen, kein Drehen, keine Qualität, kein Strecken. Kein Verkauf an den Hehler zurück, kein Großhandel nach Menge, keine Reviere oder Crews (Spur C, C5), keine Gerüchte über Ticken in Leute II (die Liste `taeter_spieler` bleibt; kippbar). Kein Speichern (A11). `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert; fremde Kerne unverändert bis auf `npc.js` (Art `ticken`) und `gesamt.js` (Anmeldung), beide an der markierten Stelle.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Ware ↔ Geld | `vernichte(sp:bar, b, 'auswaerts')` beim Einkauf, `buche_schwarz(kunde, sp:bar, b)` beim Verkauf | Geld entsteht; Kauf ohne Deckung; Teilkauf; sauberes Geld beim Spieler aus dem Ticken; Kunde zahlt mehr als er hat | W2, W3, W5, W10 |
| Ware ↔ Wirtschaft I / Betriebe | Läden (`laeden`, `offen`), Stand (`S`, pleite) | Hehler außerhalb der Öffnungszeit oder im pleiten Laden; Geld in eine Ladenkasse | W2, W9 |
| Ware ↔ Läufer / Leute II | `laeufer(x, y, r)`, `kunde(m)` (Haushalt, Schicht) | Kunde weiter als 3 m; derselbe Läufer zweimal am Tag; Preis oder Ablehnung nicht nach Schicht | W3, W4 |
| Ware ↔ Leute I / Polizei | Ereignis `ticken` (Klasse verbrechen, opfer = Kunde) | Ereignis ohne Verkauf; Kunde als Zeuge; Ablehnung meldet | W7, Gesamtwelt |
| Ware ↔ Aufstieg | `gib('ticken')` | mehr als 3 Ruf am Spieltag; Ruf ohne Verkauf | W6 |
| Ware ↔ Polizei II | Zähler `festnahmen()`, `gewahrsam()` | Ware bleibt nach Festnahme; Ware verloren ohne Festnahme (Grundstand); Ticken im Gewahrsam | W8 |
| Ware ↔ Uhr | Spieltag aus der Spieluhr | Sperre „einmal am Tag“ und Ruf-Deckel falsch über Mitternacht und nach einem Zeitsprung | W3, W6 |
| Ware ↔ alle übrigen | nichts | Welt mit Kern ohne Handlung ≠ ohne Kern | W9 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Sorten | 9 Platzhalter, Spannen [100,150] [8,15] [6,10] [15,30] [12,25] [7,15] [90,150] [90,150] [120,200] DM je Stück | `daten/preise.json` → `ware` (altes Spiel, „geschätzt nach 1995“) |
| Hehler-Orte | Läden der Arten pfandhaus, spielhalle, wettbuero, hafenkneipe (5) | **A** (es gibt keinen Hehler als Laden in Karte 3; Hinterzimmer passender Läden) |
| Einkauf beim Hehler | 50 % der Mitte der Spanne je Stück, auf 50 Pf | **A** |
| Nähe Hehler / Kunde | 8 m / 3 m | 8 m wie Betriebe, Arbeit; 3 m wie `npc2.js` kontakt_m |
| Tasche | 30 Stück | **A** |
| Ablehnung je Schicht | arm 0,15 · einfach 0,22 · wohlhabend 0,35 | `erfahrung-altes-spiel.json` `KLASSE.nein` (0,15/0,22/0,3/0,4 für 4 Schichten), Regel **A**: arm = Schicht 1, einfach = Schicht 2, wohlhabend = Mittel der Schichten 3 und 4; „ein Viertel will nicht“ (`erfahrungen.md` 10) |
| Preis-Faktor je Schicht | 0,7 · 0,95 · 1,475 | `KLASSE.ware` (0,7/0,95/1,25/1,7), dieselbe Regel |
| unbekannte Schicht | wie einfach | **A** (2 986 von 3 371 Häusern sind einfach) |
| Speicher der Gefragten | über 5 000 Einträge: die der Vortage gelöscht | **A** |
| Menge | 1, 2 oder 3 Stück, gleich verteilt | `erfahrungen.md` 10 |
| Preis | gleich verteilt in der Spanne × Faktor, auf 50 Pf (mindestens 50 Pf) | **A** |
| einmal je Läufer und Spieltag | – | **A** (gegen Abgrasen) |
| Ruf | +1 je Verkauf, höchstens 3 am Spieltag | `erfahrungen.md` 8 („Ticken 1“); Deckel **A** wie Raub |
| Ereignis | `ticken`, Reichweite 10 m, 60 s; Leute und Polizei sehen es bis 20 m | **A** (20 m wie die Bedrohung) |
| Festnahme | Tasche leer | **A** |

## 5. Prüfung zuerst (`test/k3-ware.cjs`, Gegenproben `test/k3-ware-mutationen.cjs`)
Ausgangswert vor dem Kern: „Kern fehlt“ (`art/karte3/ware-ausgangswert.txt`). Daten wie die Probe: `art/karte3/wirtschaft.json`, `daten/wirtschaft.json`, `art/karte3/geld-orte.json`, `daten/preise.json`; Kunden sind Läufer der Prüfung, ihr Haushalt ein echtes Haus der Wirtschaft nach Schicht (eigene Kopie je Welt, F71).
- **W1 Grundlagen:** 9 Sorten wie `preise.json`, Namen in eckigen Klammern; Tasche leer; `pruefe()` 0; Prüfsumme sieht Tasche, gefragte Läufer, Ruf des Tages; fest.
- **W2 Hehler:** 5 Orte aus den Daten; Kauf: Bargeld sinkt um genau den Preis, Schwarzgeld zuerst, Geldmenge sinkt um denselben Betrag (nichts in eine Kasse); 7,9 m ja, 8,1 m nein; zu (Uhrzeit), pleite, kein Hehler, unbekannte Sorte, 0 oder 1,5 Stück, zu wenig Geld (nichts ändert sich), Tasche voll (29 + 2), Gewahrsam, unterwegs.
- **W3 Ticken:** 2,9 m ja, 3,1 m nein; ohne Ware „keine_ware“; Verkauf: Kunde −b, Spieler Schwarzgeld +b, sauber gleich; 1–3 Stück, höchstens Tasche; Preis in der Spanne × Faktor, auf 50 Pf; derselbe Läufer am selben Tag nein, am nächsten Tag (auch nach einem Sprung über Mitternacht) ja; Ablehnung: nichts gebucht.
- **W4 Schichten:** je Schicht 600 Läufer: Ablehnung im Band ±0,05 um den Sollwert, Durchschnittspreis je Stück ±6 % um Mitte × Faktor, jede Menge 1/2/3 mindestens 25 %; wohlhabend teurer und öfter Nein als arm.
- **W5 Kunde ohne Geld:** leerer Topf „kein_geld“ (gefragt, nichts gebucht); Topf für genau 1 Stück: 1 Stück.
- **W6 Ruf:** echter Aufstieg: +1 je Verkauf, 4. Verkauf am Tag 0, am nächsten Tag wieder; Ablehnung 0; ohne Aufstieg läuft es.
- **W7 Ereignis:** Verkauf meldet `ticken` am Kunden mit opfer = Nummer (gezählt nach einem weiteren Schritt, LA8 b); Ablehnung und Hehler melden nichts.
- **W8 Festnahme:** Zähler +1 → Tasche leer, Zähler beim Start ≠ 0 → nichts weg; Festnahme in einem Zeitsprung → leer; Gewahrsam/unterwegs: nein.
- **W9 Unberührt:** Welt mit Kern ohne Handlung = ohne Kern (alle Töpfe, Wirtschaft, Betriebe, 34 Spieltage über einen Monatswechsel).
- **W10 Langlauf:** 30 Spieltage, je Tag beim Hehler einkaufen und an 20 Läufer ticken (alle Schichten): Bargeld des Spielers = Verkauf − Einkauf genau; `pruefe()` jeden Tag 0; Geld `pruefe()` 0; gemessen DM je Tag und Gewinn je Sorte.
Gegenproben: je Regel und Zahl mindestens eine Mutation des Kerns (F65); Liste geladen und gezählt (LA2); unveränderter Kern im Mutationsmodus „ROT:“ leer (F73).

Gesamtwelt (`test/k3-ware-gesamt.cjs`, alle Kerne über `gesamt.js`): echte Läufer am Markt als Kunden, Haushalt über Leute II; Ticken vor einer Streife → Fahndung; Festnahme durch Polizei II → Tasche leer; im eigenen Auto nein; Zeugen von NPC I sehen `ticken` (der Kunde nicht); Gleichlauf.

## 6. Befunde des zweiten Prüfers (Lauf 6, 28.11.2026; Kern Fassung 1)
Ergebnis: 27 Befunde; von 30 eigenen Fehlervarianten des Kerns 25 grün, von 3 der Verknüpfung alle 3. Alle eingearbeitet (Kern Fassung 2, Prüfung W11, W4 enger, W7 Dauer und Absender, Gesamtwelt GW1–GW4); jede Berichtigung am alten Kern einzeln rot (`art/karte3/ware-ausgangswert-lauf6.txt`, F79), die Varianten als Gegenproben M51–M81.
- **Kern:** Schichten nach einer Regel aus KLASSE (1); kein Kunde ohne Haushalt (2); 5 000 und „einfach“ als Regeln in Abschnitt 4 (2, 3); Festnahme nur bei steigendem Zähler (4); Kunde genau wie beim Raub (`kunde_aus_npc2`: Akte → `p:`/`hh:`, sonst Wohnung am Ort `lage0`, leer nach Raub; 5, 23, 26); Sperre je Person (27); nicht im Unterschlupf (25).
- **Polizei:** sehen 20 m statt 10 m (18); Gesamtwelt prüft „Streife hält bis 18 m mit freier Sicht → sofort gemeldet, Fahndung“ (19).
- **Zwei Wahrheiten bei der Festnahme** (24): Polizei II zählt die Tasche des Kerns (Haken).
- **Prüfung:** Ruf-Deckel über Mitternacht und Zeitsprung (6), W4 mit 3 000 Läufern je Schicht, ±0,02 und ±2 %, Mengen 1/3 ± 0,04 (7), Hehler über die Mitte (8), Öffnungszeit ±1 Minute auf beiden Grenzen (9), weite Übergabe der Läufer (10), Sperre über alle Sorten (11), Saat und Tag (12), „kein Geld“ ist gefragt und gibt keinen Ruf (13, 14), Dauer und Absender (15), Prüfsumme und Selbstprüfung (16), unbekannte Sorte, Anzeige „offen“, Zähler, Aufräumen (17), Benannte über `kunde_aus_npc2` (20), Schicht in der Gesamtwelt (21), Fahrgäste (22).
- Gegenprobe M19 („Hehler auch pleite“) entfernt: `betriebe.js` setzt bei der Pleite `auf = null`, die Abfrage des Stands kann nichts ändern (F72 a).

## 7. A6b Labor (Plan, eigener Schritt)
In einer eigenen Wohnung (A5a) der Schicht arm oder einfach ein Labor einrichten (45 000 DM, `preise.json` `immo.labor`, Geld nach auswärts); eine Sorte je Labor; 1 Stück je 2 Spielstunden, höchstens 12 auf Lager (`erfahrung-altes-spiel.json` `IMMO.labor.cap`); abholen an der Wohnung in die Tasche; Verkauf der Wohnung nimmt das Labor mit (Lager weg); Festnahme lässt es stehen. Einzelheiten im Nachtrag dieses Bauzettels vor dem Bau.

## Quellen
- `docs/plan/ausbau-1127.md` (Stand dieses Laufs, ganz gelesen): Abschnitte 1, 2, 4, 5 – Paket A6, Umfang, Regeln der Läufe.
- `docs/plan/erfahrungen.md` (Stand 451d269c5a7a), Abschnitte 8 (Ruf „Ticken 1“), 9 (Hehler als Laden im alten Spiel), 10 (Ware, Ticken: 1–3 Stück, ein Viertel will nicht, bei den Reichen mehr, dort mehr Ablehnung; Labor in eigener Immobilie), 11 (Labor: Sorte, bis 12 auf Lager, nur in armen und einfachen Vierteln).
- `daten/preise.json` → `ware` (Spannen), `immo.labor` (45 000 DM); `daten/erfahrung-altes-spiel.json` → `KLASSE` (ware, nein), `IMMO.labor` (cap 12) – nur Zahlen, kein Code (`alt/`).
- `docs/plan/verbindungen.md` Abschnitt 2 (eine Wahrheit, fester Takt, Ereignisse wirken in der nächsten Runde, eigener Zufall).
- `docs/plan/pruefer-vorlage.md` (zweiter Prüfer).
- Kerne über ihre Schnittstellen: `geld.js` (vernichte, buche_schwarz), `npc.js` (ARTEN), `npc2.js` (`wohnung_fuer`, Raub aus dem Haushalt), `polizei.js` (Verbrechen aus den Arten, Schwere-Vorgabe 1), `polizei2.js` (`z.festnahmen`, `gewahrsam`), `aufstieg.js` (`gib('ticken')`).
- Netz (28.11.2026, 17:5x): gesucht nach Straßenpreisen 1995/1996 (BKA-Lagebilder, Bundestagsdrucksachen, Statista-Reihen „Straßenpreis von Heroin/Kokain in Deutschland“); keine Preistabelle für 1996 abgerufen – **die Spannen aus `preise.json` sind für 1996 nicht nachgelesen**.

## Annahmen (vor dem Bau an den Daten geprüft, 28.11.2026, 17:5x)
- In `art/karte3/wirtschaft.json` gibt es keinen Laden der Art „hehler“; es gibt pfandhaus (1), spielhalle (1), wettbuero (1), hafenkneipe (2) – geprüft mit einer Zählung der Arten.
- Haushalte haben je einen Topf `hh:<Haus>` in der Wirtschaft und eine Schicht `s` (arm, einfach, wohlhabend) – geprüft in `wirtschaft.js` Zeile 48 und an `haeuser[0]`.
- `npc2.js` nimmt beim Raub Geld aus `hh:<Haus>` bzw. `p:<Kennung>` des Läufers (`wohnung_fuer`) – gelesen in `_drohung`.
- Die Polizei hört alle Arten der Klasse `verbrechen` aus `npc.js` und gibt unbekannten Arten Schwere 1 (`this.R.schwere[e.art] ?? 1`) – gelesen in `polizei.js` Zeilen 63 und 136; `polizei.js` bleibt unverändert.
- `geld.vernichte` kennt die Senke `auswaerts` – gelesen in `geld.js` Zeile 11.
- `aufstieg.js` gibt `ticken` schon +1 (`REGELN.quellen.ticken`) – gelesen.
