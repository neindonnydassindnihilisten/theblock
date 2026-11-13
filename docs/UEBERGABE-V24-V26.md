# Übergabe: restliche Bausteine aus deinem Update übernehmen (V24 bis V26)

Stand 08.11.2026, nach V23. Geschrieben von Claude für den Kollegen (und für dessen Claude, falls du mit Claude arbeitest).
Bitte zuerst `CLAUDE.md` lesen (Abschnitte 2, 2b, 7m), dann diese Datei.

---

## 1. Worum es geht

Dein Update („V18“ vom 08.11.) baut auf **unserem V17** auf. Bei uns ging es inzwischen weiter (Kohle, Tauschbörse, lose Scheine, Taxi-Reparatur, Passanten, Nachtlicht). Deshalb wird dein Update **nicht im Ganzen zusammengeführt**, sondern **Baustein für Baustein übernommen** und dabei an den heutigen Stand angepasst.

Der Projektinhaber hat entschieden, was übernommen wird:

| Baustein | Stand | Fassung |
| --- | --- | --- |
| Straßenbäume, helle Kreuzungen, Gehweg grau-braun, Tags nur an Wänden, Crew-Farbtheme | **fertig** | V21 |
| Dev-Menü (F8) | **fertig**, auf Kohle umgestellt | V22 |
| Dev-Reiter „Aktivitäten“ (alles direkt anspielen, neu, nicht von dir) | **fertig** | V23 |
| **Beutel neu** (Reiter + Tabelle, Q schließt) | **offen** | **V24** |
| **Karte neu** (Hinweisfeld beim Zeigen, Position blinkt) | **offen** | **V25** |
| **Lagerhallen von innen** (Seitenansicht) | **offen** | **V26** |
| Dachdetails, Fassaden-Details, Neon gerade rücken | **nicht übernehmen** (Wunsch des Projektinhabers; Neon hängt seit V19 an der Wand) | – |

Die drei offenen Schritte sind deine. Reihenfolge bitte so lassen: Beutel, Karte, Lagerhallen. **Nach jedem Schritt eine eigene Fassung** (V24, V25, V26) mit ZIP und einzelner HTML, wie in `CLAUDE.md` Abschnitt 2 beschrieben.

## 2. Vorbereitung (einmal)

1. **Auf V23 aufsetzen**, also auf `THE-BLOCK-V23.zip`. Nicht auf deinem alten Stand weiterarbeiten.
2. Dein Code liegt im Projekt unter **`docs/kollege-v18/`**, deine Doku unter `docs/kollege-v18/CLAUDE-kollege.md`. Die Basis, auf der du gebaut hast (unser V17), liegt unter **`docs/basis-kollege-v18/`**. So siehst du genau, was du damals geändert hast:
   ```
   diff docs/basis-kollege-v18/80-ui.js docs/kollege-v18/80-ui.js
   diff docs/basis-kollege-v18/template.html docs/kollege-v18/template.html
   ```
3. **Teststand festhalten:** `sh tools/alltests.sh test/ergebnis-v23` (etwa 7 Minuten). Das Ergebnis von uns liegt schon in `test/ergebnis-v23/`. Erwartet: alles „ok“ außer manchmal `taxiroute` (Taxi nach Plattenbau Süd zu langsam, bekannt) und selten `gears`/`mp` (Zufall im Test, bekannt).
4. Die Tests öffnen `file:///home/claude/theblock/dist/test.html`. Liegt das Projekt bei dir woanders, einmal anpassen:
   `sed -i "s#/home/claude/theblock#$(pwd)#g" test/*.cjs`
5. **Zum Ausprobieren** gibt es jetzt das Dev-Menü: **F8**, Reiter „Aktivitäten“ (jede Aktivität per Knopf), „Cheats“ (Kohle, lose Scheine, Sammelzeug, Ruf, Waffen) und „Orte“ (Sprung zu jedem Laden, Versteck, Telefon …).

## 3. Regeln, die beim Übernehmen am leichtesten kaputtgehen

