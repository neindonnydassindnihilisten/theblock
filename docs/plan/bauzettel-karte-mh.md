# Bauzettel U3a – Stadtplan und Minikarte nach den Entscheidungen vom 09.12. (Strang M, 09.12.2026, 13:20)

Auftrag 2026-12-09-1318-u3a (bezug 2026-12-09-0000-straenge, Okay „Ja, beide Stränge, 3 Tage“). Zweig `claude/project-thread-u7fbq2`. Alle Wahlen hier: **entschieden nach Vorschlag, 09.–11.12., kippbar** (`wahlen-m.md`).
U3 ist geteilt (strang-lauf.md 6b „zu groß → teilen“): **U3a Stadtplan und Minikarte** (dieser Zettel), U3b Inventar/Beutel und Telefon, U3c Statistikseite im Pausenmenü.

## 1. Was gebaut wird
Die Karte vom 03.12. (`tools/karte3/spiel_ui.js`, Auftrag 2026-12-03-1618-spiel-ui: Stadtplan auf M, Minikarte unten links, Route entlang der Gehwege) wurde vor den Entscheidungen vom 09.12. gebaut. U3a bringt sie auf die Entscheidungen:
1. **Läden als Emailleschilder:** jedes Symbol ein kleines Emailleschild (abgerundetes Rechteck, weißer Rand, Grundfarbe der Gruppe, Kürzel der Art). **Alle 476 Läden** stehen auf der Karte (bisher nur 9 Arten), dazu Krankenhaus, Telefonzellen, Halte, Treffs, Häuser mit Innenraum.
2. **Filter** je Gruppe (8 Gruppen statt 58 Ladenarten), gemerkt im Speicher des Browsers.
3. **Hinweis unter dem Zeiger:** Name (aus den Daten), Art, Abstand, und als Erklärung die Handlungen der Aktionsschicht an diesem Ort („Hier: …“, aus `K3.Aktionen3`, nicht neu geschrieben).
4. **Eigene Position blinkt** auf dem Stadtplan.
5. **Straßen und Viertel fest beschriftet:** Viertel immer, Straßen schon in der Grundansicht (vorher erst ab doppelter Vergrößerung). Namen aus `D.namen` = Platzhalter für das Namens-Sheet.
6. **Ping nur auf Karte und Radar:** Rechtsklick auf den Stadtplan setzt eine Markierung; sichtbar auf Stadtplan und Minikarte (außerhalb der Minikarte als Pfeil am Rand), **nicht in der Welt**; verschwindet nach fester Zeit. Ein Ping je Spieler. Der Linksklick setzt wie bisher das Ziel mit Route.
7. **Taste aus der Belegung:** Kopfzeile des Stadtplans und Minikarte nennen die belegte Taste (`window.__tname('KeyM')`).

Kern `src/k3/karte.js` (`K3.Karte3`, ohne Seite, ohne Rechneruhr und Zufall): Gruppen und Schilder je Art, Filter, Hinweis mit Erklärung, Blinkphase, Beschriftung je Zoom, Ping (setzen, löschen, Ablauf), Lage auf der Minikarte (innen oder Randpfeil), Zustand als JSON. Die Schicht ist ein markierter Block **MH-M U3** in `spiel_ui.js`: ist `K3.Karte3` nicht da (Bau ohne `MH_M=1`), zeichnet die Karte wie vorher.

