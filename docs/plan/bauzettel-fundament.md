# Bauzettel Fundament (Entwurf 1, 10.12.2026, 18:37; nachgeführt bis 19:1x)

Auftrag `2026-12-10-1832-fundament`. Grundlage: Gesamtplan, Bauliste Stufe 1, Gruppe Fundament B1-F1 bis B1-F4 (freigegeben 10.12., 16:42), Teil F „Von Dudel entschieden“ (F1 bis F5) und Stufe 3, S3-2 (Hinablassen auf Strg links).
**Stand: zum Okay. Gebaut wird erst nach Dudels Okay** (Teil F, F3). Bis dahin ist nur die Messung `tools/fundament/tastensperre_probe.html` entstanden (ändert nichts am Spiel).

## 1. Worum es geht, in einfachen Worten
Das Fundament ist der Boden unter allen Systemen. Es hat noch nichts Sichtbares, aber alles Spätere hängt daran:
- **Eine Uhr** für das ganze Spiel.
- **Ein Spielschritt:** Die Welt rechnet in festen kleinen Schritten, egal wie schnell der Rechner zeichnet. Ein langsamer Rechner zeichnet seltener, die Welt rechnet trotzdem gleich.
- **Stufen:** Nah am Spieler wird alles genau gerechnet, weit weg nur grob. So kann die ganze Stadt leben, ohne den Rechner zu überlasten.
- **Ein Ereignisweg:** Jede Tat (Schlag, Schuss, Unfall, Diebstahl) meldet sich an einer Stelle mit Zeit, Ort, Täter und Zeugen. Alle Systeme hören dort mit.
- **Ein Speicherweg und eine Zeitsprung-Regel** (Ü1, Ü2): Jedes System meldet sich einmal an und wird dann immer mitgespeichert und beim Schlafen richtig vorgespult.
- **Eine Tastentabelle** (F5) und **eine Preis- und Wirkungstabelle** (Ü3, hier nur der Rahmen).

Gebaut wird auf der leeren Stadt (Grundfassung 10.12., 14:40). Karte und Häuser werden nicht angefasst.

## 2. Was gebaut wird
### 2.1 Uhr (B1-F3)
- Eine Uhr, 1 Spielminute = 2 s, ein Tag = 48 min (09.12., 00:43). Sie läuft nur im Spielschritt, nie im Zeichnen.
- Sie kennt Tag, Wochentag, Datum, Stunde, Minute. **Startdatum: später (von Dudel entschieden, 10.12., 18:42, Karte 4).** Bis dahin Platzhalter: der erste Spieltag (Tag 0) ist ein Montag, Start 8 Uhr, ohne Jahreszeit. Die Uhr kann ein Datum tragen (für die Prüfung FU3), das Spiel setzt aber keins.
- Pause (Esc) hält die Uhr an. Ob pausiert ist, wird nicht gespeichert: Ein geladener Stand läuft weiter, sobald das Spiel läuft.

### 2.2 Spielschritt (B1-F2)
- **Fester Schritt: 60 Schritte je Sekunde (von Dudel entschieden, 10.12., 18:39, Karte 1).** Grund: Die Physik-Bibliothek (F1) und das Fahren (Stufe 3, „knackig“) arbeiten am besten mit 60; die leere Stadt kostet heute fast nichts.
- Langsame Systeme laufen in einem eigenen Takt (zum Beispiel einmal je Spielminute) und verteilen ihre Arbeit über mehrere Schritte, damit es keine Ruckler gibt.
- Höchstens 5 Schritte je Bild. Ist der Rechner langsamer, läuft die Welt kurz langsamer, statt zu stocken.
- Das Bild zeigt den Zustand zwischen den letzten beiden Schritten (glatt auch bei 144 Bildern je Sekunde).
- Feste Reihenfolge jeder Runde (verbindungen.md, Grundsatz 2): Uhr → Ereignisse verteilen → Stufen zuteilen → Systeme in fester Reihenfolge → Folgen. Danach zeichnen.
- Jedes System meldet sich **einmal** am Fundament an, mit allem, was es braucht: Schritt, Takt, Zeitsprung, Speichern (lesen, prüfen, schreiben), Ereignisse, die es hört. Kein System wickelt sich um ein anderes (Lehre aus der Überholung, Punkt 7).
- Eigener fester Zufall je System; die Simulation benutzt nie `Math.random` (mehrspieler.md, Regel 3).

