# Bauzettel F2 – Lenkrad doppelt in der Ich-Sicht (Strang M, Fassung 1, 10.12.2026, 02:2x)

Auftrag 2026-12-10-0218-f2 (Lauf M 02:18), Okay „Ja, beide Stränge, 3 Tage“ (Auftrag 2026-12-09-0000-straenge). Gemeldeter Fehler (10.12., 01:52), vom Projektinhaber als Paket F2 in den Plan der Stränge gestellt (`mechaniken-plan.md` Zeile F2, Reihenfolge F2, M1b, M1c) – gedeckt durch das Okay der Stränge (CLAUDE.md Regel 3: Okay-Sperre).

## 1. Befund (Code gelesen, dann gemessen – Abschnitt 5)
- `src/k3/cockpit.js` Z. 98 (`Ego.cockpit`) zeichnet in jedem Bild der Ich-Sicht am Steuer das Lenkrad (Bild `lenkrad`, beim Schalten `lenkrad1` mit einer Hand) mit eigenen Händen ins Bild `#ego`.
- `tools/karte3/spiel_bilder.js` `handBild()` gibt im Auto `hand_lenkrad` zurück; `hand()` zeigt das Bild als eigenes Element `#spielHand` über allem → **zweites Lenkrad**.
- Die Armaturen rechts (`#armaturen`, drittes Lenkrad) sind in der Ich-Sicht aus (`welt_motor.html` `armBild`: nur bei `kam.modus` ≠ 2, 3) – nicht betroffen.

## 2. Was gebaut wird
- `spiel_bilder.js` (MH-M F2): im Auto zeigt die Schicht **keine Hand**; das Cockpit hat eigene Hände (Erfahrungen Abschnitt 3: „beim Schalten nur die linke Hand am Lenkrad“). `handBild()` gibt im Auto `null` zurück, `hand()` blendet `#spielHand` dann aus.
- Die alte Prüfung `test/k3-bilder-welt.cjs` B5 verlangte im Auto `hand_lenkrad` – das ist genau der gemeldete Fehler. Ihr Soll wird nach der Meldung umgestellt (im Auto: keine Hand). Der zweite Prüfer fand das neue Soll allein lockerer (besteht auch, wenn man nicht im Auto ist) – darum prüft B5 jetzt zusätzlich Sicht 2, im Auto, Cockpit sichtbar und „keine Hand“ aus der Schicht.

## 3. Was nicht gebaut wird
Keine Änderung an `cockpit.js`, `fahren.js`, `welt_motor.html`; kein neues Bild; das Bild `hand_lenkrad` bleibt in den Daten (Entfernen nur nach Rückfrage, Regel 6) – es wird nur nicht mehr gezeigt.

## 4. Verbindungsplan
| Womit | Wie | Was nie passieren darf |
|---|---|---|
| Motor `window.__auto()` | im Auto? | zu Fuß keine Hand / im Auto eine Hand |
| `window.__kam.modus` | nur Sicht 2 zeigt Hände | Hände in Sicht 0/1 |
| Cockpit `K3.Cockpit.Ego.cockpit` | zeichnet Lenkrad je Bild | Lenkrad zweimal oder keinmal |
| Kampf (`__schuss`, `__nahkampf`) | Waffe in der Hand → Bild | zu Fuß mit Waffe keine Hand |

## 5. Prüfung zuerst: `test/k3-lenkrad-welt.cjs`
- **LW1** zu Fuß, Ich-Sicht, Baseballschläger in der Hand: `#spielHand` sichtbar mit `hand_baseball` (Gegenprobe des Plans: die Hand verschwindet nicht überall).
- **LW2** im Auto, Ich-Sicht, 5 Bilder gezeichnet (`__bild`): gezählt werden die Lenkräder je Bild – `K3.Cockpit.Ego.cockpit` wird umwickelt und zählt die Abrufe `B.get('lenkrad'|'lenkrad1')` im Aufruf (= gezeichnete Cockpit-Lenkräder), dazu `#spielHand` sichtbar (+1) und `#armaturen` sichtbar (+1). Soll: genau 1 je Bild, und es ist das Cockpit-Lenkrad.
- **LW3** wieder ausgestiegen, Ich-Sicht: Hand wieder da (Faust oder Waffe).
- Wo gemessen wurde, steht in der Ausgabe (LM8).
- **Ausgangswert** auf der Hauptfassung vor dem Fix (AKTUELL c989ee33f02e bzw. frischer Bau ohne Fix): LW2 rot (2 Lenkräder).
- **Gegenprobe:** Bau mit `F2_GEGENPROBE=1` (die Schicht zeigt im Auto wieder `hand_lenkrad`) → LW2 rot.

## Quellen
- `docs/plan/mechaniken-plan.md` Zeile F2 (Stand 10.12., 01:52): Befund und Vorschlag „im Auto zeigt spiel_bilder.js keine Hand“.
- `docs/plan/entscheidungen.md` 10.12., 01:49: „Fehler Lenkrad doppelt in der Ich-Sicht → F2“.
- `docs/plan/erfahrungen.md` Abschnitt 3 und 16 (Stand ed84029117f9): Innenraum mit eigenen Händen; Hände je Waffe zu Fuß.
- `docs/plan/verkehr.md` „Quellen-Abgleich Fahren“, Nachtrag 10.12. (Abgleich dieses Laufs).
- Regeln: CLAUDE.md Regel 3 (Okay), `arbeitsregeln.md` (F56 Prüfer nicht lockern), `strang-lauf.md` 3b/7.

## Annahmen (vor dem Bau an den Daten/dem Code geprüft)
1. Das Cockpit zeichnet das Lenkrad in jedem Bild, auch tagsüber (`lit` ruft die Zeichnung bei Nacht < 0,05 direkt auf, Z. 52) – geprüft im Code; LW2 misst es zusätzlich je Bild.
2. Im Motor ist `CK === window.K3.Cockpit` (`welt_motor.html` Z. 544) – darum wirkt das Umwickeln von `K3.Cockpit.Ego.cockpit` im Test auf den echten Aufruf (`CK.Ego.cockpit(...)`, Z. 578) – geprüft im Code.
3. `#armaturen` ist in Sicht 2 aus (Z. 579) – geprüft im Code; LW2 misst es.
4. Nur `spiel_bilder.js` legt ein Lenkrad-Bild außerhalb des Cockpits (`grep lenkrad` über `tools/karte3/`, `src/k3/`: nur spiel_bilder.js, spiel_bilder_vorbereiten.py, cockpit.js, welt3.py) – geprüft.

## 6. Ergebnis (10.12., 03:1x)
- Ausgangswert (AKTUELL c989ee33f02e): LW2 rot, 2 Lenkräder je Bild. Jetzt (Hauptfassung c1c4eda025b5): LW1–LW3 grün, 1 Lenkrad je Bild. Gegenprobe (a64d9ecf1c9f, dieselben Schalter + F2_GEGENPROBE=1): LW2 rot. B5 grün. Ladetest ok. Belege `art/karte3/f2/`.
- Zweiter Prüfer: Fix ohne Befund; 4 Befunde an Test und Belegen (Gegenprobe-Bau, Sprung über die Listenstelle, B5 lockerer, `#ego` unsichtbar zählte mit) – alle behoben und neu gemessen.
- Sprungpunkt „Test: Fahren – Ich-Sicht (ein Lenkrad)“ (Neu zum Testen). Das Bild `hand_lenkrad` bleibt in den Daten, ungenutzt (Entfernen nur nach Rückfrage).
