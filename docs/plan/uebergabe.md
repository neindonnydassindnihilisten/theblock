# THE BLOCK – Übergabe (Fassung 14, 15.11.2026, 13:45)

**Lies zuerst nur diese Seite.** Alles Weitere bei Bedarf: `CLAUDE.md`, Ideen in `erfahrungen.md` und `leitfaden.md`, Fehlerliste in `arbeitsregeln.md` Abschnitt 8.

## Die fünf wichtigsten Regeln für den nächsten Schritt
1. **Vorbild zuerst.** Jede Form (Straße, Block, Grundstück, Haus) folgt einer Regel aus `stadtbau-regeln.md` (SB1–SB12) und nennt sie im Code (`# Vorbild: SB…`). Steht sie dort nicht, wird nicht gebaut, sondern gefragt (F45).
2. **Leseliste lesen und belegen.** `python3 tools/start.py generator <id> --schritt grundstuecke` (oder `haeuser`, `netz`). Je Doc ein wörtliches Zitat und die geltende Regel im Auftrag (Feld `gelesen`).
3. **Erst Probe, dann Stadt.** Eine neue Regel zuerst an 4–6 Stellen als Bild, vorher und nachher, mit Vorbild daneben. Erst nach dem Okay in die ganze Stadt.
4. **Zweiter Prüfer vor dem Bau** mit der Frage „Was davon gibt es in echt nicht?“ (`pruefer-vorlage.md`). Jeder Befund ist ein Fehler.
5. **Prüfung vor dem Bau schreiben, Ausgangswert messen** (F27). Für die Teilung: F12 (Seitengrenzen rechtwinklig ±10°, Rückgrenze gerade, jedes Grundstück mit Front) und F13 (keine Dreiecke, keine Ecken unter 30°).

## Stand 15.11.2026, 13:19
- **Teilung der Grundstücke nach Vorbild:** Regel `tools/karte3/teilung.py`, Probe `art/karte3/probe-teilung.png` (sechs Blöcke, links bisher, rechts neu). Okay 13:12 („1. Passt 2. Passt“): zwei Reihen mit Rückgrenze in der Mitte; Zeilen der 50er als eine Reihe tiefer Grundstücke. **Noch nicht in der Stadt.** `karte.json` und die Spieldatei haben noch die alte Teilung (Voronoi, F45).
- **Prozess nach F45 (Auftrag 13:14, „1. Alles 2. Umsetzen vor Stadt bauen“):** sechs Regeln (Arbeitsregeln, Nachtrag 15.11., 13:14; CLAUDE.md Regel 18). Die Abnahme prüft sie mit `regelcheck.py vorbild | gelesen | probe | uebergabe`.
- **Vorbildbilder:** 24 Bilder aus dem Archiv liegen in `art/vorbilder/archiv-1111/` (13:29), drei Altstadtpläne in `karten-1115/` (13:41). Es fehlen noch Katasterausschnitte, der Idealplan von Bad Karlshafen, der Baustufenplan St. Pauli und die Hufeisensiedlung.
- **Als Nächstes:** F12 und F13 in `pruef_bau.py`, Ausgangswert alt, `flaechen.py` auf `teilung.py` umstellen, bauen, Bilder an denselben sechs Stellen und an 20 zufälligen Blöcken, zweiter Prüfer, Spieldatei. Danach Lieferung B (Häuser, Zwischenstand im Bauzettel 4+5 wartet auf das Okay).

## Vorbilder und Referenzen (Stand 15.11.2026, 13:34)
Alles Maßgebliche steht in **`docs/plan/stadtbau-regeln.md`** (Fassung 2): Regeln SB1–SB14 mit Quelle und Ort im Code, dazu der Abschnitt „Vorbildstädte“ mit Links.
- **Bilder:** `art/vorbilder/archiv-1111/` (24 Bilder, Liste in `art/vorbilder/LIESMICH.md`):
  - GTA-Karten neben ihren echten Vorbildern (Liberty City/New York, Vice City/Miami, Los Santos/Los Angeles, San Fierro/San Francisco, Las Venturas/Las Vegas);
  - neun Luftbilder dichter Städte;
  - zwei Häfen;
  - ein Schrägluftbild einer Plattenbau-Großsiedlung.
