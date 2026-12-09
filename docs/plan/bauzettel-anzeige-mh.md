# Bauzettel U2 – Anzeige (HUD) und Meldungen (Strang M, Lauf 09.12.2026, ab 11:18)

Auftrag 2026-12-09-1119-u2 (bezug 2026-12-09-0000-straenge, Okay „Ja, beide Stränge, 3 Tage“). System `menue` (Bedienung). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 09.–12.12., kippbar** (`wahlen-m.md`, W-U2-…). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“. Aussehen nur Platzhalter (Papier-Kästen wie die Spielschicht, kein Bild, keine Namen).

## 0. Design-Entscheidungen, die U2 umsetzt
| Entscheidung | Quelle | Umsetzung |
|---|---|---|
| Geld: „Mischung aus ‚nur bei Änderung‘ und ‚nur im Portemonnaie‘ – der Betrag blendet kurz ein, wenn sich etwas ändert; den Stand sieht man sonst nur beim Nachsehen im Portemonnaie (keine Daueranzeige)“ | Gamedesign-Entscheidungen 25.11., Geld | Geld-Kasten nur 4 s nach jeder Änderung des Bargelds; Taste I = Blick ins Portemonnaie |
| „Uhr als Armbanduhr der Figur (Blick aufs Handgelenk, keine Daueranzeige)“ | Fragerunde 09.12., 00:35 | Taste Z (deutsche Tastatur: Y; Fassung 2 – X ist der Schnelllauf im Motor) = Blick aufs Handgelenk; das Handy oben links (Daueranzeige der Uhr) entfällt |
| HUD: Geld, Uhr, Fahndung, Leben, Waffe; Meldungen; Aktionsanzeige der Aktionsschicht | `mechaniken-plan.md` Paket U | je ein Kasten mit eigener Sichtbarkeitsregel (Abschnitt 4), Meldungen als Reihe, Hinweis „[E] …“ mit der belegten Taste |
| Fahndung realistisch 1996, Stufen 1–3 | Entscheidungen 25.11., Polizei | Lampen 1–3 aus `polizei.js` (`fahndung.stufe`), nur bei Fahndung |
| Offener Befund U1b: „Fußzeilen nennen feste Tasten trotz Umbelegung“ | `kurzstand-m.md` U1b | Hinweis, Menü L, Drinnen-Ansicht, Betragszeile und Begrüßung nennen die Taste aus der Belegung |

## 1. Was gebaut wird
1. **Kern `src/k3/anzeige.js`** (`K3.Anzeige3`, Hülle wie `fundament.js`, Node und Browser, ohne Seite, ohne Uhr des Rechners, ohne Zufall, ohne Buchung): `lies(T)` liest den Zustand aus den Kernen (Bargeld `G.stand('sp:bar')`, Leben `L`, Fahndung `P.fahndung.stufe`, Waffe in der Hand `Sw`/`Wf`/`K`, Uhr `W.uhr`); `schritt(t, s)` bekommt Anzeigezeit `t` (Sekunden, von der Schicht) und Zustand `s` und liefert das **Bild**: welche Kästen sichtbar sind und mit welchem Inhalt; `blick(art, t, an)` für Uhr und Portemonnaie; `melde(t, text, dauer)` für die Meldungsreihe. Zustand als reines JSON (`lies_zustand`/`setze_zustand`, Mehrspieler-Regel 8).
2. **Schicht `tools/karte3/anzeige_schicht.js`**: Kästen im Look der Spielschicht (Karopapier, Bleistiftrand, Handschrift); Tasten I und Z (halten oder tippen); ruft den Kern alle 250 ms; zeichnet nur, was der Kern sagt. Uhr als gezeichnetes Handgelenk mit Digitaluhr (Platzhalter in CSS), Portemonnaie als aufgeklappte Börse (Platzhalter in CSS).
3. **`spiel.js`, markierte Haken MH-M U2**: Leiste, Handy und Waffen-Kasten der Spielschicht bleiben aus, wenn die Anzeige-Schicht da ist; `melde()` geht an die Meldungsreihe; Fußzeilen und Begrüßung nennen Tasten über `window.__tname`.
4. **`menue_frueh.js`**: `window.__tname(code)` – Anzeigename der Taste, die jetzt die Bedeutung `code` trägt (Belegung aus den Einstellungen, Kern `menue.js`).
5. **`menue.js`**: zwei neue Bedeutungen in der Grundbelegung: KeyZ „Auf die Uhr sehen“, KeyI „Ins Portemonnaie sehen“ (umbelegbar, nicht doppelt belegbar); KeyX (Schnelllauf im Motor) in „belegt“. Prüfung MN6 nahm KeyI als freie Taste – dort jetzt KeyJ, als unbekannte Bedeutung KeyY (gleich streng, nur die freien Tasten getauscht); MN6 prüft zusätzlich Z, I in der Grundbelegung und X als belegt.
6. **`aktionen_schicht.js`, `betrag_schicht.js`**: „[E]“ und die Fußzeile aus `__tname`.
7. **`welt3.py` MH-M U2**: Kern und Schicht in die Seite (nach der Aktionsschicht), Sprungpunkte „Test: Anzeige – Geld, Uhr, Portemonnaie“ und „Test: Anzeige – Fahndung und Leben“.

