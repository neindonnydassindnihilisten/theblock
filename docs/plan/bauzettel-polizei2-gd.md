# Bauzettel Polizei II – Loswerden (Kleidung, Auto, Lackierer, Untertauchen, Uniform), Festnahme, Wache, Kaution oder bis morgen sitzen (Gamedesign-Lauf 8, 26.11.2026, 06:4x; Fassung 1) – Paket 7

Auftrag 2026-11-26-0618-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56. Schlank nach dem Nachtrag 13:46 (`gamedesign-1125.md` Abschnitt 3): **„loswerden über Sicht und Warten, Lackierer, Kleidung, Versteck, Uniform; Festnahme mit Kaution.“** Entscheidungen 25.11.: „Loswerden: aus der Sicht und abwarten; Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen (Wohnung, Versteck); Uniformen von Einsatzkräften stehlen, anziehen und dadurch untertauchen“; „Festnahme: Wache, Kaution oder bis morgen sitzen, Waffen und Ware eingezogen.“ Lücken: „Festnahme zieht ‚Waffen und Ware‘ aus einem Platzhalter-Inventar ein; Uniformen bekommt man ohne Kampf (z. B. aus einem abgestellten Einsatzwagen, einer Wäscherei oder der Wache)“. Alles hier, was dort nicht steht: **entschieden nach Vorschlag, 25.–27.11., kippbar**.

## 1. Was gebaut wird
`src/k3/polizei2.js` (Hülle wie `fundament.js`, Node und Browser, Stufe `leute` nach `polizei`, eigener Zufallsstrang `polizei2`). Abhängigkeiten nur als Übergabe (F68): Polizei I `P` (Fahndung, Einheiten, `lage`, `plane`, `fahre`, `punkt_bei`, `frei`, `tat`, `meldung`, `ende`, `ende_melder`), Geld `G` (`bezahle`, `vernichte`, Töpfe), Orte `art/karte3/polizei2-daten.json` aus `tools/karte3/polizei2_daten.py`, Auto des Spielers als Rückruf (`auto()` → Nummer und Farbe, `lackiere(farbe)`), Tempo des Spielers.
1. **Merkmale gehören Polizei II:** Kleidung (`k0`, `k1`, …, `uniform`) und Auto (`<Nummer>/<Farbe>` im Auto, sonst keins). Polizei I liest sie über `merkmale()` (an der Instanz ersetzt, `polizei.js` unverändert).
2. **Beobachtet** heißt: eine Einheit (nicht auf Anfahrt) ist bis zur Erkennweite von Polizei I (40 m, nachts × 0,6) ohne Wand dazwischen – gleich, ob die Beschreibung passt.
3. **Kleidung kaufen** im offenen Kleidungsladen (bis 8 m vor der Tür, zu Fuß): neue Kleidung, Preis an die Kasse des Ladens. **Kleidung wechseln** kostenlos im Unterschlupf. Beobachtet und Fahndung läuft → die Polizei kennt die neue Kleidung (Beschreibung neu).
4. **Auto wechseln:** anderes Auto = andere Nummer – ergibt sich aus `auto()`. **Lackierer** (Werkstatt der Karte, bis 15 m vor der Tür, im stehenden Auto): Preis, 30 Spielminuten drin, danach neue Farbe.
5. **Untertauchen:** im Unterschlupf (Platzhalter-Wohnung, bis 5 m vor der Tür, zu Fuß) bist du drin: keine Sichtung, Fahndung läuft nach Polizei I ab („aus der Sicht und abwarten“). Rein/raus und Lackierer gelten gleich: **Drinnen schützt nur, wenn dich keiner hineingehen sah.** Beobachtet beim Hineingehen → „verbrannt“: die Polizei kennt die Tür (letzter Ort), die nächste Streife fährt hin, Festnahme an der Tür.
6. **Uniform:** an der Wache (nur ohne Fahndung) oder in einem offenen Waschsalon, bis 8 m vor der Tür. Beobachtet → eine Tat vor den Augen der Polizei (Diebstahl, Schwere 1, gesehen × 2). In Uniform passt die Beschreibung „Kleidung“ nicht mehr (außer die Polizei sah dich schon in Uniform). **Enttarnt:** bleibt eine Einheit 20 echte Sekunden am Stück bis 10 m bei dir (ohne Wand), fällt der falsche Kollege auf – gesehene Tat (Amtsanmaßung, Schwere 1, × 2), Beschreibung „Uniform“.
7. **Zugriff:** Erkennt eine Streife oder das SEK den Spieler (Regel von Polizei I: Abstand, Wand, Beschreibung), fährt sie zu ihm (nächster Punkt auf dem Spurnetz, neu geplant, wenn er sich mehr als 8 m bewegt, höchstens jede echte Sekunde). Sieht sie ihn 10 echte Sekunden nicht mehr, sucht sie wieder nach Polizei I. Sperren fahren nicht, greifen aber zu, wenn er nah ist.
8. **Festnahme:** eine Einheit, die ihn erkennt, ist bis 8 m bei ihm (SEK 15 m), 3 echte Sekunden am Stück, er ist zu Fuß oder sein Auto steht (unter 1 m/s); nie ohne Fahndung. Folgen: Ereignis `festnahme`, Platzhalter-Inventar (Waffen, Ware) und eine Uniform eingezogen, Bargeld bleibt; Fahndung zu Ende (Polizei I `ende()`), offene Melder abgebrochen, alle bisherigen Taten gelten als erledigt (eine spätere Meldung öffnet keine Fahndung). Der Spieler ist in **Gewahrsam an der Wache**.
9. **Kaution oder sitzen:** Kaution nach der Stufe bei der Festnahme 500 / 2 000 / 5 000 DM aus Bargeld (schwarz zuerst), Rest vom Konto; das Geld geht nach auswärts (Justiz). Reicht es nicht, wird nichts gebucht. Oder **bis morgen sitzen**: frei um 8 Uhr des nächsten Morgens, frühestens 6 Spielstunden nach der Festnahme. Danach steht er vor der Tür der Wache.
10. **Probe-Spieldatei:** Entwickler-Menü „Polizei II (Probe)“ (Kleidung kaufen, Unterschlupf rein/raus, im Unterschlupf umziehen, Lackieren, Uniform nehmen, Waffe/Ware dazu, Kaution zahlen, bis morgen sitzen), Zettel, Sprungpunkte „Test: Polizei II – …“.

