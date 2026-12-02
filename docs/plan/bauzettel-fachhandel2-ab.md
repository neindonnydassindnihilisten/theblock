# Bauzettel „Elektro, Getränke, Drogerie nach Land und Kern“ (Spur D, Lauf 5, Paket N6, 30.11.2026, 02:5x; Fassung 9b 03:0x: nur Drogerie)

Auftrag `2026-11-30-0105-nacht-d`. System `stadtdesign`. Frage (n) aus N5 (Landvergleich) nach Vorschlag entschieden, 30.11., kippbar (WD48): mit bestehenden Arten erhöhen, wo **Landdichte und Kern** beide mehr Läden tragen – Soll = das Kleinere von beiden.

## Was
- (Fassung 9, zurückgenommen bis auf die Drogerie – siehe unten) `tools/karte3/laeden.py`, drei Zeilen `D8` am Ende von `VERSORGUNG_D` (frühere Kennungen bleiben, LD14) und `STADT_DECKEL_D`:
  - **Elektro** 6 → 15 (Land 1 je 3 956 → 21; Kern trägt ≈ 15), 30 % im Kern (zentrenrelevant, wie WD30), sonst Hauptlage, 50 m gleicher Art (L14). Platzhalter `[Elektro n]`.
  - **Getränke** 5 → 11 (Land 1 je 2 024 → 40; Kern trägt ≈ 11; Getränkemarkt im Gewerbe zählt mit), Hauptlage, 150 m. Platzhalter `[Getränke n]`.
  - **Drogerie** 7 → 9 (Land nach eigenem Schwerpunkt 1 je 9 039 → 9; Kern trüge ≈ 18), Hauptlage, 150 m (wie WD17). Platzhalter `[Drogerie n]`.
- **Prüfung zuerst:** `pruef_versorgung.py` Soll als feste Zahl (`n_min`) für `elektro` 15, `getraenke` 11 (mit Getränkemarkt), `drogerie9` 9. **Ausgangswert** (Fassung 8e, 02:5x): `versorgung-n6-ausgangswert.txt` – 3 neue Befunde (6/15, 5/11, 7/9).

## Was nicht
Keine Uhren, Blumen (Kern trägt sie nicht), keine neuen Arten (Restaurant, Fahrrad, Spielwaren), keine Hotels/Tankstellen; Bekleidung/Schuhe bleiben (Antwort d). Kein Bahnhofsviertel (LD8).

## Verbindungsplan
Wie N1 (`bauzettel-fachhandel-ab.md`): `laeden.py` → `haeuser.py` → `bevoelkerung3.py` → `wirtschaft_daten.py` → Kerne. Was nie passieren darf: frühere Kennungen ändern sich (Vergleich L001–L493 gegen Fassung 8); neue Hausform (`pruef_d_gleich` 0); L1–L26; mehr als ein Viertel der neuen Läden je Art „in Not“ (LD11; dann Zahl zurücknehmen). Wie gemessen: `pruef_versorgung.py`, `pruef_laeden.py`, `pruef_d_gleich.py`, `mess_kaufkraft_d.cjs 91`, Prüfungen der Kerne.

## Quellen
- LDS Brandenburg, HGZ-3/93 Tab. 3.1: WZ 52.45 Elektro 642, 52.25 Getränke 1 255, 52.33.2 Drogerie 281 Arbeitsstätten (Texterkennung; über Summen und Tab. 3.5 geprüft vom Rechercheur 30.11.); Einwohner 2,54 Mio. angesetzt. Land mit Dörfern: Getränke enthält die Getränkestützpunkte (darum der Deckel).
- Kern Wirtschaft I, 91 Tage (`art/karte3/probe-versorgung/kaufkraft-fassung8.txt`): nicht gedeckte Nachfrage je Laden und Monat / Umsatz je Laden: Elektro 61 442 / 40 764 DM, Getränke 103 079 / 89 786 DM, Drogerie 66 942 / 41 639 DM. Tragfähigkeit ≈ n × (1 + Überhang/Umsatz).
- SB10 (Läden an Hauptstraßen, Dichte fällt vom Zentrum); WD11, WD12, WD17, WD18, WD30; LD9, LD11, LD14.

## Annahmen
1. Der Kern verteilt die Nachfrage so, dass neue Läden den Überhang bekommen – nach dem Bau gemessen („in Not“ je Art).
2. Die Kern-Tragfähigkeit ist eine Rückrechnung aus dem Modell (Gefahr wie WD9); sie wird nur als **Deckel** benutzt, nie als Grund für mehr Läden als die Quelle nennt.
3. An der Hauptlage gibt es genug freie Wohnhäuser (Fassung 8: 2 Supermärkte der Altstadt ohne Platz) – gemessen in `nicht_gesetzt_d`.

## Zweiter Prüfer (30.11., 02:5x, Fassung 9) und Fassung 9b
14 Befunde, „Baureif: nein“ (Feld `pruefer_n6`). Entscheidend: **N6-7** – bei Elektro (15 statt Land 21) und Getränken (11 statt Land 40) bestimmte die Tragfähigkeit im Kern die Zahl; das ist genau die Rückrechnung, die Annahme 2 ausschließen sollte (WD9). Dazu N6-2 (zwei neue Getränkeläden in Altstadt-Gassen auf 132–181 m², obwohl Getränkehandel Anlieferung und Parkplatz braucht), N6-1/N6-6 (7 neue Läden auf Eckgrundstücken mit Tür an der Nebenstraße – `haupt_lage` prüft das Grundstück, nicht die Tür; gilt auch für ältere D-Stellen nach WD33), N6-3 (drei Elektroläden in 113 m in der Altstadt), N6-5 (Elektro und Getränke in der Platte ohne Vorbild), N6-9 (Getränke 11 > 10,74).
**Fassung 9b:** Elektro und Getränke zurückgenommen; nur die Drogerie bleibt (Zahl aus der Quelle: Land 1 je 9 039 → 9; der Kern trüge 18 – nur Gegenprobe). Elektro und Getränke stehen wieder als Frage (n) im Kurzstand – mit den Befunden. Behoben außerdem N6-12 (WD17/WD18 vermerkt), N6-13 (HGZ-1/HGZ-3 in beiden Drogerie-Zeilen genannt), N6-14 (Beschriftung in `mess_kaufkraft_d.cjs`). Offen: N6-1/N6-6 (Tür an der Nebenstraße bei Eckgrundstücken – betrifft die Regel `haupt_lage` aller D-Stellen; Lage der Tür bestimmt `haeuser.py`, das Spur D nicht ändert) → Kurzstand.
