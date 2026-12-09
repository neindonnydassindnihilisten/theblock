# Bauzettel U1 – Hauptmenü und Pause (Strang M, 09.12.2026)

Auftrag 2026-12-09-0818-u1 (Okay „Ja, beide Stränge, 3 Tage“, 09.12., 00:00; Bezug 2026-12-09-0000-straenge). Plan: `mechaniken-plan.md` Abschnitt 4, Paket **U** („Ganz wichtig: UI und ein Hauptmenü“, 09.12., 00:19), geteilt in U1 (dieser Zettel), U2 HUD und Meldungen, U3 Karte, Telefon, Inventar, Statistik. Alle Regeln: **entschieden nach Vorschlag, 09.–12.12., kippbar** (`wahlen-m.md`, W-U1-…).

## 1. Was
1. **Kern `src/k3/menue.js`** (`K3.Menue3`, Hülle wie `fundament.js`, Node und Browser, ohne Seite, ohne Zufall – Regel 1 aus `mehrspieler.md`: Simulation und Darstellung getrennt):
   - **Zustand der Menüs** als Automat: `haupt` (Hauptmenü), `spiel`, `pause`, `einst` (Einstellungen mit Reitern Grafik, Ton, Tasten, Sicht), `laden` (Seitenbuch), `frage` (Rückfrage „ungespeicherter Fortschritt geht verloren“), `beendet`. `eintraege()` liefert je Zustand die Einträge mit `an`/`grund`; `waehle(id)` gibt einen **Befehl** zurück (`start`, `weiter`, `speichern`, `laden`, `neu_laden`, `beenden` …), den die Schicht ausführt; `zurueck()` (Esc).
   - **Einstellungen** als JSON mit Vorgaben, Prüfung (`gueltig`), Stufen: Auflösung 100/75/50 %, Lautstärke 0–100 % in 10er-Schritten und stumm, Startsicht (von oben, Schulter, Brust), Tastenbelegung.
   - **Tastenbelegung:** Grundbelegung des Spiels (Code → Bedeutung); `belege(orig, neu)` mit Tausch bei Doppelbelegung, gesperrte Tasten (Esc, Ziffern 1–4 = Sicht und Gänge); `uebersetze(code)` → Code der Grundbelegung oder `null` (Taste frei geworden).
   - **Seitenbuch** der Spielstände („Speichern als abgerissene Seite, Reste aller Speicherungen bleiben am Rand“, Entscheidung 09.12., 00:36): jede Speicherung wird eine neue Seite (Nummer, echte Zeit, Spielzeit, Ort, Bargeld, Ruf, Wohnung, Entwickler ja/nein); alle älteren bleiben als Rest; nur die jüngsten `voll_max` = 4 tragen den ganzen Spielstand (ein Stand ≈ 0,58 MB, Speicher des Browsers ≈ 5 MB; W-U1-4).
2. **Schicht `tools/karte3/menue_schicht.js`** in der Hauptfassung (MH_M=1, SPIEL=1), dazu ein früher Teil `tools/karte3/menue_frueh.js` (vor allen anderen Skripten: Tastenwächter, Ton-Regler):
   - Die Seite **startet im Hauptmenü**, die Welt ist gebaut und gezeichnet, aber angehalten (Haken `window.__pause` im Spielschritt des Motors, eingesetzt beim Bau, `welt_motor.html` bleibt unverändert).
   - **Pause** mit Esc oder P (nur wenn kein anderes Fenster offen ist – Menü L, Karte, Entwickler-Fenster schließen sich zuerst mit Esc, wie bisher). Welt steht, Ton steht (`AudioContext.suspend`), gedrückte Tasten werden beim Weiterspielen gelöst.
   - **Speichern** im Pausenmenü über `spielstand.js` (`Sp.kann()`/`Sp.speichere()`): Regeln von A11 bleiben (nur an oder in der eigenen Wohnung, ohne Fahndung, nichts läuft); geht es nicht, steht der Grund grau daneben. Jede erfolgreiche Speicherung – auch die Handlung „Speichern“ der Aktionsschicht und der Knopf der Probe A11 – wird eine Seite (Hülle um `Sp.speichere`). Danach erscheint das Seitenbuch kurz als **abgerissene Seite** mit den Resten am Rand.
   - **Laden** (Hauptmenü und Pause): steht die Welt noch auf Runde 0 (Hauptmenü nach dem Start), lädt `Sp.lade(stand)` direkt; sonst lädt die Seite neu (`#menue-laden=<nr>`) und lädt vor dem ersten Schritt.
   - **Neues Spiel:** in der frischen Welt sofort; sonst Rückfrage und Neuladen der Seite (`#menue-neu`).
   - **Weiterspielen:** jüngste volle Seite laden (grau, wenn keine da ist).
   - **Einstellungen** wirken sofort und bleiben (Speicher des Browsers): Auflösung (Haken am Zeichenpuffer), Lautstärke (eigener Regler vor dem Ausgang jedes `AudioContext`), Startsicht (`__sicht` des Motors bei Spielbeginn), Tasten (Umleitung im Tastenwächter).
   - **Beenden:** Welt steht, Blatt „[Beendet – Fenster schließen]“ (Platzhalter), Rückweg ins Hauptmenü.
   - Aussehen: Papier (creme), Buntstift-Schrift wie die Spiel-UI vom 03.12. (`spiel_ui.js`, „Buntstift wie die Welt“); abgerissene Kante als gezackter Rand (CSS), Reste als schmale Streifen am rechten Rand. **Keine Bilder** in U1 (fal-Zahl U1: 0 von 5).