## 2. Was nicht gebaut wird
Kampf und Gegenwehr, Verfolgungsjagd mit Rammen, Polizisten zu Fuß als Figuren, Polizeiwagen im Verkehr, Tod und Krankenhaus, Gericht und Strafe nach der Kaution (die Kaution verfällt hier – Platzhalter), Bestechen der Polizei, eigene Wohnung mieten (Immobilien später; die zwei Unterschlüpfe sind Platzhalter), Lackierer-Preise je Auto, Kleidung als Bild (nur Merkmal), Sprüche. Keine Änderung an `polizei.js`, `fuss.js`, `leute.js`, `npc.js`, `npc2.js`, `geld.js`, `wirtschaft.js`, `betriebe.js`, `verkehr.js`, `fahren.js`, `tools/welt_motor.html`, der Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| Polizei I (`polizei.js`) | `merkmale()`, `sicht()` (an der Instanz umhüllt), `fahndung`, `einheiten`, `lage/plane/fahre/punkt_bei/frei`, `tat`, `meldung`, `ende`, `ende_melder` | Festnahme ohne Fahndung, ohne Sicht, durch eine Wand; Sichtung im Unterschlupf; nach der Festnahme läuft die Fahndung weiter oder öffnet sich durch eine alte Tat neu; Polizei I ändert sich ohne Polizei II | Q3, Q5, Q6, Q7, Q10 |
| Geld (`geld.js`) | `bezahle`, `vernichte` (Senke `auswaerts`), Töpfe `sp:bar`, `sp:konto`, `kasse:<Laden>` | Geld aus dem Nichts oder verloren; Kaution halb gebucht; Bargeld bei der Festnahme weg | Q1, Q2, Q8 |
| Auto des Spielers (Motor) | `auto()`, `lackiere(farbe)`, Tempo | Festnahme im fahrenden Auto; Lackieren zu Fuß | Q2, Q6 |
| Orte (`polizei2-daten.json`) | Läden (Punkt vor der Tür, Öffnungszeiten), Werkstätten, Uniform-Orte, Unterschlüpfe, Wache | Kaufen im geschlossenen Laden oder fern der Tür | Q1, Q4 |
| Probe (Motor) | Ereignisse `festnahme`, `freigelassen`, `beschreibung_neu`, `enttarnt`, `verbrannt`; `gewahrsam` | Spieler läuft aus dem Gewahrsam | Ladetest |

