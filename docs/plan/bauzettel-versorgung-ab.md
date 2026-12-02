# Bauzettel D1: Versorgung messen – Bestandsaufnahme und Verbindungsplan der Spur D (Fassung 1, 29.11.2026)

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D, Zweig `claude/ausbau-stadt`). Okay im Wortlaut: `auftraege.json`. Frage des Projektinhabers: „Sind die ganzen Läden und Immobilien sowie Banken usw. auch sinnvoll platziert usw.?“

## 1. Verbindungsplan (Regel 7: womit verbunden, was nie passieren darf, wie gemessen)
Die Kette der Daten (gemessen 29.11., 15:41–15:52: ganze Kette am heutigen Stand byte-gleich, 11 min 21 s):

`laeden.py` → `stadt-haeuser/laeden.json` → `haeuser.py` (Laden im Erdgeschoss: Wohnungen, Bewohner, Arbeitsplätze des Hauses) → Sonderbauten, Dächer → `spurnetz3.py`, `gehwege3.py` (lesen `haeuser.json`: Türen, Einfahrten) → `bevoelkerung3.py` (Orte, Öffnungszeiten, Benannte) → `wirtschaft_daten.py` → `wirtschaft.json` → `npc_daten.py`, `npc2_daten.py`, `geld_orte.py` (Automaten), `polizei_daten.py` (Telefonzellen, Wache), `polizei2_daten.py` (Kleidung, Lackierer).

| Wer liest es | Was sich durch Spur D ändert | Was nie passieren darf | Gemessen mit |
|---|---|---|---|
| `haeuser.py` | neue Läden im Erdgeschoss bestehender Häuser | ein Haus ändert seine Form; ein leeres Grundstück (Baulücke, Hof) bekommt ein Haus | `tools/karte3/pruef_d_gleich.py` (neu): jeder Körper gleich bis auf Laden-Felder, Wohnungen, Bewohner, Arbeitsplätze |
| `spurnetz3.py`, `gehwege3.py` | nichts | Spurnetz oder Gehwegnetz ändert sich | `pruef_d_gleich.py`: `spurnetz.json`, `gehwege.json` byte-gleich |
| `bevoelkerung3.py`, Wirtschaft I/II, NPC I/II | mehr Orte (Läden), weniger Bewohner in Häusern mit neuem Laden | Bewohner ohne Wohnung; Benannte ohne Laden | `pruef_bevoelkerung3.py`, `test/k3-wirtschaft.cjs`, `k3-betriebe.cjs`, `k3-npc*.cjs` |
| Geld (`geld.js`) | mehr Automaten | Automat ohne Tür im Gehwegnetz | `geld_orte.py` bricht dann ab; `test/k3-geld.cjs` |
| Polizei I/II, Taxi | andere Telefonzellen, zweite Wache in den Daten | Zelle ohne Gehweg-Knoten | `pruef_versorgung.py` (Halteplatz), `test/k3-polizei*.cjs`, `k3-taxi.cjs` |
| Hauptspieldatei | nichts | `dist/der-block-karte3.html` ändert sich | sha1 vor/nach (3af4500c…) |

Grenzen: Straßen, Grundstücke, Formen, Höhe, Wasser, `fahren.js`, `verkehr.js`, `welt_motor.html`, Kerne der anderen Spuren, `immobilien-daten.json` bleiben unberührt. Neue Ladennamen nur als Platzhalter in eckigen Klammern; Ketten nur dort, wo sie beschlossen sind (`pruef_laeden.py` L16).

## 2. Was gebaut wird (D1)
- `tools/karte3/pruef_versorgung.py`: je Art Anzahl gegen Soll je Einwohner, Zahl je Viertel und **Fußweg jedes Bewohners auf dem Gehwegnetz** von der Haustür zur nächsten Stelle (Median, 90 %, größter Weg) – gewichtet mit den Bewohnern je Haus. Dazu Läden je 1 000 Bewohner, Telefonzellen ohne Halteplatz bis 40 m (wie `taxi.js` `platz_bei`), Wohlhabende je Bausatz. Selbsttest mit fünf Gegenproben (`--selbsttest`).
- Ausgangswert: `art/karte3/versorgung-ausgangswert.txt` (13 Befunde).
- Eingefrorene Nachfrage `art/karte3/versorgung-nachfrage.json` (Bewohner je Haus und bebaute Grundstücke vor dem Umbau), damit `laeden.py` nicht von seinem eigenen Ergebnis abhängt und bei gleichem Stand byte-gleich bleibt.