### 2.3 Stufen (B1-F2)
- **Drei Stufen: nah, mittel, fern (von Dudel entschieden, 10.12., 18:39, Karte 2; ersetzt „Nah- und Fernstufe“ in B1-F2, entspricht verbindungen.md Grundsatz 6).**
  - **Nah:** bis 120 m um den Spieler (40 Felder, heutige Sichtweite für Leute). Jede Figur und jedes Auto einzeln, mit Physik und Bild. Kontingent 150 Leute (verbindungen.md, Grundsatz 10).
  - **Mittel:** Ring bis 400 m. Lage und Entscheidungen genau, ohne Physik und ohne Bild, gerechnet jede sechste Runde (10-mal je Sekunde). Kontingent 300 Leute. Wechselt sofort auf nah.
  - **Fern:** der Rest der Stadt. Je Benanntem nur Ort, Tätigkeit und Ziel, gerechnet aus Uhrzeit, Tagesplan und festem Zufall, einmal je Spielminute. Namenlose sind fern nur Zahlen je Ort (Stufe 2, Frage 10).
  - **Rand gegen Flackern:** nah hinein bei 120 m, hinaus erst bei 150 m; mittel hinein bei 400 m, hinaus bei 450 m. Wer über dem Kontingent liegt, bleibt eine Stufe gröber (die Nächsten zuerst). Wechsel je Runde begrenzt. Ein Wechsel passiert nie im Blickfeld.
  - Ein Ereignis hebt seine Umgebung für seine Dauer auf mindestens mittel, auch ohne Spieler (verbindungen.md Grundsatz 6; bis 19:0x stand hier „nah“, berichtigt nach dem zweiten Prüfer, Befund 5). Dafür sind 60 Plätze der Mittelstufe vorgehalten.
  - Takt je Stufe: nah jede Runde, mittel jede sechste, fern einmal je Spielminute, je Figur versetzt (`istDran`).
  - Ein Wechsel von oder nach nah passiert nie im Bild: Der Motor sagt dem Fundament, was im Bild ist (`setzeImBild`).
- Die Abläufe der Leute wissen nichts von den Stufen (verbindungen.md, Grundsatz 7).
- Zahlen sind Startwerte. Sie werden in Stufe 2 an echten Leuten gemessen, nicht jetzt festgeschrieben.
- Getestet wird jetzt mit **3 500 Probe-Punkten** (Zahl der Benannten, Teil 2) ohne Bild. Sie sind kein Spielsystem und erscheinen nur im Entwickler-Modus als Punkte.

### 2.4 Ereignisweg (B1-F2)
- Ein Kanal für alles. Jede Meldung hat: Nummer, Art, Zeit (Spielsekunde), Ort (Stelle und Gebiet), Täter, Opfer, Stärke, Hörweite, Sichtweite, Dauer.
- Gemeldet in einer Runde, verteilt in der nächsten (verbindungen.md, Grundsatz 2). So kann keine Kettenreaktion in einer Runde endlos laufen.
- **Zeugen bestimmt der Kanal, nicht der Melder:** nah, wer in Sichtweite ist und freie Sicht hat, hat es gesehen; wer in Hörweite ist, hat es gehört. Fern ergibt sich die Zahl der Zeugen aus den Leuten an dem Ort und festem Zufall. Eine Regel für alle Taten.
- Grenze 200 Meldungen je Spielminute des Geschehens (Lehre LM42: nicht je Minute der Uhr, sonst verschluckt ein Zeitsprung fremde Meldungen). Verworfene Meldungen werden gezählt; die Prüfung verlangt 0.
- **Gedächtnis der Stadt (von Dudel entschieden, 10.12., 18:40, Karte 3): Jede Tat mit Zeugen bleibt eine Spielwoche in der Chronik (wer, was, wo, wann, wer hat es gesehen) und geht danach nur noch als Zahl je Gebiet weiter** (Gerüchte als Zahl je Gebiet, 25.11.). So haben Taten auch später Folgen (Leitfaden: „Taten haben sichtbare Folgen, auch später“), und der Spielstand wächst nicht ohne Ende.
- Ereignisse sind zugleich das, was später im Mehrspieler übertragen wird (mehrspieler.md, Regel 4).

### 2.5 Zeitsprung (B1-F3, Ü2)
- Eine Regel `springe(von, bis)`: Die Uhr springt, jedes angemeldete System rechnet den Sprung **einmal zusammengefasst**, statt Minute für Minute nachzuspielen. Meldungen aus dem Sprung tragen ihre eigene Zeit.
- Schlafen, Warten, Bus, Zug und die Entwickler-Taste „Uhr +1 h“ gehen später alle über diese eine Regel.

### 2.6 Speicherweg (B1-F3, Ü1)
- Ein Speicherweg. Jedes System meldet lesen, prüfen und schreiben an. Beim Laden wird erst alles geprüft, dann erst geschrieben; ist ein Teil kaputt oder fehlt, wird nichts geändert und der Grund genannt.
- Ein Siegel (Prüfsumme) über den ganzen Stand. Speichern und Übertragen sind dieselbe Sache (mehrspieler.md, Regel 8).
- Gespeichert wird wenig: Uhr, Spieler, Chronik, Zahlen je Gebiet, Benannte, Besitz (verbindungen.md, Grundsatz 9). Heute steht darin nur, was es gibt: Uhr, Spielerstelle, Sicht, Chronik.
- Ablage im Browser (localStorage), ein Spielstand plus Sicherung des vorigen. Das Speichern als abgerissene Seite und die Orte zum Speichern kommen mit Stufe 3.

