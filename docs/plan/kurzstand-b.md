# Kurzstand Spur B „Verkehr und Autos“ (Ausbau-Läufe 27.–28.11.2026)

Fassung 1, 27.11.2026, 16:52 (Lauf 1, nach dem Lesen, vor dem ersten Paket). Zweig `claude/ausbau-verkehr`. Anweisung: `docs/plan/ausbau-lauf-b.md`, Plan: `docs/plan/ausbau-1127.md`. Stopp: 28.11.2026, 21:30.

## 1. Stand
- Abgezweigt von `claude/gamedesign` (Stand Lauf 17 + Vorführung). 13 Gamedesign-Kerne in `src/k3/`, alle in der Probe `dist/der-block-karte3-probe-gamedesign.html`.
- **Spur B hat noch nichts gebaut.** Nächstes Paket: **B1a** (siehe Abschnitt 6).
- Gelesen in Lauf 1: `ausbau-1127.md`, `CLAUDE.md`, `uebergabe-gamedesign.md` 1–9 und Anhang E, Fehlerliste F1–F80 (Tabelle ganz, Nachträge je Eintrag der Anfang mit Regel), `gamedesign-1125.md` 1–3 (Fragerunde ganz; Wahlen Lauf 1–17 nur die Zeilen zu Verkehr, Blase, Sicht, Ereignissen), `verbindungen.md`, `fundament.js`, `verkehr.js` ganz, `verkehr.md` ganz, `re3-studie.md` Abschnitt 5, Köpfe von `npc.js` und `gesamt.js`, `test/k3-blase.cjs`, G3/G4 in `test/k3-gesamt.cjs`.

## 2. Ausgangswerte der Pflichtprüfungen (unverändertes `verkehr.js`, 27.11., 16:5x)
Nach jeder Änderung an `verkehr.js` laufen diese acht neu. Ausgaben des Ausgangslaufs: `art/karte3/ausbau-b/ausgang-*.txt`.

| Prüfung | Ausgangswert |
|---|---|
| `k3-verkehr` (600 Autos, 10 min, ganze Stadt) | **Rückgabewert 1 schon vor jeder Änderung**: 0 Zusammenstöße, 0 Rot, 0 harte Bremsung; „wartet über 2 min (entfernt + jetzt)“ rot (209 als hängend entfernt), „angekommen“ rot (519) – Belastungsprobe, nicht die Messlatte (`verkehr.md`: „überholt, nur noch als Belastungsprobe“) |
| `k3-blase`, `k3-fuss`, `k3-lieferwagen`, `k3-oepnv`, `k3-strassenbahn`, `k3-taxi`, `k3-gesamt` | siehe Tabelle in `docs/plan/bauzettel-blase-ab.md` (wird mit dem Ausgangslauf gefüllt); bekannt aus Lauf 17: `k3-gesamt` 11/12 (G4 rot = Befund Verkehr) |

