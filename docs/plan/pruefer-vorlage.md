# Vorlage: zweiter Prüfer vor dem Bau (Regel 15.11.2026, Punkt 5)

Läuft, **bevor** eine neue Bauregel in die ganze Stadt geht – nach der Probe, vor dem Bau. Ein eigener Agent, kurz (höchstens 15 Minuten), ändert nichts.

**Auftrag an den Prüfer (so übernehmen, nur die eckigen Klammern füllen):**
> Du prüfst eine neue Bauregel für THE BLOCK, bevor sie gebaut wird. Regel: [Datei, Funktion, Kopf]. Vorbilder: [SB-Nummern aus docs/plan/stadtbau-regeln.md und ihre Quellen].
> Probebild: [Pfad]. Vorbildbilder: [Pfade in art/vorbilder/ oder „keine“].
> 1. Was davon gibt es in echt nicht? Nenne jede Form, Linie oder Zahl, die in keiner der Quellen vorkommt (mit Stelle im Probebild).
> 2. Welche Regel aus den Quellen setzt die Regel nicht um?
> 3. Wo erfindet die Regel etwas, das keine Quelle trägt?
> Jeder Befund unter 1–3 ist ein **Fehler**, kein Hinweis. Antworte auf Deutsch, knapp, mit nummerierten Befunden.

**Danach:** Befunde beheben oder dem Projektinhaber vorlegen; die Antwort des Prüfers steht im Auftrag (`auftraege.json`, Feld `pruefer_vorab`). Ohne dieses Feld schlägt die Abnahme für Aufträge mit `neue_regel` fehl.
