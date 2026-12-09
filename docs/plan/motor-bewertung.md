# THE BLOCK – Wie weit trägt der eigene Motor? Kampf, Schießen, Animation (09.12.2026, 01:0x)

**Anlass:** „Wie gut können wir die Mechaniken überhaupt bauen ohne eine richtige Gameengine zu haben? Wie flüssig können die Animationen sein, wie gut wird sich Schießen und Kämpfen anfühlen?“ (09.12., 00:59)

## 1. Was der Motor heute ist (nachgesehen)
- `tools/welt_motor.html`: eigener WebGL2-Motor ohne Bibliothek, rund 100 KB. Karte, Raster, Häuser, Verkehr, Leute, Fahren und 3 Sichten plus Flug.
- Figuren sind **Papierpuppen aus gezeichneten Teilen** (`puppeS`/`puppeV`, Ansicht von vorn, hinten und der Seite, wenige Gangbilder). Ein Skelett mit Gelenken und Übergängen gibt es nicht.
- Physik: nur die Fahrphysik (`fahren.js`) und einfache Kollision. Keine Starrkörper, kein Ragdoll.
- Gemessen auf dem Mac (M5, 07.12.): rund 34 Bilder/s im **verdeckten** Fenster (gedrosselt) und 0,4–0,8 ms je Bild. Es ist also viel Luft.
- Kampf als Rechnung gibt es schon (`nahkampf.js`, `schuss.js`, `wurf.js`, `kampfreaktion.js`, `leben.js`), aber noch nicht als Gefühl im Spiel.

## 2. Was ein Kampf braucht, der sich gut anfühlt, und wie es hier steht
| Teil | Was es braucht | Im eigenen Motor | Bewertung |
|---|---|---|---|
| **Treffer-Gefühl** | Hitstop (50–80 ms Stillstand), Kamera-Wackeln, Rückstoß, Aufblitzen, Ton, Einschüsse, Blut als bunte Tinte | alles selbst baubar, wenig Code | **gut machbar**. Das Gefühl ist hier Design, nicht Engine. |
| **Steuerung** | sofortige Reaktion, Puffer für Eingaben, Konter-Fenster (Sleeping Dogs) | reine Logik, liegt in den Kernen | **gut machbar** |
| **Kamera** | Schulter beim Zielen, Nachziehen, Wackeln, Zoom | Kamera ist eigener Code | **gut machbar** |
| **Zielen und Schießen** | Strahl gegen Welt, Fadenkreuz, Streuung, Rückstoß, Mündungsfeuer | Strahlen gegen Häuser und Innenräume kommen mit H5 | **gut machbar** |
| **Deckung** | an Wand oder Auto andocken, herausschauen | Logik und Kamera selbst | **machbar** |
| **Animation** | flüssige Übergänge (laufen → schlagen → getroffen → fallen), Mischen, Füße am Boden | Papierpuppe mit wenigen Bildern. Flüssig wird es erst mit eigenem **Skelett für die Puppe** (Gelenke drehen, Übergänge rechnen). Das ist rund eine Woche Lauf-Arbeit. | **die eigentliche Grenze**. Mit gezeichneten Teilen wird es eher wie Cuphead oder Paper Mario als wie GTA V. Die Bewegungen muss jemand entwerfen, fal kann keine Animation liefern. |
| **Physik** | Umfallen (Ragdoll), Kisten, Glas | fehlt. Lässt sich mit einer Physik-Bibliothek für den Browser (z. B. Rapier als WebAssembly) in die HTML-Datei holen | **machbar mit Bibliothek**, mittlerer Aufwand |
| **Werkzeuge** | Editor, Profiler, Animations-Editor | fehlen, alles über Code und Tests | **Nachteil**, macht jede Feinabstimmung langsamer |
| **Testen** | flüssig spielen | in der Cloud rund 1–2 Bilder/s. Fühlen kannst nur du am Mac. | **größter Engpass im Ablauf** |

**Kurz:** Schießen und Treffer-Gefühl können im eigenen Motor gut werden. Das Kampf-Gefühl à la Sleeping Dogs hängt vor allem an der Animation, und die muss man hier selbst bauen. Das ist machbar, aber Arbeit, und es sieht anders aus als bei einer großen Engine.

## 2b. Idee des Projektinhabers: Stop-Motion statt Skelett (09.12., 01:08)
„Animationen werden mit mehr zeichnungen bzw. mit kreativ gestalteten "stop motion" effekten gut umsetzbar glaube ich“
- **Passt zum Stil und zum Motor.** Gezeichnete Einzelbilder (Schlüsselposen) mit bewusst wenigen Phasen und harten Wechseln sind ein eigener Look (Vorbilder: Stop-Motion, Cuphead, Spider-Verse mit „auf Zweien“ animiert). Der Motor zeigt heute schon Bilder je Ansicht, er braucht nur mehr davon und eine Abspiel-Regel.
- **Was es dafür braucht:** je Handlung 3–6 Phasen (ausholen, Treffer, nachschwingen; getroffen; fallen; zielen, Schuss, Rückstoß) je Ansicht (vorn, hinten, Seite), Abspielen mit fester Bildrate (z. B. 8–12 Bilder/s) unabhängig von der Spielrate, dazu Treffer-Gefühl aus Hitstop, Wackeln und Aufblitzen. Die Steuerung bleibt sofort, nur das Bild springt.
- **Grenze:** Die Menge der Zeichnungen wächst schnell (Handlungen × Phasen × Ansichten × Figuren). Mit Teilen (Kopf, Rumpf, Arme, Beine einzeln gezeichnet und je Phase neu gestellt) bleibt sie beherrschbar. Gleichbleibende Figuren über viele Phasen sind mit fal schwer und müssen geprüft werden.
- **Folge für die Bewertung:** Die Animations-Grenze wird damit zur Stilentscheidung statt zum Technikproblem. Der Prototyp P zeigt den Ansatz für Schlag, Treffer und Schuss.