## 3. Schnittstellen (was die Spur benutzt)
- **Fundament** `K3.Welt`: `melde_an(name, stufe, system)` (Stufen `uhr, ereignisse, stufen, stadt, leute, verkehr, bewegung, folgen`), `schritt()` = 1/30 s, `uhr` (30 Spielsekunden je echte s), `ereignisse.melde(art, {x, y, reichweite, dauer, daten})` (wirkt in der nächsten Runde, Grenze 200 je Spielminute), `ereignisse.hoere(fn, arten)`, `spieler {x, y, blick}`, je System eigener Zufall `system.zufall`.
- **Verkehr** `new Verkehr(netz, {sichtbar(p), neuesZiel, angekommen, melde})`: rechnet jede 3. Runde (0,1 s). Autos `a = {nr, seg, d (Nase auf der Linie), v, l, klasse, weg[], ziel, parkziel, warten, steht, frei, typ, wunsch}`; `neu(seg, d, o)`, `entferne(a, grund)`, `fahrt(a, zielR)`, `platzFrei(seg, d, v)` (für 4,5-m-Autos, 9-m-Feld), `lage(a)` (Nase), `koerper(a)`/`kasten(a)` (Rechteck des ganzen Wagens), `darf(a, seg)` (Freigabe G1–G13), `licht(bogen)`, Zähler `V.z` (`zusammenstoss`, `streift_geparkt`, `entfernt_haengt`, …), `V.stoesse`. Hindernisse: `V.hindernisse`, `V.fussHindernisse`.
- **Blase** `new Blase(V, {beleg, viertel, sichtbar(p, spieler), faktor})`: Stufe `stadt`, alle 0,5 s; erzeugt im Ring 110–230 m außer Sicht, entfernt außer Sicht ab 260 m oder stehend ab 120 m nach 5 s (nie an Rot); Klasse aus `belegung-sa.json` (`klasse()`).
- **Sicht im Spiel** (`k3sicht` im Motor, nicht änderbar): Schulter-/Ego-Sicht rundum 60 m, Kegel ±60° bis 240 m; Draufsicht Kreis `max(70, Kamerahöhe × 1,1)`.
- **Kerne auf dem Verkehr:** `oepnv.js` (Bus 12 m), `strassenbahn.js` (18 m), `taxi.js`, `lieferwagen.js` setzen eigene Autos mit `typ` in den Verkehr, schützen sie mit `steht = 0` vor dem Aufräumen der Blase und prüfen Platz selbst (ganzer Wagen). `gesamt.js` `baue(M, D, o)` baut alle Kerne wie die Probe; `sicht0` = Sicht des Motors.
- **Leute** (`npc.js`, für B4): Ereignisarten in `ARTEN` (`hoeren`, `sehen`, `schwere`, `klasse`); der Kern hört über `welt.ereignisse.hoere`; Ausweichen vor dem Auto des Spielers in `R.auto`.

## 4. Befehle
- Pflichtprüfungen: `node test/k3-verkehr.cjs` (64 s) · `node test/k3-blase.cjs` · `node test/k3-fuss.cjs` · `node test/k3-<lieferwagen|oepnv|strassenbahn|taxi|gesamt>.cjs --ohne-gegenproben`; mit Gegenproben ohne den Schalter (höchstens zwei zugleich, die Maschine hat 2 Kerne).
- Probe der Spur: `AUSBAU_B=1 GAMEDESIGN=1 VERKEHR3=art/karte3/spurnetz.json python3 tools/karte3/haeuser_probe.py art/karte3/stadt-haeuser/haeuser.json <arbeitsordner> --aus dist/der-block-karte3-probe-b.html` (der Schalter `AUSBAU_B` entsteht mit Paket B1a; ohne ihn bleibt die Gamedesign-Probe wie sie ist). Pakete: `python3 tools/start.py verkehr <auftrag>` installiert `requirements.txt` (hier fehlte `shapely`).
- Ladetests aus einem Arbeitsordner: `cd <arbeitsordner> && node /home/claude/theblock/test/k3-<name>-welt.cjs`.
- Start und Abnahme: `python3 tools/start.py verkehr <auftrag-id>` · `python3 tools/abnahme.py`. Hochladen nur `git -c push.negotiate=true push origin HEAD:claude/ausbau-verkehr`.
- Vor dem Nachmessen: Vergleichs-Commits der Tests im Klon? (`git cat-file -t <commit>`, sonst `git fetch --deepen=60 origin claude/ausbau-verkehr`, F78).

