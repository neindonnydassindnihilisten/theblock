# Bauzettel: Teilung der Grundstücke, Fassung 3 – Grundstücke als Flächen aus der Regel (15.11.2026, 19:56; zum Okay)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Teilung auf Feldern (15.11.), überholt. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

## Warum (Ursache, nicht Stelle)
Heute gibt es zwei Modelle derselben Grundstücke, die auseinanderlaufen:
1. **Felder** (3-m-Raster): `teilung.teile` ordnet jedes Feld einem Grundstück zu; danach verschieben `keile_weg`, `_zusammen` und `flaechen` („Stücke umgehängt“, „kleine zusammengelegt“) Felder zwischen Grundstücken.
2. **Linien:** `teilung.linien` rechnet sie danach aus den Feldern zurück: Rückgrenzen als Ausgleichsgerade über die Feldgrenze je Paar von Teilen (nur ab 3 Punkten), Seitengrenzen an den Schnitten bis zur „ersten eigenen Rückgrenze“; `flaechen.grenzen` wirft Linien weg, die nach dem Verschieben mitten in einem Grundstück liegen, und zieht die Grenzen zwischen Blöcken als vereinfachte **Treppe aus dem Feldraster** (Schritt 2).

Wo die Felder nach der Regel verschoben wurden oder eine Grenze kurz, geknickt oder treppig ist, passen Linien und Felder nicht mehr zusammen: Lücken (F15, 14 Stellen), versetzte Rückgrenzen, Treppenreste längs der Wege (F16, 34 Linien, 881 m). Jedes Flicken (`_anschluss`, `_knick`, das Schließen von 18:22) hat nur die Folgen verschoben – das Schließen von 18:22 erzeugte Kreuz- und Doppellinien und Keile (Meldung 19:44) und ist zurückgenommen.

## Was
- **Ein Modell:** Jedes Grundstück ist zuerst eine **Fläche (Vieleck)** aus der Regel: Block-Umriss, geschnitten mit der Rückgrenze der Reihe (Gerade aus der Regel, nicht aus den Feldern), der Kopflinie (Kopfzone) und den beiden Schnittlinien rechtwinklig zur eigenen Front. Zusammenlegen (Keile, schmale Streifen) vereinigt Flächen – die gemeinsame Kante fällt weg.
- **Linien** = die Kanten dieser Flächen im Inneren des Blocks, jede einmal. Sie treffen sich per Bau; es gibt keine Lücke und keine Doppellinie.
- **Felder** = aus den Flächen (Feldmitte in welcher Fläche). Kein Feld wird danach mehr umgehängt; was zu klein ist, wird vorher als Fläche zusammengelegt.
- **Grenzen zwischen Blöcken** (heute Schritt 2): nur wo zwei Blöcke ohne Straße dazwischen aneinanderstoßen; liegt ein Weg oder eine Straße dazwischen, ist die Gehwegkante die Grenze (keine Linie).
- Regeln (N2–N4, Breiten, Kopfzone 20 m, Wohnhof, Siedlung der 30er) bleiben **unverändert**; nur die Art, wie sie in Flächen, Linien und Felder übersetzt werden, ist neu.

## Was nicht
Keine neue Formregel, keine Änderung an Netz, Nutzungen, Breiten; keine Häuser. Gewerbe und Hafen bleiben „ohne Flurstück-Vorbild“.

## Quellen
| Quelle | Was übernommen | Stand |
|---|---|---|
| `stadtbau-regeln.md` SB5, SB12 (Fassung 8) | Teilung, Linien schließen an, Linien aus der Regel | gelesen 15.11. zwischen 19:38 und 19:56 |
| Fehlerliste F44, F45, F49 (`arbeitsregeln.md`) | keine Linien aus dem Feldraster; Ganzes messen | gelesen 15.11. zwischen 19:38 und 19:56 |
| `nachpruefung-1115.md`, Abschnitte „Lücken“, „Meldung 17:58“, „Meldung 19:37“ | Messwerte, Ursachen | geschrieben/gelesen 15.11. |

## Annahmen (vor dem Bau an den Daten zu prüfen)
- Der Block-Umriss als Vieleck lässt sich aus dem Feldraster des Blocks ziehen (Umriss, vereinfacht) – Linien enden ohnehin an der Gehwegkante (Schritt 3 bleibt). **Zu prüfen:** dass jede Linie den Umriss erreicht (F14).
- Die heutigen Rückgrenzen der Reihen und die Schnitte sind als Geraden in `teile` vorhanden (`a0`, `schnitte`, `u`, `v`). **Zu prüfen** an 4–6 Blöcken im Code, bevor gebaut wird.
- Schneiden mit Halbebenen (Sutherland-Hodgman) genügt; shapely ist hier nicht installiert und kann nicht nachinstalliert werden.

## Messen (vor dem Bau, Ausgangswert jetzt)
| Prüfung | jetzt (17:16-Linien) | Ziel |
|---|---|---|
| F15 offene Flächen | 14 | 0 |
| F16 Linien längs Gehweg | 34 (881 m) | 0 |
| F14 offene Enden | 5 | 0 |
| **neu F17** Linien, die sich kreuzen oder doppelt liegen (zwei Linien unter 5° und unter 1 m Abstand, Schnitt im Inneren beider) | wird vor dem Bau geschrieben | 0 |
| **neu F18** Felder und Flächen stimmen überein (Feldmitte in der Fläche ihres Grundstücks) | wird vor dem Bau geschrieben | 100 % |
| F11, F12, F13, F4, F8 | wie heute | nicht schlechter |

## Ablauf
Okay zu diesem Zettel → F17/F18 schreiben (mit Gegenprobe) → Probe an sechs Stellen (die gemeldeten: Bahnhofsviertel (1135, 1000), Platte West (988, 355), Block aus Meldung 19:44, Altstadtblock (1476, 1639), Gewerbe (2186, 1051), Siedlung) mit Vorbild daneben → zweiter Prüfer → Okay → Stadt.

## Ergänzung 20:28: L-förmige Blöcke (Auftrag 20:27, Befund Bild 5)
- **Was zusätzlich:** Blöcke ohne zwei lange Fronten (L-Form, schräge Enden) werden vor der Teilung an der Innenecke in Rechtecke zerlegt; jede Straßenseite bekommt Grundstücke rechtwinklig zu ihr; Reste ohne Straße werden ein Grundstück. Regelvorschlag und Vorbild: `stadtbau-regeln.md`, Abschnitt „L-förmige Blöcke“ (Hamburg Neustadt, gemessen).
- **Neue Prüfung F19** (vor dem Bau, mit Gegenprobe): Streifen ≥ 60 m und ≥ 5 × so lang wie breit. Ausgangswert jetzt: **9 Grundstücke in 3 Blöcken** (alle Altstadt). Ziel 0.
- **Annahme, zu prüfen:** Die Innenecke lässt sich aus dem Umriss des Blocks finden (Ecke mit Innenwinkel über 180°). An den drei Blöcken vorher zeigen.
- **Probe:** die drei L-Blöcke kommen zu den sechs Probestellen dazu.
