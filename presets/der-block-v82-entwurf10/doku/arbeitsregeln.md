# THE BLOCK – Arbeitsregeln (Stand 11.11.2026, 23:50)

Die Regeln, nach denen am Projekt gearbeitet wird. Stehen auch in `CLAUDE.md` Abschnitt 2; hier liegen sie getrennt, damit sie nicht in der Chronik untergehen. Bei Widerspruch gilt die Entscheidungsliste (`the-block-entscheidungen.md`).

## 1. Umgang
- Antworten auf Deutsch und knapp. **Fachbegriffe sind erlaubt** (23:12: „Du kannst ruhig Fachjargon benutzen"); keine Umschreibungen mehr nötig. Fertige Arbeit als Bild zeigen.
- **Am Ende jeder Antwort steht, was der Projektinhaber beitragen kann** (Entscheidungen, Material, eigenes Testen). Unklare oder zu große Aufträge offen ansprechen. („Kritisiere gerne meine Prompts.")
- Bei Design, Sprüchen, Slang, Namen und Stimmung **immer fragen**. Namen sind vorerst **Platzhalter** und als solche zu kennzeichnen.
- Auf Claude Fable hinweisen, wenn eine Aufgabe schwere Denkarbeit am Stück braucht.
- Nichts als geprüft ausgeben, was nicht geprüft ist. (Anlass: Bahndamm quer über der Straße, V79.)

## 2. Reihenfolge
- **Erst der Verbindungsplan, dann bauen.** Zu jeder Verbindung gehört eine Regel, was nie passieren darf, und ein Test. Für die neue Karte gilt `the-block-verbindungen-karte2.md`; Abschnitt 9.0 dort regelt die Rangfolge aller Karten-Dokumente.
- **Erst Architektur und Maße, dann generieren.** **Erst die frische Karte, dann Bilder.**
- **Karten entstehen nur aus Generator + Prüfer + Verkehrssimulation.** Dem Projektinhaber zuerst Pläne zeigen, Abnahme abwarten.
- Alle gesammelten Werkzeuge und Erkenntnisse benutzen (Studie R1–R40, Messwerte, Stadtbau-Regeln, Bevölkerungsplan).
- **Regel-Docs werden neu gefasst, nicht überschrieben** (23:22: „wir müssen sauber arbeiten"). Ändert eine Entscheidung ein Doc, wird das Doc selbst aktualisiert; keine Tabellen, die ältere Docs punktuell außer Kraft setzen. Vor jedem Bauschritt prüfen, ob alle Docs, auf die er sich stützt, auf Stand sind.
- **Jede erzeugte Karte wird als Preset gesichert** (`python3 tools/preset.py save [zusatz] -m "Notiz"`), bevor die nächste erzeugt wird. **Der Name entsteht aus Stadtteil und Spielversion** (`der-block-v82-entwurf1`; Version aus der Datei `VERSION`). Abgenommene Karten werden gesperrt (`lock`). Ein Preset enthält Karte, Pläne, Prüfbericht, den Stand von Generator und Prüfer **und eine Kopie aller Plan-Dokumente**, mit Prüfsummen. Jeder Vorgang steht im **Karten-Logbuch** (`the-block-karten-logbuch.md`), damit jede Karte rückverfolgbar ist. Bilder und Tests nennen das Preset, zu dem sie gehören.
- **Höhe gehört in den Generator**, nicht in einen späteren Schritt.

## 3. Bauen
- **Neu bauen statt flicken**, vorher ansagen, was neu gebaut wird und was wegfällt. Erkennungszeichen: Ein Fehler hält nur noch durch Sonderregeln, und jede Reparatur erzeugt den nächsten.
- **Entfernen nur nach Rückfrage.** Aussehen ändern nur mit ausdrücklichem Okay. (Freigegeben zum Rausnehmen mit dem neuen Motor: alte Stadt, Kiez-Probe, Level-Editor.)
- **Tests laufen selbständig**, soweit sie eine Änderung prüfen; kein ganzer Testlauf aus Gewohnheit.
- Nach jedem Bauschritt: ZIP **und** die Spieldatei `THE_BLOCK_Vxx.html` einzeln.
- **Nichts geht online.** Das Artifact bleibt auf V55.

## 4. Bilder
- **Vor jedem Generieren (fal) fragen.** Erst als Probe zeigen, dann einbauen.
- Stilvorlagen sind nur noch Bild A und die Bilder im Stil der Hände (`art/stil/vorlagenblatt.png`). Leitbild: `the-block-stil.md`. Kein Metall- oder Chrom-Look.
- Keine echten Personen, keine echten Marken- oder Teamlogos. Vorbilder (NBA Street, Def Jam, GTA) sind Richtung, nichts wird nachgezeichnet.
- **Fremde Zeichnungen und Spielbilder gehen nicht als Vorlage an den Generator**, nur als Beschreibung.
- **Eigene Fotos des Projektinhabers dürfen als Vorlage dienen** (`art/stil/orte/*-eigen.png`).
- **Ausnahme Kesselhaus (23:04):** Für interne Entwürfe dürfen auch die fremden Fotos Vorlage sein; vor einer Veröffentlichung wird neu aus eigenen Fotos erzeugt. Das Kesselhaus wird ähnlich, aber nicht eins zu eins gezeichnet; der echte Spruch an der Fassade wird nicht übernommen.

## 5. Fremde Quellen und der Rechner des Projektinhabers
- GTA-Quellen und -Daten: **nur lesen, nur Maße und Prinzipien.** Kein Code, keine Inhalte, nichts davon ins Projekt oder ins ZIP. Lesekopien liegen außerhalb des Projektordners.
- **Auf dem Rechner des Projektinhabers nichts installieren und nichts schreiben.** Verbundene Ordner werden nur gelesen.
- Die E-Mail-Adresse des Projektinhabers ist privat.
- Fotos im Format HEIC kann Claude hier nicht öffnen; als JPG oder PNG schicken.

## 6. Beispiele für „neu bauen statt flicken"
- Kollision aus der gemalten Maske geraten → Haus-Vieleck als einzige Wahrheit (Abweichung vorher 12,7 % der Hausfläche, nachher 0).
- Straße mitmalen lassen → der Motor zeichnet sie.
- Ganze Szenen malen lassen → jedes Haus einzeln; jetzt: Bausatz je Viertel.
- Verkehr nach Wegpunkten → Autos auf Spuren mit Vorfahrtsregeln (Gehweg-Anteil 5,5 % → 0,1 %).


## Nachtrag 12.11.2026, 2:29 – Quellen zuerst (nach berechtigter Kritik des Projektinhabers)
„Schon wieder wurde ewig rumgedoktort, ohne dass die gesammelten Quellen und Infos genutzt wurden."
- **Vor der ersten Zeile Code steht der Quellen-Abgleich im Doc des Systems:** eine Tabelle „Quelle → Wert oder Prinzip → wo es benutzt wird". Dafür werden die Studien (`re3-studie`, `gta2-studie`, `gameplay-recherche`, `vorbilder`) und die Regel-Docs **ganz gelesen**, nicht aus der Erinnerung zitiert.
- **Wenn eine Messung schlecht ausfällt, wird zuerst der Abgleich geprüft** (fehlt ein Wert aus den Quellen? ist der Aufbau ein anderer als in den Quellen?), erst danach an Stellschrauben gedreht.
- **Nach dem Bau steht dieselbe Tabelle mit Stand im Doc,** dazu die Liste dessen, was aus den Quellen noch fehlt.
- Anlass: Verkehr 2 wurde zuerst als geschlossenes System der ganzen Stadt gerechnet und verstellt, obwohl die Studie die Belegung um den Spieler mit Zahlen beschreibt.


## Nachtrag 12.11.2026, 2:39 – Der Quellen-Check ist Pflicht („ein Check, der dich zwingt")
- **Werkzeug:** `python3 tools/quellencheck.py <system>`; Register `docs/plan/quellen.json`.
- **Wann:** vor jedem Bauschritt an einem System, nach jeder schlechten Messung, und beim Packen. `tools/pack.sh` bricht ab, wenn der Check Fehler meldet.
- **Was er erzwingt:** (1) Jedes Prinzip der Studien steht im Register. (2) Für das System ist jeder Eintrag entschieden: drin, offen oder verworfen. (3) „drin" ist belegt (Datei und Textstelle werden geprüft), „verworfen" hat eine Begründung. (4) Das Doc des Systems nennt jede benutzte Quelle. (5) Wurde eine Quelle geändert, gilt der Abgleich als veraltet, bis sie neu gelesen und das Register nachgezogen ist (`--abgeglichen`).
- **Grenze:** Der Check kann nicht prüfen, ob eine Quelle gut verstanden wurde. Er prüft, dass nichts übergangen wird und dass Behauptungen belegt sind.
- **Neue Systeme** (Karte, Bevölkerung, Polizei, Kampf, Wirtschaft, Motor) werden im Register angelegt, bevor an ihnen gebaut wird; ihre Einträge stehen bis dahin auf „ungeprüft".


## Nachtrag 12.11.2026, 2:48 – Der Abnahme-Check ist Pflicht
„Noch ein Check, der wirklich prüft, ob du die Aufgabe gründlich und richtig erledigt hast, den Vorstellungen und Anforderungen entsprechend."
- **Werkzeug:** `python3 tools/abnahme.py`; Register `docs/plan/auftraege.json`; Bericht `docs/plan/abnahme-letzter.md`.
- **Vor der Arbeit:** Der Auftrag wird im Wortlaut eingetragen und in einzelne Anforderungen zerlegt, jede mit einer Prüfung (Befehl mit erwarteter Ausgabe, Datei mit Textstelle, oder „braucht den Blick des Projektinhabers").
- **Nach der Arbeit:** Der Check führt alle Prüfungen frisch aus, dazu die Daueranforderungen: Quellen-Check, Kartenprüfer, Spurnetz, Karte 1 unverändert, Verkehrsmessung, keine fremden Spieldaten im Projekt, Entscheidungsliste nachgezogen.
- **„Erfüllt" ohne bestandene Prüfung gibt es nicht.** Teilweise, offen und nicht möglich brauchen einen Satz, was fehlt. Der Bericht kommt in die Antwort.
- `tools/pack.sh` bricht ab, wenn der Check Fehler meldet.
- **Grenze:** Ob etwas gefällt, entscheidet der Projektinhaber. Auf Wunsch prüft zusätzlich ein getrennter Prüfer, der die Arbeit nicht gemacht hat.

- **Gegenprobe (12.11., 2:53):** Der Abnahme-Check hatte selbst einen Fehler: Ein gescheiterter Befehl galt als „unentschieden" statt als „nicht bestanden" und wurde durchgewunken. Behoben; seitdem wird jede Änderung am Check mit einem absichtlichen Fehler gegengeprüft (er muss scheitern).