## 5. Regeln, die sich bewährt haben (Anhang E der Übergabe, verdichtet)
1. Gegenproben sind **Mutationen des Kerns** in eigener Datei, je Regel und je Zahl mindestens eine; höchstens 2 zugleich; vor dem Lauf prüfen, dass die Mutation lädt und in einem Fall eine Zahl ändert; der unveränderte Kern gibt im Mutationsmodus „ROT:“ leer aus (F65, F68, F72, F73).
2. Werte, gegen die der Test misst, stehen in einer **eigenen Tabelle des Tests**, nie aus Feldern des Kerns; wird eine Prüfung rot, Fälle ausgeben und die Ursache im Kern suchen, **nie die Grenze verschieben** (F56, F66).
3. Den Kern erst **nach dem Ausgangswert** schreiben; jeder Fall einer Berichtigung wird am alten Kern einzeln rot gemessen (F73, F79).
4. Jeder Fall prüft zuerst, dass er etwas enthält („Fall leer“ ist rot); jede Welt der Prüfung bekommt eine eigene Kopie der Daten (F69, F71, F80).
5. Zeitregeln mit Ober- und Untergrenze, Grenzen beidseitig knapp, Sichtregeln am **ganzen Wagen (Nase, Mitte, Heck) mit eigener Sicht des Tests**, „nie passieren darf“ mit dem Spieler nah, aber unsichtbar (F70, F75).
6. Jede Regel auch am Spielstart (Tag 0) und am größten Fall der Daten; Langläufe über zwei volle Kreisläufe; Einstieg mitten im Zustand (F67, F77).
7. Szenen im Verkehr: erst messen, wie lange die Anfahrt dauert, dann den Vorlauf setzen; Szenen „im Stau außer Sicht über 120 m“ und „Auto knapp hinter dem Heck“ für jeden langen Wagen (F76).
8. Eine fremde Platz- oder Sichtprüfung nur übernehmen, wo ihr Zweck und ihre Maße passen (F74, F76).
9. Ein Ladetest gehört zu jedem Kern, der in der Bildschleife läuft; nach jedem Umbau zuerst laden (F20); Regeln mit Abstand oder Sicht auch an einer echten Stelle der Probe (Sprungpunkt).
10. Ein Sprungpunkt für ein Verhalten außer Sicht sagt, wo man stehen muss; Sprungpunkt-Texte gegen den Kern lesen (F79, F80).
11. Zweiter Prüfer früh; er baut eigene Fehlervarianten; jede, die grün bleibt, bekommt eine Prüfung. Befunde sind Fehler.
12. Kommentare nur auf eigener Zeile (F59). Uhrzeiten nur aus `date` (F25). Auftrag vor der Arbeit eintragen (F46). Hintergrundläufe erst lesen, wenn sie ihr Ende gemeldet haben (F23).
13. Befunde anderer Kerne in eine eigene Prüfung legen, damit sie keine Gegenproben verdecken (F76).

## 6. Pakete der Spur und Teilung
B1 Befunde Verkehr · B2 Wagentypen · B3 Verkehrsdynamik · B4 Passanten reagieren auf Autos und Unfälle · B5 Polizeiwagen · B6 Autos klauen · B7 Schaden, Unfälle, Werkstatt · B8 Händler, Garage, Tuning · B9 Straßenrennen. B1–B4 zuerst: Spur A wartet darauf.

**B1 ist geteilt** (vier unabhängige Befunde, je eigene Prüfung zuerst; Wahl in `wahlen-b.md`):
- **B1a** Blase prüft den ganzen Wagen (Befund G-5/G4: Autos erscheinen mit Mitte oder Heck im Blick; auch Entfernen und „letzter Ausweg“).
- **B1b** Linksabbieger und Heck langer Wagen (Freigabe G6 sieht nur Wagen im feindlichen Bogen; Heck nach dem Bogen liegt gerade nach hinten über der Kreuzung).
- **B1c** Lange Wagen sperren sich an Ampeln.
- **B1d** Lkw-Heck schwenkt beim Abbiegen zum Bordstein und streift Geparkte.
- Nicht B1, sondern B3: Überholen haltender Busse. Nicht in dieser Spur: Draufsicht mit großer Kamerahöhe (Motor), Ausparken des Lieferwagens springt 2 m (Kern `lieferwagen.js`, als Frage).

## 7. Offen, Fragen an den Projektinhaber
- Noch keine.

## 8. Sprungpunkte der Spur (Probe `dist/der-block-karte3-probe-b.html`)
- Noch keine (entstehen mit B1a).