## 2. Was nicht gebaut wird
Kein Inventar, kein Telefon, keine Statistik (U3b, U3c). Keine Bilder (fal 0 von 5), keine neuen Namen (Kürzel sind Abkürzungen der Ladenart aus den Daten). Route und Wegsuche, Türnamen, Motor, `fahren.js`, Karte und Generator unverändert. Kein Ping in der Welt (Entscheidung 09.12., 00:37). Mehrspieler-Farbe des Pings nur als Feld (`farbe`), gebaut später.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Karte ↔ Orte der Spielschicht | `SP.ORTE` (Läden aus `D.k3w.laeden`, Krankenhaus, Zellen, Treffs, Halte, Innen) | ein Laden fehlt auf der Karte; Schild an anderer Stelle als der Ort | KA1, KW1 |
| Karte ↔ Aktionsschicht | `K3.Aktionen3.HANDLUNGEN`, `A.orte(wo)`, Filter der Handlung | Erklärung nennt eine Handlung, die die Aktionsschicht dort nicht kennt, oder lässt eine aus | KA3, KW2 |
| Karte ↔ Namen | `D.namen` (n[4] = 0 Viertel, 1 Straße) | Viertel nicht beschriftet; Straße erst nach Hineinzoomen | KA5, KW4 |
| Ping ↔ Welt | nur Stadtplan und Minikarte | Ping erscheint in der Welt (3D oder über dem Bild) oder setzt das Ziel | KA6, KW5 |
| Filter ↔ Einstellungen | `localStorage theblock-karte-filter` | Filter nach Neuladen vergessen; ausgeblendete Art trotzdem gezeichnet | KA2, KW6 |
| Karte ↔ Tastenbelegung | `window.__tname` (U2) | Beschriftung nennt M, obwohl umbelegt | KW7 |

## 4. Regeln mit Zahlen (W-U3a-…, entschieden nach Vorschlag, kippbar)
| Regel | Zahl | Herkunft |
|---|---|---|
| W-U3a-1 Gruppen der Filter | 8: Essen und Trinken, Einkaufen, Dienste, Auto, Waffen, Gesundheit, Unterwegs (Telefon, Halte), Sonst (Treff, Innen, Lager) | Vorschlag; 58 Ladenarten wären 58 Haken |
| W-U3a-2 Ping-Dauer | 60 s (Rechneruhr der Schicht, nicht Spielzeit) | „kurz sichtbar“ (`erfahrungen.md` 15) |
| W-U3a-3 Ping löschen | Rechtsklick ≤ 14 Bildpunkte neben dem Ping | Vorschlag |
| W-U3a-4 Blinken | 0,5 s an, 0,5 s aus; nur Stadtplan (Minikarte zeigt die Figur fest in der Mitte) | Vorschlag |
| W-U3a-5 Straßennamen | ab 0,45 Bildpunkte je Meter (Stadtplan öffnet mit 0,6; vorher ab 0,9) | „fest beschriftet“ |
| W-U3a-6 Erklärung | Fassung 2: was die Aktionsschicht an genau diesem Punkt jetzt anbietet (`A.ziele` mit der Figur am Ort, danach zurück), ohne Lage-, Personen- und Überall-Handlungen; höchstens 6, Rest „… (n mehr)“ | Aktionsschicht M1; zweiter Prüfer Befunde 4–5 |
| W-U3a-7 Schild | Fassung 2: 34 × 22 Bildpunkte, Stadtplan 0,85–1,3fach, Minikarte 0,85fach; Treffer = Fläche des Schilds; Kürzel eindeutig je Art (Zeichen der alten Karte, sonst Anfangsbuchstabe + erster freier weiterer) | Platzhalter, Aussehen: Frage; Befunde 1–2 |

## 5. Prüfung zuerst (Regel 14)
**Node `test/k3-karte.cjs`** (Soll im Test, nicht aus dem Kern): KA1 jede Ortsart der Daten hat Gruppe und Schild, alle Läden; KA2 Filter blendet genau die Gruppe aus, Zustand über JSON; KA3 Erklärung = Handlungen der Aktionsschicht am Ort (echte Welt aus D der Hauptfassung, Kiosk, Bank, Apotheke, Telefonzelle, Halt); KA4 Blinkphase; KA5 Beschriftung (Viertel immer, Straßen ab 0,45); KA6 Ping (setzen, ersetzen, löschen, Ablauf nach 60 s, kein Ziel); KA7 Minikarte (innen/Randpfeil, Drehung); KA8 rein (keine Seite, keine Rechneruhr, kein Zufall, zweimal gleich).
**Welttest `test/k3-karte-welt.cjs`** (Playwright, Hauptfassung): KW0 lädt, Schichten da; KW1 Stadtplan auf M, Schilder an den Orten gezeichnet (Bildpunkte neben der Mitte in Schildfarbe, wo ein alter Kreis Hintergrund wäre), Läden aller Arten; KW2 Hinweis unter dem Zeiger mit Name und Erklärung = Handlungen der Aktionsschicht (Soll aus `K3.Aktionen3` in der Seite); KW3 Position blinkt (Bildpunkte an der Figur wechseln); KW4 Straßennamen in der Grundansicht gezeichnet (Soll aus `D.namen`); KW5 Ping per Rechtsklick auf Karte und Minikarte, nicht in der Welt, Ziel unverändert, nach Ablauf weg; KW6 Filter blendet aus und bleibt nach Neuladen; KW7 Beschriftung nennt die umbelegte Taste.
Ausgangswerte: Node ohne Kern, Welttest auf der Hauptfassung vor U3a (sha1 1f8e694f540e). Gegenproben je Prüfung (`?karteGegenprobe=<art>` bzw. verfälschte Kerne).

