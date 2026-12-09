# Bauzettel M1 – Aktionsschicht aus dem Gamedesign (Strang M, 09.12.2026)

Auftrag 2026-12-09-0218-m1 (Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00; Bezug 2026-12-09-0000-straenge). Plan: `mechaniken-plan.md` Abschnitt 4, Paket M1.

## 1. Was
Eine **Aktionsschicht** `src/k3/aktionen.js`: Sie kennt jede Handlung, die die Entscheidungen des Projektinhabers vorsehen (Fragerunde 25.11., Ausbau-Fragerunde 27.11., dazu die Nachträge), weiß, **wo** sie in der Welt angeboten wird (Ort aus den Daten der Hauptfassung, Person, Fahrt, überall), und ruft **direkt den Kern** auf, dem die Regel gehört. Sie erfindet keine Regel: ob eine Handlung gelingt, sagt der Kern (`ok`/`grund`).

Die Liste der Handlungen steht als Tabelle im Kern (eine Wahrheit) und wird als Doc ausgegeben: `docs/plan/aktionen-liste.md` (`node tools/aktionen_liste.cjs`). Je Zeile: Entscheidung mit Quelle, wo, Bedingung (= Gründe des Kerns), Kern und Aufruf, Ereignis, sichtbare Folge. **Fehlt einem Kern etwas, steht die Zeile als Lücke** (mit dem Paket, das sie schließt), nie als Knopf.

**Geteilt** (strang-lauf.md 6b, „zu groß → teilen“):
- **M1a (dieser Lauf):** Liste ganz; Kern mit allen Handlungen der Kerne, die die Gesamtwelt (`gesamt.js baue`) schon zusammensetzt; Prüfung, Gegenproben, Node-Test auf dem Objekt `D` der Hauptfassung.
- **M1b:** Handlungen der Kampf-, Leben-, Crews-, Szenen-, Inventar- und Ermittlungs-Kerne (diese hängen in der Spieldatei über `verknuepfe`, nicht über `baue`); dazu „Krankenhaus“, „Waffe kaufen“, „Verband“, „Essen“.
- **M1c:** Einbau in die Hauptfassung: Taste (Vorschlag E, kippbar) zeigt die Angebote am Ort, Hinweis im Bild, Sprungpunkte „Test: Aktion – …“ in „Neu zum Testen“, Ladetest. Menü L der Spielschicht ruft dann die Aktionsschicht statt der Entwickler-Knöpfe.

## 2. Was nicht
Keine Änderung an Kernen, Karte, Generator, Motor, `fahren.js`; keine Spieldatei in M1a; keine Namen, Sprüche (Texte der Handlungen sind sachliche Bezeichnungen, Antworten der Leute bleiben die Platzhalter der Kerne); keine Bilder.

## 3. Verbindungsplan
| Womit verbunden | Wie | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Kerne der Gesamtwelt (T aus `gesamt.js baue`, in der Seite dieselben Teile wie `gesamt_probe.js`) | nur ihre öffentlichen Handlungen (`winken()`, `ueberfall(id)` …) | eine eigene Regel neben dem Kern (Abstand, Preis, Öffnungszeit doppelt) | A4: Angebotsradius = Radius des Kerns (nie „zu_weit“ innen, nie Angebot außen); A5 statisch |
| Geld | nur über die Kerne | Buchung in der Aktionsschicht | A6: `aktionen.js` enthält keine Buchung; `G.pruefe()` nach allen Fällen 0 |
| Ereignisse | die Kerne melden | eine Handlung, die eine Tat ist, ohne Ereignis | A3; fehlende Ereignisse stehen als Lücke für M2 (Ereignisweg) |
| Daten der Hauptfassung (`D`: k3w, k3p, k3p2, k3g, k3im, k3oe, k3sb, k3ah, k3rn) | Orte werden gelesen, nicht gesetzt | neue Orte erfinden | A4 nutzt dieselben Daten |
| Mehrspieler-Regeln | feste Nummern der Orte und Handlungen | Zufall in der Aktionsschicht | A7 Gleichlauf |

## 4. Schnittstelle
`new K3.Aktionen3.Aktionen({ T, daten })` · `handlungen` (Tabelle) · `orte(art)` · `angebote()` → `[{ h, ziel, text, d }]` (was hier geht, nach Abstand) · `tue(h, ziel, arg)` → `{ ok, grund, roh }` (Antwort des Kerns, vereinheitlicht) · `z` (Zähler je Handlung). Modul: `HANDLUNGEN`, `REGELN`, `liste_md()`.

