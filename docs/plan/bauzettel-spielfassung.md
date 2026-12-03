# Bauzettel: Spielfassung „abgespecktes GTA“ mit Kit-Texturen (Auftrag 2026-12-03-1353-spielfassung)

Stand 03.12.2026, 14:05. Entwurf, **noch kein Okay**.

## Ziel
Eine Spieldatei, die man 10 Minuten und länger **spielt** statt prüft. Alles, was in den letzten zwei Wochen gebaut wurde, ist in der Stadt erreichbar, ohne Entwickler-Knöpfe. Die Stadt bekommt dazu die vorhandenen Texturen im finalen Stil, damit man sich das Spiel vorstellen kann.

Antworten des Kollegen (03.12., Auswahl nach 13:55): **„Beides“** (freie Stadt und eine geführte Runde), **„Beides in einer Lieferung“** (Spiel und Optik zusammen), **„Bis zu 15, vorher fragen“** (fal-Bilder).

## Was gebaut wird
1. **Neue Spieldatei** `dist/der-block-spiel.html`. Sie baut auf der gemeinsamen Probe auf (alle Kerne der Spuren A–E, Fahren Fassung 8). Die Hauptspieldatei und die Probe-Dateien bleiben, wie sie sind.
2. **Spiel-Schicht** `tools/karte3/spiel.js` (neu). Sie ruft nur die vorhandenen Kerne auf, bringt keine neue Regel:
   - **Start als Figur** an einem festen Ort mit wenig Geld. Uhr, Verkehr und Leute laufen.
   - **Aktionstaste an Orten und Dingen.** Steht man an einem Ort, erscheint ein kurzer Hinweis („Taste: Arbeit annehmen“). Welche Taste frei ist, prüfe ich im Bau gegen die belegten Tasten des Motors.
   - Orte: Arbeit und Kurier, Autohändler, Werkstatt, Läden und Betriebe (Kauf, Überfall), Türen zu den Innenräumen, Haltestelle und Straßenbahn.
   - Dinge: Autos (einsteigen mit F, klauen), Leute (ansprechen, Nahkampf), Polizei (Fahndung steigt und fällt wie im Kern).
   - **Schlanke Anzeige** in den Zonen des UI-Systems: Geld, Uhrzeit, Fahndung, Leben, Wagenzustand, eine kleine Karte mit Punkten für die Orte.
   - **Entwickler-Fenster versteckt**, Taste U öffnet es wie bisher.
3. **Geführte Runde** (zuschaltbar, Taste oder Startfrage): eine Kette von 6–8 kleinen Aufträgen, die der Reihe nach durch die Mechaniken führt. Ungefähr so: Job annehmen → Kurierfahrt → Auto klauen → beim Händler verkaufen → Schaden in der Werkstatt richten → Laden überfallen, Polizei abhängen → in einen Innenraum. **Texte und Namen sind Platzhalter**, ihr gebt sie frei oder ändert sie (Regel 10).
4. **Stil-Check vor den Texturen:** stil.md (Fassung 2), Teil I der Bible und die neun Referenzbilder lesen. Daraus ein Stilblatt von einer Seite (Doc) an euch.
5. **Texturen aus dem Welt-Kit** (`art/welt/kit`, 15 Bilder, mit fal gemacht am 13./14.11. nach der Stilentscheidung): 6 Böden, 6 Fassaden, 2 Dächer, 1 Mauer. Der Motor kann Kit-Texturen schon (Karte 2). Für die Häuser von Karte 3 baue ich die Zuordnung neu (Bauart → Fassade, Dach, Boden).
   - **Erst Probe, dann Stadt** (Regel 18): zuerst an 5 Stellen mit Referenzbild 1 daneben, Bilder an euch. Erst nach eurem Okay kommt die ganze Stadt dran.
6. **Neue fal-Bilder** nur für Lücken, die die Probe zeigt (zum Beispiel Ladenfront, Kiosk, Schaufenster). Höchstens 15. Vorher frage ich mit Anzahl und Bildbeschreibung, höchstens drei Versuche je Bild, danach erinnere ich ans Sichern der Originale.

## Was nicht
- Keine neue Mechanik, kein neues Gleichgewicht der Zahlen. Nur offensichtlich kaputte Startwerte werden gemeldet, nicht still geändert.
- Kein Taxi-Job (wartet auf Taxizentrale im Karten-Chat), kein Heist (ruht), kein Taxilohn.
- Keine Figuren- oder Gesichtsbilder, keine Autos als Bild (die Wagen bleiben Körper wie jetzt).
- Keine endgültigen Namen, Sprüche oder Marken. Alles ist Platzhalter, bis ihr es freigebt.
- Hauptspieldatei `dist/der-block-karte3.html` bleibt byte-gleich, `alt/` bleibt unberührt, nichts geht online.

## Wie viele Bilder
- Schritt 1–5: **keine neuen fal-Bilder**. Es gibt nur Bildschirmbilder der Probe (etwa 5) zum Ansehen.
- Schritt 6: **höchstens 15 fal-Bilder**, nur nach eigener Frage mit Anzahl.

