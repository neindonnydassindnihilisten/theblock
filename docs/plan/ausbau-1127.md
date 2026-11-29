# Ausbau-Läufe 27.–28.11.2026: Fragerunde, Entscheidungen, Plan

Auftrag 2026-11-27-1607. Drei Spuren in drei Zweigen, alle abgezweigt von `claude/gamedesign` (Commit mit dieser Datei). Modell der Läufe: Fable (`claude-fable-5-2`). Der Zwei-Tage-Lauf vom 25.–27.11. lief auf Opus 5.5.

**Wortlaut (27.11., 16:07):** „Nach dem Zwei-Tage Lauf würde ich bis morgen gerne mein Limit komplett ausnutzen und wieder automatisiert so effizient wie möglich auf Fable das Spiel weiter ausbauen lassen. Wie sollten wir vorgehen?“

Dieser Wortlaut und die Antworten der Fragerunde unten sind das Okay für Bau, Proben und Tests der hier genannten Systeme in den drei Zweigen. Jeder Lauf trägt seinen eigenen Auftrag in `auftraege.json` ein (Feld `okay` = Wortlaut oben, Feld `bezug` = 2026-11-27-1607).

## 1. Antworten der Fragerunde (Projektinhaber, 27.11., 16:1x–16:3x, Auswahl zum Anklicken)
### Rahmen
- Themen: „Kampf und Waffen, Offene Punkte 5.1, Verkehr und Polizeiwagen, Jobs, danach Aufstieg, Autovielfalt, Verkehrsdynamik, stelle mir noch eine detaillierte Fragerunde was noch gebaut werden könnte bzw. was noch geplant war/ist“.
- Ende des Baus: „Bis 23:00“ am 28.11. Damit das Zusammenführen noch davor fertig wird, bauen die Spuren bis 21:30; um 22:00 startet der Zusammenführ-Lauf (Wahl von Claude, kippbar).
- Spuren: „Drei Spuren“ (A Geld und Aufstieg, B Verkehr und Autos, C Leben, Kampf, Crews; drei Zweige, am Ende ein Zusammenführ-Lauf).
- Tiefe: „Gründlich wie bisher“ (volle Prüfkette je System; was nicht fertig wird, bleibt offen).
- Reihenfolge der Spielsysteme: „Geld-Leiter zuerst“.
- Grenzen der Verkehr-Spur: „verkehr.js ja, fahren.js nein“.
- Ideen-Durchgang für `erfahrungen.md` 3, 6, 7, 8, 10, 11, 12: „Ja, Claude entscheidet“ – jede Wahl nach Vorschlag aus `erfahrungen.md` und Quellen, aufgeschrieben, einzeln **kippbar**. Namen, Sprüche, Aussehen bleiben Platzhalter.

### Umfang (alles angekreuzt)
- Unterwelt: Immobilien; Ware und Ticken; Crews und Reviere; Heists.
- Aktivitäten: Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt.
- Autos: Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning.
- Technik: Speichern und Laden; alles zusammenführen; Leben, Tod, Krankenhaus; Sucht und Nüchternheit.

### Design
- **Jobs:** Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer, dazu eigener Wunsch: „Straßenbahnfahrer, Busfahrer etc.“
- **Aufstieg:** „Ruf als Leiter“ – eine Zahl Ruf schaltet größere Dinger frei, alles andere kostet nur Geld; Zahlen für Karte 3 neu.
- **Kampf:** „Regeln und Zahlen ganz“ – Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei; Steuerung und Gefühl später mit dem Projektinhaber.

## 2. Die drei Spuren
Jede Spur arbeitet ihre Liste von oben nach unten ab, ein Paket je Lauf, fertig und geprüft vor dem nächsten. Ein zu großes Paket darf der Lauf teilen (a, b, c) und vermerkt das im Kurzstand.

