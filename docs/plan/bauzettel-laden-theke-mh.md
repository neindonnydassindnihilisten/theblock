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

---

# H2b2 – Welt-Schicht (Lauf H 17, Auftrag 2026-12-09-2349-h2b2)

## 09.12.2026, 23:50 – Bauzettel H2b2

## Quellen
- Wie H2b1 (oben): Entscheidung 09.12., 00:42 (`geplant-nicht-im-plan.md` 9), `erfahrungen.md` Zeile 103, `mechaniken-plan.md` Strang H, H2 (Stand 09.12.).
- `strang-lauf.md` 3b (b), (c) (Stand 09.12., 01:30): Probe als eigene Datei, gemeinsame Datei `welt3.py` nur im markierten Abschnitt (`MH-H H2b`).
- Kurzstand H „Nächstes Paket“ (Stand Lauf 16): Verkäufer am Verkäuferplatz, Waren als Platzhalter mit Preisschild, Hand zeigt, Zettel, Kaufen mit der Aktionstaste; `im_laden`, `betriebe`, `spieler.boden` verdrahten; Sprungpunkt „Test: Laden kaufen“.
- `aktionen_schicht.js` (Strang M, M1c/U2, Stand 09.12.): Taste E an `window` (Blasenphase), `window.__tname('KeyE')`, `window.__taste`.
- `haus_innen_schicht.js` (H1c/H1b/H2a): Häuser, Erzeuger `gen`, Zeichen-Haken `__hiZeichne`, Grauraum-Darstellung.

## Annahmen (vor dem Bau im Spiel bzw. Code nachgesehen)
1. Der Erzeuger rechnet in Motor-Koordinaten (x, z) ohne Spiegelung – `haus_innen_schicht.js` ruft `gen.frei(nr, x, z, …)` mit `sp.x`, `sp.z`; der Kern nimmt `spieler.y` als z (Node-Test `k3-laden-theke.cjs` ebenso).
2. Vorwärts des Motors ist (sin g, −cos g) – `kampfprobe_schicht.js` Zeile 46 und 69; der Kern misst Winkel als atan2(dx, dz) → Blick = atan2(sin g, −cos g).
3. Wirtschaft, Geld, Betriebe und Sucht der Seite heißen `__wirtschaft().w`, `__geld().g`, `__betriebe().b`, `__ausbauA().a10.su` (aktionen_schicht.js Zeilen 16–28, ausbau_a_probe.js 434).
4. `sucht.js` liest `this.im_laden` bei jeder Abstandsfrage (Zeile 58) – nachträglich setzen genügt.
5. Kiosk L183 (Haus 107250): Kern-Einrichtung mit 3 Haken am Regal (Zigaretten, Zeitung, Flachmann) – in Node nachgerechnet (Lauf 17); L175 (107247): 3 Haken an der Wand.
6. Ein Fang-Hörer an `window` läuft vor dem Hörer der Aktionsschicht (auch bei `window.dispatchEvent`, Ziel-Phase: Chrome ruft Fang-Hörer zuerst).

## Verbindungsplan
- Liest: Häuser-Schicht (aktive Häuser, Erzeuger), Kern `laden_theke.js`, Wirtschaft, Geld, Betriebe, Sucht, Uhr der Welt, Figur (`sp`, `steht`, `kam`).
- Schreibt: nur über den Kern (`kaufe` → `sucht.kaufe` bzw. `wirtschaft.spieler_kauft` → `geld.bezahle`); `Sucht.im_laden` wird gesetzt.
- Nie: Kauf ohne offenen Zettel; E fangen, wenn kein Zettel offen ist (sonst wären die Aktionen im Laden tot); im Geschoss über dem Laden „im Laden“; Bild ohne MH_H2; Änderung an Motor, Kern, `aktionen.js`, Karte.
- Gemessen mit `test/k3-laden-theke-welt.cjs` (LTW1–LTW8, Gegenproben 0, unsichtbar, ohnee, ohneboden, ohnesucht, starr).

## Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar)
- **WH84 Zeigen per Blick:** kein eigener Knopf; in Schulter- und Ich-Sicht zeigt die Kamera, sonst die Figur. Die Figur streckt einen Arm (Grauraum-Stab) zum gezeigten Haken, das Kärtchen bekommt einen gelben Rahmen.
- **WH85 Taste E:** nur bei offenem Zettel kauft E (Fang-Hörer vor der Aktionsschicht); ohne Zettel geht E unverändert an die Aktionen.
- **WH86 Darstellung:** Verkäufer als Grauraum-Figur (Körper, hellere Brust vorn, Kopf; „reicht“ = Arm nach vorn), Waren als Kärtchen 0,3 × 0,3 m mit Preisschild, zum Kundenplatz gedreht. Keine Bilder, keine Namen (Papierpuppe und fal-Bilder erst nach Stilprüfung, Plan 4a).

## Was nicht
Kein Bild, kein Name, keine Änderung am Kern `laden_theke.js`, an `aktionen.js`, Motor, Karte, Generator; nicht in der Hauptfassung (Frage 13).

## Prüfung zuerst (`test/k3-laden-theke-welt.cjs`, aus einem Arbeitsordner, je Lauf rund 3–4 min)
LTW1 Sprungpunkt vor der Tür, hinein mit W, Laden betreten, Sucht fragt die Schicht · LTW2 Bild mit/ohne Schicht (≥ 400 Pixel), Verkäufer am Platz des Kerns, Kärtchen an den Haken, Arm und Rahmen beim Zeigen · LTW3 Zettel (Ware, Preis, Grundpreis 1996, Lager, Bild-Schlüssel), 30° daneben kein Zettel · LTW4 Kaufen mit E (Bargeld −Preis, Kasse +Preis, Lager −1, Kippen mehr, E läuft nicht weiter, die Schicht kauft genau einmal) · LTW5 ohne Zettel kein Kauf, E läuft weiter · LTW6 Obergeschoss nicht im Laden · LTW7 Verkäufer blickt zum gezeigten Haken bzw. zur Figur, reicht nach dem Kauf · LTW8 keine Seiten- und Schichtfehler · LTW9 Laden zu und Sicht von oben: kein Zettel, kein Kauf.
Gegenproben `--gegenprobe 0|unsichtbar|ohnee|ohneboden|ohnesucht|starr`.

## Woran fertig (H2b2)
LTW1–LTW9 grün auf der Probe mit `MH_H2=1`, Ausgangswert ohne Schicht rot, Gegenproben rot, zweiter Prüfer behandelt. Hauptfassung erst mit Frage 13.

