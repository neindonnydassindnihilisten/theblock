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

### Nachtrag 29.11.2026, 17:5x: Entscheidungen zu A12 und zu Überfällen (Spur A)
Auswahl des Projektinhabers im Chat nach den Messwerten der Geld-Leiter (`kurzstand-a.md` Abschnitte 8, 9): (a) **Kauf auch mit Schwarzgeld** (Laden, Wohnung, Mietshaus); (b) **Telefon-Aufträge: Risiko statt weniger Lohn** (Kontrollen unterwegs, Polizei oder Wachen am Ziel, Übergaben sichtbar); (c) **Festnahme kostet Ruf**; (d) **Überfälle schwerer**: Viertel wird vorsichtig, Läden rüsten auf, mehr Streifen, Besitzer wehrt sich; gleiche Taten bringen weniger Ruf, Stufen brauchen Vielfalt; Beute aus der echten Kasse; Tresor nicht in kleinen Läden, Wege zum Tresor (zwingen, Gehör, sprengen, Kombination, bohren mit Spezialhändler); Spezialhändler und Planung von Überfällen ruhen mit den Heists; Farbpatrone nur in großen Läden und Banken, notierte Scheine nur über Hehler oder Waschen, Gewicht ab etwa 5 000 DM (C8); stiller Alarm, Kunden reagieren, mitmachen oder gezwungen (je nach Persönlichkeit), Täterbeschreibung und Täterprofil. Danach A5c Verteilung der Immobilien, dann A7. Wortlaut: `auftraege.json` (Auftrag dieses Lauf-Abschnitts).

### Nachtrag 29.11.2026, 20:09: kein fester Stopp, Zusammenführen, wenn alle Spuren fertig sind (eingetragen von Spur A, Lauf 17)
**Wortlaut (20:09):** „Der Stopp und das zusammenführen an den festgelegten Uhrzeiten ist kein Muss, vor allem wenn die Sachen noch nicht fertig sind“. **Auswahl:** „Bis fertig, Merge danach (Vorschlag)“ – „Jede Spur arbeitet ihre Liste ab und meldet dann ‚Spur fertig‘. Zusammengeführt wird, sobald alle vier fertig sind, spätestens Montag 30.11. um 12:00. Die stündlichen Neustarts laufen weiter, auch über Nacht.“ und „Nur fertig machen (Vorschlag)“ – „Die offenen Pakete abschließen und prüfen, nichts Neues anfangen.“
- Das gilt vor allen Zeitangaben oben und in `ausbau-lauf-a.md`: kein Stopp um 21:30. Gebaut wird am 29. und 30.11.2026, bis die Liste der Spur fertig und geprüft ist, längstens bis 30.11.2026, 11:30; danach nur Schlussstand, Sperre „frei“, hochladen.
- Liste der Spur A: A12 mit den Entscheidungen (A12b), dann A5c, dann A7 – nichts darüber hinaus. Fertig: Kurzstand mit „Schlussstand“ und „Spur A fertig“, Sperre `status: "fertig"`.
- Sperre nach dem Limit (19:29): ein „läuft“ mit Herzschlag älter als 30 Minuten gilt als verwaist und wird übernommen.
- Zusammenführen erst, wenn alle vier Sperren auf „fertig“ stehen (spätestens 30.11., 12:00).

### Nachtrag 30.11.2026, 00:31: nachts weiterarbeiten, Fragen nach Vorschlag (eingetragen von Spur A, Lauf 18)
**Wortlaut (00:31):** „Wir haben genug zu tun oder? Nachts bleibt nichts stehen?“ **Auswahl:** „Offene Punkte abarbeiten (Vorschlag)“ – „Wer fertig ist, nimmt die nächsten offenen Punkte aus seinem Schlussstand, gründlich wie immer, nur nichts mit Design oder Namen. … A nutzt die Wartezeit für die offenen Punkte der Geld-Leiter. Zusammengeführt wird dann Montag um 12:00.“ und zu Fragen „Nach Vorschlag entscheiden“ – „Die Spur entscheidet selbst, markiert es als kippbar und baut weiter. Namen und Design bleiben trotzdem Platzhalter.“
- Das gilt vor „Nur fertig machen“ (Nachtrag 20:09): Nicht warten, sondern arbeiten. Spur A: solange A7 auf Spur B wartet, die offenen Punkte der Geld-Leiter (A12: offene Entscheidung und die Ziele, die die Messung nicht erfüllt), danach weitere offene Punkte aus dem Kurzstand nach Wichtigkeit; sobald B frei oder fertig ist, A7.
- Fragen an den Projektinhaber entscheidet die Spur nach Vorschlag: Wahl „nach Vorschlag, 30.11., kippbar“, gesammelt im Kurzstand unter „Für den Projektinhaber zum Kippen“. Namen, Sprüche, Design und fal-Bilder bleiben Platzhalter bzw. verboten.
- Ende: ab 30.11., 11:00 kein neues Stück, bis 11:30 Schlussstand, dann Sperre „fertig“ mit „Spur A fertig“. Eine Sperre „fertig“ mit Zeit vor dem 30.11., 11:00 gilt wie eine freie. Zusammenführen Montag, 30.11., 12:00.

