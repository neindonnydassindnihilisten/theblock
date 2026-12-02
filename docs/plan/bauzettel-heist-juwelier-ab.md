# Bauzettel Heist I: Juwelier (Ausbau-Lauf C 4, 29.11.2026) – Paket C7a, Fassung 1

> **VORLÄUFIG – ruht** (Projektinhaber 29.11.2026, 16:3x: „Heists ruhen, bis Banken (Spur D), Karte, Innenräume und Ausrüstung da sind. Bau C7 nicht weiter (kein Transporter, keine Bank).“). Stand beim Anhalten (Lauf 6, 29.11.): Kern `src/k3/heist.js` und Prüfung `test/k3-heist.cjs` 5 von 5; die 97 Gegenproben-Zeilen sind **nicht gelaufen** (der Lauf von Lauf 4 lag in dessen Rechner und ist verloren), kein zweiter Prüfer, **nicht in der Probe-Spieldatei** (Lauf 4 kam nicht mehr dazu; bleibt draußen). Was ein späterer Heist-Bau davon nimmt und was neu muss: Abschnitt 7 unten und `kurzstand-c.md`.

Auftrag 2026-11-29-1600-ausbau-c (bezug 2026-11-27-1607). Zweig `claude/ausbau-kampf`. Okay: Wortlaut vom 27.11., 16:07 und die Fragerunde in `ausbau-1127.md` („Unterwelt: … Heists“; Paket „C7 Heists (Juwelier, Geldtransporter, Bank)“). Das Paket ist zu groß für einen Lauf und wird geteilt (Plan Abschnitt 2: „Ein zu großes Paket darf der Lauf teilen (a, b, c)“): **C7a Juwelier**, C7b Geldtransporter, C7c Bank. Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Alle Wahlen: `wahlen-c.md` (entschieden nach Vorschlag, 27.–29.11., kippbar). **A** = Annahme ohne Quelle.

## 1. Was gebaut wird
Ein Rechenkern `src/k3/heist.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach den Szenen, eigener Zufallsstrang `heist`) für den Juwelier „Juwelier Glitzer“ (`L119`, Altstadt; Name aus `wirtschaft.json`, Platzhalter) nach `erfahrungen.md` 12: „Werkzeug holen, 4 Vitrinen einschlagen, bevor die Bullen kommen, Schmuck zum Hehler.“ Abhängigkeiten nur als Übergabe (F68): Nahkampf `K` (Waffe in der Hand), Leben `L` (gesperrt), Geld `G`, Wirtschaft `Wi` (Öffnungszeiten), Rückruf `im_auto()`.
1. **Beginnen:** vor der Tür des Juweliers (bis 3 m, wie bei den Händlern), zu Fuß, während der Öffnungszeit, mit einer Schlagwaffe in der Hand (Baseballschläger oder Machete aus dem Nahkampf – „Werkzeug“). Der Überfall meldet sofort die Tat `ueberfall_laden` an der Tür (die Art kennen NPC I, NPC II und Polizei I: Zeugen, Punkte nach Schwere 3, Fahndung, Streife zum Laden) – „Alarm“; Quelle `heist`, Daten `{ laden: L119, heist: true }`. Der Kassenüberfall der Betriebe (`betriebe.js`, 7 s, Kasse) bleibt daneben unberührt: der Heist nimmt die Vitrinen, nicht die Kasse.
2. **Vitrinen:** vier; jede braucht 2 echte Sekunden Einschlagen (Knopf bzw. `schlage()` in der Nähe der Tür, Waffe in der Hand) und bringt Schmuck im Wert von 2 500 DM (Platzhalter). Wer sich weiter als 15 m entfernt, bricht ab; was er hat, behält er.
3. **Schmuck** trägt der Spieler bei sich (eigener Stand im Kern, kein Geld); Festnahme (Ereignis `festnahme`) und Tod (`spieler_tot`) nehmen ihn weg.
4. **Hehler:** der Händler im Pfandhaus an der Meile (`L145`, schon Händler unter der Hand in C3) kauft Schmuck für 40 % des Werts, bar und schwarz (Geld von außerhalb der Stadt über `geld.js`, Quelle `auswaerts`) – vor der Tür bis 3 m, während der Öffnungszeit. Ereignis `schmuck_verkauft`.
5. **Danach zu heiß:** der Juwelier lässt sich drei Spieltage nicht noch einmal ausrauben.
6. **Probe-Spieldatei** `dist/der-block-karte3-probe-c.html`: Zettel „Heist (Probe)“, Knöpfe („zum Juwelier“, „Heist beginnen“, „Vitrine einschlagen“, „zum Hehler“, „Schmuck verkaufen“), zwei Sprungpunkte „Test: Heist – …“.

## 2. Was nicht gebaut wird
Geldtransporter und Bank (C7b, C7c); Ruf als Voraussetzung (Spur A, A4); Innenraum, Vitrinen als Dinge, Wachleute, Kunden, Tresor; Ausrüstung kaufen; Schmuck als Ware im Inventar (Spur A, Ware); eine eigene Polizeiantwort (die Polizei kommt wie bei jedem Ladenüberfall). Keine Änderung an bestehenden Kernen, `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Nahkampf (`nahkampf.js`) | `hand()` (Schlagwaffe) | Heist ohne Werkzeug; mit der Faust | H1 |
| Wirtschaft (`wirtschaft.js`) | `offen(laden, tag, mi)`, Laden `L119`, `L145` | Heist oder Verkauf bei geschlossenem Laden | H1, H3 |
| NPC I, Polizei I | Tat `ueberfall_laden` (Auslöser Spieler, Ort am Laden) | Heist ohne Alarm; Alarm ohne Heist | H1 |
| Leben (`leben.js`), Polizei II | `gesperrt()`, `im_auto()`; Ereignisse `spieler_tot`, `festnahme` | Heist im Auto, im Krankenhaus, in Gewahrsam; Schmuck nach Tod oder Festnahme | H2, H4 |
| Geld (`geld.js`) | `schoepfe('sp:bar', b, 'w', 'auswaerts')` | Geld ohne Schmuck; Geld neben `geld.js` | H3 |

