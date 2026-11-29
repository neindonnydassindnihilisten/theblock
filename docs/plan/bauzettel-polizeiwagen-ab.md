# Bauzettel Polizeiwagen, Spur B – Paket B5 „Polizei als Autos im Verkehr“ (Fassung 1, 29.11.2026, 01:2x; Auftrag 2026-11-29-0112-ausbau-b)

Okay: Wortlaut vom 27.11., 16:07 (`ausbau-1127.md`), Umfang „Verkehr und Polizeiwagen“; Paketliste Spur B (Nachtrag 4): „B5 Polizeiwagen“; Anweisung `ausbau-lauf-b.md` Schritt 6: „B5 Polizei als Autos im Verkehr“. Herkunft der Frage: `uebergabe-gamedesign.md` Abschnitt 5.1 (c) „Polizei als Autos im Verkehr statt Marken auf der Fahrbahn (Blaulicht, Vorfahrt) – braucht `verkehr.js`“, Vorschlag „ja, als nächster Schritt im Verkehr-Chat“.

Kern: `src/k3/polizeiwagen.js` (neu, Stufe `folgen`, kein eigener Zufall nötig – alle Wahlen fest). **`polizei.js`, `polizei2.js`, `verkehr.js` bleiben unverändert**: der Kern hängt sich an der Instanz von Polizei I ein (wie Polizei I an den Läufern, Polizei II an Polizei I) – `fahre(u, dt)` und `lage(u)` werden umhüllt. Die Einheit bleibt die eine Wahrheit (Zustand, Ziel, Fahndung gehören Polizei I/II); der Kern gibt ihr nah am Spieler einen Wagen im Verkehr, so wie ÖPNV I dem Bus (Fahrplan fern, 12-m-Wagen nah). Geteilt: **B5a** Streifen, Sperren und SEK als Wagen; **B5b** Unfall-Meldung (B4) → eine freie Streife fährt mit Blaulicht hin.

## 1. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Polizei I → Kern | liest `P.einheiten` (art, zustand, r, d, zr, zd, modus, ab, weg), `P.punkt`, `P.RLEN`, `P.plane`, `P.R` (v_streife, v_einsatz_mal, v_einsatz_max); umhüllt `P.fahre`, `P.lage` an der Instanz | Einheit und Wagen an zwei Orten; Einheit ohne gültige Richtung (`u.r` undefined nach `fahre`); Polizei I verhält sich anders, solange kein Wagen da ist | P2 Lage, P6 Übergabe, P12 Gleichlauf fern |
| Kern → Verkehr | `V.neu(seg, d, {klasse 'polizei', typ 'polizei', laenge, wunsch, vmax, einsatz})`, Weg als Liste der Bögen, `a.vmax`, `a.einsatz`, `a.steht`/`a.warten` (Schutz vor der Blase wie Bus, Taxi, Lieferwagen), `V.entferne` | Wagen erscheint oder verschwindet im Blick; Wagen ohne Einheit fährt weiter; zwei Wagen für eine Einheit; Streife (ohne Blaulicht) fährt bei Rot; Wagen schneller als die Einheit dürfte | P1, P3, P4, P7, P8 |
| Verkehr → Kern | Lage des Wagens (`koerper`, `seg`, `d`), ob er noch im Verkehr ist (`V.autos`), wohin der Verkehr ihn geführt hat | Einheit bleibt am alten Ort, wenn die Blase oder Regel 18 den Wagen nimmt; Wagen fährt ohne Ziel irgendwohin, während die Einheit ein Ziel hat | P5 Weg, P6 Übergabe |
| Polizei II → Kern | Zugriff (`zustand 'zugriff'`, `fahre_zu` → `P.plane`, `u.kurz` rückwärts), Festnahme über `P.lage` (Abstand der Beamten) | Festnahme geht mit Wagen nicht mehr; Wagen fährt rückwärts durch den Verkehr | P10 |
| Kern → Leute (B4) | `a.einsatz` → Sirene (`verkehrsleute.js`), Vorrang und rechts ran (B3b in `verkehr.js`) | Blaulicht ohne Einsatz; Einsatz ohne Blaulicht | P4 |
| Leute (B4) → Kern (B5b) | Ereignisse `unfall`, `angefahren` (Ort), `unfall_meldung` {ereignis} | Meldung ohne Wagen, der kommt (wenn eine Streife frei ist); Streife bleibt für immer am Unfall; Unfall-Einsatz nimmt eine Streife aus der Fahndung | P11 |
| Gesamtwelt, Probe | `gesamt.js` baut den Kern nach Polizei II und B4 (markiert, `M.PW`); Messen zählt Wagen des Kerns als Geister (markiert); Probe zeigt Blaulicht-Kästchen (Platzhalter) und Marken nur noch für Einheiten ohne Wagen | Probe ohne Kern; Marke und Wagen doppelt | Ladetest; `k3-gesamt` |

