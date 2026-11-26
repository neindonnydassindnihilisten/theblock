# Bauzettel Gesamtwelt – alle Systeme zusammen, Langläufe, Messgrößen (Gamedesign-Lauf 13, 26.11.2026, 21:2x; Fassung 1) – Paket 10a

Auftrag 2026-11-26-2121-gamedesign (bezug 2026-11-25-1056). Zweig `claude/gamedesign`. Okay: Wortlaut vom 25.11., 10:56 („… das Game und einige Mechaniken entwerfen, testen und fine-tunen“). Plan `gamedesign-1125.md` Abschnitt 4, Paket 10: „Langläufe aller Systeme zusammen, Messgrößen abstimmen, Probe-Spieldatei, zweiter Prüfer, Schlussbericht“; Abschnitt 1: „Feinabstimmung nur über Messgrößen in Langläufen (z. B. Geldmenge, Pleiten je Spielmonat, Zeit bis zur Meldung, Fahndungsdauer, Wartezeit an der Haltestelle)“. Schlank nach dem Nachtrag 13:46.

**Paket 10 geteilt (Wahl nach Vorschlag, kippbar):** 10a Gesamtwelt und Messen (dieser Lauf) – 10b Feinabstimmung an den gemessenen Größen (nächste Läufe) – 10c Schlussbericht (letzter Lauf; Stopp für Bauten 27.11., 11:00). Grund: „lieber ein Paket fertig und geprüft als viel und halb“.

## 1. Was gebaut wird
`src/k3/gesamt.js` (Hülle wie `fundament.js`, Node und Browser):
1. **`baue(M, D, o)`** – alle Kerne in **einer** Welt, in der Reihenfolge und mit den Verknüpfungen der Probe-Spieldatei (`welt3.py` → `*_probe.js`): Blase, Verkehr, Läufer (Motor) → Geld, Wirtschaft, Lieferwagen, Betriebe, Leute I, Leute II, Polizei I, Polizei II, Bus, Mitfahren (Bus), Taxi, Straßenbahn, Mitfahren (Bahn). Die Kerne kommen als Übergabe `M` (F68), die Daten als `D` – **dasselbe Objekt `D`, das in der Probe-Spieldatei steht** (der Test liest es aus `dist/der-block-karte3-probe-gamedesign.html`, F58). Verknüpfungen der Probe, hier an einer Stelle: Topf `npc:raeuber`; Polizei I fragt Leute II `schweigt`; Polizei II fragt Betriebe `offen`; Bus, Taxi und Bahn sperren sich gegenseitig (`im_auto`, `im_bus`); Fahndungsstufe für Mitfahren und Taxi aus Polizei I; `sprung` räumt Verkehr und Läufer wie der Motor (`k3sprung`).
2. **`Messen`** – hängt sich als letztes System an (Stufe `folgen`), **liest nur** (kein `zustand()`, ändert nichts) und sammelt die Messgrößen: Geld je Topf-Art je Spielstunde; Ereignisse je Art, verworfene, höchste Zahl je Spielminute; Zeit Tat → Meldung (Spielminuten); Fahndungen (Beginn, Ende, Dauer, Stufe); Warten am Halt (echte s, Bus und Bahn) und auf das gerufene Taxi; Zusammenstöße je Wagenart; Pleiten und Neueröffnungen je Spielmonat; Rechenzeit je Runde; Wagen der Kerne, die nicht mehr im Verkehr sind („Geister“).
3. **`probelauf`** – fester Ablauf, gleich in Node und Browser (Ladetest vergleicht die Prüfsumme).
4. **Probe-Spieldatei:** `tools/karte3/gesamt_probe.js` hängt `Messen` an die Kerne der Seite (aus `window.__geld()` … `window.__strassenbahn()`), Entwickler-Menü „Messwerte (Probe)“ mit Zettel; Sprungpunkte „Test: Gesamt – …“ in „Neu zum Testen“.

## 2. Was nicht gebaut wird
Keine neue Spielregel, keine Änderung an den übrigen Kernen (außer einem Befund, den die Gesamtprüfung findet – dann mit eigener Prüfung des Kerns und Vermerk hier); kein Abstimmen in diesem Lauf (10b); Jobs, Aufstieg, Kampf; Hauptspieldatei.

