# Bauzettel: Boden aus einer lückenlosen Flächenaufteilung (Neubau statt Flicken)

> **Verlauf Karte 3 (gekennzeichnet 17.11.2026, Auftrag 2026-11-17-1823).** Vorstufe zur Geometrie (16.11.), ersetzt durch `bauzettel-karte3-geometrie.md`. Gültiger Stand: `uebergabe.md`, Abschnitt „Jetzt“; Verzeichnis aller Docs: `LIESMICH.md`.

Stand 16.11.2026, 12:34, Auftrag 2026-11-16-1231. **Okay 12:42** („1. Ja 2. Ja 3. lass es, wir bauen eh neu.“): SB15 beschlossen, Neubau mit Probe zuerst, 01:56 bleibt bis dahin.

## Warum jetzt
Meldung 12:31 mit drei Bildern:
- Lücken zwischen den Bereichen, die nicht richtig verbunden sind (vier Ränder des Markts, Nordkante des Markts am Rathaus).
- Die eigentlich gerade Ostseite des Rathauses ist „eingebeult“.
- Ein roter Zipfel unten rechts am Rathaus.

Es ist dieselbe Art Fehler wie bei den Meldungen 17:58 (helle Treppen), 00:39 (Markt aufs Raster), 01:24 (roter Überlauf) und 01:56 (Streifen Nr. 299). Jedes Mal wurde eine Naht verschoben, nicht beseitigt. Damit gilt die **Drei-Flicken-Grenze** (CLAUDE.md, Regel 3): kein weiterer Flicken, sondern ein Neubau.

## Das Grundproblem (nachgewiesen)
Der Boden wird aus **drei Geometrien** zusammengesetzt, deren Kanten nie zusammenfallen.

1. **Straßen** sind glatte Bänder um die Mittellinie, gespeichert als Abstandswerte R (Fahrbahn) und G (Gehweg) in Bildpunkten zu 1,5 m.
   - An Einmündungen sind sie mit einem weichen Maximum verbunden (`welt3.py` 63–81).
   - Im Shader werden sie **weich** gelesen (`welt_motor.html` 95, `texture`, bilinear): Fahrbahn, wenn R > 0, Gehweg, wenn G > 0.
2. **Flächen** (Nutzung, Grundstück, Markt) sind Felder zu 3 m.
   - Der Shader liest sie **hart** im 1,5-m-Raster (`welt_motor.html` 95, `texelFetch`).
   - Der Markt sind die Felder, deren Mitte im Rechteck liegt (`welt3.py` 111–113).
3. **Rechtecke und Linien:** die Grundfläche der Sonderflächen und die Grundstückslinien aus der Teilung.

Überall, wo eine Straße an eine Fläche stößt, bleibt zwischen der weichen Bordkante und der harten Feldkante ein Spalt. In diesem Spalt zeigt der Shader die Bodenart des Straßenfelds. Die ist aber keine echte Fläche, sondern nur geerbt:
- `welt3.py` 107 und 144: Bodenart und Nutzung des nächsten Felds daneben.
- `welt3.py` 155: Sonderfläche nur in `netz.sonder_maske`.

Jede bisherige Regel hat entschieden, *welche* falsche Farbe im Spalt steht. Den Spalt selbst gibt es weiter.

**Gemessen in der ganzen Stadt:** Straßenfelder außerhalb der gezeichneten Bänder zeigen die Farbe einer Nachbarfläche, insgesamt 59 321 m²:
- Grün: 23 594 m² in 1 911 Stücken
- andere Nutzungen: 33 604 m² in 4 637 Stücken
- Sonderflächen: 2 081 m² in 14 Stücken

## Die gemeldeten Stellen (Ursache je Stelle, nachgerechnet wie im Shader)

