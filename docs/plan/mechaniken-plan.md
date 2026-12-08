# THE BLOCK – Mechaniken-Plan: Bestandsaufnahme und Stränge (08.12.2026, 23:5x)

Auftrag 2026-12-08-2352-mechaniken. Zweig `claude/project-thread-u7fbq2` (Basis `claude/optik-raster`, 20a0e50a). Kopie im Projekt: `3-gamedesign/the-block-mechaniken-plan.md`.

**Wortlaut (08.12.2026, 23:52), Antworten auf die offenen Punkte der Nacht zum 07.12.:**
„1. Die Raster sollten schon drin sein, für die Dynamik des Häuserbaus, oder? 2. Erstmal egal 3. Wir müssen später ein sheet mit den ganzen Namen machen sodass wir uns für alles etwas ausdenken und eintragen können. 4. Wenns geht, wäre es cool wenn so viele Häuser wie möglich begehbar und designed wären. 5. Das kann man später ändern. Zur not kann immer eine neue Map generiert bzw gemacht werden sobald die Spielmechaniken alle stehen. Wir machen schon sehr lange an der Map rum. Sobald wie gesagt die Mechaniken ausgearbeitet sind und miteinander funktionieren kann man kleinigkeiten in der map ausbessern oder zur not nochmal generieren“

## 1. Was daraus folgt
| Punkt der Nacht | Antwort | Folge |
|---|---|---|
| 1 Raster abnehmen | ja | **Raster-Stadt ist die Hauptfassung** (`dist/der-block-spiel-raster-stadt.html`, sha1 bc77197243d4). Sicherung: alte Hauptspieldatei bleibt (`dist/der-block-karte3.html`, c2f47f8405d7; im Projekt `0-spielversionen/2026-12-03_hauptspiel-karte3_bis-08-12-hauptfassung.html`), Zweige `claude/optik-raster`, `claude/sicherung-2026-12-07` unverändert. |
| 2 Bilder (Grundteile, Läden, Autos, Himmel) | erstmal egal | nicht anfassen; Autos bleiben abschaltbar (`?autobild=0`). |
| 3 Ladennamen | später ein Sheet für alle Namen | **nicht jetzt.** Die Stränge sammeln nebenbei jede Platzhalter-Stelle (`[…]`) in einer Liste `docs/plan/namen-stellen.json` (wo, was für ein Name, wie viele) – daraus wird später das Sheet. Kein Name wird erfunden. |
| 4 Haustüren begehbar? | so viele Häuser wie möglich begehbar und designt | **Strang H** (Abschnitt 4). |
| 5 G343 und Kleinkram der Karte | später, notfalls neu generieren | **keine Kartenpolitur.** Die Stränge ändern Karte und Generator nicht; Befunde der Karte nur in eine Liste. Neue Mechaniken lesen die Karte über Daten, damit eine neu generierte Karte sie nicht bricht. |

## 1b. Maßstab (Klarstellung des Projektinhabers, 09.12., 00:01)
„Die Entwicklerknöpfe sind eigentlich nicht relevant erstmal“. **Die Mechaniken werden aus dem Gamedesign abgeleitet, nicht aus dem, was die Entwickler-Knöpfe heute bedienen.** Maßgeblich sind: Gamedesign-Entscheidungen 25.11. (Abschnitt 3 und Nachtrag 11:21), Ausbau-Fragerunde 27.11. (Abschnitt 1, Design von Jobs, Aufstieg, Kampf), Gamedesign-Bericht 27.11. Abschnitt 5 und `erfahrungen.md`/`leitfaden.md` („klarkommen und aufsteigen in einer lebendigen Stadt“). Jedes Paket beginnt mit der Liste der Design-Entscheidungen, die es umsetzt, und prüft gegen diese – nicht gegen Knöpfe. Die Knöpfe und das Entwickler-Fenster bleiben nur Werkzeug zum Testen; die Zahl der Knöpfe ist keine Messgröße.