## 3. Verbindungsplan
| Verbunden mit | über | was nie passieren darf | gemessen in |
|---|---|---|---|
| alle Kerne | `baue` (Übergaben, Reihenfolge der Probe) | andere Reihenfolge oder Verknüpfung als in der Probe; ein Kern fehlt | G1 |
| Geld | alle Buchungen aller Kerne zusammen | Pfennig aus dem Nichts; negativer Topf | G2 |
| Verkehr, Blase, Läufer, Bus, Bahn, Taxi, Lieferwagen, Benannte | Erscheinen, Entfernen, Sprung | im Bild erscheinen oder verschwinden; Wagen eines Kerns nicht mehr im Verkehr; Benannter doppelt; Platz doppelt | G3 |
| Verkehr | Zusammenstöße | Zusammenstoß | G4 |
| Ereignis-Kanal | Grenze 200 je Spielminute | Ereignis verworfen (F69) | G5 |
| Betriebe → Leute → Polizei | `ueberfall_laden`, Zeugen, `polizei_meldung`, `fahndung_*` | Meldung vor dem Anruf; Fahndung ohne Meldung; Fahndung hängt | G6 |
| Bus, Bahn, Taxi mit allem anderen | Fahrplan, Verkehr | Warten länger als Takt + Reserve; Taxi kommt nie | G7 |
| Mitfahren, Taxi, Polizei II | `im_auto`, `fahndung`, `tempo` | zwei Fahrten zugleich; vorspulen mit Fahndung; **Festnahme im fahrenden Bus** | G8 |
| Wirtschaft, Betriebe, Geld (fern, Monate) | Monatstakt mit aktivem Spieler | Pleiten über der Grenze; Geldmenge läuft weg | G9 |
| Messen | liest nur | Messen ändert den Lauf; Lauf nicht wiederholbar; Runde zu teuer | G10 |

## 4. Regeln mit Zahlen (Sollwerte der Prüfung; **A** = Annahme ohne Quelle)
| Messgröße | Soll | Herkunft |
|---|---|---|
| Geld | Bilanz 0 (Summe aller Töpfe = geschöpft − vernichtet), kein Topf negativ | Paket 1 (eine Wahrheit) |
| im Bild erschienen / verschwunden, Platz doppelt, Benannter doppelt, Geister | 0 | verbindungen.md 3 („Leute oder Autos entstehen, verschwinden oder springen im Bild“) |
| Zusammenstöße | 0 | verbindungen.md 3; bekannt: Befund Verkehr (Lauf 12, S7) |
| Ereignisse verworfen | 0 | fundament.js (Grenze 200 je Spielminute), F69 |
| Laden meldet den Überfall | 3–5 Spielminuten nach dem Ende des Überfalls (3 Minuten Regel Polizei I + Weg des Spielers) | Polizei I (Bauzettel 4) |
| Fahndung Stufe 1 ohne neue Sichtung | endet 20–80 Spielminuten nach der Meldung | Polizei I: Ende 20 Spielminuten ohne Neues ab Ankunft; Eintreffen gemessen Median 22,8, 90 % 37,9 Spielminuten |
| Warten am Halt | Bus ≤ 150 echte s, Bahn ≤ 75 echte s (Takt + 30 s Reserve) | ÖPNV I / Straßenbahn: Takt 2 bzw. 1 echte Minute; Reserve **A** |
| Gerufenes Taxi | steht ≤ 90 echte s nach dem Anruf (Zellen mit Platz) | Taxi: gemessen 52,7–80,8 s; Grenze **A** |
| Festnahme | nur zu Fuß oder im stehenden Fahrzeug – auch als Fahrgast | Entscheidung Polizei II (Lauf 8), re3-studie.md 8 (GTA: Festnahme im stehenden Wagen) |
| Pleiten je Spielmonat mit aktivem Spieler | ≤ 3 % der Läden | Betriebe: Thüringen 1995 (≈ 3 % Gewerbeabmeldungen je Monat als obere Grenze) |
| Geldmenge der Stadt | von Monat zu Monat höchstens ±10 % (ab Monat 2) | Wirtschaft I, W5 |
| Rechenzeit | Mittel ≤ 4 ms je Runde (Node, alle Systeme, Spieler am Markt) | verbindungen.md 2.10 („eine Runde höchstens 4 Tausendstelsekunden auf dem Rechner“) |

