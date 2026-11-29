# THE BLOCK – Ideen für später (Stand 11.11.2026, 23:55)

Notizen des Projektinhabers und aus den Gesprächen, **noch nicht eingeplant**. Was eingeplant ist, steht im Gesamtplan.

## Offen
- **Viertel wird „gezeichnet":** Ein neuer Stadtteil wird freigeschaltet und dann vor den Augen des Spielers gezeichnet; ab diesem Moment ist er verfügbar.
- **Knast als spielbarer Ort:** Man kann in den Knast kommen und auf verschiedenen Wegen wieder herauskommen. (Vorerst ist der Knast nur ein Ladebild.)
- **Dampfmaschine im Kesselhaus wieder in Gang setzen:** eigener Strom für die Farm. Die Karte bereitet es vor; kein Muss.
- **Altstadt-Bezirke mit Fachwerk** in späteren Stadtteilen.
- **Hochhausbezirke mit Wolkenkratzern** in späteren Stadtteilen; von Weitem als Skyline zu sehen.
- **Großer Hafen am anderen Ufer** als Stadtteil; erst Fähre, später Tunnel.
- **Ego-Sicht als Brustkamera (12.11., 16:42, Idee des Projektinhabers):** „Wie als hätte man dem Protagonisten eine Kamera an die Brust gesteckt, bzw etwas unter dem Hals. Daher auch die Perspektive in der Egosicht. Man sieht am oberen Bildschirm Rand noch leicht das Kinn des jeweiligen Protagonisten und die dazugehörigen Accessoires, wie die Kippe aus dem Mund hängen, die abbrennt und kürzer über Zeit, von der immer wieder Asche runter fällt wenn man sich bewegt ruckartig, oder schießt, oder mit dingen interagiert.“ Dazu: „Wir machen jetzt erstmal mit den Raucher "fertig", dann haben wir ein Fundament und können die restlichen noch optionalen anderen Optionen daran anpassen und gestalten“. Status: Idee, noch nicht gebaut. Vorschlag Claude: Kinn-Bild von unten je Figur (transparent), Kippe als eigenes Teil (Länge und Glut aus dem Code, Asche als Teilchen), Kamerahöhe etwa 1,45 m statt 1,64 m; verbindet sich mit der Idee Sucht/Nüchternheit (Kippe als sichtbare Anzeige).
- **Sucht und Nüchternheit als zwei Wege (12.11., 15:43, Idee des Projektinhabers):** „Man ist Raucher, und muss auch Rauchen um entspannt zu bleiben, wenn man lange nicht raucht bzw. die Drogen die man konsumiert nicht nimmt, gibts Probleme. Man kann aber wenn man will komplett sober werden und dann krasse Vorteile davon bekommen, aber das braucht aufwand und commitment, wie in Echt. Entweder man macht zwei Skilltrees, "Gut" und "Schlecht" und kann sich freiwillig in beide Richtungen entwickeln mit unique Gameplay mechanics für beide Trees oder so“. Status: Idee, gefällt dem Projektinhaber, Ausgestaltung offen. Anknüpfungspunkte im Bestand: Wirkung und Absturz je Ware, Verwahrlosung der Hände (`dreck`), „eklig bis weniger eklig“ im Charaktereditor, Rauch-Angriff. Einschätzung Claude (Vorschlag, nicht entschieden): keine Wertung „Gut/Schlecht“, sondern zwei gleich starke Spielweisen („Drauf“ und „Clean“); Entzug als spielbare Durststrecke mit Rückfall-Versuchungen; das Aussehen der Figur zeigt den Weg. Offene Fragen: Namen der zwei Wege, was genau im Entzug passiert, ob man wechseln kann, Verhältnis zu Ruf/Coolness. **Stand 29.11.2026 (Ausbau-Lauf 12, Zweig `claude/ausbau-geld`):** der Raucher als Fundament gebaut (Paket A10a: Kippen kaufen, Verlangen, Entzug, Entwöhnung, Nichtraucher; Bauzettel `bauzettel-sucht-ab.md`, Wahlen kippbar); Ware nehmen (A10b), Wirkung im Motor und Kippe im Bild offen.
- **Coolness-Faktor:** Je cooler, desto tiefer hängt die Hose. Wodurch man cool wird, ist offen.
- **Pfandflasche abbrechen** und als Nahkampfwaffe nutzen.
- **Selbermalen fürs Auto-Tuning.**
- **Eigene Story-Kampagne;** Telefon-Aufträge in mehreren Phasen mit Wendungen.