## 5. Prüfung zuerst (`test/k3-aktionen.cjs`, Ausgangswert `art/karte3/aktionen-ausgangswert.txt`)
- **A1 Liste vollständig:** jede Zeile hat Gruppe, Quelle, Ort, und entweder Kern+Aufruf+Folge oder eine Lücke mit Paket; die Prüfung führt eine **eigene Soll-Liste** der Handlungen aus den Entscheidungen (nicht aus dem Kern abgeschrieben) – jede muss als Zeile da sein.
- **A2 Jede Handlung wirkt:** je Zeile mit Kern ein Fall an einem echten Ort der Daten: Vorbereitung (z. B. Bargeld über den Entwickler-Topf), `tue`, `ok` und die **Folge am Kern gemessen** (Geld-Topf, Zustand); dazu je Zeile eine Gegenlage (falscher Ort oder fehlende Bedingung) mit `ok: false`.
- **A3 Ereignis kommt an:** angegebene Ereignisse stehen nach einem Schritt im Zähler der Welt.
- **A4 Angebot = Kern:** je Ortsart am Rand innen angeboten und kein „zu_weit“ des Kerns, einen Meter außen nicht angeboten.
- **A5 Keine Knöpfe, keine Bedienoberfläche:** `aktionen.js` greift nicht auf Seite oder Knöpfe zu.
- **A6 Geld nur über Kerne** (statisch und `G.pruefe()`).
- **A7 Gleichlauf:** zwei Welten, dieselben Handlungen → gleiche Prüfsumme.
- **Gegenproben** (Mutationen von `aktionen.js` in eigener Datei, je Regel eine; Vergleichslauf unverfälscht „ROT:“ leer): falscher Aufruf, Radius verdoppelt, Zeile fehlt, Fahrt-Zustand übersehen, `ok` immer wahr, Ereignisname falsch, Buchung eingeschmuggelt, Seiten-Zugriff, Person zu weit.

## 6. Woran fertig (M1a)
A1–A7 grün auf `D` der Hauptfassung, alle Gegenproben rot, Liste als Doc, zweiter Prüfer ohne offenen Befund. Lücken stehen in der Liste mit Paket.

## Quellen
- `docs/plan/mechaniken-plan.md` (Stand 09.12., 01:3x): Paket M1, Abschnitt 1b (Maßstab Gamedesign, nicht Knöpfe), 4b, 5.
- `docs/plan/gamedesign-1125.md` Abschnitt 3 und Wahlen der Läufe 6–12 (25.–26.11.): Handlungen Taxi, Bus, Bahn, Polizei, Geld, Wirtschaft, Leute mit Abständen und Bedingungen.
- `docs/plan/ausbau-1127.md` Abschnitt 1 und Nachträge (27.–30.11.): Jobs, Unterwelt, Aktivitäten, Autos, Technik, Überfälle (29.11.).
- `docs/plan/geplant-nicht-im-plan.md` (09.12.): frühe Entscheidungen 11.–18.11. (Sonderläden, Einbruch, Kesselhaus) als spätere Zeilen.
- `docs/plan/strang-lauf.md` (09.12., 01:30): Ablauf, Teilen, Grenzen.
- `docs/plan/pruefer-vorlage.md`: zweiter Prüfer, Befunde sind Fehler.
- Schnittstellen: `kurzstand-a.md` 4, `kurzstand-b.md` 3, `kurzstand-c.md` 3 (Stand 30.11.–02.12.) und die Kerne selbst (`src/k3/*.js`, Stand Commit 494bad9).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 02:2x)
- `D` der Hauptfassung enthält k3v, k3g, k3w, k3p, k3p2, k3oe, k3sb, k3im, k3fd, k3fm, k3tf, k3ku, k3typ, k3ah, k3rn (gelesen: Schlüssel von `const D=` in `dist/der-block-spiel-raster-stadt.html`). **Geprüft.**
- `gesamt.js baue` baut mit diesem `D` alle Teile der Gesamtwelt in 1,4 s (W, G, Wi, Be, N, N2, P, Q, O, MB, TX, S, MT, Ar, Kk, Au, Im, Wa, La, Fd, Fm, Tf, Su, Ra, Ku, Sp, PW, AK, SC, AH, RN). **Geprüft** (Erkundung `/tmp/m1/erkunde.cjs`).
- Die Kerne prüfen Abstand und Bedingung selbst (Läden: kleinerer Abstand zu Mitte oder Tür ≤ `R.nah_m` = 8 m in Betriebe, Arbeit, Kleinkram, Ware, Sucht; Telefon 3 m; Immobilien 5 m; Geld `R.nah`). **Geprüft** am Quelltext; A4 misst es je Ortsart.
- Leute II (`npc2.js`) antwortet mit `ausgang` statt `ok` (`zu_weit`, `kein_geld`, sonst eine Antwort); Ladenkerne mit `{ ok, grund }`; `oepnv.kaufe_schein()` mit `true/false`. **Geprüft** am Quelltext; die Aktionsschicht vereinheitlicht nur die Form.
- Nicht jede Handlung meldet ein Ereignis (z. B. Immobilien, Spielstand, Geldautomat). **Geprüft** (grep auf `melde`); solche Zeilen tragen „kein Ereignis“ – Lücke für M2, wo es eine Tat ist.

