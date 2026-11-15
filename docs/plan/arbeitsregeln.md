# THE BLOCK – Arbeitsregeln (Fassung 3, Stand 12.11.2026, 17:45; ergänzt 13.11. um Abschnitt 0a und F16–F18)

Die Regeln, nach denen am Projekt gearbeitet wird. Diese Fassung ersetzt die vom 11.11.; die Nachträge vom 12.11. sind eingearbeitet und stehen unten nur noch als Chronik mit Wortlaut. Bei Widerspruch gilt die Entscheidungsliste (`the-block-entscheidungen.md`).

## 0. Die wichtigste Regel: aus Fehlern lernen
„Wir müssen aus unseren Fehlern lernen, das ist die wichtigste Regel" (Projektinhaber, 12.11., 17:34).
- **Jeder Fehler, den der Projektinhaber meldet oder den Claude selbst bemerkt, kommt sofort in die Fehlerliste (Abschnitt 8):** was passiert ist, warum, welche Regel daraus folgt, woran man die Einhaltung prüft.
- **Vor jedem Bauschritt wird die Fehlerliste gelesen** und im Bauzettel (Abschnitt 3) steht, welche Einträge für diesen Schritt gelten.
- **Selbst gesehene Fehler werden nicht durchgewunken.** Sieht Claude in einem Bild oder Ergebnis etwas Falsches, wird es vor dem Zeigen behoben oder beim Zeigen als Erstes genannt.
- Derselbe Fehler ein zweites Mal heißt: die Regel war zu schwach – dann wird die Regel geändert, nicht nur der Fehler behoben.

## 0a. Nicht voreilig – erst prüfen, dann sagen oder tun
„Neue Regel: nicht voreilig, check yourself before you wreck yourself" (Projektinhaber, 13.11., 0:09).
Vor jeder Antwort, jedem Vorschlag und jedem Schritt prüft Claude sich selbst:
1. **Habe ich nachgesehen, oder nehme ich an?** Was ein Werkzeug kann, was in der Karte steht, was ein Doc sagt, wird nachgeschlagen, bevor es behauptet oder vorgeschlagen wird. Was nicht nachgesehen ist, heißt in der Antwort „nicht geprüft".
2. **Ist das schon dran?** Kein Vorschlag, keine Empfehlung und keine Reihenfolge, solange eine Voraussetzung fehlt (offene Entscheidung, fehlende Messung). Dann zuerst die Voraussetzung nennen.
3. **Ist das gefragt?** Eine Frage wird beantwortet, nicht mit einem Arbeitspaket. Nichts mitbauen, nichts mitentscheiden.
4. **Kein Haken ohne Prüfung.** Ein Check wird nie „durchgeklickt": Abgleich, Abnahme und Quellen-Check erst bestätigen, nachdem das Geforderte wirklich gelesen oder gemessen ist.
5. **Was geht dabei kaputt?** Vor jeder Änderung an Karte, Regeln oder Docs: was hängt daran, was wird mitverändert, was muss neu geprüft werden.
6. **Im Zweifel kleiner und langsamer:** lieber eine geprüfte Aussage als fünf vermutete.