## 2. Was, was nicht, Grenzen, woran fertig
**Nah und fern (Wahl W34):** Jede Einheit mit Lage (`r` gesetzt, nicht `anfahrt`/`aus`) bekommt einen Wagen, sobald ihr Punkt bis **255 m** vom Spieler liegt (wie ÖPNV `erz_m[1]`) und kein Teil des Wagens im Blick ist (Nase, Mitte, Heck auf seiner Spur und der Umriss des Verkehrs `imBlick`), mit Platz für den ganzen Wagen (wie ÖPNV `platz`). Keine Untergrenze: die Einheit gibt es wirklich (die Blase erzeugt Zufallswagen erst ab 110 m, damit nichts „aus dem Nichts“ hinter dem Rücken steht – hier stünde sonst eine unsichtbare Einheit da). Ist dort kein Platz, wartet die Einheit fern an der Stelle, höchstens **60 echte s** (ÖPNV `halten_s`), dann fährt sie fern weiter. Verschwinden nur außer Sicht: ab **260 m** (Blase `R_WEG`, ÖPNV `weg_m`), oder wenn der Verkehr den Wagen nimmt (Blase, Regel 18); dann fährt die Einheit fern ab der letzten Lage des Wagens weiter (Weg neu geplant mit `P.plane`).
**Fahren (Wahl W35):** Der Wagen fährt den Weg der Einheit (Richtungen aus `P.plane` → Bögen). Streife und Suche: höchstens Tempo der Einheit (`min(8 m/s, Straße)`, Polizei I `v_streife`), ohne Blaulicht – Ampeln, Vorfahrt, Vordermänner gelten. Einsatz (Polizei I `einsatz` ab `ab`, Polizei II `zugriff`, B5b `unfall` auf der Anfahrt): `a.einsatz` (Blaulicht und Sirene: Vorrang B3b, Sirene B4), Wunsch 1,2 × Straße, höchstens 17 m/s (Polizei I). Länge: Streife und Sperre 4,8 m (`daten/fahrzeuge.json` `streife`), SEK 5,5 m (`wanne`).
**Stehen (Wahl W36):** Steht die Einheit (Probe-Halt `halt`, Sperre und SEK `steht`, Zugriff am Ziel), bremst der Wagen weich (Grenztempo √(2 · 2,5 m/s² · Rest)) und steht; stehend ist er vor dem Aufräumen der Blase geschützt (wie der Bus am Halt). Polizei II setzt zurück (`kurz`, bis 40 m rückwärts) – der Verkehr fährt nicht rückwärts: mit Wagen plant der Kern stattdessen den Weg der Einheit dorthin (um den Block).
**Unfall-Meldung (B5b, Wahl W37):** Auf `unfall_meldung` fährt die nach Fahrzeit nächste **freie Streife** (Zustand `streife`) mit Blaulicht zum Unfallort (Ort des Ereignisses `unfall`/`angefahren`, sonst der Meldung), steht dort **20 Spielminuten** (40 echte s), dann wieder Streife. Ist keine frei, wartet die Meldung bis zu 30 Spielminuten. Polizei I nimmt eine Streife im Zustand `unfall` nicht für die Fahndung (sie nimmt nur `streife`); endet eine Fahndung, setzt Polizei I alle Streifen auf `streife` – dann ist der Unfall-Einsatz vorbei (gezählt).
**Was nicht:** Verfolgungsjagd mit Rammen und Blockieren (GTA 3: Stufe 1 blockieren, höher rammen), Polizisten zu Fuß als Figuren, Abschleppen, Rettungswagen, Querstellen der Sperre, Hubschrauber; Aussehen (Lackierung, Blaulicht, Ton) – nur Platzhalter-Kästchen in der Probe. Motor unverändert (zeichnet Wagen nach Länge, Farbe nach Nummer – Frage an den Projektinhaber).
**Grenzen:** Ohne Grafikkarte prüfbar ist nur die Rechnung; ob es im Bild gut aussieht, sieht der Projektinhaber. Die Lage einer fernen Einheit ist die Mitte ihrer Fahrbahn (Spur 0), die des Wagens die Mitte seiner Spur – bei zwei Spuren bis rund 3,5 m Versatz beim Übergang.
**Woran fertig:** `test/k3-polizeiwagen.cjs` P1–P15 grün, Gegenproben (Mutationen des Kerns) alle rot, der unveränderte Kern im selben Modus ohne Rot; Pflichtprüfungen der Spur wie vorher; Ladetest der Probe mit Gegenprobe; zweiter Prüfer behandelt.

