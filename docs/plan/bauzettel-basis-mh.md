# Bauzettel K1 – Kesselhaus als Basis (Strang M, 09.12.2026, 16:3x)

Auftrag 2026-12-09-1619-k1 (geplanter Lauf Strang M, Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00). System `basis` (neu in `quellen.json`). Paket K1 aus `mechaniken-plan.md` Abschnitt 4: „Spielanfang als Platzhalter (Knast als Ladebild → Anwalt → Schlüssel vom ‚anonymen Wohltäter‘ → kein Geld), Kesselhaus innen als eigener, abgegrenzter Raum …, Unterschlupf wie San Andreas (speichern, Kleiderschrank mit Kleidung als Daten …, Bett/Schlafen = Zeit vorspulen), Lager für Ware und Waffen; geführter Einstieg in der ersten Spielstunde (Kesselhaus, erstes Geld, erster Einkauf, erstes Auto) mit kurzen Hinweisen statt Tutorial“. Woran fertig: „Start endet am Kesselhaus; Speichern, Schlafen, Lager spielbar; Test je Handlung“.

**K1 geteilt** (zu groß für einen Lauf, strang-lauf.md 6b): **K1a Kern und Handlungen** (dieser Lauf: Rechnung in Node, Aktionsschicht-Zeilen), **K1b in der Welt** (Start im neuen Spiel mit Ladebildern, Hinweise auf dem Schirm, Lager/Schrank als Auswahl, Sprungpunkte, Welttest, Hauptfassung), **K1c** nur falls K1b zu groß wird.

## 1. Was gebaut wird (K1a)
- **Kern `src/k3/basis.js`** (`K3.Basis3`, Klasse `Basis`, ohne Seite, fester Spielschritt, ohne Zufall, Geld nur über geld.js). Liest den Raum `kesselhaus` aus `D.innen.raeume` (Umriss, Ebenen, Stellflächen, Tür) und den Startort aus `D.orte` („Bahnhofsvorplatz (Start)“).
  - **Ort:** `drin()` = Figur im Umriss des Kesselhauses; `stelle(zweck)` = nächste Stellfläche des Zwecks in 1,5 m (Mitte der Fläche), nur drinnen und – wenn die Figur eine Höhe hat – auf der richtigen Ebene.
  - **Anfang** (Entsch. 11.11., 22:02; `geschichte.md` „Geklärt 13.11., 0:03“: „Nach dem Knast kommt man am Bahnhof an, mit nichts, und muss selbst zum Kesselhaus kommen“): `neues_spiel()` → Abschnitt `knast` (Ladebild), `weiter()` → `anwalt` → `schluessel` → `unterwegs` (Figur am Bahnhofsvorplatz, Ziel Kesselhaus-Tür, **Bargeld 0**: das Startgeld der Welt geht als Honorar an den Anwalt, `G.vernichte(…, 'auswaerts')`) → Figur betritt das Kesselhaus → `angekommen` (Ereignis `basis_angekommen`). Texte nur als `[Platzhalter]`.
  - **Unterschlupf:** `speichern()` am Bett (Spielstand-Kern mit der Kesselhaus-Freigabe, Regeln von A11 sonst gleich, Uhr + 6 h wie dort); `schlafen()` am Bett = Uhr 8 Spielstunden vor (Sprung wie Taxi/Mitfahren, danach ein Schritt; nicht bei Fahndung, nicht im Gewahrsam).
  - **Kleiderschrank** (Kleidung als Daten, 09.12., 00:39 „statt Charaktereditor“): Schrank merkt jede Kleidung, die die Figur je trug (Polizei II `kleidung`); `anziehen(k)` am Schrank wechselt auf eine davon (wie Umziehen im Unterschlupf: neue Beschreibung).
  - **Lager** für Waffen und Ware (Lagerplatz in der Halle): `lege_waffe(w)`/`hole_waffe(w)` (Besitz bleibt in Polizei II `inventar.waffen` – eine Wahrheit; Munition bleibt in schuss.js), `lege_ware(sorte, n)`/`hole_ware(sorte, n)` (Tasche von ware.js, Grenze der Tasche gilt).
  - **Geführter Einstieg** (Gegencheck 09.12.): vier Schritte `kesselhaus` → `geld` (erstes eigenes Bargeld > 0 nach der Ankunft) → `einkauf` (erster Kauf: Ereignis eines Kaufs der Figur oder Bargeld weniger in einem Laden) → `auto` (erstes Mal in einem Auto) – je Schritt ein kurzer Hinweis `[Hinweis …]`, ohne Sperre (freie Wahl bleibt).
  - `zustand_lies()`/`zustand_schreibe(d)` (JSON; für die Seite des Menüs wie U3c, Einbau K1b), `zustand()` für die Prüfsumme, `pruefe()`.