## 2. Was es gibt (gemessen bzw. nachgelesen am 08.12.)
- **42 Rechenkerne** in `src/k3/` (Geld, Wirtschaft, Betriebe, Leute I/II, Polizei I/II, Polizeiwagen, ÖPNV, Taxi, Straßenbahn, Mitfahren, Arbeit, Kurier, Kleinkram, Aufstieg, Immobilien, Ware, Labor, Fund, Flohmarkt, Telefon, Sucht, Rausch, Leben, Nahkampf, Schuss, Wurf, Kampfreaktion, Crews, Szenen, Heist, Ermittlung, Inventar, Spielstand, Autoklau, Schaden, Autohändler, Rennen, Wagentypen, Verkehrsleute, Innen …), fast alle mit Node-Test und Gegenproben (Berichte: `uebergabe-gamedesign.md`, `uebergabe-ausbau.md`).
- **Spielschicht** `tools/karte3/spiel.js` (269 Zeilen): Leiste, Ziel, Menü L. Sie drückt heute die Knöpfe des Entwickler-Fensters – das ist ein Notbehelf, kein Maßstab (Abschnitt 1b).
- **Innenräume:** Kern `innen.js` mit 8 Räumen (Kesselhaus, Laden mit Hinterzimmer L119, Altbauwohnung G503, Plattenwohnung L1758_3, Garage L238, Keller G2721, Kneipe L103, Lagerhalle L333). Dazu seit 07.12. **3 239 Haustüren** an 3 189 Häusern und Ladentüren aus `tueren-spiel.json` – sie führen heute nirgends hin.

## 3. Was fehlt oder nicht zusammenspielt
Abgleich der Kerne mit der Spielschicht (`grep` auf den Kernnamen in `spiel.js`, 08.12.) und der Bestandsaufnahme vom 06.12.:

1. **Mechaniken im Spiel statt im Entwickler-Fenster.** Was die Entscheidungen vom 25.11. und 27.11. beschreiben (Zeuge geht melden, Taxi winken, Schwarzfahren, Bargeld verlieren, Schutzgeld, Leute merken sich dich …), muss als Handlung in der Welt passieren: dort, wo man steht (Tür, Person, Auto, Tresen), mit einer Taste und sichtbarer Folge. Das ist die **Aktionsschicht** – abgeleitet aus dem Gamedesign, je Entscheidung eine Handlung.
2. **Kerne ohne Weg ins Spiel** (kein Bezug in `spiel.js`): Aufstieg (Ruf), Crews, Immobilien, Ware und Labor, Rausch, Szenen, Ermittlung, Heist (ruht), Leute ansprechen/bedrohen/bestechen (npc2), **Speichern und Laden** (spielstand). Arbeit läuft nur über Laden-Knöpfe.
3. **Querverbindungen fehlen** (aus den Berichten):
   - Überfall schadet Läden kaum; das Gerücht im Viertel wirkt nicht auf Kundschaft und Preise (5.1 b).
   - Pleiten zu häufig (57 auf 305 Läden im Jahr; A1 hat „Not 30 statt 14 Tage“ gebaut – Wirkung im Gesamtstand nicht neu gemessen).
   - Ruf (Aufstieg) zählt nicht alle Taten der anderen Kerne; Crews und Reviere wirken nicht auf Läden (Schutzgeld) und Leute.
   - Polizei II-Taten ohne Ereignisnummer (keine Meldezeit); nicht jede Tat aus Kampf, Autoklau, Ware erreicht Zeugen und Polizei über denselben Weg.
   - Jobs am Steuer (Taxi, Bus, Bahn) warten seit 03.12. auf Taxizentrale und Verkehrsbetrieb in den Daten.
4. **Leben unsichtbar.** Reaktionen der Leute (fliehen, gaffen, melden, einmischen) stehen auf Zetteln; Leute sind die abgetönte Spielfigur.
5. **Keine Spielschleife.** Es gibt keinen Weg „Ankommen → erstes Geld → Ruf → Wohnung → Betrieb → Crew“, der ohne Entwickler-Fenster spielbar ist und gemessen wird (Geld-Leiter GL3/GL4 offen).
6. **Häuser nicht begehbar.** 8 Räume für rund 3 200 Häuser und 305 Läden.
7. **Prüfstand durcheinander.** Nach dem Zusammenführen sind viele Welttests rot aus bekannten Gründen (Gruppen-Erwartung, Totalschaden beim Fahrtest, Wächter); ein gemeinsamer grüner Ausgangsstand fehlt.

