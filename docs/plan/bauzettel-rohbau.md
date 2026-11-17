# Bauzettel: Rohbau der ganzen Karte (13.11.2026; Lieferung 1a gebaut 1:40)

> **Karte 2 – nur noch Erfahrung (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Rohbau der Welt auf Karte 2. Für Karte 3 gilt: `uebergabe.md`, `stadtbau-regeln.md`, `viertel-karte3.md`; Verzeichnis: `LIESMICH.md`.

**Status: Lieferung 1a freigegeben am 13.11., 0:49 („Ja“) und gebaut – Ergebnis in Abschnitt 9. Lieferung 1b steht aus.** Grundlage: `weltaufbau.md` Fassung 2, E1–E7 angenommen am 13.11., 0:43 („Bin mit allem einverstanden“, Rohbau zuerst: „Ja“).

## 1. Was ich vorher nachgesehen habe
| Frage | Befund |
|---|---|
| Woraus entsteht der Boden? | Höhenraster 192 × 192 Punkte (alle 12 m) und Flächenraster 768 × 768 Felder (je 3 m: Fahrbahn, Gehweg, Wiese, Wasser, Hof, Sand). Beides liegt vollständig in der Karte. |
| Woraus entstehen die Straßen? | Zwei Quellen: das Flächenraster (genau das, worauf Prüfer und Verkehr rechnen) und 356 Straßenlinien mit Breite und Gehwegbreite (`vec.edges`). |
| Häuser | 1.294 Grundrisse; 1.292 davon sind einfache Vierecke, 2 haben 14 Ecken. Jedes hat Geschosse, Höhe, Fußbodenhöhe, Dachfarbe. 1.145 stehen schräg. |
| Brücken, Unterführungen | 5 Brücken und 3 Unterführungen, als Straßenstücke mit eigenem Höhenverlauf. |
| Bahn | Fernbahn als Damm-Stücke in der Häuserliste; Hochbahn am Kai als Linie mit Breite 4,6 Feldern und zwei Bahnhöfen. |
| Was kann der Motor der Probe? | Drei Kameras, Gliederpuppe, Laufen, Springen, Kollision an Vielecken und Kreisen, Lastprobe. **Er kennt keine Höhe (flacher Boden) und kein Fahren.** |
| Quellen-Check | Für die Karte meldet er zwei geänderte Docs (`kartenregeln.md`, `architektur.md`). Ein System „weltaufbau“ gibt es im Register noch nicht. |

**Berichtigung:** In `weltaufbau.md` und in der Antwort von 0:34 stand, man könne im Rohbau „die ganze Stadt abfahren“. Das stimmt nicht: Fahren gibt es im neuen Motor noch nicht. Es ist eine Mechanik und bekommt einen eigenen Bauzettel.

## 2. Was gebaut wird
Zwei Lieferungen, damit das Schwierige das Einfache nicht aufhält.

**Lieferung 1a – Boden, Straßen, Häuser, zu Fuß**
- Neues Werkzeug und neue Motor-Datei, Ergebnis `dist/der-block-rohbau.html`. Die Probe-Straße bleibt unverändert stehen (E1).
- **Boden mit Höhe** aus dem Höhenraster; **eine** Höhenfunktion für Boden, Häuser, Figur und Kameras.
- **Flächen in schlichten Papierfarben** aus dem Flächenraster: Fahrbahn, Gehweg, Wiese, Hof, Sand, Wasser. Keine Bilder.
- **Alle 1.294 Häuser als schlichte Körper:** Grundriss, Höhe, Fußbodenhöhe aus der Karte, Dach in der Dachfarbe, Wände in einem Ton je Bauart, Sockel bis zum Boden.
- **Kollision** an allen Häusern; Wasser und Kartenrand begrenzen.
- **Figur und Kameras** aus der Probe: Raucher als Gliederpuppe, von oben, Schulter, Brust; Laufen, Rennen, einfaches Springen.
- **Start am Bahnhofsvorplatz.** Ziel ist das Tor am Kesselhaus.
- **Entwickler-Hilfen** (keine Spielmechanik): Schnelllauf, Sprungpunkte zu den sieben Vierteln, zum Bahnhof und zum Kesselhaus, Anzeige von Ort, Viertel und Höhe.
- **Anzeige der Messwerte:** Bildrate, Zeit je Bild, Dreiecke, Dateigröße, Ladezeit.

**Lieferung 1b – Bauwerke**
- 5 Brücken als Fahrbahn über dem Gelände, 3 Unterführungen, Bahndamm, Hochbahn-Viadukt am Kai als schlichte Körper; darunter durchgehen können.

## 3. Was nicht gebaut wird
Keine neuen Bilder. Keine Bäume, Laternen, Möbel, Zäune, Schilder. Kein Verkehr, keine Passanten, **kein Fahren**. Keine Innenräume, keine Läden, keine Nacht, kein Ton. Kein Karo. Keine Änderung an der Karte. Kein Nachladen einzelner Kacheln (alles wird auf einmal geladen; die Daten sind aber je Kachel geordnet).

## 4. Bilder
0.

## 5. Grenzen und Risiken
1. **Treppenkanten an schrägen Straßen:** Aus dem Flächenraster entstehen an schrägen und geschwungenen Straßen Stufen von 3 m. Glatte Straßenränder aus den Straßenlinien wären schöner, sind aber ein eigener Schritt (Einkleiden) – sonst stimmen Bild und Kollision nicht mehr mit dem überein, worauf der Verkehr rechnet. **Im Rohbau bleiben die Stufen sichtbar.**
2. **Höhe ist neu im Motor.** Figur, Kameras und Kollision rechnen bisher flach. Das ist der eigentliche Aufwand von 1a und die wahrscheinlichste Fehlerquelle (schwebende Füße, Kamera im Hang).
3. **Häuser am Hang:** 1.145 Häuser stehen schräg zum Raster, manche am Hang. Ob Sockel und Fußbodenhöhe überall sauber aussehen, zeigt erst das Ergebnis; ich prüfe es rechnerisch für alle Häuser.
4. **Unterführungen und Viadukt (1b):** Wie die Karte den Durchgang unter dem Damm abbildet, habe ich noch nicht nachgesehen. Deshalb getrennt.
5. **Kahl:** Der Rohbau sieht nach Pappmodell aus. Er zeigt Wege, Größen, Höhen und Blickachsen – nicht den Stil.
6. **Zu Fuß ist die Stadt groß:** 2,3 km Kantenlänge, im Gehtempo über 20 Minuten quer durch. Deshalb Schnelllauf und Sprungpunkte.
7. **Tests hier laufen ohne Grafikkarte.** Ob es flüssig läuft und richtig aussieht, kann nur der Projektinhaber auf seinem Rechner sehen.
8. **Kesselhaus:** steht als schlichter Körper mit dem Schornstein dort, wo die Karte ihn heute hat (siehe Abschnitt 8).

## 6. Woran „fertig“ gemessen wird
**1a**
1. Die Datei lädt ohne Fehlermeldung; alle drei Kameras zeigen ein Bild.
2. Ein automatischer Lauf vom Bahnhofsvorplatz zum Tor am Kesselhaus kommt an, ohne hängen zu bleiben.
3. Für alle 1.294 Häuser gerechnet: keins schwebt über dem Boden, keins steckt tiefer als die Sockelregel erlaubt.
4. Stichprobe über alle Fahrbahn- und Gehwegfelder: begehbar, keine unsichtbare Wand.
5. Bilder aus allen sieben Vierteln in allen drei Kameras, vom Projektinhaber angesehen.
6. Messwerte vom Rechner des Projektinhabers notiert.
**1b:** Unter jeder Brücke, durch jede Unterführung und unter dem Viadukt kommt der automatische Lauf durch.

## 7. Fehlerliste – was für diesen Schritt gilt
- **F8** (Mechanik ungefragt eingebaut): Schnelllauf und Sprungpunkte sind Entwickler-Hilfen und so beschriftet; sonst nichts Neues.
- **F16** (voreilig): Abschnitt 1 nennt, was nachgesehen ist; Abschnitt 5 nennt, was nicht.
- **F17** (Zahl ohne Bild): jede Prüfzahl wird gegen ein Bild der Karte gehalten.
- **F13/F14:** Lieferung über das Pack-Werkzeug; Docs neu fassen statt anhängen.
- **„Eine Probe ist kein Beweis“:** Der Rohbau gilt erst nach dem Blick des Projektinhabers als bestanden.

## 8. Vor dem Bauen noch zu klären
1. **Kesselhaus und Turm** (Meldung 13.11., 0:43: „sieht noch nicht ganz richtig aus und der Turm ist falsch platziert“). Nachgesehen:
   - In der Karte steht der Schornstein **frei, 3,6 m westlich neben der Giebelwand**. Auf dem Foto der Rückseite steht er **direkt am Gebäude**, in der Ecke neben der Außentreppe.
   - Die Karte führt das Haus mit **9,6 m Höhe** und „Backstein“; das Architektur-Doc sagt **12 bis 14 m** und **weißer Rauputz**.
   - Das Bild des Kesselhauses in der Probe stammt aus dem alten Stil.
   **Frage:** Ist das gemeint? Wo genau soll der Turm stehen – an der Rückseite in der Ecke wie auf dem Foto? Und was stimmt am Haus sonst nicht (Form, Höhe, Farbe)?
   Die Lage ist ein Eintrag der Karte und käme in die nächste Kartenrunde; das Aussehen kommt mit dem Einkleiden des Werks.
2. **Quellen:** System „weltaufbau“ im Register anlegen; `kartenregeln.md` und `architektur.md` lesen und abgleichen. Mache ich nach dem Okay als Erstes.

## 9. Ergebnis Lieferung 1a (13.11.2026, 1:40)
**Datei:** `dist/der-block-rohbau.html` (1,8 MB). Werkzeug `tools/welt_bau.py`, Motor `tools/welt_motor.html`. Die Probe-Straße ist unverändert.

| Abnahmepunkt | Ergebnis | Wie geprüft |
|---|---|---|
| 1 Lädt ohne Fehler, drei Kameras | erfüllt | Testlauf im Browser ohne Grafikkarte: keine Fehlermeldung, alle drei Sichten zeigen ein Bild |
| 2 Automatischer Lauf Bahnhof → Tor | erfüllt | 881 m in 70 Sekunden Spielzeit, angekommen, nicht hängen geblieben (`test/rohbau-abnahme.cjs`) |
| 3 Kein Haus schwebt oder steckt | erfüllt | für alle 1.294 gerechnet: Boden nirgends mehr als 0,59 m über dem Fußboden; Sockel im Median 0,46 m; über 3 m nur 13 Stücke, alle Bahndamm (bis 11,7 m über Senken – gehört zu 1b) |
| 4 Fahrbahn und Gehweg begehbar | erfüllt | alle 122.876 Felder geprüft, keins blockiert; Gegenprobe: ein Punkt im Kesselhaus ist blockiert |
| 5 Bilder aus allen Vierteln in drei Kameras | liegt vor, **Blick des Projektinhabers steht aus** | `art/welt/pruef/rohbau_*.png` |
| 6 Messwerte vom Rechner des Projektinhabers | **steht aus** | Anzeige oben rechts im Rohbau |

**Was beim Bauen aufgefallen ist**
- **Brücken hängen durch:** Auf den fünf Brücken liegt der Boden auf Wasserhöhe (das Gelände kennt dort nur das Tal). Man kann hinüber, läuft aber durch die Senke. Wird mit 1b zur Brücke.
- ~~Bahndamm ist dicht …~~ **Berichtigt am 13.11. (Fehler F17/F16, nicht nachgesehen):** Der Damm war nie dicht. Die Karte hat an Westachse, Achse und Wallstraße Lücken im Damm (42–45 m breit), Bahnhof und Platte waren schon in 1a zu Fuß verbunden. Es fehlte nur die Bahnbrücke über den Lücken – der Damm sah wie abgeschnitten aus.
- **Das Viertel-Raster der Karte ist grob:** Die Anzeige nennt am Tor des Kesselhauses „Kanalviertel“ und am Sprungpunkt Werk „Feld“. Das ist kein Fehler des Rohbaus, sondern steht so in der Karte (Raster zu 16 Feldern). Vormerken für die nächste Kartenrunde.
- **Von oben verdecken hohe Häuser die Figur nicht, aber die Sicht ist perspektivisch:** Häuser kippen zum Bildrand. Ab 95 m Kamerahöhe zeigt ein roter Punkt die Figur.
- **Flächen haben Stufen** von 3 m (wie angekündigt); die Flächenfarben sind bewusst schlicht.
- **Sprungpunkte der Viertel** liegen am Gehweg nahe der Mitte der Häuser des Viertels und schauen in die freieste Richtung; es sind keine besonderen Orte.

**Nicht geprüft:** Aussehen und Bildrate auf echter Grafikkarte; Schulterkamera in engen Höfen; Verhalten am Kartenrand.


## 10. Ergebnis Lieferung 1b (13.11.2026)

Okay des Projektinhabers: „5. yes“ (13.11., 1:24). Messwerte von seinem Rechner zu 1a: „Alles stabil, 120 fps durchgehend, fast 90k Dreiecke“ – damit sind die Abnahmepunkte 5 und 6 von 1a erfüllt.

**Vorher nachgesehen (Abschnitt 0a)**
- Unterführungen sind in Karte 2 keine Tunnel, sondern **Lücken im Damm**: sieben breite (drei Straßen: Westachse, Achse, Wallstraße; drei Kanalarme, ein Graben) und schmale Fugen zwischen den 48 Damm-Stücken.
- **Gleishöhen stehen nicht in der Karte.** Sie werden wie im Generator gerechnet (`tools/karte2_stufe1.py`, `tools/stadt_derblock2.py`): Fernbahn 6,0 m über Gelände, höchstens 1,5 % Steigung, über Straßen mindestens 4,7 m licht; Hochbahn 6,5 m über Gelände, höchstens 4 %.
- Straßenbrücken haben ihren Höhenverlauf in der Karte (`netz.kanten[].z`, alle 4 Felder).

**Gebaut**
| Bauwerk | Was | Zahlen |
|---|---|---|
| Fernbahn | Damm auf Gleishöhe statt 3,2 m Platzhalter; Bahnbrücke über allen Lücken | Durchfahrten licht: Westachse 4,7 m, Achse 4,7 m, Wallstraße 5,6 m |
| Hochbahn | Fahrbahnplatte 13,8 m breit (Kartenwert) auf Stützenpaaren; keine Stütze auf Fahrbahn, Gehweg, Wasser, Haus, Brücke | 482 Stützen, 102 weggelassen, licht mindestens 4,9 m |
| Straßenbrücken | fünf Brücken als Platte auf der Höhe aus der Karte; man läuft oben, darunter bleibt das Tal begehbar | Ring 264 m, Kaistraße 51 m und 33 m, Schräge 114 m, Kanalbrücke 51 m |
| Lauf-Regel | Die Figur bleibt auf ihrer Ebene: wer unten läuft, bleibt unten; oben hält die Brückenkante wie ein Geländer (kein Sturz) | – |
| Entwickler-Hilfe | zweiter Autolauf Bahnhof → Platte | – |

**Geprüft (hier, ohne Grafikkarte)**
| Punkt | Ergebnis | Beleg |
|---|---|---|
| Seite lädt ohne Fehler | ja | `test/rohbau-1b.cjs` |
| alle Fahrbahn-, Gehweg- und Brückenfelder frei (keine Stütze, kein Körper im Weg) | 123.793 Felder, 0 blockiert | `test/rohbau-1b.cjs` |
| Autolauf Bahnhof → Tor am Kesselhaus | angekommen | `test/rohbau-1b.cjs` |
| Autolauf Bahnhof → Platte (durch die Unterführung) | angekommen | `test/rohbau-1b.cjs` |
| Ringbrücke längs: keine Stufe über 0,3 m; quer: Halt an der Kante; unten quer durch: bleibt unten | 0,29 m; ±6 m; ja | `test/rohbau-bruecke.cjs` |
| Bilder | Durchfahrten, Hochbahn, Ringbrücke, ganze Karte | `art/welt/pruef/rohbau_1b_*.png` |

**Fehler beim Bauen:** Im Motor hieß die neue Höhenfunktion wie der Bodenpuffer (`boden`) – die Seite lud nicht, ohne Meldung. Gefunden über die Fehlerausgabe des Browsers, umbenannt (`bodenY`).

**Aufgefallen – steht so in der Karte, nicht geändert**
- **Der Kanal liegt im Norden in einem rund 35 m tiefen Tal** (Gelände an der Platte 37 m, Kanal 0 m). Die Ringbrücke steht dort 23–30 m über dem Grund. Ob das so gewollt ist, gehört in die Kartenrunde.
- Unter den Brücken sind die Felder in der Karte „Fahrbahn“ (die Karte ist flach gemalt); der Rohbau zeigt dort unten deshalb einen grauen Streifen im Tal.
- Brücken und Hochbahn haben **kein Geländer als Körper**, nur die Lauf-Regel. Stützen der Straßenbrücken fehlen (die Karte nennt keine).

**Nicht geprüft:** Aussehen und Bildrate auf echter Grafikkarte; Hochbahn dort, wo sie über Häuser läuft (ein Bahnpunkt liegt auf einem Haus); Ufer unter den Brücken; Schulterkamera unter der Hochbahn; die Kaistraßen-Brücken, die Schräge und die Kanalbrücke nur über den Felder-Test, nicht einzeln begangen.

**Nachtrag 13.11., 1:52 – Test-Sprungpunkte** (Wunsch: „mach mir bitte teleports zu den orten die ich testen soll“): zehn Knöpfe „Test: …“ in der Leiste rechts – auf jede der fünf Brücken, unter die Ringbrücke, vor die drei Durchfahrten, unter die Hochbahn. Geprüft: alle zehn landen auf freiem Boden auf der richtigen Ebene (`art/welt/pruef/rohbau_1b_testpunkte.png`). Entwickler-Hilfe, keine Spielmechanik.
