# Bauzettel Vorführung – alle neuen Systeme nacheinander (27.11.2026, 11:1x; Fassung 2 nach Bau, Messung und zweitem Prüfer, 13:0x; Okay 11:16)

Auftrag 2026-11-27-1113-vorfuehrung. Wortlaut (27.11., 11:1x): „Kannst du mir einen Test bauen der alle neuen Funktionen nacheinander im Detail showcased? Habe noch garnichts gesehen“. Fragerunde (11:1x): geführt mit „Weiter“, alles im Detail, Kamera je Station passend, in die Probe-Spieldatei – alle vier Antworten = Vorschlag.

## 1. Was gebaut wird
- **Neue Gruppe „Vorführung“ ganz oben im Entwickler-Menü (H)** der Probe-Spieldatei `dist/der-block-karte3-probe-gamedesign.html`, Knopf „Vorführung starten“.
- **Ein Zettel unten in der Mitte** je Station: Nummer und Titel („7 / 30 · Polizei – Zeuge geht melden“), was du gerade siehst, worauf du achten sollst, was du selbst probieren kannst; Knöpfe **Weiter**, **Zurück**, **Nochmal**, **Liste** (Sprung zu einer Station), **Beenden**.
- **Je Station macht die Vorführung selbst:** Sprung an den passenden Sprungpunkt, Sicht einstellen, Uhr stellen, wo nötig (z. B. 14 Uhr für Zeugen), und die vorhandenen Knöpfe der Proben auslösen (z. B. „Überfall (7 s hierbleiben)“, „Nächster Bus hierher“), mit Wartezeiten dazwischen. Den passenden Zettel der Probe (Polizei, Bus, Taxi …) schaltet sie ein, die anderen aus.
- **Datei:** `tools/karte3/vorfuehrung_probe.js` (läuft als letzte Probe, nur mit `GAMEDESIGN=1`), Stationen als Tabelle in derselben Datei.
- **Test:** `test/k3-vorfuehrung-welt.cjs` (Browser, wie die übrigen Ladetests) geht alle Stationen durch und prüft je Station, dass sie zu sehen ist (siehe Abschnitt 5).

## 2. Was nicht gebaut wird
Keine neue Spielregel, keine Änderung an einem Rechenkern (`src/k3/`), an der Karte oder an der Hauptspieldatei `dist/der-block-karte3.html` (bleibt byte-gleich). Keine Bilder (0 fal-Bilder), keine Sätze, Namen oder Gestaltung – Zettel und Texte sind Platzhalter, sachlich beschreibend. Keine Sprachausgabe, keine Kamerafahrten (nur Sprung und Sichtwechsel).