## 4. Die Stränge (höchstens zwei gleichzeitig, Regel 28.11.)
Jeder Strang arbeitet ein Paket je Lauf ab, fertig und geprüft vor dem nächsten. Ablauf wie in den Ausbau-Läufen (`ausbau-1127.md` Abschnitt 3): Sperre, Bauzettel mit „## Quellen“ und „## Annahmen“, Prüfung zuerst mit Ausgangswert und Gegenprobe, Kern, Spieldatei mit Sprungpunkten „Test: …“, zweiter Prüfer, Kurzstand. **Vor jedem Bau eine Sicherung** (Commit-Marke im Kurzstand; die Hauptspieldatei wird nur neu gebaut, wenn der Ladetest grün ist, die vorige bleibt als `dist/der-block-spiel-raster-stadt-vorher.html`).

### Strang M – Mechaniken, die zusammenspielen
| # | Paket | Woran fertig |
|---|---|---|
| M0 | Grüner Ausgangsstand: alle Node- und Welttests auf der Hauptfassung laufen, jede rote Prüfung mit Ursache; Gruppen-Erwartung und Totalschaden im Fahrtest wie in `uebergabe-ausbau.md` 6.4/6.5 vorgeschlagen | Liste aller Prüfungen mit Ergebnis; nichts gelockert |
| M1 | **Aktionsschicht aus dem Gamedesign**: zuerst eine Liste aller Handlungen, die die Entscheidungen 25.11./27.11. vorsehen (je Zeile: Entscheidung mit Quelle, wo, Bedingung, welcher Kern, Ereignis, sichtbare Folge); dann `src/k3/aktionen.js`, das genau diese Handlungen in der Welt anbietet und die Kerne direkt aufruft | jede Handlung der Liste ist in der Welt ausführbar und prüfbar; fehlt einem Kern etwas dafür, steht es als Lücke in der Liste (nicht als Knopf) |
| **U** | **UI und Hauptmenü (hohe Priorität, Wunsch 09.12., 00:19: „Ganz wichtig: UI und ein Hauptmenü“)**: Hauptmenü (Neues Spiel, Weiterspielen, Laden, Einstellungen, Beenden), Pause mit Einstellungen (Grafik, Ton, Tasten, Sicht), HUD (Geld nur bei Änderung + Portemonnaie, Uhr, Fahndung, Leben, Waffe – nach Entscheidung 25.11.), Stadtplan und Minikarte, Telefon/Telefonzelle, Inventar, Meldungen, Aktionsanzeige der Aktionsschicht; ersetzt das Entwickler-Fenster als Bedienung (das bleibt auf U für Tests). Teilen in U1 Hauptmenü und Pause, U2 HUD und Meldungen, U3 Karte, Telefon, Inventar | Spiel startet im Hauptmenü; jede Ansicht ohne Entwickler-Fenster erreichbar; Test je Ansicht |
| **K** | **Kesselhaus als Basis** (Entscheidungen 11.11., `entscheidungen.md` „Kesselhaus“): erste Basis aus dem Spielanfang (Ablauf Anfang als Platzhalter: entlassen → Anwalt → Schlüssel zum Kesselhaus), Unterschlupf und Speicherort, Bett/Schlafen (Zeit vorspulen), Lager für Ware und Waffen, Anfänge des Anbaus (Kern `labor.js`/`ware.js`), Garten, Einrichten mit Dingen aus dem Baumarkt (Immobilien-Kern), Fahrzeug abstellen; nutzt den Innenraum Kesselhaus von Spur E | Start im Spiel endet am Kesselhaus; Speichern, Schlafen, Lager, Anbau dort spielbar; Test je Handlung |
| M2 | **Ein Ereignisweg**: jede Tat (Überfall, Kampf, Schuss, Autoklau, Einbruch, Ware) erzeugt ein Ereignis mit Nummer, das Leute, Zeugen, Polizei, Gerücht, Ruf und Crews lesen | Prüfung: jede Tat-Art erreicht alle Leser; Meldezeit für jede Tat |
| M3 | **Querverbindungen**: Gerücht wirkt auf Kundschaft und Preise; Überfall/Schutzgeld wirkt auf Pleite; Ruf aus allen Taten; Crews und Reviere wirken auf Läden und Leute; Pleiten neu messen | Langlauf 12 Spielmonate, Messgrößen wie 27.11.; Pleiten im Bereich, den der Projektinhaber festlegt (Frage, Vorschlag 3–6 % im Jahr) |
| M4 | **Fehlende Kerne ins Spiel**: Speichern/Laden, Ruf, Immobilien, Ware, Crews, Leute ansprechen/bedrohen/bestechen, Szenen | je Kern mindestens eine Aktion in der Welt, Sprungpunkt, Test |
| M5 | **Spielschleife und Spieler-Bot**: ein Node-Bot spielt die Schleife (Ankommen → Geld → Ruf → Wohnung → Betrieb) über die Aktionsschicht und misst Zeiten | Zeiten je Stufe als Messgröße; GL3/GL4 geklärt |
| M6 | **Leben sichtbar**: Reaktionen als Platzhalter in der Welt (Zeichen über dem Kopf, Fluchtlauf, Gaffer stehen, Melder läuft zur Zelle), Polizei als Wagen wo `polizeiwagen.js` es schon kann | Bildrunde an 5 Stellen; Test zählt sichtbare Reaktionen |
| M7 | **Aufträge-Motor (Missionen)**: Aufträge als Daten (Auftraggeber, Ziele in Folge, Bedingungen, Scheitern, Belohnung in Geld und Ruf, Folgen in der Welt), angeboten über Telefonzelle, Treffpunkt und Benannte; 5 Beispielaufträge nur aus vorhandenen Mechaniken (Ware ausliefern, Wagen klauen und abliefern, Schutzgeld eintreiben, jemanden einschüchtern, Zeugen abfangen); Story und Figuren nur Platzhalter | 5 Aufträge im Spiel lösbar und scheiterbar, Test je Auftrag |
| M8 | **Kampf und Ausrüstung**: Nahkampf C2 fertig, Schuss/Wurf als Handlung, Waffen kaufen und tragen (Inventar), Polizei und Leute reagieren, Treffer über Strahlen gegen Welt und Innenräume (H5), Deckung an Wänden und Wagen; Zahlen nach Fragerunde 27.11., Steuerung einfach | Treffer- und Deckungstest, Reaktionen |
| M9 | **Bewegung zu Fuß**: Rennen mit Ausdauer, Springen, über niedrige Mauern und Zäune klettern, Fallen – nach `bewegung.md` Entwurf 1 (14.11.) und `kletter-studie.md` | Sturzkarte grün, Kletterstellen-Test |
| M10 | **Atmosphäre**: Licht nach Uhrzeit (Laternen, Fenster nachts hell), Wetter (klar, bedeckt, Regen, Nebel nach Klimawerten einer Ostseestadt im Jahreslauf; Leute bei Regen seltener draußen), Geräuschkulisse aus Klangerzeugung (Stadt, Hafen, Verkehr, Schritte), **Radio im Auto** als System mit Platzhalter-Sendern (Rauschen und Platzhalter-Ansagen; keine echte Musik) | Messung Lichtwechsel und Wetterverteilung; Ladetest |
| M11 | **Bedienung und Einstieg**: feste Tasten für alle Handlungen (statt Menü L als einziger Weg), Spielstart ohne Entwickler-Fenster, Ablauf bei Tod (Krankenhaus) und Festnahme (Wache) bis zum Weiterspielen, Stadtplan mit Zielen aus Aufträgen | Spieler-Bot (M5) spielt ohne Entwickler-Fenster |