## 2c. Ausbau-Idee: maßgeschneiderte Zeichnungen für komplexe Systeme (09.12., 01:09)
„Dann könnte im Nahkampf sogar auf verschiedene Körperteile fokussiert werden … sofern es kein "Speicher" limit gibt“
- **Möglich:** Trefferzonen (Kopf, Körper, Arme, Beine) mit eigener Phase je Zone und eigener Wirkung (benommen, hinkt, lässt Waffe fallen), Griffe und Konter mit eigenen Zeichnungen, Umgebungs-Angriffe (gegen Wand, Mülltonne, Autotür) als eigene Bildfolgen. Jede Zeichnung ist ein Bild, kein Rechenaufwand.
- **Die Speichergrenzen (geschätzt, nicht gemessen):**
| Grenze | Größenordnung | Was hilft |
|---|---|---|
| Dateigröße der Spieldatei | heute rund 40 MB mit allen Bildern. Eine Phase als WebP/PNG etwa 20–60 KB, also 1 000 Phasen etwa 20–60 MB mehr | Bilder als eigene Dateien neben der HTML (statt eingebettet), WebP |
| Grafikspeicher | eine Phase mit 256 × 512 Bildpunkten belegt entpackt 0,5 MB, 1 000 Phasen also rund 500 MB. Der Mac teilt sich Haupt- und Grafikspeicher, das geht, ist aber spürbar | **Bildatlas** (viele Phasen auf einem Blatt), gepackte Texturen (KTX2/Basis), kleinere Auflösung für ferne Figuren |
| Laden | alles beim Start zu laden dauert und kostet Speicher | **Nachladen**: nur die Phasen der Figuren in der Nähe und der gerade möglichen Handlungen; Rest bei Bedarf |
| Zeichenarbeit | Handlungen × Phasen × Ansichten × Figurentypen wächst schnell | Figuren aus Teilen, gleiche Phasen für viele Typen, nur Besonderes maßgeschneidert |
- **Fazit:** Ein hartes Limit gibt es nicht. Ab einigen hundert Phasen braucht es Atlas, Nachladen und Bilder außerhalb der HTML. Das sollte gleich so angelegt werden, statt später umgebaut. „Eine HTML-Datei je Bau“ (CLAUDE.md 1) wird dann zu „HTML plus Bildordner“. Das wäre eine Regeländerung und ist deine Entscheidung.

## 3. Vergleich mit einem Umzug
| | Eigener Motor (weiter) | Godot 4 | Unity | Unreal 5 |
|---|---|---|---|---|
| Animation | selbst bauen (Skelett für Papierpuppe) | eingebaut: Skelett, AnimationTree, Mischen | sehr stark (Mecanim), viele fertige Bewegungen | am stärksten (Motion Matching) |
| Physik | Bibliothek nachrüsten | eingebaut (Jolt) | eingebaut | eingebaut (Chaos) |
| Was mitkommt | alles: 50 Kerne, Karte, Raster, Häuser, Tests, eine HTML-Datei | Karte als Daten übernehmbar, **Kerne neu in GDScript/C#** | dto. in C# | dto. in C++/Blueprints |
| Von hier aus bauen und prüfen | ja, wie bisher | Logik ohne Bild in der Cloud prüfbar, Bild nur bei dir | schwer: Editor, Konto, Lizenz | kaum: riesig, braucht starke Grafikkarte |
| Passt zum gezeichneten Stil | ja | ja | ja | überdimensioniert |
| Aufwand für den Umzug | – | grob 2–4 Wochen Läufe für den Kern, danach alles neu prüfen | mehr | viel mehr |
| Risiko | Animation bleibt Eigenbau | Umzug wirft Wochen zurück, eine Datei wird zum Projektordner | Lizenzbedingungen vor einer Entscheidung neu prüfen; schwer zu steuern ohne Editor | kaum von hier zu steuern |

## 4. Empfehlung
1. **Jetzt nicht umziehen.** Mit Stop-Motion aus gezeichneten Phasen (2b) ist die Animation im eigenen Motor lösbar. Heute den Kampf-Prototyp im eigenen Motor testen (Paket P im Plan). Erst danach entscheiden, ob das Gefühl reicht.
2. Fühlt sich der Prototyp hölzern an, liegt das fast sicher an der Animation. Dann gibt es zwei Wege: (a) Skelett für die Papierpuppe plus Physik-Bibliothek im eigenen Motor, oder (b) ein **Godot-Probetag**: dieselbe Kampfszene in Godot, Seite an Seite verglichen, bevor irgendetwas umzieht.
3. Unity und Unreal empfehle ich für dieses Projekt nicht: zu schwer von hier aus zu bauen und zu prüfen.

## Quellen
- `tools/welt_motor.html` (Figur `figur()`/`puppeS`/`puppeV`, Zeilen 395–399), `src/k3/nahkampf.js`, `schuss.js` (Kopfzeilen), `/mnt/project-files/5-technik/the-block-gpu-tests.md` (Mac-Messung 07.12.), `entscheidungen.md` 11.11. 19:12 (Kampf nach Sleeping Dogs, Web-Technik bleibt, Umzug möglich halten).
- Engine-Fähigkeiten aus allgemeinem Wissen (Stand Mitte 2026), nicht neu nachgeschlagen; Lizenzen vor einer Entscheidung prüfen.

## Annahmen
- „2–4 Wochen“ für den Godot-Umzug ist eine Schätzung ohne Messung.
- „rund eine Woche“ für ein Puppen-Skelett ist eine Schätzung.