## 4. Regeln mit Zahlen
| Zahl | Wert | Herkunft |
|---|---|---|
| Laden | `L119` „Juwelier Glitzer“ (Altstadt), Tür aus `npc-daten.json` | `wirtschaft.json` (Art `uhren`) |
| Abstand | 3 m vor der Tür; Abbruch über 15 m | wie die Händler (C3); 15 m **A** |
| Werkzeug | Baseballschläger oder Machete in der Hand | „Werkzeug holen“ (`erfahrungen.md` 12); Wahl der Waffen **A** |
| Vitrinen | 4, je 2 echte s, je 2 500 DM Wert | 4 aus `erfahrungen.md` 12; Zeit und Wert **A** |
| Hehler | `L145`, 40 % des Werts, bar schwarz | Pfandhaus als Hehler (C3, `erfahrungen.md` 9 „Hehler“); 40 % **A** |
| zu heiß | 3 Spieltage | „danach ist der Ort eine Weile zu heiß“ (`erfahrungen.md` 12); 3 Tage **A** |
| Alarm | Tat `ueberfall_laden` beim Beginn | Art aus `npc.js` (25 m hören, 40 m sehen, Schwere 3) |

## 5. Prüfung zuerst (`test/k3-heist.cjs`, vor dem Kern; Ausgangswert `art/karte3/heist-ausgangswert.txt`)
Sollwerte in `SOLL` (F66), Gegenproben in `test/k3-heist-mutationen.cjs`; Welt wie die Probe (F58); jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später (LC6); Grenzen beidseitig (F70).
| Prüfung | Was |
|---|---|
| H1 Beginnen | 3,0 m ja / 3,1 nein; nur offen (letzte Minute ja, Schlussminute nein); nur mit Baseballschläger oder Machete, nicht mit Faust oder Messer; Alarm `ueberfall_laden` am Laden, Auslöser Spieler |
| H2 Vitrinen | je 2 s (eine Runde vorher nicht), 4 Stück, je 2 500 DM; 15 m bricht ab (15,0 nicht), Schmuck bleibt; im Auto, gesperrt, Waffe weg: kein Einschlagen |
| H3 Hehler | 40 % genau, schwarz; nur am Hehler, nur offen; ohne Schmuck nichts; Geld nur über `geld.js` (Bilanz) |
| H4 Folgen | Festnahme und Tod nehmen den Schmuck; der Juwelier 3 Spieltage zu (eine Spielminute davor noch zu, danach wieder) |
| H5 Gleichlauf, Zustand | alle Systeme ohne Heist gleich; Prüfsumme zweimal gleich; jedes Feld im Zustand; Kerne unverändert |

