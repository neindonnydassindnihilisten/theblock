# Bauzettel U1b – Betragsmenü (Strang M, Auftrag 2026-12-09-1019-u1b)

Wunsch des Projektinhabers 09.12.2026, 09:41 (Antwort auf Frage 2 aus M1c): „simples Menü zum anpassen wäre gut“ – statt fester Beträge am Geldautomaten (50/100/500 DM, W-M1-10) ein einfaches Menü, in dem man den Betrag anpasst; gilt sinngemäß für Einzahlen, Fach, Versteck (`entscheidungen.md`, 09.12., 09:41).

## Was
- Die sechs Geld-Handlungen der Aktionsschicht (`abheben`, `einzahlen`, `ins_versteck`, `aus_versteck`, `fach_einlegen`, `fach_heraus`) haben im Menü L je **einen** Eintrag „<Text> – Betrag wählen …“.
- Er öffnet im selben Menü die **Betragszeile**: großer Betrag, „höchstens … · Schritt …“, klickbare Zeilen (Ausführen, ± Schritt, ± 100 DM, Höchstens, Zurück).
- Tasten: W/S bzw. ↑/↓ ± Schritt, A/D bzw. ←/→ ± 100 DM, Q höchstens, Enter ausführen (nicht L, Befund 5), Esc/Rücktaste zurück zur Liste (erst das zweite Esc schließt das Menü; keine Pause). Höchstwert 0: „nichts möglich – Enter fragt nach dem Grund“. Fremder Automat: „+ Gebühr … vom Konto“ unter dem Betrag. Hinweis je Handlung („nur sauberes Bargeld“, „Schwarzgeld zuerst“).
- Schritt: Abheben = Stückelung des Kerns (`geld.js` R.stueckelung, 10 DM); sonst 10 DM. Start: Abheben 100 DM, Fach einlegen 100 DM (die alten Werte), Einzahlen = ganzes sauberes Bargeld, ins Versteck = ganzes Bargeld, aus Versteck/Fach = ganzer Inhalt (die alten „alles“).
- Höchstens (nur Hilfe): Abheben = min(Tagesgrenze − heute abgehoben, Konto), in Stückelung, Gebühr am fremden Automaten über `G.gebuehr` mitgedacht; Einzahlen = sauberes Bargeld (der Schalter nimmt nur sauberes); Versteck/Fach einlegen = Bargeld; heraus = Inhalt.
- Ob es geht, sagt der Kern: ohne Geld bleibt der kleinste Betrag stehen, der Kern lehnt ab und die Meldung nennt den Grund in eckigen Klammern.
- Sprungpunkt „Test: Aktion – Betrag am Geldautomaten“ (eigene Bank mit Schalter, dem Start am nächsten) in „Neu zum Testen“; Text des Sprungpunkts „Test: Aktion – Geldautomat“ nachgezogen.

## Was nicht
- Keine Änderung an Kernen (`geld.js`, `immobilien.js`, `aktionen.js`), an `welt_motor.html`, `fahren.js`, Karte.
- Waschen (1 000 DM) und Bestechen (20/50/100 DM) behalten feste Beträge (nicht genannt im Wunsch; W-U1b-3).
- Kein Eintippen von Zahlen (Ziffern wählen im Menü L Einträge; W-U1b-2).
- Keine Bilder (fal U1b: 0 von 5), Aussehen Platzhalter im Look des Menüs L.

## Wo
- `tools/karte3/aktionen_schicht.js`, Block „MH-M U1b“: `BETRAG` (Grenzen je Handlung aus den Töpfen und Regeln der Kerne), Variante mit `betrag`, Menü-Eintrag mit `betrag.tue(pf)`.
- `tools/karte3/betrag_schicht.js` (neu, Fassung 2): Betragszeile, Tasten, Maus, Mauswächter (mousedown im Menü L erreicht die Kampfprobe nicht), Auffrischen der Grenzen.
- `tools/karte3/spiel.js`: nur vier markierte Haken (MH-M U1b) in `waehle`, `zeichneMenue`, Tastenwächter, `menueZu` und der Zugang `MK` – 5 Zeilen dazu, 2 geändert.
- `tools/karte3/welt3.py`, zwei Blöcke „MH-M U1b“: Sprungpunkt; Einbau von betrag_schicht.js direkt vor spiel.js (vor der Kampfprobe), mit Kommentar-Prüfer (F86).

