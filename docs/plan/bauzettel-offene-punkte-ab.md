# Bauzettel A1 – Offene Punkte 5.1 nach Vorschlag (Spur A „Geld und Aufstieg“, Lauf 1, 27.11.2026, 16:55)

Auftrag 2026-11-27-1644-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1 und 2: „A1 Offene Punkte 5.1 nach Vorschlag (Pleiten: Not 30 statt 14 Tage und neu messen; Bestechung bei vollen Benannten: er schweigt; nicht neu gelaufene Gegenproben Polizei II; Sprungpunkt-Text „Wache“ nach F80)“). Alles Weitere: **entschieden nach Vorschlag, 27.–28.11., kippbar** (`wahlen-a.md`).

## 1. Was gebaut wird
1. **Pleiten:** `not_tage` in `src/k3/betriebe.js` von 14 auf 30 (eine Zahl, markiert „AUSBAU-A“), dann neu messen über 12 Spielmonate mit und ohne aktiven Spieler (`test/k3-pleiten-messung.cjs`, derselbe Lauf wie `art/karte3/monate12-messung.txt`). Nichts sonst wird verstellt.
2. **Bestechung bei vollen Benannten: er schweigt.** Ist die Obergrenze der Benannten (3 000) erreicht, bekommt ein Kontakt nur einen vorläufigen Datensatz. Neu: sein Schweigen wird als **eine Zahl je Läufer-Nummer** geführt (bis wann), ohne Beförderung. Gilt für Bestochene (14 Spieltage) und – gleiche Ursache, gleiche Entscheidung vom 25.11. („wer ihn aufhält oder einschüchtert, verhindert die Meldung“) – für Eingeschüchterte (7 Spieltage). Gefragt wird über eine neue Auskunft `schweigt_laeufer(m)` (Benannter über seine Akte, sonst über die Nummer); die drei Stellen, die bisher `schweigt(m.benannt || id_von(m.nr))` riefen (NPC I in `npc2.js`, `gesamt.js`, `polizei_probe.js`), rufen sie.
3. **Gegenproben Polizei II** (89, seit Lauf 13 nicht neu gelaufen): frisch laufen lassen; Stellen, die nicht mehr gefunden werden oder grün bleiben, nachführen bzw. als Befund mit eigener Prüfung behandeln.
4. **Sprungpunkt-Text „Test: Polizei II – Wache (Uniform, Gewahrsam)“** nach dem Kern (F80): „Fahndung hier“ nach dem Anziehen beschreibt dich in Uniform – dann erkennt dich die Streife. Der Hinweis in der Vorführung (Station „Uniform“) auf den falschen Text entfällt.
5. **Probe-Spieldatei der Spur** `dist/der-block-karte3-probe-a.html` (Bauweg wie die Probe Gamedesign) mit einem Sprungpunkt „Test: A1 – …“ je sichtbarem Punkt in „Neu zum Testen“.

