# Bauzettel Ü2 – Zeitsprung-Regel im Fundament (Strang M, Lauf M 10.12., 09:17; Auftrag 2026-12-10-0919-ue2)

Okay: Auftrag 2026-12-09-0000-straenge („Ja, beide Stränge, 3 Tage“); Reihenfolge Ü1–Ü3 nach Entscheidung 10.12., 03:25 (`entscheidungen.md`). Plan: `mechaniken-plan.md` Zeile Ü2.
Stand dieses Laufs: Prüfung zuerst (09:2x), dann **Ü2a** gebaut (09:2x–09:4x): Regel im Fundament, Ereignisse mit eigener Zeit, Wirtschaft, Schlafen und Speichern darüber. **Ü2b** (offen): Taxi, Mitfahren, Bauen-Arbeit, Krankenhaus, Uhr-Taste und die übrigen Eigenwege. Ü2a geht nur in die Mittagsfassung, wenn bis 10:15 alles grün und hochgeladen ist (`strang-lauf.md` 10c).

## Befund vor dem Bau (gemessen 10.12., 09:2x, Node, Spieldatei sha1 der Hauptfassung vom 10.12. 08:18)
- **Die Flut kommt aus `wirtschaft.js`, nicht aus `lieferwagen.js`** (LM42 nannte lieferwagen.js – falsch zugeordnet): `Wirtschaft.schritt` rechnet nach einem Sprung jede verpasste Minute nach (`minute_rechnen`), und `laden_tag`/`liefern` melden dabei `lieferung_bestellt` und `lieferung_da` – alle in **derselben** Spielminute des Fundaments. `lieferwagen.js` meldet keine Ereignisse.
- Ab Spieltag 6 sind die Lager unter dem Meldebestand: Tagessprünge verwerfen 129, 0, 31, 139 Ereignisse (zusammen **299** in 10 Tagen); ein Sprung über 3 Tage am Stück verwirft **321** von 522 (Grenze 200 je Minute erreicht).
- In den ersten 5 Spieltagen bestellt kein Laden – eine Prüfung ohne Vorlauf ist zahnlos (erste Fassung der Prüfung: 1 Ereignis im Schlaf).
- Sprungstellen im Spiel: `basis.js` Schlafen (+8 h), `spielstand.js` Speichern (+6 h), `bauen.js` Arbeit (+2 h), `taxi.js`, `mitfahren.js`, `leben.js` (Krankenhaus), dazu die Vorspul-Knöpfe der Proben. Alle setzen `W.uhr.t` direkt und rufen danach `W.schritt()`.

## Was gebaut wird (Vorschlag, entschieden nach Vorschlag, kippbar – W-Ü2-1…3 in `wahlen-m.md` beim Bau)
1. `fundament.js`: `Welt.springe(sekunden)` – setzt `springt = { von, bis }`, stellt die Uhr auf `bis`, ruft je System in fester Reihenfolge einmal `springe(von, bis, welt)` (falls vorhanden), dann einen normalen `schritt()` (Uhr danach `bis` + eine Runde – genau wie die Sprungstellen vorher; `test/k3-spielstand.cjs` SP3 verlangt das); danach `springt = null`. Systeme ohne `springe` rechnen wie bisher im nächsten Schritt nach (Eigenweg bleibt gültig).
2. `Ereignisse.melde` nimmt eine eigene Zeit (`e.t`, Spielsekunde des Geschehens). Die Grenze 200 gilt **je Spielminute des Geschehens**, nicht je Minute der Uhr; verteilt wird in der nächsten Runde wie bisher, `seit` = eigene Zeit, `bis` = eigene Zeit + Dauer (Abgelaufenes erreicht die Hörer und Zähler, bleibt aber nicht in `aktiv`). W-Ü2-1.
3. `wirtschaft.js` (MH-M Ü2): `minute_rechnen` gibt jedem Ereignis die Zeit seiner Minute (`mm * 60`). Rechnung selbst unverändert (Minute für Minute bleibt – „kein Haus, Laden oder Monat fällt aus“).
4. Sprungstellen gehen über `W.springe`: Schlafen, Speichern (+6 h), Bauen-Arbeit, Taxi, Mitfahren, Krankenhaus; die Uhr-Taste der Entwickler ebenso. `bauen.js` darf seinen eigenen Ausgang (`_raus`) danach behalten (zahlt nicht schaden) – Abbau erst mit Okay (Entfernen nur nach Rückfrage).
5. Danach Ü2b: die übrigen Eigenwege (`leben`, `growhaus`, `arbeit`, `kleinkram`, …) einzeln auf `springe` umstellen, wo sie heute Minuten nachspielen; je Kern ein Satz in der Prüfung.