## Quellen
| Quelle | Stand | Was übernommen | Abweichung |
|---|---|---|---|
| `ausbau-1127.md` 1–3, 5, 6 | 29.11. | Paket C7 Heists, teilen erlaubt | nur C7a Juwelier |
| `erfahrungen.md` 9, 12 | Fassung 1, 13.11. | Werkzeug, 4 Vitrinen, Bullen, Hehler, „zu heiß“ | ohne Ruf (Spur A) |
| `bauzettel-schusswaffen-ab.md` | Fassung 2, 29.11. | Händler unter der Hand (Pfandhaus L145), 3 m vor der Tür, Öffnungszeiten aus der Wirtschaft | – |
| `verbindungen.md` 2, 3 | Fassung 3 | Tat als Ereignis | – |
| `bauzettel-betriebe-gd.md` | 25.11. | Kassenüberfall: „Spieler bis 8 m vor einem offenen Laden“, Ereignis `ueberfall_laden` | Heist eigener Kern, Kasse unberührt; 3 m wie die Händler |
| `pruefer-vorlage.md` | – | zweiter Prüfer, Befunde sind Fehler | – |
| `gameplay-recherche.md` | – | Heists (Payday, GTA V) | nur der kleinste Ablauf |

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
| Annahme | Geprüft an | Ergebnis |
|---|---|---|
| Es gibt einen Juwelier mit Tür im Gehwegnetz | `wirtschaft.json` (L119 „Juwelier Glitzer“, Art `uhren`, werktags 7–18:30), `npc-daten.json` (Tür [1022,2; 1689,0]) | ja |
| Polizei I und NPC I kennen `ueberfall_laden` | `npc.js` ARTEN, `polizei.js` (Klasse verbrechen) | ja |
| Leben meldet beim Tod `spieler_tot`, Polizei II bei der Festnahme `festnahme` | `leben.js` Zeile 106, `polizei2.js` Zeile 155 | ja |
| Werkzeug als Waffe im Nahkampf | `nahkampf.js` REGELN.waffen: `baseball`, `machete`; `hand()` gibt `faust` ohne Besitz | ja |
| Öffnungszeiten von L119 und L145 | `wirtschaft.json`: beide werktags 420–1110, samstags 420–840, sonntags zu; `waffen-daten.json` führt L145 als Händler | ja |
| Kassenüberfall gibt es schon | `betriebe.js` `ueberfall` (8 m, 7 s, Kasse, `ueberfall_laden` mit Quelle `betriebe`) | ja – bleibt; der Heist ist ein eigener Ablauf |
| Geld von außerhalb als schwarzes Bargeld | `geld.js` QUELLEN `auswaerts`, Sorte `w` | ja |

## 7. Vorläufig: was ein späterer Heist-Bau weiterverwenden kann und was neu muss (Lauf 6, 29.11.2026)
**Weiterverwenden** (geprüft 5 von 5, Gegenproben offen):
- Alarm als die bekannte Tat `ueberfall_laden` (NPC I, NPC II und Polizei I reagieren schon) statt eigener Polizei – gilt für jeden lauten Heist.
- Verlust der Beute bei `festnahme` und `spieler_tot`; Beute als eigener Stand, nicht als Geld; Verkauf nur beim Hehler (40 %, schwarz über `geld.js`, Quelle `auswaerts`) zu dessen Öffnungszeit.
- Zeitregel „zu heiß“ je Ort (drei Spieltage), Abbruch über Abstand (15 m), Öffnungszeiten aus der Wirtschaft, Sperren aus Leben und `im_auto()`.
- Prüfung zuerst mit Sollwerten in eigener Tabelle; die 97 Gegenproben-Zeilen als Vorlage (vor dem Weiterbau einmal voll laufen lassen).

**Neu muss** (nach Wunsch des Projektinhabers vom 29.11., 16:3x):
- Vorbereitung als kleine Missionen (Ablauf in Schritten, je mit eigenem Ziel und Ende) statt „sofort vor der Tür“.
- Auskundschaften (Ort ansehen, Wachen, Kameras, Öffnungszeit, Fluchtweg – Wissen als Stand).
- Ausrüstung kaufen oder klauen: kommt aus C8 Inventar und Ausrüstung (Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube, Handschuhe, Seil); der Heist fragt dann das Inventar statt „Schlagwaffe in der Hand“.
- Leise oder laut: leise ohne sofortigen Alarm (Zeit, Werkzeug, gesehen werden), laut mit Alarm wie heute.
- Fluchtauto (Fahrzeug bereitstellen, Fahrer, Fahndung beim Wegfahren) – braucht Spur B und die Fahrzeuge.
- Tresor (Bohrmaschine, Zeit, Lärm), Innenräume und Wachleute – brauchen Karte, Innenräume und Banken (Spur D).
- Große Beute macht langsamer (Gewicht im Inventar, C8).

