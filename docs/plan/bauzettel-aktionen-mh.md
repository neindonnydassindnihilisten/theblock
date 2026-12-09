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