- **Lübeck** (SB5, SB6, SB7, SB13):
  - schmale Parzellen, Haupthaus giebelständig, 12–14 m tief, geschlossen;
  - Eckhäuser traufständig;
  - Seitenflügel erst ab 6,50 m Breite, höchstens halbe Breite, mindestens 5 m vor der Rückgrenze;
  - Rückgrenze mit Grenzmauer und Kloaken in der Blockmitte;
  - im Gründungsviertel 44 Grundstücke auf rund 9 000 m²;
  - Gänge und Höfe durch die Vorderhäuser ins Blockinnere, im 17. Jh. rund 180.
- **Bad Karlshafen** (SB7, SB11, SB14): barocke Planstadt von 1699.
  - Rechteckraster, symmetrisch um ein Hafenbecken in der Mitte;
  - Häuser zweigeschossig, fünfachsig, aneinandergebaut;
  - Ecken durch größere Eckhäuser betont;
  - Packhaus vorgezogen an der Hafenfront;
  - Schleuse; bis etwa 1930 eine Drehbrücke über der Einfahrt.
- **Ähnliche Städte:**
  - Wismar (Hafenbecken in alter Form; die Grube als Wasserlauf durch die Altstadt, ein Haus über dem Wasser);
  - Stralsund (Dielenhaus und Kemladen);
  - Friedrichstadt (Grachten, gerade Straßen, Planstadt 1621);
  - Glückstadt (Radialstadt um den Markt, Fleth als Binnenhafen, 1617).
- **Schon vorher Quellen:**
  - Greifswald (Parzellen längsrechteckig, in Hausbreite);
  - Wolgast (Altstadt 6–15 m);
  - Magdeburg (Gründerzeit 18 × 45 m);
  - Wien (Block 120 × 60 m);
  - kartenregeln A- und P-Regeln;
  - Rostock, Stralsund, Wismar im Bauzettel Karte 3.
- **Beschlossen 15.11., 13:41 („Zu deinen Vorschlägen: Ja“), gebaut wird später:**
  - SB13 Gänge und Höfe in der Altstadt;
  - SB14 kleines Binnenbecken mit Packhaus, Schleuse und Drehbrücke nach Bad Karlshafen in der Hafenvorstadt;
  - Eckhäuser traufständig in Lieferung B.
- **Altstadtkarten Lübeck, Stralsund, Wismar** liegen in `art/vorbilder/karten-1115/`. Die Auswertung steht in `stadtbau-regeln.md`, letzter Abschnitt:
  - Maßstab je Karte;
  - unsere Altstadt (36 ha) ist ein Drittel bis die Hälfte so groß wie die Vorbilder; der Markt mit 60 × 80 m entspricht Stralsund;
  - Lübeck hat ein Rippenmuster: Gruben 55–130 m auseinander, Längsachsen 140 m;
  - Stralsund hat Dämme, zwei Märkte und eine Hafenbahn;
  - Wismar hat den Markt in der Mitte, die Grube, den Wallgarten und den Hafen außerhalb.
- **Offen (Vorschläge V1–V5 aus den Karten, nicht beschlossen):** Gassen rechtwinklig zum Wasser, eine zweite Pfarrkirche, eine Hafenbahn, Tore und Dämme mit Vorstadtnamen, ein zweiter Markt.

## Was passiert ist
- **Harter Reset am 14.11. um 13:56.** Vorher hatten zwei Tage Arbeit an der Höhe der Karte die Welt verschlechtert: erst Ebenen mit Kanten im Nirgendwo, dann schwebende Haustüren.
  - Ursache waren starke Höhenunterschiede (1 bis 37 m) in einer Stadt aus 3-m-Feldern.
  - Dazu kam, dass Behebung auf Behebung folgte, statt die Grundlage zu ändern (`ursachen.md`).
- **Seit 15:12:** Karte 3 wird ganz neu gebaut, nach `bauzettel-karte3.md` in sechs Schritten.

## Was jetzt gilt
- **Leitbild: realistische Minisimulation.** Ostdeutsche Hafenstadt 1996.
- **Karte 3, fast flach:**
  - Kai 2–3 m über dem Wasser, Stadt höchstens 10 m.
  - Der einzige Hang ist der Altstadt-Südhang (höchstens 3,3 %).
  - Die Bahn liegt auf einem Damm von 5,5 m, alle Straßen gehen eben darunter durch.
  - Maßstab wie Karte 2: 768 × 768 Felder zu 3 m.
