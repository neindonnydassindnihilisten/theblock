# Bauzettel Geld (Gamedesign-Lauf, 25.11.2026, 11:35) – Paket 1

Auftrag 2026-11-25-1135-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 mit der Fragerunde („Du entscheidest, einzeln kippbar“, „Eigener Zweig, Proben“). Alles hier ist **entschieden nach Vorschlag, 25.–27.11., kippbar**, soweit es nicht in `gamedesign-1125.md` Abschnitt 3 als Wahl des Projektinhabers steht.

## 1. Was gebaut wird
- `src/k3/geld.js` – Rechenkern Geld (gleiche Hülle wie `fundament.js`, Node und Browser, Stufe `folgen`, eigener Zufallsstrang `geld`):
  - **Töpfe**: jeder Ort, an dem Geld liegt, ist ein Topf mit zwei Zahlen in Pfennig (ganze Zahlen, nie Kommazahlen): `s` sauber, `w` schwarz. Arten: `bar` (Portemonnaie), `konto`, `versteck`, `kasse` (Läden, ab Paket 2), `npc` (Räuber, ab Paket 4/5 Benannte).
  - **Eine Buchung für alles** (`buche`): von Topf zu Topf, mit Grund. Geld entsteht nur in `schoepfe` aus einer benannten Quelle und vergeht nur in `vernichte` an einer benannten Senke (Listen `QUELLEN`, `SENKEN`); unbekannte Quelle oder Senke wird abgewiesen und gezählt.
  - **Schwarz wird nur durch `wasche` sauber** (Betrieb nötig, Paket 3). Jeder andere Weg ist gesperrt; `pruefe()` misst es.
  - **Kein Topf wird negativ.** Eine Buchung, die nicht gedeckt ist, wird abgewiesen (Rückgabe `false`, Zähler `abgewiesen`).
  - Spieler: `sp:bar`, `sp:konto` (Konto bei „Schweinspart“, Platzhalter-Marke der Karte), `sp:versteck:<id>`.
  - Handlungen: bezahlen (schwarz zuerst; „nur sauber“, wo verlangt), abheben am Automaten, einzahlen am Schalter (nur sauberes Bargeld), ins Versteck legen und herausnehmen, Bargeld verlieren (Tod: weg; Überfall: an den Räuber), Kontoführung im Monatstakt.
  - Anzeige-Daten: jede Änderung an `sp:bar` und `sp:konto` legt einen Eintrag „Betrag ±“ an (kurz einblenden); das Portemonnaie zeigt auf Wunsch Bargeld und davon schwarz; den Kontostand zeigt der Automat (Auszug), den Stand eines Verstecks nur das Versteck.