## 6. Was unbemerkt falsch sein kann
- Schilder decken sich gegenseitig (476 Läden): gemessen wird nur an freistehenden Schildern; Überdeckung ist Aussehen (Frage).
- Ohne Grafikkarte zeichnet die Karte selten (2 Bilder/s): Blinken wird über mehrere Bilder gemessen, nicht über ein festes Warten (F85).
- Der Hinweis prüft sich selbst, wenn das Soll aus dem Karten-Kern käme (LM14): Soll kommt aus der Aktionsschicht.

## Quellen
- `docs/plan/geplant-nicht-im-plan.md` Abschnitt 9 (Stand 09.12., 00:44): „Stadtplan: wie früher (Hinweis unter dem Zeiger, Position blinkt, Filter, Läden als Emailleschilder), aber Straßen und Viertel fest beschriftet“; „Ping: nur auf Karte und Radar, nicht in der Welt“.
- `docs/plan/mechaniken-plan.md` Abschnitt 4, Paket U (Stand 09.12.): „Stadtplan **mit festen Straßen- und Viertelnamen** (Platzhalter), Ping **nur auf Karte und Radar**“.
- `docs/plan/erfahrungen.md` Abschnitt 15 (Stand 13.11.): „Karte: keine festen Beschriftungen; Hinweisfeld unter dem Zeiger (Name, Erklärung); eigene Position blinkt; Filter je Symbolart; Läden als Emailleschilder.“; „Markierung (Ping): kurz sichtbar in Welt, Radar, Karte und als Pfeil am Bildrand“ – die Beschriftung und „Welt“ sind durch 09.12. überholt.
- `docs/plan/mehrspieler.md` Regeln 1 und 5 (Fassung 2): Kern ohne Darstellung; Ping mit Feld Spieler/Farbe.
- `docs/plan/bauzettel-spiel-ui.md` (03.12.): die vorhandene Karte, Route, Minikarte.
- `docs/plan/lehren-m.md` LM14, LM19, LM22, LM24–26 (Soll nicht aus der Schicht; echter Ablauf; Tasten zählen; Leser suchen).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 13:2x)
1. `D.namen` hat 376 Einträge: 19 Viertel (n[4] = 0), 357 Straßen (n[4] = 1) – gezählt in der Hauptfassung 1f8e694f540e. ✓
2. `D.k3w.laeden`: 476 Läden in 58 Arten, 444 mit Tür (gezählt). Die alte Karte zeigte nur kiosk, werkstatt, autohaendler, waffen, krankenhaus, apotheke, imbiss/currywurst, klamotten, bank, telefon, haltestelle, bahnhalt, treff, innen (SYM in spiel_ui.js). ✓
3. Ladennamen stehen in den Daten (`name`, z. B. „Halbe Sachen“), keine neuen Namen nötig. ✓
4. Die Aktionsschicht kennt Orte je Art über `A.orte(wo)` mit Punkten `pk` und `filter(o, T, D)` je Handlung (aktionen.js Z. 16–55, 224–235). ✓
5. Esc und M fängt die Karte in der Erfassung vor der Pause-Schicht (menue_schicht.js Z. 160: „Menü L, Karte und Drinnen-Ansicht fangen Esc vorher selbst ab“); umbelegte Tasten kommen über den Wächter als Grundbelegung an (menue_frueh.js). ✓
6. ~~Rechtsklick ist auf dem Stadtplan frei~~ – **falsch** (zweiter Prüfer, Befund 12): ich hatte nur nach `contextmenu` gesucht; die Kampfprobe hört `mousedown` mit `button === 2` in der Erfassung (kampfprobe_schicht.js Z. 57–60). Behoben: menue_frueh.js (erstes Skript) hält bei offenem Stadtplan die rechte Taste (pointer/mouse down/up) an; KW5 zählt, dass kein später horchender Hörer sie bekommt. Lehre LM27.

