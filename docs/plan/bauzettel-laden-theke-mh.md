# Bauzettel H2b – „richtige Stores“: Verkäufer, Waren an der Wand, zeigen, Zettel, kaufen (Strang H, Lauf 16)

Auftrag 2026-12-09-2250-h2b (Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00; Plan `mechaniken-plan.md` Strang H, Paket H2). Teil von H2: H2a (Räume, Tresen, Lager) steht bis auf Frage 13 und bleibt hinter `MH_H2`; H2b baut darauf und bleibt ebenfalls hinter `MH_H2`.

**Teilung (strang-lauf.md 6b „zu groß → teilen“):**
- **H2b1 (dieser Lauf):** Kern `src/k3/laden_theke.js` und Prüfung `test/k3-laden-theke.cjs` in Node auf denselben Daten wie das Spiel (Erzeuger `innen_gen.js` mit `innen_laden.js`, `art/karte3/wirtschaft.json`, `daten/wirtschaft.json`, `geld-orte.json`).
- **H2b2 (nächster Lauf):** Schicht in der Welt (Verkäufer als Figur hinter dem Tresen, Waren als Platzhalter an der Wand, Hand zeigt, Zettel als Blatt, Kaufen mit der Aktionstaste), Welttest, Sprungpunkt „Test: Laden kaufen“.
- **H2b3:** weitere Kerne als Besitzer ihrer Waren (Kleidung über `polizei2.js`, Verband und Essen über `leben.js`, Werkzeug über `inventar.js`, Gitarre über `kleinkram.js`).

## Quellen
- Entscheidung 09.12., 00:42 (`geplant-nicht-im-plan.md` Abschnitt 9, Stand 09.12.): „Läden: richtige Stores wie früher (Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild, Werten, Kaufen)“.
- `erfahrungen.md` Zeile 103 (Stand 13.11., Ideen-Durchgang): „Verkäufer hinter der Theke, die Waren hängen an der Wand hinter ihm (Nagel, Preisschild am Faden), man zeigt mit der eigenen Hand darauf; Zettel mit Bild, Text, Werten und Kaufen. Waren einzeln ansehen.“
- `mechaniken-plan.md` Strang H, H2 (Stand 09.12.): „Verkäufer hinter der Theke, Waren an der Wand, mit der Hand zeigen, Zettel mit Bild, Werten, Kaufen“; Grenzen Abschnitt 5 und 4a (keine Bilder ohne Stilprüfung, keine Namen).
- `bauzettel-haeuser-innen-mh.md` Abschnitt H2 (Stand Lauf 15): Plätze `kunde`, `verkaeufer`, `kasse`, Möbel `tresen`, `regal` (theke: „Waren an der Wand, H2b füllt es“).
- `wirtschaft.js` `spieler_kauft(L, name)` (A10a, Stand 29.11.): der Spieler kauft wie ein Bewohner, Preis nach Lager, Geld über `geld.js` (`bezahle`), „Offen und Nähe prüft der Kern, der kauft“.
- `sucht.js` `kaufe(laden)` (Stand Ausbau): Zigaretten gehören der Sucht (Kippen zählen), Kauf über die Wirtschaft.
- Regel „Geld nur über geld.js“ (`strang-lauf.md` 7), Maßstab „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Jeder Laden mit Raum hat `kunde`, `verkaeufer` und (außer halle) genau einen Tresen mit `laden = id` – geprüft: HL3/HL4 grün über alle 448 Läden (`hl-lauf15.txt`); Beispiel 107237/L207: Tresen 1151,4–1152 × 1025,4–1027, Regal 1150,1–1150,5 dahinter.
2. Die Waren eines Ladens stehen in `daten/wirtschaft.json` `arten[art].waren` (0–3 je Art, z. B. fleischer „Aufschnitt 100 g“, „Bockwurst“; kiosk 3) – geprüft, Liste aller Arten im Lauf ausgegeben; Arten ohne Waren (bank, friseur, post …) bekommen keine Warenwand.
3. Läden-IDs von Erzeuger und Wirtschaft sind dieselben (`L207`) – geprüft an 107237.
4. Blickrichtung wie `kampfprobe.js`: Richtung `[sin b, cos b]` in (x, y) der Karte; Höhe y des Erzeugers = Boden des Geschosses (L207: 4,8).
5. `sucht.js` misst die Nähe zu Tür oder Mitte (8 m); vom Kundenplatz aus ist das in kleinen Läden erfüllt – wird von HT5 für jeden Laden mit Zigaretten gemessen, nicht angenommen.