- `tools/karte3/geld_orte.py` → `art/karte3/geld-orte.json`: Geldautomaten an den Türen der drei Banken und der Post (aus `laeden.json` und `gehwege.json` → `tueren`), zwei Verstecke als Platzhalter an Fußwegen nahe dem Start. Daten zur Probe, kein Gebäude neu.
- `test/k3-geld.cjs` – Prüfung zuerst (Abschnitt 5), auf `art/karte3/geld-orte.json` (dieselbe Datei, die die Probe einbettet).
- Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html` (über `haeuser_probe.py`/`welt3.py` mit `GAMEDESIGN=1`): Geld im Entwickler-Menü (Geld dazu schwarz/sauber, Überfall auf mich, Tod), Taste **P** Portemonnaie, am Automaten und am Versteck kleine Knöpfe; Anzeige des Betrags kurz bei Änderung. Sprungpunkte „Test: Geld – …“ in „Neu zum Testen“. Hauptspieldatei bleibt unverändert.

## 2. Was nicht gebaut wird
Läden, Kassen, Lohn, Miete, Preise (Paket 2); Waschen über Betriebe, Schutzgeld, Überfall auf Läden (Paket 3); wer den Spieler überfällt (Paket 4/5 – hier nur ein Knopf); Kaution und Festnahme (Paket 7); Fahrscheine (Paket 9); Jobs, Aufstieg, Kampf. Aussehen von Portemonnaie, Scheinen und Anzeige: **Platzhalter** (Text), nicht festgelegt. Kein fal-Bild.

## 3. Verbindungsplan (verbindungen.md Abschnitt 3 und 4)
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Fundament (Uhr) | Monatstakt: 1 Spielmonat = 30 Spieltage (gamedesign-1125.md: ≈ 24 h echt bei 1 Spielminute = 2 s) | Gebühr doppelt oder ausgelassen; Takt hängt an Bildrate | Langlauf 3 und 12 Spielmonate: genau 3 bzw. 12 Abbuchungen je Konto |
| Fundament (Ereignisse) | `geld_einzahlung_ausweis` (> 20 000 DM bar), `geld_ueberfall_spieler`, `geld_verloren` | Ereignis ohne Ursache | Zähler je Art = Zahl der Auslöser |
| Fundament (Zufall) | eigener Strang `geld` (nur Langlauf-Handlungen im Test) | gleicher Lauf, andere Zahl | zwei Läufe mit derselben Saat: gleiche Prüfsumme |
| Läden, Kassen (Paket 2) | Topf `kasse:<laden>`; Bezahlen = Buchung bar → kasse | Geld verschwindet beim Kauf | Summenprüfung (Abschnitt 5, G1) |
| Waschen (Paket 3) | `wasche` ist der einzige Weg schwarz → sauber | schwarz wird ohne Betrieb sauber | G3 |
| Benannte, Überfall (Paket 4/5) | Topf `npc:<id>`; Überfall bucht bar → npc | Bargeld des Spielers vergeht beim Überfall | G1, G6 |
| Polizei (Paket 7) | Kaution 5 000 DM (`preise.json` `kaution`) aus bar oder Konto; Einzug von Ware, nicht von Geld (Entscheidung 25.11.) | – | später |
| Wohnung, Autohändler (später) | `bezahle(..., {nurSauber: true})` | schwarzes Geld kauft eine Wohnung | G4 |

## 4. Regeln mit Zahlen
| Regel | Wert | Herkunft |
|---|---|---|
| Startgeld | 50 DM bar, sauber; Konto 0 DM | `daten/preise.json` → `start` (altes Spiel); kippbar |
| Bezahlen | schwarz zuerst, dann sauber; „nur sauber“ (Konto, Wohnung, Auto vom Händler) | Entscheidung 25.11.; Reihenfolge: Vorschlag (sauberes Geld bleibt für das, was es verlangt) |
| Abheben am Automaten | in 10-DM-Schritten; höchstens 1 000 DM je Spieltag | **Annahme ohne Quelle** (Tagesgrenze der ec-Karte 1996 nicht gefunden) |
| Gebühr am fremden Automaten | 4 DM je Abhebung (Deutsch & Blank, Post); eigene Bank (Schweinspart) frei | Höchstentgelt zwischen den Banken 1993: „bis zu 400 DM ein Entgelt von maximal 4 DM“ (Immenga/Körber 1999); dass der Kunde es so zahlt: Annahme |
| Einzahlen | nur am Schalter der eigenen Bank, Mo–Fr 8:30–16:00, Do bis 18:00; nur sauberes Bargeld | Öffnungszeiten: Annahme (übliche Schalterzeiten); Bargeld nur sauber: Entscheidung 25.11. |
| Ausweis bei Einzahlung | über 20 000 DM auf einmal → Ereignis `geld_einzahlung_ausweis` (für Polizei/Verdacht später) | Geldwäschegesetz seit 29.11.1993: „von allen Leuten, die mehr als 20.000 Mark einzahlen wollen, den Personalausweis verlangen“ (taz 15.11.1994) |
| Kontoführung | 6 DM je Spielmonat; kein Dispo (Konto nie unter 0); fehlt Deckung → Rückstand, wird bei der nächsten Einzahlung beglichen | **Annahme ohne Quelle** (Girokonto-Gebühr 1996 nicht gefunden); kein Dispo: Vorschlag |
| Verlust | Tod: Bargeld weg (Senke `tod`); Überfall: Bargeld an den Räuber; Konto und Verstecke bleiben | Entscheidung 25.11. |
| Verstecke | beliebig viel, sicher vor Tod und Überfall; entdeckt werden können sie später (Polizei, Benannte) | Entscheidung 25.11. (Form); Entdecken: offen |
| Automaten | 4 (Schweinspart ×2, Deutsch & Blank, Post), rund um die Uhr | Lage: Türen der Banken der Karte; Zahl nach Quelle wären es mehr (Abschnitt 7) |
| Anzeige | Betrag ± blendet 3 s ein, wenn sich `sp:bar` oder `sp:konto` ändert; sonst nur Portemonnaie (Taste P) | Entscheidung 25.11. (Mischung); 3 s: Vorschlag |

## 5. Prüfung zuerst (test/k3-geld.cjs), Ausgangswert vor dem Bau
- **G1 Summe:** Summe aller Töpfe = geschöpft − vernichtet, getrennt für sauber und schwarz (± gewaschen). Gegenprobe: ein Topf wird am Kern vorbei verändert → muss anschlagen.
- **G2 Nie negativ:** kein Topf unter 0; ungedeckte Buchung wird abgewiesen. Gegenprobe: Topf direkt auf −1 setzen.
- **G3 Schwarz nur über Waschen sauber:** Zähler `w→s` außerhalb `wasche` = 0. Gegenprobe: `buche` mit Umwidmung versuchen.
- **G4 Nur sauber, wo verlangt:** Kauf mit `nurSauber` bei nur schwarzem Geld wird abgewiesen; Einzahlen von schwarzem Bargeld wird abgewiesen.
- **G5 Quellen und Senken benannt:** unbekannte Quelle/Senke wird abgewiesen und gezählt.
- **G6 Verlust:** Tod leert nur `sp:bar`; Überfall bucht `sp:bar` vollständig auf `npc:…`; Konto und Verstecke unverändert.
- **G7 Automat:** Tagesgrenze, 10-DM-Schritte, Gebühr nur am fremden Automaten, Kontostand reicht.
- **G8 Monatstakt:** Langlauf 90 und 360 Spieltage im Schnelllauf über `Welt.laufe` – genau 3 bzw. 12 Kontoführungen; Rückstand richtig.
- **G9 Anzeige:** jede Änderung an `sp:bar`/`sp:konto` erzeugt genau einen Eintrag, andere Töpfe keinen.
- **G10 Gleichlauf:** gleiche Saat → gleiche Prüfsumme; andere Saat → andere.
- **G11 Daten des Spiels:** Automaten und Verstecke aus `art/karte3/geld-orte.json`; jeder Automat liegt höchstens 3 m von der Tür seiner Bank (gehwege.json `tueren`), jeder Laden dazu existiert in `laeden.json`.
- **G12 Langlauf mit Zufallshandlungen** (12 Spielmonate, 20 000 Handlungen): G1–G3 nach jeder Handlung.
- Ausgangswert vor dem Bau: Kern fehlt → alle Prüfungen „fehlt“ (Rückgabewert 1).

## 6. Woran fertig
Alle G1–G12 grün, Gegenproben schlagen an; Probe-Spieldatei lädt ohne Fehler; im Ladetest rechnet der Kern in der Seite dieselbe Prüfsumme wie in Node; Sprungpunkte „Test: Geld – …“ in der Datei gefunden (F64); zweiter Prüfer gelaufen, Befunde behoben oder genannt.

## Quellen
- `docs/plan/gamedesign-1125.md` Abschnitt 3 „Geld“ (Stand 25.11., 11:21): Bargeld, Konto mit Automat, Verstecke; schwarz/sauber getrennt mit Waschen; Verlust; Anzeige-Mischung; Monatstakt.
- `docs/plan/erfahrungen.md` Abschnitt 8 (Stand 13.11.): echte Preise in DM, kein Geld für Töten/Stunts; Abschnitt 15: Beutel in Reitern (fällt hier weg zugunsten des Portemonnaies, Entscheidung 25.11.).
- `daten/preise.json` (Stand 13.11.): `start` 50, `kaution` 5000.
- `docs/plan/verbindungen.md` Abschnitte 2–4 (Stand 18.11.): eine Wahrheit, fester Takt, eigener Zufall, Verbindungskarte „Wirtschaft ↔ Orte“.
- `src/k3/fundament.js` (Stand 18.11.): Hülle, Stufen, `Zufall.strang`, `pruefe`, `pruefsumme`.
- Netz (25.11., gelesen über den Abruf-Agenten): taz, 15.11.1994, „Viel Papier produziert“ (https://taz.de/Viel-Papier-produziert/!1533632/) – 20 000 Mark, Ausweis, seit 29.11.1993; Immenga/Körber, RIW 1999 Beilage (koerber.jura.uni-koeln.de) – Höchstentgelt 4 DM bis 400 DM (1993), rund 38 000 Geldautomaten im Frühjahr 1997, Ende 1996 15 897 der Sparkassen; Bundesbank, Bankstellenbericht 2000 – neue Länder 2 455 Einwohner je Bankstelle (Ende 2000).
- Nicht gefunden: Tagesgrenze der ec-Karte 1996, Kontoführungsgebühr 1996, Gebühr für Kunden am fremden Automaten → als Annahme markiert.

## Annahmen
1. **Pfennig als ganze Zahl reicht** (größter Betrag: Bank-Heist 120 000 DM = 12 Mio. Pf, weit unter 2^53). Geprüft: `preise.json` größter Wert `villa.kauf` 600 000 DM.
2. **Die Karte hat genau drei Banken und eine Post** – geprüft an `art/karte3/stadt-haeuser/laeden.json` (L033 Deutsch & Blank, L034 und L035 Schweinspart, L305 Postamt).
3. **Jede Bank hat eine Tür im Gehwegnetz** – geprüft im Werkzeug `geld_orte.py` (bricht ab, wenn nicht) über `haeuser.json` (Körper mit `laden`) und `gehwege.json` → `tueren`.
4. **Der Monatstakt passt zur Uhr**: `Uhr.tag` zählt Spieltage ab 0; Monat = `floor(tag / 30)`. Geprüft in `fundament.js` (Uhr.tag).
5. **Die Stufe `folgen` gibt es** und läuft nach allen anderen – geprüft in `fundament.js` → `REIHENFOLGE`.
6. **Die Probe kann nach dem Motor ein eigenes Skript laufen lassen**, das `window.__k3()` liest (Welt, Spielerlage) – geprüft in `tools/welt_motor.html` Z. 502 (`window.__k3`) und Z. 489 (`K3W.spieler`).
7. **Tasten P frei**: geprüft in `welt_motor.html` Z. 286–287 (belegt: W A S D Q E C V N H M K F R T B G, 1–4, Leertaste, Esc).

## Quellen-Abgleich
Abgeglichen am 25.11.2026 (Lauf 1): gamedesign-1125.md, erfahrungen.md (8, 13, 15, 20), verbindungen.md (2–4), pruefer-vorlage.md gelesen. Studien: `re3-studie.md` Z. 120 (GTA 3: Tod = Krankenhaus, 1 000 Geld weg; bei uns nach Entscheidung 25.11. das ganze Bargeld, Konto und Verstecke bleiben), Z. 143 und **R22** („Anziehungspunkte mit Warteschlange (Automat, Bank, Haltestelle …)“) → jeder Geldautomat wird ein **Platz** im Fundament (`Plaetze`, Art `geldautomat`, 1 Platz), damit Passanten und Benannte ihn später belegen und anstehen können; `vorbilder.md` Z. 31 (Kritik an Red Dead Redemption Teil 1: „Geld hat wenig Nutzen“) → Geld muss später Dinge tragen, die man nur damit bekommt (Wohnung, Auto, Kaution). `gta2-studie.md`: nichts zu Geld. Keine Einträge im Register mit System „geld“.

## Ergebnis
(folgt nach dem Bau)