- **Aktionsschicht** (`src/k3/aktionen.js`, Block MH-M K1): Orte `kh_bett`, `kh_schrank`, `kh_lager` aus dem Kern; Handlungen „Schlafen“, „Speichern (Kesselhaus)“, „Kleidung wechseln“, „Waffe ins Lager“/„Waffe aus dem Lager“, „Ware ins Lager“/„Ware aus dem Lager“. Die Lücke „K1 Basis“ der Liste entfällt.
- **Spielstand** (`src/k3/spielstand.js`, MH-M K1): drinnen im Kesselhaus gilt wie die eigene Wohnung (`kann`).
- Anhängen an die Welt (`T.Ba`, Seite und `gesamt_c.js`) erst in **K1b**: ein neues System ändert die Prüfsumme der Welt, Node und Seite müssen es gleichzeitig bekommen (Gleichlauf F58).

## 2. Was nicht gebaut wird
Kein Knast als Ort (Reserve R5), keine Anwalts-Szene (Story, Design), keine Bilder, keine Möbel- oder Raumänderung (K4), kein Garten, keine Garage/Stellplätze (K3), kein Growhaus (K2), keine Heilung im Schlaf (Frage). Karte, Generator, Motor, fahren.js unverändert. K1a ändert die Spieldatei nicht.

## 3. Verbindungsplan
| Womit | Richtung | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Innen-Daten (Raum `kesselhaus`) | liest | Figur vor der Tür gilt als drinnen; Bett von unten (Halle) erreichbar | BA1 |
| Geld `G` | bucht (Honorar) | Bargeld nach dem Anfang ≠ 0; Geld entsteht oder verschwindet außer über geld.js (`G.pruefe()`) | BA2 |
| Spielstand `Sp` | ruft | Speichern im Kesselhaus abgelehnt; Speichern außerhalb ohne Wohnung erlaubt; Gesucht/Gewahrsam speichert | BA3 |
| Uhr, alle Kerne | Sprung | Schlafen bei Fahndung; Uhr nicht +8 h; Kerne rechnen die Zeit nicht nach (Wirtschaft-Minute) | BA4 |
| Polizei II `Q` | Kleidung | fremde/unbekannte Kleidung anziehbar; Wechsel außerhalb des Schranks | BA5 |
| Polizei II `inventar.waffen`, Schuss `mun`, Ware `tasche` | Lager | Waffe doppelt (Lager und Figur), Munition verloren, Ware über die Taschengrenze, Lager außerhalb | BA6 |
| Ereignisse, Autoklau, Geld | liest | Einstieg springt ohne Tat weiter; Schritt doppelt | BA7 |
| Aktionsschicht | Zeilen | Handlung an falscher Stelle angeboten oder fehlt am Bett/Schrank/Lager | BA8 |
| Zustand (JSON) | hin und zurück | Zustand nach Schreiben/Lesen anders; kaputter Stand ändert etwas | BA9 |

## 4. Prüfung zuerst (`test/k3-basis.cjs`, Ausgangswert ohne Kern)
BA1 Ort, BA2 Anfang, BA3 Speichern, BA4 Schlafen, BA5 Kleiderschrank, BA6 Lager, BA7 Einstieg, BA8 Aktionsschicht, BA9 Zustand – echte Welt aus D der Hauptfassung (`nodeWelt` wie U3c), Soll aus Daten und anderen Kernen (LM14/LM28). Gegenproben `test/k3-basis-mutationen.cjs` (je Prüfung mindestens eine verfälschte Stelle, Vergleichslauf leer – LM25).

Was unbemerkt falsch sein kann: Ebene (Bett auf der Empore, Lager in der Halle) – Node hat keine Höhe → Kern prüft Ebene nur, wenn die Figur `y` hat; BA1 prüft beides. Uhrsprung ohne Nachrechnen → BA4 misst die Minute der Wirtschaft. Waffe in der Hand nach dem Einlagern → BA6 fragt `Sw.hand()`/`K.hand()`.