- **Die Höhe entsteht nur im Generator, die Welt liest nur.** Jede gewollte Kante ist ein eigener Körper (F39). Antwort zu den 3-m-Feldern: Bauzettel, Abschnitt „3-m-Felder und Höhe“.
- **Straßenbahn statt Hochbahn.** Der Platz der Korbfreunde liegt mitten in den Wallanlagen (18:00).
- **Markt nur für Fußgänger, Altstadt als Raster parallel zum Hafen, Knoten in der Altstadt ab 30 m** (19:23).
- **Danach:** Markierwerkzeug im Spiel (markieren, einzeichnen, beschreiben, in jeder Sicht; Datei an Claude; Korrekturen als eigene Datei, die der Generator bei jedem Lauf anwendet), dann erste Spielmechanik.

## Stand der sechs Schritte (`bauzettel-karte3.md`)
| Schritt | Stand |
|---|---|
| 1 Lageplan | **abgenommen 14.11., 16:14**. Lage in `art/karte3/lage.json` (Meter), Bild `lageplan.png`, Erzeuger mit Selbstprüfung `tools/karte3/lage.py` |
| 2 Generator, Grundstufe | **abgenommen 14.11., 17:53/18:00**. `python3 tools/karte3/gen.py && python3 tools/karte3/pruef.py && python3 tools/karte3/welt3.py` → `dist/der-block-karte3.html`; Ladetest `test/karte3-lade.cjs` |
| 3 Nebenstraßen und Blöcke (mit 3b glatte Ränder) | **gebaut, drei Runden (Markt als Fußgängerzone, glatte Ränder, Soll-Texte, Karte M, Sonderflächen 21:21); vorher: zwei Runden (19:58), abgenommen 22:03**. `bauzettel-karte3-schritt3.md`, Abschnitt „Ergebnis“. Netz `tools/karte3/netz.py`, Prüfer `tools/karte3/pruef_netz.py`, Planbilder `art/karte3/plan-netz*.png` (`tools/karte3/plan.py`); Fehlersuche im Teilen mit `NETZ_DEBUG=1` bzw. `NETZ_AT=x,y` |
| 4 + 5 zusammen | `bauzettel-karte3-schritt4-5.md`, Okay 22:11 für Lieferung 0 und A. **Lieferung 0 (Kreuzungen, Kreisverkehr) gebaut und nach sechs Meldungen nachgebessert (23:45)**. **Lieferung A gebaut:** acht Sonderflächen (01:55) und Flächenplan mit 4868 Grundstücken (12:03; `tools/karte3/flaechen.py`, Prüfung `pruef_bau.py`, Planbild `plan_flaechen.py`), Grenzen Hafenvorstadt und Hafen West auf den Straßen (F43, Prüfung F10). **Als Nächstes:** Lieferung B (Häuser): Zwischenstand steht im Bauzettel 4+5 und wartet auf das Okay. Grundstückslinien nach Meldung 12:25 neu gezeichnet (F44). Schiefe Kreuzung Güterstraße bleibt (00:29). Bestätigt 15.11., 11:40: strenges Raster der Altstadt an den Sonderflächen, Einbahn 78 → 39, Gasse 15 m neben dem Markt. |
| 6 | offen |

## Was du jetzt beurteilen kannst (Stand nach Schritt 3, neu 14.11., Wunsch 20:52/20:59)
Der Rohbau zeigt mit Absicht nur flache Farben. Diese Tabelle sagt, was fertig ist, was später kommt und in welchem Schritt – damit „kommt noch“ und „Fehler“ nicht verwechselt werden. Jeder Sprungpunkt zeigt dazu im Spiel einen Soll-Text („Soll“ / „Noch nicht da“) und die Farblegende; **M** öffnet die Karte.