## 5. Nachtrag 28.11.2026, 13:3x: Opus statt Fable, zwei Spuren, Ende Sonntag, ohne Pausen
**Wortlaut (13:27):** „Dann ändern wir jetzt die Arbeitsweise, so macht das kein Sinn. Lass uns auf Opus 5.5 wechseln und nur höchstens zwei stränge gleichzeitig haben, oder?“ **Auswahl (13:3x):** Stränge „A Geld + B Verkehr“, Ende „Bis Sonntag 29.11., 21:30“, Tiefe „Gründlich wie bisher“. **Dazu (13:32):** „Fange jetzt an, es muss nicht stündlich sein, sondern einfach so effizient wie möglich. Ohne unnötige Pausen“.
- Grund: Die Fable-Läufe kamen nur in drei Phasen zum Arbeiten (27.11., 16:38–17:29 und 20:38–22:05; 28.11., 01:38–03:03), danach brachen alle Starts am Nutzungslimit ab.
- Modell der Läufe ab 28.11. nachmittags: Opus 5.5 (`claude-opus-5-5`).
- Spur A und B bauen bis 29.11.2026, 21:30. Spur C ist pausiert mit dem Stand vom 28.11., 02:43 (C1 fertig; C2 Nahkampf angefangen: Kern, Prüfung 10/10, Probe; Gegenproben-Lauf und zweiter Prüfer offen).
- Ohne Pausen: Jeder Lauf startet am Ende (nach Sperre frei und Hochladen) den nächsten Lauf seiner Spur selbst; der stündliche Start ist nur noch Rückfall.
- Zusammenführen am 29.11., 22:00; Spur C geht mit ihrem Stand mit, C2 steht im Bericht als angefangen.
- Prüftiefe unverändert gründlich. Neue Wahlen tragen „entschieden nach Vorschlag, 27.–29.11., kippbar“.

## 6. Nachtrag 30.11.2026, 02:22 (Spur B, Lauf 14): Ende und Zusammenführen, nachts weiterarbeiten
- **Ende und Zusammenführen** (Projektinhaber 29.11.2026, 20:09: „Der Stopp und das zusammenführen an den festgelegten Uhrzeiten ist kein Muss, vor allem wenn die Sachen noch nicht fertig sind“; Auswahl „Bis fertig, Merge danach (Vorschlag)“): kein Stopp um 21:30. Gebaut wird am 29. und 30.11.2026, längstens bis Montag 30.11.2026, 11:30 (Europe/Berlin); danach nur Schlussstand, Sperre „fertig“, hochladen. Zusammengeführt wird, wenn alle fünf Sperren (A–E) auf „fertig“ stehen, spätestens 30.11., 12:00.
- **Nachts weiterarbeiten** (Projektinhaber 30.11.2026, 00:31: „Wir haben genug zu tun oder? Nachts bleibt nichts stehen?“; Auswahl „Offene Punkte abarbeiten (Vorschlag)“ – „Wer fertig ist, nimmt die nächsten offenen Punkte aus seinem Schlussstand, gründlich wie immer, nur nichts mit Design oder Namen. … Zusammengeführt wird dann Montag um 12:00.“; zu Fragen „Nach Vorschlag entscheiden“ – „Die Spur entscheidet selbst, markiert es als kippbar und baut weiter. Namen und Design bleiben trotzdem Platzhalter.“): Eine fertige Spur nimmt die offenen Punkte ihres Schlussstands nach Wichtigkeit, jedes gründlich wie ein Paket. Fragen an den Projektinhaber entscheidet die Spur nach Vorschlag („nach Vorschlag, 30.11., kippbar“) und führt sie im Kurzstand unter „Für den Projektinhaber zum Kippen“. Die Sperre geht erst ab 30.11., 11:00 auf „fertig“ (ab 11:00 kein neues Stück, bis 11:30 Schlussstand); eine Sperre „fertig“ mit Zeit vor 11:00 wird wie eine freie übernommen. Spur B: nach B1h Sperre kurz „frei“ mit dem Commit für Spur A (A7), dann wieder übernehmen.
