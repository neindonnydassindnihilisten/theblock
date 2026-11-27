# Kurzstand Spur A „Geld und Aufstieg“ (Fassung 1, 27.11.2026, 16:42, Lauf 1)

Zweig `claude/ausbau-geld` (nie main, claude/karte3, claude/gamedesign, andere Spuren). Anweisung: `docs/plan/ausbau-lauf-a.md`, Plan: `docs/plan/ausbau-1127.md`. Sperre: `docs/plan/auto-lauf-a.json`. Wahlen: `docs/plan/wahlen-a.md`. Lehren: `docs/plan/lehren-a.md`. Stopp: 28.11.2026, 21:30.

## 1. Stand
- Lauf 1 (27.11.2026, 16:42): Leseliste gelesen (ausbau-1127, CLAUDE.md, Übergabe Gamedesign 1–9 und Anhang D/E, Fehlerliste F1–F80, gamedesign-1125 Abschnitte 1–3, verbindungen.md, fundament.js, Köpfe und Schnittstellen von geld, wirtschaft, betriebe, npc2, polizei2, gesamt). **Nicht gelesen:** `docs/plan/uebergabe.md` (Karte; steht nicht in der Leseliste des Laufs).
- Paket A1 in Arbeit (siehe Abschnitt 6).

## 2. Was es gibt (Stand Gamedesign-Läufe, Fassung 17)
13 Kerne in `src/k3/`, jeder mit `test/k3-<system>.cjs`, Mutationen `test/k3-<system>-mutationen.cjs`, Probe `tools/karte3/<system>_probe.js`, Ladetest `test/k3-<system>-welt.cjs`. Zusammenbau für Node und Seite: `src/k3/gesamt.js` (`baue(M, D, o)`, Reihenfolge REIHE wie `welt3.py`).

## 3. Schnittstellen, die Spur A benutzt
- **Fundament** (`K3`): `Welt({saat, uhr:{start,tempo}})`, `melde_an(name, stufe, system)` (Stufen uhr, ereignisse, stufen, stadt, leute, verkehr, bewegung, folgen; setzt `system.zufall`), `schritt()`, `laufe(spielsek)`, `laufe_echt(s)`, `pruefsumme()` (System liefert `zustand()` als Zahlenliste, optional `pruefe()` → Zähler „soll 0“). 30 Runden je echte s, 1 echte s = 30 Spielsekunden. `ereignisse.melde(art, {x,y,reichweite,dauer,von,daten})` (wirkt nächste Runde, Grenze 200 je Spielminute – dann still verworfen), `ereignisse.hoere(fn, arten)`. `plaetze` (belege, angekommen, gib_frei, naechste). `K3.wuerfel(...teile)` fester Zufall.
- **Geld** (`G3.Geld`, Pfennig als ganze Zahl): Töpfe `topf(id, art, besitzer)`, `stand(id)` gibt den Topf selbst (`.s` sauber, `.w` schwarz – Vorher-Werte als Zahl kopieren, F69). Spieler: `sp:bar`, Konto, Verstecke. `buche(von, nach, b, grund, {wie})`, `buche_schwarz(von, nach, b, grund)` (Raub: wird schwarz), `bezahle(nach, b, o)`, `schoepfe(nach, b, sorte, quelle)` nur Quellen start/entwickler/auswaerts, `vernichte(von, b, senke)`, `wasche`, `abheben`, `einzahlen`, `verliere_bar`. `pruefe()` Bilanz. **Regel der Spur: Geld nur über diese Buchungen.**
- **Wirtschaft I** (`W3.Wirtschaft`): `laeden` (Map; Felder id, art, name, x, y, ap, auf, kasse, fix_pf, miete_pf, kette, gewerbe, benannte, z.umsatz_pf), `offen(L, tag, mi)`, `preis(L, i)`, `kaufe(B, L, tag, mi)`, `minute_rechnen(mm)` (einmal je Spielminute, auch beim Vorspulen), `kennzahlen()`. Lohnkosten 3 000 DM je Platz (1 650 DM netto).
- **Betriebe** (`B3.Betriebe({wirtschaft, geld, tabellen, daten, regeln})`): `S` (Zustand je Laden: stand offen/leer, not_tage, pleiten, schutz, eigen), `einzel(L)`, `kaufbar(id)`, `preis(id)`, `kaufen`, `einlegen`, `abholen`, `ueberfall`, `schutzgeld_fordern/abholen`, Ereignisse `laden_pleite`, `laden_neu`, `ueberfall`. REGELN über `o.regeln` überschreibbar.
- **Leute I** (`N3.Npc(F, o)`): Ereignisarten in `N3.ARTEN`, Reaktionen (ignorieren, schauen, gaffen, fliehen, melden, einmischen), `starte(m, reaktion, rang, [x,y], …)`, `zeugen`, `frei(x0,y0,x1,y1)` (Wände), `profil(m)`, Haken `o.schweigt`, `o.protokoll`. Neue Ereignisarten für Jobs: über `welt.ereignisse.melde` und die Tabelle der Arten (kleine markierte Stelle).
- **Leute II** (`M2.Npc2`): `befoerdere`, `ansprechen/bedrohen/berauben/bestechen(m[, dm])`, `schweigt(x, t)`, `mag(id)`, Gerücht je Viertel, `id_von(nr)`.
- **Polizei I/II** (`P3.Polizei`, `P2.Polizei2`): `tat({nr, art, x, y, daten})`, `meldung(T, wer, gesehen, id)`, `fahndung` (stufe, beschreibung), Polizei II: `merkmale()`, `uniform()`, Festnahme, Kaution.
- **Läufer** (`FU.Fuss`): `leute` (m.nr fortlaufend, m.benannt), `lage(m)`.
- Daten der Seite: Objekt `D` (k3v Verkehr, k3f Fuß, k3g Geld-Orte, k3w Wirtschaft, k3wt Tabellen, k3n, k3n2, k3p, k3p2, k3oe, k3sb); Zahlen: `daten/preise.json`, `daten/erfahrung-altes-spiel.json`, `docs/plan/erfahrungen.md`.

