# Neu zum Testen – Testfassung 10.12.2026 (Mittag; Kopie der Anleitung im Projektordner)

**Datei:** `0-spielversionen/AKTUELL_2026-12-10-1200_testfassung.html` (gebaut 10:2x vom Lauf M; sha1 `ed8f3ce51da4`, 42 MB; Bau `LICHT=1 MH_M=1 MH_H=1 MH_H2=1 MH_HS=1` + übliche Schalter, Zweig `claude/project-thread-u7fbq2` Stand `010c252`).
**Ladetest:** grün (`karte3-lade.cjs`, alle Sprungpunkte von „Neu zum Testen“ geladen, Bilder geprüft).
**Welttest der Schleife:** `test/k3-spielrunde-welt.cjs` **ALLES GRÜN** auf genau dieser Datei: Schuss trifft (Leben 100 → 75), Fahndung Stufe 2 über Zeugen, Streife ≤ 60 m nach 80 s, Zugriff nach 84 s, abgeschüttelt nach 168 s; Sperren (Menü, Beutel, Stadtplan, drinnen, im Auto) halten.

**Drin:** alles, was in beiden Strängen fertig und geprüft ist: Spielrunde (Waffe – Leute – Polizei), verschiedene Leute und Polizei zu Fuß (N1), kein Spiegeln (N2), Aktionsmenü nur mit Machbarem (M1b), Kesselhaus, Growhaus, Bauen, Läden begehbar und kaufen (H2), Licht, **neu seit heute früh:** ein Speicherweg für alles (Ü1, Ü1b) und Schlafen/Speichern mit sauberem Zeitsprung (Ü2a).
**Bewusst draußen (halbfertig, Schalter aus):** Fassadensystem HF1 (Strang H, nur Probe, braucht dein Okay), Ü2b (Taxi, Mitfahren u. a. über den Zeitsprung).

**So öffnest du:** Datei im Browser → Hauptmenü → Spiel starten → **U** (Entwickler-Menü) → Gruppe **„Neu zum Testen“** ganz oben. Läuft es am Mac zäh: `?licht=1` (ohne Schatten) oder `?licht=0` an die Adresse hängen.

Alle Texte, Namen und Menüs sind **Platzhalter** (`[…]`).

---

## 1. So probierst du die Schleife (Waffe – Leute – Polizei)
**Sprungpunkt:** „Test: Spielrunde – Waffe, Leute, Polizei“ (Markt).
**Tun:**
1. **U** → „Entwickler: Pistole in die Hand“ (oder „alle Schusswaffen …“).
2. Schulter-Sicht: der erste Klick fängt die Maus (Esc gibt sie frei). **Maus links** auf einen Läufer = Schuss (gehalten im Takt), **R** = nachladen. Ohne Schusswaffe (Menü L → „Waffe weg (Faust)“) ist Maus links ein Faustschlag.
3. Die Leute fliehen oder gaffen; wer es sah, geht zur Telefonzelle und meldet; wo Leute sind, ruft nach rund 50 s ein Anwohner an. Dann steigt die Fahndung (oben rechts).
4. Die Streife kommt (rund 1–2 min, grüner Wagen mit weißem Dach), zwei Beamte steigen aus und greifen zu; ab Stufe 2 schießt sie.
5. **Abschütteln:** weg und außer Sicht – zu Fuß oder mit **F** in einen Wagen (klauen), Kleidung wechseln; nach einer Weile ohne Sichtung endet die Fahndung.
**Achten auf:** macht es Spaß, kommt die Polizei zu spät/zu früh, ist Abschütteln zu leicht/zu schwer, fühlt sich der Schuss an.
**Bekannt, fehlt noch:** **auf Polizisten schießen oder sie schlagen geht noch nicht** (Beamte zu Fuß sind nur Figuren, kein Ziel – nächstes Paket Strang H); Getroffene liegen ohne eigenes Bild; kein Waffenrad; Fahndung nur über Zeugen und Anwohner (Entscheidung 11.11.).
**Waffe im Laden:** „Test: Aktion – Waffenhändler“ (L → kaufen; Geld über „Test: Aktion – Geldautomat“, dort zwei Schritte zum Automaten gehen).