3. **Sprungpunkte** in „Neu zum Testen“: „Test: Menü – Pause und Einstellungen“ (Start), „Test: Menü – Speichern als Seite“ (vor der Wohnung von A11, mit Hinweis: Wohnung erst kaufen).

## 2. Was nicht
Kein HUD, keine Karte, kein Telefon, kein Inventar, keine Statistikseite (U2/U3). Keine neuen Speicher-Regeln (Speichern überall wäre eine Design-Änderung → Frage). Keine Kern-, Karten-, Motor- oder `fahren.js`-Änderung; spiel.js unberührt. Keine Namen, Sprüche: Titel „THE BLOCK“ ist der Projektname, Untertitel `[Untertitel]`, Text bei „Beenden“ als Platzhalter (`namen-stellen.json`). Keine Bilder. Mehrspieler-Pause (die Welt läuft weiter) nur als Einstellung `pause_haelt_welt` vorbereitet (Regel 7).

## 3. Verbindungsplan
| Womit verbunden | Wie | Was nie passieren darf | Wie gemessen |
|---|---|---|---|
| Motor (Spielschritt) | Haken `if(!window.__pause)schritt(dt)` beim Bau | Welt läuft in Menü/Pause weiter (Uhr, Runde, Figur) oder bleibt nach „Weiter“ stehen | MW2, MW3 (Uhr und Runde vor/nach 3 s Menü gleich; nach Weiter steigt die Uhr) |
| Spielstand (`spielstand.js`, Teil `__ausbauA` a11) | `Sp.kann`, `Sp.speichere`, `Sp.lade` | Speichern trotz Verbot; Seite ohne Stand; Laden in eine laufende Welt; Seite einer anderen Stadt | MN4–MN6 (Node), MW5 (Seite) |
| Speicher des Browsers | Schlüssel `theblock-menue-einst`, `theblock-menue-seiten` | Probe-A11-Schlüssel überschrieben; Speicher voll ⇒ Absturz | MN5 (Grenze), MW5 |
| Tasten der anderen Schichten (Menü L, Karte, Entwickler, Aktion E, Kampfprobe) | Tastenwächter zuerst (Erfassung), nur wenn das Menü offen ist oder eine Taste umbelegt ist | L/E/M öffnen etwas unter dem Menü; Esc schließt Menü L und öffnet zugleich die Pause | MW4 |
| Ton (`cockpit.js` CKT, Kampfprobe) | Regler zwischen Klangquelle und Ausgang (Hülle um `AudioNode.connect`) | Ton läuft in der Pause; Lautstärke wirkt nicht | MW6 (Verstärkung am Regler) |
| Zeichenpuffer | Faktor `window.__aufl` beim Bau | falsche Größe | MW6 (Breite des Puffers) |

