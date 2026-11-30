# Bauzettel „Zahn- und Fachärzte, Gesundheitszentrum“ (Spur D, Lauf 5, Paket N2, 30.11.2026, 01:1x)

Auftrag `2026-11-30-0105-nacht-d`. System `stadtdesign`. Offener Punkt aus `kurzstand-d.md` Fassung 4: „Rundgang 7: nur Hausärzte; Zahn- und Fachärzte, Polikliniken im Altbau fehlen“; Frage (j) „Zahn-/Fachärzte und Polikliniken in die Daten?“ – entschieden nach Vorschlag, 30.11., kippbar: **ja, als Daten zur Probe wie die Hausärzte (WD22)**.

## Was
- `tools/karte3/aerzte_d.py` hängt an die 46 Hausarztpraxen (A01 …, unverändert) an:
  - **Zahnarztpraxen** (`art: zahnarzt`, Z01 …): 1 je 1 560 Bewohner (wirtschaft.json, heute 81 942 → 53), nach Bewohnern auf die Viertel (größte Reste), im 1. Obergeschoss eines Wohnhauses mit Tür an Haupt- oder Sammelstraße (bis 20 m von der Spur, wie Hausärzte), gierig nach dem Gewinn an Nähe, mindestens 80 m zur nächsten Zahnarztpraxis; in der Platte im Ärztehaus an der Ladenzeile.
  - **Facharztpraxen** (`art: facharzt`, F01 …): 1 je 1 357 Bewohner (→ 60), davon 5 im Gesundheitszentrum, der Rest wie Zahnärzte (80 m zur nächsten Facharztpraxis).
  - **Gesundheitszentrum** (`art: poliklinik`, P01): eins für die Stadt, am Rand des Krankenhausgeländes (Nordvorstadt), ohne Wohnhaus (Feld `haus: null`), mit 5 Fachärzten (`zentrum: P01`).
  - Ein Haus trägt höchstens eine Praxis (außer dem Ärztehaus der Platte).
- `pruef_versorgung.py` misst `zahnarzt` (Untergrenze 1 je 1 560, Ziel 1 je 1 370, 90 % höchstens 1 000 m), `facharzt` (1 je 1 357, Ziel 1 je 1 225, kein Weg – Fachärzte sucht man gezielt auf), `poliklinik` (1 je 84 000); Selbsttest „Zahnärzte entfernt“, „Zahnärzte an eine Stelle“, „Poliklinik entfernt“.

## Was nicht
Keine Läden, kein Umbau von Häusern (das Gesundheitszentrum als eigenes Gebäude ist ein Auftrag für den Karten-Chat), keine Fachrichtungen (keine Verteilung von 1996 gelesen), kein Kern liest die Datei, keine Namen.

## Verbindungsplan
- Womit verbunden: liest `wirtschaft.json` (Häuser, Bewohner), `gehwege.json` (Türen), `spurnetz.json` (Haupt-/Sammelstraßen), `laeden.json` (Ladenzeile der Platte), `lage.json` (Krankenhaus); schreibt nur `art/karte3/aerzte-d.json`. Leser: `pruef_versorgung.py`, Probe-Spieldatei (Sprungpunkte). Kein Kern (geprüft: `grep -rn aerzte-d src/ tools/` – nur `aerzte_d.py`, `pruef_versorgung.py`, Probe).
- Was nie passieren darf: Hausarztpraxen ändern sich (A01 … byte-gleich gegen Fassung 7b, nach dem Bau verglichen); zwei Praxen im selben Wohnhaus außerhalb der Platte; Praxis an einer Wohnstraße; Zahnärzte näher als 80 m.
- Wie gemessen: `pruef_versorgung.py` (Soll, Weg), Vergleich der A-Praxen, eigene Zählung „Haus doppelt“, „Abstand“, „Lage“ nach dem Bau.
- **Ausgangswert** (01:0x): `versorgung-lauf5-ausgangswert.txt` – zahnarzt 0 (Soll 52), facharzt 0 (Soll 60), poliklinik 0 (Soll 1).