## Zweiter Prüfer (09.12., 13:4x): 14 Befunde
| # | Befund | Erledigung |
|---|---|---|
| 1 | Schildgröße ≠ Zettel; Treffer war ein Kreis 13 px – Rand des Schilds ohne Hinweis, Klick setzt „Markierung“ | Treffer = Fläche des Schilds (`unterMaus`); Zettel auf die gebaute Größe (W-U3a-7 Fassung 2) |
| 2 | Kürzel doppelt (Sc, Ge, Sp …) | Kürzel eindeutig je Art; KA1 prüft Eindeutigkeit; Gegenprobe `kuerzel_doppelt` |
| 3 | Ping außen als Kreis statt Pfeil | Pfeil in Richtung `winkel`; KW5 prüft zweiten, fernen Ping am Rand |
| 4 | Erklärung baut die Regel der Aktionsschicht nach (ohne `frage`, `von`, `r`; `innen` nie) | Kern fragt `A.ziele(x)` mit der Figur am Ort und stellt sie zurück |
| 5 | KA3-Soll war Abschrift des Kerns | Soll = `A.ziele` im Test; Prüfung „Figur zurück“; Gegenproben `erkl_ohne_ziele`, `erkl_mit_ueberall`, `erkl_figur_bleibt` |
| 6 | KW2 nur eine Richtung, nur Kiosk | beide Richtungen (fehlt/zu viel), Kiosk und Bank, Soll über `A.ziele` in der Seite |
| 7 | `beschriftung()`/`symbole()` vom Kern ungenutzt | Schicht beschriftet über `KU.beschriftung`; Symbole filtert sie über `KU.sichtbar` (Kern); `symbole()` bleibt Kernfunktion für Node |
| 8 | „kein Ort fehlt“ nicht an der Schicht gemessen | KW1: jeder Ort aus `SP.ORTE` im Bild ist gezeichnet (Soll aus der Spielschicht) |
| 9 | „nicht in der Welt“ nur DOM-Zählung; Randfall nie geprüft | KW5: keine neue Leinwand, kein Ping-Element außerhalb; Randpfeil geprüft. **Nicht gemessen:** die 3D-Szene (der Ping hat keinen Weg dorthin: nur Kern und zwei Leinwände) |
| 10 | KW4/KW6 Selbstauskunft, Schriftprüfung schwach | Schrift: ≥ 25 dunkle Punkte statt 6; KW4-Soll aus `D.namen`. Filter auf der Minikarte nicht eigens gemessen (gleiche Abfrage `zeigt` → `KU.sichtbar`) – offen |
| 11 | KW3 Gleichlauf mit dem Zeichentakt möglich | 16 Proben mit ungleichen Abständen |
| 12 | Rechtsklick löst die Kampfprobe aus; Annahme 6 falsch | siehe Annahme 6; Linksklick im Kampfgelände schießt seit 03.12. (alt, nicht U3a) – offen, Frage |
| 13 | ohne Kern unterdrückt `preventDefault` das Kontextmenü | `preventDefault` erst nach der Abfrage auf den Kern |
| 14 | Klick-Test UI3 (03.12.) kann mit allen Läden scheitern | UI-Welttest auf der Probe neu gelaufen (Kurzstand) |