| Bild, Stelle | Was der Shader dort zeigt | Ursache |
|---|---|---|
| 1, roter Zipfel unten rechts am Rathaus | 0,3 m über dem Markt (y 1658,7) zeigt der Shader von x 1158 bis 1160,5 **rot**, obwohl die Felder dort Gehweg sind (T = 2). | Am Markt ist G auf −10 gesetzt (`welt3.py` 114). Zur Marktkante hin fällt G deshalb unter 0, und der Gehweg verschwindet. Darunter liegt Rot, weil diese Felder in `sonder_maske` liegen (`welt3.py` 155). Das ist **meine Änderung von 01:56**. |
| 1, helle Linie an der Nordkante des Markts | Von x 1164 an zeigt der Shader „Bauland ohne Nutzung“ (Art 8), also eine helle Linie. | Wie oben: G fällt zum Markt hin unter 0. Das Straßenfeld trägt die Bodenart des nächsten Felds (`welt3.py` 107). |
| 2, Südkante des Markts (x 1165) | Von y 1739,75 bis 1741 zeigt der Shader 1,25 m **beige** (Art 30, Giebelhäuser) auf Gehwegfeldern. | Dieselbe Naht: −10 am Markt (114), bilinear gelesen (Shader 95), Nutzung des nächsten Grundstücks (144). |
| 2, West- und Ostrand des Markts an den Einmündungen | Schmale Linien in fremder Farbe zwischen dem Gehweg der Straße und dem Pflaster. | Gleiche Ursache. Dazu enden die Straßenbänder gerade (`welt3.py` 78–79), aber nicht genau auf der Feldkante des Markts. |
| 3, eingebeulte Ostseite des Rathauses | Rot endet zwischen x 1158,5 (y 1655) und x 1160,1 (y 1622). Das ist eine schräge Linie mit Bauch, keine Gerade bei der Grundfläche 1159,2. | Seit 01:56 reicht das Rathaus bis an die Bordkante der Fußgängerzone. Die Kante ist **die der Straße**: Sie läuft schräg (2,2 m auf 43 m) und ist an der Einmündung bei y 1616 durch das weiche Maximum (`welt3.py` 65, 81) gebogen. Die gerade Kante des Rathauses kommt im Boden gar nicht vor. |

## Was (Vorschlag)
**Grundsatz, wie in einer echten Stadt:** Der Straßenraum ist alles zwischen den Grundstücksgrenzen. Fahrbahn und Gehweg liegen darin, und der Gehweg reicht immer bis an die Grundstücksgrenze. Dann gibt es keinen Spalt mehr: Jeder Punkt liegt entweder auf einer Fläche oder im Straßenraum.

1. **Flächen als Polygone in der Karte.** Grundstücke, Sonderflächen, Markt und Plätze, Grün und Wasser werden als geschlossene Polygone gespeichert, die einander nicht überlappen und keine Lücke lassen.
   - Die Teilung (Fassung 4) erzeugt sie schon als Polygone (`geometrie.teile_block4`). Sie werden heute nur in Felder umgerechnet und weggeworfen.
   - Eine Sonderfläche ist ihr Rechteck, also eine gerade Kante. Das Stück bis zur Bordkante wird Gehweg, kein Grundstück und kein Rot.
2. **Straßenraum = alles außerhalb der Flächen.** Darin ist Fahrbahn, wo R > 0, und sonst Gehweg bzw. Pflaster. Es gibt keine geerbte Bodenart mehr: `welt3.py` 107, 144 und 155 entfallen.
3. **Der Boden wird aus den Polygonen gezeichnet,** nicht aus den Feldern. Dazu eine zweite Bodenkarte „Fläche“ mit feinerer Auflösung (0,5 m), im Shader hart gelesen. Die Kanten liegen dann genau auf den Grundstückslinien, denn beide kommen aus denselben Polygonen (SB12).
4. **Die Felder bleiben für die Spiellogik** (Kollision, Typ, Grund). Sie werden aus den Polygonen abgeleitet (Feldmitte im Polygon), nicht umgekehrt.
5. **Der Markt:** Sein Rand ist die Kante der Flächen ringsum. Auf dem Markt wird G nicht mehr auf −10 gesetzt (114 entfällt), weil der Markt selbst Straßenraum mit Pflaster ist.