### 2.7 Tastentabelle (B1-F4, F2, F4, F5, S3-1, S3-2)
- Eine Datei `daten/tasten.json`: Handlung → Taste, dazu „nur Entwickler-Modus“. Der Motor fragt nur noch die Tabelle, nie direkt eine Taste. Später kann man im Pausenmenü umbelegen.
- Belegung genau nach Teil F, „Tasten einzeln“: W A S D, Shift rennen, Leertaste springen und Handbremse, E Handlung, F Auto ein und aus, Q Menü aller Handlungen, M Stadtplan, V Sicht reihum, 1 bis 4 Gänge, R Rückwärtsgang, G Hupe, Y Armbanduhr, B Portemonnaie, Tab Beutel, Esc Pause, Strg links Hinablassen, Maus und Pfeiltasten Kamera.
- Was davon heute schon etwas tut: Laufen, Rennen, Springen, Kamera, V, M, Esc. Die übrigen Tasten stehen in der Tabelle, tun aber erst etwas, wenn ihr System gebaut ist.
- **Änderungen am Motor der leeren Stadt, die daraus folgen:**
  - Q und E drehen die Kamera nicht mehr (F4).
  - 1 bis 4 schalten keine Sicht mehr (F5). V wechselt reihum zwischen oben, Schulter und Ego. Die isometrische Sicht fehlt noch (Stufe 3).
  - C wechselt die Schulter nicht mehr (ab Werk keine Taste).
  - **Die Uhr-Taste Z wird verlegt.** Der Motor prüft die Stelle der Taste, nicht den Buchstaben. Die Stelle „Z“ einer englischen Tastatur ist auf der deutschen Tastatur das **Y**, und Y ist jetzt die Armbanduhr. Die Uhr +1 h wird eine Entwickler-Taste.
  - **Entwickler-Modus:** an mit `?entwickler=1` in der Adresse oder per Schalter im Pausenmenü. Nur dort wirken H (Entwickler-Hilfen, Sprungpunkte), X (Schnelllauf), N (Namen), die Uhr-Taste und die Flug-Sicht. Die Flug-Sicht ist kein Teil von V mehr; im Flug geht es mit Leertaste hoch und Strg links runter.
- **Pause (Esc):** Spiel und Uhr stehen, schlichte Tafel mit „Weiter“ und dem Schalter für den Entwickler-Modus. Die gestaltete Pause mit Einstellungen kommt mit Stufe 3.

### 2.8 Strg links und Strg+W (S3-2) – Messung
- **Nachgesehen (Chrome-Hilfe, 10.12.):** Auf dem **Mac** schließt ⌘+W den Tab, nicht Strg+W. Dort ist Strg links ungefährlich. Auf **Windows** schließt Strg+W den Tab.
- **Nachgesehen (Chrome-Doku zur Tastensperre):** Im Vollbild, das das Spiel selbst startet, kann die Tastensperre (Keyboard Lock) auch Strg+W abfangen. Seit Chrome 130 fragt der Browser dafür einmal um Erlaubnis. Das Vollbild verlässt man dann mit Esc **zwei Sekunden lang halten**; kurz Esc bleibt die Pause. Das gibt es nur in Chrome und Edge, nicht in Firefox und Safari.
- **Nicht gemessen:** Hier läuft ein Browser ohne Bildschirm. Gedrückte Tasten von außen lösen dort die Kürzel des Browsers gar nicht aus. Die Messung geht nur an einem echten Rechner.
- **Messung für Dudel:** `tastensperre_probe.html` öffnen, einmal ohne und einmal mit Vollbild Strg+W drücken, das Ergebnis kopieren. Am wichtigsten auf einem Windows-PC, falls einer da ist.
- **Gemessen von Dudel (10.12., 18:45, Mac, Google Chrome 158):** Tastensperre aktiv. ⌘+W wurde 46-mal abgefangen, die Seite blieb offen und wurde nicht neu geladen. Strg+W kam 0-mal an (vermutlich nicht gedrückt; auf dem Mac schließt Strg+W ohnehin nichts). Folgerung: Auf dem Mac hält die Tastensperre sogar ⌘+W. **Offen: Windows** (dort ist Strg+W das Schließen-Kürzel), noch nicht gemessen.
- **Vorschlag für den Bau:** Das Spiel startet auf Knopfdruck im Vollbild mit Tastensperre. Dazu immer eine Schutzfrage „Seite verlassen?“ beim Schließen, als Netz für Fenster-Betrieb und andere Browser. Zeigt die Messung, dass beides nicht hält, kommt eine neue Frage zur Taste.