## 5. Wahlen (entschieden nach Vorschlag, 09.–11.12., kippbar; `wahlen-m.md`)
- W-K1-1 Bargeld am Anfang 0: das Startgeld (50 DM, `preise.json` start) geht als Honorar an den Anwalt (Geld verlässt die Stadt).
- W-K1-2 Schlafen = 8 Spielstunden, immer möglich am Bett außer bei Fahndung/Gewahrsam; keine Heilung (Frage).
- W-K1-3 Speichern im Kesselhaus am Bett; Uhr + 6 h wie A11.
- W-K1-4 Kleiderschrank auf der freien Stellfläche der Wohnung (`wohnen_frei`), weil der Raum keinen Schrank hat (Daten-Ergänzung, keine Raumänderung).
- W-K1-5 Lager an jedem der 6 Lagerplätze (ein gemeinsames Lager), ohne Grenze für Waffen, Ware bis 200 Stück.
- W-K1-6 Einstieg: vier Schritte, Hinweis bleibt bis zum Schritt; „erstes Geld“ = Bargeld > 0 nach der Ankunft; „erster Einkauf“ = Bargeld sinkt in 8 m um einen Laden; „erstes Auto“ = `T.auto` gesetzt.
- W-K1-7 Nahradius 1,5 m um die Mitte der Stellfläche (Bett 2 m lang).

## 6. Bilder
fal-Bilder K1: 0 von 5 (keine geplant).

## Quellen
- `docs/plan/mechaniken-plan.md` Abschnitt 4, Paket K1 (Stand 09.12., Datei-Stand im Quellen-Check)
- `docs/plan/geplant-nicht-im-plan.md` Abschnitt 1 (Kesselhaus und eigene Basis), Zeilen 09.12. 00:39 (Kleiderschrank statt Editor), 00:44 (Musik im Kesselhaus, später), Abschnitt „Geführter Einstieg“ (Stand 09.12.)
- `docs/plan/entscheidungen.md` 11.11., 22:02 (Anfang), 22:23 und 22:53 (Kesselhaus innen), 18.11., 19:52 (Innenräume) (Stand 09.12.)
- `docs/plan/geschichte.md` „Anfang“ und „Geklärt 13.11., 0:03“ (Bahnhof → Kesselhaus) (Stand 09.12.)
- `docs/plan/bauzettel-spielstand-ab.md` (Speichern A11, Uhr + 6 h) (Stand 29.11.)
- `docs/plan/mehrspieler.md` (10 Regeln: feste Nummern, kein eigener Zufall, Zustand übertragbar) (Stand 09.12.)
- `docs/plan/strang-lauf.md`, `docs/plan/pruefer-vorlage.md` (Stand 09.12.)

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 16:3x)
1. `D.innen.raeume` der Hauptfassung (81ca9eeb3384) hat den Raum `kesselhaus` mit `umriss` (11 Punkte), `ebenen` (Halle y 3,699, Empore y 9,699), Stellflächen `lager_1…6` (Ebene 0), `wohnen_bett`, `wohnen_frei` (Ebene 1) und Tür `tuer_hof` mit `aussen`/`innen` – gelesen mit Node.
2. `D.orte[0]` = „Bahnhofsvorplatz (Start)“ bei x 1075, z 1140 – gelesen.
3. Speichern verlangt heute eine eigene Wohnung (`spielstand.js` `kann`: `keine_wohnung`, außer `o.entwickler`) – gelesen Z. 77.
4. Waffen stehen in `Q.inventar.waffen` (Nahkampf und Schuss lesen dort, `besitzt`), Munition in `Sw.mun` – gelesen (nahkampf.js Z. 58, schuss.js Z. 47–49).
5. Ware steht in `Wa.tasche[sorte]`, Grenze `R.tasche_max` 30 – gelesen (ware.js Z. 24, 53, 68).
6. Ein Uhrsprung wird von der Wirtschaft Minute für Minute nachgerechnet (wirtschaft.js Z. 109) – gelesen; Taxi/Mitfahren springen mit `sprung()` + `uhr.t` (taxi.js Z. 238).
7. Kleidung: `Q.kleidung` (`'k' + n`), `Q.umziehen()` nur im Unterschlupf (`Q.drin`) – gelesen (polizei2.js Z. 75–78).
8. Startgeld 50 DM aus der Quelle `start`, Senke `auswaerts` erlaubt – gelesen (geld.js Z. 10–14, 47).

---

# K1b – Kesselhaus in der Welt (Lauf M 09.12., 18:19, Auftrag 2026-12-09-1819-k1b)

