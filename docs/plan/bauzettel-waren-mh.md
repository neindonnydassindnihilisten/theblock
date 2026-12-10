# Bauzettel Ü3 – eine Preis- und Wirkungstabelle (Strang M, Lauf M 10.12., 11:18–, Auftrag 2026-12-10-1140-ue3)

Okay: Auftrag 2026-12-09-0000-straenge („Ja, beide Stränge, 3 Tage“); Reihenfolge Ü1–Ü3 vom Projektinhaber 10.12., 03:25. Zahlen: entschieden nach Vorschlag, 09.–11.12., kippbar (W-Ü3-1… in `wahlen-m.md`).

## Befund vor dem Bau (gelesen 10.12., 11:2x, Stand Zweig 1853e7c)
- **Preis an drei Stellen:** Theke (H2b) zahlt über `wirtschaft.js spieler_kauft` den Preis aus `daten/wirtschaft.json` (`arten.klamotten.waren` „Kleidungsstück“ 49 DM, `imbiss` „Döner oder Mahlzeit“ 5 DM). Die Aktion „Neue Kleidung kaufen“ zahlt fest `polizei2.js R.jacke` = 139 DM (`preise.json`), die Aktion „Essen“ zahlt `leben-daten.json essen[].preis` an der Wirtschaft vorbei (kein Lager, kein Umsatz), „Verband“ fest `leben.js R.verband` = 12 DM.
- **Wirkung an zwei Stellen:** `laden_theke.js R.wirkung` (Namensliste → essen/verband/kleidung), `leben.js R.essen_plus` 10 und `satt_s` 2 h für jedes Essen gleich.
- Nur der Laden-Typ `imbiss` hat Läden mit Essen (27, `leben-daten.json`), `currywurst` hat keinen Laden in Karte 3; Kleidung 40 Läden, Apotheken 18 – alle Kennungen gleich denen der Wirtschaft (geprüft, Annahmen).

## Was gebaut wird
1. **Eine Tabelle:** `daten/wirtschaft.json` bleibt die einzige Preisstelle (`arten.<art>.waren`: Name, Preis DM, Anteil). Neu im selben Block der Datei: `wirkung` je Warenname (`art` essen/verband/kleidung, `leben`, `satt_h`). Je Ware ein Eintrag (Wunsch 03:26): Kleidungsläden führen Lederjacke, Windjacke, Jeans, Pullover, T-Shirt statt „Kleidungsstück“; der Imbiss Döner, Currywurst, Pommes, Cola statt „Döner oder Mahlzeit“. Jedes Essen hat eigenes Leben und eigene Sattzeit (W-Ü3-1/2).
2. **Ein Kauf:** neuer Kern `src/k3/waren.js` (`K3.Waren3`): `wirkung(T, name)`, `angebot(w, L)`, `kaufe(o, L, name, mut)` = Kern der Wirkung fragt (darf) → Wirtschaft bucht (Preis nach Lager, Geld nur über geld.js) → Ware wirkt. Die Theke (`laden_theke.js`, MH-M Ü3) ruft für alle Waren der Wirtschaft genau diesen Kauf (ihre Gegenproben-Schalter wandern mit); die Aktionen Essen, Neue Kleidung kaufen und Verband kaufen (`aktionen.js`, `machbar.js`) ebenso, mit Auswahl der Ware im Menü L (erste Ware als Vorgabe).
3. `leben.js ware_wirkt` nimmt Leben und Sattzeit der Ware (ohne Angabe wie bisher). `polizei2.js kaufe_kleidung`, `leben.js iss/kaufe_verband` bleiben für alte Proben stehen, die Aktion ruft sie nicht mehr.

## Nicht gebaut
- Keine neuen Bilder, keine Kartenänderung; Kleidung wirkt wie bisher (neue Beschreibung) – ob eine Lederjacke mehr kann als eine Windjacke, ist eine Frage an den Projektinhaber.
- Zigaretten bleiben bei `sucht.js` (eigener Kauf, schon ein Weg).

## Prüfung (vor dem Bau: `test/k3-waren.cjs`)
- WA1 jede Ware mit Wirkung in der Tabelle: Kauf an der Theke und als Aktion bucht denselben Preis (Preis der Wirtschaft im selben Lagerstand) und dieselbe Wirkung (Leben +, satt bis, Kleidung neu).
- WA2 die Wirkung kommt aus der Tabelle (Soll aus `daten/wirtschaft.json`, nie aus dem Prüfling): Döner ≠ Pommes.
- WA3 je Ware ein Eintrag: kein Sammelname „Kleidungsstück“/„Döner oder Mahlzeit“; jede Ware mit Wirkung steht in mindestens einem Laden der Karte.
- WA4 Aktion geht über die Wirtschaft: Lager −1, Kasse +Preis (vorher am Lager vorbei).
- WA5 Machbar gleich Kern: angeboten ⇔ Kauf geht (zu wenig Geld, satt, gesund).
- Gegenproben (`--gegenprobe`): Aktion mit festem Preis, Wirkung fest statt Tabelle, Theke am Kauf vorbei – je eine Regel rot.

## Quellen
- `mechaniken-plan.md` Zeile Ü3 (Stand 10.12.) – „Preis und Wirkung jeder Ware nur in einer Tabelle; Theke (H2b) und Aktionsmenü rufen denselben Kauf (Geld nur über geld.js). Je Ware ein Eintrag“.
- Überholung 10.12. Punkt 3 (`/mnt/project-files/2-stand-und-berichte/the-block-ueberholung-1012.md`, Stand 10.12.) – „Eine Jacke kostet an der Theke 49 DM, als Aktion 139 DM.“
- `entscheidungen.md` 10.12., 03:25/03:26 – Reihenfolge Ü1–Ü3; „es sollte doch drauf ankommen was für eine Jacke das ist und um welches Essen es sich handelt“.
- `bauzettel-laden-theke-mh.md` H2b3 (Strang H, Stand 10.12.) – Wirkung hält der Kern der Ware (leben.js, polizei2.js), bezahlt wird über die Wirtschaft (WH88–WH93).
- `daten/preise.json` (Stand 1996) – jacke 139, verband 12; einzelne Kleidungsstücke stehen dort nicht → Preise nach Vorschlag (W-Ü3-1).
- Quellen-Check „wirtschaft“ nicht bestanden (gamedesign-1125.md, erfahrungen.md seit Abgleich geändert) – nicht umgangen.

## Annahmen (vor dem Bau an den Daten geprüft)
- Kennungen der Essens-, Apotheken- und Kleidungsorte = Kennungen der Wirtschaftsläden: geprüft 27/27, 18/18, 40/40.
- Nur `imbiss` hat Essensläden in den Aktionsdaten; Bäckerei/Fleischer/Gaststätte sind nur an der Theke erreichbar – geprüft (`leben-daten.json` essen: nur Art imbiss).
- `wirtschaft.js` liest von jeder Ware nur Name, Preis, Anteil (`w[0..2]`) – geprüft (Zeile 28); ein Block `wirkung` in derselben Datei stört die übrigen Leser nicht (Leser: wirtschaft.js, betriebe.js, mess_kaufkraft_d.cjs lesen `arten`, nicht `wirkung`) – nach dem Bau mit den alten Tests gemessen.
- Neue Waren ändern die Nachfrage-Aufteilung je Laden (Anteil), nicht die Summe – alte Wirtschaftstests danach messen.
