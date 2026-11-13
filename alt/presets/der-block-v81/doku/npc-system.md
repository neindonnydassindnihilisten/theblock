# THE BLOCK – NPC-System: Entwurf (Fassung 2, 11.11.2026, 23:40)

Ersetzt die Fassung vom Morgen des 11.11. vollständig. Neu: die inzwischen gefallenen Entscheidungen, die Prinzipien aus der Studie der drei GTA-Teile (`the-block-re3-studie.md`), drei Stufen statt zwei, 900 benannte Personen, zwei Crews. Gebaut ist davon noch nichts; das System entsteht in den Phasen 3, 5 und 6 des Gesamtplans auf dem neuen Motor.

Gehört zu: `the-block-verbindungen.md` (Grundsätze, sechs gemeinsame Dinge), `the-block-bevoelkerung.md` (wer in der Stadt lebt), `the-block-verbindungen-karte2.md` (was die Karte liefert).

## 1. Was die Vorbilder zeigen

**GTA 2** (Nachbau des Spielcodes): Jede Figur hat **Beruf** (rund 50: Passant, Fahrer, Taxikunde, Taschendieb, Autodieb, Gangmitglied, Wachmann, Sanitäter, Polizist …), **Ziel** (rund 60: fliehen, folgen, zu einem Ort gehen, Posten bewachen, auf den Zug warten, an der Straße warten und bei Grün queren, Polizeiwagen rufen …) und **Bedrohungs-Reaktion**. Wenige klare Bausteine, die sich kombinieren. Kriminelle Passanten machen die Stadt lebendig, ohne dass der Spieler etwas tut.

**GTA 3 bis San Andreas** (Studie, Prinzipien R1–R40):
- **Aufgaben in fünf Rängen:** körperliche Reaktion, kurzfristige Reaktion auf ein Ereignis, Hauptaufgabe, Nebenaufgabe, Grundverhalten. Ein höherer Rang unterbricht den niedrigeren und gibt danach zurück.
- **Entscheidungstabellen je Auslöser:** Für jedes Ereignis steht je Figurentyp fest, wie wahrscheinlich welche Reaktion ist, getrennt nach „Auslöser ist neutral, der Spieler, ein Freund, ein Feind".
- **Gruppen** mit Anführer und Formation.
- **Bevölkerung nach Zone, Werktag oder Wochenende und Zeitfenster** (Belegungstabellen); Leute- und Auto-Gruppen je Zone.
- **Anziehungspunkte** in der Welt (Bank, Stand, Automat, Aussicht), die Leute anbieten, was man dort tut.
- **Fahndung über Punkte,** Polizei-Szenen an vorgemerkten Stellen.

**GTA V und Red Dead Redemption 2:** Typen je Gegend mit Stimme und Satzvorrat; Reaktionen auf „zu nah", „Waffe gezogen", „Auto angefahren"; Temperament je Figur; Zeugen melden Verbrechen; Orte erinnern sich.

**Kingdom Come Deliverance II:** drei Stufen nach Kontingent (nah, mittel, fern), fern wird nur noch ausgewählt, was die Figur tut; Abläufe merken nichts von den Stufen; Grenzen zuerst festlegen. Einzelheiten im Verbindungsplan.

**Die Sims:** Die Dinge bieten an, die Figur wählt nach Bedürfnis, Charakter und Entfernung.

## 2. Entscheidungen des Projektinhabers
- **Mischform:** 900 benannte Personen mit echtem Leben; namenlose Passanten nach Ort und Uhrzeit.
- **Polizei nur mit Zeugen** oder wenn ein Polizist es selbst sieht.
- **Kriminelle Passanten: ja.** Verhältnis der Taten wie echt, aber häufiger.
- **Kinder nur als Kulisse.**
- **Erinnerung sperrt vorerst nichts.**
- **Zwei Crews** (Kiezgrößen von der Meile; Hafenleute) und die **Bäckerei-Kette**; sie ignorieren den Spieler zuerst.
- **Man erkennt Leute im Auto.**
- **Fahrräder richtig,** mit fahrenden Leuten.
- Sprüche, Slang, Namen kommen vom Projektinhaber.

## 3. Aufbau

1. **Wer:** Rolle, Temperament (mutig, ängstlich, neugierig, aggressiv), Zuhause, Arbeit, Besitz (Auto, Rad), Zugehörigkeit (Crew, Stammkneipe, Korbfreunde). Benannte aus Schablonen (Typ × Viertel × Alter), wichtige von Hand.
2. **Was gerade:** Aufgaben in fünf Rängen. Das Grundverhalten kommt aus Tageslauf und Bedürfnissen; die Welt bietet an (Plätze, Anziehungspunkte), die Figur wählt.
3. **Wahrnehmen:** ein gemeinsamer Ereignis-Kanal (Art, Ort, Stärke, Reichweite, Auslöser, Dauer). Reaktion aus der Entscheidungstabelle nach Typ und Temperament.
4. **Zeugen:** Wer meldet, geht zur Telefonzelle oder ruft einen Polizisten. Erst wenn die Meldung ankommt, beginnt die Fahndung. Man kann den Zeugen aufhalten.
5. **Erinnern:** Viertel, Läden und benannte Personen merken sich Vorfälle; Wirkung auf Ton, Preis, Bereitschaft.
6. **Stufen:** nah, mittel, fern nach Kontingent. Abläufe heißen „geh zur Kneipe"; wie genau gerechnet wird, entscheidet die Stufe.

## 4. Was die Karte dafür liefert
Zonen mit Art und Belegungstabellen, Wohnung und Arbeit je Haus, Gehnetz mit Übergängen und Warteflächen, Plätze (Bank, Haltestelle, Tresen, Telefon, Stand), Anziehungspunkte, Treffpunkte der Crews, Sichtbereiche. Siehe `the-block-verbindungen-karte2.md`.

## 5. Was im alten Spiel steht
Passanten mit Art und Tätigkeiten, Treffpunkte mit Grüppchen, Szenen (Prügelei, Handtaschenraub, Unfall, Deal), Eigenheiten. Das bleibt als Ideenvorrat; der Code wird nicht übernommen.

## 6. Offen
- Dürfen kriminelle Passanten auch den Spieler beklauen?
- Liste der Bedürfnisse (Vorschlag: Hunger, Durst, Geld, Gesellschaft, Ruhe, Rausch, Sicherheit).
- Liste der Typen im Block mit Sprüchen (vom Projektinhaber).
- Die Entscheidungstabellen selbst (Verbindungsplan Fassung 4 für die Systeme, vor Phase 3).

## Quellen
- Nachbau des GTA-2-Codes, vom Projektinhaber geliefert; Studie `the-block-re3-studie.md`
- Game Developer: Breaking down GTA V's pedestrian dialogue system, https://gamedeveloper.com/design/breaking-down-gta-v-s-pedestrian-dialogue-system-an-analysis-with-speculative-examples
- SegmentNext: How NPCs react to your actions in RDR2, https://segmentnext.com/how-npcs-react-to-your-actions-in-red-dead-redemption-2
- Game Developer: A-Life, an insight into ambitious AI, https://gamedeveloper.com/design/a-life-an-insight-into-ambitious-ai
- 80.lv: Planning of video game cities, https://80.lv/articles/planning-of-video-game-cities/