## Zweiter Prüfer H2b2 (Lauf H 17, 10.12.2026, 00:0x) – 18 Befunde
1. Nach einem Fehler in der Schicht blieb der Laden „betreten“ und E kaufte überall → nach einem Fehler verlässt die Schicht den Laden, E und Bild prüfen den Fehler; LTW8 liest den Fehler der Schicht.
2., 3. Von oben und im Flug zeigte der Blick ohne Hand und Bild, E kaufte → Zeigen nur in Schulter- und Ich-Sicht (WH84); neu LTW9 (von oben).
4. Im Kampf fing die Schicht E → im Kampf nie.
5. Laden zu: Zettel und „[E] Kaufen“ offen → nur bei offenem Laden (WH87); LTW9 (zu).
6. Zettel unter dem Hinweis der Aktionsschicht → Zettel höher (140 px). **Offen:** der Hinweis „[E] …“ der Aktionsschicht steht im Laden weiter daneben (Strang M, Frage 15).
7. Verkäufer und Waren erst nach dem Betreten sichtbar → **offen, Design** (Frage 15).
8. Gründe der Sucht als „Nein“ → Texte ergänzt.
9. Auslage auf dem Tresen steckte in der Platte → Kärtchen steht 0,27 m höher. Nicht in der Welt geprüft (beide Testläden haben Regal bzw. Wand).
10. „Reicht“ in echter Zeit statt Spielzeit → **offen** (1 s, nur Darstellung).
11. Puffer jedes Bild neu → nur bei Änderung (Laden, Zeigen, Verkäufer, Figur 2 cm). Zeigen läuft weiter jedes Bild (Kern; Zähler `nein` daher nur grob).
12. Sprungpunkt mit fester Tür ungeprüft → LTW1 misst Abstand und Blick zur Tür des Erzeugers (2,50 m, Kosinus 1,00).
13. LTW8 sah selbst gefangene Fehler nicht → liest `fehler`.
14., 15. E-Weiterleitung und „wer kaufte“ ungeprüft → Zähler nach der Schicht (LTW4: 0, LTW5: 1), `zahl.gekauft` +1.
16. Arm und Rahmen ungeprüft → LTW2 je Haken. Lage der gezeichneten Form selbst (Dreiecke) bleibt ungeprüft außer über die Pixel.
17. LTW7 still übersprungen → je Haken; LTW3 prüft Grundpreis, Lager, Bild-Schlüssel.
18. Gegenproben-Belege, „Woran fertig“, Ausgangswert erst nach dem Bau → Belege `ltw-gegenprobe-lauf17.txt`, Abschnitt oben; der Ausgangswert läuft auf der Probe, die vor der Schicht gebaut wurde (`probe-h-vorher.html`, 23:5x, vor dem ersten Code der Schicht), dort fehlt mit der Schicht auch der Kern in der Seite – „Kern da, Schicht fehlt“ misst die Gegenprobe `0`.

## 10.12.2026, 00:5x – Bauzettel H2b3 (Lauf H 18, Auftrag 2026-12-10-0050-h2b3)
Frage 14 (Kurzstand H) ohne Antwort → Vorschlag nach Vorgabe 4b (`mechaniken-plan.md`): Essen macht satt und heilt, Arznei heilt, Kleidung wechselt die Kleidung; Bier, Zeitung usw. bleiben „bezahlt und verbraucht“. Keine neuen Waren und keine anderen Preise (Design, bleibt Frage 14).

## Quellen
- Entscheidung 09.12., 00:42 „richtige Stores … Kaufen“ (`mechaniken-plan.md` H2), Stand 09.12.
- Entscheidung 14.11., 02:21 „Essen wirkt“ (`geplant-nicht-im-plan.md` 2), Stand 09.12.; Ausbau 27.11. „Leben, Tod, Krankenhaus“ (`bauzettel-leben-ab.md`, Regeln `leben.js` REGELN: essen_plus 10, satt_s 2 h, verband_plus 25).
- Entscheidung 25.11. Loswerden „Beschreibung ändern (Kleidung, Auto)“ (`polizei2.js` Kopf, `aktionen.js` Q_POL), Stand 25.11.
- `daten/wirtschaft.json` (Waren und Grundpreise 1996), Stand 25.11.; Vorbild San Andreas: Essen gibt Leben (`re3-studie.md` 36).
- Kurzstand H Frage 14 (Vorschlag Lauf H 16).

## Annahmen (vor dem Bau an den Daten geprüft)
1. Die Waren mit Essen gibt es so in `daten/wirtschaft.json`: Döner oder Mahlzeit (imbiss), Currywurst, Pommes, Mittagessen, Bockwurst, Brötchen, Stück Kuchen (bäckerei, café) – geprüft (Liste aller Arten ausgegeben).
2. Preise: Aktion „Essen am Imbiss“ zahlt `leben-daten.json` preis 5,0 = Döner 5,0 der Wirtschaft (gleich); Verband 12 DM = Arznei 12,0 (gleich); **Jacke 139 DM (polizei2 REGELN) ≠ Kleidungsstück 49 DM** (Wirtschaft) – im Laden gilt der Zettel (WH90), Frage 16.
3. Vor H2b3 hing in keinem Kleidungsgeschäft etwas (`lw-vorher-lauf18.txt`: 0 Kleidungsgeschäfte mit Store), danach 39.
4. In der Welt sind `__leben().L` und `__polizei2().Q` die Kerne, die auch die Aktionen benutzen (`leben_probe.js` Z. 96, `polizei2_probe.js` Z. 70) – nachgesehen.
5. `leben.darf_handeln()` sperrt Krankenhaus, Gewahrsam/geschützt, im Auto, Liegen – dieselbe Sperre wie `iss()`; `polizei2.frei_fuer_handlung()` sperrt Gewahrsam und Unterschlupf – wie `kaufe_kleidung()`.