## 2. Was nicht gebaut wird
Kein Stadtplan, keine Minikarte, kein Inventar/Beutel, kein Telefon (U3); keine Bilder (fal 0 von 5 – Frage, ob Uhr und Börse gezeichnet werden sollen); keine Animation der Figur beim Blick aufs Handgelenk (Figur ist Puppe; Frage); kein Radar; keine Kerne außer `menue.js` (Grundbelegung) angefasst; `welt_motor.html`, `fahren.js`, Karte unverändert. Konto erscheint nicht mehr in der Anzeige (man sieht es am Automaten; W-U2-5).

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Anzeige ↔ Geld | `G.stand('sp:bar')` (s + w, Pfennig) | Betrag anders als der Topf; Daueranzeige des Geldes; Änderung ohne Einblendung; Einblendung ohne Änderung | AZ1, AZ2, AZ9, AW1–AW3 |
| Anzeige ↔ Uhr der Welt | `W.uhr.t`, `wochentag` | andere Zeit als die Welt; Uhr sichtbar ohne Blick | AZ3, AW4 |
| Anzeige ↔ Polizei | `P.fahndung.stufe` | Lampen ≠ Stufe; Kasten ohne Fahndung; keine Meldung bei Stufenwechsel | AZ4, AZ9, AW5 |
| Anzeige ↔ Leben, Waffen | `L.leben`, `L.R.leben_max`; `Sw.hand()`, `Sw.munition()`, `Wf.hand()`, `K.hand()` | Leben anders als der Kern; Waffe falsch | AZ5, AZ6, AZ9, AW5 |
| Anzeige ↔ Spielschicht und Aktionsschicht | `S.melde` → `melde()` des Kerns; Kästen der Spielschicht aus | zwei Anzeigen gleichzeitig (Leiste und Anzeige); Meldung geht verloren | AW0, AW6 |
| Anzeige ↔ Tastenbelegung | `Menue3.GRUND`, `einst.tasten`, Wächter in `menue_frueh.js` | I/X doppelt belegt; Hinweis nennt eine Taste, die nicht wirkt | MN6, AZ8, AW7 |
| Anzeige ↔ Mehrspieler | reiner Kern, Zeit von außen | Seite, Rechneruhr, Zufall im Kern; zwei Kerne mit gleicher Eingabe verschieden | AZ8 |

## 4. Regeln mit Zahlen (alle **A**, entschieden nach Vorschlag, kippbar)
| Regel | Zahl | Herkunft |
|---|---|---|
| Geld-Einblendung nach Änderung | 4 s nach der letzten Änderung; Differenz seit Beginn der Einblendung aufsummiert | Entscheidung 25.11. („blendet kurz ein“); GTA III–SA zeigen das Geld nach Änderung einige Sekunden (A) |
| Blick (Uhr, Portemonnaie) | sichtbar, solange die Taste gehalten wird, mindestens 2,5 s nach dem Druck | A |
| Fahndung | sichtbar bei Stufe ≥ 1; Meldung bei jeder Erhöhung und beim Ende | A (GTA: Sterne nur bei Fahndung) |
| Leben | sichtbar unter dem Höchstwert, sonst 4 s nach jeder Änderung | A |
| Waffe | sichtbar mit Waffe in der Hand (nicht Faust), sonst 4 s nach einem Wechsel | A |
| Wagen | sichtbar im Auto (Zustand, km/h) – wie bisher | Spielschicht 03.12. |
| Meldungen | höchstens 3 zugleich, jede 4 s (oder die Dauer des Rufers, höchstens 12 s); gleicher Text in der Reihe ⇒ „×n“ und Zeit neu; älteste fällt bei der vierten weg | A |
| Tasten | I Portemonnaie, Z Uhr (Fassung 2: X war nicht frei – Schnelllauf im Motor, LM24; frei laut `grep -rlE "Key[IJYZ]\b"` je Taste ohne Kürzung) | A; I passt zum späteren Beutel (U3, `erfahrungen.md` 15 „Beutel in Reitern … Währung“) |