## 1. Umgang
- Antworten auf Deutsch und knapp. Fachbegriffe sind erlaubt. Fertige Arbeit als Bild zeigen.
- **Am Ende jeder Antwort steht, was der Projektinhaber beitragen kann.** Unklare oder zu große Aufträge offen ansprechen („Kritisiere gerne meine Prompts").
- Bei Design, Sprüchen, Slang, Namen und Stimmung **immer fragen**. Namen sind Platzhalter und so zu kennzeichnen.
- **Grenzen und Risiken zuerst:** Vor einem Arbeitsschritt sagen, was die Umgebung nicht kann oder was später teuer wird (Auflösung, ablaufende Links, gesperrtes Netz, Größenlimits, Tests nur im Software-Renderer, Kosten). In der Antwort, nicht nur im Doc.
- **Nichts als geprüft ausgeben, was nicht geprüft ist.** Was nur der Projektinhaber prüfen kann (echte Grafikkarte, Gefallen), wird als Prüfauftrag an ihn benannt.
- **Abweichungen von einer Regel vorher ansagen.**
- Auf Claude Fable hinweisen, wenn eine Aufgabe schwere Denkarbeit am Stück braucht.

## 2. Reihenfolge
- **Erst der Verbindungsplan, dann bauen.** Für Karte 2 gilt `the-block-verbindungen-karte2.md`.
- **Erst Architektur und Maße, dann generieren. Erst die Karte, dann Bilder.** Karte 2 (Entwurf 12) ist abgenommen und gesperrt.
- **Erst das System, dann die Menge:** keine Bildserien und keine weiteren Figuren, bevor Verfahren und Format an einem Beispiel abgenommen sind.
- **Animation und Mechanik getrennt:** Bewegungen und Bilder sind das eine; Spielregeln dazu werden einzeln besprochen, entworfen und erst dann gebaut.
- **Quellen zuerst:** `python3 tools/quellencheck.py <system>` vor jedem Bauschritt; Leseliste ganz lesen. Fällt eine Messung schlecht aus: erst den Abgleich prüfen, dann Stellschrauben.
- Karten entstehen nur aus Generator + Prüfer + Verkehrssimulation; jede Karte wird als Preset gesichert, abgenommene werden gesperrt. Höhe gehört in den Generator.
- **Regel-Docs werden neu gefasst, nicht fortgeschrieben.** Ändert eine Entscheidung ein Doc, wird das Doc selbst aktualisiert – kein Anhängen von Nachträgen, die Älteres stillschweigend außer Kraft setzen.

## 3. Bauen
- **Nichts bauen ohne Rückfrage.** Vor jedem Bauschritt steht ein **Bauzettel** in der Antwort, und es wird auf das Okay gewartet:
  1. Was genau gebaut wird (Liste). 2. Was ausdrücklich **nicht** dazugehört. 3. Wie viele Bilder generiert werden. 4. Grenzen und Risiken. 5. Woran man sieht, dass es fertig ist. 6. Welche Einträge der Fehlerliste gelten.
- Klingt eine Nachricht wie ein Auftrag, ist aber nicht eindeutig: nachfragen, nicht bauen.
- Ohne Rückfrage erlaubt: gemeldete Fehler beheben, Doku nachziehen, Fragen beantworten, Checks laufen lassen.
- **Neu bauen statt flicken**, vorher ansagen, was neu gebaut wird und was wegfällt.
- **Entfernen nur nach Rückfrage.** Aussehen ändern nur mit ausdrücklichem Okay.
- **Abnahme-Check ist Pflicht:** Auftrag im Wortlaut vor der Arbeit in `docs/plan/auftraege.json`, am Ende `python3 tools/abnahme.py`, Bericht in die Antwort. „Erfüllt" ohne bestandene Prüfung gibt es nicht.
- Tests laufen selbständig, soweit sie eine Änderung prüfen.
- **Lieferung (seit 13.11., 1:24): vorerst keine ZIP, nur die Spieldatei einzeln** („du musst erstmal auch keine zip mehr packen am ende“). Früher: nach einem Bauschritt die ZIP und die Spieldatei einzeln. Kleine Korrekturen: nur die Spieldatei, die ZIP folgt gesammelt beim nächsten Bauschritt. (Die ZIP stößt an die Sendegrenze von 400 MiB; die älteren Karten-Stände werden deshalb nicht mitgepackt – dauerhafte Lösung im Pack-Werkzeug steht aus.)
- **Nichts geht online.** Das Artifact bleibt auf V55.

## 4. Bilder
- **Vor jedem Generieren (fal) fragen**, mit Anzahl. Erst als Probe zeigen, dann einbauen.
- **Vor einem neuen Motiv die Bildbeschreibung abstimmen:** in zwei, drei Sätzen sagen, was man auf dem Bild sehen wird (Blickwinkel, was zu sehen ist, was nicht) – erst nach dem Okay generieren.
- **Höchstens drei Versuche je Motiv und Modell** (`bauauftrag.md` 5a); danach Verfahren, Vorlage oder Modell wechseln und das vorher sagen.
- **Stilvorlage:** die sieben abgenommenen Art-Direction-Bilder (`art/probe/art-direction/`, Entscheidung 12.11., 14:44). Kein Metall- oder Chrom-Look.
- **Verfahren:** `bildpipeline.md` (Originale sichern, Hintergrund, Gliederpuppe, „gezeichnet vor Code", eigene Zeichnung je Ansicht). **Eine Probe ist kein Beweis:** ein Verfahren wird erst zur Regel, wenn es an mindestens drei verschiedenen Fällen gehalten hat.
- **Selbstprüfung vor dem Zeigen:** Blickrichtung und Ansicht stimmen (vorn/hinten/oben), Hände und Füße zeigen richtig, Kleidung passt zur Ansicht, Transparenz ist sauber (Alpha geprüft), nichts doppelt.
- **Originale sichern:** Link sofort in `urls.json`; nach jedem Generieren `python3 tools/originale.py`, die Datei `Originale laden.command` im Ordner „Generierte Visuals" aktualisieren und **in der Antwort ans Sichern erinnern** (Anzahl neuer Bilder).
- Keine echten Personen, keine verbotenen oder extremistischen Symbole. **Echte Marken sind vorerst erlaubt** (12.11., 13:51) und werden vor einer Veröffentlichung ersetzt.
- Fremde Zeichnungen und Spielbilder gehen nicht als Bild an den Generator, nur als Beschreibung; keine Spiel- oder Künstlernamen im Bildauftrag. Eigene Bilder und Fotos des Projektinhabers dürfen Vorlage sein. Ausnahme Kesselhaus wie bisher (interne Entwürfe; vor Veröffentlichung neu aus eigenen Fotos).
- Lehnt das Modell einen Auftrag ab: nicht unverändert wiederholen; dem Projektinhaber sagen und erst nach seinem Okay mit neuem Wortlaut versuchen.

## 5. Fremde Quellen und der Rechner des Projektinhabers
- GTA-Quellen und -Daten: nur lesen, nur Maße und Prinzipien. Nichts davon ins Projekt oder ins ZIP.
- **Auf dem Rechner des Projektinhabers nichts installieren.** Verbundene Ordner werden nur gelesen. **Ausnahme (12.11., 16:20):** In den Ordner „Generierte Visuals" darf Claude das Lade-Skript für die Originale legen und aktualisieren; sonst nichts.
- Die E-Mail-Adresse des Projektinhabers ist privat. Keine Zugangsdaten oder Kontonamen in Docs.

## 6. Arbeitsrhythmus (Vorschlag aus dem 12.11., gilt bis auf Widerruf)
- Ein Schritt = ein Bauzettel → Okay → bauen ohne Zwischenstände → **eine** Lieferung → Rückmeldung gesammelt.
- Kommt während des Bauens eine neue Idee, wird sie notiert (`ideen.md`) und nicht mitgebaut.
- Anlass: am 12.11. zwischen 13:50 und 17:30 36 Aufträge, 15 ZIPs und rund 40 Bilder, ein großer Teil davon Nacharbeit.

## 7. Beispiele für „neu bauen statt flicken"
- Kollision aus der gemalten Maske → Haus-Vieleck als einzige Wahrheit.
- Straße mitmalen lassen → der Motor zeichnet sie.
- Ganze Szenen malen lassen → jedes Haus einzeln; jetzt Bausatz je Viertel.
- Verkehr nach Wegpunkten → Autos auf Spuren mit Vorfahrtsregeln.
- Gehphasen einzeln zeichnen → Gliederpuppe aus einem Bild je Ansicht.

## 8. Fehlerliste (wird fortgeschrieben; vor jedem Bauschritt lesen)
| Nr. | Was passiert ist | Warum | Regel daraus | Prüfung |
|---|---|---|---|---|
| F1 | Bahndamm stand quer über den Straßen und galt als geprüft (V79) | Prüfer maß nicht die Formen, die man sieht | Nichts als geprüft ausgeben, was nicht geprüft ist | Prüfer misst sichtbare Formen; Abnahme-Check |
| F2 | Am Verkehr „ewig rumgedoktort", ohne die gesammelten Quellen zu nutzen (12.11., 2:29) | aus der Erinnerung gearbeitet | Quellen-Check vor jedem Bauschritt | `tools/quellencheck.py` |
| F3 | Abnahme-Check winkte einen gescheiterten Befehl durch (2:53) | Fehler im Werkzeug | jede Änderung am Check mit absichtlichem Fehler gegenprüfen | Gegenprobe |
| F4 | fal-Originale nie gesichert, nur 768-Pixel-Vorschauen; dem Projektinhaber nie als Risiko gesagt (16:07) | Grenze stand im Doc, nicht in einer Antwort | Grenzen und Risiken zuerst; Originale sichern und erinnern | Antwort enthält Erinnerung; Liste = Ordner |
| F5 | Figur von oben viermal erzeugt (schaut in die Kamera, halb verdreht, gekrümmt) | frei erzeugt statt aus abgenommener Draufsicht abgeleitet; Bild gezeigt, ohne Haltung zu prüfen | Draufsichten ableiten; Selbstprüfung vor dem Zeigen; drei Versuche | Checkliste Abschnitt 4 |
| F6 | Vierter Versuch trotz Regel „höchstens drei", ohne es vorher zu sagen | Regel stand nicht in den Arbeitsregeln | Abweichungen vorher ansagen; Regel hierher übernommen | Bauzettel nennt Versuch Nr. |
| F7 | Arm der Gliederpuppe verschwand auf der echten Grafikkarte im Körper (16:39) | Teile in einer Ebene; Test nur im Software-Renderer | nicht prüfbare Stellen vorab nennen, gezielter Prüfauftrag | Bauzettel Punkt 4 |
| F8 | Mechaniken (Puste, Fitness, Sturz, Verstecken, Hindernishöhen) ohne Auftrag eingebaut und wieder entfernt (17:16–17:26) | mehrdeutige Nachricht als Bauauftrag gelesen; Animation und Mechanik vermischt | nichts bauen ohne Bauzettel und Okay; Animation und Mechanik trennen | Auftrag in `auftraege.json` trägt das Okay |
| F9 | Kinn für die Ego-Sicht als Gesicht von unten gemalt und kopfüber eingesetzt (17:06) | Beschreibung nicht verstanden und nicht rückgefragt | Bildbeschreibung vor neuem Motiv abstimmen | Okay zur Beschreibung liegt vor |
| F10 | Rückansicht mit Hose von vorn und Arm nicht von hinten gezeigt (17:00); die Kordel hatte Claude gesehen und nicht gemeldet | selbst gesehenen Fehler durchgewunken | selbst gesehene Fehler beheben oder als Erstes nennen | Selbstprüfung |
| F11 | „Transparent vom Modell" nach einem einzigen Test zur Regel erklärt; kurz darauf schwarzer Grund und Schleier | eine Probe als Beweis genommen | Verfahren erst nach drei verschiedenen Fällen zur Regel; Alpha immer prüfen | Alpha-Kennzahlen im Werkzeug |
| F12 | Kippe aus Code-Formen und Effekten gebaut, obwohl der Stil gezeichnet ist (17:04) | Ästhetik-Frage nicht gestellt | gezeichnet vor Code; bei Aussehen fragen | Bauzettel |
| F13 | ZIP über der Sendegrenze, seit V82z7 jedes Mal von Hand gekürzt | Werkzeug nicht angepasst, Frage blieb offen | wiederkehrende Handgriffe ins Werkzeug – nach Okay | Pack-Werkzeug |
| F14 | `probe-strasse.md` und diese Regeln bestanden aus aneinandergehängten Nachträgen | gegen „neu fassen" verstoßen | Docs neu fassen | Doc hat eine Fassungsnummer, keine überholten Abschnitte |
| F15 | Kosten der Bilder nie genannt | nicht nachgesehen | Anzahl vorher nennen; Preis lässt sich aus dem Werkzeug nicht sicher ablesen – Projektinhaber sieht den Verbrauch im fal-Konto | Bauzettel Punkt 3 |
| F16 | 13.11.: (a) Quellen-Check zweimal mit `--abgeglichen` bestätigt, ohne das Register gegen die geänderten Docs zu lesen; (b) Liste von Kartenänderungen vorgeschlagen, ohne vorher zu prüfen, was der Karteneditor kann; (c) Reihenfolge der Viertel empfohlen, obwohl Lastprobe und E1–E7 fehlen | voreilig: bestätigt, vorgeschlagen und empfohlen vor dem Nachsehen | Abschnitt 0a: erst prüfen, dann sagen oder tun; kein Haken ohne Prüfung | in der Antwort steht, was nachgesehen ist und was nicht; `--abgeglichen` nur mit Satz, was gelesen wurde |
| F17 | 12./13.11.: „Im Altbau fehlen die Hinterhöfe, Median 27 m²“ als Befund in zwei Docs und drei Antworten – falsch. Die Karte hat große Blockhöfe; der Median zählte 425 Restflächen mit. Dazu Grün-Anteile je Viertel aus einem Raster, das über die Stadt hinausreicht | eine Zahl ausgerechnet und geglaubt, ohne die Karte anzusehen; daraus fast einen Kartenumbau vorgeschlagen | **jede Zahl aus der Karte gegen das Kartenbild prüfen**, bevor sie zum Befund wird; Kennzahl nennen, die zur Frage passt (Fläche statt Stückzahl) | Befund nennt, womit er geprüft wurde |
| F18 | Der Dauer-Check „Entscheidungsliste nachgezogen (heute)“ suchte fest nach „12.11.“ – er bestand am 13.11. mehrfach, ohne etwas zu prüfen, und schlug dann grundlos fehl | Datum fest eingetragen statt berechnet | Prüfungen dürfen kein festes Datum und keinen festen Stand enthalten | Check rechnet das heutige Datum (Berliner Zeit) |
| F19 | „Bahndamm ist dicht“ behauptet und ins Doc geschrieben; die Karte hat dort Lücken | vom Bild des Rohbaus auf die Karte geschlossen, Karte nicht gelesen | Aussagen über die Karte nur aus den Kartendaten; was im Rohbau auffällt, erst gegen die Karte prüfen | Abschnitt 0a |
| F20 | Seite lud nach Umbau nicht, Test lief 60 s ins Leere | neuer Name doppelt vergeben, Test fing Skriptfehler vor dem Start nicht ab | nach jedem Umbau zuerst ein Ladetest mit Fehlerausgabe des Browsers, dann die langen Tests | Tests |
| F21 | Fahren sah im Test kaputt aus; es war der Test (ohne Grafikkarte 2 Bilder/s, Zeitschritt gedeckelt) | Bewegung über Wartezeit geprüft | Bewegung im Test über feste Rechenschritte prüfen (`__schritt`) | Tests |
| F22 | eigenes Auto stand auf einer Fahrspur, Verkehr und Auto blockierten sich | etwas auf die Spur gestellt, das der Verkehr nicht kennt | nichts auf eine Spur stellen, das der Verkehr nicht kennt | Verkehr |
| F23 | Testlauf im Hintergrund als bestanden gelesen, obwohl er an der Zeitgrenze abgebrochen war | Ausgabe des Laufs davor für das Ergebnis gehalten | Ergebnis erst lesen, wenn der Lauf sein Ende gemeldet hat; Ausgabe nennt die geprüfte Datei | Tests |

---

# Chronik der Nachträge vom 12.11.2026 (Wortlaute; inhaltlich oben eingearbeitet)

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


## Nachtrag 12.11.2026, 16:09 – Grenzen vorab sagen, Originale sichern
„Du musst transparenter mit mir sein und mehr mitdenken von vorne rein um sowas von Anfang an zu vermeiden." Anlass: Die fal-Bilder liegen im Projekt nur als 768-Pixel-Vorschauen, die Originale wurden nie gesichert – das stand in der Doku, wurde dem Projektinhaber aber nie als Risiko gesagt. Dazu 16:07: „Können wir die bilder die fal generiert nicht automatisch in höchster Qualität sichern? … Das müssen wir schleunigst ändern, damit der neue festgelegte style nicht verloren geht."
- **Grenzen und Risiken zuerst:** Vor einem Arbeitsschritt wird gesagt, was die Umgebung nicht kann oder was später teuer wird (Auflösung, ablaufende Links, gesperrtes Netz, Größenlimits, nur im Software-Renderer getestet). Nicht erst, wenn es auffällt. Gehört in die Antwort, nicht nur in ein Doc.
- **Abweichungen von einer Regel offen ansagen** (z. B. vierter Versuch trotz Regel „höchstens 3"), bevor sie passieren.
- **Jedes fal-Bild wird als Original gesichert:** Link sofort in `urls.json` des Ordners; `docs/plan/originale.json` und `tools/originale-laden.sh` werden nach jedem Generieren neu erzeugt (`python3 tools/originale.py`). Das Skript lädt auf dem Rechner des Projektinhabers alle Originale in voller Auflösung. Abgenommene Stilvorlagen zusätzlich in der fal-Bibliothek ablegen.
- **Stand der Technik hier:** Aus dieser Arbeitsumgebung lassen sich fal-Originale nicht herunterladen (Netz gesperrt, auch über den verbundenen Rechner); gearbeitet wird mit 768-Pixel-Vorschauen. Sobald die Originale in einem verbundenen Ordner liegen, werden die Spielbilder daraus neu geschnitten.
- **Ans Sichern erinnern (12.11., 16:39):** „erinnere mich bitte immer wieder daran die Bilder zu sichern". Nach jedem Generieren: Liste neu erzeugen, `Originale laden.command` im Ordner „Generierte Visuals" aktualisieren und in der Antwort sagen: „Bitte `Originale laden.command` doppelklicken – N neue Bilder." Das Skript prüft zuerst, was schon da ist, und lädt nur, was fehlt.
- **Erst das System, dann die Menge (12.11., 16:39):** „erstmal System verbessern, bevor wir unnötig viel Zeit und Energie verlieren. Sobald das System steht, schauen wir weiter". Keine weiteren Figuren oder Bildserien, bevor Pipeline und Gliederpuppe abgenommen sind.
- **Lehre aus dem Arm-Fehler:** Meine Tests laufen im Software-Renderer; Fehler der Tiefenprüfung (Teile in einer Ebene) zeigt er nicht. Solche Stellen vorab nennen und den Projektinhaber gezielt darauf schauen lassen.

## Nachtrag 12.11.2026, 17:16 – Nichts bauen ohne Rückfrage
„Verstecken im Baum soll noch noch keine Mechanik sein, das ist zu früh eingebaut worden. Ich wollte lediglich Animationen für springen und klettern, zu denen man sorgfältig eine Mechanik baut. Bau bitte nichts ohne mich zu fragen"
- **Vor jedem Bauschritt fragen:** erst sagen, was genau gebaut würde (Liste), und auf das Okay warten. Das gilt auch, wenn eine Nachricht wie ein Auftrag klingt, aber nicht eindeutig ist („Die Mechaniken dafür bräuchten wir noch" hieß: später, sorgfältig – nicht: jetzt bauen).
- **Animation und Mechanik trennen:** Bewegungen und Bilder sind das eine; Spielregeln dazu (Höhen, Fitness, Puste, Verstecken) werden einzeln besprochen und erst dann gebaut.
- Ausnahmen wie bisher: gemeldete Fehler beheben, Doku nachziehen, Fragen beantworten.
- Anlass: In der Runde 16:51 wurden ohne Rückfrage Sprung- und Sturzregeln, Puste, Baumklettern mit „versteckt" und das Ausblenden der Ego-Hand eingebaut.

## Nachtrag 13.11.2026, 11:22 – Alt und Neu sind getrennt

Entscheidung des Projektinhabers: „Alles alte ist Erfahrung, auf die man sich beziehen kann“; die Systeme werden für den neuen Motor neu gebaut; „nochmal frisch anfangen“. Und: „die Ideen für das Gameplay und System sind wichtig, damit wir später drauf aufbauen können“.

1. **`alt/` ist eingefroren.** Dort liegt das alte Spiel mit Code, Bildern, Tests, Werkzeugen, Docs und Karte 1. Nichts darin wird geändert; der Abnahme-Check prüft das gegen die git-Marke `alt-getrennt-1113`.
2. **Kein Code aus `alt/` ins neue Spiel**, und keine Datei der neuen Seite verweist dorthin (der Abnahme-Check prüft es). Ausnahme: `tools/originale.py` liest die Bild-Links der alten Bilder mit, damit die Liste der Originale vollständig bleibt.
3. **Vor dem Bauzettel jedes Systems den passenden Abschnitt in `erfahrungen.md` lesen** und im Bauzettel sagen, was von dort übernommen, geändert oder gestrichen wird. `erfahrungen.md` steht in den Leselisten des Quellen-Registers.
4. **Daten statt Code:** Was an Zahlen mitkommt, liegt in `daten/` (`preise.json`, `erfahrung-altes-spiel.json`). Die alten Tabellen sind Erfahrungswerte, nicht maßgeblich; was gilt, entscheidet der Plan des neuen Systems.
5. **Grundformen der Nacht zum 13.11.** (Fahren, Verkehr in der Welt, Passanten) werden beim richtigen Bau ersetzt, nicht erweitert.
6. Fehlerliste, neu: **F24 – Liste der Originale nicht nachgezogen.** Nach dem Erzeugen der 17 Bilder der Nacht (Karo-Probe, Welt-Kit) lief `tools/originale.py` nicht; das Lade-Skript beim Projektinhaber kannte sie deshalb nicht, obwohl ans Sichern erinnert wurde. Gefunden beim Vergleich vor und nach der Trennung. Regel: nach jedem fal-Lauf sofort `python3 tools/originale.py` und die neue Lade-Datei schicken.
7. Fehlerliste, neu: **F25 – Uhrzeiten in Docs geschätzt.** In den Docs vom 13.11. vormittags standen Uhrzeiten, die bis zu 45 Minuten vorausliefen („11:30“ für etwas, das um 11:05 geschrieben wurde) – Entscheidungen von 11:11 und 11:22 sahen dadurch älter aus als die Docs davor. Berichtigt. Regel: Uhrzeit vor dem Eintragen mit `date` nachsehen. **Wieder 14.11., 03:07:** „Ergebnis B0 (… 03:20)“ geschrieben, statt die Zeit aus `date` zu nehmen. Seit 03:08 prüft `regelcheck.py uhrzeit` alle Zeitangaben von heute in allen Plan-Docs gegen die Dateizeit. Nachtrag 10:24: Beim Bauzettel „Flaches Gelände“ habe ich wieder Uhrzeiten geschätzt (10:30 und 10:32, um 10:22). Die neue Uhrzeit-Prüfung hat beide gefunden. Nachtrag 10:37: Und wieder, `ursachen.md` mit „10:44“ um 10:36. Lehre: Die Kopfzeile eines Docs schreibe ich erst nach `date` im selben Befehl, nie im Text aus dem Kopf.
8. Fehlerliste, neu: **F26 – Prüfer auf ein gesperrtes Preset losgelassen (13.11., 13:25).** Für eine Gegenprobe lief `stadt_pruef.py` auf der Karte im gesperrten Preset Entwurf 13 und schrieb dort seinen Bericht hinein; `preset check` meldete „beschädigt“. Aus git wiederhergestellt, Prüfsummen stimmen wieder. Ursache: nicht bedacht, dass der Prüfer neben die Karte schreibt. Maßnahme: Der Prüfer schreibt in `presets/` nichts mehr (nur lesen); nach jeder Kartenrunde `preset check` für alle gesperrten Stände.
9. Fehlerliste, neu: **F27 – Das Messwerkzeug kam nach dem Fehler (13.11., 14:42).** Die Höhenfehler der Straßen (Ring stürzt 28 m ins Tal, Wohnstraße 20 % schief, Stufen an Brücken) lagen seit dem Rohbau in der Welt. Bemerkt hat sie der Projektinhaber auf Standbildern; erst danach entstand `pruef_strassenhoehe.py`. Ursache: Geprüft wurde nur, was die Messlatten des jeweiligen Bauzettels nannten (Felder frei, Autolauf kommt an, Sockel der Häuser) – nie die Frage „zeigt die Welt, was die Karte weiß?“ für jede Angabe der Karte. Der Projektinhaber: „Das ist gravierend … da sollte man auch alle tools sich ausdenken und schreiben, BEVOR, nicht DANACH.“ Maßnahme: Regel „Erst messen, dann bauen“ (Nachtrag 14:42).
10. Fehlerliste, neu: **F28 – Die Bildrate in der Anzeige konnte nie unter 20 fallen (13.11., 16:12).** Der Motor begrenzt den Spielschritt auf 50 ms; die Anzeige oben rechts rechnete mit diesem begrenzten Wert statt mit der echten Bildzeit. Langsamer als 20 Bilder/s war darum unsichtbar. Gefunden beim Beheben der Entwickler-Hilfen, die die Anzeige verdeckten. Frühere Messungen auf dem Rechner des Projektinhabers (120 Bilder/s) sind davon nicht betroffen; Tests ohne Grafikkarte zeigten falsche 20 statt rund 1,5. Behoben: Anzeige misst die echte Bildzeit. Noch so im ruhenden `probe_motor.html` (wird beim Wiederaufnehmen behoben). Lehre zu F27: auch die Messanzeige selbst messen.
11. Fehlerliste, neu: **F29 – Der Sammellauf meldete „ok“, obwohl die Autoläufe nicht ankamen (13.11., 17:46).** Nach dem feineren Gelände zeichnet die Welt hier ohne Grafikkarte langsamer; die Autoläufe in `welt-felder-autolauf` brachen nach ihrer Zeitgrenze ab („fertig“: false, „abbruch“: true). Der Sammellauf suchte nur nach „haengt“, „zu“ und Seitenfehlern – ein nicht angekommener Lauf galt als bestanden. Behoben: Der Sammellauf zählt „fertig“: false, „abbruch“: true und „NICHT BESTANDEN“ als Fehler; beide Autolauf-Tests rechnen mehr Schritte je Bild und haben mehr Zeit. Lehre: Ein Test, der aufhört, ist nicht bestanden – das Ergebnis lesen, nicht nur das Fehlen von Fehlermeldungen.
12. Fehlerliste, neu: **F30 – Die Prüfung maß, wo man geht, nicht, was man sieht (13.11., 18:22).** Der Projektinhaber sah im Video einen Buckel am Anfang der neuen Brücke Ring Ost. Die Sturzkarte fand nichts: Sie misst die Laufhöhe, und die war stetig. Der Fehler lag dazwischen: Auf den Übergangsstücken lag eine Brückenplatte, die Figur ging aber bis 0,3 m tiefer auf dem Boden (Schwelle im Motor), die Randlinie sprang zwischen Platte und Boden. Dazu waren die Proben zu grob für eine 1 m schmale Stelle. Bei der ersten Behebung entstand ein neuer Fehler – am freien Plattenende reichte die Platte als unsichtbare Kappe bis 6 m weiter –, den die Sturzkarte sofort zeigte (C von 1 auf 26 Schritte). Behoben: Platte nur, wo beide Enden hoch liegen, ohne Kappe über das freie Ende; Laufhöhe und Markierung nehmen die Platte, sobald sie nicht unter dem Boden liegt; am Plattenende trägt ein Feld Boden auf Plattenhöhe (Widerlager). Neu gemessen: K6 (Oberseite jedes Brückenstücks gegen die Laufhöhe, 13 × 13 Proben je Stück), G (Buckel oder Kante beim Gehen), Selbsttest prüft die Markierung gegen die Laufhöhe im Motor selbst. Lehre: Für alles, was gezeichnet wird und begangen wird, beide Höhen messen und gegeneinander halten; Probenabstand kleiner als die kleinste Stelle, die man finden will.
13. Fehlerliste, neu: **F31 – „Wasser 7,7 m schief“ war die Brückenplatte (13.11., 20:55).** Die Prüfung P1 nahm die Laufhöhe; über dem Wasser ist das die Brückenplatte. Das Wasser selbst lag an den Feldmitten auf 0 bis 2,5 m; schief sah es aus, weil es als Bild auf die Böschung gemalt war. Gefunden beim Bau von Stück 1, Prüfung neu gefasst (Spiegel, Grund, trockene Senke) und mit einer Gegenprobe auf der alten Welt bestätigt. Lehre: Eine Prüfung sagt, was sie misst (Laufhöhe oder Bild), nicht was gemeint ist; bei jeder neuen Zahl kurz nachsehen, woraus sie entsteht.
14. Fehlerliste, neu: **F32 – Brückenloch als behoben gemeldet, ohne das Loch zu messen (13.11., 22:52).** Gemeldet war ein Loch seitlich an den Brückenanfängen. Ich habe Widerlager gebaut und „fertig“ gesagt, gemessen aber nur Sturzkarte, Bauprüfung und Wege. Die Sturzkarte zählt Stürze in Wasser- und Uferfelder nicht. Das Loch (Graben bis 6 m tief zwischen Gehweg und Flügelmauer, an 7 von 12 Brückenenden) blieb, der Projektinhaber fand es um 23:15 wieder. Lehre: Zu jedem gemeldeten Fehler zuerst eine Messung genau dieser Wirkung schreiben (hier K7) und den Ausgangswert festhalten. „Behoben“ erst, wenn diese Messung 0 zeigt und das Bild der gemeldeten Stelle aus demselben Blickwinkel vorliegt.
15. Fehlerliste, neu: **F33 – Marktplatz mit 1 m Stufe, gesehen und weggelegt (13.11., 21:00–23:30).** Meine Regel „Plätze eben“ legte Plätze am Hang waagerecht. An den Rändern entstanden Stufen bis 1 m: Marktplatz, Basketballplatz, Parkplatz. Die Sturzkarte zählte sie im Sammelposten F, P4 meldete „Marktplatz 1,8 m“. Ich habe beides auf die Befundliste gelegt, ohne die größte Stelle anzusehen. Der Projektinhaber fand es um 23:30. Lehre: siehe Nachtrag 23:39.
16. Fehlerliste, neu: **F34 – Sprungpunkte umbenannt, Test nicht laufen lassen (13.11., 23:59).** Für das gruppierte Entwickler-Menü bekamen die Sonderbauten ihre Marke im Namen („Supermarkt Penner“). Der Test welt-lieferung2 sucht sie nach dem alten Namen und schlug fehl. Gesehen erst im Sammellauf am 14.11., 00:45. Lehre: Wer Namen oder Daten ändert, die ein Test liest, lässt diesen Test sofort laufen (grep nach dem Namen in test/).
17. Fehlerliste, neu: **F35 – Häuser am Hang gebaut, ohne die Grundannahme zu messen (14.11., 00:55).** Ich nahm an, die Felder eines Hauses decken sich mit seinen Wänden. Sie sind größer. Das Abgraben machte Gräben zwischen Wand und Feldgrenze (Sturzkarte E 154 → 350) und wurde zurückgenommen. Fünf Minuten Messen vorher hätten es gezeigt. Lehre: siehe Nachtrag 01:36, Punkt 1.
18. Fehlerliste, neu: **F36 – Zahl aus dem Quelltext nach dem ersten Blick festgeschrieben (14.11., 02:04).** Die Kletterhöhe von San Andreas stand als „2,4 m Stand, 2,9 m Sprung“ in Studie, Register und zwei Antworten. Gelesen hatte ich nur die Prüfkugeln, nicht die Aufrufer (Sprung oder Stand) und nicht, dass die Kugeln ab der Figur im Sprung zählen. Richtig: etwa 2,8 m aus dem Stand, 3,2 m aus dem Sprung (korrigiert 02:34). Lehre: Eine Zahl aus fremdem Code erst nennen, wenn alle Stellen gelesen sind, die sie benutzen (Aufrufer, Einheiten, Bezugspunkt); bis dahin „vorläufig, nicht fertig gelesen“ dazuschreiben.
19. Fehlerliste, neu: **F37 – Ebenen an Höhenlinien statt an Grenzen; Annahme über „Hof“ nie geprüft; Bildrunde ausgelassen (14.11., 03:48, Beschwerde 10:01).** B1 legte die Höfe auf Ebenen im Abstand von 3 m, und die Grenze zwischen zwei Ebenen lag dort, wo das geglättete Gelände eine Höhe kreuzte. Feldart 8 „Hof“ ist aber nicht der umschlossene Hinterhof, sondern das zusammenhängende Freigelände zwischen den Häusern: Die größte „Hof“-Fläche hat 8,3 ha und läuft über Ostkreuz und Hafen; 26 Flächen über 5.000 m² sind 58 % aller Hoffläche. So entstanden Kanten mitten auf offenen Flächen, ohne Mauer, Haus oder Grundstück, an dem sie stehen könnten – unrealistisch. Dazu: Die feste Bildrunde (55 Standorte, Regel 14) habe ich vor der Lieferung nicht laufen lassen, nur fünf eigene Blicke; auf zweien war die Kante im Freien zu sehen, und ich habe sie für gewollt gehalten. Lehren: (1) Jede Annahme über die Bedeutung einer Kartenart an den Daten prüfen (Größe, Zusammenhang), bevor eine Regel darauf baut – sie gehört in „## Annahmen“. (2) Stufen im Gelände stehen in echt an Grenzen (Mauer, Haus, Grundstück, Straße), nie an einer Höhenlinie. (3) Die feste Bildrunde läuft vor jeder Lieferung, die das Aussehen ändert; eigene Blicke ersetzen sie nicht. (4) Was eine Zahl verbessert (F 4.445 → 3.161), kann das Bild verschlechtern – Zahlen ohne Bild sind keine Abnahme. (5) „Kanten in Kletterhöhe 191 → 4.789“ habe ich als Gewinn gemeldet; Kletterkanten sollen aber echte Dinge sein (Mauer, Zaun, Container, Bauzettel B3), keine Geländestufen.
20. **Erster Lauf des zweiten Prüfers (14.11., 10:57):** Er fand im Bauzettel „zwei Schichten“ eine falsche Angabe von mir (32-ha-Block mit der 8,3-ha-Hof-Fläche – geschlossen, nicht gemessen), eine Unsinns-Regel (Grundstücke nach nächstem Haus, obwohl in `haus` Bahndamm und Kräne stehen), die nicht haltbare Zusage „Häuser und Läden bleiben“ und vier Stellen im Code, die ich für bloße Einstellungen gehalten hatte. Das ist dasselbe Muster wie F35–F37. Der zweite Prüfer wirkt; er bleibt Pflicht. Danach noch einmal F-Muster: Meine Änderung am Zettel schlug fehl (Python-Ersetzung mit falsch maskierten Zeichen, Abbruch), die folgenden Befehle liefen trotzdem weiter, die Abnahme bestand, weil sie nur die Überschrift „## Zweiter Prüfer“ suchte, und die alte Fassung ging ins Projekt. Bemerkt habe ich es an der Fehlermeldung. Lehre: Befehlsketten mit `set -e` bzw. `&&`; Abnahme sucht Inhalt ("Unabhängiger Agent, Bericht"), nicht nur Überschriften. **Zweiter Lauf (Zettel „Generator neu“):** wieder Datenbedeutung geschlossen statt gelesen – `z_m` für die Höhe an der Tür gehalten (es ist der höchste Punkt unter dem Haus, bergseitig), „die Karte gibt das Gelände nur alle 12 m weiter“ als Ursache genannt (die Welt liest `hoehe.npy` je Feld direkt), Hof-Felder „überwiegend Hausgrundstücke“ angenommen (58 % liegen in 26 Flächen über 5.000 m²). Der Prüfer fand alle drei.
21. Fehlerliste, neu: **F38 – Polygone anders gerastert als der Generator, und die eigene Prüfung mit demselben falschen Raster (14.11., 11:45, gefunden vom zweiten Prüfer 11:58).** `karte_arten.py` und `karte_grundstuecke.py` füllten Hausgrundrisse mit `cv2.fillPoly` in einfacher Auflösung. `stadtgen` rastert vierfach überabgetastet und nimmt die Feldmitte. Das ergab einen halben Feld-Versatz: 10.169 Felder zu viel, 1.938 echte Hausfelder fehlten. Meine Selbstprüfung meldete 0 Häuser ohne Grundstück, echt waren es 392, und 304 Hausgrundstücke lagen auf dem Gehweg. Meine Prüfung konnte das nicht finden, weil sie mit demselben Raster rechnete wie der Bau. Dazu: 613 „geteilte“ Häuser habe ich als Messfehler (gemeinsame Wände) erklärt, statt zu fragen, warum Wandfelder überhaupt doppelt sind. Außerdem stand im Bauzettel eine Aussage zu den zwei Restfällen, die ich erst nach dem Schreiben geprüft habe (halb falsch). Lehren: (1) Eine Prüfung muss gegen eine unabhängige Wahrheit messen (hier T==5 der Karte), nicht gegen das eigene Zwischenergebnis. (2) Wer Daten des Generators nachbildet, liest zuerst, wie der Generator sie erzeugt (`stadtgen.feld()`, `poly()`), und prüft die Deckung (jetzt: 0 zu viel, 0 fehlend). (3) Eine überraschend große Zahl (613) ist ein Hinweis auf einen Grundfehler, keine Messungenauigkeit. (4) Erst messen, dann den Satz schreiben.
22. **Nachtrag zu F38 (14.11., Zufahrten, dritte Prüfung):** Wieder hat die Selbstprüfung nur gemessen, was leicht zu messen war (Länge, Rand am Gehweg), nicht das, worauf es ankommt (Breite überall, keine Mauer). Ergebnis „in Ordnung“ bei einer 3 m schmalen Zufahrt und einem Weg durch die Werksmauer. Und mein Bild zeigte die Mauer nicht, der Projektinhaber konnte es also nicht sehen. Lehre: Bei jeder neuen Regel zuerst aufschreiben, was sie in echt erfüllen muss (hier: 6 m breit, durchs Tor), und genau das prüfen. Das Bild zeigt alles, woran die Regel scheitern kann.
23. **Schritt 4, Erdbau (14.11.2026, 13:26): Testwerkzeug sprang an falsche Orte.** `test/welt-bilder.cjs` nahm die Nummer des Knopfs im Entwicklermenü als Nummer des Orts. Seit das Menü gruppiert ist (13.11., 23:57), treffen die Sprünge falsche Orte. Bilder seitdem zeigten also womöglich andere Stellen als benannt. Behoben (Klick auf den Knopf). Dazu: Drei meiner acht Erdbau-Teststellen standen zuerst im Wasser oder an einer Wand. Gefunden habe ich das nur durch die eigene Bildkontrolle vor der Lieferung. Lehre: Jede Teststelle, die an den Projektinhaber geht, vorher selbst anspringen und ansehen.
24. Fehlerliste, neu: **F39 – Regel in den Daten, Bauwerk fehlt in der Welt: schwebende Haustüren (14.11.2026, 13:55, Bild des Projektinhabers 13:54 „What the actual fuck…“).** Der Erdbau legt den Fußboden bergseitig (H3) und rechnet mit „Stufen bis 1,2 m vor der Tür“. Stufen als Körper gibt es in der Welt aber nicht. Im Erdbau-Modus hatte ich die Türanpassung der alten Welt abgeschaltet. Folge: 441 Haustüren liegen über 0,35 m über dem Boden davor, 117 über 1 m, 23 über 2 m, ohne Stufe. Dazu Hofebenen 0,7 m über dem Gehweg als Steinblock. Keine meiner Prüfungen misst „Tür über Boden ohne Stufe“. Meine eigene Bildkontrolle zeigte die Sockelbänder, und ich habe sie als „gut, Hanggeschoss“ durchgewinkt. Der zweite Prüfer bekam die Frage nicht gestellt. Lehren: (1) Jede Regel, die ein Bauwerk voraussetzt (Stufe, Treppe, Mauer, Geländer), gilt erst, wenn das Bauwerk in der Welt steht; vorher zählt die Stelle als Fehler. (2) Bei der Bildkontrolle frage ich: Würde das in echt so aussehen? Nicht: Passt das zur Regel? (3) Prüfung neu: Tür über dem Boden davor ohne Stufe.
25. Fehlerliste, neu: **F40 – Ein Prüfwerkzeug las Karte 2, obwohl es Karte 3 prüfte (14.11.2026, 17:22).** Die Sturzkarte (`pruef_sturz.py`) nahm die Plätze für Prüfung H immer aus `art/karte2/block.json`. Auf Karte 3 meldete sie dadurch eine „Kante an einem Platz“, wo in Karte 3 gar kein Platz ist. Außerdem schrieb sie ihren Bericht immer nach `art/karte2/pruef-sturz.json`, auch bei Karte-3-Läufen. Gefunden hat das die neue Prüfung K in `tools/karte3/pruef.py` (Karte 2 unverändert); die Datei ist aus git wiederhergestellt. Behoben: Die Spieldatei nennt ihre Plätze selbst (`D.plaetze`), der Bericht geht in den Ordner der geprüften Karte. Lehre: Bevor ein Prüfwerkzeug auf eine neue Karte losgelassen wird, nachsehen, welche Dateien es außer der Spieldatei liest und schreibt (grep nach `art/karte2`).
26. Fehlerliste, neu: **F41 – Der Netz-Prüfer prüfte weniger, als der Bauzettel versprach (14.11.2026, 18:55).** Der Bauzettel nannte „S6 Knotenabstand nach Klasse“; der Prüfer nahm überall 42 m. S2 (Schnellstraße nur an Hauptstraßen) und S16 (Kurvenradius) fehlten ganz. Ein Platz galt als Straßenende, Wendestellen waren nur ein Merkmal ohne gebaute Fläche, und große Blöcke fielen durch den Median. Alle Prüfer meldeten „in Ordnung“, gefunden hat es erst der zweite Prüfer (15 Befunde). Behoben: S2, S6/S6b nach Klasse, S16, Grün ohne Autos, Wendekreis als Pflicht, Kartenrand nur für Hauptstraßen, K5b Großblöcke. Lehre: Vor dem Bau jede Zeile im Abschnitt „Woran man sieht, dass es fertig ist“ gegen den Code des Prüfers abhaken; was nicht drinsteht, ist nicht geprüft.
27. Fehlerliste, neu: **F42 – Eine Prüfung im Generator lehnte genau das ab, was eine andere Regel verlangt (14.11.2026, 22:39).** Die Parallel-Prüfung (S10) wertete eine Straße in gerader Verlängerung jenseits der Kreuzung als „dicht daneben“. Damit fiel jede Teilung durch, die gegenüber einer Einmündung anschließen sollte (S5: aus T wird Kreuzung). Folge: viele ungeteilte Blöcke, die als „Großblöcke“ und dann als Sonderflächen durchgingen – der Projektinhaber hat sechs davon bestätigt, fünf waren nur Reste des Fehlers. Dazu nahm der Generator an einem Knoten manchmal die falsche Zielstraße (die Einmündung statt der Querstraße), und der Prüfer sah Kreuzungen des Hauptnetzes gar nicht. Lehre: Wenn der Generator viele Flächen „nicht teilen kann“, die Gründe auszählen und den häufigsten an einem Beispiel nachrechnen, bevor Reste eine Bedeutung bekommen.
28. Fehlerliste, neu: **F43 – Straße verlegt, Grenze nicht (14.11.2026, 23:29).** In Lieferung 0 wurden Feldstraße und Chaussee verlegt, die Viertelgrenzen blieben auf der alten Linie. Ein Streifen „Brache“ (keine Autos) lag danach neben der neuen Feldstraße; eine Nebenstraße endete deshalb davor mit Wendekreis halb auf der Feldstraße. Dazu: ein Fehler (Bordstein auf der Mittelachse von Wegen ohne Fahrbahn) war um 21:40 nur bei den Fußgängerzonen behoben worden, nicht bei allen Wegen derselben Art. Lehre: Wer eine Linie verlegt, sucht alle Daten, die auf der alten Linie lagen (Grenzen, Plätze, Sprungpunkte), und passt sie mit an. Ein behobener Fehler wird an allen Stellen derselben Ursache behoben – erst nach der Ursache suchen, dann nach weiteren Fällen.
29. Fehlerliste, neu: **F44 – Linien aus dem Raster zurückgerechnet statt aus der Regel (15.11.2026, 12:35).** Die Grundstücksgrenzen wurden aus den vereinfachten Umrissen der 3-m-Felder gezeichnet. Sie wirkten „unlogisch/willkürlich/ungenau“, waren an schrägen Ecken gestrichelt und ragten an den Enden bis knapp 1 m in den Gehweg (Meldung 12:25). Die Prüfung F11 ließ je 1 m an den Enden aus und sah das deshalb nicht. Lehre: Linien, die man sieht, werden aus der Regel gebaut, die sie erzeugt (hier: Teilungsstellen rechtwinklig zur Straße), nicht aus einem groben Raster zurückgerechnet. Eine Prüfung misst gegen das, was im Bild zu sehen ist (sichtbares Straßenband statt Felder), und lässt keine Stellen aus – gerade die Enden nicht.
30. Fehlerliste, neu: **F45 – Regel erfunden statt aus den Studien gebaut (15.11.2026, 12:53).** Die Grundstücke wurden nach „jedes Feld zur nächsten Straße“ geteilt. Diese Regel steht in keiner Studie, und aus ihr entstehen Diagonalen, Dreiecke und Sterne, die es in keinem echten Kataster gibt. Die Leseliste des Startlaufs (14 Docs, „vor dem Bau ganz lesen“) wurde nicht gelesen, nur die Fehlerliste. Bei der Bildkontrolle wurde „plausibel“ gesagt statt mit echten Karten verglichen. Der zweite Prüfer meldete 311 Keile, sie blieben als „Hinweis“ stehen. Nach der Meldung 12:25 wurde nur die Darstellung nachgebessert (F44), nicht die Regel. Lehre: Jede Bauregel nennt vor dem Bau ihr Vorbild aus den Studien (kartenregeln A-Regeln, Karten-Vorlagen) und wird an einem Bild gegen dieses Vorbild geprüft, bevor sie in die ganze Stadt geht. Die Leseliste wird gelesen, nicht gefiltert. Meldet der Prüfer etwas, das es in echt nicht gibt, ist das ein Fehler, kein Hinweis.
31. Fehlerliste, neu: **F46 – Auftrag erst während der Arbeit eingetragen, Uhrzeit wieder geschätzt (15.11.2026, 13:14–13:36).** Viermal (Aufträge 13:14, 13:29, 13:41, 13:52) wurde erst gearbeitet und der Auftrag danach in `auftraege.json` geschrieben (Regel 8: vor der Arbeit); beim Nachtragen um 13:53 stand dort zuerst wieder eine geschätzte Uhrzeit („13:55“). In den Stadtbau-Regeln stand „13:40“, geschrieben um 13:33 (F25 wieder; die Uhrzeitprüfung hat es gefunden). Eine eigene Prüfung zählte das Wort „teilung.py“ in Kommentaren statt echter Aufrufe. Lehre: Der erste Befehl jedes Auftrags ist sein Eintrag in `auftraege.json`. Uhrzeiten nur aus `date` im selben Befehl, der den Text schreibt. Prüfungen messen das Gemeinte (Aufrufe, Daten), nicht Wörter.

## Nachtrag 13.11.2026, 11:55 – Ideen-Durchgang vor Gamedesign

Regel des Projektinhabers: „Bevor wir Gamedesign machen und Systeme irgendwo einbauen, gehen wir nochmal alles einzeln durch, um zu schauen ob alle damaligen ideen noch viable und aktuell sind.“

1. **Keine Idee aus `erfahrungen.md` gilt als beschlossen**, auch nicht die mit [W] gekennzeichneten Wünsche von damals. Sie stammen aus einem anderen Spiel (Draufsicht, flache Karte, anderer Stil, anderer Ort).
2. **Vor dem Gamedesign eines Systems** – also vor seinem Plan und seinem Bauzettel – wird der passende Abschnitt **Punkt für Punkt mit dem Projektinhaber durchgegangen**: bleibt, wird geändert, fällt weg, oder offen. Ich lege die Punkte vor und sage zu jedem, was aus heutiger Sicht dafür und dagegen spricht (neuer Motor, drei Sichten, Stadt von 1996, finaler Stil, spätere Entscheidungen); entschieden wird von ihm.
3. Das Ergebnis steht in `erfahrungen.md` Abschnitt 23 und in der Entscheidungsliste. Erst danach entsteht der Plan des Systems.
4. Das gilt genauso für die Plan-Docs vom 11. und 12.11. (Bevölkerung, NPC-System, Immobilien, Bausystem, Mehrspieler), bevor aus ihnen gebaut wird.

## Nachtrag 13.11.2026, 12:15 – Dev-Buch

Auftrag des Projektinhabers: „Dev-Buch anfangen, retrospektiv schreiben und immer updaten wenn was passiert, PDF Buch mit informativen aber gut verdaulichen Texten mit passender Dokumentation mit Bildern von allem.“

1. **Text:** `docs/buch/dev-buch.md` (Markdown, Bilder mit `@bild` / `@bilder`). **Bau:** `python3 tools/buch.py` → `dist/THE-BLOCK-Dev-Buch.pdf`.
2. **Immer nachziehen, wenn etwas passiert:** am Ende jedes Auftrags, der etwas entschieden, gebaut oder gelernt hat, eine Zeile ins Logbuch (letztes Kapitel, Zeit von `date`); bei größeren Schritten (abgenommene Lieferung, neues System, neue Karte) ein eigenes Kapitel mit Bildern aus den Prüfbildern. Danach das PDF neu bauen und mitschicken.
3. **Ton:** informativ, gut verdaulich, ohne Fachsprache; ehrlich auch bei Fehlern. Zitate des Projektinhabers im Wortlaut.
4. **Bilder:** nur aus dem Projekt (Prüfbilder, Pläne, Stilvorlagen); jedes Bild vor dem Einbau ansehen. Das Buch darf auf Bilder in `alt/` verweisen (sie sind eingefroren und bleiben stabil) – die einzige erlaubte Verbindung der neuen Seite zu `alt/` neben `tools/originale.py`.
5. **Vor dem Schicken:** Seitenübersicht ansehen (Umbrüche, Bilder, Tabellen).

**Geändert 13.11., 13:21:** „Ab jetzt: nicht jedes mal Dev-Buch update, sondern nur einmal am Tag. Das sollte ressourcen sparen und die antwortzeit kürzer halten.“ Punkt 2 gilt jetzt so: **einmal am Tag** (am Ende des Arbeitstags oder beim ersten Auftrag des nächsten Tags) das Logbuch aus der Entscheidungsliste nachtragen, PDF einmal bauen und schicken. Zwischendurch kein Buch-Bau.


## Nachtrag 13.11.2026, 14:42 – Erst messen, dann bauen
Auftrag des Projektinhabers: „Sowas müssen wir testen, fixen und absehen. … sowas darf in Zukunft nicht mehr passieren, wir geben uns mühe und sind sorgfältig, da sollte man auch alle tools sich ausdenken und schreiben, BEVOR, nicht DANACH.“

1. **Prüfwerkzeug vor dem Bau.** Jeder Bauzettel bekommt den Abschnitt „Was kann unbemerkt falsch sein – und womit messen wir es?“. Für jede Angabe, die das neue Stück liest oder erzeugt (Höhe, Lage, Größe, Richtung, Menge), steht dort eine Messung. Die Werkzeuge dafür werden **vor** dem Bau geschrieben und einmal auf den alten Stand losgelassen (Ausgangswert). Ohne diesen Abschnitt und ohne Ausgangswert kein Bau.
2. **Karte gegen Welt, für alles.** `tools/pruef_welt_karte.py` und `tools/pruef_strassenhoehe.py` fragen für jede Angabe der Karte: Zeigt die Welt das so? Sie laufen im Sammellauf mit, nach jeder Kartenrunde und nach jeder Lieferung der Welt. Kommt eine Angabe dazu, kommt eine Prüfung dazu (der Wächter der Felder erinnert daran).
3. **Suchlauf statt Zufallsfund.** Vor jedem neuen System: einmal gezielt fragen „Was könnte sich hier verstecken?“, die Vermutungen aufschreiben und jede messen – auch die, die unwahrscheinlich wirken.
4. **Was nur das Auge sieht, bekommt eine feste Bildrunde:** dieselben Standorte in jeder Lieferung (Rundgang über die ganze Karte), damit der Projektinhaber nicht zufällig auf Fehler stoßen muss. (Werkzeug dafür: noch nicht gebaut – Vorschlag.)
5. Ein Befund ohne Behebung ist erlaubt, ein unbemerkter Fehler nicht: Befunde stehen mit Maß und Ort im Systemcheck, bis sie behoben sind.

## Nachtrag 13.11.2026, 19:21 – Schneller arbeiten: Prüfen nach Größe des Schritts
Frage des Projektinhabers (19:12): „Warum dauern die Aufträge so lange gerade?“ – Antwort: Sammellauf rund 18 Minuten, zwei Neubauten je Änderung, drei Runden für einen Fehler, Doku an vier Stellen. Auf den Vorschlag (19:21): „Sehr gut, trag das als regeln ein alles“.

1. **Kleiner Fehler (gemeldet oder gefunden): Schnellprüfung.** `sh tools/welt_schnell.sh <arbeitsordner>` – nur die Welt neu bauen, dann Sturzkarte und Bauprüfung, dazu ein gezielter Blick auf die Stelle (Bild oder Höhenschnitt). Gemessen am 13.11.: 19 Sekunden statt rund 30 Minuten. Den Rohbau nur bauen, wenn ein Test oder eine Prüfung ihn braucht.
2. **Sammellauf und Bildrunde einmal am Ende einer Lieferung**, nicht nach jedem kleinen Fix. Die Autoläufe (`rohbau-1b`, `welt-felder-autolauf`, zusammen rund 10 Minuten) nur, wenn sich Bewegung oder Kollision im Motor ändert. Grenze, vorab gesagt: Ein Fehler, den nur der volle Lauf findet, fällt erst am Ende der Lieferung auf.
3. **Doku knapp:** Ein kleiner Fix bekommt einen kurzen Eintrag in `entscheidungen.md` (und, wenn es ein Fehler von mir war, einen in der Fehlerliste). Bauzettel, Prüfkatalog, Systemcheck und Projekt-Docs werden am Ende einer Lieferung nachgezogen. Die Auftragsliste mit Abnahme-Check bleibt Pflicht (Regel 8).
4. **Erst die ganze Stelle durchdenken, dann ändern.** Vor dem ersten Eingriff alle Folgen der Änderung durchgehen (wer liest diese Angabe noch? was liegt daneben, davor, dahinter?), damit ein Fehler in einer Runde behoben ist – nicht in drei wie am 13.11. beim Buckel am Ring Ost (Kappe hinter dem Plattenende, Mulde, Boden über der Platte).
5. Unverändert gilt: Prüfwerkzeuge vor dem Bau (Nachtrag 14:42), Ausgangswert vor jeder Lieferung, nichts als fertig melden, was nicht gemessen ist.

## Nachtrag 13.11.2026, 22:10 – Abkürzungen und Testszenarien immer gleich mitbauen
Auftrag des Projektinhabers: „Bitte generiere ab jetzt immer direkt abkürzungen oder testszenarien mit.“
1. **Zu jedem neuen Stück, jedem behobenen Fehler und jeder offenen Stelle der Befundliste kommt im selben Bau ein Sprungpunkt in die Welt** (Liste der Orte, Name „Test: …“, mit Blick auf die Stelle; bei offenen Stellen „(offen)“ im Namen). In `tools/welt_bau.py` beim Block „Gemeldete Stellen“.
2. Braucht eine Stelle mehr als einen Blick (ein Ablauf: Brücke hinauflaufen, Tür erreichen, Auto über die Kante fahren), kommt ein Testszenario dazu – als Test in `test/` und, wo es dem Projektinhaber hilft, als Sprungpunkt am Anfang des Ablaufs.
3. In jeder Antwort, die etwas Gebautes meldet, stehen die Namen der Sprungpunkte, damit der Projektinhaber direkt hinspringen kann.

## Nachtrag 13.11.2026, 23:39 – Was wir aus Brückenloch und Marktplatz lernen (F32, F33)
Frage des Projektinhabers: „Was lernen wir noch draus?“
1. **Kein Sammelposten ohne Blick.** Jede Prüfart zeigt ihre fünf größten Stellen. Was über einer festen Grenze liegt, ist ein Fehler mit eigener Zeile und kein Posten. Auf die Befundliste kommt etwas nur, wenn die größte Stelle angesehen ist (Bild oder Höhenschnitt).
2. **Jede neue Bauregel schafft Nähte.** Der Bauzettel nennt die Kanten, die eine Regel neu erzeugt, zum Beispiel Platz gegen Straße oder Brücke gegen Ufer. Die Prüfung dafür läuft vor dem Bau und hält den Ausgangswert fest.
3. **Gemeldeter Fehler: erst die Messung der Wirkung, dann der Fix** (F32). „Behoben“ heißt: Diese Messung zeigt 0 und es liegt ein Bild aus dem Blickwinkel der Meldung vor.
4. **Eine seltsame Zahl wird sofort bis zur Ursache verfolgt**, statt sie zu notieren (P4 „1,8 m“).
5. **Die Bildrunde schaut auf die Nähte**, also auf die schlimmsten Stellen der Sturzkarte, nicht nur auf Übersichten.
6. **Die meisten Fehler entstehen beim Übersetzen der Karte in 3D.** Langfristig legt der Generator Höhen von Plätzen, Brückenköpfen und Rampen fest, statt dass die Welt sie erfindet. Das gehört in den Bauzettel für den Generator-Umbau.

## Nachtrag 13.11.2026, 23:57 – Entwickler-Menü in Gruppen
Wunsch des Projektinhabers: „Das Devmenü ist super unübersichtlich, pack bitte alles in Kategorien und pack die neuen Tests, die ich durchführen soll, immer in eine einzelne Kategorie ganz oben.“
- Die Sprungpunkte stehen in Gruppen: Neu zum Testen, Offene Befunde, Brücken und Wasser, Plätze und Hang, Läden, Gebäude, Sonderbauten, Hochbahn und Durchfahrten, Start und Viertel. Nur „Neu zum Testen“ ist beim Öffnen aufgeklappt.
- **Bei jeder Lieferung** setze ich `NEU_TESTS` in `tools/welt_bau.py` neu, mit den Sprungpunkten, die der Projektinhaber jetzt ansehen soll. Sie stehen nur in dieser Gruppe. Bei der nächsten Lieferung wandern sie in ihre Sachgruppe zurück. Die Antwort nennt dieselben Namen.

## Nachtrag 14.11.2026, 01:36 – Was wir aus Bauzettel A lernen (F34, F35)
Frage des Projektinhabers: „Was lernen wir aus den Fehlern?“
1. **Erst die Annahme messen, dann den Eingriff bauen.** Jeder Punkt eines Bauzettels nennt seine Grundannahme, zum Beispiel „Hausfeld = Haus“. Ein kurzer Blick auf die Daten bestätigt sie vor dem Bau (F35).
2. **Vor dem Entfernen messen, was das Teil geschützt hat.** Die Mauern an Brückenenden hielten Sturzstellen ab. Ohne sie kamen 7 kleine Stufen an Brückenecken dazu. Die Sturzkarte läuft deshalb einmal mit und einmal ohne das Teil, bevor es geht.
3. **Wer Namen oder Daten ändert, die ein Test liest, lässt diesen Test sofort laufen** (F34).
4. **Was nicht klappt, sofort sagen, nicht erst am Ende.** Ein Punkt, der scheitert oder zurückgestellt wird, geht gleich als kurze Nachricht an den Projektinhaber.
5. **Berichte beginnen mit dem Ergebnis in Zahlen,** zum Beispiel „7 von 9 Punkten gebaut, 1 halb, 1 nicht“, danach das Offene. Eine lange Liste „nicht geschafft“ ohne diese Zeile wirkt wie ein Scheitern (Missverständnis 01:20).
6. **Was sich bewährt hat und bleibt:**
   - Ausgangswerte vor dem Bau.
   - Bauen in eine eigene Datei (`AUS=…`), während der Sammellauf die alte prüft.
   - Ursache statt Symptom: Ein Höhenprofil am Ring Ost zeigte die Dezimeter-Rundung als echten Grund für den Buckel.

## Nachtrag 14.11.2026, 01:43 – Werkzeuge statt Gedächtnis
Kritik des Projektinhabers (01:37): „…dass du dich immer wieder nicht komplett auf unsere Ressourcen verlässt und manchmal nicht gründlich durchschaust, bzw. dich manchmal nicht an die bereits erstellten Regeln hältst.“ Belegt:
- Quellen-Check vor Bauzettel A nicht gelaufen. Die Abnahme prüfte nur „verkehr“, „weltaufbau“ war rot, ohne dass es auffiel.
- Leseliste nicht gelesen. Die Studien hatten Vorschläge zu Kai, Treppen und Hanghäusern, die ich übergangen habe.
- Uhrzeiten trotz `date` geschätzt (F25).
- Den Bauzettel nicht zum Okay gezeigt.
- Mit der Stufengrenze eine Bewegungs-Mechanik ohne eigenen Entwurf gebaut.

Okay 01:40. Ab jetzt halten Werkzeuge die Regeln ein:
1. **`python3 tools/start.py <system> <auftrag-id>` vor jedem Bauschritt.** Er zeigt Uhrzeit, Quellen-Check, Leseliste, Fehlerliste und Kurzregeln und schreibt den Stempel `docs/plan/start.json`.
2. **Abnahme, neue Daueranforderungen (`tools/regelcheck.py`):**
   - Start und Quellen-Check für das `system` des letzten Auftrags.
   - Uhrzeiten der Entscheidungsliste: nicht in der Zukunft, je Tag aufsteigend.
   - Neue Bauzettel haben „## Quellen“ und „## Annahmen“.
3. **Jeder Auftrag mit Bau trägt `system` in `auftraege.json`.** Fragen und reine Doku tragen keins.
4. **Neues Quellen-System „ufer“** (Bauzettel A). „weltaufbau“ ist repariert: Der Beleg Q-WA1 war seit „Boden formen“ veraltet.


**Nachtrag 14.11.2026, 10:11 – Bilder, die der Projektinhaber verstehen kann** (Wortlaut 10:10: „Ich kann manchmal nicht nachvollziehen was du meinst, vor allem bei den Bildern die du mir zeigst wenn du arbeitest. Sonst würde ich auch früher einschreiten.“)
- Jedes Bild an den Projektinhaber zeigt die Welt **aus Sicht der Figur** (Schulter), nicht von oben und nicht als Plan – außer er fragt danach.
- **Vorher und nachher nebeneinander**, an derselben Stelle, gleicher Blick.
- **Beschriftung im Bild:** Ort, was sich geändert hat, worauf man schauen soll (Pfeil oder Kreis).
- **Eine Frage je Bild:** „Ist das so richtig?“ – damit er einschreiten kann, bevor weitergebaut wird.
- Bilder kommen **vor** dem großen Bau (an einer Stelle zur Probe), nicht erst mit der Lieferung.

## Arbeitsweise ab 14.11., 10:49

**Nachtrag 14.11.2026, 13:26 (Wunsch 12:49): Sprungpunkte statt Bilder.** Der Projektinhaber prüft im Spiel. Jede Lieferung bringt eine Spieldatei mit Sprungpunkten „Test: …“ (Gruppe „Neu zum Testen“) an jeder geänderten Stelle, je mit einem Satz, worauf zu achten ist. Pläne und Bilder sind mein Prüfwerkzeug, zusammen mit dem zweiten Prüfer. An den Projektinhaber gehen sie nur bei einer echten Entscheidung vorab. Punkt 1 oben (Bild aus Sicht der Figur vor dem nächsten Schritt) gilt damit so: Die Bilder macht und prüft Claude selbst, der Projektinhaber springt hin. (Auftrag „Mach.“ auf die vier Vorschläge von 10:46)
Grund: Die Checks prüfen die Form, nicht den Inhalt; sie finden Fehler erst, wenn sie passiert sind; 37 Fehlereinträge hält niemand gegenwärtig (Rückmeldung 10:45).
1. **Kleine Schritte, Bild dazwischen.** Ein Bauschritt macht eine Sache. Danach ein Bild aus Sicht der Figur, vorher und nachher, beschriftet, mit einer Frage. Der nächste Schritt erst nach der Antwort – außer der Projektinhaber sagt ausdrücklich „mach weiter ohne Bild“.
2. **Zweiter Prüfer.** Vor jedem Okay (Bauzettel) und vor jeder Lieferung prüft ein eigener Agent, der die Arbeit nicht kennt: Annahmen an den Daten, fehlende Annahmen, Bilder. Sein Bericht steht im Bauzettel unter „## Zweiter Prüfer“ bzw. in der Lieferung; was er findet, wird behoben oder dem Projektinhaber genannt.
3. **Sechs Pflichtfragen.** Jeder Auftrag mit „system“ hat in `auftraege.json` das Feld „vorab“ mit schriftlichen Antworten auf die sechs Fragen des Startbefehls (`tools/start.py`, PFLICHTFRAGEN). Die Abnahme prüft, dass alle sechs beantwortet sind (`tools/regelcheck.py start`). Sie verdichten die Fehlerliste F1–F38.
4. **Keine großen Entscheidungen nachts.** Bei „mach wie du denkst“ nach Mitternacht schlage ich vor, bis zum nächsten Tag zu warten.

## Nachtrag 15.11.2026, 13:14 – Gegen Lesen-Überspringen (nach F45; Auftrag „1. Alles 2. Umsetzen vor Stadt bauen“)
Grund: Seit Tagen wurden Leselisten nicht gelesen, Regeln erfunden und Prüferbefunde als Hinweis stehen gelassen (F45). Sechs Regeln, fünf davon prüft die Abnahme (`tools/regelcheck.py`):
1. **Vorbild-Pflicht im Code.** Jede Datei des Kartengenerators nennt im Kopf ihre Vorbilder (`# Vorbild: SB…`), jede öffentliche Formregel-Funktion ebenso (oder „Hilfsfunktion“). Die SB-Regeln stehen auf einer Seite: `docs/plan/stadtbau-regeln.md`. Eine Regel ohne Vorbild wird nicht gebaut (`regelcheck.py vorbild`).
2. **Lesen nachweisen.** `python3 tools/start.py <system> <id> --schritt <schritt>` zeigt eine kurze Leseliste (höchstens fünf Docs). Für jedes Doc steht im Auftrag unter „gelesen“ ein wörtliches Zitat (mindestens 40 Zeichen) und die Regel, die daraus für den Schritt gilt (`regelcheck.py gelesen`).
3. **Vorbildbilder.** Echte Kartenausschnitte liegen in `art/vorbilder/`; jedes Probebild zeigt das Vorbild daneben. Verglichen wird mit dem Bild, nicht mit dem Eindruck „plausibel“.
4. **Erst Probe, dann Stadt.** Eine neue Bauregel geht erst an 4–6 Stellen als Probebild (vorher/nachher, Vorbild daneben) an den Projektinhaber, und erst nach seinem Okay in die ganze Stadt. Auftrag mit `"neue_regel": true`, Felder `probe` (Bild, Stellen), `pruefer_vorab`, `probe_okay` (`regelcheck.py probe`).
5. **Zweiter Prüfer vor dem Bau** mit der Frage „Was davon gibt es in echt nicht?“ (Vorlage `docs/plan/pruefer-vorlage.md`). Jeder solche Befund ist ein Fehler, kein Hinweis.
6. **Kürzere Chats.** Nach jeder Lieferung wird `docs/plan/uebergabe.md` neu gefasst, mit dem Abschnitt „## Die fünf wichtigsten Regeln für den nächsten Schritt“; danach lohnt ein neuer Chat. Auftrag mit `"lieferung": true` (`regelcheck.py uebergabe`).
