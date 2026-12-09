# Bauzettel Abspecken (Vorschlag, Auftrag 2026-12-09-1808-fehlersuche) – wartet auf Okay

Wunsch 09.12., 18:08: „wenns geht mal ein bisschen code abzuspecken“. Entfernt wird nur nach Okay (Regel 6), Stufe für Stufe, je eine Lieferung.

## Was gemessen wurde (vor dem Bau, ändert nichts)
- **Spieldatei 42,1 MB:** 40,1 MB Daten (`D`), 0,9 MB Motor und Schichten. In den Daten 23,3 MB Bilder (alle schon WebP), der Rest Stadt-, Haus-, Netz- und Verkehrsdaten.
- **Bilder beim Zeichnen** (Messung `/tmp/fsl/tex.cjs`: alle 349 Sprungpunkte, Sicht oben und Schulter, bei Tag): von 190 Bildern wurden 116 gezeichnet. Von den übrigen 74 gehören die meisten zu Ego-Sicht, Händen, Cockpit, Menü und Ladenbildern; diese Teile hat die Messung nicht aufgerufen. **Klar ungenutzt** sind nur 7 Kit-Bilder (`f_altbau`, `f_platte`, `ri_tuer`, `l_schau3`, `l_tuer3`, `l_schau10`, `l_tuer10`, zusammen 0,8 MB). Ergebnis: **An der Dateigröße ist kaum etwas zu holen.**
- **Doppelter Weg im Menü L** (nachgewiesen): `tools/karte3/spiel.js`, Funktion `hierEintraege`, Z. 145–156. Erst werden die alten Einträge aus der Tabelle `AN` (Entwickler-Knöpfe der Proben) gebaut. Mit der Aktionsschicht (`MH_M=1`) wirft Z. 156 sie wieder weg: `E.length = 0; E.push(...AE)`. Der alte Weg läuft also in jeder Hauptfassung umsonst mit. Vier rote Tests hängen an ihm (SF5, C5, B4, wohl auch oepnv).
- **Tests:** 43 von 64 Welt-Tests zeigen ohne Angabe nicht auf die Hauptfassung: 39 auf alte Probe-Dateien (`dist/der-block-karte3-probe-*.html`), 4 auf den Rohbau (`dist/der-block-karte3.html`). Gegen die Hauptfassung sind 18 rot, davon 8 nur, weil sie zu einer Probe gehören (`docs/plan/fehlersuche-0912.md`, Teil A).
- **Generator:** `tools/karte3/welt3.py` (354 kB) ändert den Motor an 27 Stellen per Text-Ersetzung.

## Vorschlag in Stufen
1. **Menü L nur noch über die Aktionsschicht.** Den alten Weg in `hierEintraege` (Tabelle `AN`, `UNTERWEGS`, Laden-Knöpfe) entfernen. SF5, C5, B4 und den Fahrschein-Teil von oepnv auf die Aktionsschicht umstellen.
   - Woran fertig: Einträge im Menü L an 20 Testorten vor und nach dem Umbau gleich; SF5, C5, B4 grün; Ladetest grün.
   - Eine Lieferung, 0 Bilder.
2. **Tests aufräumen, nichts löschen.** Jeder Welt-Test bekommt eine feste Zieldatei: entweder die Hauptfassung (Prüfstand) oder „Probe-Test“, verschoben nach `test/probe/` mit einem Satz, wozu er gehört.
   - Woran fertig: Ein Sammellauf gegen die Hauptfassung zeigt nur noch echte Befunde.
3. **Ungenutzte Bilder.** Erst eine zweite Messung mit Ego-Sicht, Menüs, Auto und Nacht. Dann nur, was dann noch nie gezeichnet wird (erwartet: die 7 Kit-Bilder, rund 0,8 MB).
4. **Später, eigener Bauzettel:** die 27 Motor-Ersetzungen aus `welt3.py` als echte Stellen in den Motor übernehmen (Neubau statt Flicken). Das ist groß und berührt alles, also erst nach Stufe 1–3.

**Nicht:** Stadt- und Hausdaten, benutzte Bilder, `alt/`, die eingefrorenen Werkzeuge von Karte 2 (die stecken nicht in der Spieldatei).

## Grenzen und Risiken
- Stufe 1 und 2 liegen im Bereich von Strang M (Menü, Aktionen, Tests). Dort laufen automatische Läufe. Bauen nur in einer Pause der Läufe oder als Auftrag an Strang M, sonst gibt es Zusammenstöße.
- Was unbemerkt falsch sein kann: Ein Eintrag fehlt an einem Ort, den kein Test besucht. Messung dagegen: Einträge an allen Orten der Aktionsschicht vor und nach dem Umbau vergleichen, nicht nur an den Testorten.

## Quellen
- `CLAUDE.md` Regel 3, 6, 14 (Stand 18.11.2026): Bauzettel und Okay, Entfernen nur nach Rückfrage, erst messen.
- `docs/plan/bauzettel-aktionen-mh.md` (Strang M, M1c, 09.12.): Die Aktionsschicht ersetzt die Entwickler-Knöpfe im Menü L.
- `docs/plan/fehlersuche-0912.md` (09.12., dieser Auftrag): Testlauf gegen die Abendfassung.

## Annahmen (je Punkt an den Daten geprüft)
- Der alte Menüweg wird in der Hauptfassung verworfen: geprüft an `spiel.js` Z. 156, Bau mit `MH_M=1` (Abendfassung).
- Die Bilder sind bereits WebP: geprüft an der Spieldatei (kit 114 WebP, 17,1 MB).
- 43 Tests zeigen ohne Angabe nicht auf die Hauptfassung (39 Probe, 4 Rohbau): geprüft an den Pfaden in `test/k3-*-welt.cjs`.