## 3. Stationen (rund 30, zusammen rund 35–45 Minuten)
| # | System | Station | Was die Vorführung selbst tut | Was du siehst |
|---|---|---|---|---|
| 1 | Geld | Portemonnaie und Anzeige | +500 DM schwarz, +500 sauber, +500 aufs Konto, Portemonnaie öffnen | Betrag blendet kurz ein; Portemonnaie: bar schwarz/sauber, Konto |
| 2 | Geld | Geldautomat / Verstecke | Sprung an „Test: Geld – …“ | Automat, Versteck (Text: selbst ausprobieren) |
| 3 | Geld | Verlust | „Überfall auf mich“, dann „Tod“ | Bargeld weg, Konto und Verstecke bleiben |
| 4 | Wirtschaft | Laden mit Lager und Kasse | „Stadt-Kennzahlen“, „Lager dieses Ladens leeren“, 1 Spieltag vorspulen | Lager, Kasse, Preis steigt bei Mangel |
| 5 | Lieferwagen | Lieferung | Sprung „Test: Lieferung – Lkw“, Uhr kurz vor die Lieferzeit | Lkw kommt außer Sicht, steht am Bordstein, fährt weg |
| 6 | Betriebe | Überfall am Kiosk | „Überfall (7 s hierbleiben)“ | Zähler, Beute als Schwarzgeld |
| 7 | Betriebe | Schutzgeld | fordern, 1 Spielwoche vorspulen, abholen | 250 DM je Woche |
| 8 | Betriebe | Eigener Betrieb, Waschen | sauberes Geld dazu, Kneipe kaufen, Schwarzgeld einlegen, vorspulen, Einnahmen abholen | Schwarz wird sauber (mit Grenze) |
| 9 | Betriebe | Pleite | Supermarkt „Pleite erzwingen“ | „ZU VERMIETEN“ |
| 10 | Leute I | Streit | Uhr 14 Uhr, warten bis Leute nah, „Streit hier“ | Kästchen über den Köpfen: schauen, gaffen, einmischen, fliehen, Polizei rufen |
| 11 | Leute I | Gefahr und Panik | „Gefahr hier“ | fast alle fliehen, Panik steckt an |
| 12 | Leute I | Ausweichen vor dem Auto | Sprung „Test: Leute – Auto auf Leute zu“ | Text: selbst einsteigen und auf den Gehweg zufahren |
| 13 | Leute II | Ansprechen, Bedrohen, Bestechen | je einmal am nächsten Läufer | Antwort-Platzhalter, „mag“, Zettel Leute II |
| 14 | Leute II | Benannte und Gerücht | Uhr auf 15:00, dann 1 Spieltag vorspulen | Benannte im Grün; Gerücht trägt sich ins Nachbarviertel |
| 15 | Polizei I | Zeuge geht melden | Überfall am Kiosk, weggehen | Zeugen (türkis) gehen zur Zelle, Laden ruft an |
| 16 | Polizei I | Melder aufhalten | einem Melder folgen, neben ihm stehen; dann bedrohen | er bleibt stehen bzw. schweigt |
| 17 | Polizei I | Streife sucht | „Streife hierher“ | Streife fährt mit Blaulicht her, Suchkreis um den letzten Ort, Stufe |
| 18 | Polizei II | Kleidung wechseln | Fahndung hier, Kleidung kaufen | Beschreibung passt nicht mehr |
| 19 | Polizei II | Unterschlupf | rein, 30 Spielminuten warten, raus | Fahndung vorbei |
| 20 | Polizei II | Lackierer | einsteigen, Fahndung, lackieren | neue Farbe |
| 21 | Polizei II | Uniform | Uniform nehmen, Fahndung, Streife hierher | Streife erkennt dich erst nach 20 s |
| 22 | Polizei II | Festnahme | Waffe + Ware dazu, Fahndung, Streife hierher, stehen bleiben | Festnahme, Wache, Kaution oder bis morgen sitzen |
| 23 | Bus | Haltestelle und Fahrplan | Fahrschein kaufen, „Nächster Bus hierher“ | Bus kommt außer Sicht, hält 8 s |
| 24 | Mitfahren | Einsteigen, mitfahren | einsteigen mit Schein, ein Stück echt mitfahren, aussteigen | Figur im Bus |
| 25 | Mitfahren | Vorspulen, Kontrolleure | ohne Schein einsteigen, Kontrolleure „immer“, vorspulen | 60 DM, Uhr springt |
| 26 | Taxi | Stand am Bahnhof | einsteigen, Ziel, losfahren, vorspulen | Taxameter |
| 27 | Taxi | Telefonzelle | „Taxi rufen“, warten | Taxi kommt in rund 1 echten Minute |
| 28 | Straßenbahn | Nordtor und Gleiswechsel | „Nächste Bahn hierher“, einsteigen, vorspulen bis zur Endstelle | Bahn auf dem Gleis, Gleiswechsel |
| 29 | Gesamt | Messwerte | Messwerte zeigen | Rechenzeit, Meldungen, Warten, Geld der Stadt |
| 30 | Gesamt | Bus wechselt die Spur (Lauf 17) | Sprung, Text: weggehen und warten | Bus erscheint nie im Blick |

Sicht je Station: meist „1 · Von oben“ (Wege, Fahrzeuge, Zeugen), bei Leuten nah die Schulter-Sicht; du kannst jederzeit selbst umschalten. Jede Station beginnt mit einem Sprung (die Welt wird dort neu gefüllt), damit Stationen sich nicht stören; Fahndung und Fahrten der vorigen Station werden dabei beendet.

