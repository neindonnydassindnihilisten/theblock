# Grundfassung – nur die Stadt, keine Spielsysteme (Fassung 1, 10.12.2026, 14:35)

Auftrag `2026-12-10-1357-systeme-raus`. Okay des Projektinhabers (10.12.): 13:57 „Aber bitte sorgfältig alles raus!“, 14:02 „wirklich die gesamtem Systeme und mechaniken raus“, 14:02 Innenräume raus („Ja“), 14:19 „der richtige neuanfang mit dem aktuellsten Stand der map“, 14:22 Autos „Ganz raus, Stadt leer.“
Zweig `claude/project-thread-qhd802` (vom Stand `claude/project-thread-u7fbq2`, Commit 39e73441). Der alte Zweig und die alte Spieldatei bleiben unverändert.

## 1. Was die Grundfassung ist
Eine eigene, schlanke Spieldatei mit eigenem Bau. Sie liest **keine** Systemdatei – nichts wurde abgeschaltet, es ist gar nicht drin.

| Datei | Was |
|---|---|
| `tools/grund/grund_bau.py` | Bau: Karte (l3) kopieren, Häuser aus `art/karte3/stadt-haeuser/haeuser.json` einsetzen, Sprungpunkte der Stadt, dann `grund_welt.py` |
| `tools/grund/grund_welt.py` | Daten der Stadt (aus `welt3.py` nur die Stadt-Teile: Grundlage, Welt-Kit, Fassadenbilder, Raster, Böden, Türbilder, Himmel, Licht) |
| `tools/grund/grund_motor.html` | Motor ohne Autos, Verkehr, Passanten, Fahren, Cockpit, Radio, Zeitlupe, Karo-Probe, Ladenfronten-Schrift; mit einfacher Uhr |
| `tools/grund/himmel.js` | Himmel (aus `spiel_zugang.js` herausgelöst, ohne Marken und Taste O) |
| `tools/grund/licht_schicht.js` | Licht (Kopie von `tools/karte3/licht_schicht.js`: Uhr aus dem Motor, Laternen aus dem Gehwegnetz, Ladenlicht aus der Lage der Läden, keine Scheinwerfer) |
| `tools/grund/pruef_reste.py` | Prüfung „keine Reste“ (vor dem Bau geschrieben) |

Bau: `python3 tools/grund/grund_bau.py` → `dist/der-block-grundfassung.html` (rund 35 Sekunden, 27,8 MB).

## 2. Was bleibt
Gelände, Wasser, Kai, Brücken, Bahn, Straßen, Gehwege, Plätze, Grundstücke, alle 8 142 Körper (7 692 Häuser) mit Dächern, Fassadenbildern, Raster und Türbildern, Sonderbauten (Kesselhaus, Bahnhof) als Gebäude, Böden mit Bildern, Himmel, Licht (Sonne, Schatten als Schraffur, Laternen, Fenster, Licht vor Läden). Figur mit Laufen, Rennen, Springen, Kollision; vier Sichten (oben, Schulter, Brust, Flug); einfache Karte (M); Namen (N); Entwickler-Menü (H) nur mit Sprungpunkten der Stadt. Neu: **einfache Uhr** (läuft 30× schneller als echt, Start 8 Uhr, `?uhr=` in der Adresse, **Taste Z** +1 Stunde), damit das Licht weiter Tag und Nacht hat.