### 2.9 Preis- und Wirkungstabelle (B1-F3, Ü3) – nur der Rahmen
- Eine Datei `daten/waren.json` mit dem Aufbau „Ware → Preis in D-Mark, Wirkung“ und eine Stelle im Fundament, die sie liest. **Sie bleibt leer**, weil es in Stufe 1 keine Waren gibt. Gefüllt wird sie in Stufe 4 aus `daten/preise.json`. Die Prüfung verlangt schon jetzt: Kein Preis steht irgendwo anders im Code.

## 3. Was nicht gebaut wird
- Keine Änderung an Karte, Häusern, Fassaden, Licht oder Generator.
- Keine Spielsysteme: keine Leute, Autos, Geld, Läden, Polizei. Die 3 500 Probe-Punkte sind nur ein Prüfstand.
- Keine Physik-Bibliothek. Sie kommt mit Stufe 3 (Fahren, Klettern). Das Fundament hält nur den Platz für sie im Schritt frei.
- Keine gestalteten Menüs (Pause, Speichern, Uhr), keine Bilder. **fal-Bilder: 0.**
- Kein Code aus `alt/`. Der Kern `src/k3/fundament.js` und `src/k3/spielstand.js` aus den Strängen werden nicht eingebunden. Ihre Lehren (Grenze je Minute des Geschehens, Prüfen vor Schreiben, Siegel, Uhr-Semantik beim Sprung) fließen in den Neubau. Kleine bewährte Stücke wie der feste Zufall (mulberry32) dürfen wörtlich übernommen werden (von Claude gewählt, kippbar).
- Die Grundfassung vom 10.12., 14:40 bleibt unverändert im Projektordner.

## 4. Dateien
| Datei | Was |
|---|---|
| `tools/fundament/fundament.js` | neu: Uhr, Spielschritt, Zufall, Stufen, Ereignisweg, Chronik, Zeitsprung, Speicherweg; läuft ohne Bild in Node und im Browser |
| `daten/tasten.json`, `daten/waren.json` | neu: Tastentabelle; Rahmen der Preis- und Wirkungstabelle (leer) |
| `tools/grund/grund_motor.html` | angepasst: Spielschritt aus dem Fundament, Tasten aus der Tabelle, Pause, Entwickler-Modus, Vollbild mit Tastensperre. Kein zweiter Motor daneben (Lehre aus der Überholung: Neues liegt sonst über Altem). |
| `tools/grund/grund_bau.py` | neues Ziel: `dist/der-block-fundament.html` (die Datei der Grundfassung wird nicht überschrieben) |
| `test/fundament.cjs`, `test/fundament-welt.cjs` | Prüfungen (Abschnitt 5), vor dem Bau geschrieben |
| Projektordner | `0-spielversionen/2026-12-1x-xxxx_fundament.html` als neue Datei, dazu eine kurze Anleitung zum Testen |

## 5. Prüfung (vor dem Bau geschrieben, Ausgangswert an der Grundfassung)
Was unbemerkt falsch sein kann, und womit es gemessen wird:
| Nr | Was geprüft wird | Womit |
|---|---|---|
| FU1 | Gleiche Welt bei jedem Rechner: 60, 20 und 7 Bilder je Sekunde und stotternde Bildzeiten ergeben nach 10 Spielminuten dieselbe Prüfsumme | Node, `fundament.cjs` |
| FU2 | Zwei Welten ohne Bild mit denselben Befehlen haben nach 10 Minuten dieselbe Prüfsumme (mehrspieler.md, Regel 10) | Node |
| FU3 | Uhr: 48 min echt = 1 Spieltag; Pause hält sie an; Wochentag und Datum stimmen über Monatsgrenzen | Node |
| FU4 | Zeitsprung über 3 Tage mit einem Probe-System, das 1 000 Meldungen macht: jedes System genau einmal gerufen, 0 Meldungen verworfen, Uhr genau | Node |
| FU5 | Ereignisweg: gemeldet in Runde n, kommt in Runde n+1 an; Zeugen nach Sicht- und Hörweite; mehr als 200 je Spielminute werden gezählt, nicht still verschluckt | Node |
| FU6 | Speichern → Text → frische Welt → Laden ergibt dieselbe Prüfsumme; kaputter, fehlender oder fremder Teil wird abgelehnt, nichts geändert; jedes System mit Zustand steht im Stand | Node |
| FU7 | Stufen mit 3 500 Probe-Punkten: nah nie über dem Kontingent; kein Flackern, wenn der Spieler an der Grenze hin und her geht; Wechsel je Runde begrenzt; eine Runde unter 4 ms (verbindungen.md, Grundsatz 10) | Node |
| FU8 | Tasten: Die Tabelle stimmt Zeile für Zeile mit Teil F überein; im Motor fragt keine Stelle mehr direkt eine Taste ab; Test-Tasten tun ohne Entwickler-Modus nichts | Node und grep |
| FU9 | Kein `Math.random` in der Simulation; kein Preis außerhalb der Warentabelle | grep |
| FU10 | Spieldatei lädt ohne Fehler; Laufen geht; Q und E drehen nicht; V wechselt drei Sichten; Esc hält die Uhr an; Sprungpunkte gehen im Entwickler-Modus | Chromium ohne Grafikkarte, `fundament-welt.cjs` |
| FU11 | Stadt unverändert: Sturzkarte alle Arten 0, Reste-Prüfung 0, Körperzahl 8 142 | `pruef_sturz.py`, `pruef_reste.py` |
- Ausgangswert: an der Grundfassung, gemessen 10.12., 18:4x: **`test/fundament.cjs` 0 von 9 grün** (Kern und Tastentabelle fehlen; `art/karte3/fundament/ausgangswert.txt`). Für die Welt-Prüfung erwartet: FU10 rot bei Q, E, V und Esc; FU11 grün.
- Gegenproben: Jede Prüfung bekommt eine absichtlich falsche Fassung, die rot werden muss (zum Beispiel Uhr im Zeichnen statt im Schritt → FU1 rot; Grenze je Uhrminute → FU4 rot; Laden schreibt vor dem Prüfen → FU6 rot).
- Zweiter Prüfer vor der Lieferung.
- Bildrunde vorher und nachher: oben, Schulter, Ego, Pause, Entwickler-Menü.