## 8. Teil M1b (Lauf M, 09.12.2026, 05:18–; Auftrag 2026-12-09-0519-m1b)
**Was:** Die Kerne der Spur C (Leben, Nahkampf, Schuss, Kampfreaktion, Crews, Szenen, Inventar, Wurf, Ermittlung) hängen in der Spieldatei über ihr `verknuepfe()` in den Probe-Dateien, nicht über `gesamt.js baue`. Neu `src/k3/gesamt_c.js` (`haenge_an(M, D, T)`): dieselbe Reihenfolge und dieselben Übergaben wie `leben_probe.js` … `ermittlung_probe.js` (welt3.py ab Zeile 1374). Kurznamen in T: L, K, Sw (S ist die Straßenbahn), KR, C, Z, I, Wf, E. Die 13 Lücken „M1b“ der Liste werden 17 Handlungen mit Kern-Aufruf; Crews und Szenen sind keine eigene Taste (sie hören Treffer), Zeilen „automatisch“, geprüft im Zusammenspiel A8.
**Nicht:** Spieldatei, Motor, Kerne, Karte; Einbau mit Taste und Sprungpunkten ist M1c. Ablegen in der eigenen Wohnung nicht (die Seite übergibt dem Inventar keine Wohnungen – nur Unterschlupfe).
**Angebot = Kern:** Wo ein Kern seinen Ort selbst sucht (Wand dazwischen, offen, Sortiment), fragt die Schicht ihn (`frage`): Waffenhändler `Sw.haendler()`, Apotheke/Imbiss `L.naechster()`, Wurfladen `Wf.laden(w)` je Waffe, Ausrüster `I.laden(ding)` je kaufbares Ding, Versteck `I.ablage_hier()`, Börse wie `K.hebe_auf` (bis `aufheben_m`, ohne Wand über `K.N.frei`).
**Prüfung zuerst:** Soll-Liste um 15 Zeilen erweitert, Fälle je Handlung (Folge am Kern gemessen), A4 für M1b mit Radius aus dem Kern und Orten aus den Daten (nicht aus der Zeile, LM10), A8 Zusammenspiel (Schlag auf Crew-Mitglied senkt Respekt; Schlag in eine Prügelei beendet sie; im Krankenhaus kein Schlag, nach der Entlassung wieder; Verknüpfung: Wurf zählt ins Gewicht, Gewichtsgrenze am Waffenkauf, Polizei II zieht ein, Liegende schweigen). Ausgangswert auf aktionen.js vom Stand M1a: 6 von 8 (A1, A8 rot; `art/karte3/aktionen-m1b-ausgangswert.txt`).

## Quellen (M1b)
- `docs/plan/ausbau-1127.md` Abschnitt 1 (27.11.) Design Kampf „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“; Abschnitt 7 (29.11., 16:3x) Paket C8 Inventar und Ausrüstung. Stand 09.12.
- `docs/plan/geplant-nicht-im-plan.md` 2 (Entsch. 14.11., 02:21 „Essen wirkt“). Stand 09.12.
- Probe-Dateien `tools/karte3/*_probe.js` der Spur C und `tools/karte3/welt3.py` Zeilen 1374–1503 (Reihenfolge, Übergaben). Stand Commit c978c08.
- `docs/plan/strang-lauf.md` (09.12., 01:30), `pruefer-vorlage.md`.

