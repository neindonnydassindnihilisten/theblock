# Bauzettel U3b – Beutel (Inventar) und Telefon (Strang M, 09.12.2026, 14:20)

Auftrag 2026-12-09-1418-u3b (geplanter Lauf Strang M, Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00). System `menue` (UI). U3 geteilt: U3a Karte (fertig), **U3b Beutel und Telefon (dieser Zettel)**, U3c Statistikseite.

## 1. Was gebaut wird
- **Kern `src/k3/beutel.js`** (`K3.Beutel3`, ohne Seite, ohne Rechneruhr, ohne Zufall):
  - `lies(T)` liest aus den Kernen der Welt (dieselben Namen wie die Aktionsschicht) die **vier Reiter des Beutels** (erfahrungen.md 15): **Waffen** (Faust und jede Waffe im Besitz – Nahkampf und Schuss aus dem Inventar von Polizei II, Wurf mit Stückzahl –, die in der Hand markiert, Magazin/Vorrat), **Währung** (Bargeld = Portemonnaie aus U2, davon schwarz), **Sammlung** (getragene Ausrüstung und Beute, Tasche, Ware, Fundsachen in der Tasche, Pfandflaschen, gesammelte Tonträger), **Stand** (Plätze, Gewicht, Tempo, Tasche, vermummt, sichtbar, Leben).
  - Jeder Eintrag sagt, **welche Handlung der Aktionsschicht ein Klick auslöst** („Klick rüstet aus“): Waffe → `waffe_waehlen` mit der Waffe, Sturmhaube → `sturmhaube_auf` bzw. `sturmhaube_ab`. Ausgeführt wird nur über die Aktionsschicht (eine Wahrheit, Grund steht im Kern).
  - Klasse `Beutel`: Bedienung (offen, Reiter, Auswahl) als Automat mit `taste(code)` und Zustand als JSON – damit sie in Node prüfbar ist.
  - `hoerer(T)`: was der **Hörer der Telefonzelle** zeigt – klingelndes Telefon in Hörweite, Angebot nach dem Abnehmen (Art, Lohn, Frist; **ohne** die Kontrolle am Ziel, die der Kern am Telefon verbirgt), laufender Auftrag (Schritt, Ziel, Restzeit in echten Sekunden, Kontrolle erst nach dem Abholen), Ergebnis des letzten Auftrags.
  - `ziel(T)`: welches Ziel des laufenden Auftrags auf Stadtplan und Minikarte steht (abholen → Punkt a, bringen/fahren → Punkt b).
- **Schicht `tools/karte3/beutel_schicht.js`** (nur `MH_M=1`): zeichnet Beutel und Hörer (Platzhalter im Look der Spielschicht, keine Bilder), Taste **J** für den Beutel (Grundbelegung „Beutel öffnen“, umbelegbar), Maus und Tasten bei offenem Beutel nur für den Beutel; Ziel des Auftrags über `SP.zielSetzen` (vorhandene Ziel-Anzeige auf Karte und Minikarte); Meldungen über die Anzeige (U2).
- `menue_frueh.js` (MH-M U3b): bei offenem Beutel gehen Tasten und Maus zuerst an den Beutel (Esc schließt den Beutel statt die Pause zu öffnen; die Kampfprobe hört die Maus in der Erfassung – LM17/LM27).
- `menue.js`: Grundbelegung + `KeyJ` „Beutel öffnen“.
- `welt3.py` (MH-M U3b): Kern und Schicht nach der Anzeige; Sprungpunkte „Test: Beutel – Waffen und Ausrüstung“, „Test: Telefon – klingelnde Zelle“.

## 2. Was nicht gebaut wird
Keine Statistikseite (U3c). Kein Handy (Entscheidung 09.12., 00:35: Armbanduhr statt Handy). Keine neuen Aufträge, keine Story (M7). Keine Bilder, keine Namen (Texte als sachliche Platzhalter `[…]`). Kerne `inventar.js`, `telefon.js`, `schuss.js`, `wurf.js`, `nahkampf.js` unverändert. Motor, `fahren.js`, Karte unverändert. Kein Kaufen, Ablegen oder Wegwerfen im Beutel (das bleibt bei den Orten der Aktionsschicht).

