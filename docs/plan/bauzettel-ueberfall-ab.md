# Bauzettel A12b – Entscheidungen zu Leiter, Telefon, Ruf und Überfällen (Spur A, Lauf 15, 29.11.2026, 18:15)

Auftrag 2026-11-29-1805-ausbau-a (bezug 2026-11-29-1248-ausbau-a). **Okay:** Entscheidungen des Projektinhabers vom 29.11.2026, 17:1x–17:5x (Auswahl im Chat nach den Messwerten der Geld-Leiter, Wortlaut im Auftrag und in `ausbau-1127.md` Nachtrag 29.11., 17:5x). Wahlen: **vom Projektinhaber entschieden, 29.11.** für die Punkte unten; Zahlen dazu **entschieden nach Vorschlag, 27.–29.11., kippbar**. Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Jeder Punkt: welcher Kern, welche Spur, heute oder später
| Punkt (Entscheidung) | Kern | Spur | heute (Lauf 15) | später |
|---|---|---|---|---|
| a) Laden, Wohnung, Mietshaus auch mit Schwarzgeld | `immobilien.js` `_kauf`, `betriebe.js` `kaufen` (markiert AUSBAU-A) | A | **ja** | – |
| b) Telefon: Risiko statt weniger Lohn – Kontrollen unterwegs, Polizei/Wachen am Ziel, Übergaben sichtbar | `telefon.js` | A (Polizei: Gamedesign) | **ja, als Kontrolle am Ziel** (Wurf je Auftrag, Fahndung über die Schnittstelle der Polizei) | Kontrollen unterwegs (Streifen auf dem Weg), Wachen mit Kampf (C) |
| c) Festnahme kostet Ruf | `aufstieg.js` (Zähler der Festnahmen, Polizei II) | A | **ja** | – |
| d1) Gleiches bringt weniger Ruf | `aufstieg.js` | A | **ja** | – |
| d2) Stufen brauchen Vielfalt | `aufstieg.js` `dinge` | A | **ja** | Heists selbst (ruhen) |
| d3) Viertel wird vorsichtig, Läden rüsten auf | `betriebe.js` (Zustand je Viertel und Laden mit Abklingen) | A | **ja, wenn die Zeit reicht** | – |
| d4) Mehr Streifen im Viertel | `polizei.js` (Gamedesign) | – | Schnittstelle: `betriebe.vorsicht_viertel(v)` | Polizei liest sie (Zusammenführen) |
| d5) Ladenbesitzer wehrt sich, ein Kunde greift ein | Nahkampf C2 | C | nein | nach dem Zusammenführen |
| d6) Beute aus der echten Kasse | `betriebe.js` `tresen` | A | **schon so** (Beute = min(Kassenstand, Tresen nach Uhrzeit und Tagesumsatz)); dazu Tresor hinten: Läden mit Tresor haben nur einen Teil am Tresen | Tageseinnahme auf dem Weg zur Bank (D) |
| d7) Tresor: nicht in Kiosk, Imbiss, Späti; Wege zwingen, Gehör, sprengen, Kombination, bohren | `betriebe.js` (Daten, Regeln mit Dauer, Lärm, Verlust) | A | Daten (wer hat einen Tresor, Anteil), Wege nur in der Tabelle unten | Wege im Spiel; bohren mit Spezialhändler und Planung ruhen mit den Heists |
| d8) Farbpatrone in großen Läden und Banken, notierte Scheine | `betriebe.js`, `geld.js` | A | nein (geld.js trägt keine dritte Sorte; Frage) | mit den Heists |
| d9) Gewicht ab etwa 5 000 DM | Inventar C8 | C | Schnittstelle: Beute über 5 000 DM ist „groß“ (`betriebe.R.beute_max` bleibt bis dahin die Grenze am Tresen) | Tasche aus C8 |
| d10) stiller Alarm in aufgerüsteten Läden | `betriebe.js` + Polizei | A | **ja, wenn die Zeit reicht** (Meldung ohne Zeugen) | – |
| d11) Kunden fliehen, verstecken sich, rufen an, werden Zeugen; mitmachen oder gezwungen | `npc.js`, `npc2.js` | Gamedesign/C | Zeugen gibt es schon (npc.js); mitmachen/zwingen nein | nach C2 |
| d12) Täterbeschreibung, Täterprofil | `polizei.js`, `polizei2.js` | Gamedesign | nein; Schnittstelle: Art der Tat je Überfall (`aufstieg.arten`) | Zusammenführen |

## 2. Regeln mit Zahlen (alle A, kippbar, wo nicht der Projektinhaber entschied)
- c) Festnahme: Ruf × (1 − 0,25), abgerundet (A; GTA: „Busted“ kostet Waffen und Geld – hier ein Teil des Rufs).
- d1) Je Quelle des Rufs (Überfall, Schutzgeld, Raub, Ticken, Auftrag, Kurier …): bringt die k-te Tat derselben Art in 7 Spieltagen gerundet n × 0,5^k (k = frühere Taten dieser Art im Fenster; 2, 1, 1, 0 …) (A).
- d2) Juwelier ab Ruf 12 und Ruf aus mindestens 2 Arten, Transporter 35 und 3 Arten, Bank 70 und 4 Arten (A).
- b) Telefon: je Auftrag Kontrolle am Ziel mit 15 % (A); dann meldet die Polizei die Übergabe wie eine gesehene Tat (Fahndung).
- d6/d7) Tresor in jedem Laden außer Kiosk, Imbiss, Currywurst, Späti (A); dort liegt nur 30 % des Tresen-Werts am Tresen (A).
- d3/d10) Vorsicht je Viertel: jeder Überfall +1, Halbwert 7 Spieltage; Tresen × 1 / (1 + Vorsicht) (A). Aufgerüstet: ein überfallener Laden 30 Spieltage; dort stiller Alarm (A).

## Quellen
- Entscheidungen des Projektinhabers 29.11.2026, 17:1x–17:5x (Wortlaut im Auftrag).
- Messung A12 (`art/karte3/geldleiter-test.txt`, `bauzettel-geldleiter-ab.md` Abschnitt 7): Überfall 16 297 DM/h, Ruf 31/h; Telefon 1 262 DM/h ohne Risiko.
- `docs/plan/erfahrungen.md` Abschnitt 8 (Ruf als Leiter: Juwelier 12, Transporter 35, Bank 70) und Abschnitt 10 (Überfall 7 echte Sekunden).
- Kerne (gelesen 29.11., 18:0x–18:15): `aufstieg.js`, `betriebe.js` (tresen, ueberfall, vorsicht_tage 7, vorsicht_anteil 0,25 – Berliner Zeitung 7.4.1995: Bargeld gering halten), `immobilien.js` `_kauf`, `telefon.js`, `polizei.js` (meldung, tat), `geld.js` (zwei Sorten).

## Annahmen
1. Die Festnahmen zählt Polizei II in `z.festnahmen` (gelesen) – Aufstieg liest den Zähler wie die Ware (`fest0`).
2. Schwarzgeld beim Kauf geht in denselben Topf wie sauberes (Topf der Bewohner) – `geld.js buche` mit `schwarz_zuerst` (gelesen).
3. Ein Spielstand trägt die neuen Felder des Aufstiegs (Fenster je Art, Arten) – `spielstand.js` Teil aufstieg wird erweitert (LA24).