## Quellen
- Zahnärzte: LDS Brandenburg, Statistischer Bericht A IV 1 – j/00 „Im Gesundheitswesen tätige Personen im Land Brandenburg 2000“ (Juni 2001), Tab. 4, Zeile 1996: „1996 6 770 26,6 1 854 7,3 831 3,3“ (Ärzte, je 10 000; Zahnärzte, je 10 000; Apotheker) – 1 854 berufstätige Zahnärzte = 7,3 je 10 000 = 1 je rund 1 370; Tab. 11: 1 667 Zahnärzte in freier Praxis (2000) = 1 je rund 1 560 (Einwohner 2,60 Mio. angesetzt). Gelesen vom Rechercheur als Texterkennung. Vergleich neue Länder 1996: 79,1 behandelnd tätige Zahnärzte je 100 000 = 1 je rund 1 264 (GBE-Bund, Gesundheit in Deutschland 2006, Abschnitt 4.1.5, nach Zahnärztedatei der BZÄK; sinngemäß).
- Fachärzte: LDS Brandenburg A IV 1 – j/00: 3 320 Ärzte in freier Praxis (2000), davon Allgemeinmedizin 1 092 und praktische Ärzte 310 – Rest 1 918 (eigene Rechnung: Fachärzte und Ärzte ohne Gebiet) = 1 je rund 1 357. Ziel Bund 31.12.1996: 112 660 niedergelassene, davon 45 687 Allgemein- und praktische Ärzte (W. Thust, Dt. Ärzteblatt, Ärztestatistik 1996) – Rest 66 973 = 1 je rund 1 225.
- Gesundheitszentrum: DDR 1989 626 Polikliniken und 1 020 Ambulatorien; 1993 in den neuen Ländern noch 343 Einrichtungen (Ärzte Zeitung, 02.10.2015, „Rein rechtlich gibt es Polikliniken noch immer“, nach BMVZ „Von der Poliklinik zum MVZ“); Ende 1994 630 Ärzte in Einrichtungen (Manow, „Zerschlagung der Polikliniken …“, Tab. 1, nach KBV); Brandenburg 2001 „141 angestellte Ärzte bei 31 Gesundheitszentren“ (E. A. Richter, Dt. Ärzteblatt 43/2001) = 1 je rund 84 000 EW, 4–5 Ärzte je Zentrum.
- Vorbildstädte (`stadtbau-regeln.md` SB10): Dichte fällt vom Zentrum; Praxen an Hauptstraßen wie die Läden.
- Regeln: WD22, WD23 (Hausärzte), LD5, LD14, LD17; F56.

## Annahmen (vor dem Bau an den Daten geprüft)
1. Kein Kern liest `aerzte-d.json` – geprüft mit `grep -rln "aerzte-d" src tools test` (nur `aerzte_d.py`, `pruef_versorgung.py`, `haeuser_probe.py`/Probe).
2. Eine Praxis je Zahnarzt und je Facharzt (eigene Wahl wie WD22) – Gemeinschaftspraxen unberücksichtigt; die Zahl der Praxen ist damit eher zu hoch, die Zahl der Häuser mit Praxis passt grob.
3. Brandenburg 2000 statt 1996 für Praxen in freier Praxis: 1996 lag die Zahl der Niedergelassenen im Osten eher etwas tiefer (Niederlassungswelle 1991–1993 abgeschlossen) – Untergrenze trägt.
4. Gesundheitszentrum am Krankenhaus: viele Polikliniken waren Krankenhäusern angegliedert – **nicht belegt, eigene Wahl WD40**; die Lage am Krankenhausgelände der Nordvorstadt braucht kein Wohnhaus.
5. Es gibt genug Wohnhäuser an Haupt- und Sammelstraßen ohne Praxis (46 belegt) – nach dem Bau gezählt (`nicht_gesetzt` in der Datei).
