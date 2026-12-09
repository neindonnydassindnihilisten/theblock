# Abendfassung 09.12.2026 (Lauf M, Auftrag 2026-12-09-1718-abend)

Abgelegt im Projektordner als `0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html` und `0-spielversionen/NEU_2026-12-09_zum-testen.md` (Kopie unten). Bau: `LICHT=1 MH_M=1 MH_H=1` + Befehl aus kurzstand-m.md, ohne `MH_H2`; Ladetest `art/karte3/abend-0912-ladetest.txt` (LADETEST: ok, 25 Stellen). Die vorige AKTUELL-Datei (Licht, 6ee2d917f711) heißt jetzt `2026-12-09-1552_hauptspiel-raster-stadt-licht.html`.

Änderung im Bau (welt3.py, Block MH-M Abend): die Sprungpunkte „Test: Spiel – …“ der Spielfassung vom 03.12. stehen in der Gruppe „Spielfassung (03.12.)“ statt in „Neu zum Testen“ (Punkt 10: nur die neuen von heute; W-Abend-1).

---

# Neu zum Testen – Abendfassung 09.12.2026

**Datei:** `0-spielversionen/AKTUELL_2026-12-09_hauptspiel-raster-stadt.html` (Abendfassung 09.12., gebaut 17:2x vom Lauf M; sha1 `09295aec8c58`, 42 MB; Ladetest grün an allen 25 Stellen, Bild von jeder Stelle geprüft).
**Drin:** alles, was heute in den Strängen M und H fertig und geprüft wurde, dazu das **Licht** (erstmals zusammen mit U3c Fortschritt).
**Bewusst draußen (halbfertig, per Schalter aus):** H2a Ladenräume (Lauf H arbeitet daran), K1a Kesselhaus als Basis (nur der Kern, ohne Welt – K1b folgt), M0 Prüfstand (nur Prüfwerkzeug, nichts zu sehen).

**So testest du:** Datei im Browser öffnen → Hauptmenü → Spiel starten → Taste **H** (Entwickler-Menü) → Gruppe **„Neu zum Testen“** ganz oben (25 Stellen, nur von heute). Die alten Stellen der Spielfassung vom 03.12. stehen jetzt in der eigenen Gruppe „Spielfassung (03.12.)“. Jeder Sprungpunkt hat seinen Zettel (was soll, was fehlt). Läuft es am Mac zäh: `?licht=1` (ohne Schatten) oder `?licht=0` (ohne Licht) an die Adresse hängen und Bescheid geben.

Alle Texte, Namen und das Aussehen der Menüs sind **Platzhalter** (`[…]`) – Design, Sprüche, Namen fragt der Lauf nur, er legt sie nie fest.

---

## 1. Licht (eigener Auftrag 09.12., 13:43; Okay 13:58 „Okay, Schatten als Schraffur“)
**Was:** Sonne mit Tageslauf, Schatten als Graphit-Schraffur, grauer Morgenhimmel, dunkle Nacht mit 2 317 Laternen, leuchtende Fenster, Schaufenster bis 22 Uhr, Kiosk/Tankstelle/Spielhalle die ganze Nacht, Scheinwerfer.
**Sprungpunkte:** „Test: Licht – Morgenhimmel“ (6 Uhr), „… Schatten am Vormittag“ (9 Uhr), „… Fenster am Abend“ (21 Uhr), „… Laternen bei Nacht“ (23 Uhr), „… Kiosk in der Nacht“ (2 Uhr) – jeder Sprung stellt die Uhr.
**Tun:** mit Z die Uhr weiterdrehen, Sicht 1 (von oben) für die Schatten.
**Achten auf:** Stimmung, zu hell/zu dunkel, Flackern, ob es flüssig läuft.
**Fehlt:** Laternen sind graue Masten; Licht fällt auch durch Wände in Höfe; Autos und Leute ohne Schatten; Innenräume ohne Licht.

## 2. Auto-Bild der fahrbaren Wagen (Strang H, F1; dein Fehler 09.12., 01:18, Okay 01:19)
**Sprungpunkt:** „Test: Auto-Bild – einsteigen“. **Tun:** F einsteigen, fahren, bremsen, einen Wagen aus dem Verkehr klauen. **Achten auf:** der Wagen bleibt gezeichnet und neigt sich mit. **Fehlt:** Laster und Zweiräder bleiben Kästen; in der Ego-Sicht wird der eigene Wagen nicht gezeichnet.

## 3. Kampf-Prototyp (Strang H, P; Wunsch 09.12., 01:00)
**Sprungpunkt:** „Test: Kampf“ – Hof mit Schläger, Blocker und Schütze. **Tun:** Maus links Schlag (halten = schwer), Maus rechts kurz vor dem Treffer = Konter, Leertaste ausweichen, E greifen/werfen, R Pistole (rechts zielen), Q Deckung, 0 Runde neu. **Achten auf:** kommt der Schlag sofort, fühlt sich der Treffer an, sind Konter und Ausweichen fair. **Fehlt:** Figuren sind Papierpuppen aus Strichen; keine gezeichneten Phasen, kein Ragdoll, keine Wurfwaffen.

