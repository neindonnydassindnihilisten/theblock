# THE BLOCK – Fahrplan (Fassung 1, 13.11.2026, morgens) – Stand und die nächsten Schritte

> **Nachtrag 13.11., 11:45:** Schritt 1 (dein Blick) ist erfolgt: läuft stabil; Mängel und Ursachen in `systemcheck.md`. Vor den Schritten 2 bis 12 steht jetzt der Überblick `systeme.md` mit dem Vorschlag: erst die Karte fertig lesen (`bauzettel-welt-liest-karte.md`, deckt Schritt 2 und Teile von 6 ab), dann das Fundament des Motors und die Grundbausteine, dann Systeme. Die Schritte 3, 4, 7, 8 (Einkleiden) können daneben laufen; 5, 9, 10 (Fahren fertig, Spielanfang, Bevölkerung) warten auf das Fundament. Schritt 6: Die Mauer am Werk wird geschlossen (Entscheidung 10:51), keine Mauerreste.

Anlass: „refresh alles und check den plan durch … Ist unser Plan detailliert genug?“ (13.11., 2:51).
Gelesen dafür: `gesamtplan.md` Abschnitt 5 (Phasen), `weltaufbau.md` Abschnitte 8 und 9, `arbeitsregeln.md`, `entscheidungen.md` ab 12.11. abends, `bauzettel-rohbau.md`, `bauzettel-kartenrunde1.md`. **Nicht neu gelesen:** `bildplan.md`, `bevoelkerung.md`, `npc-system.md`, `verkehr.md` (nur die Stellen zum Rechenkern), `architektur.md` (nur Kesselhaus).

## 1. Antwort: Ist der Plan detailliert genug?
**Für die Richtung ja, für die Arbeit nein.**
- Der Gesamtplan nennt 13 Phasen mit je einer Abnahme. Das reicht, um zu wissen, wohin es geht.
- Er ist aber vom 11.11. und kennt drei Dinge nicht: den finalen Stil (12.11.), den neuen Motor mit der ganzen Karte (13.11.) und das Welt-Kit (heute Nacht). Phase 1b („Stil-Anker je Bausatz, dann Teile“) und Phase 2 sind dadurch überholt.
- Unterhalb der Phasen fehlten Schritte mit Umfang, Bilderzahl und Messlatte. Die stehen jetzt in Abschnitt 3 – für die nächsten zwölf Schritte, nicht für alles. Weiter voraus zu planen lohnt nicht, weil jeder Blick ins Spiel die Reihenfolge ändert.
- Heute Nacht wurde aus den Phasen 4 und 5 vorgezogen (Verkehr, Passanten als Platzhalter). Das war gewollt („alles“), ist aber **kein Ersatz** für diese Phasen.

## 2. Wo wir stehen
| Baustein | Stand | Datei / Beleg |
|---|---|---|
| Karte 2 | Entwurf 13 gesperrt (Kesselhaus neu, zwei Hafenkneipen) | `presets/der-block-v82-entwurf13` |
| Motor: ganze Karte, Höhe, Kollision, drei Kameras, Figur | steht, 1a/1b abgenommen | `tools/welt_motor.html` |
| Brücken, Durchfahrten, Hochbahn, zwei Ebenen | steht | `bauzettel-rohbau.md` 10 |
| Dächer nach Bauart | steht, nicht abgenommen | `bauzettel-kartenrunde1.md` 9 |
| Welt-Kit (15 Bilder, ganze Stadt eingekleidet) | steht, **nicht abgenommen** | `bauzettel-nacht.md` 3 |
| Fahren | Grundform, nicht abgenommen | `bauzettel-nacht.md` 4 |
| Verkehr in der Welt | Rechenkern läuft, Autos als Kästen | `bauzettel-nacht.md` 5 |
| Passanten | Platzhalter | `bauzettel-nacht.md` 6 |
| Karo | Probe liegt vor; entschieden: vorerst ohne (C1 später möglich, kostet keine Bilder) | `dist/der-block-karoprobe.html` |
| Figuren, Editor | ruhen | `bildpipeline.md` |
| Altes Spiel V55 | unberührt, online | Artifact |