## 4. Grenzen und Risiken (vorab)
- **Flüssig laufen prüfe ich hier nicht** (keine Grafikkarte, rund 2 Bilder je Sekunde) – das siehst nur du.
- **Zufall:** Manche Stationen brauchen Leute in der Nähe (Zeugen, Streit). Die Vorführung stellt die Uhr auf belebte Zeiten; kommt trotzdem niemand, sagt der Zettel das („gerade niemand in Sicht – Nochmal“) statt etwas vorzutäuschen. Gemessen ist: am Kiosk-Sprungpunkt L099 kommt oft niemand (Befund Lauf 8) – Station 15 nimmt deshalb den Markt.
- **Wartezeiten sind echt:** Bus und Taxi kommen in rund 1 echten Minute; die Vorführung spult nur, wo die Probe selbst einen Vorspul-Knopf hat.
- Die Stationen bedienen nur die vorhandenen Knöpfe – was dort ein Platzhalter ist (Kästen, Zettel), bleibt es.
- Größe der Probe-Spieldatei: + rund 30 KB.

## 5. Woran fertig (Prüfung zuerst, vor dem Bau)
- `test/k3-vorfuehrung-welt.cjs` lädt die Probe-Spieldatei im Browser und geht **jede Station** durch: Sprungpunkt und jeder benutzte Knopf vorhanden, keine Fehler in der Konsole, und je Station eine Bedingung aus den Kernen, dass es wirklich zu sehen ist (z. B. Station 6: Beute im Bargeld; 15: mindestens ein Melder unterwegs; 22: Spieler in Gewahrsam; 23: Bus steht am Halt; 27: Taxi steht an der Zelle). „Fall leer“ wird als solcher gemeldet, nicht als grün.
- **Ausgangswert** vor dem Bau: Test läuft und meldet „Vorführung fehlt“. **Gegenprobe:** eine Station mit falschem Knopf-Namen und eine mit falschem Sprungpunkt müssen rot werden.
- Ladetest `k3-gesamt-welt` weiter ok; Hauptspieldatei byte-gleich neu gebaut; zweiter Prüfer (`pruefer-vorlage.md`); Abnahme.
- Lieferung: die Probe-Spieldatei als Datei hier im Gespräch.

## Quellen
- Sprungpunkte und Anleitungen: `docs/plan/uebergabe-gamedesign.md` (Fassung 17, 27.11.), Abschnitt 7 und Anhang C.
- Knöpfe der Proben: `tools/karte3/*_probe.js` (Stand Lauf 17, b0d6ad6/fd2bdab).
- Regeln: CLAUDE.md 3, 10, 16 (Sprungpunkte, Gruppe „Neu zum Testen“), `arbeitsregeln.md` Fehlerliste bis F79 (F69 „Fall leer“, F71 Daten je Welt, F20 Ladetest).

## Annahmen (vor dem Bau an den Daten prüfen)
| Annahme | wie geprüft | Ergebnis |
|---|---|---|
| Alle Knöpfe der Tabelle gibt es in den Proben | Liste der Knöpfe aus `tools/karte3/*_probe.js` gelesen (11:1x) | bestätigt für alle 13 Proben |
| Der Motor springt über `sprung(i)` an einen Sprungpunkt und füllt die Welt neu | `tools/welt_motor.html` Zeile 282, 495 gelesen | bestätigt, aus der Vorführung gerufen (Test: alle Stationen am Ort) |
| Sicht und Uhr lassen sich aus einer Probe stellen | `sicht(m)` und `W.uhr` aus der Probe gerufen, gemessen im Test | bestätigt; die Uhr wird nur vorwärts gestellt (zweiter Prüfer 2.2) |