- **Geld:** Es gibt kein CD/LP/K-Geld mehr. Geld heißt **Kohle**: Betrag immer mit `fmt(n)` anzeigen (liefert `¤1.234`, das `¤` wird im HTML automatisch zum gezeichneten Bündel). Auf der Leinwand Texte mit `¤` über `Kohle.fillText` schreiben. `money3`, `CDV`, `LPV`, `TAPEV` **nicht** mehr fürs Geld benutzen.
- **Kassetten, Platten, CDs** sind **Sammelzeug**: `TT.add('ka'|'lp'|'cd', n)`, Bestand über `TT.get()` (`{ka, lp, cd}`), Tauschwert über `TT.value()`.
- **Beute aus Verbrechen** (Tresor, Überfall …) kommt als **lose Scheine**: `Lose.add(betrag)`, gebündelt wird mit N. Ehrliches Geld: `Game.addMoney(betrag, true)`.
- **Ruf:** Wer etwas schafft, bekommt Ruf über `Ruf.add(n, 'grund')` (Werte in `RUF_FOR`).
- **Flasche** ist seit V9 eine **Wurfwaffe** (`WEAPONS.flasche.thrown`), nicht mehr Nahkampf mit `breaks`.
- **Erste Zeile jedes Moduls** nicht ändern (Schnittmarke für `tools/split.py`). Ein neues Modul bekommt eine eigene, einmalige erste Kommentarzeile und einen Eintrag in `build.mjs` (`parts`).
- **Namen** dürfen im ganzen Spiel nur einmal vorkommen. `alltests.sh` prüft das zuerst („namen ok“).
- **Spielstand:** keine Felder umbenennen; neue Felder nur mit Ersatzwert beim Laden.
- **Tasten:** frei sind nur noch **I, L, O, U, Z** und **0** (die Gitarre benutzt H J K L U I O B N V, dazu gibt es einen offenen Fehler, siehe Abschnitt 8).
- **Mehrspieler:** Alles, was nur der Gastgeber darf, fragt `Net.client` ab.
- **Bei Design, Sprüchen, Namen und Stimmung den Projektinhaber fragen.** Neue Texte, die du schon in deinem Update hattest, sind in Ordnung; neue erfundene Sprüche nicht.

## 4. Schritt V24: Beutel neu

**Quelle:** `docs/kollege-v18/80-ui.js` (Funktionen `bagToggle`, `bag(tab)`, Zeilen etwa 376–425), Tastenabfrage für Q im `keydown`-Hörer von `UI` (Zeile etwa 290), `bagOpen` in `closeModal`; CSS-Block „Beutel: Reiter und Tabelle“ aus `docs/kollege-v18/template.html`; in `60-game.js` `UI.bag()` → `UI.bagToggle()`.

**Unser heutiger Beutel** (`UI.bag` in `src/80-ui.js`, Zeile etwa 331) zeigt bereits Kohle, lose Scheine und Sammelzeug als Kacheln. Den ersetzt dein Beutel, aber mit diesen Anpassungen:

- Reiter **Währung**: statt CDs/Platten/Kassetten als Geld:
  - Kohle (`fmt(Game.money)`)
  - Lose Scheine (`fmt(Game.lose)`, Hinweis „mit N bündeln“; als Aktion ein Knopf, der `Lose.ask()` aufruft)
  - Kassetten, Platten, CDs aus `TT.get()` mit Hinweis „Sammelzeug, Tauschwert 1 / 5 / 25“, dazu eine Zeile „Tauschwert gesamt“ mit `TT.value()`
- Reiter **Sammlung** zusätzlich:
  - Ware (`Game.ware`, Namen aus `WARE[k].name`)
  - Drehzeug (`Game.dreh`)
  - gedrehte Kippen und Joints (`Game.rolled`)
- Reiter **Stand** zusätzlich:
  - Ruf (`Game.ruf`)
  - eigene Autos (`Game.garage.length`)
  - eigene Immobilien (`Street.estates.filter(e=>e.own).length`)
  - geschaffte Heists (`Heist.done`)
- Bilder: `drawItemIcon` (95-main.js) kennt `kohle`, `lose`, `ka`, `lp`, `cd`, `wp`, `flasche`, `dose`, `zettel`, `zeitung`, `heft`, `jacke`, `key`. Für Ware/Drehzeug ein vorhandenes Bild nehmen oder einfach keins; **keine neuen Bilder erfinden**, ohne zu fragen.
- `money3` raus, `c3=TT.get()` rein.
- **Q schließt**, Esc schließt, Klick auf eine Waffenzeile rüstet aus (wie bei dir).

**Prüfen:**
- Beutel mit Q auf und zu.
- Alle vier Reiter durchklicken.
- Mit Dev-Menü Kohle, lose Scheine und Platten holen, dann im Beutel nachsehen.
- Waffe per Klick wechseln.
- Handy-Ansicht (`node test/kit.cjs phone` zeigt, wie man Handy testet).
- Neuen Test `test/beutel.cjs` anlegen und in `tools/alltests.sh` in die Liste eintragen.

