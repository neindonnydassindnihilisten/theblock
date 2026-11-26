# Bauzettel Gesamtwelt – alle Systeme zusammen, Langläufe, Messgrößen (Gamedesign-Lauf 13, 26.11.2026, 21:2x; Fassung 2 nach Messung und zweitem Prüfer, 22:3x) – Paket 10a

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
| Laden meldet den Überfall | 3–5 Spielminuten nach dem Überfall, wenn der Spieler weggeht (Regel Polizei I: 3 Spielminuten; 2 Spielminuten Spielraum **A**) | Polizei I (Bauzettel 4) |
| Fahndung mit Festnahme | endet mit der Festnahme, nur nach einer Sichtung | Polizei II |
| Fahndung Stufe 1 ohne Festnahme | endet 20–60 Spielminuten nach dem letzten Neuen (Meldung oder Sichtung) | Polizei I: Ende 20 Spielminuten ohne Neues ab Ankunft; Eintreffen gemessen 90 % 37,9 Spielminuten → 20 + 38 ≈ 58 |
| Warten am Halt (zu Fuß hingegangen, Warten ab 4 m am Schild) | Bus ≤ 150 echte s, Bahn ≤ 90 echte s (Takt + 30 s Reserve) | ÖPNV I / Straßenbahn: Takt 2 bzw. 1 echte Minute; Reserve **A**; nach einem Sprung an den Halt nur gemessen |
| Gerufenes Taxi | steht ≤ 90 echte s nach dem Anruf (Zellen mit Platz) | Taxi: gemessen 52,7–80,8 s; Grenze **A** |
| Festnahme | nur zu Fuß oder im stehenden Fahrzeug – als Fahrgast nur, wenn Bus, Bahn oder Taxi stehen | Entscheidung Polizei II (Lauf 8), re3-studie.md 8 (GTA: Festnahme im stehenden eigenen Wagen); Übertragung auf Fahrgäste **A** |
| Pleiten je Spielmonat mit aktivem Spieler | ≤ 3 % der Läden (obere Grenze **A**) | Betriebe: Thüringen 1995 (≈ 3 % Gewerbe**abmeldungen** je Monat). Zweiter Prüfer: Abmeldungen sind keine Pleiten, Insolvenzen liegen um 1–2 % im **Jahr** – Abstimmen in Paket 10b |
| Geldmenge der Stadt | von Monat zu Monat höchstens ±10 % (ab Monat 2) | Wirtschaft I, W5 |
| Zahlen der Prüfung ohne Quelle | Wagen steht am Halt: Nase, Mitte oder Heck bis 3,5 m, |v| < 0,3 m/s; Warten endet ohne Wert über 6 m vom Schild; gerufenes Taxi bis 45 m von der Zelle; Geist nach 3 Runden; Meldung frühestens nach 2 Spielminuten (Anruf, `polizei.js` anruf_s) | **A** (Messvorschrift) |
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

## Gemessen (Prüfung `test/k3-gesamt.cjs`, 26.11.2026, Fassung 2; Zahlen in `art/karte3/gesamt-messung.json`)
- **11 Szenen, rund 63 000 Runden (35 echte Minuten), alle 16 Systeme plus Messen:** Geld-Bilanz jede echte Sekunde 0, kein Topf negativ; 0 Zusammenstöße; 0 verworfene Ereignisse (höchstens 7 in einer Spielminute, Grenze 200); kein Bus, keine Bahn, kein Taxi, kein Lieferwagen im Bild erschienen oder verschwunden (eigene Sicht auf Nase, Mitte, Heck), keine Geister, alle Zähler der Kerne 0.
- **Überfall am Kiosk (Sprungpunkt der Probe):** Beute 1 924 DM (Tag 0, 14 Uhr) und 3 095 DM (Tag 2, 19 Uhr); der Laden meldet nach 3,0 Spielminuten, Zeugen nach 23,6, eine Streife nach 27,4. Wer 160 m weggeht und stehen bleibt, wird gesehen (27,8) und festgenommen (31,3 Spielminuten ≈ 1 echte Minute). Wer 500 m mit 5 m/s flieht, ist nach 46,7 Spielminuten frei (23,1 nach der letzten Meldung).
- **Warten (zu Fuß zum Halt gegangen):** Bus am Markt 18 und 62 echte s; Bahn am Nordtor 35 s (Tag 0, 9 Uhr) und **106 s** (Tag 2, gegen 20:30) – rot, Befund G-3; nach einem Sprung an den Halt beide Male 108 s, davon 20 s mit einer Bahn, die laut Fahrplan unsichtbar am Halt stand. Gerufenes Taxi 44 und 55 s.
- **Fahrten zusammen:** im Taxi Bus und Bahn gesperrt, in der Bahn Bus und Taxi gesperrt; vorspulen ohne Fahndung (Bahn Nordtor → Endstelle +82 Spielminuten, Taxi 5,00 DM = Kasse), mit Fahndung abgelehnt; Streife fährt neben dem Bus her: keine Festnahme, solange er fährt, Festnahme am nächsten Halt.
- **Monate fern (Geld, Wirtschaft, Betriebe; 4 Spielmonate):** Geld der Stadt je Monat 48,2 → 46,5 → 46,3 → 47,9 Mio. DM mit Spieler (120 Überfälle, Schutzgeld an 4 Läden, eigene Kneipe mit Waschen), ohne Spieler 47,9 → 46,5 → 46,3 → 47,8; Pleiten je Monat **mit und ohne Spieler gleich** (0, 0, 6, 9 von 305 Läden) – der Spieler wirkt auf die Läden nicht messbar (Befund G-4).
- **Rechenzeit:** 0,2–0,5 ms je Runde allein, rund 1 ms bei voller Last des Rechners (Grenze 4 ms); am meisten braucht der Verkehr (rund 0,26 ms), dann Leute II.
- Ladetest `test/k3-gesamt-welt.cjs`: Probelauf Seite = Node (Prüfsumme 2622344141); Messen hängt an allen 17 Teilen der Seite; Zettel „Messwerte (Probe)“; Bus mit Fahndung: 1 128 Runden Streife neben dem fahrenden Bus, keine Festnahme während der Fahrt, Festnahme am Halt. Hauptspieldatei byte-gleich (md5 da3b6c53…).