## Verbindungsplan
| Verbindung | Weg | Darf nie | Gemessen |
|---|---|---|---|
| Laden → leben.js | `ware_darf(art)` vor dem Bezahlen, `ware_wirkt(art, {laden, kosten})` danach (MH-H H2b3) | zahlen ohne Wirkung; wirken ohne Zahlung; Essen trotz satt/gesund | LW1, LW2, LW3, LW6 |
| Laden → polizei2.js | `ware_darf()`, `ware_wirkt({laden})` (MH-H H2b3) | Kleidung in Gewahrsam; Kauf ohne neue Kleidung | LW4 |
| Laden → Wirtschaft | wie H2b1: `spieler_kauft` (Preis des Zettels, Lager, Kasse) | Geld an der Wirtschaft vorbei | LW1–LW5 Bargeld/Kasse/Lager |
| Schicht → Kerne | `laden_theke_schicht.js` übergibt `leben`, `polizei2` | ohne Kern eine Wirkung im Zettel versprechen | Zettel nur mit übergebenem Kern (Kern `_wirkung`) |

## Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar) – WH88–WH93 in `wahlen-h.md`

## Prüfung zuerst (`test/k3-laden-wirkung.cjs`, rund 13 s; `--gegenprobe` rund 1 min)
LW0 Wirkung im Zettel nach fester Tabelle, LW1 Essen wirkt, LW2 satt/gesund → nein ohne Bewegung, LW3 Arznei, LW4 Kleidung (auch: jedes Kleidungsgeschäft mit Store hat sie an der Wand; Gewahrsam → nein), LW5 übrige Waren ohne Wirkung, LW6 gesperrt (Auto, Krankenhaus), LW7 kein Geld. Ausgangswert `art/karte3/h-innen/lw-vorher-lauf18.txt`: 6 von 8 rot (LW5, LW7 waren schon richtig). Gegenproben wirkungweg, vorbezahlt, verbandessen, kleidungweg, allesessen, ohnesperre.

## Woran fertig (H2b3)
LW0–LW7 grün über alle Läden mit Store, Gegenproben 6 von 6 rot, `k3-laden-theke.cjs` grün (jetzt mit Kleidungsstück an der Wand), `k3-leben.cjs`, `k3-polizei2.cjs`, `k3-sucht.cjs` grün, Welttest `k3-laden-theke-welt.cjs` auf der Probe grün. Hauptfassung erst mit Frage 13 (`MH_H2`).