### Strang H – Häuser begehbar, nahtlos (Entscheidung 09.12., 00:10)
**Wortlaut:** „Es wäre krass wenn so viele Gebäude betretbar und innen ausgebaut sind. Dann sind Szenen wie Shootouts mit Polizei möglich und so, weil man dann in Gebäude rein und aus dem Fenster schießen, sich an Wänden verstecken kann und so“.
Folge: **nahtlos statt Blende** – der Innenraum liegt im Haus selbst, an der echten Stelle; Fenster sind echte Öffnungen an den Achsen des Rasters (gleiche Lage außen wie innen); Wände sind Körper, die Deckung geben und Schüsse und Sicht aufhalten. Damit das in 3 200 Häusern trägt: Innenräume werden nur im Umkreis der Figur (Vorschlag 60 m, eine Zahl) aus den Hausdaten erzeugt und wieder abgebaut, fest aus der Haus-ID; in der Sicht von oben werden obere Geschosse und Dach des Hauses, in dem man steht, geschnitten (wie Spur E N2).
| # | Paket | Woran fertig |
|---|---|---|
| H0 | Bauzettel und **Prüfung zuerst**: jede Haus- und Ladentür führt in einen Raum; jedes Fenster des Rasters ist innen eine Öffnung an derselben Stelle (±5 cm); kein Fall, Wege von der Tür in jeden Raum und jedes Geschoss; Sicht- und Schussstrahl geht durch Fenster und Türen, nicht durch Wände | Prüfung mit Ausgangswert (heute 8 Räume, 0 Fenster als Öffnung) und Gegenproben |
| H1 | **Raum-Erzeuger nahtlos** (`src/k3/innen_gen.js`): Treppenhaus hinter der Haustür, Geschosse aus der Hausform, Wohnungen je Geschoss nach Bauart und Grundfläche, Innenwände, Treppen; erzeugt im Umkreis, abgebaut außerhalb | Wohnhäuser begehbar, H0 grün für sie; Zeit je Haus gemessen |
| H1b | **Fenster als Öffnungen**: die Fassade aus dem Raster bekommt im Umkreis echte Öffnungen (Glas durchsichtig, zerbrechlich als Zustand), innen Laibung und Brüstung (rund 0,9 m) | Fenster außen = innen; Blick hinaus und hinein |
| H2 | **Ladenräume je Ladenart**, nahtlos (Schaufenster als große Öffnung, Tresen, Lager, Hinterzimmer) | alle Läden mit Tür begehbar |
| H3 | **Einrichtung als Platzhalter-Körper** nach Zweck, mit Angabe „Deckung“ (halb/ganz) je Möbel | Bildrunde „Sieht das in echt so aus?“ an 10 Häusern |
| H4 | **Einbindung**: Benannte zu Hause; Einbruch; Wohnung mieten/kaufen und Unterschlupf; Polizei und Leute sehen nur durch Öffnungen | je Verbindung eine Prüfung |
| H5 | **Innenräume als Grundlage für alle Kerne** (keine einzelne Szene): gemeinsame Schnittstelle Sicht- und Schuss-Strahl, Deckung, Fenster, Wege drinnen; die vorhandenen Kerne nutzen sie (Leute und Zeugen sehen durch Fenster, Polizei sucht und umstellt Häuser, Überfall und Einbruch drinnen, Unterschlupf, Kampf); Schießereien sind damit eine mögliche Szene unter vielen | je Kern eine Prüfung, dass er die Innenräume richtig sieht |
| H6 | Leistung und Größe: Bilder je Sekunde mit vielen Häusern im Umkreis (Mac misst der Projektinhaber), Dateigröße wächst um wenige MB | Messung hier; Mac-Messung über die Test-Brücke, wenn verbunden |

