# Bauzettel „Obergrenze auch an den Nebenstraßen der Hafenvorstadt“ (Spur D, Lauf 5, Paket N4, 30.11.2026, 02:1x)

Auftrag `2026-11-30-0105-nacht-d`. System `stadtdesign`. Offener Punkt aus `kurzstand-d.md` Fassung 4: „`frei_kand` nimmt Straßen mit ‚Meile‘ im Namen von der Obergrenze aus – das trifft auch die 23 Nebenstraßen ‚Hafenvorstadt mit der Meile, Nebenstraße n‘ (Code des Bestands, nicht geändert)“. Fehler im Generator, keine neue Regel; entschieden nach Vorschlag, 30.11., kippbar (WD46).

## Was
- `tools/karte3/pruef_laeden.py`: neue Hilfsfunktion `frei_strasse(name)` – ohne Obergrenze sind nur die Straßen „Meile“ und „Markt“ selbst (auch mit Zusatz in Klammern), nicht jede Straße, in deren Namen das Wort steht. Benutzt von L8 und den Gegenproben.
- `tools/karte3/laeden.py`, `frei_kand`: dieselbe Funktion (`PL.frei_strasse`) statt des Teilworts – für den Bestand und die Stellen der Spur D.
- **Prüfung zuerst:** neue Gegenprobe „L8 Nebenstraße der Meile“. **Ausgangswert** (Stand Fassung 8, 02:1x, Teilwort, erste Form mit 13 umgesetzten Läden): `False` – L8 schlug nicht an, der Fehler war in Prüfung und Generator gleich (LD17). Nach der Änderung: `True`. Seit dem zweiten Prüfer (Befund 3) **genau am Grenzfall**: so viele Läden in „Hafenvorstadt mit der Meile, Nebenstraße 2“, dass dort 13 gezählte Läden stehen (Grundstücke mit Nutzung 36–38 zählen nicht) → Befund; Gegenprobe „genau 12“ → kein Befund. Auch L24 nutzt `frei_strasse` (Befund 1).
- **„Markt“** steht in `FREI_STRASSE`, greift aber nie: keine der 357 Straßen heißt „Markt“; die Läden am Markt liegen an der Fußgängerzone, die schon ohne Obergrenze ist (WD36) – Befund 2, vermerkt.
- **Hof-Läden** (Werkstatt, Lager, Schlosserei im Hof, `laeden.py` Schritt 5) zählen weiter fest gegen 12, auch an Meile und Fußgängerzone – Regel des Bestands (342), nicht geändert, sonst änderte sich der Bestand (Befund 4, offen).

## Was nicht
Keine Läden verschoben: heute hat keine Nebenstraße der Hafenvorstadt mehr als 3 Läden (gemessen: Nebenstraße 2: 3, 5/7/8: je 2, übrige 1); die Meile selbst 20. Keine Änderung an Formen, Netzen, Kernen.

## Verbindungsplan
`frei_kand` liefert die freien Grundstücke für alle Schritte von `laeden.py` (Bestand und Spur D). Was nie passieren darf: der Bestand oder die Stellen der Spur D ändern sich ungewollt – geprüft: `laeden.py --aus <arbeitsordner>` gibt `laeden.json` **byte-gleich** zu Fassung 8 (`cmp`, 02:15). Wie gemessen: L8 mit der neuen Gegenprobe, `pruef_laeden.py` L1–L26 0.

## Quellen
- Antwort b des Projektinhabers (29.11.): „an Wohnstraßen bleibt 12“ – die Nebenstraßen der Hafenvorstadt sind Wohnstraßen; Ausnahme nur für die Meile (Kneipenmeile, `ladenliste-v1.md`) und den Markt. SB10 (Läden an Hauptstraßen).
- Regeln: LD17 (Prüfung mit derselben Hilfsfunktion rechnet den Fehler mit – darum Gegenprobe am Grenzfall), F56.

## Annahmen
1. Außer „Meile“ heißt keine Straße der Karte mit „Meile“ oder „Markt“ als ganzer Name – geprüft: `karte.json` Straßennamen ohne „Nebenstraße“ mit diesen Wörtern: nur „Meile“.
2. Keine Nebenstraße war wegen des Fehlers über 12 – geprüft (höchstens 3), darum byte-gleich.