## Prüfung (zuerst geschrieben)
`test/k3-betrag-welt.cjs` (Playwright, BW0–BW7, aus `/tmp/arb-m`): siehe Kopf der Datei. Soll-Werte aus Kern und eigener Rechnung, nie aus der Schicht (LM14): Texte aus `A.je`, Stückelung und Tagesgrenze aus `G.R`, Stände als Wertkopie (F81), Ablauf in der Reihenfolge des Spielers (LM19), Esc-Fall misst Pause und Buchung (W-U1-2).
Gegenproben `?betragGegenprobe=`: fest→BW1, start/schritt/buchung→BW2, grenze→BW3, esc→BW4, grund→BW5, versteck→BW6, maus→BW7.
Was unbemerkt falsch sein kann: Betrag gezeigt ≠ gebucht (BW2, BW5, BW6, BW7); Grenze falsch (BW3); Esc pausiert oder bucht (BW4); Grund des Kerns verschluckt (BW5); alter Welttest `k3-aktionen-welt.cjs` AW7 (erste Variante wird ausgeführt) – läuft mit.

## Quellen
- `docs/plan/entscheidungen.md`, 09.12.2026, 09:41 (Wunsch „simples Menü zum anpassen“) – Stand 09.12.
- `docs/plan/wahlen-m.md` W-M1-9, W-M1-10, W-U1-2 – Stand 09.12., 09:41.
- `docs/plan/gamedesign-1125.md` Z. 73 „Automat: 10-DM-Schritte, höchstens 1 000 DM am Spieltag“ – Stand 25.11.
- `src/k3/geld.js` REGELN (stueckelung, tag_grenze, gebuehr), `abheben`, `einzahlen` (nur sauber), `ins_versteck`/`aus_versteck`; `src/k3/immobilien.js` `einlegen`/`herausnehmen` – Stand Zweig 09.12.
- `docs/plan/strang-lauf.md` 3b (gemeinsame Dateien nur markiert) – Stand 09.12., 01:30.
- Fehlerliste F81, F82, F84; Lehren LM8, LM14, LM19.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Der Kern bucht beim Abheben nur Vielfache von `R.stueckelung` (geprüft: `b % pf(this.R.stueckelung)` in `abheben`) – Schritt daher aus dem Kern.
2. Einzahlen nimmt nur sauberes Bargeld (`if (B.s < b) … kein_sauberes`) – Höchstwert = `bar.s`, nicht `s+w` (der alte Eintrag „alles“ nahm `s+w` und wäre mit Schwarzgeld abgelehnt worden).
3. `ins_versteck`/`aus_versteck` nehmen einen Betrag in Pfennig (Signatur `(vid, b = null, …)`); `Im.einlegen/herausnehmen(id, b)` ebenso.
4. Die Ziele der Handlungen kommen aus `A.ziele` (Automat-ID, Versteck-ID, Wohnungs-ID) – dieselbe Wahrheit wie das Menü (F82); geprüft am bestehenden `ziel()` der Schicht.
5. Die Tasten W/S/A/D/Q fängt bei offenem Menü L schon heute der Wächter von `spiel.js` (Erfassung, `stopImmediatePropagation`) – die Figur läuft nicht mit; Esc schließt Menü L vor der Pause (W-U1-2: „diese Schichten fangen Esc selbst“).
6. Geldautomaten der eigenen Bank mit Schalter: in `art/karte3/geld-orte.json` vorhanden (z. B. GA-L034, GA-L035); der Test sucht sich selbst den nächsten.