## 2. Was nicht gebaut wird
Keine Suche nach der Ursache der Pleiten in den Daten (zweite Möglichkeit der Frage 5.1 a – nur gemessen und berichtet), keine Änderung an Überfall-Schaden (5.1 b), Zeitmaß der Polizei (d), Takten (e), Festnahme als Fahrgast (h); Polizei als Autos ist Spur B. Keine Namen, Sätze, Bilder. `fahren.js`, `verkehr.js`, Motor, Hauptspieldatei, `alt/` unverändert.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Betriebe ↔ Wirtschaft I, Geld | `not_tage` (Zähler je Laden, 0 Uhr) | Pleite vor dem 30. Not-Tag in Folge; Geld aus dem Nichts | `k3-betriebe` B2, B3; `k3-gesamt` G2, G9; Messung 12 Monate |
| Leute II ↔ Leute I | Haken `o.schweigt(m)` | ein Bestochener oder Eingeschüchterter ruft bei einer neuen Tat die Polizei; ein Unbeteiligter schweigt | `k3-npc2` B5, B11 |
| Leute II ↔ Polizei I | Übergabe `schweigt` (Läufer oder nur Nummer, außer Sicht) | ein bestochener Melder meldet doch; alle Melder schweigen | `k3-gesamt` G12 P7, P11; `k3-polizei` P3 |
| Leute II ↔ Uhr | Schweigen bis zu einer Spielzeit | Schweigen ohne Ende (verbindungen.md 2.12) | B11 (0,1 Tag vor und nach Ablauf) |
| Polizei II ↔ Probe | Sprungpunkt-Text | Text behauptet, was der Kern nicht tut (F80) | Ladetest `k3-vorfuehrung-welt`, Text gegen `polizei2.js` gelesen |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Pleite nach | 30 statt 14 Spieltagen in Folge in Not | Vorschlag 5.1 (a), angenommen in der Fragerunde 27.11. („Offene Punkte 5.1“ nach Vorschlag) |
| Schweigen ohne Beförderung | Bestochene 14, Eingeschüchterte 7 Spieltage (wie Benannte), je Läufer-Nummer | Vorschlag 5.1 (f) „er schweigt trotzdem (Schweigen als Zahl, ohne Beförderung)“; Zahlen aus `bauzettel-npc2-gd.md` 4 |
| Erinnerung (`mag`), Freunde, Gerücht-Träger | für Vorläufige weiter keine (keine Akte) | `bauzettel-npc2-gd.md` 4 (Obergrenze: vorläufiger Datensatz, nicht gespeichert) |
| Einträge werden gelöscht | beim Tageswechsel, wenn abgelaufen | verbindungen.md 2.12 (nichts hängt für immer); **A** |

## 5. Prüfung zuerst (vor dem Kern; Ausgangswert `art/karte3/offene-punkte-ausgangswert.txt`)
| Prüfung | Was | Ausgangswert (alter Kern) |
|---|---|---|
| `k3-npc2` B11 (neu) | Obergrenze 0: eingeschüchtert → schweigt 7 Tage, bestochen → 14 Tage (je 0,1 Tag davor ja, danach nein), „will melden“ weg, ruft bei neuer Tat nicht die Polizei; wer nicht nachgibt oder ablehnt und Unbeteiligte schweigen nicht; an Tag 0 und Tag 9; Grenze 1 Platz: Benannter und Namenloser schweigen beide | rot (10 von 11) |
| `k3-gesamt` G12 P11 (neu) | Szene P7 mit Obergrenze 0: der bestochene Melder meldet nicht | rot („meldete 1×“; 10 von 12) |
| `k3-pleiten-messung` (neu) | 12 Spielmonate, mit und ohne Spieler, Not-Tage an der Instanz gesetzt | 14 Tage: 57 bzw. 55 Pleiten auf 305 Läden (gleich `monate12-messung.txt`) |
| `k3-betriebe` B2/B3 | Sollwert der Prüfung `not_tage` 30 (eigene Tabelle), Pleite genau an der 30. Not-Prüfung, 29 Tage Not + Erholung + 29 Tage → bleibt offen | nach dem Umstellen der Tabelle am alten Kern rot (wird vor dem Kern gemessen) |
| Gegenproben | Mutationen in `k3-npc2-mutationen.cjs`, `k3-gesamt-mutationen.cjs`, `k3-betriebe-mutationen.cjs` je neuer Regel und Zahl | – |