- **Verfolger behindern (14.11., 02:28, Vorschlag Claude, „Ja, super Idee, da kann man sich viel cooles einfallen lassen“):** Wege für Verfolger öffnen oder schließen. Erste Beispiele, nichts entschieden: Container oder Mülltonne vor den Durchgang schieben, Leiter oder Bauzaun umtreten, Tor hinter sich zuziehen, Feuertreppe hochziehen, Wäscheleine kappen, Paletten umwerfen, Rauch (Rauch-Angriff bricht die Sicht). Grundlage im Entwurf der Bewegungsregel: Wege, die sich zur Laufzeit ändern.
- **Flohmarkt in der Altstadt (15.11.2026, 01:09, Idee des Projektinhabers, „unbedingt“):** „Wir brauchen unbedingt einen Flohmarkt in der Altstadt, mit coolen Spielmechaniken: Immer wieder random zeug, nützliches, witziges, secrets, komisches zu ersteigern und erhandeln. Man kann selbst einen Stand eröffnen usw.“ Kern: wechselndes Angebot (nützlich, witzig, Geheimnisse, komisch), Versteigern und Feilschen, eigener Stand. Die Fläche kommt mit Lieferung A in die Karte; die Mechanik wird vor dem Bau mit dem Projektinhaber durchgegangen (Regel 13.11., 11:55) und hängt an Wirtschaft und Preisen (`daten/preise.json`, D-Mark).

## Erledigt oder in den Plan gewandert
- Leitlinie „alle neuen GTA-Teile mit GTA 2 verbinden": ist die Messlatte im Gesamtplan.
- „Der Block" als neuer Stadtteil: gebaut als Karte 1 (512 Felder); Karte 2 folgt mit 768 Feldern. (Die frühe Notiz „320 × 320" ist überholt.)
- Benutzbare Hochbahn, Kanäle, Bahnhof: in Karte 1 vorhanden, in Karte 2 eingeplant.

## Nachtrag 13.11., 12:14 (aus dem Leitfaden-Durchgang)
- **Collectibles:** Kassetten, Platten, CDs kommen wieder, „erstmal als Collectibles, Feinheiten kommen später“. Offen: wofür sie gut sind.
- **Elemente selbst malen:** „ist immernoch eine coole idee und passt zum Block, feinheiten später“. Offen: was man malt (Auto, Tag, Kleidung, Möbel?) und wo.

## Nachtrag 17.11.2026, 02:25 (Auftrag 2026-11-17-0225, „4. Ja und Ja“)
- **Eigene Boote [W]:** „Vor allem soll man ja auch Boote haben können später bzw. Gebäude am Hafen kaufen“. Wunsch, **nicht beschlossen** – vor dem Plan gemeinsamer Durchgang (Regel 13.11., 11:55). Was die Karte dafür schon jetzt braucht: Wasser als genaue Fläche (Bauzettel `bauzettel-wasser-form.md`), Hafen-Grundstücke mit Kaikante und Liegeplatz (nächste Teilungsrunde Hafen/Gewerbe), Durchfahrtshöhe unter Brücken (in Karte 3 nicht geprüft; in Karte 2 lagen Kaistraßen und Kanalbrücke nur 1,4–2,1 m über dem Wasser). Kaufbar am Hafenrand bleiben Speicher, Hallen, Werkstätten; die Anlagen der Hafenleute nicht (Entscheidung 12.11.).

- **Isometrische Kamera (Wunsch 17.11.2026, 19:54):** vierte Sicht neben oben, Schulter und Brust, Vorlage des Projektinhabers (20:06): `art/stil/wunsch/schraege-draufsicht-1117.png` – Draufsicht von schräg oben nach Norden ohne Fluchtpunkt (nur Inspiration für das Aussehen). Vorbild für die echte isometrische Sicht: Project Zomboid (20:17). Zeitpunkt: nach dem Fahren. Braucht einen Bauzettel für den Motor (Kamera ohne Fluchtpunkt, fester Winkel, was verdecken Häuser?).