## 4. Prüfung zuerst
- **Node `test/k3-menue.cjs`** (Ausgangswert ohne Kern: `art/karte3/menue-ausgangswert.txt`):
  - MN1 Hauptmenü hat genau Neues Spiel, Weiterspielen, Laden, Einstellungen, Beenden; Weiterspielen/Laden grau ohne Seite, mit Seite an.
  - MN2 Pause: Weiterspielen, Speichern, Laden, Einstellungen, Hauptmenü, Beenden; Speichern grau mit dem Grund aus `kann_speichern`; Esc in der Pause = weiter; Esc in Unterseiten = eine Stufe zurück; Hauptmenü und Neues Spiel aus laufender Welt nur über Rückfrage.
  - MN3 Befehle: jeder Eintrag gibt genau seinen Befehl; „Laden“ einer Seite ⇒ `laden` (frische Welt) bzw. `neu_laden` (laufende Welt); grauer Eintrag ⇒ kein Befehl.
  - MN4 Einstellungen: Vorgaben gültig; jede Stufe einstellbar, ungültige Werte abgelehnt (Ablehnung ändert nichts); JSON hin und zurück gleich; kaputte gespeicherte Einstellungen ⇒ Vorgaben.
  - MN5 Seitenbuch: jede Speicherung eine Seite mit fortlaufender Nummer; alle Reste bleiben; nur die jüngsten 4 voll; jüngste volle Seite = Weiterspielen; Stand aus der Seite in eine frische Welt gleicher Saat geladen ⇒ `Sp.lies()` gleich (echte Welt aus D der Hauptfassung).
  - MN6 Tasten: Tausch bei Doppelbelegung; gesperrte Tasten abgelehnt; `uebersetze` nach Umbelegung (neue Taste → alte Bedeutung, alte Taste frei); Zurücksetzen.
  - MN7 Keine Seite, kein Zufall, keine Buchung im Kern (statisch).
- **Welttest `test/k3-menue-welt.cjs`** (Ausgangswert auf der heutigen Hauptfassung 0079360141d9: rot):
  - MW0 lädt ohne Seitenfehler, Schicht da; MW1 Start im Hauptmenü (sichtbar, Welt Runde 0 bleibt 0 über 3 s); MW2 Neues Spiel ⇒ Menü weg, Uhr läuft; MW3 Esc ⇒ Pause, Uhr und Figur stehen, Weiter ⇒ läuft; MW4 L/E/M bei offenem Menü öffnen nichts, Esc bei offenem Menü L schließt nur Menü L; MW5 Speichern (Entwickler-Wohnung über die Kerne gekauft) ⇒ Seite im Seitenbuch, abgerissene Seite sichtbar; Neuladen mit `#menue-laden=<nr>` ⇒ Stand geladen (Ort, Geld, Wohnung); MW6 Einstellungen wirken: Auflösung 50 % ⇒ Puffer halb so breit; Lautstärke ⇒ Regler; Umbelegung W→I ⇒ I bewegt die Figur, W nicht; Startsicht.
  - Bildprüfung (F83): Hauptmenü und Pause als Prüfbild; Menü-Fläche nimmt sichtbaren Raum ein (Größe im Fenster).
- **Gegenproben** über `?menueGegenprobe=<art>`: `pause` (Haken aus → MW3), `start` (kein Hauptmenü → MW1), `tasten` (Wächter aus → MW4), `seite` (Seite nicht gespeichert → MW5), `aufl` (Auflösung wirkt nicht → MW6); im Node-Test verfälschte Kerne (`test/k3-menue-mutationen.cjs`).

## 5. Woran fertig
Node-Test und Welttest grün, Gegenproben rot wie erwartet, Hauptfassung neu gebaut (MH_M=1), Ladetest grün, zweiter Prüfer, Befunde behoben.