## 3. Was unbemerkt falsch sein kann, und womit gemessen (Prüfung zuerst)
| Nr. | Prüfung | Messung |
|---|---|---|
| P1 | Erscheinen nur außer Sicht, und wenn möglich | Gesamtwelt, mehrere Orte und Saaten: jeder neue Polizeiwagen in der Runde seines Erscheinens mit eigener Sicht (Umriss) nicht im Blick; Einheiten fahrend bis 240 m außer Sicht ohne Wagen höchstens 60 s am Stück; „Geist im Blick“ (fahrende Einheit ohne Wagen, Punkt im Blick) gezählt, Soll ≤ 1 % der Einheits-Runden bis 240 m |
| P2 | Lage = Wagen | `P.lage(u)` = Mitte des Wagens (≤ 1 cm); `u.r` = Richtung des Wagens, `u.d` = Lage auf Spur 0 (≤ 1 m) |
| P3 | Tempo | Wagen nie schneller als die Einheit dürfte (Streife ≤ 8 m/s, Einsatz ≤ min(17, 1,2 × Straße)) |
| P4 | Blaulicht | `a.einsatz` genau, wenn die Einheit im Einsatz oder Zugriff unterwegs ist; Streife ohne Blaulicht fährt nie bei Rot in den Knoten; Fall nicht leer (Einsatzfahrt mit Wagen kommt vor) |
| P5 | Weg | Wagen fährt nur Richtungen des Wegs der Einheit (oder vom Verkehr umgeplant, gezählt); Einsatzfahrt mit Wagen kommt an (Einheit `sucht`) |
| P6 | Übergabe fern | nach dem Entfernen: Sprung der Lage ≤ 5 m, Einheit fährt weiter (Lage ändert sich in 2 s), `u.r` gültig |
| P7 | Verschwinden nur außer Sicht | jedes Entfernen eines Polizeiwagens (eigene Sicht, Umriss) nicht im Blick |
| P8 | Ein Wagen je Einheit | nie zwei; kein Wagen ohne Einheit außer im Blick (dann steht er) – außer Sicht weg in ≤ 1 s |
| P9 | Stehen | Einheit hält (`halt`) → Wagen steht nach Bremsweg (≤ v²/5 + 5 m), bleibt 60 s (nicht von der Blase genommen), fährt danach wieder |
| P10 | Zugriff und Festnahme mit Wagen | Fahndung, Spieler wartet am Gehweg: Festnahme mit Wagen (wie ohne Kern); auch wenn das Ziel hinter dem Wagen liegt (`kurz`) |
| P11 | Unfall-Meldung (B5b) | `unfall_meldung` → nächste freie Streife fährt mit Blaulicht hin, steht 20 Spielminuten, dann Streife; ohne freie Streife wartet die Meldung; keine Fahndung daraus |
| P12 | Gleichlauf | Spieler weit weg von allen Einheiten: Prüfsumme der Welt wie ohne Kern; zwei Läufe gleich |
| P13 | Unberührt | `polizei.js`, `polizei2.js`, `npc.js`, `fuss.js`, `fahren.js`, Motor als Prüfsumme; `verkehr.js` im Stand der Spur |
| P14 | Langlauf | 10 Saaten × 3 echte Minuten an Orten mit Verkehr und Fahndung: keine Stöße mit Polizeiwagen, keine Fahrt ohne Freigabe, keine Einheit ohne Spur |
| P15 | Spielstart | Einheiten bis 255 m außer Sicht haben nach 2 s einen Wagen (oder warten mangels Platz) |