## Annahmen (M1b, vor dem Bau geprüft, 09.12., 05:2x)
- `D` der Hauptfassung enthält k3lb (Krankenhaus, 18 Apotheken, 27 Imbisse), k3sw (3 Händler), k3wf (12 Läden), k3iv (10 Läden), k3cr (2 Crews, 19 Viertel). **Geprüft** (`/tmp/d.cjs`).
- Die Kerne messen vom Punkt x/y dieser Datensätze (leben `naechster`, schuss `haendler`, wurf `laden`, inventar `laden`/`ablage_hier`, nahkampf `hebe_auf`). **Geprüft** am Quelltext; A4 misst es.
- Inventar-Ablagen sind die Unterschlupfe von Polizei II (`Q.D.unterschlupfe`) – dieselben Punkte wie `Q.unterschlupfe()` in der Gesamtwelt. **Geprüft** (S1, S2 gleich).
- Ermittlung braucht `W.spieler.tempo`, das in der Seite die Probe aus der Bewegung setzt; in Node setzt es, wer die Figur bewegt (W-M1-6). **Geprüft** (zweiter Prüfer, Befund 1).

## Zweiter Prüfer (M1b, 09.12., 05:3x): 16 Befunde, behoben
1 Ermittlung-Tempo → als Wahl W-M1-6 im Kopf von gesamt_c.js; 2 Verknüpfung ungeprüft → A8 prüft alle 9 Kerne und die Mäntel, 3 Gegenproben; 3–5 Wurfladen, Ausrüster, Börse ohne Frage an den Kern → `frage`; 6 Crews-Text ohne „schuesse“ → ergänzt; 7–9 A4 las Radius und Orte aus der Zeile, Kern lehnte vorher aus anderem Grund ab → Radius aus dem Kern, Orte aus den Daten, Zustand und Argument je Ort aus dem Fall; 10 Gegenprobe Ablage hing an einer Wand → bleibt (S1 hat sie, deterministisch), dazu „Ausrüstung ohne Frage“; 11 „beide abgelehnt“ zu weich → Zeitgründe ausgenommen, n ≥ beide, Summe sichtbar; 12–14 Folgen Schlag (Treffer), Schuss (Magazin), Wurf (Stück), Nachladen (Magazin voll) geschärft; 15 A8 Leben prüft den Grund und die Entlassung; 16 Gegenproben ergänzt (Wurfladen-Radius, Ausrüstung ohne Frage, Wurf ohne Inventar, Inventar ohne Schuss, Kampfreaktion fehlt). Börse hinter einer Wand: keine Gegenprobe (keine solche Stelle in den Daten herstellbar ohne Eingriff) – offen.

## 9. Teil M1c – Einbau in die Hauptfassung (Lauf M, ab 09.12.2026, 07:22; Auftrag 2026-12-09-0718-m1c)
**Was:** Die Seite baut die Welt T aus ihren eigenen Teilen (`window.__geld` … `__ausbauA`, `__leben` … `__wurf`; dieselben Objekte, die die Probe-Dateien erzeugt haben – wie `gesamt_probe.js` und der Spielstand A11) und hängt `K3.Aktionen3` daran. Neue Datei `tools/karte3/aktionen_schicht.js`, eingebaut in `welt3.py` im Block `MH-M M1c` nur mit `SPIEL=1` und `MH_M=1`.
- **Hinweis** unten in der Mitte: „[E] <Handlung>“ für das oberste Angebot am Ort, bei einer Person oder in einer Lage (Fahrt, Gewahrsam, drinnen); die 16 Überall-Handlungen nur im Menü. Text sachlich aus der Liste, keine Namen.
- **Taste E** (Wahl W-M1-9, kippbar): führt das oberste Angebot aus, wenn eins da ist; hat es Varianten (Argument), öffnet E das Menü L. Abgefangen wird E nur dann (sonst dreht E wie bisher die Kamera) und nie im Kampfgelände der Kampfprobe (dort gehört E dem Greifen). Keine Ziffern außerhalb des Menüs (1–4 sind Kamera und Gänge).
- **Menü L** (`spiel.js`, Abschnitt `// MH-M`): statt der Entwickler-Knöpfe (Tabellen AN, UNTERWEGS) die Angebote der Schicht, Gruppen „Hier“, „Person“, „Unterwegs/Lage“, „Überall“; je Handlung mit Argument die Varianten aus den Kernen (Waffen aus `Sw.R.waffen`, Wurfwaffen aus `Wf.R.waffen`, Ausrüstung aus `I.DI`, Modelle aus `AH.angebot`, Tuning-Arten wie die Probe, Ware aus `Wa.R.sorten`, Beträge 10/50/100 DM bzw. alles, Bestechen 20/50/100 DM wie die Probe, Ziele aus `TX.ziele()`/`M.ziele()`). Ohne Schicht (`MH_M` aus) bleibt das Menü wie bisher.
- **Meldung** nach jeder Handlung über die Meldung der Spielschicht (`melde`): Text der Handlung, „ok“ oder Grund des Kerns als `[grund]`, Bargeld-Änderung (Entscheidung 25.11., gamedesign-1125.md).
- **Sprungpunkte** „Test: Aktion – …“ in „Neu zum Testen“ (aus D beim Bau: Kiosk, Geldautomat, Telefonzelle, Bushalt, Waffenhändler, Imbiss).
**Nicht:** keine Kerne, kein Motor (`welt_motor.html`), kein `fahren.js`, keine Karte; keine HUD- oder Menü-Gestaltung (das ist U); keine neuen Texte außer sachlichen Platzhaltern; Gegenproben-Schalter `?aktionenGegenprobe=…` nur in der Schicht.