## 4. Regeln mit Zahlen (alle **A**, wo nicht anders genannt)
| Regel | Wert | Herkunft |
|---|---|---|
| Erkennen, Wand, Nacht | wie Polizei I (40 m, × 0,6 von 21 bis 6 Uhr, `frei`) | Bauzettel Polizei I |
| Kleidung kaufen | 139 DM, offener Laden der Art `klamotten` (11), bis 8 m vor der Tür, zu Fuß | `daten/preise.json` → `jacke` 139 (altes Spiel, „geschätzt nach 1995“); 8 m wie „vor dem Laden“ in Betriebe |
| Lackierer | 1 800 DM, 30 Spielminuten, Werkstätten der Karte (9), bis 15 m vor der Tür, Auto unter 1 m/s | `preise.json` → `lack` 1 800 (altes Spiel); Form GTA 3 („Garagen … Lackierer (Fahndung weg)“, re3-studie.md 9) – hier nur neue Farbe, die Fahndung läuft ab; ein Preis für 1996 war nicht zu finden |
| Unterschlupf | 2 Platzhalter-Wohnungen (Wohnhaus-Tür nächst Markt und nächst Geld-Versteck V1), bis 5 m vor der Tür, zu Fuß | Entscheidung „Untertauchen (Wohnung, Versteck)“; Lage **A** |
| Verbrannt | beobachtet beim Hineingehen (Unterschlupf, Lackierer) → letzter Ort = Tür, nächste Streife im Zugriff zur Tür, Fahndung endet nicht, solange er drin ist | **A** |
| Uniform | Wache (nur Stufe 0) und 5 Waschsalons (offen), bis 8 m; beobachtet → Tat Schwere 1 vor den Augen der Polizei | Lücke „Wäscherei oder Wache“ (gamedesign-1125.md 3); Wache wie Polizei I |
| Enttarnt | 20 echte Sekunden (= 10 Spielminuten) am Stück bis 10 m, ohne Wand → Tat Schwere 1 (gesehen × 2), Beschreibung Uniform | § 132a StGB (Tragen inländischer Uniformen, Abs. 1 Nr. 4; Einziehung Abs. 4); Zahlen **A** |
| Zugriff | neu planen ab 8 m Bewegung des Spielers, höchstens 1 je echte Sekunde; 10 echte Sekunden ohne Sicht → Suche (Polizei I) | **A** |
| Festnahme | bis 8 m (Streife, Sperre), SEK 15 m; 3 echte Sekunden am Stück; zu Fuß oder Auto unter 1 m/s; nur mit Fahndung | Form GTA 3 („Festnahme: Wache, Waffen weg, Strafe nach Stufe“, re3-studie.md 8); Abstand: Gehweg liegt im Median 3,5 m (90 % 4,9 m, 95 % 5,9 m) neben der nächsten Spurlinie (gemessen 26.11., 3 000 Gehwegstücke); 3 s **A** |
| Eingezogen | Platzhalter-Inventar (Waffen, Ware) und Uniform; Bargeld, Konto, Verstecke bleiben | Entscheidung 25.11. („Waffen und Ware eingezogen“); Uniform: § 132a Abs. 4 StGB |
| Kaution | Stufe 1/2/3: 500 / 2 000 / 5 000 DM; Bargeld schwarz zuerst, dann Konto; Senke `auswaerts` | `preise.json` → `strafe` 500, `kaution` 5 000; Mitte **A** |
| Sitzen | frei um 8:00 des nächsten Morgens, frühestens 6 Spielstunden nach der Festnahme | Entscheidung „bis morgen sitzen“; § 128 StPO (Vorführung vor den Richter spätestens am Tag nach der Festnahme) – Uhrzeit **A** |