| Spur | Zweig | Pakete in dieser Reihenfolge |
|---|---|---|
| **A Geld und Aufstieg** | `claude/ausbau-geld` | A1 Offene Punkte 5.1 nach Vorschlag (Pleiten: Not 30 statt 14 Tage und neu messen; Bestechung bei vollen Benannten: er schweigt; nicht neu gelaufene Gegenproben Polizei II; Sprungpunkt-Text „Wache“ nach F80) · A2 Jobs I: Fahrjobs (Taxi fahren, Kurier) und Lieferfahrer · A3 Jobs II: Anstellung bei Läden und Betrieben, Bus- und Straßenbahnfahrer · A4 Jobs III: Kleinkram (Pfand, Straßenmusik, Tagelöhner) · A5 Aufstieg: Ruf als Leiter · A6 Immobilien (Wohnung als Unterschlupf, kaufbare Häuser, Miete abholen) · A7 Ware und Ticken (Hehler, Straßenpreis, Kunden, Labor) · A8 Fundsachen und Flohmarkt · A9 Telefon-Aufträge · A10 Sucht und Nüchternheit · A11 Speichern und Laden |
| **B Verkehr und Autos** | `claude/ausbau-verkehr` | B1 Befunde Verkehr aus dem Schlussbericht Abschnitt 6 (Blase prüft den ganzen Wagen; Linksabbieger und Heck langer Wagen; lange Wagen an Ampeln; Lkw-Heck beim Abbiegen) · B2 Wagentypen im Verkehr (Modelle aus `daten/fahrzeuge.json` mit Maßen, Tempo, Fahrstil; Mischung je Viertel und Uhrzeit) · B3 Verkehrsdynamik (Dichte nach Uhrzeit, Stau und Auflösung, Überholen haltender Busse und Lieferwagen, Fahrstile, Einsatzfahrten mit Vorrang) · B4 Polizei als Autos im Verkehr statt Marken (Blaulicht, Vorfahrt; nutzt `polizei.js` über dessen Schnittstelle) · B5 Autos klauen (einsteigen in parkende und stehende Autos, Besitzer, Zeugen, Fahndung) · B6 Schaden, Unfälle im Verkehr mit Folgen, Werkstatt · B7 Autohändler, Garage, Tuning · B8 Straßenrennen bei Nacht |
| **C Leben, Kampf, Crews** | `claude/ausbau-kampf` | C1 Leben, Verletzung, Tod, Krankenhaus · C2 Nahkampf (Fäuste, Schlagwaffen, Umhauen, Portemonnaie fällt) · C3 Schusswaffen und Waffenhandel (Werte, Preise in D-Mark) · C4 Reaktionen auf Kampf (Leute, Zeugen, Polizei schießt zurück, Stufen) · C5 Crews und Reviere (zwei Crews: Meile und Hafenleute, Respekt je Crew; ohne Sprühen) · C6 Szenen am Straßenrand · C7 Heists (Juwelier, Geldtransporter, Bank) |

**Zusammenführen** (28.11., 22:00, eigener Lauf): Zweig `claude/ausbau-gesamt` aus den drei Zweigen, gemeinsame Probe-Spieldatei, Gesamtprüfung, Schlussbericht. Die Hauptspieldatei bleibt unberührt.