## Quellen
Recherche 29.11.2026 (Subagent, Auszüge; Wortlaut nicht in jedem Fall selbst gesehen – im Werkzeug je Zeile genannt):
- Bankstellen: Bundesbank, Monatsbericht März 1998, S. 37 (44 011 Zweigstellen ohne Postbank Ende 1996 = 1 je 1 863 EW); Bankstellenbericht 2000, S. 6 (neue Länder 2 455 EW je Bankstelle, Stand 2000); BIS CPSS „Payment Systems in the G10 Countries – Figures for 1996“, Tab. 5 (Sparkassen 19 951, Genossenschaftsbanken 19 529 Zweigstellen).
- Geldautomaten: 37 600 Ende 1996 = 1 je 2 181 EW (Monatsbericht März 1998; BIS Tab. 6).
- Post: BT-Drs. 13/6556 (Ende 1996 rund 17 000 Filialen; Planziel 12 000); BT-Drs. 13/6687 (2 000-m-Regel, Mindestzahl 6 000 posteigene Filialen bis 2000).
- Lebensmittel: Magisterarbeit Rostock-Südstadt 2002, S. 15/23 (17 000 EW, 5 Kaufhallen); Berlin-Fennpfuhl (50 000 EW, 5 Kaufhallen); LWL „Nahversorgung“ 2010 (Durchschnittsentfernung höchstens 500 m); Thünen-Institut 2013, S. 24 (500–1 000 m).
- Apotheken: ABDA ZDF 2024 (21 119 im Jahr 1995); Sozialatlas Rostock 1997, Karte II.3.3 (0,2 je 1 000).
- Ärzte: Bundesärztekammer, Ärztestatistik 1996 (45 687 niedergelassene Allgemein- und praktische Ärzte).
- Polizei: bpb APuZ „Deutsche Länderpolizeien“ (Hessen nach 2001: 36 Reviere, 80 Stationen) – schwach, Ost-Zahl nicht gefunden.
- Telefonzellen: BT-Drs. 13/5262 (165 100 im Jahr 1994); Statista 4415.
- Grundschulen: Thüringer Landesamt für Statistik, Monatsheft 6/1997 (660 Grundschulen).
- Haltestellen: Sonnleitner 2014, Uni Stuttgart (ungern mehr als 800 m).
- Regeln: `stadtbau-regeln.md` SB10 (Läden an Hauptstraßen und Ecken), `bauzettel-laeden-karte3.md` (Stand 17.11., Antworten 22:48), `ausbau-1127.md` Abschnitt 3, `uebergabe-gamedesign.md` 5.2 und Anhang E (Fassung 17).

## Annahmen (vor dem Bau an den Daten geprüft)
- **A1 Fußweg auf dem Gehwegnetz ist der richtige Weg:** `gehwege.json` hat 14 042 Punkte, 19 022 Kanten mit Länge in Metern (`einheit` = m), 3 436 Türen; jedes Haus der Wirtschaft hat eine Tür im Netz oder einen Punkt daneben – geprüft: kein Bewohner ohne Weg (`ohne_weg` 0 bei Bank, Post, Lebensmitteln).
- **A2 Halteplatz wie im Taxi-Kern:** Bordsteinplätze mit s ≥ 10 m und s ≤ kürzeste Spur − 10 m, bis 40 m – geprüft: das Werkzeug misst 33 von 162 Zellen ohne Platz, genau die Zahl aus dem Gamedesign-Bericht 5.2.
- **A3 Bewohner:** `wirtschaft.json` → `haeuser[].bw` (82 592), gleich `bevoelkerung.json` – geprüft.
- **A4 Laden-Tür:** Laden → Haus aus `npc2-daten.json` (`laden_haus`) → Tür; freistehende Buden zum nächsten Netzpunkt – geprüft: 342 Läden mit Haus.
- **A5 Sollwerte sind Richtwerte, keine Pflicht:** Untergrenze = schwächere Quelle (Ost oder Planziel), Ziel = Bundesgebiet 1996. Wege bei Bank und Apotheke sind eigene Wahl (Nahversorgung übertragen).

## Ausgangswert (29.11., 15:5x)
Banken 3 (Soll 34–44, halber Weg 802 m, 37 % über 1 km); Automaten 4 (Soll 38); Post 1 (Soll 12–17, größter Weg 2 047 m); Lebensmittelmärkte 6 (Soll 8–24, halber Weg 519 m, Nordvorstadt 715 m); Apotheken 11 (Soll 17–21); Ärzte 0 (Soll 46); Wache 1 (Soll 2, Ostvorstadt halber Weg 1 231 m); Telefonzellen 162, davon 33 ohne Halteplatz; Haltestellen 36 (90 % ≤ 712 m – kein Befund); Kirchen 2 (Altstadt); Grundschulen 0 (Soll 22); Läden je 1 000: Altstadt 5,8, Meile 6,5, Nordvorstadt 3,1, Ostvorstadt 3,0, Bahnhofsviertel 2,0, Platte West 2,3, Platte Ost 2,0; Wohlhabende 285 Häuser (230 Giebelhäuser in der Altstadt, 48 Gründerzeit, 4 Siedlungshäuser), keine Villen.