| Was du siehst | Stand | Wenn es falsch aussieht |
|---|---|---|
| Lage von Wasser, Bahn, Hauptstraßen, Vierteln | fertig (Schritt 1–2) | Fehler – bitte melden |
| Höhe, Kai, Damm, Brücken, Unterführungen | fertig (Schritt 2) | Fehler – bitte melden |
| Verlauf der Nebenstraßen, Kreuzungen, Blockgrößen, Wendekreise, Fußgängerzone am Markt | fertig (Schritt 3) – **hier lohnt dein Blick** | Fehler oder unsinnig – bitte melden |
| Ränder von Straßen, Grün, Wegen und Wasser | glatt (seit 21:21); im Spiel zählt weiter das 3-m-Feld | Stufen = Fehler |
| Farbige Flächen mit dunklen Linien (Nutzung, Grundstücke) | fertig (Lieferung A, 15.11.) – **hier lohnt dein Blick** | unsinnige Nutzung oder Grenzen – bitte melden |
| Keine Häuser | kommt in Lieferung B | noch nichts zu beurteilen |
| Acht Sonderflächen (Rathaus, Kirche, Museum, Hospital, Flohmarkt, Kaserne, Krankenhaus, ehemalige Fabrik) | feste Flächen seit 15.11.; im Spiel rötlich (Nutzung „Sonderfläche“); Gebäude in Lieferung C | Lage oder Größe ändern geht jederzeit (`lage.py`, `sonderflaechen`) |
| Leere Plätze, Parks, keine Bäume, Bänke, Laternen, Läden, Poller | kommt in Schritt 5 | noch nichts zu beurteilen |
| Keine fahrenden Autos, keine Ampeln, keine Schilder, Markierungen nur als Mittellinie, keine Zebrastreifen | kommt in Schritt 6 | noch nichts zu beurteilen (Beispiele für unlogische Markierungen gern sammeln) |
| Flache Farben statt Bildern (Asphalt, Pflaster, Gras) | Einkleiden nach den sechs Schritten | noch nichts zu beurteilen |
| Geländer am Kartenrand | gewollt (Grenze der Spielwelt) | – |

## Für den nächsten Chat (Stand 15.11.2026, 12:21)
- **Der ganze Stand liegt auf GitHub im Zweig `claude/karte3`** (zuletzt hochgeladen 15.11.2026, 12:21; erstmals 14.11., 23:51 auf Wunsch des Projektinhabers: „Lade alles nötige hoch“). Erster Satz an Claude: „Lies die Übergabe und hol dir das Repository `neindonnydassindnihilisten/theblock`, Zweig `claude/karte3`.“ Danach im Projektordner `git checkout claude/karte3` (falls nicht schon aktiv).
- **Als Nächstes:** Lieferung B (`bauzettel-karte3-schritt4-5.md`, Abschnitt „Lieferung B – Zwischenstand“): nach dem Okay zuerst Prüfer `pruef_bau.py` Teil Häuser (H1–H7), dann bauen. Flohmarkt-Mechanik: `ideen.md`, später gemeinsamer Durchgang.
- **Flächen:** `tools/karte3/flaechen.py` (Nutzungen, Breiten), Daten in karte.json (`nutzung`, `grund`, `grundstuecke`, `grundstuecksgrenzen`), Prüfung `pruef_bau.py`, Planbild `plan_flaechen.py`.
- **Sonderflächen:** Daten `lage.py` (`sonderflaechen`), Regel `netz.sonder_seiten`, Bereiche `netz.SONDER_FLAECHE`, Planbild `tools/karte3/plan_sonder.py`, Prüfung K5c.
- **Prüfen, bauen, ansehen:** `python3 tools/karte3/lage.py && python3 tools/karte3/gen.py && python3 tools/karte3/pruef_netz.py && python3 tools/karte3/pruef_bau.py && python3 tools/karte3/pruef.py && python3 tools/karte3/welt3.py` → `dist/der-block-karte3.html`; Sturzkarte `python3 tools/pruef_sturz.py dist/der-block-karte3.html <bild>`; Ladetest aus einem Arbeitsordner `node test/karte3-lade.cjs` (nur „Neu zum Testen“, `ALLE=1` für alle); Bilder von oben `node test/karte3-blick.cjs <datei> name:x:z:höhe …`; Fehlersuche im Teilen `NETZ_DEBUG=1` bzw. `NETZ_AT=x,y`.
- **Fehlerliste bis F45** (`arbeitsregeln.md`). F41–F45: Prüfer prüfen weniger als versprochen; ein Fehler wird nur an einer Stelle behoben; beim Verlegen einer Linie bleiben Grenzen zurück; sichtbare Linien aus der Regel bauen, nicht aus dem Raster zurückrechnen; Regel erfunden statt aus den Studien gebaut.
- **Spieldatei an den Projektinhaber** immer per Datei (SendUserFile), nie online.