## 3. Regeln der Läufe
1. **Niemand schaut zu.** Nichts fragen; nach Vorschlag entscheiden; jede Wahl in `docs/plan/wahlen-<spur>.md` mit „entschieden nach Vorschlag, 27.–28.11., kippbar“, Grund und Quelle.
2. **Nur der eigene Zweig.** Nie nach `main`, `claude/karte3`, `claude/gamedesign` oder in den Zweig einer anderen Spur hochladen. Die Hauptspieldatei `dist/der-block-karte3.html` bleibt byte-gleich.
3. **Gesperrte Dateien:** `src/k3/fahren.js` für alle. `src/k3/verkehr.js` nur Spur B. `tools/welt_motor.html` für alle (braucht eine Spur etwas vom Motor, steht es als Frage im Bericht). `alt/` eingefroren (nur Logik und Zahlen).
4. **Zusammenführbar bleiben:** Neues kommt in neue Dateien. Eigene Dateien je Spur: Sperre `docs/plan/auto-lauf-<spur>.json`, Kurzstand `docs/plan/kurzstand-<spur>.md`, Wahlen `docs/plan/wahlen-<spur>.md`, Lehren `docs/plan/lehren-<spur>.md` (Nummern LA…, LB…, LC… statt F-Nummern), Probe-Spieldatei `dist/der-block-karte3-probe-<spur>.html`. Gemeinsame Dateien (`welt3.py`, `gesamt.js`, `auftraege.json`, `quellen.json`, bestehende Kerne) nur an einer kleinen, klar markierten Stelle ändern (`// AUSBAU-<SPUR> Anfang/Ende`). `arbeitsregeln.md`, `gamedesign-1125.md`, `uebergabe*.md`, `CLAUDE.md` nicht ändern.
5. **Bestehende Kerne** (Geld, Wirtschaft, Betriebe, Leute, Polizei, ÖPNV, Taxi, Bahn) werden über ihre Schnittstellen benutzt. Braucht ein Paket dort eine Änderung, dann so klein wie möglich, markiert wie in 4, mit neu gelaufenen Prüfungen des Kerns.
6. **Arbeitsweise wie am 25.–27.11.:** Verbindungsplan → Bauzettel `docs/plan/bauzettel-<system>-ab.md` mit „## Quellen“ und „## Annahmen“ → Prüfung zuerst mit Ausgangswert und Gegenproben (Mutationen des Kerns) → Rechenkern `src/k3/<system>.js` (Hülle wie `fundament.js`, Node und Browser, fester Spielschritt, eigener Zufallsstrang) → Node-Test `test/k3-<system>.cjs` auf denselben Daten wie das Spiel → Probe-Spieldatei der Spur mit Sprungpunkten „Test: …“ und Ladetest → zweiter Prüfer als Subagent (`pruefer-vorlage.md`; Befunde sind Fehler) → beheben. Die bewährten Regeln stehen in `uebergabe-gamedesign.md` Anhang E (einmal lesen, in den Kurzstand übernehmen).
7. **Maßstab:** „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“ (25.11., 13:46). Zahlen aus `daten/preise.json`, `daten/erfahrung-altes-spiel.json`, `erfahrungen.md`, Recherche im Netz mit Quelle im Bauzettel.
8. **Verboten:** Namen, Sprüche, Slang, Design, Stimmung festlegen (nur Platzhalter in eckigen Klammern); fal-Bilder; Code aus `alt/`; etwas online stellen; Prüfer lockern, damit sie grün werden (F56); Quellen-Check oder Abnahme umgehen.
9. **Kurzstand statt alles lesen.** Der erste Lauf einer Spur liest gründlich und schreibt `kurzstand-<spur>.md` (höchstens 150 Zeilen: Stand, Schnittstellen der benutzten Kerne, Befehle, Lehren, nächstes Paket). Jeder weitere Lauf liest diese Datei, `CLAUDE.md`, die Fehlerliste, diesen Plan und nur die Docs und Kerne seines Pakets.
10. **Oft hochladen.** Nach jedem fertigen Schritt (Bauzettel, Prüfung, Kern, Probe, zweiter Prüfer) committen und hochladen und dabei den Herzschlag in der Sperre erneuern. Bricht ein Lauf ab, macht der nächste dort weiter.

## 4. Nachtrag 27.11.2026, 16:31: Verkehr und Passanten vor den Jobs am Steuer
**Wortlaut (16:28):** „Ich denke es wäre sinnvoller Verkehr früher zu machen, jobs und viele andere dinge sind davon doch abhängig, oder? Verkehr und NPCs Dynamik, daraufhin Jobs“. **Zum Vorschlag (16:30):** „Passt. Mit NPC Dynamik meine ich, dass die Passanten beispielsweise auf Autos und Unfälle reagieren, oder auf Dinge die jobspezifisch passieren.“

Das ersetzt die Reihenfolge der Spuren A und B in Abschnitt 2:
- **Spur A:** A1 Offene Punkte 5.1 · A2 Anstellung bei Läden und Betrieben · A3 Kleinkram · A4 Aufstieg · A5 Immobilien · A6 Ware und Ticken · **A7 Jobs am Steuer** (Taxi fahren, Kurier, Lieferfahrer, Bus- und Straßenbahnfahrer) – erst, wenn Spur B B1–B4 fertig hat; Spur A holt dann den Zweig `claude/ausbau-verkehr` herein. Bis dahin zieht sie A8 Fundsachen und Flohmarkt, A9 Telefon-Aufträge, A10 Sucht und Nüchternheit, A11 Speichern vor.
- **Spur B:** B1 Befunde Verkehr · B2 Wagentypen · B3 Verkehrsdynamik · **B4 Passanten reagieren auf Autos und Unfälle** (neu) · B5 Polizeiwagen · B6 Autos klauen · B7 Schaden, Unfälle, Werkstatt · B8 Autohändler, Garage, Tuning · B9 Straßenrennen.
- **Jobspezifische Reaktionen:** Jedes Job-Paket meldet seine Vorgänge als Ereignisse an die Leute-Kerne, damit Passanten darauf reagieren.
- Spur C unverändert.