## 4. Befehle
- Probe-Spieldatei der Spur: `GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json /tmp/a-arb --aus dist/der-block-karte3-probe-a.html` (rund 30 s). Ohne `GAMEDESIGN=1` und mit `--aus dist/der-block-karte3.html` muss die Hauptspieldatei byte-gleich bleiben (nur in einen Arbeitsordner bauen und vergleichen).
- Prüfen: `node test/k3-<system>.cjs --ohne-gegenproben`; mit Gegenproben ohne Schalter (Minuten bis halbe Stunde, höchstens zwei zugleich, im Hintergrund). Ladetests aus einem Arbeitsordner: `cd <arb> && node /home/claude/theblock/test/k3-<system>-welt.cjs`.
- Vor dem Nachmessen: Vergleichs-Commits da? (`git cat-file -t 3e4d052 7382d66 b0d6ad6`), sonst `git fetch --deepen=60 origin claude/ausbau-geld` (F78).
- Start: `python3 tools/start.py <system> <auftrag-id>`; Abnahme: `python3 tools/abnahme.py`. Hochladen: `git -c push.negotiate=true push origin HEAD:claude/ausbau-geld`.

## 5. Regeln (aus Anhang E der Übergabe Gamedesign, bewährt)
1. Gegenproben als Mutationen des Kerns in eigener Datei, je Regel und je Zahl aus REGELN mindestens eine; höchstens 2 Läufe gleichzeitig.
2. Zweiter Prüfer früh; er baut eigene Fehlervarianten – jede, die grün bleibt, bekommt eine Prüfung.
3. Sollwerte in einer eigenen Tabelle des Tests (nie Felder des Kerns); wird eine Prüfung rot: Fälle ausgeben, Ursache im Kern suchen, nie die Grenze verschieben (F56, F66).
4. Neue Kommentare nur auf eigene Zeile; nach jeder Ersetzung die Zeile ansehen, `node --check` (F59).
5. Kern holt Abhängigkeiten über Übergaben, nicht über Pfade; eine Gegenprobe zählt nur, wenn der verfälschte Kern lädt; der Test zeigt je Mutation, welche Prüfung rot wurde (F68).
6. Vorher-Werte als Zahl kopieren; viele Ereignisse → eigene Welt (Grenze 200 je Spielminute); jeder Fall prüft zuerst, dass er etwas enthält („Fall leer“ = rot) (F69, F80).
7. Jede Welt der Prüfung eine eigene Kopie der Daten; Regeln mit Abstand oder Sicht auch an einer echten Stelle der Probe (Sprungpunkt, Ladetest) (F71).
8. Zeitregeln mit Ober- und Untergrenze, Grenzen beidseitig knapp, Spielstart (Tag 0) und größter Fall der Daten, Langläufe über zwei volle Kreisläufe (F67, F70).
9. Jede Gegenprobe vor dem Lauf auf Wirkung prüfen; Gegenproben im selben Modus wie der Vergleichslauf; unveränderter Kern muss im Mutationsmodus „ROT:“ leer ausgeben; Kern erst nach dem Ausgangswert schreiben (F72, F73).
10. Ladetest gehört zu jedem Kern, der den Spieler bewegt (Bildschleife überschreibt Werte).
11. Jeder Zustand des Spielers (Fahrgast, drinnen, Gewahrsam, neu: bei der Arbeit) mit allen Kernen prüfen, die ihn lesen – in der Gesamtprüfung (F75).
12. Jeder Fall einer Berichtigung wird am alten Kern einzeln rot gemessen (F79).
13. Was ein Hilfetext behauptet, am Kern nachlesen (F80). Sprungpunkte nach dem Bau in der Spieldatei suchen (F64).
14. Uhrzeiten nur aus `date` im selben Befehl (F25). Auftrag zuerst eintragen, dann `start.py` (F46, F48).

## 6. Pakete
| Paket | Stand |
|---|---|
| A1 Offene Punkte 5.1 (Pleiten Not 30 Tage und neu messen; Bestechung bei vollen Benannten: er schweigt; Gegenproben Polizei II neu laufen lassen; Sprungpunkt-Text „Wache“ nach F80) | in Arbeit (Lauf 1) |
| A2 Anstellung bei Läden und Betrieben | offen |
| A3 Kleinkram (Pfand, Straßenmusik, Tagelöhner) | offen |
| A4 Aufstieg (Ruf als Leiter) | offen |
| A5 Immobilien | offen |
| A6 Ware und Ticken | offen |
| A7 Jobs am Steuer | erst nach B1–B4 der Spur B (vor A7 prüfen: `git show origin/claude/ausbau-verkehr:docs/plan/auto-lauf-b.json`) |
| A8 Fundsachen und Flohmarkt · A9 Telefon-Aufträge · A10 Sucht und Nüchternheit · A11 Speichern und Laden | offen |

## 7. Offen / Fragen an den Projektinhaber
- (wird je Lauf nachgeführt)

## 8. Nächstes Paket
A1 fertig machen, dann A2.