## Befunde der Gesamtprüfung
- **G-1 (behoben, F75):** Bus und Bahn prüften „außer Sicht“ nur an der Nase – das Heck erschien im Blick (gemessen 130–241 m). `oepnv.js`: `sieht_q`/`sieht_a` (Nase, Mitte, Heck); O4/S4 prüfen jetzt den ganzen Wagen (O4 war damit rot: 3 Busse). Stand `6e985d7`.
- **G-2 (behoben, F75):** Polizei II nahm den Spieler im fahrenden Bus fest (Fahrgast = Fußgänger). `polizei2.js`: Übergabe `fahrgast` (Tempo des Wagens, in dem er mitfährt); ohne Übergabe unverändert (Prüfung Polizei II 10/10). Verknüpfung in `gesamt.js` und `polizei2_probe.js`. Stand `f5fd9d5`.
- **G-3 (offen, Paket 10b):** Die Bahn kommt nicht in den Verkehr, solange ein Auto auf dem Gleis in ihrem Feld steht (`platzFrei`); sie fährt dann fern weiter – auch an einem wartenden Spieler vorbei, der sie nicht sieht. Gemessen am Nordtor gegen 20:30: 106 s Warten, 20 s davon stand eine Bahn laut Fahrplan unsichtbar am Halt. Vorschlag 10b: einsetzen an der nächsten freien Stelle dahinter (mit Verspätung) statt gar nicht.
- **G-4 (offen, Frage):** Der Spieler wirkt auf die Läden nicht messbar (Pleiten mit und ohne 120 Überfälle gleich). Entscheidung „Überfälle schaden“ (25.11.) – soll ein Überfall den Laden stärker treffen (Frage Betriebe (1))?
- **G-5 (Befund Verkehr, `verkehr.js` hier nicht änderbar):** Die Blase prüft „außer Sicht“ auch nur an der Nase – zwei Autos erschienen mit der Mitte im Blick (118 m, 218 m) in 63 000 Runden. Für den Verkehr-/Fahren-Chat.

## Zweiter Prüfer (26.11.2026, 22:1x–22:2x; Vorlage `pruefer-vorlage.md`)
Ergebnis: 6 Befunde „gibt es so nicht / ohne Quelle“, 12 Prüflücken, 5 Abweichungen, **9 von 9 eigenen Fehlervarianten grün**. Dazu selbst bemerkt: 3 eigene Gegenproben grün, weil sie nur in G7 (rot durch G-3) anschlugen.
**Behoben in Kern und Prüfung:**
- Sollwerte vereinheitlicht und hergeleitet (Bahn 90 s = Takt + 30 s; Laden 3–5; Fahndung 20–60 nach dem letzten Neuen = 20 + 38); Zahlen der Messvorschrift als **A** in Abschnitt 4; „Festnahme als Fahrgast“ als **A**; Pleiten-Grenze als **A** mit Hinweis.
- Vergleiche Messen ↔ Test nach G5 verlegt (rote Befunde in G7 verdecken sie nicht mehr), enger (Warten 0,2 s), dazu Geld je Spielstunde und Ereignisse je Spielminute.
- Messen misst das gerufene Taxi ab dem Anruf (vorher ab dem Erscheinen des Wagens – 1 s Abweichung).
- G8: Festnahme im **stehenden** Bus verlangt; vorspulen mit Fahndung (Bus und Taxi) muss abgelehnt werden; nach dem Vorspulen ist kein Auto von vorher mehr im Verkehr (Sprung).
- Neue Gegenproben P01, P05, P06a, P06b, P08, P09 (aus den Varianten M1, M5, M6, M8, M9).
**Vorgelegt (Paket 10b oder Frage):** M2 (Spieler im eigenen Auto: Merkmale, Lackierer, Polizei II – keine Szene im Auto), M3 (Leute II `schweigt` – keine Bestechungs-Szene), M4 (Polizei II `offen` – kein pleiter Laden), M7 (Taxistand rückt im Blick nach – keine Stand-Szene); G3 sieht nur Wagen, nicht Leute, Benannte, Einheiten und Lagesprünge; Plätze und Marken nur über die Zähler der Kerne; Messen ordnet jede Meldung dem letzten Ladenüberfall zu (statt `daten.tat`); „Messen liest nur“ nur in einer ruhigen Szene verglichen; Kontingente (60 Autos, 150 Leute) nicht gezählt; Draufsicht in großer Höhe (alles „sichtbar“ → kein Wagen kommt) nicht geprüft; Laden-Regel „nicht, solange der Spieler bis 8 m davor steht“ nicht in der Gesamtwelt; `farben: 10` fest statt aus dem Motor.

## Gegenproben (Lauf 13)
29 Mutationen (`test/k3-gesamt-mutationen.cjs`): 14 im Zusammenbau und in Messen, 10 in anderen Kernen (Fehler, die erst zusammen auffallen müssen), 6 aus den Varianten des zweiten Prüfers – **28 von 29 rot** (`art/karte3/gesamt-test.txt`). Grün blieb X09 „Taxi: Anruf ohne Anfahrt“: der Kern versucht die Anfahrt in jeder Runde erneut, das Taxi kommt eine Runde später – ohne Wirkung, gestrichen (F72a).