## Quellen
- **Projektinhaber, 27.11.2026** (`ausbau-1127.md` Abschnitt 1 „Themen“ und Abschnitt 2/4, Paket A1), Stand 27.11.2026: Offene Punkte 5.1 nach Vorschlag.
- **Schlussbericht Gamedesign** (`uebergabe-gamedesign.md` Fassung 17, Stand 27.11.2026): 5.1 (a) „Not 30 statt 14 Tage, dann neu messen (Vorschlag)“, 5.1 (f) „er schweigt trotzdem (Schweigen als Zahl, ohne Beförderung) (Vorschlag)“, 4.3 („Polizei II: die 89 nach der Änderung in Lauf 13 nicht neu gelaufen“), 7 (Befund Sprungpunkt-Text „Wache“, F80).
- **Entscheidungen 25.11.** (`gamedesign-1125.md` Abschnitt 3, Stand 27.11.2026): „Zeuge muss melden gehen …; wer ihn aufhält oder einschüchtert, verhindert die Meldung“; „Pleite und Neueröffnung“; Wahlen Lauf 4 (Pleite nach 14 Tagen, **A**), Lauf 6 (Eingeschüchterte schweigen 7, Bestochene 14 Spieltage), Lauf 8 (Uniform), Lauf 15 (Befund Leute II nicht berichtigt, vorgelegt).
- **Bauzettel der Kerne** (gezielt gelesen: Regeln und Messwerte): `bauzettel-betriebe-gd.md` 1, 4, 6 (Not, Pleite, Langläufe; Thüringen 1995 als obere Grenze), `bauzettel-npc2-gd.md` 4 (Obergrenze: vorläufiger Datensatz; Bestechen), Kern `polizei2.js` (Uniform, `passt`, `erkennt`, `ergaenze`, Schritt „in Uniform“) – Stand 27.11.2026.
- **Verbindungsplan** (`verbindungen.md` 2 und 3, Stand 11.–18.11.2026): eine Wahrheit, nichts hängt für immer, Erinnerung mit Wirkung.
- **Erfahrungen** (`erfahrungen.md` 5, 8, 9, 13, Stand 13.11.2026): keine Regel zu Pleiten oder Bestechung im alten Spiel; nichts übernommen.
- **Fehlerliste** F56, F59, F65–F80 (`arbeitsregeln.md`), Regeln aus Anhang E der Übergabe (in `kurzstand-a.md` 5).
- Keine Netzrecherche: das Paket führt keine neue Zahl von 1996 ein. Die Vergleichszahl „Insolvenzen rund 1–2 % der Unternehmen im Jahr“ stammt vom zweiten Prüfer aus Lauf 13 und ist **nicht selbst nachgelesen** (so auch im Schlussbericht).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **`not_tage` steht an genau einer Stelle des Kerns** – geprüft (grep): `betriebe.js` Zeile 11 (REGELN), gelesen in Zeile 75; die Probe zeigt `b.R.not_tage`; Prüfungen: `k3-betriebe.cjs` SOLL, Mutationen B2 (`k3-betriebe-mutationen.cjs`) und X08 (`k3-gesamt-mutationen.cjs`) tragen den Wortlaut „not_tage: 14,“ und müssen nachgeführt werden.
2. **Die Messung von Lauf 14 lässt sich wiederholen** – geprüft: `test/k3-pleiten-messung.cjs --not 14` ergibt je Monat 0 0 6 9 9 5 10 7 4 2 2 3 (mit) und … 1 2 2 (ohne), 57 bzw. 55 Pleiten, 36 bzw. 34 Läden – genau `art/karte3/monate12-messung.txt`.
3. **Die Läufer-Nummer ist eindeutig und wird nie neu vergeben** – geprüft: `fuss.js` zählt `++this.nr` (nur im Konstruktor 0); der Sprung im Motor leert die Liste, setzt die Nummer aber nicht zurück (grep `nr = 0` in `welt_motor.html`: kein Treffer).
4. **Polizei I fragt mit dem Läufer oder nur mit der Nummer** – geprüft: `polizei.js` Zeile 233 `this.schweigt(M.m || { nr: M.nr })`; NPC I fragt mit dem Läufer (`npc.js` Zeile 142).
5. **Ein Vorläufiger hat keine Akte** – geprüft: `_temp(m)` liefert ein neues Objekt je Aufruf (`temp: true`), nichts davon wird behalten; `schweigt(id)` findet deshalb nichts (Ausgangswert B11).
6. **Der Sprungpunkt-Text widerspricht dem Kern** – geprüft am Kern: `uniform()` setzt nur die Kleidung; der Probe-Knopf „Fahndung hier“ meldet eine Tat „gesehen“ mit der jetzigen Beschreibung (`P.meldung(T, 'zeuge', true, -1)`), `passt()` vergleicht die Kleidung – in Uniform also erkannt; das Enttarnen nach 20 s bis 10 m gilt nur, solange nicht schon nach der Uniform gesucht wird.
7. **Prüfungen anderer Kerne vergleichen `npc2.js`, `betriebe.js`, `gesamt.js` mit alten Ständen** – geprüft: `k3-polizei2.cjs` (`unberuehrt` seit 148d447, darunter `npc2.js`), `k3-gesamt.cjs` G10 („übrige Kerne unverändert seit 31329a0“). Nach der Änderung wird der Vergleichsstand auf den Commit dieser Berichtigung gesetzt (wie in Lauf 14, 15, 17).
8. **Flacher Klon:** die Vergleichs-Commits 3e4d052, 7382d66, b0d6ad6, 148d447 sind da; 60dae3b fehlte bei Tiefe 80 und ist nach `git fetch --deepen=80` da (F78).