## 5. Prüfung zuerst (`test/k3-polizei2.cjs`, vor dem Kern; Ausgangswert `art/karte3/polizei2-ausgangswert.txt`)
Daten wie die Probe-Spieldatei (F58): Gehwegnetz gerundet wie `welt3.py`, Spurnetz wie `welt3.py`, `npc-daten.json` (Wände), `polizei-daten.json`, `polizei2-daten.json`, `wirtschaft.json` (Öffnungszeiten). Fahndungen werden über die Schnittstelle von Polizei I gebaut (`tat`, `meldung`; F69: jeder Fall prüft zuerst, dass es eine Fahndung und eine Einheit gibt). Sollwerte in `SOLL` (F66). Gegenproben: Mutationen des Kerns (`test/k3-polizei2-mutationen.cjs`, F65, F68). Tag 0 und Grenzen beidseitig (F67, F70).
| Nr. | Regel | Messung |
|---|---|---|
| Q1 | Kleidung | kaufen nur offen (Mo 7:00 ja, 6:59 nein, 18:30 nein, So nein), bis 8 m (7,9 ja / 8,1 nein), Geld genau 139 DM an die Kasse; neue Kleidung → Einheit bei 20 m erkennt nicht; beobachtet → erkennt (Beschreibung neu); ohne Fahndung keine Beschreibung |
| Q2 | Auto, Lackierer | anderes Auto → nicht erkannt; Lackieren nur im Auto, steht, bis 15 m (14,9/15,1), 1 800 DM; 30 Spielminuten drin (29 noch drin, 31 draußen, neue Farbe); drin keine Sichtung; beobachtet → verbrannt |
| Q3 | Untertauchen | drin keine Sichtung (Einheit 10 m, Beschreibung passt); Fahndung endet drin nach Polizei I; beobachtet → verbrannt → Zugriff zur Tür → Festnahme; umziehen drin kostenlos |
| Q4 | Uniform | Wache nur Stufe 0; Waschsalon nur offen, bis 8 m; in Uniform nicht erkannt; enttarnt nach 20 s bis 10 m (19 s nein, 10,1 m nein, Wand nein); beobachtet beim Nehmen → Fahndung |
| Q5 | Zugriff | Einheit, die erkennt, kommt näher (Abstand fällt) und bleibt auf der Spur; ohne Sicht 10 s → wieder Suche am letzten Ort; ohne Erkennen kein Zugriff |
| Q6 | Festnahme | 3 s bis 8 m → Festnahme (2,9 s nein, 8,1 m nein, Wand nein, Kleidung anders nein, Stufe 0 nein, fahrendes Auto nein, stehendes ja); SEK 15 m |
| Q7 | Folgen | Inventar und Uniform weg, Bargeld gleich; Fahndung 0, Einheiten zurück, Melder weg; alte Tat später gemeldet → keine Fahndung; Gewahrsam an der Wache |
| Q8 | Kaution | 500/2 000/5 000 nach Stufe; Bargeld schwarz zuerst, dann Konto; zu wenig → nichts gebucht; Geld-Prüfung 0 (Senke auswärts genau Kaution) |
| Q9 | Sitzen | frei um 8:00 am nächsten Morgen (7:59 noch drin), frühestens 6 h; Festnahme 3 Uhr → 8 Uhr nächster Tag; Ereignis `freigelassen` |
| Q10 | Gleichlauf, unberührt | Prüfsumme zweimal gleich; Polizei I mit und ohne Polizei II gleich, solange der Spieler nichts tut; `polizei.js`, `geld.js`, `fuss.js`, `npc.js`, `npc2.js` unverändert (SHA-1 wie Commit 148d447); `polizei2-daten.json` frisch aus den Quellen |