## 5b. Stand des Baus (10.12., 19:1x)
Okay 18:46 („fang schonmal an zu bauen, was sicher gebaut werden kann“). Gebaut ist nur, was von offenen Änderungen nicht abhängt:
- `tools/fundament/fundament.js` (Kern), `daten/tasten.json` (Tabelle nach Teil F), `daten/waren.json` (leerer Rahmen), `test/fundament.cjs`, `test/fundament-gegenproben.cjs`.
- **Nicht gebaut:** Einbau in den Motor, Pause, Entwickler-Modus, Vollbild, neue Spieldatei. Das wartet auf Dudels Änderungen am Bauzettel. FU8 bleibt bis dahin rot (der Motor fragt noch 44-mal Tasten direkt ab), FU10 und FU11 sind noch nicht gelaufen.
- **Prüfung:** Ausgangswert 0 von 9 (Grundfassung); nach dem Kern 8 von 9. Nach dem zweiten Prüfer geschärft: Ausgangswert am alten Kern 4 von 9, jetzt **8 von 9** (`art/karte3/fundament/`). Gegenproben **30 von 30 rot**.
- **Gemessen (Server, nicht der Mac):** Runde mit 3 500 Figuren, 2 Spielern, Meldungsschüben und 30 wirkenden Taten: p99 2,2 ms, Spitze 4,8 ms (Grenze 4 ms je Runde für p99). Zeitsprung 1 h mit 12 000 Meldungen: keine verloren, längste Runde danach 4,7 ms (vorher 1 385 ms).
- **Zweiter Prüfer (Unteragent, 18:5x–19:00), 15 Befunde:**
  1. Saat und Zufallsströme beim Laden falsch → Saat reist mit der Uhr, nur benutzte Ströme im Stand, übrige beginnen neu. Behoben.
  2. Laden konnte halb schreiben, wenn ein Teil beim Schreiben wirft → Zurückrollen auf den Stand vorher. Behoben.
  3. und 4. Leistung: Heber und Zeugen gingen alle Figuren durch; ein Sprung mit vielen Meldungen hielt die Welt über eine Sekunde an → Raster 50 m, höchstens 1 000 Meldungen je Runde, Meldungen aus der Vergangenheit ohne Zeugen aus heutigen Lagen, ferne Zeugen nur als Zahl. Behoben.
  5. Heben wirkte nicht bei vollem Kontingent; „nah“ gegen „mittel“ → Vorhalt 60 Plätze, Text oben berichtigt. Behoben.
  6. Abmelden ließ Hörer stehen; ein werfender Hörer verlor Meldungen → Hörer mit Besitzer, Fehler werden gezählt. Behoben.
  7. Chronik faltete zu spät bei Taten in umgekehrter Zeitfolge → einsortiert nach Zeit. Behoben.
  8. Acht zahnlose Stellen in der Prüfung → je eine Gegenprobe, Prüfung geschärft.
  9. Zeitmessung zu gnädig → p99 mit 2 Spielern, Schüben und Hebern.
  10. FU8 sucht zu eng → sucht jetzt jeden Tastennamen im Motor. **Offen:** Das Soll der Tasten in der Prüfung habe ich selbst aus Teil F abgeschrieben; Dudel sollte die Tabelle einmal ansehen.
  11. Stufen-Prüfung ließ doppelte Nummern und zu volle Stufen durch. Behoben.
  12. Unendliche Sprünge und Sprung im Sprung → abgelehnt (längster Sprung 30 Tage). Behoben.
  13. Takt mittel unbenutzt, „nie im Bild“ fehlte, Tag 0/1, Pause → gebaut bzw. hier berichtigt.
  14. `Math.hypot` ist nicht in jedem Browser bitgleich → ersetzt. Behoben.
  15. Entwickler-Tasten U (Uhr +1 h) und K (Flug): von Dudel bestätigt (10.12., 19:47). Strg+W auf Windows ist weiter nicht gemessen.