## 6. Messwerte (27.11.2026, nach dem Bau)
- **Pleiten über 12 Spielmonate** (`node test/k3-pleiten-messung.cjs --not 30`, `art/karte3/pleiten-messung-a.txt`; Ausgangswert `art/karte3/pleiten-ausgangswert-a.txt`): je Monat 0 0 0 4 7 4 6 3 5 9 6 3 → **47 Pleiten auf 305 Läden (15,4 %)**, mit und ohne Spieler gleich; vorher 57 bzw. 55 (18,7 / 18,0 %). Läden mit Pleite 32 (vorher 36), mehrfach 12 (vorher 18); Opfer-Läden des Spielers pleite 0 von 10 (vorher 2); Geldmenge unverändert 48,2 → 51,0 Mio. DM; Geldfehler 0. Nach Art: Kiosk 8/33, Kneipe 8/43, Imbiss 5/27, Blumen 4/9, Reisebüro 4/4, Trödel 2/11, Café 1/12. Nur gemessen, nicht gebaut: 60 Not-Tage → 39 Pleiten (12,8 %).
- **Befund:** Die längere Frist verschiebt die Pleiten nur; dieselben rund 30 Läden tragen sich nicht. Das Ziel „rund 1–2 % im Jahr“ ist über die Frist nicht erreichbar – Frage an den Projektinhaber (Kurzstand).
- **Prüfungen (Node, ohne Gegenproben):** `k3-npc2` 11/11 (B11 neu), `k3-betriebe` 10/10, `k3-polizei` 10/10, `k3-polizei2` 10/10, `k3-gesamt` 11/12 (G4 = Befund Verkehr wie bisher; G12 mit P11 grün; G9, G10 grün).
- **Gegenproben Polizei II:** 89 von 89 rot, frisch gelaufen am 27.11., 16:44–16:53 auf dem Stand vor den Änderungen dieses Pakets (`art/karte3/polizei2-gegenproben-a.txt`); keine Stelle musste nachgeführt werden.
- **Probe-Spieldatei** `dist/der-block-karte3-probe-a.html` (16,8 MB), Ladetest `test/k3-ausbau-a-welt.cjs`: ok (Daten D bis auf die Sprungpunkte gleich der Probe Gamedesign; Bestochener ohne Akte schweigt 14 Spieltage, Unbeteiligter nicht; Laden schließt an der 30. Not-Prüfung ab Spieltag 0; Wache: Uniform, dann Fahndung → Beschreibung „uniform“, erkannt). Hauptspieldatei byte-gleich neu gebaut.
- **Sprungpunkte:** „Test: A1 – Bestechen, wenn die Benannten voll sind (er schweigt)“, „Test: A1 – Laden in Not (Pleite erst nach 30 Tagen)“, berichtigt: „Test: Polizei II – Wache (Uniform, Gewahrsam)“.