### Prüfung zuerst (`test/k3-aktionen-welt.cjs`, Playwright, auf der gebauten Datei)
AW0 lädt ohne Fehler, Schicht da · AW1 T vollständig (jeder Kurzname, den eine gebaute Handlung braucht, ist in T; gezählt aus HANDLUNGEN) · AW2 Gleichlauf: an jedem Sprungpunkt dieselben Ort-Angebote wie Node (gesamt.js + gesamt_c.js auf D derselben Datei, gleiche Uhr und Stelle) · AW3 Hinweis zeigt das oberste Angebot der Schicht, ohne Angebot kein Hinweis · AW4 E führt es aus (Zähler der Schicht, Bargeld), Kamera dreht dabei nicht; ohne Angebot wird E nicht abgefangen · AW5 Menü L zeigt die Angebote der Schicht (keine Knopf-Einträge), Enter führt aus · AW6 im Kampfgelände bleibt E beim Kampf · AW7 Varianten: jede gebaute Handlung mit Argument hat Varianten, und der Kern versteht die erste (Antwort mit ok oder grund, kein Absturz).
Gegenproben (`--gegenprobe`): `hinweis` (kein Hinweis), `e` (E tut nichts), `menue` (Menü bleibt bei den Knöpfen), `teil` (Sw fehlt in T), `ort` (Schicht misst 30 m daneben), `kampf` (E auch im Gelände), `variante` (falsches Argument) – jede muss rot werden.

## Quellen (M1c)
- `mechaniken-plan.md` (Stand 09.12.): U „Aktionsanzeige der Aktionsschicht; ersetzt das Entwickler-Fenster als Bedienung (das bleibt auf U für Tests)“.
- `gamedesign-1125.md` (Stand 25.11.): „eine Meldung je Handlung und Topf … 3 s“.
- `ausbau-1127.md` (Stand 27.11.): `welt_motor.html` gesperrt.
- `strang-lauf.md` (Stand 09.12., 01:30): Bau mit Schalter, Sicherung, Ladetest, Sprungpunkte, `// MH-M`-Abschnitte in gemeinsamen Dateien.
- Bauzettel M1 Abschnitt 1: „Menü L der Spielschicht ruft dann die Aktionsschicht statt der Entwickler-Knöpfe.“
- `geplant-nicht-im-plan.md` (Stand 09.12.): „15 Anzeigen und Bedienung“ noch nicht durchgegangen → Taste ist Vorgabe, kippbar.

## Annahmen (M1c, vor dem Bau an Quelltext und Daten geprüft)
1. Die Teile der Seite sind dieselben Kerne wie in Node (Probe-Dateien rufen dieselben Klassen mit denselben Daten): `gesamt_probe.js` Z. 10–12 baut T genauso; `ausbau_a_probe.js` A11 ebenso. Geprüft wird es in AW2.
2. `W.spieler` folgt der Figur (x = sp.x, y = sp.z): `spiel.js` misst `abst` damit gegen Laden-Koordinaten aus D. Geprüft in AW2 (Abstand nach Sprung < 0,5 m).
3. E dreht im Motor die Kamera (`welt_motor.html` Z. 339, `taste.KeyE`); die Kampfprobe fängt E nur im Gelände ab (`kampfprobe_schicht.js` Z. 47–51). Ziffern 1–4 schalten Sicht bzw. Gänge (Z. 286–287).
4. Fahrzeug der Figur: wie `autoklau_probe.js` Z. 18 (`imAuto` → Wagen des Autoklau-Kerns).