## Was nicht
- Die Teilung selbst (Fassung 4, Stand A) bleibt, ebenso Straßen, Lageplan und Höhe.
- Die Regel `netz.sonder_maske` von 01:56 wird zurückgenommen, denn der Keil wird Gehweg. Die Grundstücke im Block um das Rathaus bleiben, wie sie jetzt sind.
- Keine neuen Farben, keine Häuser.

## Quellen
- `stadtbau-regeln.md` SB11 (Sonderfläche ist ein Block für sich, gerade Kanten) und SB12 (sichtbare Linien aus der Regel; Stand Fassung 8, gelesen 15.11. für Auftrag 2041).
- `arbeitsregeln.md` F44, F49, F50, F52 (Linien und Farben aus dem Raster; das Gemeinte als Ganzes messen; Flicken ohne Ursache).
- Vorbild für „Gehweg bis zur Grundstücksgrenze“: Hamburg, Grundkarte 1 : 5000 und Planrecht Innenstadt (`art/vorbilder/hamburg-1115/`). Dort reichen die Flurstücke bis zur Straßenbegrenzungslinie, und der ganze Raum dazwischen ist Straße. **Noch nicht als SB-Regel aufgenommen.** Vorschlag SB15, siehe Frage 1.
- Code: `welt3.py` 63–81, 107, 111–114, 144, 155; `welt_motor.html` 95–96 (gelesen 16.11., 12:31–12:34).

## Annahmen (vor dem Bau an den Daten zu prüfen)
1. Die Polygone der Teilung decken jeden Block lückenlos ab. Geprüft in Auftrag 2041: höchstens 1,5 m² Lücke je Block. **Vor dem Bau neu messen**, und für alle Blöcke, nicht nur für 13 Stellen.
2. Der Rand jedes Blocks liegt höchstens 1 m von der Bordkante entfernt (`umriss`, vereinfacht ≤ 1 m). Dann wird der Gehweg höchstens 1 m breiter oder schmaler. **Prüfen:** größte Abweichung je Block.
3. Der Shader kann eine zweite Karte mit 0,5 m (4 608 × 4 608 Bildpunkte) laden. **Prüfen:** Größe der Spieldatei und Ladezeit; heute 2,7 MB, 0,3 s.
4. Grünflächen und Wasser sind schon heute Flächen mit eigener, weicher Kante. Ob sie als Polygon kommen oder wie heute bleiben, wird vor dem Bau an drei Grünrändern geprüft.

## Messen (Prüfungen vor dem Bau, mit Gegenprobe)
- **N1, Nähte:** Anteil der Straßenfläche außerhalb der Bänder, die die Farbe einer Fläche zeigt. Ausgangswert 59 321 m², Ziel 0 m². Gemessen wie der Shader: R und G bilinear, Bodenart hart, auf 0,25 m.
- **N2, Kanten:** Jede Kante zwischen zwei Farben im Boden liegt höchstens 0,25 m von einer Grundstückslinie, einer Polygonkante oder der Bordkante entfernt. Ausgangswert wird vorher gemessen.
- **N3, gerade Sonderflächen:** Die Farbe einer Sonderfläche weicht höchstens 0,25 m von ihrem Rechteck ab. Ausgangswert Rathaus: 1,9 m (Rot bis x 1161,1 bei y 1658).
- **Gegenprobe** je Prüfung am heutigen Stand, wo sie anschlagen muss: am Rathauszipfel, an der Marktkante, an der Rathausseite.
- Die 13 Probestellen der Teilung müssen gleich bleiben. Sturzkarte und Ladetest laufen.

## Ablauf
1. Okay zu diesem Zettel, mit den Antworten auf die Fragen.
2. Prüfungen N1–N3 schreiben, Ausgangswerte messen.
3. Probe an 5 Stellen (Rathaus, Markt mit vier Rändern, eine Einmündung der Gründerzeit, ein Grünrand, eine Kaserne-Ecke): vorher und nachher, Vorbild daneben. Zweiter Prüfer vor dem Zeigen.
4. Dein Okay, dann die Stadt.

Schätzung: Probe in einem Arbeitsgang; Bilder nur aus dem Spiel, keine fal-Bilder.

