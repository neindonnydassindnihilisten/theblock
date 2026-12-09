# Bauzettel U3c – Fortschritt (Statistikseite im Pausenmenü) (Strang M, 09.12.2026, 15:3x)

Auftrag 2026-12-09-1519-u3c (geplanter Lauf Strang M, Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00). System `menue` (UI). U3 geteilt: U3a Karte (fertig), U3b Beutel und Telefon (fertig), **U3c Statistikseite (dieser Zettel)**.

## 1. Was gebaut wird
- **Kern `src/k3/statistik.js`** (`K3.Statistik3`, ohne Seite, ohne Rechneruhr, ohne Zufall, liest nur):
  - `lies(T, basis)` → vier Abschnitte (Gegencheck 09.12.: „Ruf, Besitz, Sammelsachen, Taten“):
    - **Ruf**: Ruf (`Au.ruf`), das nächste große Ding und was fehlt (`Au.naechstes()`), geschaffte Dinge (`Au.geschafft_`), Arten von Taten mit Ruf (`Au.arten`).
    - **Besitz**: Bargeld, Konto, Verstecke, Fächer der Betriebe (alle Töpfe mit `besitzer: 'spieler'`; „davon schwarz“ über genau diese), eigene Wohnungen und Mietshäuser (`Im`), Betriebe (`Be.eigene`), Labore (`La.labore`), Autos (`AH.besitz`).
    - **Sammelsachen**: Tonträger n von 40 (`Fd.sammlung`, `Fd.R.ton_nr`).
    - **Taten**: Zähler der Kerne (Tabelle `TATEN`, Abschnitt 4), dazu Tage in der Stadt (`W.uhr.t`).
  - Die Zähler der Kerne (`z`) stehen **nicht** im Spielstand (spielstand.js liest sie nicht) und begännen nach dem Laden bei 0. Darum: `grundstock(T, basis)` = Summe je Tat (Basis + Zähler) zum Speichern, `basis_nach_laden(T, gespeichert)` = gespeichert − Zähler jetzt. Prüft die gespeicherten Werte (ganze Zahlen ≥ 0, nur bekannte Taten); Falsches wird zu 0, nie zu einer Ausnahme.
- **Menü-Kern `src/k3/menue.js`** (MH-M U3c): in der Pause Eintrag **„Fortschritt“** (nach „Laden“), Zustand `fortschritt` mit „Zurück“; Esc und Zurück führen in die Pause. `seite_neu` nimmt `meta.stat` (Grundstock) in die Seite, `lies_buch` lässt es zu.
- **Menü-Schicht `tools/karte3/menue_schicht.js`** (MH-M U3c): zeichnet die Seite aus `Statistik3.lies` (Platzhalter-Look des Blatts, keine Bilder), hält die Basis, schreibt den Grundstock beim Speichern in die Seite und setzt die Basis nach dem Laden.
- `welt3.py` (MH-M U3c): Kern vor der Menü-Schicht; Sprungpunkt „Test: Fortschritt – Seite im Pausenmenü“ in „Neu zum Testen“.

## 2. Was nicht gebaut wird
Keine neuen Zähler in fremden Kernen, keine Änderung an spielstand.js (der Grundstock reist in der Seite des Menüs). Keine Erfolge/Trophäen, keine Prozent-Vollständigkeit (Design – Frage). Keine Bilder, keine Namen. Motor, fahren.js, Karte unverändert.

## 3. Verbindungsplan
| Womit | Richtung | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Aufstieg `Au` | liest | Ruf ≠ Kern; „nächstes Ding“ anders als `Au.naechstes()` | ST1 |
| Geld `G`, Immobilien `Im`, Betriebe `Be`, Labor `La`, Autohändler `AH` | liest | Betrag/Anzahl ≠ Kern; fremde Töpfe (Banken, Kassen) im Besitz | ST2 |
| Fund `Fd` | liest | Zahl ≠ `Fd.sammlung.size`; „von“ ≠ `ton_nr` | ST3 |
| Zähler der Kerne `z` | liest | Tat ≠ Basis + Zähler; Zähler fremder Leute (NPC gegen NPC) als Tat | ST4 |
| Spielstand (Seite des Menüs) | Grundstock hin, Basis zurück | Taten nach Laden bei 0; doppelt gezählt; kaputte Seite wirft | ST5, SW4 |
| alle Kerne | – | `lies` ändert den Zustand (Prüfsumme der Welt) | ST6 |
| Menü-Automat | Eintrag, Zustand | „Fortschritt“ fehlt in der Pause; Esc schließt das Spiel statt zurück | ST7, SW1–SW3 |