## 3. Was entfernt wurde
| System | Was weg ist |
|---|---|
| Leute, Passanten, Benannte, NPC | Fußgänger auf dem Gehwegnetz, Leute nach Tagesplan, Streit, Ansprechen, Gerüchte |
| Verkehr | Rechenkern, Spurnetz-Daten, Ampeln als Platzhalter, Parken, alle Autos (Stadt leer) |
| Fahren | Fahrphysik, Einsteigen, Cockpit, Gänge, Radio, Reifenspuren, Wagenwahl, Autos als Bild |
| Polizei, Fahndung, Ermittlung | ganz |
| Kampf, Waffen | Nahkampf, Schusswaffen, Wurf, Kampf-Probe |
| Geld, Wirtschaft, Läden als System | Geld, Betriebe, Lieferwagen, Ware, Theke, Geldautomat; **Marken vor Ladentüren, Namen über Türen, Taste O** |
| Inventar, Leben, Sucht, Speichern | ganz (kein `localStorage` mehr) |
| Kesselhaus-Basis, Growhaus, Bauen, Immobilien | als System (das Kesselhaus-**Gebäude** bleibt) |
| Jobs und Nebensachen | Kurier, Arbeit, Aufstieg, Crews, Heist, Labor, Fund, Flohmarkt, Rennen, Autohändler, Autoklau |
| ÖPNV, Taxi | ganz |
| Menüs und Anzeige | Spielmenü, Aktionen, Minikarte, Route, Kartensymbole, Ziel setzen, Spiel-UI |
| Innenräume | ganz; Häuser sind geschlossen (6 Körper, die für Innenräume ohne Kollision waren, sind wieder fest). Bauplan für Grundrisse je Haustyp: eigener späterer Schritt |
| Alte Platzhalter im Motor | Karo-Probe (Taste K), Zeitlupe, Radio-Anzeige, Ladenfronten mit Schrift aus Karte 2, Sprungpunkte „Neu zum Testen“ der Systeme |

## 4. Prüfungen (10.12., 14:30–14:35; Belege in art/karte3/grund/)
- **Reste-Prüfung** `pruef_reste.py`: Ausgangswert an der Testfassung 12:00 **1 083** Treffer (nach Eingrenzung des Musters „Test: Fußgänger“, das sonst die Fußgängerzone traf; vorher 1 084), Grundfassung **0** in allen 12 Gruppen.
- **Systemdateien im Ergebnis:** alle 121 JS-Dateien aus `src/k3`, `src/v2`, `tools/karte3` gegen die Spieldatei geprüft: enthalten ist nur der Licht-Kern `src/k3/licht.js`.
- **Daten:** gegenüber dem vollen Bau fehlen genau die Systemfelder (`autos k3v k3f cockpit k3g k3w … innen spielBild autobild kampfprobe bau tueren …`). Stadt gleich: Körper, Boden, Gelände, Brücken, Wasser, Plätze, Fassaden, Raster (4 103 Körper, 31 494 Achsen), Bildschlüssel bis auf die drei Autobilder. Häuser unterscheiden sich nur in den Innenraum-Feldern `ix`, `ir` (36) und der Kollision der 6 Innenraum-Häuser.
- **Ladetest** (Chromium ohne Grafikkarte): geladen in 7,6 s, keine Fehler, keine System-Haken (`__k3`, `__auto`, `__spiel`, `__wirtschaft` …) im Fenster. Laufen 6,9 m in 3 s. Uhr läuft (300 s Spielzeit in 10 s).
- **Sturzkarte** `pruef_sturz.py`: alle Arten 0.
- **Bilder vom echten Start:** Schulter 11 Uhr, oben, Brust, Flug, Nacht 22 Uhr, Sprungpunkte Licht und Stadt, Karte (M), Entwickler-Menü (H) – in `/mnt/project-files/0-spielversionen/grundfassung-bilder/`.

## 5. Was nicht angefasst wurde
Die Systemdateien (`src/k3/*`, `tools/karte3/*_schicht.js` usw.) und `welt3.py` liegen weiter im Zweig – die Grundfassung liest sie nur nicht. Löschen nur nach Rückfrage (Regel 6); ein paralleler Durchgang prüft, was davon wiederverwendbar ist. Karte, Häuser, Fassaden, Generator: unverändert.

## 6. Offen
- Flüssiges Laufen am Mac prüft der Projektinhaber (hier ohne Grafikkarte 1–2 Bilder je Sekunde).
- Die Gruppe „Getestet (Schritte 1–2)“ im Entwickler-Menü stammt aus der Karte (95 Stellen) und bleibt.
