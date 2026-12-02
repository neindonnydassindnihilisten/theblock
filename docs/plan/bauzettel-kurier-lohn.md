# Bauzettel: Kurier-Lohn auf rund 200 DM je echte Stunde (Auftrag 2026-12-02-2104-kurier)

Stand 02.12.2026, 21:04.

**Okay:** Am 30.11.2026 um 07:0x hat der Projektinhaber den Lohn entschieden: „Weniger Lohn“, „Etwa auf das Doppelte einer Anstellung (rund 200 DM je Stunde)“ (Auftrag 2026-11-30-1110-ausbau-a, E6). Gebaut wurde das wegen des Bauendes nicht. Am 02.12. um 21:02 kam dazu: „mach an der stelle weiter, an der es sinnvoll ist.“

## 1. Was gebaut wird
1. **Zuerst die Prüfung**, in `test/k3-geldleiter.cjs`:
   - neuer Schalter `--nur <weg>`, er misst nur diesen Weg
   - neue Prüfung **GL6 „Kurier 150–250 DM je echte Stunde (E6)“**
   - Ausgangswert vor dem Bau: rund 480 DM/h, also rot
2. **Lohn senken:** 5 DM je Päckchen statt 12 DM, jedes weitere geschaffte 1 DM mehr statt 2 DM. Das steht in `daten/preise.json` (`kurier`) und in `src/k3/kurier.js` (`REGELN.je_pf`, `mehr_pf`), markiert `AUSBAU-GESAMT`.
   - **bleibt gleich:** 3 Runden je Spieltag, schnell bis +50 %, 6 Päckchen je Runde
   - **Rechnung:** 45 statt 102 DM Grundlohn je Runde, Faktor 0,44, also rund 210 DM/h
3. **Gemessen wird nach dem Bau:**
   - Kurier und Arbeit mit `--nur`; Arbeit dient als Bezug für „das Doppelte einer Anstellung“
   - `k3-kurier.cjs` und `k3-kurier-gesamt.cjs`
   - danach wird der Bezugsstand der Kerne (`test/k3-stand-gesamt.json`) nachgezogen
   - die Gesamtprobe neu bauen, mit Ladetest des Kurier-Punkts
   - die Hauptspieldatei bleibt byte-gleich

## 2. Was nicht gebaut wird
- Keine weiteren Lohn- oder Preisänderungen.
- Die Jobs am Steuer (A7b–d) kommen danach als eigener Bauzettel mit Fragen an dich.
- Der Befund Kurier K3/K5 (5 DM fremdes Geld in der Kasse des Kiosks) wird nur untersucht und beantwortet, nicht behoben.

## 3. Was unbemerkt falsch sein kann, und womit es gemessen wird
- **Der Lohn sinkt, aber die Messung zählt anderes Geld mit:** GL6 misst nur sauberes Geld aus dem Weg Kurier.
- **Preise und Kern laufen auseinander:** `k3-kurier.cjs` vergleicht REGELN mit `preise.json`.
- **Die Gegenprobe bleibt aussagekräftig:** Mit den alten Werten ist GL6 rot (Ausgangswert).

## Quellen
- `kurzstand-a.md` Abschnitt 9, Punkt 0 (Stand 30.11.)
- `art/karte3/geldleiter-lauf19-voll.txt`: Kurier 480 DM/h, Arbeit 98 DM/h
- `src/k3/kurier.js` Zeilen 19–28 und 37–42 (gelesen 02.12., 21:0x)
- `daten/preise.json` `kurier` {je: 12, mehr: 2}

## Annahmen (geprüft)
1. Der Kurier-Lohn hängt nur an `je_pf`, `mehr_pf` und `schnell` (`kurier.js` Zeilen 37 und 42).
2. Den Kurier-Weg misst die Geld-Leiter einzeln (Weg „kurier“, Zeile 187). Ein Schalter `--nur` lässt sie nur diesen Weg rechnen; das ist vor dem Bau gemessen.
3. Nicht geprüft: Ob andere Kerne den Kurier-Lohn lesen (Telefon-Auftrag „kurier“ hat eigene 500 DM in `preise.auftrag.kurier`, das ist ein anderer Weg).