## 5. Nachtrag 28.11.2026, 13:3x: Opus statt Fable, zwei Spuren, Ende Sonntag, ohne Pausen
**Wortlaut (13:27):** „Dann ändern wir jetzt die Arbeitsweise, so macht das kein Sinn. Lass uns auf Opus 5.5 wechseln und nur höchstens zwei stränge gleichzeitig haben, oder?“ **Auswahl (13:3x):** Stränge „A Geld + B Verkehr“, Ende „Bis Sonntag 29.11., 21:30“, Tiefe „Gründlich wie bisher“. **Dazu (13:32):** „Fange jetzt an, es muss nicht stündlich sein, sondern einfach so effizient wie möglich. Ohne unnötige Pausen“.
- Grund: Die Fable-Läufe kamen nur in drei Phasen zum Arbeiten (27.11., 16:38–17:29 und 20:38–22:05; 28.11., 01:38–03:03), danach brachen alle Starts am Nutzungslimit ab.
- Modell der Läufe ab 28.11. nachmittags: Opus 5.5 (`claude-opus-5-5`).
- Spur A und B bauen bis 29.11.2026, 21:30. Spur C ist pausiert mit dem Stand vom 28.11., 02:43 (C1 fertig; C2 Nahkampf angefangen: Kern, Prüfung 10/10, Probe; Gegenproben-Lauf und zweiter Prüfer offen).
- Ohne Pausen: Jeder Lauf startet am Ende (nach Sperre frei und Hochladen) den nächsten Lauf seiner Spur selbst; der stündliche Start ist nur noch Rückfall.
- Zusammenführen am 29.11., 22:00; Spur C geht mit ihrem Stand mit, C2 steht im Bericht als angefangen.
- Prüftiefe unverändert gründlich. Neue Wahlen tragen „entschieden nach Vorschlag, 27.–29.11., kippbar“.

## 6. Nachtrag 29.11.2026, 09:55: Spur C läuft wieder
**Anlass:** Spur B war am 29.11. um 09:34 mit B1–B9 fertig. Auf die Frage, ob Spur C auf Opus wieder starten soll, antwortete der Projektinhaber (29.11., 09:55): **„Los“**.
- Spur C läuft wieder, auf Opus 5.5 (`claude-opus-5-5`), als zweiter Strang neben A (höchstens zwei Stränge gleichzeitig, Abschnitt 5). Stopp ist der 29.11.2026 um 21:30 Uhr (Europe/Berlin); gebaut wird am 27., 28. und 29.11.2026. Wo `ausbau-lauf-c.md` „28.11.2026, 21:30“ oder „27./28.11.2026“ nennt, gilt das neue Datum.
- Stand der Spur beim Wiederanlauf: Der letzte Fable-Lauf endete am 28.11. nach 02:43 (Commit f78a7c0) ohne Schlussstand. C1 Leben ist fertig und geprüft. C2 Nahkampf ist angefangen: Kern `src/k3/nahkampf.js`, Prüfung 10/10, Probe mit zwei Sprungpunkten; der Gegenproben-Lauf (165 Mutationen) brach ab, der zweite Prüfer fehlt. `kurzstand-c.md` war noch Fassung 1. Die verwaiste Sperre `auto-lauf-c.json` (Herzschlag 28.11.) übernimmt der erste Opus-Lauf. Weiter bei C2 (Gegenproben, zweiter Prüfer, beheben), dann C3, C4 usw.
- Commit-Nachrichten enden ab jetzt mit „Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>“. Neue Wahlen tragen „entschieden nach Vorschlag, 27.–29.11., kippbar“. Prüftiefe unverändert gründlich.
- Ohne Pausen wie in Abschnitt 5: Jeder Lauf sichert vor dem Ende den Stand (Kurzstand, Sperre frei, Hochladen, Abgleich mit dem Server) und startet dann, wenn es vor dem 29.11., 21:00 ist, den nächsten Lauf der geplanten Aufgabe selbst; der stündliche Start um :27 bleibt Rückfall.