## Nicht gebaut
- Keine Änderung an `fahren.js`, `welt_motor.html`, Karte, Generator. Keine Bilder (fal 0). Keine Namen/Sprüche.
- Die Grenze 200 bleibt (Schutz gegen Kettenreaktionen) – sie wird nicht gelockert, nur richtig gezählt.

## Prüfung (vor dem Bau geschrieben: `test/k3-zeitsprung.cjs`)
- ZS1 Regel da: `springe(3600)` stellt die Uhr genau, ruft jedes System einmal mit von/bis, Welt danach nicht mehr im Sprung.
- ZS2 Kein Ereignis verworfen: 10 Tagessprünge (Vorlauf, mindestens 300 Bestellungen – sonst zahnlos) und 8 h Schlafen 23 → 7 Uhr über das Lieferfenster 6–10 Uhr: `verworfen` bleibt 0.
- ZS3 Grenze gehalten: kein verteiltes Ereignis über 200 je Spielminute; auch 3 Tage am Stück: verworfen 0.
- ZS4 Ereignisse kommen an: `basis_geschlafen` genau einmal gehört; angenommen = gehört + noch wartend.
- ZS5 Sprungstellen über die Regel: Schlafen und Speichern gehen genau einmal über `W.springe` (Ü2a). Taxi, Mitfahren, Bauen-Arbeit, Krankenhaus: Ü2b, dann je eine Zeile in ZS5.
- ZS6 Sprung gleich Minutenweg (2 Spielstunden, zwei Welten mit gleicher Saat): **Toleranz** Summe der Ladenkassen ≤ 0,1 %; je Laden Kasse ≤ 2 % (mindestens 1 DM), je Ware ≤ 2 % bzw. 5 Stück. Grund der Toleranz: im Minutenweg kaufen Leute und Kunden über andere Kerne (npc2, Kunden), die im Sprung nicht mitlaufen.
- **Ausgangswert (erste Fassung der Prüfung) 1 von 6** (`art/karte3/ue2/zeitsprung-ausgangswert.txt`): ZS1, ZS2 (299 verworfen), ZS3 (321 verworfen), ZS5 rot; ZS6 rot (1 von 476 Läden, L231: Ware 1739/1724 und 2981/2960 – über 5 Stück; Summe 0,043 %); ZS4 grün.
- **Ausgangswert der geschärften Prüfung** (nach dem zweiten Prüfer, alter Kern über `git stash`): **2 von 6** (ZS4, ZS6 grün). **Jetzt 6 von 6** (`zeitsprung-lauf.txt`). **ZS6 sagt über Ü2a nichts aus** (zweiter Prüfer Befund 5): die Wirtschaft rechnet in beiden Wegen Minute für Minute; ZS6 ist nur die Wache, dass der Sprung die Wirtschaft nicht verändert, und wird erst mit Ü2b (zusammengefasste Rechnung) zur Aussage. Die frühere Abweichung L231 kam vom Test (Sprung als allererster Schritt, `wirtschaft.js` setzt seine Minute erst im ersten Schritt – Befund für Ü2b).
- Gegenproben (`art/karte3/ue2/zeitsprung-gegenproben.txt`): ohne_systeme → ZS1 rot; grenze_uhrminute → ZS2, ZS3 rot; jemin_geleert → ZS3 rot; ohne_schritt → ZS1, ZS2, ZS6 rot – **4 von 4 rot**.
- Zweiter Prüfer (Unteragent, 09:3x): 7 Befunde – 1 (SP3 rot: Uhr genau +6 h statt +6 h + Runde) behoben durch alte Uhr-Semantik; 2/3 (Gegenproben in `k3-spielstand-mutationen.cjs`/`k3-basis-mutationen.cjs` trafen die alte Stelle bzw. toten Code) auf die neue Stelle `W.springe(…)` gesetzt; 4 (Grenze umgehbar: `jeMin` beim Minutenwechsel geleert → 200 + 200) behoben, Zählung bleibt eine Spielwoche, neue Teilprüfung in ZS3; 5 (ZS6 ohne Aussage) vermerkt; 6 (ZS3 maß an `seit` des Kerns) behoben – Minute aus dem übergebenen `t`; 7 (nur 2 von 6 Sprungstellen) – Umfang Ü2a/Ü2b hier und im Kopf der Prüfung festgehalten.
- Im normalen Spiel ändert sich nur: Lieferungs-Ereignisse tragen `t` = Anfang ihrer Minute, gelten also ab dort (bis zu 1 s früher). Nutzer von `seit`/`aktiv`/`nahe` für diese Arten: keine (zweiter Prüfer, grep).
- Erste Gegenproben-Ideen: (a) `springe` ohne System-Aufruf → ZS1 rot; (b) Grenze wieder je Uhrminute → ZS2/ZS3 rot; (c) Schlafen setzt die Uhr direkt → ZS5 rot.