## 5c. Einbau in den Motor (10.12., 19:52–20:35, Okay 19:50 „passt so“)
- **Gebaut:** `tools/grund/grund_motor.html` angepasst (kein zweiter Motor), `tools/grund/grund_welt.py` bettet den Kern, die Tastentabelle und die Warentabelle ein, `tools/grund/grund_bau.py` baut nach `dist/der-block-fundament.html`. Die Grundfassung bleibt unverändert (Projektordner `2026-12-10-1440_grundfassung-nur-stadt.html`).
- **Was jetzt anders ist:**
  - Fester Schritt 60/s aus dem Fundament. Der Spieler ist ein System des Fundaments: Er bewegt sich nur im Schritt, steht im Spielstand und gibt den Stufen seine Stelle. Gezeichnet wird zwischen den letzten beiden Schritten. Das Zeichnen ändert keinen Spielzustand mehr; die Bodenhöhe der Figur wurde bis heute im Zeichnen nachgeführt.
  - Die Uhr ist die des Fundaments. Licht und Himmel lesen sie wie vorher über `window.__uhr`. Vorstellen geht nur vorwärts als Zeitsprung; die Licht-Sprungpunkte springen nach dem Bild.
  - Tasten nur über `daten/tasten.json`: Q und E drehen nicht, 1 bis 4 schalten keine Sicht, V reihum oben → Schulter → Brust, Pfeiltasten drehen und neigen die Kamera (von oben tun sie nichts), C tut nichts.
  - Starttafel („Im Vollbild spielen (mit Tastensperre)“ oder „Im Fenster spielen“). `?direkt=1` überspringt sie.
  - Esc: Pause. Uhr und Schritt stehen. Die Tafel hat Weiter, Vollbild, Speichern, Laden, „Vorigen Spielstand laden“ und den Schalter Entwickler-Modus. Gibt der Browser die Maus oder das Vollbild frei, geht das Spiel ebenfalls in die Pause.
  - Entwickler-Modus über `?entwickler=1` oder den Schalter in der Pause. Nur dann wirken H, X, N, U (Uhr +1 h über den Zeitsprung), K (Flug; Leertaste hoch, Strg links runter) und der Klick auf den Stadtplan. In den Entwickler-Hilfen steht oben die Gruppe „Fundament“: Uhr +1 h, Probe-Punkte (3 500; nah rot, mittel gelb, fern grau), Speichern, Laden, Prüfsumme.
  - Speichern im Browser: ein Stand plus Sicherung des vorigen. Ein veränderter Stand wird abgelehnt, mit Grund.
  - Schutzfrage beim Schließen der Seite.
- **Prüfung vorab geschrieben:** `test/fundament-welt.cjs` (FU10). Ausgangswert an der Grundfassung **2 von 18 Teilen** (`art/karte3/fundament/ausgangswert-welt.txt`), jetzt **19 von 19**. Der 19. Teil kam mit dem zweiten Prüfer dazu.
- **Gegenproben:** `test/fundament-welt-gegenproben.cjs` **9 von 9** rot am richtigen Teil, Kern weiter **30 von 30**. `test/fundament.cjs` **9 von 9** (FU8: 0 direkte Tastenabfragen im Motor, vorher 44).
- **FU11, Stadt unverändert:** Die Stadtdaten der neuen Datei sind gleich denen der Grundfassung; neu sind nur `tasten` und `waren`. 8 142 Körper, 135 Sprungpunkte. Sturzkarte alle Arten 0, Ausgabe gleich der Grundfassung. Reste-Prüfung 0.
  - `pruef_reste.py` zählt `localStorage.getItem/setItem(SPEICHER | SPEICHER_VORHER)` nicht mehr als Rest; begründet in der Datei. An der Testfassung von 12:00 findet sie weiter alle 11 alten Stellen.
