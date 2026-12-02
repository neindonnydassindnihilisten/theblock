# Bauzettel D4: Wachen und Telefonzellen (Fassung 1, 29.11.2026)

Auftrag 2026-11-29-1537-stadtdesign (AUSBAU-D), Umfang „Wachen und Telefonzellen“. Verbindungsplan und Messwerkzeug: `bauzettel-versorgung-ab.md`.

## Ausgangswert
- Telefonzellen 162 (1 je 510 EW), davon **33 ohne Bordsteinplatz bis 40 m** – dort hält kein gerufenes Taxi (`taxi.js` `platz_bei`, Gamedesign-Bericht 5.2). Nach D2/D3 (weniger Bewohner, andere Gewichte): 161 Zellen, 38 ohne Platz.
- Eine Wache (Bahnhofsviertel, Ort „Wache“ der Karte) für 82 592 Bewohner; halber Fußweg 940 m, Ostvorstadt 1 231 m, Platte 1 352–1 397 m, größter 1 779 m.

## Was (nur `tools/karte3/polizei_daten.py`, Block AUSBAU-D; Daten zur Probe wie bisher, keine Gebäude)
1. **Telefonzellen nur an Gehweg-Knoten mit einem Bordsteinplatz bis 40 m** (Plätze wie `taxi.js`: s ≥ 10 m, s ≤ kürzeste Spur − 10 m). Zahl unverändert 1 je 510 Bewohner, Auswahl wie bisher gierig nach Bewohnern im Umkreis 150 m, 60 m Abstand.
2. **Pflicht-Zellen:** an **jedem** Postamt (vorher nur am ersten) und am Markt; liegt dort bis 80 m kein Knoten mit Platz, die nächste Stelle ohne Platz (Markt ist Fußgängerzone).
3. **Zweite Wache (Polizeistation):** Zahl = Bewohner ÷ 52 000, gerundet (→ 2). Lage: das Wohnhaus mit Tür an einer Haupt- oder Sammelstraße (bis 20 m von der Spur), das den mit Bewohnern gewichteten Weg zur nächsten Wache am stärksten verkürzt. Das Haus bleibt Wohnhaus wie bei der Wache W1 (Daten zur Probe).

## Was nicht
`polizei.js` und `polizei2.js` bleiben unverändert – sie lesen nur `wachen[0]`. Die zweite Wache wirkt im Spiel erst, wenn ein Kern sie liest (Frage an den Projektinhaber; Spur C ändert die Polizei). Kein Gebäude, kein Hof mit Einsatzwagen, keine Namen.

## Quellen
- Telefonzellen: BT-Drs. 13/5262 (165 100 öffentliche Telefone 1994); Statista 4415 (mehr als 160 000 Mitte der 90er); Lage an der Straße: eigene Wahl (Spielregel Taxi, `taxi.js` R.rand_m = 40).
- Wachen: bpb, APuZ „Deutsche Länderpolizeien“ (Hessen nach 2001: 36 Reviere und 80 Stationen; Einwohnerzahl Hessens vom Rechercheur angesetzt) – **schwache Quelle**, eine Ost-Zahl wurde nicht gefunden.
- Regeln: `polizei_daten.py` Kopf (Zellen je Einwohner, Pflicht an Post und Markt), Gamedesign-Bericht 5.2 („Mehr Wachen?“, „33 von 162 Telefonzellen haben keinen Platz bis 40 m“).

## Annahmen (vor dem Bau geprüft)
- **A1** Die Halteplatz-Regel ist dieselbe wie im Taxi-Kern: `pruef_versorgung.py` misst mit ihr 33/162 am Ausgangsstand, gleich dem Bericht.
- **A2** Es gibt genug Knoten mit Platz: von den Gehweg-Knoten mit Grad ≥ 2 liegen die meisten an Straßen mit Parkstreifen; gezählt im Lauf (Zahl der Zellen = Soll, sonst Befund).
- **A3** Taxi und Polizei I lesen die Zellen als Liste `[Knoten, x, y]` – unverändertes Format.

## Messen
`pruef_versorgung.py`: Telefonzellen ohne Halteplatz 0 (außer Pflicht-Zelle am Markt, falls dort keiner), Wachen ≥ 2; `test/k3-polizei.cjs`, `k3-polizei2.cjs`, `k3-taxi.cjs`, `k3-gesamt.cjs`.