## Quellen
- Überholung 10.12. Punkt 2 (`/mnt/project-files/2-stand-und-berichte/the-block-ueberholung-1012.md`, Stand 10.12.) – „Das Fundament bekommt eine Regel ‚Zeitsprung von … bis …‘. Jeder Kern rechnet den Sprung einmal zusammengefasst, statt jede Minute nachzuspielen, und ohne Ereignisflut.“
- `mechaniken-plan.md` Zeile Ü2 (Stand 10.12.) – Prüfregel „8 h Schlaf ohne Ereignisflut, … keins geht verloren; Zustände nach dem Sprung gleich wie beim Minutenweg (Toleranz im Bauzettel)“.
- `entscheidungen.md` 10.12., 03:25 – Reihenfolge Ü1–Ü3.
- `verbindungen.md` Abschnitt 2 (Stand 13.11.) über `fundament.js`-Kopf – fester Takt, feste Reihenfolge, Ereignisse wirken erst in der nächsten Runde.
- `lehren-m.md` LM42 (09.12.) – Flut nach Sprüngen; hier korrigiert: Quelle ist `wirtschaft.js`.
- Quellen-Check für das neue System „zeitsprung“: beim Anlegen noch nie abgeglichen – nicht umgangen.

## Annahmen (vor dem Bau an den Daten geprüft)
- „Die Flut kommt aus lieferwagen.js“ (LM42) – **falsch**: `grep melde src/k3/lieferwagen.js` leer; `wirtschaft.js` Z. 174/182 melden; gemessen mit Tagessprüngen (Zähler `lieferung_bestellt`/`lieferung_da`).
- „8 h Schlaf flutet“ – in den ersten Tagen **nein** (1 Ereignis); erst ab Spieltag 6 (Lager unter Meldebestand). Prüfung mit 10 Tagen Vorlauf.
- „Minutenweg und Sprung sind ohne andere Kerne gleich“ – nur bis auf Käufe anderer Kerne: 1 von 476 Läden über der Toleranz (gemessen). Toleranz begründet oben; ZS6 bleibt rot, bis der Sprung diese Käufe zusammengefasst rechnet oder die Toleranz mit Okay geändert wird.
- „Die Prüfung belauscht nur, ändert nichts“ – `belausche` hüllt `melde` der Welt, ruft den Kern unverändert; Hörer zählt nur.