## 3. Verbindungsplan
| Womit | Richtung | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Polizei II `Q.inventar.waffen`, Schuss `Sw`, Wurf `Wf`, Nahkampf `K` | liest | Waffe im Beutel, die der Kern nicht als Besitz führt; Hand im Beutel ≠ `hand()` des Kerns; Wurf mit 0 Stück | BT1, BT8, BU2 |
| Geld `G.stand('sp:bar')` | liest | anderer Betrag als der Topf; schwarz verschwiegen | BT2, BU3 |
| Inventar C8 `I`, Ware `Wa.tasche`, Fund `Fd`, Kleinkram `Kk.beutel` | liest | Ding fehlt oder erfunden; Gewicht/Plätze anders als der Kern | BT3, BT4 |
| Aktionsschicht `A.tue` | Klick → Handlung | Beutel ändert einen Kern selbst; Klick wirkt anders als dieselbe Handlung im Menü L | BT1, BT3, BT8, BU2 |
| Telefon `Tf` | liest | Kontrolle am Ziel vor dem Abholen verraten; Restzeit in Spielzeit statt echter Zeit; `lies`/`hoerer` ändern den Zustand (Angebot verfällt o. ä.) | BT6, BT7, BU5 |
| Spielschicht `SP.zielSetzen` | setzt Ziel | fremdes Ziel (vom Spieler gesetzt) überschrieben oder beim Ende gelöscht | BU5 |
| Menü (U1) Esc, Kampfprobe (Maus) | fängt vorher | Esc öffnet die Pause bei offenem Beutel; Klick im Beutel schießt/schlägt | BU1, BU4 |

## 4. Regeln mit Zahlen (W-U3b-…, entschieden nach Vorschlag, 09.–11.12., kippbar)
- W-U3b-1 Taste **J** für den Beutel (frei: gezählt über alle Schichten und den Motor, 09.12., 14:2x – LM18/LM24). I bleibt der schnelle Blick ins Portemonnaie (U2), der Reiter Währung zeigt dasselbe ausführlich.
- W-U3b-2 Der Beutel hält das Spiel **nicht** an (wie der Stadtplan); Tasten gehören solange dem Beutel. ←/→ bzw. A/D Reiter, ↑/↓ bzw. W/S Auswahl, Enter/E/Leertaste wie Klick, J oder Esc schließt. Er öffnet mit dem zuletzt benutzten Reiter (anfangs Waffen).
- W-U3b-3 Reihenfolge Waffen: Faust, Nahkampf, Schuss, Wurf, je in der Reihenfolge der Kerne.
- W-U3b-4 „Sammlung“ = alles, was man bei sich trägt und nicht Waffe oder Geld ist, dazu die Zahl der gesammelten Tonträger (fund.js `sammlung`).
- W-U3b-5 Hörweite eines klingelnden Telefons 25 m (Meldung einmal je Zelle und Zeitfenster).
- W-U3b-6 Restzeit eines Auftrags in echten Sekunden: (Ende in Spielzeit − jetzt) ÷ Tempo beim Annehmen (wie der Kern die Frist setzt).
- W-U3b-7 Ziel des Auftrags wird gesetzt, solange kein anderes Ziel gesetzt ist oder das gesetzte Ziel das des Auftrags ist; beim Ende wird nur das eigene Ziel gelöscht.

## 5. Prüfung zuerst (Regel 14)
- `test/k3-beutel.cjs` (BT1–BT8, Node, echte Welt aus D der Hauptfassung über `nodeWelt` aus `k3-aktionen-welt.cjs`): Ausgangswert ohne Kern → `art/karte3/beutel-ausgangswert.txt`. Gegenproben `test/k3-beutel-mutationen.cjs` (verfälschte Kerne; jede muss rot werden, Vergleichslauf leer – LM25).
- `test/k3-beutel-welt.cjs` (BU0–BU7, Playwright, `?menue=1`): Ausgangswert auf der Hauptfassung vor U3b (8601a731c223) → `art/karte3/beutel-welt-ausgangswert.txt`; Welt-Gegenproben über `?beutelGegenprobe=<art>`.
- Das Soll steht im Test aus den Kernen (`Sw.hand()`, `G.stand`, `I.gewicht()` …), nie aus der Schicht (LM14, LM28).