## 4. Aktionsschicht – Taste E und Menü L (Strang M, M1; Plan M1 „Aktionsschicht aus dem Gamedesign“, Taste E bestätigt 09.12., 09:41)
**Sprungpunkte:** „Test: Aktion – Kiosk / Geldautomat / Telefonzelle / Bushalt / Waffenhändler / Imbiss“. **Tun:** unten in der Mitte steht „[E] …“; E führt die einzige Handlung aus, sonst öffnet E (wie L) das Menü. **Achten auf:** passt das Angebot zum Ort, nennt eine Absage den Grund. **Fehlt:** Texte Platzhalter; „Auto klauen“ wird überall angeboten.

## 5. Hauptmenü, Pause, Speichern als Seite (Strang M, U1; Wunsch 09.12., 00:19, Entscheidung 00:36)
**Sprungpunkte:** „Test: Menü – Pause und Einstellungen“, „Test: Menü – Speichern als Seite“. **Tun:** Esc = Pause; Einstellungen (Auflösung 100/75/50 %, Lautstärke, Startsicht, Tasten umbelegen); in der gekauften Wohnung speichern, Seite laden. **Achten auf:** bleiben die Einstellungen nach dem Neuladen, stimmt die geladene Seite. **Fehlt:** Aussehen nur Papier, keine Bilder; Speichern nur in der eigenen Wohnung (Kesselhaus kommt mit K1b).

## 6. Betragsmenü (Strang M, U1b; Wunsch 09.12., 09:41 „simples Menü zum anpassen“)
**Sprungpunkt:** „Test: Aktion – Betrag am Geldautomaten“. **Tun:** L → „Geld abheben – Betrag wählen …“: W/S ± 10 DM, A/D ± 100 DM, Q höchstens, Enter. **Achten auf:** Grenzen und Gründe der Absage. **Fehlt:** keine Eingabe per Zifferntasten; Waschen und Bestechen mit festen Beträgen.

## 7. Häuser begehbar und Fenster offen (Strang H, H1c und H1b)
**Sprungpunkte:** „Test: Haus begehbar“, „Test: Fenster offen“. **Tun:** mit W durch die Haustür, Treppe hinauf, ans Fenster. **Achten auf:** durch jede Tür, an jeder Wand halten, nirgends durchfallen; passt der gezeichnete Rahmen ums Fensterloch. **Fehlt:** Grauraum ohne Möbel und Bilder; von oben deckt das Dach zu; Ladenräume (H2a) noch nicht drin.

## 8. Anzeige und Meldungen (Strang M, U2; Entscheidungen 25.11. und 09.12., 00:35)
**Sprungpunkte:** „Test: Anzeige – Geld, Uhr und Portemonnaie“, „Test: Anzeige – Waffe und Fahndung“. **Tun:** etwas kaufen (Geld blendet 4 s ein), I = Portemonnaie, Z (deutsche Tastatur Y) = Blick aufs Handgelenk; Waffe in die Hand. **Achten auf:** keine Daueranzeige, Lampen der Fahndung erst ab Stufe 1. **Fehlt:** Handgelenk und Börse aus CSS, die Figur hebt den Arm nicht.

## 9. Stadtplan und Minikarte (Strang M, U3a; Entscheidungen 09.12., 00:36/00:37)
**Sprungpunkt:** „Test: Karte – Stadtplan und Ping“. **Tun:** M öffnet den Stadtplan, Zeiger auf ein Schild, Filter je Gruppe, Rechtsklick = Ping (60 s). **Achten auf:** wirkt die Grundansicht zu voll (alle 357 Straßennamen). **Fehlt:** Schilder nicht gezeichnet.

## 10. Dinge frei von Türen (Strang H, H1d; deine Meldung 09.12., 13:39)
**Sprungpunkt:** „Test: Dinge an der Tür“. **Achten auf:** steht irgendwo noch eine Tonne, ein Container oder ein Automat im Eingang oder schräg zur Wand. **Fehlt:** die Dinge sind noch einfarbige Kästen und schweben rund 0,45 m (Darstellung gehört zu Strang M, Reserve).

## 11. Beutel und Telefon (Strang M, U3b; erfahrungen.md 15, kein Handy – Entscheidung 09.12., 00:35)
**Sprungpunkte:** „Test: Beutel – Waffen und Ausrüstung“, „Test: Telefon – klingelnde Zelle“. **Tun:** Tab öffnet den Beutel, Waffe anklicken; an der klingelnden Zelle E abnehmen, annehmen, Auftrag fahren. **Achten auf:** geht der Klick auf die Waffe in Sicht 1 mit gefangener Maus (hier ohne Grafikkarte nicht messbar). **Fehlt:** Aussehen Platzhalter; Ablegen nur am Versteck.

## 12. Fortschritt im Pausenmenü (Strang M, U3c; Gegencheck 09.12.)
**Sprungpunkt:** „Test: Fortschritt – Seite im Pausenmenü“. **Tun:** ein paar Schüsse, ein Auto klauen, Esc → Fortschritt; speichern, laden, nochmal ansehen. **Achten auf:** zählen die Taten über Speichern und Laden weiter. **Fehlt:** keine Erfolge oder Prozentzahl (Design-Frage).

---

## Fragen an dich (gesammelt aus den Kurzständen)
Die offenen Design-Fragen je Paket stehen in `docs/plan/kurzstand-m.md` und `kurzstand-h.md`, Abschnitt „Fragen an den Projektinhaber“ (z. B. Anfang im Kesselhaus mit 0 DM, Beutel auf Tab, Nebenstraßen erst beim Hineinzoomen, Bilder per fal für Uhr/Börse/Schilder).
