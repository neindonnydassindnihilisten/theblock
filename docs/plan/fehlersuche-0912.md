# Fehlersuche an der Abendfassung 09.12.2026 (Auftrag 2026-12-09-1808-fehlersuche)

**Fassung:** `dist/der-block-spiel-raster-stadt.html`, sha1 09295aec8c58 (Lauf M 17:18, Bau `LICHT=1 MH_M=1 MH_H=1`). Im Projektordner als `0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html`. Enthält alle fertigen Pakete beider Linien und das Licht, nicht: H2a Rest (Ladenräume), K1b (Kesselhaus in der Welt).

**Lauf:** alle 64 Welt-Tests (`test/k3-*-welt.cjs`) gegen diese Datei, je 2 zugleich; jeder rote Test danach noch einmal allein. Ausgaben: `/tmp/fsr/` und `/tmp/fsr2/` (nicht im Repository).
**Ergebnis:** 46 grün, 18 rot. Drei Tests waren nur unter Last rot (npc2, licht, cockpit) und sind allein grün.

Einordnung ist **ein erster Blick, Ursache nicht bis zur Codezeile nachgewiesen** (Regel 3). Behoben wird nichts ohne Rückfrage.

## A. Test passt nicht zu dieser Fassung (kein Spielfehler zu erwarten)
| Test | Befund | Warum |
|---|---|---|
| laden | Sprungpunkte „Test: Laden begehbar“, „Test: Kneipe innen“ fehlen | H2a ist nicht in der Abendfassung (`MH_H2` nicht gebaut) |
| lieferwagen, vorfuehrung | Sprungpunkte „Test: Lieferung – Lkw …“ fehlen; vorfuehrung braucht über 15 min | Tests gehören zur Gamedesign-Probe (`dist/der-block-karte3-probe-gamedesign.html`) |
| spielfassung SF5, zugang C5, bilder B4 | Menü L ohne „Fahrschein kaufen“, „Kaufen: …“, Autokauf | Aktionsschicht (M1c) hat diese Einträge ersetzt; Tests erwarten den alten Weg |
| bilder B1 | Hinterhaus: eine Fassade für 60 Häuser | bekannt: zweites Speicher-Bild liegt nur als Original beim Projektinhaber |
| inventar, gesamt | „kein Mantel um window.schritt mit tempo_faktor“, „Messen nicht zuletzt (leben)“ | Tests prüfen die Reihenfolge der Schichten aus ihrer Probe-Datei; in der Hauptfassung kommen Licht und M/H-Schichten dazu |

## B. Hinweise auf echte Fehler (zuerst ansehen)
| Test | Befund |
|---|---|
| aktionen AW2 | Die Sprungpunkte „Test: Aktion – Geldautomat“ und „… Betrag am Geldautomaten“ landen bei „Stelle annehmen“ (L376) statt am Automaten |
| aktionen AW7 | Kesselhaus-Handlungen (`kh_anziehen`, `kh_waffe_*`, `kh_ware_*`) stehen in der Aktionsschicht, ihr Kern `basis.js` ist nicht eingebaut → Handlungen ohne Inhalt |
| beutel BU5 | Klingelnde Telefonzelle: nach dem Abnehmen ist der Hörer (Angebot 500 DM) nicht sichtbar |
| fahren | 5 Hänger: **geklärt 10.12.** (`docs/plan/codesuche-1012.md` Abschnitt 1) – Totalschaden durch Durchfahren geparkter Wagen: sie sind für dein Auto kein Hindernis und kosten je rund 18 %; der Test-Autopilot fährt dabei neben der Spur |
| innen-nahtlos Y1, Y4 | Nahtlos durch die Tür hinein (Kneipe, Kesselhaus, Lagerhalle) klappt nicht mehr, Sichten drinnen rot |
| kampfprobe | Browser stürzt ab, auch allein (Software-Grafik ohne Grafikkarte; auf dem echten Rechner prüfen) |
| menue MW5–MW7 | „Einstellungen“ im Pausenmenü nicht anklickbar (Element nicht sichtbar oder nicht ruhig) |
| ui U3, U6 | Im Spielfenster (1280×720, 1920×1080) kein Zettel sichtbar, Taste U klappt nicht zu |
| polizei2 | Festnahme: eingezogen „platzhalter“, `an_wache` 0 |
| oepnv | Fahrschein an drei Haltestellen nicht gekauft (vermutlich derselbe Grund wie SF5: alter Menüweg; nicht geprüft) |

## C. Prüfung selbst fehlerhaft
| Test | Befund |
|---|---|
| anzeige AW1, AW4 | Werte stimmen (Geld 95 DM / −5 DM, Uhr 11:01 / 11:01), der Test meldet trotzdem rot; AW2 (Ausblenden 8,3 s statt 4 s) und AW7 bleiben offen |

## Zum Selbst-Testen im Spiel
Die Stellen aus B haben Sprungpunkte im Entwickler-Menü (Gruppe „Neu zum Testen“ und „Spielfassung (03.12.)“): „Test: Aktion – Geldautomat“, „Test: Telefon – klingelnde Zelle“, „Test: Menü – Pause und Einstellungen“, „Test: Kampf“, dazu Kesselhaus und Kneipe über die Sprungliste.