## 5. Prüfung zuerst
**Node `test/k3-anzeige.cjs`** (Soll im Test aus Abschnitt 4, nicht aus dem Kern): AZ1 Geld nur bei Änderung (Start ohne Einblendung, Betrag = Topf, Summe zweier Änderungen, aus nach 4 s, keine Einblendung ohne Änderung) · AZ2 Portemonnaie (gehalten, getippt 2,5 s, sauber/schwarz = Topf) · AZ3 Uhr (nur beim Blick, Zeit und Wochentag aus `W.uhr`) · AZ4 Fahndung (sichtbar ⇔ Stufe ≥ 1, Lampen = Stufe, Meldung bei Erhöhung und Ende) · AZ5 Leben · AZ6 Waffe · AZ7 Meldungen (3, ×n, Verfall, Reihenfolge) · AZ8 rein (kein `document`/`window`/Rechneruhr/Zufall/Buchung; zwei Kerne gleich; Zustand JSON hin und zurück) · AZ9 echte Welt (`nodeWelt` aus der Hauptfassung wie MN5): Bargeld über einen echten Kauf (`A.tue`) geändert ⇒ Einblendung mit genau der Differenz des Topfs; Schaden über `L` ⇒ Leben sichtbar mit Kernwert; Fahndung über `P` ⇒ Lampen.
Ausgangswert ohne Kern: „Kern fehlt“, 0 von 9 (`art/karte3/anzeige-ausgangswert.txt`). Gegenproben `test/k3-anzeige-mutationen.cjs`: je verfälschte Regel muss rot werden.

**Welttest `test/k3-anzeige-welt.cjs`** (Playwright, `?menue=1`, aus `/tmp/test-m`): AW0 keine Daueranzeige von Geld und Uhr (Leiste und Handy der Spielschicht aus, Geld-Kasten und Uhr unsichtbar) · AW1 Kauf in der Welt (Aktionsschicht) ⇒ Geld-Kasten mit der Differenz des Topfs · AW2 nach 5 s wieder aus · AW3 Taste I ⇒ Portemonnaie = Topf · AW4 Taste X ⇒ Uhr = `W.uhr` · AW5 Fahndung und Leben (über die Kerne gesetzt) sichtbar mit Kernwerten · AW6 Meldung der Aktionsschicht erscheint in der Reihe · AW7 nach Umbelegung (Pause → Tasten, X auf J) nennt der Hinweis die neue Taste und J öffnet die Uhr.
Ausgangswert auf der Hauptfassung vor U2 (sha1 0886a10a4b9c): rot erwartet (`art/karte3/anzeige-welt-ausgangswert.txt`).

## Quellen
- `docs/plan/mechaniken-plan.md` (Stand 09.12., ganz gelesen): Paket U „HUD (Geld nur bei Änderung + Portemonnaie, Uhr, Fahndung, Leben, Waffe – nach Entscheidung 25.11.)“, „Uhr als Armbanduhr der Figur (Blick aufs Handgelenk, keine Daueranzeige; 09.12.)“, „Meldungen, Aktionsanzeige der Aktionsschicht“; 4a (fal höchstens 5, Stilprüfung) – hier 0 Bilder.
- `docs/plan/geplant-nicht-im-plan.md` (Stand 09.12., Abschnitte 7–9 gelesen): Abschnitt 9 „Uhr: Armbanduhr der Figur (Blick aufs Handgelenk, keine Daueranzeige) [Empfehlung war Handy]“.
- `/mnt/project-files/3-gamedesign/the-block-gamedesign-entscheidungen.md` (25.11., Abschnitt Geld und Polizei gelesen): „Anzeige: Mischung aus ‚nur bei Änderung‘ und ‚nur im Portemonnaie‘“; Fahndungsstufen realistisch 1996.
- `docs/plan/erfahrungen.md` (Stand 13.11., Abschnitt 15 gelesen): „Beutel in Reitern (Waffen, Währung, Sammlung, Stand)“ (→ Taste I).
- `docs/plan/mehrspieler.md` (Fassung 2, Regeln 1, 3, 8, 10 gelesen): Simulation und Darstellung getrennt.
- `docs/plan/strang-lauf.md` (Stand 09.12., ganz gelesen): eigene Dateien, gemeinsame nur in markierten Abschnitten.
- `docs/plan/pruefer-vorlage.md` (ganz gelesen): Befunde sind Fehler.
- `docs/plan/bauzettel-spielstand-ab.md` (Abschnitte 1–4 gelesen): Spielstand trägt keine Anzeige (die Anzeige ist Darstellung, nichts davon wird gespeichert).
- Code gelesen 09.12.: `tools/karte3/spiel.js` (Leiste, Handy, Waffe, `melde`), `aktionen_schicht.js` (Hinweis, `tue`), `betrag_schicht.js`, `menue_frueh.js` (Wächter), `src/k3/menue.js` (GRUND, belegt), `polizei.js` (Stufen 1–3), `leben.js` (`leben_max` 100), `schuss.js`/`wurf.js`/`nahkampf.js` (`hand()`), `fundament.js` (`Uhr`).

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **I und Z sind frei** – Fassung 1 nahm „I und X frei“ aus einer gekürzten Ausgabe (`| head`) – **falsch**: `welt_motor.html:346` `taste.KeyX` ist der Schnelllauf (zweiter Prüfer, Befund 1; LM24). Neu gezählt je Taste ohne Kürzung (11:4x): KeyI, KeyJ, KeyY, KeyZ in keiner Datei außer anzeige_schicht.js/menue.js; KeyX in `welt_motor.html`. Einzige Verwendung von KeyI vorher: Prüfung MN6 als „freie Taste“ (→ KeyJ).
2. **Bargeld = `G.stand('sp:bar')` mit `s` + `w` in Pfennig** – so liest es `spiel.js` und `aktionen_schicht.js` (`bar()`).
3. **Fahndung hat die Stufen 0–3** – `polizei.js` `R.einheiten` 1–3, `stufe_von` über `R.stufen`.
4. **Waffe in der Hand**: Schusswaffe `Sw.hand()` (null ohne), Wurfwaffe `Wf.hand()` (null ohne), Nahkampf `K.hand()` ('faust' ohne) – gelesen in den Kernen.
5. **Die Spielschicht zeichnet Leiste, Handy und Waffe alle 250 ms neu** (`setInterval(zeichne, 250)`) – darum schreiben die Haken in `spiel.js` mit der Anzeige nichts mehr hinein (Fassung 2, Befund 4: vorher nur per CSS versteckt, Betrag und Uhrzeit standen weiter in der Seite), und die Kästen sind per CSS aus. #spielWaffe bleibt im Kampfgelände der Kampfprobe sichtbar (die Probe zeigt dort ihre Waffe).
6. **Unter Automatisierung ist das Menü aus außer `?menue=1`** (W-U1-1) – der Welttest läuft mit `?menue=1` und prüft in AW0, dass die Spielschicht wirklich läuft (LM22).