## 7. Was gebaut wird (K1b)
- **Anhängen:** Node `gesamt_c.js` (MH-M K1b, Modul `M.BA`, als letztes System) und Seite `tools/karte3/basis_schicht.js` (nach der Aktionsschicht; dieselbe Welt `T` wie `window.__aktionen()`), beide `W.melde_an('basis', 'folgen', T.Ba)` als letztes System – Gleichlauf (F58).
- **Höhe der Figur:** die Schicht setzt vor und nach jedem Motorschritt `W.spieler.h` = Standhöhe des Motors (`steht`, sonst `bodenY`) + Sprunghöhe `sp.y` – damit das Bett nur auf der Empore angeboten wird (Kern prüft Ebene, wenn `h` da ist).
- **Neues Spiel:** „Neues Spiel“ im Hauptmenü (auch nach Neuladen `#menue-neu`) ruft `Ba.neues_spiel()`; die Schicht zeigt die drei Ladebilder als Blatt (Platzhaltertexte des Kerns, Welt steht), Enter/Leertaste/Klick = `weiter()`; danach steht die Figur am Bahnhofsvorplatz (Motor und Welt), Bargeld 0, Ziel Kesselhaus-Tür über `SP.zielSetzen` (nur eigenes Ziel ersetzen, wie Beutel W-U3b-7). Unter Automatisierung nur mit `?anfang=1` (W-K1b-1, wie W-U1-1 – die alten Welttests drücken Enter im Hauptmenü).
- **Einstieg:** Hinweiszeile `#basisHinweis` (oben Mitte, Platzhaltertext des Kerns) solange `Ba.hinweis()`; jeder erledigte Schritt einmal als Meldung der Anzeige.
- **Auswahl** im Menü L (Aktionsschicht `VAR`, MH-M K1b): Kleidung wechseln = Kleider des Schranks außer der getragenen; Waffe ins Lager = Waffen in `Q.inventar.waffen`; Waffe aus dem Lager = Waffen im Lager; Ware ins/aus dem Lager je Sorte 1 / 10 / alles (Grenzen aus Tasche und Lager).
- **Seite des Menüs:** jede Speicherung trägt `ba` = `Ba.zustand_lies()` (wie `stat` in U3c, `menue.js seite_neu`); nach dem Laden `Ba.zustand_schreibe(ba)` (fehlt sie: frische Basis).
- **Sprungpunkte** (Neu zum Testen): „Test: Kesselhaus – Bett (Schlafen, Speichern)“ (Empore), „Test: Kesselhaus – Kleiderschrank“ (legt eine zweite Kleidung in den Schrank), „Test: Kesselhaus – Lager (Waffe und Ware)“ (gibt Pistole und 5 Stück Ware), „Test: Kesselhaus – Neues Spiel (Anfang)“ (startet den Anfang direkt).

## 8. Was nicht gebaut wird (K1b)
Keine Bilder, keine Texte außer `[Platzhalter]`, keine Raum- oder Möbeländerung, kein Garten, keine Garage, kein Knast als Ort, keine Heilung im Schlaf. Spielstand-Teile unverändert (Basis reist in der Seite, nicht im Stand – alte Stände bleiben ladbar). Motor, fahren.js, Karte unverändert.

## 9. Prüfung zuerst (`test/k3-basis-welt.cjs`, Ausgangswert auf der Hauptfassung vor K1b, sha1 09295aec8c58)
KB0 lädt, Basis als letztes System in der Welt der Seite · KB1 Neues Spiel: drei Blätter mit Kerntext, Welt steht, danach Bahnhof, 0 DM, Ziel Tür · KB2 Betreten → angekommen, Hinweis = `Ba.hinweis()`, Ziel weg · KB3 Höhe aus dem Motor (Empore ≈ 9,7, Halle ≈ 3,7), Bett nur oben · KB4 Schlafen über Menü-L-Handlung: Uhr + 8 h · KB5 Lager: Auswahl = Waffen der Figur bzw. des Lagers, ein- und auslagern · KB6 Schrank: Auswahl = Schrank ohne getragene, Wechsel wirkt in Polizei II · KB7 Speichern am Bett → Seite mit `ba`, Laden (Neuladen) → Lager und Anfang wieder da · KB8 Sprungpunkte in „Neu zum Testen“.
Gegenproben `?basisGegenprobe=`: `hoehe` (keine Höhe → KB3), `ziel` (kein Ziel → KB1), `varianten` (leere Auswahl → KB5), `seite` (Basis nicht in der Seite → KB7).
Was unbemerkt falsch sein kann: Reihenfolge der Systeme Node ≠ Seite (Prüfsumme) → Node-Prüfung BA (gesamt_c) und KB0 lesen die Reihe; Höhe nach Sprung veraltet → KB3 liest nach einem Schritt.

## 10. Wahlen K1b (entschieden nach Vorschlag, 09.–11.12., kippbar)
- W-K1b-1 Anfang unter Automatisierung nur mit `?anfang=1`.
- W-K1b-2 Ladebilder als Blatt wie das Menü (Papier, Platzhalter), weiter mit Enter/Leertaste/Klick; Esc überspringt nicht.
- W-K1b-3 Hinweis des Einstiegs als Zeile oben Mitte, keine Sperre.
- W-K1b-4 Ware im Lager in Schritten 1 / 10 / alles.
- W-K1b-5 Basis reist in der Seite des Menüs (nicht im Spielstand-Kern), damit alte Stände ladbar bleiben.