**Klarstellung 09.12., 00:13:** Die Schießerei war nur ein Beispiel. Die Häuser sind allgemein nahtlos begehbar, mit Fenstern und Deckung als Grundlage für viele Spielszenen; die Reihenfolge von Strang M bleibt (M0 … M6), Kampf (M8) bleibt in der Reserve.

### Reihenfolge
M0 zuerst (ein Lauf), dann M und H nebeneinander. **Strang M in dieser Reihenfolge: M0, M1, U (U1–U3), K, M2 … M11.** H braucht von M nur die Aktionsschicht (M1) für Einkauf und Überfall drinnen (H2/H4) – bis dahin baut H Räume und Wege.

### Abgleich mit den Säulen des Genres (09.12., 00:2x; Anlass: „wasserfest … nach einem GTA ähnlichen Spiel“)
Eigenes Spiel, nichts übernommen; geprüft wurde nur, ob jede Säule eines Open-World-Crime-Spiels vorkommt.
| Säule | Stand vorher | im Plan |
|---|---|---|
| Freie Bewegung zu Fuß | Gehen; Klettern, Springen, Rennen nur Entwurf (`bewegung.md`) | **neu M9** |
| Fahrzeuge stehlen und fahren | Fahren, Autoklau, Schaden, Werkstatt, Händler, Wagentypen da | M1/M4 (Handlungen in der Welt) |
| Fahndung und Polizei | Zeuge meldet, Stufen, Streifen, Polizeiwagen, Festnahme da | M2, M6 |
| Kampf und Deckung | Kerne da (Nahkampf angefangen), nicht im Spiel | **M8 jetzt in der Hauptreihe**, H5 |
| Missionen und Story | nur Telefon-Aufträge; kein Auftrags-Motor, keine Story | **neu M7** (Motor + Beispielaufträge; Story ist Design → Frage) |
| Nebenjobs | Anstellung, Kurier, Kleinkram; Jobs am Steuer offen | M4, Reserve R1 |
| Wirtschaft, Besitz, Läden | da, Querverbindungen dünn | M3, M4, H4 |
| Lebendige Stadt mit Tagesablauf | Benannte mit Tagesplan, Verkehr, ÖPNV; Wetter fehlt, Nacht kaum sichtbar | M6, **neu M10** |
| Reaktionen der Leute | gerechnet, unsichtbar | M6 |
| Betretbare Orte | 8 Räume | Strang H (nahtlos) |
| Waffen und Ausrüstung | Händler, Inventar, Kleidung da | M8 |
| Fortschritt und Aufstieg | Ruf-Kern da, nicht im Spiel | M4, M5 |
| Radio und Atmosphäre | fehlte ganz (nur Motorklang im Cockpit) | **neu M10** |
| Speichern | Kern da, nicht im Spiel | M4 |
| Bedienung, Einstieg, Tod/Festnahme-Ablauf | Menü L, Entwickler-Fenster | **neu M11** |