## 6. Gebaut (Fassung 2)
- `tools/karte3/vorfuehrung_probe.js` (31 Stationen), eingebunden in `tools/karte3/welt3.py` nach `gesamt_probe.js`, kein `melde_an` (die Gesamtprüfung G1 bleibt gleich). Zettel unten (links neben dem Entwickler-Menü), Gruppe „Vorführung“ ganz oben im Entwickler-Menü.
- Die Vorführung drückt nur Knöpfe der Proben, springt, stellt Uhr (nur vorwärts, Werktag) und Sicht, versetzt die Figur (zum Läufer, an einen Laden, zum Auto, weg vom Tatort) und gibt Entwickler-Geld (Kneipe 300 000 DM, Lackierer 2 000 DM; angesagt im Zettel). Aufräumen vor jeder Station ebenfalls nur über Knöpfe; was dabei geschieht, steht im Zettel („vorher: …“).
- Wo der Zufall es leer lassen kann (Zeuge meldet, Melder), macht die Station einen zweiten Versuch an einem anderen Laden; Leute-Stationen gehen dorthin, wo gerade die meisten Läufer sind (Läufer sind dünn verteilt, Befund Leute I).

## 7. Gemessen (27.11.2026)
- Ausgangswert vor dem Bau: „Vorführung fehlt“ (`art/karte3/vorfuehrung-ausgangswert.txt`).
- Erster Lauf 24 von 31 (Streit ohne Zuschauer, Zeugen am Kiosk-Sprungpunkt, Unterschlupf ohne Ankunft der Streife, Lackierer: Auto 4 m entfernt, Taxi winken) – Ursachen behoben, kein Prüfwert verschoben.
- Nach dem zweiten Prüfer strengerer Test (Fall leer = rot, eigene Gegenwerte, Gegenprobe der Wirkung, Gegenprobe Hauptspieldatei): Ergebnis `art/karte3/vorfuehrung-test.txt`.
- `k3-gesamt` 11/12 (G4 = Befund Verkehr, unverändert), Ladetest `k3-gesamt-welt` ok, Hauptspieldatei byte-gleich neu gebaut.

## Zweiter Prüfer (27.11.2026, 12:3x; Vorlage `pruefer-vorlage.md`; nur gelesen)
Befunde und was daraus wurde:
- **Uniform zeigte das Gegenteil ihres Textes** (Fahndung nach dem Anziehen beschreibt dich in Uniform → die Streife erkennt dich; `polizei2.js` schaltet den Schutz dann ab). Station neu: Uniform ohne Fahndung, 20 s bei der Streife → der falsche Kollege fällt auf. **Befund für den Bericht:** der Sprungpunkt-Text „Test: Polizei II – Wache“ und Anhang C der Übergabe beschreiben den alten, falschen Ablauf.
- **Test ignorierte „Fall leer“ und maß zu weiche Zähler** → Fall leer ist rot; aufhalten misst `aufgegeben`, Gleiswechsel `wechsel`, Bus Abschnitte und Aussteigen, Streit zwei Reaktionsarten, Wirtschaft diesen Laden, Gegenwerte für Uniform, Unterschlupf, Kleidung, Lackierer, Festnahme; Ausweichen und Spurwechsel als „nicht gemessen“ (○); Gegenprobe der Wirkung und gegen die Hauptspieldatei.
- **Uhr rückwärts, direkte Eingriffe in `aufraeumen`** → Uhr nur vorwärts, Aufräumen über Knöpfe, liegengebliebene Melder werden genannt.
- **Texte:** Gefahr (rund 4 von 10 fliehen), Pleiten (57 auf 305 Läden, 36 betroffen), Beute (Tagesumsatz bis jetzt, höchstens 5 000 DM), Lieferung (Tagesabschluss, Morgen danach), Blaulicht (nur im Zettel), Ausweichen (bis 1 m neben die Gehweglinie), Unterschlupf (20 Spielminuten nach Ankunft), Lackierer (Stufe 1 läuft in 30 Spielminuten ohnehin aus) berichtigt; „Stadt-Kennzahlen“ wird nur einmal gedrückt.
- Nicht geändert, offen: Benannte – das Weitertragen des Gerüchts wird nicht gemessen (hängt von Vorfällen ab); Zahlen im Text (60 DM, Taxi rund 5 DM) werden nicht eigens gemessen.