## Regeln (Wahlen WH74–WH80, entschieden nach Vorschlag, 09.–11.12., kippbar)
- **WH74 Warenwand:** theke mit Regal → Vorderseite des Regals (Seite des Verkäufers); sonst die Wand hinter dem Verkäufer (Strahl vom Verkäufer weg vom Kunden auf 1,5 m Höhe, höchstens 3 m); ohne Wand dort → Auslage auf dem Tresen.
- **WH75 Haken:** je Ware ein Haken, 0,5 m Abstand längs der Wand, mittig um die Linie Kunde–Verkäufer, Höhe 1,6 m über Boden (zweite Reihe 1,2 m, wenn die Breite nicht reicht); 0,05 m vor der Wand; nur wo Verkäufer und Kunde ihn sehen.
- **WH76 Zeigen:** die Figur steht im Verkaufsraum auf der Seite des Kunden; gezeigt wird der Haken mit dem kleinsten Winkel zur Blickrichtung, höchstens 12°, höchstens 8 m, Sicht frei (Augenhöhe 1,6 m).
- **WH77 Zettel:** Bild (Schlüssel `ware:<art>:<nr>`, Platzhalter, kein fal-Bild), Text = Warenbezeichnung aus den Daten (Gattung, kein Name), Werte: Preis jetzt, Grundpreis 1996, Lager (da / knapp / leer), Besitzer-Kern.
- **WH78 Kaufen:** nur mit offenem Zettel, Figur im Verkaufsraum auf der Kundenseite, Laden offen. Waren mit eigenem Kern (Zigaretten → `sucht.js`) über diesen Kern, sonst `wirtschaft.spieler_kauft`. Der Laden-Kern bucht nie selbst.
- **WH79 Verkäufer:** da, solange der Laden offen ist; steht am Verkäuferplatz, blickt zur Figur, beim Zeigen zum Haken, nach dem Kauf 1 s „reicht“.
- **WH80 Ohne Store:** Vorlage halle (kein Tresen) und Waren mit einem Besitzer-Kern, der noch nicht angeschlossen ist (Kleidungsstück → `polizei2.js`, H2b3), hängen nicht an der Wand – Kauf dort wie bisher über die Aktionsschicht.
- **WH81 Nähe im Laden:** `sucht.js` misst 8 m zu Tür oder Mitte; im Verkaufsraum gilt die Figur als nah (kleiner markierter Abschnitt `MH-H H2b` in `sucht.js`, Haken `im_laden`). Grund: erster voller Lauf HT5 28 rot „zu_weit“ (`ht-vor-wh81-lauf16.txt`).

## Was nicht
Keine Welt-Schicht (H2b2), keine Bilder, keine Namen, keine Änderung an Karte, Generator, `aktionen.js`, `wirtschaft.js`, `innen_gen.js`, `innen_laden.js`; `sucht.js` nur der markierte Haken WH81; nichts in der Hauptfassung.

## Prüfung zuerst (`test/k3-laden-theke.cjs`)
HT0 Zählung · HT1 jede Wand-Ware hat einen Haken · HT2 Lage der Haken (Verkäuferseite, im Verkaufsraum, 1,0–2,0 m hoch, ≥ 0,35 m Abstand, 0,12 m dahinter nicht frei – Innenwand 0,1 m dick) · HT3 Sicht vom Kundenplatz frei · HT4 Zeigen (genau gezielt → diese Ware; 30° daneben → nichts; Verkäuferseite → nein) · HT5 Kaufen (Geld genau Preis von Bargeld in die Kasse, Lager −1; ohne Zettel, zu, kein Geld, leer → nein, nichts bewegt; Zigaretten über die Sucht) · HT6 Verkäufer (offen da und blickt zur Figur, zu weg, zeigt zum Haken) · HT7 fest (zweimal gleich, Zustand als JSON zurück).
Gegenproben (`--mut`): hakenvorn, ohnewand, zeigweit, kaufzu, kaufdoppelt, verkaeuferstarr, ohnesucht – jede muss ihre Regel rot machen.

## Woran fertig (H2b1)
HT0–HT7 grün über alle Läden mit Warenwand, Ausgangswert rot, Gegenproben rot; zweiter Prüfer; Kurzstand.

