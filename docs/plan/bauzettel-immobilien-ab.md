# Bauzettel A5 – Immobilien: Wohnung als Unterschlupf, Mietshaus mit Miete (Spur A „Geld und Aufstieg“, Lauf 5, 28.11.2026, 15:37)

Auftrag 2026-11-28-1536-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1: Umfang „Unterwelt: Immobilien“; Abschnitt 2: A5 „Wohnung als Unterschlupf, kaufbare Häuser, Miete abholen“; Abschnitt 4, 5). Entscheidungen des Projektinhabers vom 11.11. (`immobilien.md` Abschnitt 1): Immobilien und Einzelläden kaufbar, Ketten nicht; **Geld wird abgeholt**; Unterschlupf wie in San Andreas; Mieter erst ohne Folgen. Alle übrigen Regeln und Zahlen: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`). Maßstab: „Es muss nicht so deep sein“. Einzelläden kauft man schon (`betriebe.js`) – nicht Teil dieses Pakets.

**Geteilt:** A5a Wohnung (Abschnitte 1–5), A5b Mietshaus (Abschnitt 6).

## 1. Was gebaut wird (A5a)
Ein Rechenkern `src/k3/immobilien.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, ohne Zufall, Geld nur über `geld.js`) und Daten `art/karte3/immobilien-daten.json` (`tools/karte3/immobilien_daten.py`, byte-gleich wiederholbar):
1. **21 Wohnungen zu verkaufen**, je Viertel 3, in bestehenden Wohnhäusern (Bewohner, Haustür im Gehwegnetz, keine Ladentür bis 4 m – dieselbe Regel wie die Platzhalter-Unterschlüpfe von Polizei II), fest gewählt über sha1 der Hauskennung. Schild „ZU VERKAUFEN“ als Platzhalter.
2. **Kaufen** an der Haustür (bis 5 m, zu Fuß, nicht gesucht, nicht im Gewahrsam): Preis nach Schicht des Hauses – 180 000 DM × 0,5 (arm) / 1,0 (einfach) / 2,6 (wohlhabend). **Nur sauberes Geld** (erst Bargeld, der Rest vom Konto); Schwarzgeld kauft keine Wohnung (dafür gibt es das Waschen in den eigenen Betrieben). Das Geld geht an den Topf der Bewohner (der Verkäufer wohnt in der Stadt, wie beim Kauf eines Betriebs).
3. **Unterschlupf:** Jede eigene Wohnung ist ein Unterschlupf von Polizei II (rein, raus, umziehen; drinnen sieht die Polizei dich nicht, wenn dich keiner hineingehen sah). Polizei II bekommt dafür einen Haken `unterschlupfe()` (markierte Stelle in `polizei2.js`), der ihre eigenen Unterschlüpfe um die eigenen Wohnungen ergänzt.
4. **Versteck:** Jede eigene Wohnung hat ein Fach für Geld (`sp:wohnung:<id>`, sauber und schwarz bleiben, wie sie sind); einlegen und herausnehmen an der Tür bis 5 m.
5. **Verkaufen** an der Tür: 60 % des Kaufpreises, sauber aufs Konto, aus dem Topf der Bewohner (so viel er sauber hat). Nur mit leerem Fach; danach ist die Wohnung wieder zu verkaufen und kein Unterschlupf mehr (wer drin ist, kann nicht verkaufen).
6. **Sichtbar** in der Probe-Spieldatei der Spur: Gruppe „Ausbau A5 (Probe): Immobilien“, Zettel, Schild-Kästchen an den Türen (Platzhalter); Sprungpunkte „Test: A5 – …“. In der Gesamtwelt angemeldet (`gesamt.js`, markierte Stelle).