## Vorab (f1–f6)
- f1 Daten: Töpfe `sp:bar`, `sp:konto`, `sp:versteck:<id>`, Fach `sp:wohnung:<id>`; Regeln `G.R`; 47 Automaten, 2 Verstecke (geld-orte.json).
- f2 Annahmen oben 1–6, je am Quelltext geprüft.
- f3 Ursache: feste Variantenliste W-M1-10 in der Schicht – genau dort ersetzt, kein Flicken am Kern.
- f4 `test/k3-betrag-welt.cjs` vor dem Bau; Ausgangswert auf der Hauptfassung (Stand vor U1b).
- f5 Bild: Bildschirmbild des Tests (Betragszeile offen) – Projektinhaber sieht es am Sprungpunkt.
- f6 Kleinster Schritt: nur die sechs Geld-Handlungen; Waschen/Bestechen bleiben.

## Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar) – auch in `wahlen-m.md`
- W-U1b-1 Tasten und Startwerte wie oben.
- W-U1b-2 Kein Eintippen von Zahlen.
- W-U1b-3 Waschen und Bestechen behalten feste Beträge.

## Zweiter Prüfer (09.12., 10:4x): 14 Befunde
1. Höchstwert 0: Betrag 10 DM über „höchstens 0“, Q setzte darüber → „nichts möglich – Enter fragt nach dem Grund“, Q bleibt; BW8. **behoben**
2. Gebühr am fremden Automaten nirgends gezeigt → Zeile „+ Gebühr … vom Konto“; BW8 (Konto 14,00 DM). **behoben**
3. „höchstens“ sagt nicht „nur sauber“/„Schwarzgeld zuerst“ → Hinweis je Handlung. **behoben**
4. Grenzen veralten bei offener Zeile → frisch bei jeder Taste, jede Sekunde und vor dem Ausführen; passt der Betrag nicht mehr, wird angepasst und nicht gebucht. **behoben** (nicht eigens im Test – Welt-Ereignis während offener Zeile; Frage der Messbarkeit, offen)
5a. Fußzeile nennt feste Tasten trotz Umbelegung – gilt für Menü L schon vorher. **offen** (U2, gemeinsam für alle Fußzeilen)
5b. Dreimal L bucht „alles“ → nur Enter führt aus; BW2 prüft „L bucht nicht“. **behoben**
6. Klick in der Betragszeile käme im Kampfgelände bei der Kampfprobe an → Mauswächter in betrag_schicht.js vor der Kampfprobe (ganzes Menü L); BW7 + Gegenprobe `mausfang`. **behoben**. Pointer-Lock: erst Esc, dann klicken – ungeprüft (Mac).
7. BW4 „keine Pause“ maß nichts (Seite ohne `?menue=1`) → Test mit Hauptmenü, Start mit Enter, BW0 prüft die Schicht; LM22. **behoben**
8. Nur eigene Bank → BW8 fremder Automat, Konto knapp, Gegenprobe `gebuehr`. **behoben**
9. Nur sauberes Geld im Test → Schwarzgeld vor dem Einzahlen, Gegenprobe `sauber`. **behoben**
10. aus_versteck nie ausgeführt → BW6 bucht aus dem Versteck, Gegenprobe `aus`. **behoben**
11. Gegenprobe `grund` traf früher als ihre Prüfstelle → neu: bei Höchstwert 0 Betrag 0 statt Schritt (der Kern nennt dann „stueckelung“ statt „tagesgrenze“). **behoben**
12. Pfeile, Rücktaste, L nicht geprüft → BW2 mit W, ↑, →, S, D, ←, L; BW4 Rücktaste und Esc. Leertaste und „Menü von außen geschlossen“ ungeprüft. **teilweise**
13. spiel.js trug die ganze Bedienung → eigene Datei betrag_schicht.js, spiel.js nur Haken. **behoben**
14. Altlast feste Varianten → entfernt; der alte Stand lebt nur als Gegenprobe `fest`. **behoben**

## Ergebnis
Siehe Kurzstand M und `art/karte3/betrag-welt.txt`.