## Ü2b1 (Lauf M 10.12., 10:42–11:2x, Auftrag 2026-12-10-1042-ue2b)
**Gebaut (entschieden nach Vorschlag, kippbar – W-Ü2b-1…3):**
- `fundament.js`: `springe(sekunden, dann, o)` – `dann(welt)` läuft bei Uhr = bis nach den `springe` der Systeme und vor dem Schritt (dort erledigt die Sprungstelle, was sie vorher nach dem Uhr-Setzen tat); `o.schritt === false` lässt den Schritt weg.
- `wirtschaft.js` `springe(von, bis)`: setzt die Startminute, wenn noch nie gerechnet (Befund Ü2a: ein Sprung als allererster Schritt übersprang die ganze Zeit – gemessen: 1 statt 121 Minuten gerechnet).
- `bauen.js` Arbeit (+2 h) über `springe`, Stufe fertig im `dann` (wie vorher vor dem Schritt).
- `taxi.js` und `mitfahren.js` `vorspulen` über `springe(…, dann, { schritt: false })`: Ankunft, Ausstieg, Bezahlen im `dann`; kein Schritt in der Handlung (wie vorher – `k3-taxi.cjs` T6 „Verkehr geräumt“ und `k3-mitfahren.cjs` M6 „Uhr genau“ verlangen das; mit Schritt wurden beide rot, gemessen).
**Nicht in Ü2b1 (Umfang enger gefasst, zweiter Prüfer Befund 1):** Krankenhaus springt im Spiel nicht selbst (nur `leben.js` `probelauf` und Knöpfe der Probe `leben_probe.js`); eine Uhr-Taste gibt es nicht (Z = auf die Uhr sehen); `licht_schicht.js` Z. 117 (Sprungpunkte „Test: Licht …“) und die rund 20 Vorspul-Knöpfe der Proben (`ausbau_a_probe.js`, `polizei2_probe.js`, `betriebe_probe.js`, `npc2_probe.js`, `wirtschaft_probe.js`, `rennen_probe.js`) setzen die Uhr weiter direkt – Entwickler-Knöpfe, die Wirtschaft rechnet dort im nächsten Schritt Minute für Minute nach (Ü2a-Meldezeit gilt). **Ü2c** (offen): diese Knöpfe auf `springe`, und die übrigen Eigenwege (`leben`, `growhaus`, `arbeit`, `kleinkram`) je Kern prüfen.
**Prüfung zuerst:** `test/k3-zeitsprung-b.cjs` ZB0–ZB5. Ausgangswert **0 von 6** (`art/karte3/ue2/zeitsprung-b-ausgangswert.txt`); jetzt **6 von 6** (`zeitsprung-b-lauf.txt`). Nach dem zweiten Prüfer geschärft: ZB0 Fehlerwege (Ausnahme im System bzw. in `dann`), ZB1 Stufe fertig vor dem Schritt und Rückgabe, ZB2–ZB4 Ankunft schon bei Rückkehr von `springe` und Rückgabe `t` = Ziel, ZB5 Zahl und erste der gerechneten Minuten. Gegenproben **9 von 9 rot** (`zeitsprung-b-gegenprobe-*.txt`: alte fundament/wirtschaft/bauen/taxi/mitfahren, Ankunft nach dem Sprung bei taxi/bauen/mitfahren, Fundament immer mit Schritt).
**Alte Tests:** `k3-zeitsprung.cjs` 6/6, `k3-bauen.cjs` 11/11, `k3-taxi.cjs` 8/10 und `k3-mitfahren.cjs` 9/10 – **genau wie auf dem Stand vor Ü2b** (Basislauf im Arbeitsbaum HEAD: T2 „Platz B5645 nicht der nächste“ und T10/M10 „unberührt“ schon rot). Gegenproben auf die neuen Stellen gesetzt (LM60): `k3-mitfahren-mutationen.cjs` „M6 Uhr nicht gestellt“, `k3-taxi-mutationen.cjs` „T6 Verkehr nicht geräumt“.
**Zweiter Prüfer (Unteragent, 10:4x–10:5x):** 7 Befunde – 1 Umfang (Bauzettel enger gefasst, s. o.), 2–5 Prüfung geschärft, 6 (wirft ein System-`springe` bei Taxi/Bus, bleibt die Fahrt ohne Wagen offen – heute wirft keins; vermerkt), 7 (`mitfahren`: Uhr = von + (tz − von) statt genau tz, Gleitkomma; M6 grün; vermerkt).