## Zweiter Prüfer H2b3 (Lauf H 18, 10.12.2026, 01:1x) – 14 Befunde, behandelt
1. Nein zählte nicht in `leben.z.abgewiesen` / `polizei2.z.abgelehnt` → `ware_darf` zählt jetzt wie `iss()`/`kaufe_kleidung()`.
2. Gründe `fahrgast`, `keine_wirkung` ohne Text in der Schicht → ergänzt (Texte als Stelle in `namen-stellen.json`).
3. Ereignisdaten ungeprüft → LW1/LW3 prüfen `laden` und `kosten` von `spieler_geheilt`, LW4 `laden` und `gesehen` von `kleidung_neu`; Gegenprobe `ohnedaten`.
4. Ohne übergebenen Kern ungeprüft → neu **LW8** (Zettel ohne Wirkung, Kauf nur bezahlt); Gegenprobe `wirkungohnekern`.
5. Leben anders verknüpft als im Spiel (F58) → die Prüfung baut Leben mit `verknuepfe` wie `leben_probe.js`; LW6 prüft jetzt auch Gewahrsam, Unterschlupf, Fahrgast.
6. Kleidung im Auto und im Unterschlupf ungeprüft → LW4 prüft beides.
7. Fahndung beim Kleiderkauf ungeprüft → LW4 mit einer Streife, die die Figur erkennt: Beschreibung bekommt die neue Kleidung, `gesehen: true`.
8. Zustand/Gleichlauf: die Wirkung schreibt nur Felder, die `zustand()` von Leben und Polizei II schon führen (leben, satt_bis, Zähler, kleidung, n_kl); **offen:** `satt_bis` steht nicht in `spielstand.js` (älter als H2b3, Strang M).
9. Gegenproben trafen auch andere Regeln → das Skript nennt jetzt „dazu rot“; die Nebenwirkungen sind folgerichtig (ohne Wirkung kein Verband, keine Kleidung …), jede Zielregel ist rot.
10. Kein Rückweg, wenn `ware_wirkt` wirft → abgefangen, Kauf bleibt gebucht, Fehler in der Rückgabe und in der Konsole; `ware_wirkt` bucht nichts (nur heile/melde). Rückbuchung bewusst nicht (eine zweite Buchung wäre selbst fehleranfällig) – kippbar.
11. Verdrahtung: Namen richtig (bestätigt).
12. Kern kommt nach dem ersten `start()` → die Schicht reicht `leben`/`polizei2` je Bild nach; neuer Welttest **`test/k3-laden-wirkung-welt.cjs`** LWW1–LWW3 (Kerne der Welt, Nachreichen, echter Kauf im Imbiss L111: +10, satt), Gegenprobe `?ladentheke=ohnewirkung` rot.
13. Texte im Zettel ohne Rückfrage → als Stelle in `namen-stellen.json` (Frage an den Projektinhaber mit dem Namens-Sheet).
14. Einteilung der Waren ist Erfindung → so als kippbare Wahl WH88/WH93 und Frage 14 notiert; Preise: Currywurst 3,50, Pommes 2,50, Mittagessen 9,50 usw. zahlen im Laden ihren Zettelpreis, die Aktion „Essen am Imbiss“ zahlt 5 DM (`leben-daten.json`) – zwei Wege, zwei Preise wie bei der Kleidung (Frage 16).

## Ergebnis H2b3 (Lauf H 18)
`lw-lauf18.txt` LW0–LW8 grün (288 Läden mit Store, 482 Haken, 39 Kleidungsgeschäfte, Wirkung satt 80, heilt 16, kleidung 39); Ausgangswert `lw-vorher-lauf18.txt` (erste Fassung, 6 von 8 rot) und `lw-vorher2-lauf18.txt` (alter Kern gegen Fassung 2: 7 von 9 rot); Gegenproben `lw-gegenprobe-lauf18.txt` 8 von 8. `ht-lauf18.txt` HT0–HT8 grün (jetzt 288 Läden, 482 Haken). Welt: `lww-lauf18.txt` LWW1–LWW3 grün, Gegenprobe `lww-gegenprobe-lauf18.txt` rot; `ltw-lauf18.txt` LTW1–LTW9 grün (Probe vor dem Nachreichen gebaut). `k3-polizei2.cjs` Q1–Q10 grün, `k3-sucht.cjs` grün, `k3-leben.cjs` L1–L11 grün außer L10 (Vergleich „unberührt“ gegen f9005ac: `tools/welt_motor.html` schon vorher geändert, seit 03.12.; `src/k3/polizei2.js` jetzt mit Absicht, Abschnitt MH-H H2b3). Die Mutationsläufe von Leben und Polizei II liefen über 15 min und wurden abgebrochen (offen wie in Lauf 16).