## Quellen
- `uebergabe-gamedesign.md` 5.1 (c) (Stand 27.11.): „Polizei als Autos im Verkehr statt Marken auf der Fahrbahn (Blaulicht, Vorfahrt)“.
- `gamedesign-1125.md` Wahlen Lauf 7/8 (Stand 26.11.): 4 Funkstreifen, Einsatz 1,2 × Straßentempo höchstens 17 m/s, Ausrücken 1 Spielminute; Zugriff „fährt heran, wendet bis 40 m, Beamte steigen aus“; ÖPNV I „fern Fahrplan, nah 12-m-Auto im Verkehr“ (Lauf 9).
- `re3-studie.md` 5.1, 5.2, 8 (Stand 18.11.): „Echte Physik, wenn … Polizei im Einsatz“; Erscheinen nur außer Sicht, Verschwinden „unsichtbar ab 50 m … nie an der roten Ampel“; Streife 36–48 km/h Reisetempo; Polizeiwagen Stufe 1 blockieren, höher rammen (nicht in B5).
- `verbindungen.md` 4 (Stand 18.11.): „Polizei und Rettung ↔ alles | Meldung, Einsatzort | … Zeuge ruft an, Streife fährt hin, Verkehr macht Platz“; Cities: Skylines II „Unfälle haben Ursachen; danach kommt Polizei“.
- `erfahrungen.md` 4/5 (Stand 26.11.): „Nur normaler Verkehr hält; Polizei im Einsatz, Panik und der Spieler nicht“; Polizei rückt verzögert aus.
- `daten/fahrzeuge.json`: `streife` 4,8 × 1,8 m, `wanne` (Mannschaftswagen) 5,5 m; Fraktion Polizei – nicht im Zufallsverkehr (`wagentypen.js`).
- StVO § 38 Abs. 1 (Blaulicht und Einsatzhorn: „alle übrigen Verkehrsteilnehmer haben sofort freie Bahn zu schaffen“) – schon in B3b.
- Unfallaufnahme: VwV Verkehrsunfall Sachsen (revosax 10111) – Polizei nimmt Unfälle auf; eine Dauer nennt sie nicht → 20 Spielminuten ohne Quelle (Spielzahl, Wahl W37).

## Annahmen (vor dem Bau an den Daten geprüft, `/tmp`-Skript, 29.11., 01:2x)
| Nr. | Annahme | Geprüft | Ergebnis |
|---|---|---|---|
| A1 | Spur 0 einer Richtung im Verkehr ist so lang wie `spuren[0].l` der Polizei | 1 365 Richtungen | höchstens 0,11 m Unterschied → anteilig umrechnen |
| A2 | Tempo der Spur im Verkehr (`v0`) = `tempo` der Richtung | alle Spuren | 0,000 Unterschied |
| A3 | Polizei I ruft `this.fahre(u, dt)` und `this.lage(u)` (Instanz), Polizei II `this.P.fahre`, `this.P.lage` | gelesen `polizei.js` `schritt`, `sicht`, `suchziel`; `polizei2.js` `bewege`, `sieht`, `abstand` | stimmt → Umhüllen an der Instanz wirkt |
| A4 | Polizei I bewegt Einheiten nur in `einsatz`, `sucht`, `streife`; ein anderer Zustand (`unfall`) bleibt stehen; `stufe_neu` nimmt nur `streife`; `ende()` setzt alle außer `halt` auf `streife` und löscht Sperren und SEK aus der Liste | gelesen `schritt`, `stufe_neu`, `ende` | stimmt → B5b fährt die Einheit selbst; Wagen ohne Einheit muss der Kern abräumen |
| A5 | Die Blase nimmt jeden Wagen (auch Kern-Wagen) außer Sicht ab 260 m oder stehend ab 120 m nach 5 s; Regel 18 nach 45 s Warten | gelesen `verkehr.js` `Blase.schritt`, Regel 18 | stimmt → `a.steht`, `a.warten` zurücksetzen wie ÖPNV |
| A6 | `vmax` 0 heißt im Verkehr „ohne Grenze“ (`a.vmax || 99`) | gelesen Bewegen | stimmt → Stehen mit 0,001 |
| A7 | Polizeiwagen sind nicht im Katalog der Blase (Fraktion) | `wagentypen.js` Zeile 31 | stimmt |
| A8 | Spuren je Richtung 1 oder 2 (1 111 / 254), 9 Wendebögen, 26 einspurige Gassen | Netz der Probe | stimmt → Spur nach dem nächsten Bogen wählen |
