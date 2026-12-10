# Fahren-Hänger und Suche nach unnötigem Code (Auftrag 2026-12-10-1235-codesuche-fahren)

Stand 10.12.2026, Hauptfassung `dist/der-block-spiel-raster-stadt.html` (sha1 ed8f3ce51da4, Zweig `claude/project-thread-u7fbq2`, 34134a8b). Nur gemessen, nichts geändert. Messwerkzeuge (nicht im Repository): `/tmp/fahr/fahren-mess.cjs` (Kopie von `test/k3-fahren-welt.cjs` mit Protokoll), `/tmp/fahr/park.cjs`, `/tmp/fsl/abdeckung.cjs`.

## 1. „Fahren: Wagen hängt“ – Ursache nachgewiesen
Die 5 Hänger sind **Totalschaden mit Motor aus**. Der Wagen ist nicht festgefahren. Die Kette, je Glied gemessen:

1. **Der Test-Autopilot fährt neben der Spur** (`test/k3-fahren-welt.cjs` Z. 86–90): Auf geraden Spuren hat der Weg nur Endpunkte, bis 125 m auseinander. Nach einer Kurve zielt der Autopilot deshalb auf einen Punkt 125 m voraus und kommt nur langsam zurück auf die Spur.
   - Gemessen bei x 1608–1700: Er fährt bei y 511–513,5, die Spurmitte liegt bei 509,7. Das sind 1,5–3,5 m daneben, also im Parkstreifen.
2. **Geparkte Wagen sind für dein Auto kein Hindernis** (`tools/welt_motor.html` Z. 523 `autoImWeg` prüft nur `karren`, die fahrbaren Wagen; Z. 537 `punktFrei` nutzt nur `gang` und `autoImWeg`).
   - Gemessen: Der Wagen fährt mit 11 m/s (40 km/h) ungebremst durch sechs geparkte Wagen hintereinander (B3225, B3227, B3228, B3234, B3235, B3238).
3. **Jedes Durchfahren zählt als Unfall mit der vollen eigenen Geschwindigkeit** (`src/k3/verkehrsleute.js` Z. 156: `v`). Bei fahrenden Wagen zählt dagegen die Differenz der Geschwindigkeiten (Z. 144: `dv`).
   - Schaden je geparktem Wagen: 0,15 × 11² × Massenfaktor ≈ 18 % (`src/k3/schaden.js` Z. 12 und `treffe`). Nach 5–6 Wagen ist der Zustand bei 0.
   - Dann setzt `tools/karte3/schaden_probe.js` Z. 25 das Tempo auf 0 (Motor aus), und der Test meldet „Hänger“.
   - Gemessen: 20 Unfälle mit geparkten Wagen, jeder rund 18 %. Dazu kamen 41 kleine Wandstöße.

**Gegenprobe der Lage:** Von 3 365 belegten Parkstellen stehen 2 910 zwischen 2,0 und 2,5 m neben der nächsten Spurmitte. Sie stehen also neben der Spur, nicht darauf. Ein Wagen genau in der Spurmitte hat rund 0,45 m Luft.

**Was davon ein Spielfehler ist:** Glied 2 und 3. Im Spiel kannst du durch geparkte Autos fahren, und schon leichtes Streifen kostet so viel wie ein Frontalaufprall bei dieser Geschwindigkeit. Glied 1 ist ein Fehler im Test.

**Vorschlag (wartet auf Okay; gebaut wird, wenn die Läufe ruhen):**
- a) Geparkte Wagen werden für dein Auto zum Hindernis, wie die fahrbaren Wagen. Dann prallt man ab, statt durchzufahren.
- b) Schaden beim Streifen nach dem Aufprall quer zum Wagen, wie bei Wänden.
- c) Der Test verdichtet den Weg auf einen Punkt je Meter. Hänger meldet er getrennt nach Ursache: festgefahren oder Totalschaden.

## 2. Suche nach unnötigem Code
**Ergebnis: Es gibt wenig wirklich unnötigen Code.**

- **Laufzeit-Messung:** Laden und alle 368 Sprungpunkte, je in drei Sichten. Von 5 929 Funktionen sind 3 276 dabei nie gelaufen. Kein Modul über 3 kB bleibt ganz ungenutzt.
- Was nie lief, sind vor allem Handlungen, die nur auf Tastendruck kommen: Kaufen, Kämpfen, Speichern, Menüs. Das ist erwartet und kein toter Code.
- **Statische Suche** (Funktionen, die nirgends aufgerufen werden): 88 Treffer. Fast alle sind Schnittstellen, die die Tests benutzen, oder werden über ihren Namen aufgerufen (Speichern: `this['_lies_' + k]`).

| Fund | Größe | Beleg |
|---|---|---|
| Menü L baut alte Einträge und wirft sie sofort weg | jedes Öffnen | `tools/karte3/spiel.js` Z. 145–156 (`E.length = 0`) |
| 5 Funktionen ohne jeden Aufruf (auch nicht in Tests): `art_in`, `angebote_machbar` (Aktionen), `in_naehe` (Benannte), `zumLaden` (Vorführung), `loesche` (Karten-Kern) | klein | Suche über Spieldatei, `src/`, `tools/karte3/`, `test/` |
| 7 Bilder des Welt-Kits nie gezeichnet (`f_altbau`, `f_platte`, `ri_tuer`, `l_schau3`, `l_tuer3`, `l_schau10`, `l_tuer10`) | 0,8 MB | Bildmessung 09.12. (Tag, Sicht oben und Schulter) |
| 43 von 64 Welt-Tests prüfen ohne Angabe alte Probe-Dateien statt der Hauptfassung | – | `docs/plan/bauzettel-abspecken.md` |

**Kein unnötiger Code, aber Entwickler-Werkzeug in der Spieldatei:** Vorführung (62 kB), Gesamtwelt mit Messen (64 kB) und die Sprungpunkte „Test: …“. Die `*_probe.js`-Schichten heißen zwar „Probe“, verbinden aber die Kerne mit der Welt. Zum Beispiel stellt `schaden_probe.js` den Motor aus. Sie sind also nötig.

Ob die Entwickler-Werkzeuge in eine eigene Entwickler-Fassung ausgelagert werden, ist eine Entscheidung für später.
