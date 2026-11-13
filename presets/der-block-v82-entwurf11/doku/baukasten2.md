# THE BLOCK – Baukasten 2 (Archiv, Stand 11.11.2026)

**Abgelöst.** Der Baukasten 2 (Fassaden-Teile für den alten Kiez, V59–V65) ist durch den Architektur-Baukasten (`the-block-architektur.md`) und den Bauauftrag Fassung 2 (`the-block-bauauftrag.md`) ersetzt. Dieses Dokument hält nur fest, was es gab und was davon weiter gilt.

## Was es war
- Fassaden aus einzeln generierten Teilen (Fenster, Tür, Fallrohr, Durchfahrt, Rolltor, Gesims, Dachkante, Sockel) in zwei Sets: „Kiez" (bewohnt, abgenutzt) und „kaputt".
- `tools/baukasten2.py` packte die Teile in einen Atlas; `Stadt3D.teil()` setzte je Haus die Teile zusammen. Elf gezeichnete Ladenfronten hingen an den Läden.
- Die Teile hatten keine festen Maße und keinen Bezug zu Bautyp, Geschosshöhe oder Viertel.

## Was davon weiter gilt
- Die Idee „Haus aus Teilen" – jetzt mit festen Maßen, Bausatz je Viertel und Strich-Stufe.
- Die Erfahrungen beim Generieren (stehen jetzt im Bauauftrag, Abschnitt 5).
- Ego-Sicht und Draufsicht benutzen dieselben Häuser (eine Stadt, mehrere Kameras).

## Was nicht mehr gilt
- Die alten Stilvorlagen. Gültig sind nur noch Bild A und die Bilder im Stil der Hände (Entscheidung 11.11.).
- Die Sets „Kiez" und „kaputt" als Bildbestand: Sie gehören zur Kiez-Probe, die mit dem neuen Motor herausgenommen wird. Ob einzelne Teile als Vorlage taugen, wird beim ersten Stil-Anker geprüft.
- Die offenen Aufträge in `art/baukasten2/prompts_kiez.json`.