## 4. Regeln mit Zahlen (W-U3c-…, entschieden nach Vorschlag, 09.–11.12., kippbar)
- W-U3c-1 Eintrag „Fortschritt“ in der Pause nach „Laden“, eine Seite mit vier Abschnitten untereinander (Ruf, Besitz, Sammelsachen, Taten); kein Reiter. Das Spiel bleibt angehalten (wie Pause).
- W-U3c-2 Taten (Beschriftung nach dem zweiten Prüfer: „Raubversuche an Passanten“, „Leute getötet“, „Treffer mit Schusswaffen“; Quelle = Zähler des Kerns, nur Handlungen der Figur, an den Code-Stellen geprüft – Annahme 4):
  `ueberfaelle` Be.z.ueberfaelle · `beute_pf` Be.z.beute_pf · `beraubt` N2.z.beraubt · `autos` AK.z.geklaut · `niedergeschlagen` K.z.umgehauen + K.z.schwer · `getoetet` K.z.tot · `schuesse` Sw.z.schuesse · `treffer` Sw.z.treffer · `festnahmen` Q.z.festnahmen · `krankenhaus` L.z.tode · `telefon` Tf.z.erfolg · `kurier` Ku.z.fertig · `rennen` RN.z.gewonnen · `schichten` Ar.z.schichten · `lieder` Kk.z.lieder · `ware` Wa.z.stueck · `gewuehlt` Fd.z.gewuehlt · `ruf_verloren` Au.zf.ruf_verloren.
- W-U3c-3 Taten mit 0 stehen da (als „0“), damit man sieht, was es gibt.
- W-U3c-4 Grundstock nur in Seiten ab U3c; ältere Seiten laden mit Basis 0 (wie bisher).
- W-U3c-5 Beschriftungen sachlich (keine Namen, kein Slang); Kennungen der geschafften Dinge als `[ding]`.

## 5. Prüfung zuerst (Regel 14)
- `test/k3-statistik.cjs` (ST1–ST7, Node, echte Welt aus D der Hauptfassung über `nodeWelt`): Ausgangswert ohne Kern → `art/karte3/statistik-ausgangswert.txt`. Gegenproben `test/k3-statistik-mutationen.cjs` (verfälschte Kerne; jede rot, Vergleichslauf leer – LM25).
- `test/k3-statistik-welt.cjs` (SW0–SW4, Playwright, `?menue=1`): Ausgangswert auf der Hauptfassung vor U3c (3130685ef4ab) → `art/karte3/statistik-welt-ausgangswert.txt`.
- Soll aus den Kernen (`Au.ruf`, `G.stand`, `z`), nie aus dem Kern `statistik.js` (LM14).

## 6. Was unbemerkt falsch sein kann
- Taten nach dem Laden wieder 0 oder doppelt (Basis + gespeicherte Zähler) – ST5 rechnet Speichern → frische Welt → Laden mit echtem `Sp`.
- Ein Zähler zählt auch Taten anderer (Crews, Polizei) – Annahme 4, an jeder Code-Stelle gelesen; ST4 erhöht in der Welt nur über echte Handlungen, wo es billig geht (Schuss), sonst über den Zähler.
- Besitz zählt fremde Töpfe – ST2 legt Geld in eine Bank-Kasse und prüft, dass es fehlt.
- `lies` ruft eine Funktion mit Nebenwirkung – ST6 vergleicht die Prüfsumme vorher/nachher.

## Quellen
- `docs/plan/geplant-nicht-im-plan.md` Abschnitt 10 (Stand 09.12., 00:5x): „Statistik und Fortschritt (Ruf, Besitz, Sammelsachen, Taten) als Seite im Pausenmenü, für Langzeitmotivation“ → U3.
- `docs/plan/mechaniken-plan.md` Abschnitt 4, Paket U (Stand 09.12.): „Statistik- und Fortschrittsseite im Pausenmenü (Ruf, Besitz, Sammelsachen, Taten; Gegencheck 09.12.)“.
- `docs/plan/erfahrungen.md` Abschnitt 15 (Stand 13.11.): „Speichern als abgerissene Seite, am Rand bleiben die Reste aller Speicherungen stehen“ – der Grundstock reist in dieser Seite.
- `docs/plan/bauzettel-spielstand-ab.md` (A11): „Gespeichert wird wenig: Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen, Besitz.“ – Zähler gehören nicht dazu (darum Grundstock).
- `docs/plan/mehrspieler.md` Regel 1 (Fassung 2): „Simulation und Darstellung trennen.“
- `docs/plan/lehren-m.md` LM14, LM19, LM22, LM25 (Soll aus dem Kern; echter Ablauf; Vergleichslauf leer).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 15:3x, Node auf D der Hauptfassung 3130685ef4ab)
1. In `T` gibt es `Au, G, Im, Be, La, AH, Fd, N2, AK, K, Sw, Q, L, Tf, Ku, RN, Ar, Kk, Wa` mit `z` (Liste aus dem Lauf, alle Zähler 0 in der frischen Welt). ✓
2. Töpfe des Spielers: `sp:bar`, `sp:konto`, `sp:versteck:V1`, `sp:versteck:V2` (Feld `besitzer: 'spieler'`); Banken, Kassen, `npc:raeuber` gehören anderen. ✓
3. `Au.naechstes()` und `Au.darf()` lesen nur (aufstieg.js Z. 80–93). ✓
4. Zähler nur für Handlungen der Figur: `K.verletze` wird nur von schuss.js und wurf.js (Waffen der Figur) und nahkampf.js gerufen (grep `.verletze(`); `AK.z.geklaut` beim Einsteigen der Figur (autoklau.js Z. 135); `Be.z.ueberfaelle` im Überfall der Figur (betriebe.js Z. 174); `Q.z.festnahmen` (polizei2.js Z. 161), `L.z.tode` (leben.js Z. 105) gelten der Figur; `Tf/Ku/RN/Ar/Kk/Wa/Fd` zählen nur Aufträge und Handlungen der Figur. `N2.z.beraubt` beim Berauben durch die Figur (npc2.js Z. 198). ✓ (gelesen, nicht je Stelle gemessen)
5. `spielstand.js` speichert `Au.ruf`, Geld, Immobilien, Betriebe, Labor, Fund (also Ruf/Besitz/Sammlung kommen mit), aber keine `z` und kein `Au.zf`. ✓
6. Das Siegel des Spielstands deckt nur den Stand; die Seite des Menüs (`buch.seiten[]`) liegt daneben – ein Feld `stat` dort ändert den Stand nicht. ✓ (menue.js `seite_neu`)