## Quellen
- `docs/plan/mechaniken-plan.md` (Stand 09.12.2026, 00:5x; Abschnitt 4 Paket U, 4a, 4b, 5): „Hauptmenü (Neues Spiel, Weiterspielen, Laden, Einstellungen, Beenden), Pause mit Einstellungen (Grafik, Ton, Tasten, Sicht)“; „Speichern als **abgerissene Seite** mit Resten aller Speicherungen am Rand (09.12.)“; „ersetzt das Entwickler-Fenster als Bedienung (das bleibt auf U für Tests)“.
- `docs/plan/geplant-nicht-im-plan.md` (Stand 09.12.2026; Abschnitte 7, 9, 10): „09.12. 00:36 Speichern: abgerissene Seite, Reste aller Speicherungen bleiben am Rand“; Statistikseite gehört zu U3.
- `docs/plan/erfahrungen.md` (Stand 13.11.2026; Abschnitt 15): „**[W]** Speichern als abgerissene Seite, am Rand bleiben die Reste aller Speicherungen stehen.“
- `docs/plan/bauzettel-spielstand-ab.md` (Stand 29.11.2026): Speichern nur an oder in der eigenen Wohnung, +6 Spielstunden, Laden nur in eine frische Welt gleicher Saat; „keine Spielstand-Liste mit mehreren Plätzen, keine Speicherseite im Bild … – Design, Frage“ → jetzt entschieden (09.12., 00:36).
- `docs/plan/mehrspieler.md` (Abschnitt 3, zehn Regeln): Regel 1 (Simulation und Darstellung trennen), 7 (wer entscheidet, ist eine Einstellung → `pause_haelt_welt`), 8 (Speichern und Übertragen sind dieselbe Sache → Seite trägt den Stand von `spielstand.js` unverändert).
- `docs/plan/strang-lauf.md` (Stand 09.12., 01:30): Punkte 3b, 7, 8.
- `docs/plan/pruefer-vorlage.md`: zweiter Prüfer, Befunde sind Fehler.
- Gelesener Quelltext: `tools/welt_motor.html` (`function lauf`, `zeichne`, Tasten, `__sicht`, `#sicht` mit 0 von oben, 1 Schulter, 2 Brust, 3 Flug), `tools/karte3/spiel.js` und `spiel_ui.js` (Tasten in der Erfassung mit `stopImmediatePropagation`), `tools/karte3/ausbau_a_probe.js` (A11: Schlüssel `theblock-probe-a-spielstand`, `#laden`), `src/k3/spielstand.js` (`kann`, `speichere`, `lade`, `_frisch` = Runde 0), `src/k3/cockpit.js` (Ton über eigenen `AudioContext`).

## Annahmen (vor dem Bau an Quelltext und Daten geprüft, 09.12., 08:3x)
1. **Ein Haken im Spielschritt hält die ganze Welt an.** `lauf(t)` ruft `schritt(dt)` genau einmal (`zuletzt=t;schritt(dt);` 1× im Motor); die Kerne der Stadt laufen über `verkehrSchritt` darin; die Proben zeichnen nur in eigenen Takten (`setInterval(zeige|zeichne…)`; Ausnahme `vorfuehrung_probe.js` `tick`, nur in der Vorführ-Probe). Geprüft im Welttest MW1/MW3 an Uhr und Runde.
2. **Die Welt steht beim Start auf Runde 0**, solange der Schritt angehalten ist – Voraussetzung für `Sp.lade` (`_frisch`). Gemessen in Node: `runde 0` nach dem Bau; Seite: MW1.
3. **Ein Spielstand ist rund 0,58 MB** (gemessen 09.12., 08:3x, Node, Welt aus D der Hauptfassung, `JSON.stringify(Sp.speichere({entwickler:true}).stand).length` = 576 853 Zeichen; Stadt-Zahlen Wirtschaft 320 KB, Geld 179 KB). Der Speicher des Browsers fasst rund 5 Mio. Zeichen je Herkunft ⇒ höchstens 4 volle Seiten (2,3 MB) neben dem Probe-Schlüssel A11; schlägt das Schreiben fehl, fällt die älteste volle Seite zu einem Rest und es wird erneut versucht.
4. **Andere Schichten fangen ihre Tasten in der Erfassung** (`addEventListener(..., true)`, `stopImmediatePropagation`) und sind vor der Menü-Schicht eingehängt ⇒ der Tastenwächter muss als erstes Skript stehen (`menue_frueh.js` direkt nach `<body>`; `<body>` 1× im Motor).
5. **Zeichenpuffer:** `Math.min(devicePixelRatio,2)` steht 2× in `zeichne` (Breite und Höhe) – der Faktor kommt an beide Stellen.
6. **Ton:** `cockpit.js` und die Kampfprobe bauen je einen eigenen `AudioContext` erst nach dem ersten Tastendruck oder Klick und verbinden auf `ctx.destination` ⇒ eine Hülle um `AudioNode.prototype.connect`, vor allen Skripten gesetzt, leitet jede Verbindung zum Ausgang über einen Regler je Kontext.
7. **Probe A11 lädt bei `#laden`** ihren eigenen Schlüssel ⇒ die Menü-Schicht nimmt `#menue-laden=` und `#menue-neu`, nie `#laden`.
