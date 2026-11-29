# Bauzettel A11 – Speichern und Laden (Spur A „Geld und Aufstieg“, Lauf 14, 29.11.2026, 09:46; Fassung 1)

Auftrag 2026-11-29-0943-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Technik: Speichern und Laden“). Alle Regeln und Zahlen hier: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`, Lauf 14). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

**Geteilt** (ausbau-lauf-a.md Punkt 6): **A11a Spieler und Besitz** (dieser Zettel) – nach `verbindungen.md` Grundsatz 9: „Gespeichert wird wenig: Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen, Besitz. Nicht jede Figur.“ **A11b Stadt-Zahlen** (Kassen und Lager der Läden, Pleiten, Erinnerung, benannte Personen) folgt als eigener Schritt.

## 1. Was gebaut wird (A11a)
Ein Rechenkern `src/k3/spielstand.js` (Hülle wie `fundament.js`, Node und Browser, kein Zufall; Geld nur über `geld.js`). Er läuft nicht im Spielschritt, er wird gerufen:
1. **Spielstand als reines JSON** (`lies()`): Fassung, Saat der Welt, Spielzeit, Ort des Spielers und je **Teil** die Daten des Spielers: Uhr, Geld (alle Töpfe des Spielers: Bargeld, Konto, Verstecke, Fächer der Wohnungen, Mietfächer, Fächer eigener Betriebe), Immobilien (eigene Wohnungen und Mietshäuser mit Kaufpreis, Verkaufs-Zähler), Betriebe (eigene), Labor, Aufstieg (Ruf, Sperren für Ruf), Ware (Tasche), Fund (Tasche, Sammlung), Kleinkram (Flaschenbeutel, Gitarre), Arbeit (Anstellung), Sucht, Rausch.
2. **Speichern** (`speichere()`), wie in GTA III bis San Andreas an einem eigenen Ort: nur **an oder in einer eigenen Wohnung** (bis 5 m an der Haustür, wie die Immobilien), zu Fuß, nicht im Gewahrsam, nicht gesucht (Fahndung 0), und nur, wenn nichts läuft (Schicht, Tagelohn, Straßenmusik, Telefon-Auftrag, eigener Flohmarkt-Stand – „erst beenden“). Danach rückt die Uhr **6 Spielstunden** vor (wie GTA III bis San Andreas), der Spielstand trägt die neue Zeit. Ein Entwickler-Weg (`{ entwickler: true }`) erlaubt das Speichern ohne Wohnung (nur Probe und Prüfung).
3. **Laden** (`lade(stand)`) in eine **frische Welt gleicher Saat** (keine eigene Wohnung, kein Haus, kein Betrieb, kein Labor): Uhr auf die Zeit des Spielstands, Spieler an seinen Ort, jeder Teil zurückgeschrieben. Das Geld des Spielers wird auf den gespeicherten Stand gebracht: fehlendes Geld kommt als **Startgeld** (`schoepfe(…, 'start')`), überzähliges (das Startgeld der frischen Welt) geht an den Entwickler-Abfluss – so bleibt `geld.pruefe()` bei 0. Zähler fremder Kerne (Festnahmen, Überfälle, Beute, Pleiten), an denen Spur-A-Kerne sich messen, werden in der frischen Welt neu als Ausgangswert genommen.
4. **Prüft beim Laden:** Fassung, Saat, frische Welt, jeder Teil vorhanden, Werte gültig (Wohnung bekannt, Tasche nicht über der Grenze, ganze Pfennige, nicht negativ) – sonst Ablehnung mit Grund und **nichts** geändert.
5. **Sichtbar** in der Probe der Spur: Gruppe „Ausbau A11 (Probe): Speichern und Laden“ mit „Speichern (eigene Wohnung)“, „Speichern (Entwickler)“, „Laden (Seite neu)“ – der Spielstand liegt im Speicher des Browsers dieser Datei, Laden lädt die Seite neu und schreibt ihn in die frische Welt; Zettel „Spielstand“ (Platzhalter). Sprungpunkt „Test: A11 – Speichern in der eigenen Wohnung, Laden“.

## 2. Was nicht gebaut wird (A11a)
Keine Stadt-Zahlen (A11b: Kassen und Lager der Läden, Pleiten fremder Betriebe, Erinnerung, benannte Personen, durchwühlte Tonnen), keine Autos und Garagen (Spur B), kein Kampf und keine Waffen (Spur C), keine Spielstand-Liste mit mehreren Plätzen, keine Speicherseite im Bild (`erfahrungen.md` 15: „Speichern als abgerissene Seite“ – Design, Frage), keine automatische Sicherung, nichts geht online.
Nicht im Spielstand (werden beim Laden neu): laufende Schicht, Tagelohn, Musik, Telefon-Angebot und -Auftrag, Flohmarkt-Stand (alle müssen beim Speichern beendet sein), die Fahndung (0), der Monatsdeckel der Arbeit, wer heute schon beim Ticken gefragt wurde.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Spielstand ↔ Geld | Töpfe mit Besitzer „spieler“; `schoepfe(…, 'start')`, `vernichte(…, 'entwickler')` | Geld entsteht oder verschwindet anders als zum gespeicherten Stand; Schwarzgeld wird sauber; `geld.pruefe()` ≠ 0 | SP1, SP6 |
| Spielstand ↔ Immobilien, Betriebe, Labor | Felder `eigen`, `gezahlt_pf`, `verkauft_n`, `vermietet`, `eigene`, `labore` | Besitz ohne Preis, Mietfach ohne Haus; Miete fließt nach dem Laden nicht mehr ins Mietfach; Labor ohne Wohnung | SP1, SP5 |
| Spielstand ↔ Aufstieg, Ware, Fund, Kleinkram, Arbeit, Sucht, Rausch | ihre Felder (Tabelle der Teile im Kern) | anderer Ruf, andere Tasche, andere Lage der Sucht nach dem Laden | SP1, SP3 |
| Spielstand ↔ Uhr | `uhr.t` | nicht genau 6 Spielstunden; Zeiten der Kerne in der Zukunft der frischen Welt | SP3 |
| Spielstand ↔ Polizei II, Immobilien | `gewahrsam`, `fahndung`, Unterschlupf, Abstand | Speichern im Gewahrsam, gesucht, im Auto, als Fahrgast, fern der eigenen Wohnung | SP2 |
| Spielstand ↔ Gesamtwelt | `gesamt.js` (`T.Sp`, markiert), gleiche Saat | Laden in eine Welt anderer Saat oder mit Besitz | SP4 |

## 4. Regeln mit Zahlen (alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
| Regel | Zahl | Herkunft |
|---|---|---|
| Ort | an oder in einer eigenen Wohnung, bis 5 m | GTA III bis SA: speichern im Unterschlupf („save points … primarily hideouts“); Abstand wie `immobilien.js` `nah_m` |
| Uhr | +6 Spielstunden | „Saving the game from GTA III and onwards advances the time by 6 hours“ (GTA Wiki, Save points) |
| Fahndung | nur bei 0 | A (GTA: der Speicherpunkt löscht in manchen Teilen die Fahndung; hier umgekehrt: erst entkommen) |
| was läuft | erst beenden | A (GTA: kein Speichern während eines Auftrags) |
| Laden | nur in eine frische Welt gleicher Saat | A (die Stadt entsteht aus der Saat, `verbindungen.md` Grundsatz 9) |
| Fassung | 1 | A |

## 5. Prüfung zuerst (`test/k3-spielstand.cjs`, Sollwerte in eigener Tabelle; Ausgangswert `art/karte3/spielstand-ausgangswert.txt` = „Kern fehlt“)
- **SP1 Hin und zurück:** Welt A mit Besitz in jedem Teil (Wohnung mit Fach, Mietshaus, Betrieb, Labor, Ruf, Ware, Fund, Kleinkram, Anstellung, Sucht, Rausch); speichern; frische Welt B zur gespeicherten Zeit; laden; `lies(B)` = Spielstand (jeder Teil einzeln verglichen); Summe der Spieler-Töpfe gleich, je Topf sauber und schwarz gleich; alle `pruefe()` 0.
- **SP2 Speichern nur, wo es geht:** Gewahrsam, im Auto, als Fahrgast, gesucht, 5,1 m vor der Haustür, fremde Wohnung, laufende Schicht, Tagelohn, Musik, Telefon-Auftrag, eigener Stand – nein mit Grund, Uhr unverändert; 5,0 m und drinnen ja; Entwickler ohne Wohnung ja, aber nicht gesucht.
- **SP3 Uhr:** genau +6 Spielstunden; der Spielstand trägt die neue Zeit; Lage der Sucht und des Rauschs nach dem Laden wie in A nach dem Speichern.
- **SP4 Laden prüft:** andere Fassung, andere Saat, Welt mit eigener Wohnung, fehlender Teil, kaputte Werte (unbekannte Wohnung, Tasche über der Grenze, Bruch-Pfennig, negativ) – nein mit Grund, Prüfsumme der Welt unverändert.
- **SP5 Weiter nach dem Laden:** Miete des Mietshauses kommt im nächsten Spielmonat ins Mietfach; das Labor stellt weiter her; Polizei II kennt die Wohnung als Unterschlupf; die Anstellung läuft weiter (Schicht beginnen geht).
- **SP6 JSON und Geld:** der Spielstand übersteht `JSON.stringify`/`parse` gleich; laden zweier Kopien in zwei frische Welten gibt dieselbe Prüfsumme; Startgeld der frischen Welt ist danach nicht mehr da.

## Quellen
- `docs/plan/verbindungen.md` (Fassung 3, Stand 29.11.2026, ganz gelesen): Grundsatz 9 „Gespeichert wird wenig: Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen, Besitz. Nicht jede Figur.“; Grundsatz 12 „Nichts hängt für immer“.
- `docs/plan/erfahrungen.md` (Stand 13.11.2026; Abschnitte 15, 17, 21 gelesen): „Speichern als abgerissene Seite, am Rand bleiben die Reste aller Speicherungen stehen“ [W]; „Grenzen damals: … kein Speichern“ (Mehrspieler).
- `docs/plan/ausbau-1127.md` (Stand 29.11.2026, ganz gelesen): Umfang „Technik: Speichern und Laden“.
- `docs/plan/pruefer-vorlage.md` (ganz gelesen).
- Netz (29.11.2026): GTA Wiki „Save points“ (https://gta.fandom.com/wiki/Save_points): Speicherpunkte ab GTA III „primarily hideouts“; „Saving the game from GTA III and onwards advances the time by 6 hours“; GTA V 6/8/12 Stunden je Figur; GTA IV und V speichern zusätzlich automatisch nach Aufträgen. Über Fahndung beim Speichern, Garagen, Geld und Waffen sagt die Seite nichts Genaues.
- Kerne (gelesen 29.11.): `geld.js` (Quellen start/entwickler/auswaerts, Senken tod/entwickler/auswaerts, `pruefe`), `immobilien.js`, `betriebe.js` (`kaufen`), `labor.js`, `aufstieg.js`, `ware.js`, `fund.js`, `kleinkram.js`, `arbeit.js`, `sucht.js`, `rausch.js`, `gesamt.js`.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Alle Töpfe des Spielers tragen den Besitzer „spieler“** – `geld.js` (sp:bar, sp:konto, sp:versteck:*), `immobilien.js` (`g.topf(fach, 'versteck', 'spieler')` für sp:wohnung:* und sp:miete:*), `betriebe.js` (`fach:`, `wfach:` mit „spieler“); Kassen eigener Betriebe gehören dem Laden (`kasse:`), nicht dem Spieler – sie gehen mit den Stadt-Zahlen (A11b).
2. **Eine frische Welt gleicher Saat hat dieselben Wohnungen, Häuser, Läden und Kennungen** – sie entstehen aus den Daten (`D.k3im`, `D.k3w`), nicht aus dem Zufall (gelesen: Konstruktoren).
3. **Spur-A-Kerne nehmen Zähler fremder Kerne beim ersten Schritt als Ausgangswert, wenn ihr Feld `null` ist** – `aufstieg.js` (`ue0`, `ub0`, `beute0`), `ware.js` (`fest0`); `arbeit.js` merkt sich die Pleiten bei der Anstellung (`stelle.pleiten`) – beim Laden neu aus der frischen Welt.
4. **Speichern ändert sonst nichts in der Welt** außer der Uhr (+6 h).
