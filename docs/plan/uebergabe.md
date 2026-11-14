# THE BLOCK – Übergabe für den neuen Chat (14.11.2026, 14:00)

**Lies zuerst nur diese Seite.** Alles Weitere bei Bedarf: `CLAUDE.md`, Ideen in `erfahrungen.md` und `leitfaden.md`, Fehlerliste in `arbeitsregeln.md` Abschnitt 8.

## Was passiert ist
Zwei Tage Arbeit an der Höhe der Karte haben die Welt nicht besser gemacht, sondern schlechter: zuerst Ebenen mit Kanten im Nirgendwo, dann schwebende Haustüren. Die Ursache: starke Höhenunterschiede (1 bis 37 m) in einer Stadt aus 3-m-Feldern, und Behebung auf Behebung, statt die Grundlage zu ändern. Der Projektinhaber hat am 14.11. um 13:56 den harten Reset entschieden.

## Was jetzt gilt (Entscheidung 14.11., 13:59)
- **Leitbild: REALISTISCHE MINISIMULATION.** Ostdeutsche Hafenstadt 1996, lebendig, glaubwürdig.
- **Neue Karte, fast flach.** Steigende und fallende Straßen sind gut, übertriebene Höhenunterschiede nicht. Höhen nur dort, wo sie in echt nötig sind: Ufer und Kai, Bahndamm, Brückenrampen, höchstens ein sanfter Hang.
- **Danach:** Markierwerkzeug im Spiel (markieren, einzeichnen, beschreiben, in jeder Sicht; Datei an Claude; Korrekturen als eigene Datei, die der Generator bei jedem Lauf anwendet), dann erste Spielmechanik.

## Ablauf (schlank)
1. Kurzer Bauzettel (eine halbe Seite: was, woran fertig) → Okay → bauen.
2. Kleine Schritte. Nach jedem Schritt eine Spieldatei mit Sprungpunkten „Test: …“ (Gruppe „Neu zum Testen“), je ein Satz, worauf zu achten ist. Jede Teststelle vorher selbst anspringen und ansehen.
3. Bildkontrolle mit der Frage: **Sieht das in echt so aus?** Nicht: Passt es zur Regel?
4. Regel braucht Bauwerk: Stufe, Treppe, Mauer zählen erst, wenn sie als Körper in der Welt stehen (F39).
5. Zweiter Prüfer nur vor einer Lieferung, kurz.
6. Uhrzeiten nur mit `date` (F25). Auftrag in `auftraege.json`, `abnahme.py` am Ende.
7. Unverändert: Privatsphäre, nichts geht online, Design, Sprüche und Namen immer fragen, vor jedem fal-Bild fragen, fremde Daten nur lesen (CLAUDE.md 2, 10–13).

## Wo das Projekt liegt
- **GitHub, privat:** `neindonnydassindnihilisten/theblock`, Zweig `claude/stand-vor-reset` (hochgeladen 14.11., 96 Commits). Der neue Chat bindet das Repository ein und klont es nach `/home/claude/theblock`.
- **Stand vor dem Reset:** Commit `678e6cd` (die Marke `vor-reset-14-11` gibt es nur in der alten Sitzung).
- **Hochladen geht nur auf Zweige `claude/…`.** Der direkte Upload auf `main` wurde mit HTTP 403 abgelehnt.

## Was es gibt
- **Generator** `tools/stadtgen.py` (Karte 2, 768 × 768 Felder zu 3 m); das Rohgelände kommt aus `tools/karte2_stufe1.py` → `art/karte2/hoehe.npy`. Dort setzt die neue, flache Karte an.
- **Welt** `tools/welt_bau.py` → `dist/der-block-welt.html`. Ohne `ERDBAU` unverändert wie vor dem 14.11.
- **Prüfungen:** Sturzkarte, Bauprüfung, Wege (`docs/plan/pruefungen.md`); Sammellauf `tools/welt_tests.sh`.
- **Eingefroren, nur als Erfahrung:** `karte_arten.py`, `karte_grundstuecke.py` (Grundstücke, brauchbar für Zäune später), `karte_erdbau.py`, Bauzettel „Generator mit Erdbau“, „zwei Schichten“, „flaches Gelände“. Git-Marke `vor-reset-14-11`.
- **Ideen und Pläne bleiben alle:** Gameplay, Bewegung und Klettern (`bewegung.md`), Figurwerte, Drogen, NPCs, Zäune (`zaeune-durchgaenge.md`), Läden (`ladenliste-v1.md`), Viertel, Geschichte.

## Erster Schritt im neuen Chat
Bauzettel „Karte 3, fast flach“ zum Okay. Vorher fragen:
- Wie hoch höchstens über dem Wasser?
- Welche Straßen dürfen steigen?
- Behalten wir Straßennetz und Viertel von Karte 2 (gleiche Stadt, nur flacher), oder ganz neu?