- **Gemessen (Server, ohne Grafikkarte):** Runde mit 3 500 Probe-Punkten in der Spieldatei p99 2,0 ms, Spitze 3,8 ms. Bilder vorher und nachher: `art/karte3/fundament/bilder-vorher/`, `bilder-nachher/`. Die Stadt ist im Bild gleich (Schulter: 0 abweichende Bildpunkte in der Mitte).
- **Zweiter Prüfer (Unteragent, 20:0x–20:15), behoben:**
  1. Laden setzte die Figur unter einer Brücke auf die Platte → Bodenhöhe im Stand.
  2. `window.__taste` war in einen Kommentar gerutscht → wieder da, Teil in FU10.
  3. Licht-Sprungpunkte stellten die Uhr während des Zeichnens → Sprung erst nach dem Bild.
  4. In der Pause wurde ein Schritt zu früh gezeichnet → letzter Stand.
  5. Die Meldung „Vollbild ging nicht“ ging verloren; die Pausentafel wurde nach dem Verlassen des Vollbilds nicht neu gezeichnet → behoben.
  6. Die Probe-Punkte zogen am Zufall der Welt (Prüfsumme) → eigener Zufall.
- **Offen gelassen (Kleinigkeiten, Prüfer):**
  - `?ort=`, `?x=`, `?uhr=` in der Adresse wirken auch ohne Entwickler-Modus (Prüfadressen).
  - Zweimal Esc schneller als 0,35 s zählt nur einmal.
  - Die Schutzfrage kommt auch direkt nach dem Speichern (so im Bauzettel).
  - Laden schaltet die Probe-Punkte ab, auch wenn es scheitert.
- **Nicht geprüft (geht hier nicht):** Maus fangen, Vollbild und Tastensperre im echten Browser; flüssiges Laufen. Das prüft Dudel. Strg+W auf Windows ist weiter offen.
- **Gemessen von Dudel (10.12., 20:53, Mac):** läuft mit 120 Bildern je Sekunde. 20:54: Vollbild, Maus und Pause laufen „bis jetzt ja“ wie gewollt. Noch offen: Tastentabelle ansehen, Strg+W auf Windows.

## 5d. Reste aus 5c behoben (12.12.2026, 02:31; Auftrag 2026-12-12-0123-fundament-rest, Okay 01:24 „Fundament fertig ausbauen“)
- **Vorher neu gelaufen:** `test/fundament.cjs` 9 von 9, Gegenproben 30 von 30, FU10 an der Datei vom 10.12. 19 von 19; Neubau der Datei vom 10.12. Byte-gleich.
- **Prüfung zuerst:** FU10 um fünf Teile erweitert (24 Teile). Ausgangswert an der Datei vom 10.12.: **19 von 24** (`art/karte3/fundament/ausgangswert-rest-1212.txt`).
- **Behoben in `tools/grund/grund_motor.html`:**
  1. Prüfadressen (`?ort=`, `?x=&z=`, `?gier=`, `?neig=`, `?uhr=`) wirken nur noch mit `?entwickler=1`. Dabei gefunden: `?ort=` ließ die Seite gar nicht laden (der Sprung lief, bevor die Stadt gebaut war); er läuft jetzt nach dem Laden.
  2. Zweimal Esc schnell hintereinander zählt zweimal. Die Sperre von 0,35 s gilt nur noch, wenn der Browser selbst die Maus oder das Vollbild freigegeben hat.
  3. Scheitert das Laden, bleiben die Probe-Punkte an.
  4. Gefunden mit `tools/pruef_kommentar.py`: Die Entwickler-Anzeige „Schritte, ms“ zeigte immer 0 (die Zeile stand in einem Kommentar). Behoben.
- **Nicht geändert:** Die Schutzfrage kommt weiter immer, auch direkt nach dem Speichern (so steht es in 2.8).
- **Jetzt:** FU10 **24 von 24**, Gegenproben FU10 **15 von 15** rot am richtigen Teil (6 neue), Kern 9 von 9. FU11: Sturzkarte alle Arten 0, Reste-Prüfung 0. Bildrunde: unter 0,1 % abweichende Bildpunkte gegen die Bilder vom 10.12.
- **Spieldatei:** `dist/der-block-fundament.html` (sha1 6146fe3927b3), im Projektordner `0-spielversionen/2026-12-12-0235_fundament-rest.html`.
- **Kein zweiter Prüfer:** kleine Fixes, je mit eigenem Prüfteil und Gegenprobe (Regel „Prüfen nach Größe des Schritts“).
- **Weiter offen (nur Dudel):** Tastentabelle ansehen (2.7), Strg+W auf Windows messen, flüssiges Laufen.