### Reserve (wenn ein Strang fertig ist oder an einer Stelle hängt)
| # | Paket | Quelle |
|---|---|---|
| R1 | Jobs am Steuer, Taxi zuerst (45 % + Trinkgeld): Arbeitgeber Taxizentrale und Verkehrsbetrieb als **Daten-Ergänzung** an einem vorhandenen Betrieb bzw. Ort (eigene Datei, keine Karten-/Generatoränderung) | Entscheidung 03.12., `bauzettel-steuer-ab.md` |
| R2 | Heist C7 (ruht) als Ablauf über Aktionsschicht und Innenräume | Ausbau-Plan C7 |
| H7 | weitere Grundriss-Vorlagen (Hinterhaus, Eckhaus, Kneipe klein, Werkstatt) | `architektur.md` 5a, Spur E |
| H8 | Bahnhofshalle in den Platzhalter-Kasten (W35) | `wahlen-e.md` W35 |
Reihenfolge der Reserve: R1 Jobs am Steuer, H7, R2 Heist, H8. Ein Lauf nimmt Reserve nur, wenn sein Strang fertig ist oder das nächste Paket nachweislich auf etwas wartet (im Kurzstand vermerkt).

## 4a. Bilder mit fal (Freigabe 09.12., 00:19: „Benutz ruhig fal für Bilder für alles was du brauchst. Höchstens 5 Bilder pro Bereich.“)
- Ein Bereich = ein Paket (z. B. U1, U2, U3, K, H3, M10). Höchstens 5 Bilder je Bereich, Fehlversuche mitgezählt; die Zahl je Bereich steht im Kurzstand.
- Stil: die Referenzen in `art/stil/final/` und der UI-Entwurf „Buntstift wie die Welt“ (03.12.) als Vorgabe; nur eigene Marken (`marken.md`), keine echten Logos, keine echten Personen, keine fremden Spielbilder als Vorlage.
- Vor dem Einbau Selbstprüfung (passt zum Stil? Text im Bild unleserlich oder Platzhalter? keine echte Marke?), Herkunft in `art/spiel/<bereich>/HERKUNFT.md`, Originale in `tools/originale.py`/`docs/plan/originale.json`. Kein Text, Name oder Spruch im Bild (Namen sind Design).
- Alles Aussehen bleibt kippbar; die Abendliste zeigt die neuen Bilder.