## Grenzen und Risiken
- Hier läuft alles ohne Grafikkarte (etwa 2 Bilder je Sekunde). Ich prüfe die Abläufe über Rechenschritte. Ob es sich gut spielt und flüssig läuft, seht ihr erst beim Spielen.
- Viele Kerne waren bisher nur einzeln über Knöpfe an. Zusammen im Spiel können Dinge kollidieren (zum Beispiel doppelte Buchungen oder zwei Hinweise am selben Ort). Das messe ich, siehe unten.
- Die Kit-Texturen sind für Karte 2 gemacht (Fassaden im Format 768 × 512). An großen Häusern von Karte 3 können sie sich sichtbar wiederholen. Das zeigt die Probe.
- Die Datei wird größer (heute 18,8 MB). Ich messe Größe und Ladezeit vorher und nachher.
- Zeit: Schätzung, nicht gemessen – mehrere Stunden Arbeit. Zwischenstände schicke ich, sobald sie spielbar sind.

## Was unbemerkt falsch sein kann und womit gemessen wird (Regel 14)
| Was falsch sein kann | Messung (vor dem Bau geschrieben) |
|---|---|
| Eine Aktion ruft den falschen Kern auf oder bucht doppelt | Test `test/k3-spielfassung-welt.cjs`: je Ort hinlaufen, Taste drücken, Zustand des Kerns vorher und nachher vergleichen; Gegenprobe: Aktion abgeschaltet → Test muss rot werden |
| Ein Ort hat keinen erreichbaren Eingang | Gleicher Test: Laufweg vom Start zu jedem Ort auf dem Gehwegnetz |
| Die geführte Runde bleibt hängen | Test läuft alle Schritte der Runde über Rechenschritte durch |
| Tasten kollidieren mit dem Motor | Liste aller belegten Tasten vorher; Test prüft, dass jede Spieltaste genau eine Wirkung hat |
| Anzeige überdeckt etwas | `k3-ui-welt.cjs` (U1–U7) auf der neuen Datei |
| Texturen verzerrt oder falsch zugeordnet | Probe an 5 Stellen mit Referenzbild daneben; Maßvergleich `pruef_masse.py`, Sturzkarte (Soll 0) |
| Hauptspieldatei verändert | sha1 vorher und nachher (`3af4500c…`) |
| Ladezeit oder Größe laufen weg | Ausgangswert vor dem Bau, Wert nach dem Bau |

## Woran fertig
- `dist/der-block-spiel.html` lädt ohne Fehler (Ladetest), startet ohne Entwickler-Fenster, U öffnet es.
- Jede Mechanik der Liste ist in der Stadt per Taste erreichbar. Der Test ist grün, die Gegenprobe rot.
- Die geführte Runde läuft im Test von vorne bis hinten durch.
- Texturen: Probe von euch abgenommen, danach in der ganzen Stadt. Sturzkarte 0.
- Hauptspieldatei byte-gleich. Abnahme und Regelcheck grün.
- Sprungpunkte „Test: …“ für jeden Ort und jeden Schritt der Runde, in „Neu zum Testen“ ganz oben (Regel 16).

## Quellen
- `docs/plan/stil.md`, Fassung 2 vom 12.11.2026, 23:50 (final): nur die neun Referenzbilder und Teil I der Bible gelten.
- `docs/plan/art-direction/WORLD_CREATION_BIBLE.md`, Teil I (Stand 12.11.2026).
- `docs/plan/uebergabe-ausbau.md`, Stand 02.12.2026, 20:45: alle fünf Spuren in `claude/ausbau-gesamt`, gemeinsame Probe 18,8 MB.
- `docs/plan/leitfaden.md` (13.11.2026): Kern „klarkommen und aufsteigen in einer lebendigen Stadt“.
- `docs/plan/arbeitsregeln.md`, Fassung 3: Regeln 3, 4, 10, 14, 16, 18.
- `art/welt/kit/prompts.json` (13./14.11.2026): Bildaufträge mit den Referenzbildern als Stilvorlage.

## Annahmen
- **Die Kit-Texturen sind im finalen Stil.** Geprüft am 03.12.: entstanden 13./14.11. (git), also nach der Stilentscheidung vom 12.11.; die Aufträge nennen die Referenzbilder als Stilvorlage. Ob sie wirklich passen, zeigt erst der Stil-Check.
- **Fast alle Mechaniken hängen heute nur an Knöpfen.** Geprüft am 03.12.: in den Probe-Dateien rund 270 Knöpfe, aber nur 4 eigene Tasten (P, G, F, 5). Deshalb braucht es die Spiel-Schicht.
- **Der Motor kann Kit-Texturen.** Geprüft am 03.12.: `welt_motor.html` liest `D.kit` und legt Fassaden, Dächer und Böden auf (Karte 2). Ob die Häuser von Karte 3 dieselben Felder liefern: **nicht geprüft**, deshalb neue Zuordnung im Bau.
- **F steigt ein und aus.** Geprüft am 03.12. in der Hilfe des Motors. Welche Taste für Aktionen frei ist: **nicht geprüft** (E und Q sind im Motor belegt).