## 3. Die nächsten Schritte
Reihenfolge ist ein Vorschlag. Jeder Schritt bekommt vor dem Bauen wieder seinen Bauzettel und ein Okay (die Ausnahme der Nacht ist vorbei).
| Nr. | Schritt | Umfang | fal-Bilder | Fertig, wenn | Hängt an |
|---|---|---|---|---|---|
| 1 | **Abnahme der Nacht** auf echter Grafikkarte | Projektinhaber spielt; ich behebe, was auffällt | 0 | Welt, Fahren, Verkehr laufen flüssig; Liste der Mängel steht | – |
| 2 | **Straße lesbar machen** | Bordstein als Kante, Mittellinie, Haltelinien, Zebrastreifen aus dem Netz; Feldstufen an schrägen Straßen glätten (Straßenflächen aus den Linien der Karte statt aus Feldern) | 0–2 | keine Treppen an schrägen Straßen; Markierungen stimmen mit den Spuren des Verkehrs überein | 1 |
| 3 | **Eingänge und Läden** | Tür dort, wo die Karte den Eingang hat; 89 Läden: Ladenfront im Erdgeschoss „wie in echt“ (Kiosk, Bäcker, Kneipe …), Schild mit eigener Marke | je Ladenart 1 Front: rund 14 | jede Tür der Karte ist eine Tür im Bild; jeder Laden von der Straße erkennbar | 1 |
| 4 | **Autos gezeichnet** | je Wagenklasse ein Blatt (Seite, Front, Heck, oben) nach echten Modellen der Zeit, ohne Logos; Kasten wird Papiermodell | 8–10 | Verkehr und eigene Autos sind erkennbar Autos von 1996 | 1 |
| 5 | **Fahren fertig** | Gänge wie im alten Spiel (R, 1, 2, 3)?, Schaden, Neigung am Hang, fremde Autos nehmen, Innenraum in der Brust-Sicht | 2–4 | Fahrt Bahnhof → Kesselhaus → Hafen ohne Hänger; Messung der Fahrwerte | 4 |
| 6 | **Grün und Zäune** | Bäume, Hecken, Zäune, Mauern nach `zaeune-durchgaenge.md`; Mauerreste am Werk | 4–6 | Höfe sind Höfe; Sperren und Durchgänge wie in der Studie | 2 |
| 7 | **Kesselhaus als Einzelstück** | vier Seiten, Dach, Außentreppe mit Kollision, Schornstein, Tor | 6–8 | sieht aus wie auf den Fotos; man kommt die Treppe hoch | 1 |
| 8 | **Die Platte als erstes fertiges Viertel** | Abnahmeliste aus `weltaufbau.md` 8: Möbel, Müll, Spielplatz, Garagenhof, Kaufhalle, Haltestellen | 15–25 | alle zehn Punkte der Abnahmeliste | 3, 6 |
| 9 | **Weg Bahnhof → Kesselhaus** als Spielanfang | Ankunft, erster Weg, erste Begegnungen (Geschichte) | 5–10 | der Anfang ist spielbar, ohne Sprungpunkt | 5, 7 |
| 10 | **Bevölkerung echt** (Phase 5) | Typen je Zone, Ziele, Straße überqueren, Tageszeit | 8 Typen-Blätter | Messlatte 3 und 4 des Gesamtplans | 8 |
| 11 | **Uhrzeit und Licht** | Tag, Abend, Nacht; Fensterlicht; Laternen | je Fassade 1 Nachtfassung: 6 | Nacht sieht aus wie Referenzbild 4 | 3 |
| 12 | **Übrige Viertel** | Werk, Hafen, Kanalviertel, Ostkreuz, Feld, Mitte zuletzt | je 10–20 | Abnahmeliste je Viertel | 8 |

## 4. Was im Gesamtplan zu ändern ist (Stand je Phase und Abschnitte 2, 4, 6 am 13.11., 11:30 nachgeführt; neue Reihenfolge noch nicht)
- Phase 1b und 2 neu fassen: Welt-Kit zuerst, Einzelstücke danach; die Stil-Anker je Bausatz entfallen als eigener Schritt.
- Phase 4 und 5: vermerken, was als Platzhalter schon läuft.
- Abschnitt 2 (Grundentscheidungen): Stil, Ort und Jahr, Karo vorerst ohne.
Das mache ich, sobald die Reihenfolge in Abschnitt 3 bestätigt ist – sonst schreibe ich den Plan zweimal um.

## 5. Risiken, die ich sehe
- **Wiederholung:** 6 Fassaden für 1.296 Häuser. Aus der Ferne trägt das, aus der Nähe nicht. Abhilfe: je Bauart 2–3 Varianten (rund 12 Bilder) – erst nach deinem Blick.
- **Vorschau statt Original:** Im Spiel liegen 768-px-Bilder. Für die Brust-Sicht nah an der Wand ist das knapp.
- **Zwei Wahrheiten für die Straße:** Felder (Kollision, Bild) und Linien (Verkehr). Schritt 2 legt das zusammen; bis dahin fahren Autos des Verkehrs sauber, der Boden hat Treppen.
- **Vorgezogene Mechanik:** Fahren, Verkehr, Passanten sind ohne Verbindungsplan in den neuen Motor gekommen. Vor Schritt 5 und 10 muss `verbindungen.md` für den neuen Motor nachgezogen werden.