## 2. Verschiedene Leute, Polizei zu Fuß, kein Spiegeln (Strang M, N1/N2; dein Auftrag 10.12., 03:33)
**Sprungpunkt:** „Test: Leute – verschieden, Polizei zu Fuß“. **Tun:** umsehen, springen und rennen, in die Ich-Sicht schalten (V). **Achten auf:** sehen die Leute verschieden aus, macht keiner mehr deinen Sprung mit, sind sie in der Ich-Sicht zu sehen. **Fehlt:** Köpfe und Kleidung sind Farbflächen (gezeichnete Bilder nur nach deinem Okay).

## 3. Speichern und Laden für alles (Strang M, Ü1 + Ü1b, neu seit 07:00; Ü2a Zeitsprung)
**Was:** Ein Speicherweg: Leben und Sattsein, Kesselhaus, Growhaus, Bauen, Fortschritt, Waffen und Munition, **eigene Autos** (stehen nach dem Laden, wo du sie abgestellt hast, mit Schaden, Tuning, Farbe) und **Inventar** (Getragenes, Beute, Tasche, Ablagen). Schlafen und Speichern stellen die Uhr jetzt über eine Regel vor – die Stadt rechnet die Zeit nach, ohne Meldungen zu verlieren.
**Sprungpunkte:** „Test: Kesselhaus – Bett (Schlafen, Speichern)“, „Test: Menü – Speichern als Seite“. **Tun:** Waffe kaufen, Auto klauen und abstellen, etwas einstecken, speichern, Seite neu laden, Esc → Laden. **Achten auf:** ist nach dem Laden alles wieder da (Geld, Waffe, Munition, Auto am Platz, Tasche)? **Fehlt:** Die Waffe in der Hand wird nicht gespeichert (Start mit Faust); Taxi, Mitfahren, Krankenhaus springen die Zeit noch auf dem alten Weg (Ü2b).
**Frage an dich:** Sollen eigene Wagen nach dem Laden dort stehen, wo du sie abgestellt hast (gebaut), oder alle beim Händler/in einer Garage am Kesselhaus?

## 4. Was schon vorher drin war (zum Mitspielen)
- Aktionsmenü **E/L** nur mit Machbarem: „Test: Aktion – nur Machbares“ (Kiosk) und „Test: Aktion – Kiosk / Geldautomat / Telefonzelle / Bushalt / Waffenhändler / Imbiss“.
- Läden begehbar und kaufen (H2): „Test: Laden begehbar“, „Test: Laden kaufen“, „Test: Kneipe innen“.
- Kesselhaus als Basis: „Test: Kesselhaus – Neues Spiel (Anfang)“, „– Kleiderschrank“, „– Lager (Waffe und Ware)“.
- Growhaus: „Test: Growhaus – Säen und gießen“, „– Ernte, Schoki und Musik“, „– Einkauf im Baumarkt“.
- Bauen: „Test: Bauen – Bauplatz (anfangen und arbeiten)“, „– Baustoff im Baumarkt“, „– Amt (Brief und Schmieren)“.
- Fahren: „Test: Auto-Bild – einsteigen“, „Test: Fahren – Ich-Sicht (ein Lenkrad)“.
- Kampf-Hof: „Test: Kampf“ (Schläger, Blocker, Schütze).
- Anzeige, Beutel (Tab), Stadtplan, Telefon, Fortschritt, Licht: je „Test: Anzeige – …“, „Test: Beutel – …“, „Test: Karte – …“, „Test: Telefon – …“, „Test: Fortschritt – …“, „Test: Licht – …“.

## Bekannt (nicht behoben, braucht dein Okay)
- Sprungpunkte „Test: Aktion – Geldautomat“ und „– Betrag am Geldautomaten“ liegen 4,9 m neben dem Automaten (Reichweite 3 m) – zwei Schritte hingehen. Vorschlag: Sprungpunkt auf den Automaten setzen. Okay?
- Meldung nach E verschwindet nach einer halben Sekunde, solange E gehalten wird (Ursache noch nicht gefunden).

## Was am meisten stört?
Nach 10–15 Minuten spielen: schreib, **was am meisten stört** – das ist die Liste für morgen und geht allen Paketen vor (Regel 10d).
