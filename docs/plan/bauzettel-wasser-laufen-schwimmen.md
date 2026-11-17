# Bauzettel: Im flachen Wasser laufen, im tiefen schwimmen – zum Okay

Stand 17.11.2026 · Auftrag 2026-11-17-1231 (Wunsch 12:10: „Laufen im flachen Wasser, ansonsten schwimmen“; Okay zum Bauzettel 12:31 „einverstanden mit allem“) · **nichts gebaut**

## Warum
- Heute ist jedes Wasserfeld gesperrt (`tools/welt_motor.html` Z. 266 `frei()`: Feldart 4 = nicht begehbar; Z. 78 `gang()`: Wasser trägt nur auf einer Brückenplatte). Schwimmen gibt es nicht.
- Seit dem glatten Ufer (Auftrag 1136/1231) liegt der sichtbare Rand am Wasser-Vieleck, das Sperren aber an den 3-m-Feldern: bis 1,8 m „unsichtbare Wand“ oder Wasser, durch das man läuft (zweiter Prüfer 1136, Befund 1).

## Vorher gemeinsam klären (Ideen-Durchgang, `erfahrungen.md` Abschnitt 2)
Aus dem alten Spiel steht dort nur: „Schwimmen: 45 s gefahrlos“ und „im Wasser kein Sprint“. Vor dem Bau Punkt für Punkt:
1. **Was passiert nach 45 s?** Leben sinkt, Figur geht unter, zurück ans Ufer gesetzt – oder schwimmen ohne Grenze?
2. **Wo darf man schwimmen?** Überall (Strom, Hafenbecken, Teich, Graben) oder nicht im Teichgraben (gemauert, 4 m Mauer)?
3. **Rauskommen:** an Böschungen überall; an Kaimauern (2,5 m über dem Wasser) nur an Treppen/Leitern – gibt es die schon, oder vorerst überall hochklettern?
4. **Tempo:** Waten langsamer als Gehen (Vorschlag 60 %), Schwimmen Vorschlag 1,2 m/s, kein Sprint.
5. **Sachen:** Was passiert mit Telefon/Geld/Waffe beim Schwimmen (später)?

**Antworten des Projektinhabers (17.11., 13:51):** „1. Untergehen 2. Ja 3. Nur Treppen und Leitern 4. Passt erstmal“
- Nach 45 s geht die Figur unter (was danach kommt – Tod, Krankenhaus – hängt an Leben/Kampf, `bewegung.md` 10, offen).
- Schwimmen überall, auch im Teichgraben.
- Kaimauern nur an Treppen und Leitern. **Folge:** In Karte 3 gibt es noch keine (geprüft 17.11., 13:55: `orte`, `koerper` ohne Treppe/Leiter). Sie müssen gesetzt werden – wo und wie viele, ist eine eigene Frage vor dem Bau. Ohne sie kommt man aus dem Graben und den Hafenbecken nicht heraus.
- Tempo wie vorgeschlagen, vorerst.
- Noch kein Okay zum Bau; Reihenfolge gegenüber dem Gamedesign offen.

## Was gebaut wird (nach Okay)
1. **Prüfung zuerst** (`tools/karte3/pruef_wasser.py` erweitert, Ausgangswert heute):
   - „Wand“: Stellen, an denen das Laufen sperrt, obwohl kein Wasser zu sehen ist (heute 455 m² laut Prüfer 1136) → Ziel 0.
   - „Laufen im Wasser“: Stellen mit Wasser, das tiefer als 0,5 m ist, auf denen man läuft → Ziel 0.
   - Gegenprobe: Grenze 0,5 m auf 5 m gestellt muss anschlagen.
2. **Laufen nach Wassertiefe statt nach Feldart:** Tiefe = Spiegel − Gelände an der Stelle (Spiegel `D.spiegel`, Gelände wie heute `hoehe()`); bis 0,5 m waten (langsamer), darüber schwimmen. Wo kein Spiegel liegt, gilt wie heute die Feldart.
3. **Schwimmen:** Figur liegt im Wasser (Kamera und Haltung tiefer), Tempo nach Punkt 4 oben, Zeitgrenze nach Punkt 1 oben, Ausstieg nach Punkt 3 oben.
4. **Gilt im ganzen Motor**, also auch für Karte 2: dort vorher prüfen, dass es nichts anders macht (Ladetest, Sturzkarte, Wege der Autoläufe); notfalls nur mit Schalter für Karte 3.
5. Sprungpunkte „Test: Wasser – …“: Teich-Ostufer (waten), Teichmitte (schwimmen), Kai Stadthafen (rauskommen).

**Nicht in diesem Zettel:** Boote, Animationen in gezeichnetem Stil, Ertrinken als Zwischenszene, Strömung.

## Grenzen und Risiken
- Tests laufen hier ohne Grafikkarte; ob es sich gut anfühlt, prüft der Projektinhaber im Spiel.
- Autos und Leute nutzen dieselbe Funktion `gang()` – sie dürfen nicht ins flache Wasser fahren (eigene Sperre für Autos).
- Motor wird mit Karte 2 geteilt (siehe Punkt 4).

## Quellen
- `docs/plan/erfahrungen.md` Abschnitt 2 (Stand 13.11.): „Schwimmen: 45 s gefahrlos“, „im Wasser kein Sprint“.
- `tools/welt_motor.html` (Stand 17.11.): Z. 78 `gang()`, Z. 266 `frei()`, Z. 326 Tempo Gehen 2,3 / Rennen 5,6 m/s.
- Zweiter Prüfer Auftrag 2026-11-17-1136, Befund 1 (unsichtbare Wand 455 m², Wasser begehbar 413 m²).

## Annahmen (an den Daten geprüft, 17.11.)
- Schwimmen fehlt im Motor: geprüft, kein Treffer „schwimm“ in `welt_motor.html`; Wasserfelder in `frei()` gesperrt.
- Wassertiefe ist aus den Daten bestimmbar: `spiegel.npy` und `hoehe.npy` liegen für Karte 3 vor; nach Auftrag 1231 trägt das Uferband am Teich und Ufer Ost Spiegel und Gelände nach dem Vieleck (geprüft mit `pruef_wasser.py --zone`: 3,6 m² Abweichung).