## 2. Was nicht gebaut wird
Kein Einrichten, keine Innenräume, keine Garage, kein Kleiderschrank (umziehen kann Polizei II schon im Unterschlupf), kein Speichern (A11), keine Villen als eigene Art, keine Mieter mit Folgen, keine Preise nach Ruf oder Verbrechen im Viertel (`immobilien.md` 2, Fable – später), kein Wertzuwachs. Keine Namen, Sätze, Aussehen. `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert; andere Kerne nur an markierten Stellen (`polizei2.js`: Haken `unterschlupfe`).

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Immobilien ↔ Geld | `buche(sp:bar/sp:konto → hh:lohn, nur_sauber)` beim Kauf; `buche(hh:lohn → sp:konto, nur_sauber)` beim Verkauf; `topf('sp:wohnung:<id>')`, `buche` beim Einlegen/Herausnehmen | Kauf mit Schwarzgeld; Geld aus dem Nichts; Verkauf über 60 %; Fach verliert oder wäscht Geld | I2, I4, I5, I1 |
| Immobilien ↔ Polizei II | Haken `unterschlupfe()`; liest `drin` | Unterschlupf in fremder oder verkaufter Wohnung; Verkauf von drinnen | I3 (Gesamtwelt GI2) |
| Immobilien ↔ Polizei I | Haken `fahndung()` | Kauf als Gesuchter | I2 |
| Immobilien ↔ Auto, Bus, Bahn, Taxi, Gewahrsam | Haken `unterwegs()`, `gewahrsam()` | Kauf, Fach oder Verkauf aus dem Wagen oder aus dem Gewahrsam | I2, I4, I5 |
| Immobilien ↔ alle übrigen | nichts | ohne Handlung ändert sich irgendetwas | I6 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Wohnungen zu verkaufen | 3 je Viertel (21) | **A** (wenige, wie die Unterschlüpfe in San Andreas) |
| Grundpreis | 180 000 DM | `daten/preise.json` `immo.wohnung.kauf` (altes Spiel) |
| Faktor nach Schicht | arm 0,5 · einfach 1,0 · wohlhabend 2,6 | `erfahrungen.md` 11 („Kaufpreis 0,5- bis 2,6-fach“) – **A**: drei Schichten statt vier |
| Nähe | bis 5 m an der Haustür | `polizei2.js` `unterschlupf_m` |
| Bezahlen | nur sauber: Bargeld, dann Konto | **A** (wie `betriebe.js` kaufen) |
| nicht gesucht | ab Stufe 1 kein Kauf | **A** (wie Arbeit) |
| Verkauf | 60 % des Kaufpreises, aufs Konto | `erfahrungen.md` 11 („verkaufen (60 %)“) |
| Verkauf nur mit leerem Fach, nicht von drinnen | – | **A** |

## 5. Prüfung zuerst (`test/k3-immobilien.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/immobilien-ausgangswert.txt` = „Kern fehlt“)
| Prüfung | Was |
|---|---|
| I1 Daten | 21 Wohnungen, 3 je Viertel, jede in einem Wohnhaus mit Bewohnern, Tür = Gehwegtür des Hauses, keine Ladentür bis 4 m, nicht in einem Unterschlupf-Haus; Preise nach Schicht; Generator zweimal byte-gleich |
| I2 Kaufen | jeder Ablehnungsgrund (unbekannt, zu weit 5,1 / 4,9 m, gesucht, Gewahrsam, im Wagen, gehört schon dir, kein sauberes Geld – Schwarzgeld zählt nicht); Bargeld zuerst, Rest vom Konto; Topf der Bewohner bekommt den Preis; `geld.pruefe()` 0 |
| I3 Unterschlupf | `unterschlupfe()` enthält genau die eigenen Wohnungen; mit Polizei II: `rein()` an der eigenen Tür ok, an einer fremden zu verkaufenden „keine Tür“; nach dem Verkauf keine |
| I4 Fach | einlegen und herausnehmen (sauber bleibt sauber, schwarz bleibt schwarz), nur eigene Wohnung, nur bis 5 m, nicht im Wagen |
| I5 Verkaufen | 60 % aufs Konto, sauber; Fach nicht leer → nein; drinnen → nein; danach wieder kaufbar; zweimal verkaufen → nein; Topf der Bewohner ohne genug sauberes Geld → nur, was da ist |
| I6 Unberührt und Gleichlauf | Welt mit Kern ohne Handlung = ohne Kern (alle Geldtöpfe nach 35 Tagen); Prüfsumme sieht Besitz und Fach |
| Gegenproben | `test/k3-immobilien-mutationen.cjs` |
| Gesamtwelt | `test/k3-immobilien-gesamt.cjs`: angemeldet; echte Fahndung → kein Kauf; gekauft → `rein()` der echten Polizei II an der Wohnung, ungesehen: Polizei verliert dich |

## 6. A5b Mietshaus (Lauf 5, 28.11.2026, 16:02)
**Was gebaut wird:** Im selben Kern `immobilien.js`:
1. **14 Mietshäuser zu verkaufen**, je Viertel 2, als Daten (`immobilien-daten.json` `haeuser`): Wohnhäuser nach derselben Regel wie die Wohnungen mit mindestens 10 Bewohnern, nicht in Häusern der Wohnungen oder Unterschlüpfe, Wahl über sha1.
2. **Preis = 12 Jahresmieten** der Bewohner (Monatsmiete aus der Wirtschaft: `miete_hh(H)` = Bewohner × 285 DM × Faktor der Schicht; eine Wahrheit – der Kern fragt die Wirtschaft, die Daten tragen keinen Preis). Kaufen wie eine Wohnung (an der Haustür bis 5 m, nur sauberes Geld, Bargeld zuerst, an den Topf der Bewohner, nicht gesucht).
3. **Miete:** Die Haushalte zahlen ihre Monatsmiete wie bisher in ihrem Monatsschritt (`wirtschaft.js` `haus_monat`); gehört das Haus dem Spieler, geht sie statt „nach auswärts“ in das **Mietfach** am Haus (`sp:miete:<haus>`), so viel der Haushalt hat (was fehlt, zählt die Wirtschaft wie bisher als unbezahlt). Dafür ein Haken `vermieter(H)` in `wirtschaft.js` (markierte Stelle). Mieter ohne Folgen.
4. **Abholen** an der Haustür bis 5 m (zu Fuß, nicht im Gewahrsam): das ganze Mietfach in die Tasche, wie es liegt (Geld ist ein Gang).
5. **Verkaufen** wie eine Wohnung (60 % des bezahlten Preises aufs Konto), nur mit leerem Mietfach; danach geht die Miete wieder nach auswärts.
6. **Sichtbar:** orangefarbenes Schild-Kästchen, Zettel mit Miete im Monat und Inhalt des Mietfachs, Knöpfe „Mietshaus kaufen“, „Miete abholen“, „Mietshaus verkaufen (60 %)“; Sprungpunkt „Test: A5 – Mietshaus kaufen, Miete abholen“.

**Verbindungsplan (Zusatz):** Immobilien ↔ Wirtschaft: Haken `vermieter(H)` (nur Ziel der Miete), liest `miete_hh(H)`, `haeuser` – nie: Miete doppelt (nach auswärts und ins Mietfach), Miete ohne Besitz, ein Haushalt zahlt mehr als ohne Besitz, eine andere Kasse oder ein anderer Haushalt ändert sich. Gemessen in `test/k3-mietshaus.cjs` M3 (zwei Welten über zwei Monatswechsel, jeder Topf an jedem Tag).

| Regel | Wert | Herkunft |
|---|---|---|
| Mietshäuser | 2 je Viertel (14), ab 10 Bewohnern | **A** |
| Preis | 12 Jahresmieten | **A** (Ertragswert einer Mietshaus-Anlage; 1996 nicht nachgelesen) |
| Miete | Monatsmiete der Haushalte aus `wirtschaft.js` (285 DM je Kopf × 0,85 / 1 / 1,6) | `daten/wirtschaft.json` `miete_kopf`, `miete_faktor` |
| Abholen, Verkauf, Nähe | wie die Wohnung | Abschnitt 4 |

**Prüfung zuerst** (`test/k3-mietshaus.cjs`, Ausgangswert `art/karte3/mietshaus-ausgangswert.txt`): M1 Daten, M2 Kaufen, M3 Miete (zwei Welten, jeder Topf an jedem Tag; Mietfach = Monatsmiete), M4 Abholen, M5 Verkaufen, M6 Langlauf (3 Monate, Haushalt ohne Geld).

## 7. Gebaut und gemessen (Lauf 5, 28.11.2026)
- **Kern** `src/k3/immobilien.js` (A5a Wohnung, A5b Mietshaus), Daten `art/karte3/immobilien-daten.json` (21 Wohnungen, 14 Mietshäuser; Generator byte-gleich). Markierte Stellen: `polizei2.js` (Haken `unterschlupfe`), `wirtschaft.js` (Haken `vermieter`, `_miete_an`), `gesamt.js` (Anmeldung, beide Haken).
- **Prüfungen:** `test/k3-immobilien.cjs` 7 von 7 (Gegenproben 49: im ersten Lauf 27/31, nach den Lücken des zweiten Prüfers I7 dazu); `test/k3-mietshaus.cjs` 7 von 7 (Gegenproben 34; M7 nach dem zweiten Prüfer); `test/k3-immobilien-gesamt.cjs` 5 von 5 (Gegenproben 5; Ausgangswert vor den Verknüpfungen rot). Volle Läufe nach der letzten Änderung: Kurzstand.
- **Zweite Prüfer:** A5a – Kern ohne Geldfehler, 18 von 19 Fehlervarianten grün (Prüfung lückenhaft: Ablehnungen, Gewahrsam/Wagen/Nähe je Handlung, Abstand, Schwarzgeld im Fach, Barkauf, `wie`) → I7. A5b – 14 von 16 grün → M7; zwei offene Punkte (Benannte zahlen weiter nach auswärts; Verkauf nach vielen Käufen stark gekürzt) als Fragen.
- **Gemessen:** M1 (27 Bewohner): Miete 7 695 DM im Monat, Preis 1 108 080 DM; über 65 Tage jeder Topf außer Spieler, Topf der Bewohner und Mietfach an jedem Tag gleich wie ohne Besitz (zweiter Prüfer: alle 14 Häuser, 95 Tage, Topf der Bewohner mitgezählt – 0 Abweichungen, Mietfächer 391 846,50 DM in 3 Monaten).
- **Sichtbar:** Sprungpunkte „Test: A5 – Wohnung kaufen (Unterschlupf und Fach)“, „Test: A5 – Mietshaus kaufen, Miete abholen“.

## Quellen
- **Projektinhaber** (`ausbau-1127.md` Abschnitt 1, 2, 4, 5, Stand 28.11.2026; `immobilien.md` Abschnitt 1, Entscheidungen 11.11.2026): „Kaufbar sind Immobilien und Einzelläden. Ketten vorerst nicht“; „Mieter erst ohne Folgen“; „Geld wird abgeholt: Legale Miete holt man selbst ab“; „Unterschlupf wie in San Andreas: speichern, Garage, Kleiderschrank“; „Nichts wird dauerhaft gesperrt“.
- **Immobilien** (`immobilien.md` Fassung 2, 11.11.2026, Abschnitte 1–4, 7, 8 in Lauf 5 gelesen): Grundsätze „Besitz ist Teil der Stadt, kein Schild“, „Das Viertel bestimmt Preis und Stil“, „Geld ist ein Gang, keine Zahl“; Arten „Wohnung und ganzes Mietshaus (Altbau, Platte): Miete, eigene Bleibe, Versteck“.
- **Erfahrungen** (`erfahrungen.md` 11, Stand 13.11.2026, in Lauf 5 gelesen): „Schild ‚ZU VERKAUFEN‘ an der Hauswand; kaufen, verkaufen (60 %); Miete je Spielstunde, Auszahlung alle 4 Stunden“; „Schicht wirkt: Kaufpreis 0,5- bis 2,6-fach, Miete 0,68- bis 2,2-fach … Wiederverkauf 50 bis 80 %“. Übernommen: 60 %, Faktoren 0,5 und 2,6; nicht übernommen: Miete je Spielstunde (A5b nimmt die echte Monatsmiete der Haushalte aus der Wirtschaft).
- **Preise** (`daten/preise.json` `immo.wohnung`: kauf 180 000, monat 800; Stand des alten Spiels).
- **Kerne** (Stand 28.11.2026): `polizei2.js` (`rein`, `raus`, `umziehen`, `unterschlupfe` aus den Daten, `unterschlupf_m` 5, `drin`), `geld.js` (`topf`, `buche` mit `nur_sauber`), `betriebe.js` (`kaufen`: Bargeld nur sauber, dann Konto, an den Topf der Bewohner), `wirtschaft.js` (`pool`, `miete_hh`).
- **Daten** (`tools/karte3/polizei2_daten.py`: Regel für Wohnhäuser), `art/karte3/gehwege.json` (`tueren` je Haus).
- **Verbindungsplan** (`verbindungen.md` Abschnitt 2): eine Wahrheit; „Gespeichert wird wenig: … Besitz“; nichts hängt für immer.
- **Netzrecherche:** keine in diesem Schritt – der Grundpreis kommt aus `preise.json` (altes Spiel, dort nicht belegt); für 1996 nicht nachgelesen (offen, im Kurzstand).
- Lehren LA3, LA6, LA7, LA10, LA11; Fehlerliste F56, F65–F80.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Es gibt genug Wohnhäuser in jedem Viertel** – geprüft (28.11., `immobilien_daten.py`): 3 100 Wohnhäuser zur Wahl, 7 Viertel, je 3 Wohnungen; Schichten der gewählten: arm 6, einfach 14, wohlhabend 1.
2. **Jede Haustür liegt im Gehwegnetz** – geprüft: `gehwege.json` `tueren` hat 3 445 Häuser; gewählt werden nur Häuser mit Eintrag.
3. **Polizei II sucht Unterschlüpfe nur über `this.D.unterschlupfe`** – geprüft am Kern: `polizei2.js` Zeile 81 (`rein`) – eine Stelle; `raus`, `umziehen` lesen `drin`.
4. **Der Topf der Bewohner hat genug sauberes Geld für einen Verkauf** – geprüft in A2 (nie unter 4,66 Mio. DM); trotzdem Fall „zu wenig“ in I5.
5. **Ein Kauf mit Konto geht nur mit sauberem Geld** – geprüft am Kern: `geld.js` `buche` aufs bzw. vom Konto nur sauber (Zeile 104–105).