## 4b. Vorgaben statt Warten (gesetzt 09.12., 00:0x, alle kippbar)
Kein Lauf wartet auf eine Antwort. Wo eine Entscheidung fehlt, gilt bis zur Antwort:
- **Pleiten:** 3–6 % der Läden im Jahr – **entschieden vom Projektinhaber 09.12., 00:10 („Pleitenquote passt“)**; als eine Zahl in einer Datei.
- **Innenräume:** nahtlos (entschieden 09.12., 00:10, Strang H). Umkreis 60 m als Vorgabe, eine Zahl.
- **Offene Punkte 5.1 des Gamedesign-Berichts:** Vorschlag des Berichts gilt (Zeitmaß Polizei, Takte, Festnahme als Fahrgast nur im stehenden Wagen, Spurwechsel so lassen).
- **Namen, Sprüche, Aussehen:** Platzhalter `[…]`, Stelle in `namen-stellen.json`; Möbel und Leute als Kästen bzw. abgetönte Figur.
- **Fehlt einem Paket ein Ort in der Karte** (z. B. Taxizentrale): Daten-Ergänzung an einem vorhandenen Haus, als Wahl notiert.
- **Rote Prüfung ohne gefundene Ursache nach einem Lauf:** im Kurzstand vermerken, das nächste Paket nehmen, nicht flicken.
- **Aufträge und Story:** Motor und 5 Beispielaufträge aus vorhandenen Mechaniken; Auftraggeber `[Auftraggeber 1…]`, keine Handlung, keine Figuren.
- **Radio:** Platzhalter-Sender mit Rauschen und `[Ansage]`; keine echte Musik, keine echten Sender.
- **Wetter:** Verteilung nach Klimawerten einer Ostseestadt (Quelle im Bauzettel); Fahrgefühl bei Regen nicht (fahren.js gesperrt) – als Frage.
- **Bewegung:** `bewegung.md` Entwurf 1 gilt als Vorgabe.
Fragen dazu sammeln die Läufe in `kurzstand-<m|h>.md` unter „Fragen“; die Abendliste nennt sie.

## 5. Was die Stränge nicht tun
Keine Karten- oder Generatoränderung, keine Namen, Sprüche, Slang (nur `[Platzhalter]`, gesammelt für das Namens-Sheet), nichts online, `fahren.js` nicht ändern, nichts aus `alt/`.

## 6. Fragen an den Projektinhaber (gesammelt, nicht blockierend)
- Story: Hauptfigur, Auftraggeber, roter Faden (bis dahin Platzhalter-Aufträge).
- Radio: Sender, Musikrichtungen, Moderation (bis dahin Platzhalter).
- Wetter: soll Regen das Fahren rutschiger machen (braucht eine Änderung an fahren.js)?
- (beantwortet 09.12., 00:10: Pleiten 3–6 %, Innenräume nahtlos)

## Quellen
- `/mnt/project-files/2-stand-und-berichte/the-block-nacht-0712.md` (07.12.), `the-block-bestandsaufnahme-1206.md` (06.12.)
- `3-gamedesign/the-block-gamedesign-bericht.md` (27.11.), `the-block-gamedesign-entscheidungen.md` (25.11.), `2-stand-und-berichte/the-block-ausbau-plan.md` (27.–29.11.)
- `docs/plan/uebergabe-ausbau.md` (02.12.), `docs/plan/kurzstand-e.md` (30.11.), `tools/karte3/spiel.js` (03.12.)

## Annahmen (geprüft am 08.12.)
- Raster-Stadt enthält alle Ausbau-Zweige (`git merge-base --is-ancestor` für ausbau-geld, -verkehr, -kampf, -stadt, -innen, -gesamt: ja).
- Projektkopie der Raster-Stadt = Repository-Datei (sha1 bc77197243d4 beide).
- `innen-daten.json` hat 8 Räume (gezählt).