## Grenzen und Risiken
- Der Gehweg wird an manchen Stellen etwas breiter, wo heute ein falscher Streifen Fläche liegt, zum Beispiel am Rathaus bis 1,6 m. So ist es in echten Städten auch, aber es ist sichtbar.
- Eine feinere Bodenkarte macht die Spieldatei größer. Die Größe wird vor dem Bau gemessen.
- Flüssiges Laufen kann ich hier nicht prüfen, das prüfst du.

## Fragen an dich
1. **Grundsatz:** „Der Gehweg reicht bis an die Grundstücksgrenze, die Flächen haben gerade Kanten“ als neue Regel SB15? Damit wäre zum Beispiel der Keil am Rathaus Gehweg, und die Rathauskante bliebe gerade.
2. **Okay zum Neubau** in der Reihenfolge oben (zuerst Probe an 5 Stellen)?
3. Bis zum Neubau: Soll ich meine Änderung von 01:56 am Boden (Rot bis zur Bordkante) zurücknehmen? Dann sind Zipfel und Beule weg, und es kommt dafür ein schmaler grauer Keil. Oder lassen wir alles bis zum Neubau, wie es ist?

## Risiken, nachgesehen 12:43 (Auftrag 2026-11-16-1242)
1. **Die Polygone sind heute nicht lückenlos.** Gemessen beim Bau der Karte (`gen.py`, Teilung Fassung 4): Lücke 63 m², doppelt belegt 86 m² in der ganzen Stadt. Heute verdecken das die Felder. Wird der Boden aus den Polygonen gezeichnet, sieht man es. Das muss zuerst auf 0 (Prüfung N0, vor N1).
2. **34 von 288 Blöcken haben keine Polygone:** Nutzungen mit „ein Grundstück je Block“ (Platte, Wohnhof der 50er u. a.) entstehen heute nur aus Feldern. Sie brauchen einen Umriss wie die übrigen 254.
3. **Grün und Wasser** haben heute weiche Ränder aus den Feldern (`welt3.py` 159–173). Von den 59 321 m² Nähten liegen 23 594 m² an Grün. Bleibt Grün außen vor, ist das Problem nur halb gelöst. Deshalb steht ein Grünrand in der Probe.
4. **Der Shader `welt_motor.html` ist mit Karte 2 geteilt** (`welt_bau.py`, `welt_lesen.py`, `welt_kanten.py`). Die neue Bodenkarte kommt als Zusatz, der nur greift, wenn Karte 3 sie liefert. Karte 2 muss gleich bleiben; vorher und nachher wird sie gebaut und verglichen.
5. **Felder ändern sich leicht,** wenn sie aus den Polygonen abgeleitet werden. Dann können sich Bauprüfung, die 13 Probestellen und Stellen verschieben, die du schon abgenommen hast. Das wird je Stelle verglichen und vor dem Zeigen gemeldet.
6. **Die Grundstückslinien** entstehen heute zum Teil aus Feldkanten (`flaechen.grenzen` Schritt 2, Grenzen zu Sonderflächen und anderen Blöcken). Sie kommen künftig aus den Polygonen. Hier lagen die Fehler F14–F16; diese Prüfungen laufen mit.
7. **Gehwegbreiten ändern sich** sichtbar, wo der Blockrand von der Bordkante abweicht (am Rathaus bis 1,6 m). Die größte Abweichung je Block ist noch **nicht gemessen**.
8. **Größe und Ladezeit:** Eine Bodenkarte mit 0,5 m hat 4 608 × 4 608 Bildpunkte. **Nicht gemessen.** Auf einem PC mit Grafikkarte ist das üblich; heute ist die Datei 2,7 MB groß und lädt in 0,3 s. Falls nötig, gibt es die Karte nur für die Kanten oder in Kacheln.
9. **Aufwand:** Es ist ein Umbau an Flächenplan, Linien, Boden und Shader. Lieferung B (Häuser) und die Läden warten so lange. Die Probe zeigt früh, ob der Weg trägt.