- **Nachtrag 29.11.2026, 17:1x–17:5x (Projektinhaber, Fragerunde zu Überfällen; das Ganze baut Spur A, Spur C nur, was C8 betrifft; aus der neuen Fassung der geplanten Aufgabe C, gelesen 29.11., 18:06):** Beute und Gewicht: „Erst ab großer Beute“ – kleine Beute zählt nicht, ab etwa 5 000 DM braucht es eine Tasche (Plätze im Inventar, macht langsamer); Werkzeug und Waffen behalten ihr eigenes Gewicht. Tresor-Werkzeug: „Bohren mit spezieller Ausrüstung, dafür bräuchte man einen zusätzlichen speziellen Händler“, erreichbar über Kontakte als Teil der Überfall-Planung („die ausrüstung eben besorgen, den bohrer abholen und Transportauto für die Werkzeuge organisieren, danach auch Fluchtauto usw.“) – Tresorbohrer und Sprengmittel nur als Platzhalter-Gegenstände mit Bezugsweg „Spezialhändler über Kontakte – ruht mit den Heists“ (nicht kaufbar); die gewöhnliche Bohrmaschine im Baumarkt bleibt. Für Spur A festhalten (nicht bauen): Ladenbesitzer wehrt sich und Kunden greifen ein (Nahkampf C2), Kunden machen mit oder werden gezwungen (nach Persönlichkeit), Zeugen beschreiben Kleidung, Statur, Fahrzeug, Kennzeichen, Maske hilft nur teilweise, Täterprofil – Sturmhaube und Kleidung aus C8 fließen in die Beschreibung ein (Schnittstelle in C8). Umgesetzt als C8 Fassung 3 nach dem Abschluss der Fassung 2.

## 7. Nachtrag 29.11.2026, 16:3x: Heists ruhen, C5 und C6 abschließen, neues Paket C8 Inventar und Ausrüstung
**Wortlaut (29.11., 16:3x, im Chat des Laufs 6 der Spur C):** „Heists ruhen, bis Banken (Spur D), Karte, Innenräume und Ausrüstung da sind. Bau C7 nicht weiter (kein Transporter, keine Bank). Lass laufende Gegenproben von C7a nur fertig laufen, wenn sie in wenigen Minuten durch sind. Markiere C7a in Bauzettel, Kurzstand und Probe als „vorläufig“ und schreib in den Kurzstand, was ein späterer Heist-Bau daraus weiterverwenden kann und was neu muss (Vorbereitung als kleine Missionen, auskundschaften, Ausrüstung kaufen oder klauen, leise oder laut, Fluchtauto, Tresor). Schließ dann C5 und C6 sauber ab. Danach das neue Paket C8 Inventar und Ausrüstung, gründlich wie jedes Paket: Inventar mit Plätzen und Gewicht (große Beute macht langsamer), Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube, Handschuhe, Seil mit Preisen in D-Mark, kaufen nur in passenden Läden zu deren Öffnungszeiten (Baumarkt, Elektro, Hehler, Waffenhandel aus C3), ablegen im Versteck oder in der eigenen Wohnung (Schnittstelle für Spur A, deren Dateien nicht ändern), bei Festnahme über das Inventar von Polizei II eingezogen (markierte Stelle AUSBAU-C), verdächtig, wenn man mit Werkzeug oder Sturmhaube gesehen wird. Nur Platzhalter-Namen. Bleibt Zeit: Kampf, Crews und Szenen im Langlauf messen und abstimmen. Und: Lade ab jetzt mindestens alle 15 Minuten einen Herzschlag hoch, mit einem Feld „jetzt“ in der Sperre (was läuft, seit wann, wie weit, Ende). Ende bleibt [die Stopp-Zeit aus Abschnitt 6].“ (Uhrzeit hier ersetzt, weil die Prüfung F25 keine spätere Uhrzeit als die Änderung der Datei zulässt; Wortlaut ganz in `auftraege.json`, Auftrag 2026-11-29-1638-ausbau-c.) Dazu (16:3x, auf die Frage nach der Sperre von Lauf 4): „Ja, übernimm jetzt“.
- Reihenfolge der Spur C ab jetzt: C7a vorläufig (ruht) · C5 und C6 abschließen · **C8 Inventar und Ausrüstung** · bleibt Zeit: Langlauf-Messung Kampf, Crews, Szenen und Abstimmen über gemessene Größen. C7b Geldtransporter und C7c Bank entfallen bis auf Weiteres.
- Herzschlag mindestens alle 15 Minuten mit dem Feld „jetzt“ (`tools/ausbau_c_stand.py --jetzt "…"`).