## 5e. Zwei Zusätze für Stufe 2 (12.12.2026; Auftrag 2026-12-12-0127-stufe2-leute)
- **Neue Figur:** Eine Figur, die gerade entsteht (jemand tritt aus einer Tür), wird einmal auch im Bild eingestuft. Sonst blieb sie vor den Augen des Spielers „fern“. Danach gilt Grundsatz 8 wie für alle. Das Merkmal „neu“ steht im Spielstand.
- **Abstand:** `stufen.abstand(id)` gibt den Abstand einer Figur zum nächsten Spieler (Stand der letzten Runde). Die Leute brauchen ihn, wenn das Kontingent voll ist: wer nah am Spieler „fern“ bleiben muss, geht trotzdem in echtem Schritt.
- Geprüft in FU7 (drei neue Welten), Gegenproben `neue_figur_wie_alle`, `neu_bleibt_ewig`, `neu_nicht_im_spielstand`, `abstand_veraltet`. Kern 9 von 9, Gegenproben 34 von 34 rot, FU10 an der neu gebauten Fundament-Datei 24 von 24 (sha1 c5a4c4a217c1).
- Ohne den Schalter `LEBEN=1` ändert sich an der Fundament-Datei sonst nichts.

## 6. Woran fertig
- FU1 bis FU11 grün, alle Gegenproben rot.
- Dudel kann die neue Datei öffnen, läuft wie in der Grundfassung durch die Stadt, und die Tasten tun, was in Teil F steht.
- Messung Strg+W liegt vor, oder ihr Fehlen ist als offen vermerkt.

## 7. Grenzen und Risiken
- Flüssiges Laufen kann ich hier nicht prüfen (ohne Grafikkarte 1 bis 2 Bilder je Sekunde). Das prüft Dudel am Mac.
- Die Zahlen der Stufen (120/150 m, 400/450 m, Kontingente 150 und 300) sind Startwerte. Ob sie halten, zeigt sich erst mit echten Leuten in Stufe 2.
- Wenn Karte und Häuser in den nächsten Tagen neu gebaut werden, bleibt das Fundament davon unberührt; nur die Daten der Stadt werden neu eingesetzt.
- Aufwand: ein Lauf von einigen Stunden nach dem Okay.

## Quellen
- Gesamtplan (Claude Doc „THE BLOCK – Gesamtplan“, gelesen 10.12., 18:20): Bauliste Stufe 1 B1-F1 bis B1-F4; Teil F mit F1 bis F5; Stufe 2, Frage 10; Stufe 3, S3-1 bis S3-3. Stand: Fassung vom 10.12., 17:30.
- `docs/plan/verbindungen.md` Abschnitt 2, Grundsätze 2, 5, 6, 7, 9, 10, 12 (Stand im Zweig, gelesen 10.12.).
- `docs/plan/mehrspieler.md` Abschnitt 3, Regeln 1 bis 10.
- `/mnt/project-files/2-stand-und-berichte/the-block-ueberholung-1012.md` Punkte 1, 2, 3, 7 (Ü1 bis Ü3, Anmelden statt Umwickeln).
- `docs/plan/bauzettel-speicherweg-mh.md` und `docs/plan/bauzettel-zeitsprung-mh.md` (Lehren LM42, Prüfen vor Schreiben, Grenze je Minute des Geschehens).
- `0-spielversionen/2026-12-10-1440_grundfassung-was-entfernt-wurde.md` (was die leere Stadt hat).
- Chrome-Hilfe „Tastenkombinationen“ (support.google.com/chrome/answer/157179): Tab schließen Windows Strg+W, Mac ⌘+W. Chrome-Doku „Keyboard Lock API“ (developer.chrome.com/docs/capabilities/web-apis/keyboard-lock): Sperre nur im Vollbild per Skript, Erlaubnis seit Chrome 130, Esc zwei Sekunden halten.

## Annahmen (vor dem Bau an den Daten geprüft)
- Die leere Stadt hat heute keinen festen Spielschritt: `grund_motor.html` Zeile 414 rechnet einen Schritt je Bild mit `dt` bis 0,05 s. Geprüft im Code.
- Die Uhr läuft im Bild-Schritt (`schritt(dt)`, Zeile 300), Tempo 30. Geprüft im Code.
- Q und E drehen die Kamera und heben im Flug (Zeilen 301, 318); 1 bis 4 schalten Sichten, C wechselt die Schulter, Z stellt die Uhr vor (Zeile 258). Geprüft im Code.
- `e.code` „KeyZ“ ist die Taste an der Stelle des englischen Z, auf deutscher Tastatur das Y. Geprüft an der Spezifikation der Tastencodes (Stelle, nicht Buchstabe).
- Die leere Stadt speichert nichts (kein `localStorage`; Grundfassung Abschnitt 3). Geprüft in der Liste des Entfernten.
- Die Tastensperre ist im Chromium hier vorhanden und die Seite gilt als sicher genug (`navigator.keyboard.lock` da, `isSecureContext` wahr, auch für eine Datei vom Rechner). Geprüft mit Chromium 158 ohne Bildschirm. Ob Strg+W wirklich abgefangen wird, ist **nicht geprüft** (siehe 2.8).
- 3 500 Benannte: Gesamtplan, Teil 2 („rund 117 000 Bewohner; 3 % benannt sind also rund 3 500“). Aus dem Plan übernommen, nicht neu gezählt.