## Ergebnis H2b1 (Lauf H 16, 09.12.2026)
- Ausgangswert `art/karte3/h-innen/ht-vorher-lauf16.txt` (Kern fehlt, alles rot). Erster voller Lauf des Kerns: HT2 2 (Auslage in der Tresenmitte), HT5 28 (`zu_weit` der Sucht, WH81) – `ht-vor-wh81-lauf16.txt`.
- Nachher (Fassung 2 nach dem zweiten Prüfer) `ht-lauf16.txt`: **HT0–HT8 grün** über 249 Läden mit Warenwand, 443 Haken, 443 Käufe (31 Zigaretten über die Sucht), 514 Grenzfälle 11°, 3 529 Punkte außerhalb des Verkaufsraums (HT8); ohne Warenwand 146 Dienstläden (Bank, Friseur, Post …) und 30 ohne Kundenplatz (Hallen, Läden ohne eigenen Raum nach WH64); kein Theke-Laden mit Ware ohne Kundenplatz. Laufzeit rund 11 s.
- Gegenproben `ht-gegenprobe-lauf16.txt`: **8 von 8 rot** (neu `imladenimmer` → HT8).
- Bekannt, nicht in H2b1: die Wirtschaft führt je Art höchstens drei Wand-Waren (Läden der Karte: 184 mit keiner, 109 mit einer, 137 mit zwei, 46 mit drei; gezählt aus `daten/wirtschaft.json` und `wirtschaft.json`) – die Wand wirkt leer, bis die Wirtschaft mehr Waren je Art führt (Design-Frage). Die Waren tragen Gattungen („Warenkorb (Platzhalter-Einheit)“), keine Bilder.

## Zweiter Prüfer H2b1 (Lauf H 16, 09.12.2026, 23:1x) – 17 Befunde, behandelt
1, 2, 14. „Im Laden“ galt 0,3 m außerhalb (Nachbarraum durch die Wand) und auf jedem Geschoss → **WH82**: im Umriss ±5 cm und, wenn die Welt eine Bodenhöhe kennt (`spieler.boden`), auf dem Geschoss ±1 m; neue Regel **HT8** (Kundenplatz ja, Geschoss darüber nein, 0,5 m außerhalb nein, Sucht draußen über 8 m `zu_weit`), Gegenprobe `imladenimmer`. **H2b2 muss `spieler.boden` setzen**, sonst gilt nur die Draufsicht.
3. Grenze beim Zeigen nur mit 30° geprüft → HT4 jetzt 11° (zeigt) und 14° (nichts). 8 m und verdeckte Sicht beim Zeigen: **offen** (kein Fall in Läden unter 8 m Tiefe gebaut).
4. Werte des Zettels ungeprüft → HT4 vergleicht Preis, Grundpreis, Lager (auch „leer“), Besitzer, Bildschlüssel.
5. Gegenfälle → HT5 Kauf von der Verkäuferseite, „zu“ ohne Bewegung von Kasse und Lager; HT6 „reicht“ 1 s; Zahl der Läden ohne Schließzeit wird ausgegeben (0).
6. Wandprüfung am Boden → HT2 prüft in Hakenhöhe (Strahl) und „hinter dem Verkäufer“; das fand **11 Haken über Tisch oder Tresen** – der Kern sucht die Wand jetzt in Hakenhöhe (Fassung 2).
7. Sicht des Verkäufers → HT3 prüft beide.
8. WH81 ohne Gegenprobe → HT8 und `imladenimmer`.
9. Kauf ohne Gegenstand (Essen, Arznei, Benzin, Bier): **offen, Lücke H2b3** – die Wirtschaft hält keine Dinge; der Zettel sagt es (`werte.wirkung` null). Abweichung von WH80 bewusst: sonst hinge an fast keiner Wand etwas; Frage an den Projektinhaber (Frage 14).
10. Eigener Laden, Betrieb nicht offen → Kern fragt `betriebe.js` wie die Sucht (nein `eigener_laden`; zu, Verkäufer weg); HT5/HT6 prüfen es.
11. Haken nicht mittig → zuerst mittig um die Linie; `quer_max_m` und Toleranzen im Kopf des Kerns erklärt (WH82); Verkäufer blickt zum Kundenplatz, wenn die Figur nicht im Laden ist.
12. Hallen und vier Theke-Läden still ausgenommen → Ausgabe nennt Theke-Läden mit Ware ohne Kundenplatz (keine; die gemeldeten vier sind Läden ohne Raum nach WH64); Hallen fallen unter „ohne Kundenplatz“ (H2a WH72 gibt ihnen keinen Tresen).
13. Geld sauber; Mutationen im Spielcode wie im Erzeuger (`innen_laden.js`), bleibt.
15. Verdrahtung in `gesamt.js` fehlt → stimmt: Kommentar im Test berichtigt; **H2b2 verdrahtet `im_laden` und `betriebe`** in der Welt.
16. Stille Sprünge → Erzeuger-Fehler und fehlende Häuser zählen jetzt als HT0 rot; übrige Sprünge werden gezählt ausgegeben.
17. HT7 prüft jetzt auch „reicht“ nach der Rundreise des Zustands.
- Dazu gefunden beim Schärfen: zwei Haken in einer Richtung vom Kunden (Auslage vor dem Wandhaken) – Zeigen kennt nur die Richtung → Haken mindestens 6° auseinander (WH83).