## 6. Was unbemerkt falsch sein kann
- Hand des Beutels aus eigener Merkliste statt aus den Kernen (nach Kauf, Wurf des letzten Stücks oder Festnahme falsch) – BT1/BT8 vergleichen nach jeder Änderung.
- Hörer verrät die Kontrolle (Kern versteckt sie bewusst) – BT6 Gegenprobe `kontrolle`.
- `lies`/`hoerer` rufen eine Kern-Funktion mit Nebenwirkung (`_fenster()` setzt Fenster, `klingelnde()`?) – BT7 vergleicht `zustand()` vorher/nachher.
- Esc bei offenem Beutel öffnet zusätzlich die Pause – BU1 liest den Zustand des Menüs.
- Klick im Beutel erreicht die Kampfprobe – BU4 zählt einen spät eingehängten Hörer.

## Quellen
- `docs/plan/erfahrungen.md` Abschnitt 15 (Stand 13.11.): „**Beutel** in Reitern (Waffen, Währung, Sammlung, Stand), Klick rüstet aus.“
- `docs/plan/mechaniken-plan.md` Abschnitt 4, Paket U (Stand 09.12.): „Telefon/Telefonzelle, Inventar, Meldungen, Aktionsanzeige der Aktionsschicht; ersetzt das Entwickler-Fenster als Bedienung“.
- `docs/plan/entscheidungen.md` 09.12., 00:35: „Armbanduhr der Figur (Blick aufs Handgelenk, keine Daueranzeige) [Empfehlung war Handy]“ – darum kein Handy, Telefon = Telefonzelle.
- `docs/plan/geplant-nicht-im-plan.md` Abschnitt 7/8 (Stand 09.12.): Story-Kampagne mit Telefon-Aufträgen ist Design → Frage; hier nur Anzeige der vorhandenen Telefon-Aufträge (telefon.js, A9/A12b).
- `docs/plan/bauzettel-telefon-ab.md` und `src/k3/telefon.js` Fassung 3 (29.11.): Kontrolle „sichtbar ab dem Abholen“; am Telefon nicht zu sehen.
- `docs/plan/bauzettel-inventar-ab.md` / `src/k3/inventar.js` Fassung 4 (29.11.): Plätze, Gewicht, Tempo, sichtbar, vermummt.
- `docs/plan/mehrspieler.md` Regel 1 (Fassung 2): „Simulation und Darstellung trennen.“
- `docs/plan/lehren-m.md` LM14, LM17, LM18, LM24, LM27, LM28 (Soll aus dem Kern; Maus in der Erfassung; Tasten zählen; Wahrheit fragen statt nachbauen).

## Annahmen (vor dem Bau an den Daten geprüft, 09.12., 14:2x, Node auf D der Hauptfassung 8601a731c223)
1. In der Welt `T` (gesamt.js + gesamt_c.js) gibt es `Tf, I, Wa, Fd, Kk, Sw, Wf, K, Q, G, L` – gezählt: alle da. ✓
2. Waffen: Nahkampf `faust, schlagring, baseball, messer, machete`; Schuss `pistole, revolver, mp, flinte, abgesaegt, kalasch, sniper`; Wurf `flasche, molli, granate` (aus `R.waffen` der Kerne). Besitz Nahkampf/Schuss in `Q.inventar.waffen`, Wurf zusätzlich Stückzahl `Wf.stueck(w)`. ✓
3. Bargeld `G.stand('sp:bar')` mit `s` (sauber) und `w` (schwarz); Konto `sp:konto` gibt es, gehört aber nicht ins Portemonnaie (W-U3b-4: Währung = Bargeld). ✓
4. Telefon: 7 klingelnde Zellen um 11 Uhr (Saat 1); `Tf.angebot` enthält `kontrolle` (intern), `abnehmen()` gibt sie nicht heraus (telefon.js Z. 94). `Tf.auftrag` hat `phase, bis_t, tempo, a, b, kontrolle`. ✓
5. `Tf._fenster()` setzt `this.f` (Nebenwirkung) – der Kern `beutel.js` ruft ihn nicht; `klingelnde()` liest (geprüft in BT7 über `zustand()`). ✓ (BT7)
6. Taste J: in `welt_motor.html`, `tools/karte3/*` (js und py) und `src/k3/*` 0 Treffer für `KeyJ` und `key === 'j'` (je Buchstabe gezählt, ohne Kürzung). ✓
7. Esc: Karte, Menü L, Drinnen fangen Esc vor der Pause, weil sie früher einhängen; die Beutel-Schicht kommt nach der Pause-Schicht – darum der Haken im ersten Skript `menue_frueh.js`. ✓
8. `SP.zielSetzen(o)` / `SP.aktuellesZiel()` in spiel.js (Z. 215/216): ein Ziel `{ name, x, y }`, wird auf Karte und Minikarte gezeigt. ✓