## 5. Schritt V25: Karte neu

**Quelle:** `docs/kollege-v18/80-ui.js`, `MapView` (Zeilen etwa 184–271): `show` mit `names:0, viertel:0`, `pick(mx,my)`, Hinweisfeld `this.hov` im `draw`, blinkende eigene Position (Intervall 70 ms, das in `close` wieder gestoppt wird), `pointermove`/`pointerleave`; Viertelnamen nur noch bei weitem Herauszoomen (`s<2.6`); Ladennamen und Blocknamen nicht mehr dauerhaft.

**Anpassen:**
- **Taxi-Zielwahl muss weiter gehen:** Im Taxi „Auf der Karte zeigen“ öffnet die Karte, ein Klick setzt `Game.way`, beim Schließen fährt das Taxi los (`Taxi.mapPick` in 64-taxi.js). Nach dem Umbau prüfen: `node test/taxi.cjs` und einmal von Hand.
- Unsere Karte zeichnet zusätzlich **Immobilien** (`Street.mapIcons`) und **eigene Autos** (`Garage.mapIcons`). Dein `pick` fragt schon `Street.pickMap` und `Garage.pickMap` ab, **die gibt es aber nicht**. Bitte beide anlegen (gleiches Muster wie `test(q, titel, untertitel, farbe)`):
  - Immobilie: Name aus `IMMO[e.type].name`, „gehört dir“ oder Preis mit `fmt(Street.price(e))`
  - eigenes Auto: `CARS[c.type].name`, „aus der Garage“
- Bushaltestellen, Telefone, Läden, Blöcke: wie bei dir.
- Farbe des Pfeils über `Theme.color()` (gibt es seit V21).

**Prüfen:**
- Karte (M) öffnen, über Läden, Telefone, Immobilien, eigene Autos und Blöcke fahren: Das Hinweisfeld kommt jeweils.
- Klick setzt das Ziel, Karte schließen.
- Taxi-Test, `node test/city.cjs`.
- Neuer Test `test/karte.cjs` in `alltests.sh`.

## 6. Schritt V26: Lagerhallen von innen

**Quelle:**
- `docs/kollege-v18/74-indoor.js` als neues Modul `src/74-indoor.js`; in `build.mjs` zwischen `70-render` und `80-ui`.
- Weitere Stellen:
  - `10-level.js`: Objekt `{k:'halle'}` in `FILL.works`
  - `60-game.js`: `else if(o.k==='halle'){}` beim Laden, `Indoor.collect(World.L)` in `start`, `Indoor.near` in der Aktion und im Hinweistext
  - `95-main.js`: `if(Indoor.on){…return}` in der Hauptschleife, `window.Indoor`
  - `template.html`: Regel `body.indoor …`

**Anpassen:**
- **Beute:**
  - Kassette, Platte, CD → `TT.add('ka'|'lp'|'cd',1)` statt `Game.addMoney(CDV…)`; die schwebende Anzeige zeigt dann „+1 Kassette“ usw.
  - Tresor → `Lose.add(wert)` mit einem Kohle-Betrag statt `CDV*(4…12)`. **Wie viel genau, entscheidet der Projektinhaber.** Bis dahin ein Platzhalter in der Größe eines Überfalls (etwa 2 000–6 000, mal `KLASSE[...].beute` je Viertel) und als Platzhalter in `CLAUDE.md` vermerken.
  - Tresor gibt außerdem Ruf, z. B. `Ruf.add(RUF_FOR.rob,'halle')`.
- **Wachen:** Belohnung fürs Umhauen nicht mehr `TAPEV`, sondern z. B. eine Kassette (`TT.add('ka',1)`) oder nichts.
- **Flasche** ist eine Wurfwaffe. Drinnen entweder einen einfachen Wurf bauen oder die Flasche drinnen wie Fäuste behandeln. Die Zeile mit `w.breaks` passt nicht mehr.
- **Nicht betreten**:
  - im Mehrspieler (`Net.on`): die Hauptschleife springt drinnen raus, das würde den Gastgeber anhalten
  - während etwas läuft: Taxi (`Taxi.ride`), Job (`Jobs.job`), Auftrag/Heist (`M.cur`), Revierkampf (`Game.war`), Überfall (`Game.rob`)
  - mit Fahndung
  - Jeweils eine kurze Meldung.