## 5. Prüfung zuerst (`test/k3-gesamt.cjs`, vor dem Kern; Ausgangswert `art/karte3/gesamt-ausgangswert.txt`)
G1 Zusammenbau wie die Probe · G2 Geld über alles · G3 nie im Bild, nie doppelt, keine Geister · G4 Zusammenstöße · G5 Ereignisse · G6 Tat → Meldung → Fahndung → Ende · G7 Warten (Bus, Bahn, Taxi) · G8 Fahrten zusammen (sperren sich, Fahndung, Festnahme als Fahrgast) · G9 Monate fern (Pleiten, Geldmenge) · G10 Gleichlauf (wiederholbar, Messen liest nur, übrige Kerne unberührt, Rechenzeit).
Szenen nah (echte Zeit, alle Systeme): Markt (Bus L1, Überfall am Kiosk, Zeugen, Polizei), Bahnhof (Bus L2/L3, Bahn, Taxistand), Nordtor (Bahn), Telefonzelle (Taxi rufen) – je Tag 0 (F67) und an einem späteren Tag, mittags und abends. Gegenproben als Mutationen (F65) von `gesamt.js` **und** von Kopien anderer Kerne (ein Fehler in einem Kern muss in der Gesamtprüfung auffallen), im selben Modus (F73).

## Quellen
- `docs/plan/gamedesign-1125.md` (Stand 26.11., Lauf 12): Abschnitt 1 („Feinabstimmung: nur über Messgrößen in Langläufen …“), Abschnitt 4 (Paket 10).
- `docs/plan/verbindungen.md` (Fassung 3): Abschnitt 2 (Grundsätze 1, 2, 10, 12, 13), Abschnitt 3 (sechs gemeinsame Dinge, „darf nie passieren“, „wie gemessen“).
- `docs/plan/erfahrungen.md` Abschnitt 20 („Messen statt glauben“, „Fortschritt an der Sache messen“).
- `docs/plan/re3-studie.md` Abschnitt 2–3 (wenig gleichzeitig, feste Reihenfolge eines Spielschritts), Abschnitt 8 (Festnahme).
- Bauzettel der Pakete 1–9c (Sollwerte, die hier zusammen gemessen werden): `bauzettel-geld-gd.md`, `-wirtschaft-gd.md`, `-lieferwagen-gd.md`, `-betriebe-gd.md`, `-npc-gd.md`, `-npc2-gd.md`, `-polizei-gd.md`, `-polizei2-gd.md`, `-oepnv-gd.md`, `-mitfahren-gd.md`, `-taxi-gd.md`, `-strassenbahn-gd.md` (Stand 26.11.).
- Fehlerliste F56–F74 (`arbeitsregeln.md`, Stand 26.11., Lauf 12).

## Annahmen
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| Das Objekt `D` in der Probe-Spieldatei ist genau das, was die Kerne der Seite bekommen | `welt3.py` gelesen (Zeilen 384–388, 471–723: `D['k3…'] = …`); der Test liest `const D=` aus der Datei | vor dem Bau geprüft (Schlüssel k3v, k3f, k3g, k3w, k3wt, k3n, k3n2, k3p, k3p2, k3oe, k3sb) |
| Die Reihenfolge der Systeme in der Seite ist die Reihenfolge der Probe-Dateien in `welt3.py` | `welt3.py` Zeilen 474–723 gelesen (geld, wirtschaft, lieferwagen, betriebe, npc, npc2, polizei, polizei2, oepnv, mitfahren, taxi, strassenbahn) | G1 vergleicht beide |
| Ein Kern, der in Node allein geprüft ist, verhält sich in der Gesamtwelt gleich | **nicht** angenommen – genau das misst diese Prüfung | G3–G8 |
| Als Fahrgast hat die Figur in der Probe kein „Auto“ (`imAuto` falsch) | `polizei2_probe.js` gelesen: `auto`/`tempo` nur aus `imAuto` | G8 misst, ob eine Festnahme im fahrenden Bus möglich ist |
| Node-Rechenzeit ist ein Maß für den Rechner des Projektinhabers | nicht prüfbar hier (keine Grafikkarte, anderer Rechner) | nur als Vergleich zwischen Läufen; flüssiges Laufen prüft der Projektinhaber |
