# Abnahme-Bericht 2026-11-18-2243-fahren (18.11.2026)

Auftrag im Wortlaut: „OK, INTERESSANT. ich will einen zeitlupenmodus, der sich aktiviert, wenn man die leertaste drückt. nicht zu langsam, aber doch sehr hilfreich beim driften von engen kurven, er deaktiviert sich nach 3 sekunden von alleine. ich will das rückwärtsfahren (R) im automatikmodus auf die taste S – Auswahl: 1. Halbe Geschwindigkeit 2. Ab 30 km/h, dann 3 s Pause 3. Weich + kleine Anzeige 4. Wie GTA"

**3 erfüllt · 0 teilweise · 0 offen · 0 nicht möglich · Fehler im Check: 0**

| Nr. | Anforderung | Stand | Beleg oder was fehlt |
|---|---|---|---|
| 1 | Prüfung zuerst: test/k3-automatik.cjs (S → rückwärts im Stand, W → vorwärts, Bremsen vorher) und test/k3-zeitlupe-welt.cjs (Auslösen ab 30 km/h, 50 %, weich, 3 s, Pause, Anzeige), Ausgangswert | ✔ erfüllt | AUTOMATIK: 1 nicht bestanden – A1 rückwärts mit S; ZEITLUPE: 3 nicht bestanden – Z1 halbe Geschwindigkeit, Z3 Anzeige, Z4 Pause |
| 2 | Automatik rückwärts in src/k3/fahren.js; Zeitlupe im Motor (tools/welt_motor.html); Prüfungen grün, übrige Fahrprüfungen grün | ✔ erfüllt | AUTOMATIK: ok; ZEITLUPE: ok; DRIFT: ok |
| 3 | Probedatei Fassung 8 aktualisiert; Welt-, Ecken-, Wagenwahl-, Cockpit-, Ladetest | ✔ erfüllt | ECKE WELT: ok; 1 |

## Daueranforderungen
| Regel | | Beleg |
|---|---|---|
| Quellen-Check bestanden | ✔ | Quellen-Check bestanden. |
| Kartenprüfer Karte 2 ohne Fehler | ✔ | 48 Regeln geprüft · 0 passen nicht |
| Spurnetz-Prüfregeln ohne Fehler | ✔ | S19  Hinweis      Spurverteilung: 55–65 % 1 + 1, 15–25 % 2 + 2, 15–25 % Einbahn (Hinweis): 1+1 58 % · 2+2 24 % · einbahn 18 % |
| Altes Spiel eingefroren (alt/ unverändert seit der Trennung) | ✔ | alt unverändert |
| Neue Seite hängt nicht am alten Spiel | ✔ | ENDE |
| Verkehr 2: Messlatte (0 Zusammenstöße, nichts im Bild erzeugt oder entfernt, niemand wartet über 2 Minuten) | ✔ | Fraktionen (Anteil an allen erzeugten Autos je Ort): Mitte: Kiezgrößen 12 %, Polizei 3 % · Platte: Kiezgrößen 9 %, Polizei 3 % · Ostkreuz: Polizei 3 % · Kai: Hafenleute 18 %, Polizei 3 % · Kanalvierte |
| Keine fremden Spieldaten im Projekt | ✔ | ENDE |
| Entscheidungsliste nachgezogen (heute) | ✔ | 8 |
| Startbefehl für das System des Auftrags (tools/start.py, Quellen-Check) | ✔ | ok – Start für „generator“ um 2026-11-18 22:46, Quellen-Check bestanden |
| Uhrzeiten der Entscheidungsliste (nicht in der Zukunft, aufsteigend; F25) | ✔ | ok – Uhrzeiten stimmen |
| Neue Bauzettel mit „## Quellen“ und „## Annahmen“ | ✔ | ok – neue Bauzettel haben Quellen und Annahmen |
| Jede Bauregel nennt ihr Vorbild (SB, stadtbau-regeln.md) | ✔ | ok – jede Bauregel nennt ihr Vorbild (17 SB-Regeln) |
| Lesenachweis: Zitat und Regel je Doc der Leseliste | ✔ | ok – Auftrag 2026-11-18-2243-fahren braucht keinen Lesenachweis |
| Erst Probe, dann Stadt (Probe, zweiter Prüfer vor dem Bau, Okay) | ✔ | ok – Auftrag 2026-11-18-2243-fahren ohne neue Bauregel |
| Übergabe nach jeder Lieferung mit den fünf wichtigsten Regeln | ✔ | ok – Auftrag 2026-11-18-2243-fahren ist keine Lieferung |
| Übergabe vollständig (Pfade, Fehlerliste, Aufträge von heute) | ✔ | ok – Übergabe vollständig |
| Okay-Sperre | ✔ | Okay belegt: „OK, INTERESSANT. ich will einen zeitlupenmodus, der sich akt“ (18.11.2026, 22:45) für 9 gesperrte Dateien |