## Quellen
- Projektinhaber: Entscheidungen 25.11.2026 (`gamedesign-1125.md` Abschnitt 3 „Polizei und Fahndung“: Loswerden, Festnahme; „Bekannte Lücken“: Platzhalter-Inventar, Uniform ohne Kampf; Nachtrag 13:46 „6–7 Polizei“) – Stand 26.11.2026, 06:18.
- `erfahrungen.md` 5 (Stand 26.11.2026): „Fahndung loswerden: Lackierer (neue Farbe), abschütteln“, „Kaution und Strafe als Geldbeträge; Wache als Ort“.
- `re3-studie.md` 8, 9 (Stand 12.11.2026): „Festnahme: Wache, Waffen weg, Strafe nach Stufe. Wiedereinstieg am nächstgelegenen Punkt“; „Garagen als Arten: Lackierer (Fahndung weg)“; R37 (Tod und Festnahme: fester Ablauf, Kosten nach Stufe).
- `bauzettel-polizei-gd.md` (Fassung 2, Stand 26.11.2026): Erkennen, Beschreibung, Einheiten, Ende.
- `typen.md` (Stand 26.11.2026): Typ 34 Streifenpolizist (Uniform als Merkmal, Aussehen nicht festgelegt).
- `daten/preise.json` (Stand altes Spiel): `jacke` 139, `lack` 1 800, `strafe` 500, `kaution` 5 000.
- Netz (gelesen 26.11.2026): § 132a StGB (gesetze-im-internet.de: Abs. 1 Nr. 4 „inländische oder ausländische Uniformen, Amtskleidungen oder Amtsabzeichen“ tragen, bis ein Jahr oder Geldstrafe; Abs. 4 Einziehung); § 128 StPO „Vorführung bei vorläufiger Festnahme“ (Seite beim Abruf mit Serverfehler – Inhalt „spätestens am Tag nach der Festnahme dem Richter vorführen“ nur aus Titel und Suchergebnis, **Wortlaut nicht gelesen**). Für den Preis einer Ganzlackierung 1996 nichts Belastbares gefunden.
- Daten: `art/karte3/wirtschaft.json` (Läden, Öffnungszeiten, Wohnhäuser), `npc-daten.json` (Punkt vor der Ladentür, Wände), `gehwege.json` (Türen), `polizei-daten.json` (Wache), `geld-orte.json` (Versteck V1), `bevoelkerung.json` (Markt).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Läden für Kleidung, Lackierer, Uniform gibt es in der Karte mit Tür im Gehwegnetz** – geprüft: `wirtschaft.json` 11 `klamotten`, 9 `werkstatt`, 5 `waschsalon`, alle mit Punkt vor der Tür in `npc-daten.json` (Feld 3 gesetzt); Öffnungszeiten `auf` z. B. werktags 420–1110 Minuten.
2. **Zwei Wohnhäuser taugen als Unterschlupf** – geprüft: `polizei2_daten.py` findet G331 (Tür 7697, am Markt) und G786 (Tür 8393, am Versteck V1); beide mit Bewohnern, keine Ladentür bis 4 m.
3. **Polizei I lässt sich von außen führen, ohne die Datei zu ändern** – geprüft im Code: `merkmale` und `sicht` sind Felder/Methoden der Instanz; Einheiten in einem fremden Zustand (`zugriff`) fasst die Schleife von Polizei I nicht an (keine der Bedingungen `anfahrt`, `steht`, `einsatz`, `sucht`, `streife` trifft); `ende()` setzt sie zurück auf Streife.
4. **Gehweg liegt nah an einer Spur** – gemessen: Median 3,5 m, 95 % 5,9 m, 1,4 % über 20 m (Höfe, Plätze); dort kann eine Streife nicht bis 8 m heran – Festnahme nur durch das SEK (15 m) oder nicht (Frage).
5. **Das Geld kennt die Senke `auswaerts` und `bezahle` an eine Ladenkasse** – geprüft in `geld.js` (`SENKEN`, `bezahle`, `topf`).
6. **Der Motor kennt Farbe und Nummer des Autos** – geprüft: `karren[i].f` (Farbe aus `AFARBE`), `imAuto` ist ein Eintrag aus `karren`.