## Ablauf (schlank)
1. Kurzer Bauzettel (eine halbe Seite: was, woran fertig) → Okay → bauen.
2. Kleine Schritte. Nach jedem Schritt eine Spieldatei mit Sprungpunkten „Test: …“ (Gruppe „Neu zum Testen“). Jede Teststelle vorher selbst anspringen.
3. Bildkontrolle mit der Frage: **Sieht das in echt so aus?**
4. Regel braucht Bauwerk (F39).
5. Zweiter Prüfer (eigener Agent) vor dem Bau einer neuen Regel („Was gibt es in echt nicht?“) und vor einer Lieferung, kurz.
6. Uhrzeiten nur mit `date` (F25). Auftrag in `auftraege.json`, `python3 tools/start.py generator <id> --schritt <schritt>`, am Ende `python3 tools/abnahme.py`.
7. Unverändert: Privatsphäre, nichts geht online, Design, Sprüche und Namen immer fragen, vor jedem fal-Bild fragen, fremde Daten nur lesen (CLAUDE.md 2, 10–13).

## Wo das Projekt liegt
- **GitHub, privat:** `neindonnydassindnihilisten/theblock`, Zweig `claude/stand-vor-reset`. Dort liegt der Stand vor diesem Chat (Commit `f09f41d`). Den Code-Stand vor dem Reset hat Commit `678e6cd`.
- **Früher nur lokal, seit 23:51 im Zweig `claude/karte3`** (Entscheidung 16:14: „einfach dokumentieren damit später hochladen möglich ist“). Die Commits liegen auf `f09f41d`:
  - Bauzettel Karte 3
  - Abnahme-Prüfung `tools/alt_pruef.sh`
  - Lageplan Entwurf 2
  - dieser Abschluss
- Die Git-Marken `vor-reset-14-11` und `alt-getrennt-1113` gibt es nur in der alten Sitzung. Die Abnahme braucht sie nicht mehr; `alt/` wird über Baum-Prüfsummen geprüft.

## Hochladen (wenn der Projektinhaber es will)
- **Nur auf Zweige `claude/…`.** Ein Upload auf `main` wurde mit HTTP 403 abgelehnt.
- **Befehl im Projektordner dieser Sitzung:** `git -c push.negotiate=true push -u origin HEAD:claude/karte3`. Mit `HEAD:claude/stand-vor-reset` geht es auch, dann wandert der alte Zweig mit.
- **Prüfen danach:** `git ls-remote origin claude/karte3` zeigt denselben Commit wie `git rev-parse HEAD`.
- **Risiko:** Die lokalen Commits gibt es nur, solange diese Sitzung lebt. Geht sie verloren, lässt sich Karte 3 aus den Docs im Projekt nachbauen: Bauzettel `claude/the-block-bauzettel-karte3.md` und diese Übergabe. Den Lageplan erzeugt `tools/karte3/lage.py` neu; eine Kopie davon liegt nur hier.

## Was es gibt
- **Karte 3:** `tools/karte3/lage.py` → `art/karte3/lage.json`, `lageplan.png`, `lage_hoehe_plan.npy`. Die Höhe darin ist nur für Plan und Prüfung; das eine Rasterwerkzeug kommt in Schritt 2.
- **Karte 2, eingefroren als Erfahrung:**
  - Generator `tools/stadtgen.py`, Rohgelände `tools/karte2_stufe1.py` → `art/karte2/hoehe.npy`
  - Welt `tools/welt_bau.py` → `dist/der-block-welt.html`; mit `ERDBAU=1` liest die Welt fertige Höhe (`hoehe_fertig.npy`, `bauwerke.json`). Das ist die Schnittstelle für Schritt 2.
  - `karte_arten.py`, `karte_grundstuecke.py`, `karte_erdbau.py`
  - Bauzettel „Generator mit Erdbau“, „zwei Schichten“, „flaches Gelände“
- **Prüfungen:** Sturzkarte, Bauprüfung, Wege (`docs/plan/pruefungen.md`); Sammellauf `tools/welt_tests.sh`.
- **Ideen und Pläne bleiben alle:**
  - Gameplay, Bewegung und Klettern (`bewegung.md`)
  - Figurwerte, Drogen, NPCs
  - Zäune (`zaeune-durchgaenge.md`)
  - Läden (`ladenliste-v1.md`)
  - Viertel, Geschichte