## Zweiter Prüfer (09.12., 11:4x): 17 Befunde
| # | Befund | Stand |
|---|---|---|
| 1 | X ist im Motor der Schnelllauf (`welt_motor.html:346`); Annahme 1 falsch | behoben: Uhr auf Z, X in „belegt“ (W-U2-1, LM24) |
| 2 | I/X halten, Esc, in der Pause loslassen ⇒ Blick bleibt stehen | behoben: Pause (Setzen von `__pause`), Menü L, Fensterwechsel lösen den Blick; AW3 prüft den Ablauf |
| 3 | Begrüßung nennt nach gespeicherter Umbelegung die Grundbelegung | behoben: `__tname` liest vor der Menü-Schicht die gespeicherte Belegung |
| 4 | Leiste/Handy zeichnen weiter, nur per CSS versteckt | behoben: Haken in `spiel.js`, Kästen geleert; AW0 prüft den Inhalt |
| 5 | Ort-Hinweis „L – Ort“ ohne Vermerk weg | vermerkt W-U2-6 (übernimmt „[E] …“) |
| 6 | Sprungpunkt-Texte nennen feste Tasten | Text sagt jetzt „Tasten der Grundbelegung“, Hilfe nennt die Belegung |
| 7, 8 | kein Test für Zusammenstoß mit dem Motor, kein Test für Loslassen in der Pause | MN6 prüft X als belegt; AW3 Halten über die Pause |
| 9 | AZ9 ohne echten Kauf, Fahndung ins Feld geschrieben | behoben: Kauf am Kiosk über `A.tue`, Fahndung über `P.meldung`, Ende über `P.ende` |
| 10 | Beleg älter als die Schicht | Welttest nach allen Änderungen neu (Beleg `anzeige-welt.txt`) |
| 11 | AW2 an festen Wartezeiten | AW2 misst die Zeit bis zum Ausblenden (Spanne 3,5–8 s); AW5 wartet auf die Anzeige (F85) |
| 12 | Kampfprobe schrieb #spielWaffe, das jetzt versteckt ist | behoben: im Kampfgelände bleibt #spielWaffe sichtbar, #azWaffe aus |
| 13 | SF8 kennt die neuen Kästen nicht | SF8 zählt jetzt azGeld, azRechts, azWaffe, azMeld, azUhr, azBoerse, azHilfe, aktHinweis; Meldungen auf 68 px (unter der Sicht-Leiste) |
| 14 | vier fremde Welttests lesen #spielMeldung/#spielLeiste | mitgezogen (lesen die Meldungsreihe bzw. das Portemonnaie, LM26); neu gelaufen |
| 15 | Hilfe-Kasten oben links erfunden | vermerkt W-U2-6, Frage an den Projektinhaber |
| 16 | „davon schwarz“ ohne Quelle | in `namen-stellen.json` (Bedientext), W-U2-5 |
| 17 | W-U2-Wahlen und namen-stellen fehlten | eingetragen |