## Zweiter Prüfer (09.12., 15:4x): 12 Befunde
| # | Befund | Erledigung |
|---|---|---|
| 1 | „Leute erschossen“ zählt auch Tote durch Molli/Granate (wurf.js führt sie als Art `schuss`, nahkampf.js Z. 138) | Beschriftung „Leute getötet“; ein Zähler nur für Schusswaffen bräuchte einen neuen Zähler im Kern → Frage |
| 2 | „Leute beraubt“ zählt Versuche (npc2.js Z. 199 vor dem Ausgang) | Beschriftung „Raubversuche an Passanten“; nur geglückte Raube bräuchten einen Zähler im Kern → Frage |
| 3 | „Treffer“ nur mit Schusswaffen | Beschriftung „Treffer mit Schusswaffen“ |
| 4 | Fächer der Betriebe (`fach`, `waschfach`) fehlten im Besitz, steckten aber in „davon schwarz“ | Zeile „Fächer“ (jeder eigene Topf außer bar/konto/versteck); ST2 mit Fächern, `schwarz ≤ gezeigter Besitz` |
| 5 | Waffen, Munition, Ware nicht im Besitz | stehen im Beutel (U3b, Taste Tab); hier nicht gezeigt – W-U3c-6, Frage an den Projektinhaber |
| 6 | Laden an der Seite vorbei (Probe A11 „Laden (Seite neu)“ ruft `sp.lade` direkt) setzte die Basis nicht | Hülle um `Sp.lade`: Seite mit gleicher Zeit und gleichem Ort liefert den Grundstock; SW4b |
| 7 | ST2 konnte fremde Töpfe nicht entdecken (Bank nur sauber; Soll mit derselben Auswahl wie der Kern); Gegenprobe „fremde Töpfe“ nicht rot (20 von 21) | Bank, Kassen, Börse mit Schwarzgeld; Soll aus allen Spieler-Töpfen; Gegenproben 21 von 21 |
| 8 | ST5 ohne echtes `Sp` | ST5b: `Sp.speichere` → `seite_neu` → JSON → `lies_buch` → frische Welt → `Sp.lade` → `basis_nach_laden` |
| 9 | keine Prüfung „Zähler fremder Leute“ | **offen**: in der Node-Welt entstehen keine Leute (Fußgänger 0, Ereignisse 0 nach 3000 Schritten – gemessen), eine solche Prüfung wäre zahnlos (LM22) und wurde wieder entfernt. Stützt sich auf das Lesen der Code-Stellen (Annahme 4) |
| 10 | SW4 nur Laden mit Neuladen | SW4b (Laden an der Seite vorbei), SW4c (Hauptmenü → Laden ohne Neuladen, 0 Navigationen). Offen: Speichern über die Handlung „Speichern“ (dieselbe Hülle um `Sp.speichere` wie MW5) |
| 11 | Schuss in ST4 konnte ausbleiben | `Sw.z.schuesse === s0 + 1` |
| 12 | Rad/Maus verstellen die Kamera hinter dem Menü; Seite länger als das Blatt | `menue_frueh.js` hält Rad und Mausbewegung bei offenem Menü an (wie beim Beutel); Seite zweispaltig, „Zurück“ oben; SW6 (Gegenprobe `rad`) |

- W-U3c-6 Waffen, Munition und Ware erscheinen nicht unter „Besitz“ (sie stehen im Beutel, U3b).