- `body.indoor` soll auch unsere neueren Anzeigen ausblenden: `#hLose`, `#hTT`, `#hWare`, `#hJob`, `#hTaxi` und das Dev-Menü-Fenster nicht (das soll drinnen gehen).
- **Stadt muss gleich bleiben:** Das neue `halle`-Objekt darf Blöcke, Läden, Telefone, Verstecke und Immobilien **nicht verschieben**, sonst passen alte Spielstände nicht mehr.
  - Prüfen mit `node tools/stadtvergleich.cjs alt/dist/test.html neu/dist/test.html`; alles außer „trees“ muss „gleich“ sein.
  - Eine alte test.html baust du so: Projekt kopieren, `src/` durch `docs/basis/` ersetzen, dort `node build.mjs`.
  - Wenn doch etwas wandert: die Hallen erst nach allem anderen setzen (so haben wir es mit den Straßenbäumen gemacht, eigener Zufall `RNG(seed*…)`).
- **Dev-Menü:** erkennt die Hallen automatisch (`devIn()` in 88-dev.js). Der Knopf „Zur nächsten Lagerhalle“ im Reiter Welt und die Ortsgruppe „Lagerhallen“ erscheinen dann von selbst. Bitte im Reiter „Aktivitäten“ unter „Finden“ einen Knopf „Lagerhalle betreten“ ergänzen und in `test/devakt.cjs` mitprüfen.

**Prüfen:**
- Halle betreten, laufen, springen, schießen.
- Beute sammeln: Sammelzeug steigt, Tresor gibt lose Scheine.
- Mit E links raus; Rückkehr an dieselbe Stelle in der Stadt.
- Drinnen sterben: normale Todeslogik.
- Speichern danach: die Kohle stimmt.
- Neuer Test `test/halle.cjs` (dein alter Test liegt als `docs/kollege-v18/test-v18.cjs` bei, guter Anfang).

## 7. Nach jedem Schritt

1. `sh tools/alltests.sh test/ergebnis-v2X` und mit dem Stand davor vergleichen (`diff test/ergebnis-v23/uebersicht.txt test/ergebnis-v24/uebersicht.txt`).
2. Screenshot(s) machen (Tests legen sie in `test/` ab).
3. `CLAUDE.md` nachziehen:
   - Stand-Zeile oben
   - Versionsliste in Abschnitt 2 (V24 = …)
   - „Neue Arbeit bitte auf V24 aufsetzen“
   - Liste in Abschnitt 2b (Schritt durchstreichen)
   - Abschnitt 7m: was übernommen wurde und was anders ist als in deinem Update
   - neue Tests in Abschnitt 3
4. `docs/basis/` mit dem neuen Stand überschreiben: `cp src/*.js src/template.html docs/basis/`.
5. ZIP bauen: `sh tools/pack.sh 24 test/bild1.png` (die ZIP landet neben dem Projektordner) und die fertige `dist/the-block.html` zusätzlich einzeln als `THE_BLOCK_V24.html` weitergeben.
6. Veröffentlichen kann nur, wer Bearbeitungsrechte am Artifact hat (siehe `CLAUDE.md`). Sonst die HTML an den Projektinhaber schicken.

## 8. Offen beim Projektinhaber (nicht selbst entscheiden)

- **Gitarre:** J, K, N und V spielen keinen Ton, weil Taxi, Rauch, Bündeln und Dosenfarbe die Tasten vorher nehmen. Lösung (andere Tasten für die Gitarre oder die anderen Tasten beim Spielen sperren) bitte mit ihm absprechen.
- **Polonaise:** kommt seit V20 nur noch selten. Ob sie ganz rausfliegt, entscheidet er.
- **Werte:** Beute im Tresor der Lagerhalle und alle anderen Platzhalter (siehe `CLAUDE.md` 2b).

## 9. Hilfsmittel

| Was | Wo |
| --- | --- |
| Alle Funktionen mit Taste, Modul, Test | Doc „THE BLOCK – Funktionsübersicht (Stand V20)“ (Link in `CLAUDE.md` Abschnitt 3) |
| Alle Tests auf einmal | `sh tools/alltests.sh test/ergebnis-vXX` |
| Stadt unverändert? | `node tools/stadtvergleich.cjs alt.html neu.html` |
| Deine HTML in Module zerlegen | `python3 tools/split.py datei.html ordner/` (meldet „ok 25 Module“ ab V22) |
| ZIP bauen | `sh tools/pack.sh <nummer> <screenshots…>` |
| Alles im Spiel direkt anspielen | F8 → Aktivitäten |
