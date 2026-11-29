# Bauzettel A11b – Speichern: Stadt-Zahlen (Spur A „Geld und Aufstieg“, Lauf 15, 29.11.2026, 12:58)

Auftrag 2026-11-29-1248-ausbau-a (bezug 2026-11-27-1607). Zweig `claude/ausbau-geld`. Okay: Wortlaut vom 27.11., 16:07 mit den Antworten der Fragerunde (`ausbau-1127.md` Abschnitt 1, Umfang „Technik: Speichern und Laden“). Zweiter Teil von A11 (Teil a: `bauzettel-spielstand-ab.md`). Alle Regeln: **entschieden nach Vorschlag, 27.–29.11., kippbar** (`wahlen-a.md`, Lauf 15). Maßstab: „Es muss nicht so deep sein, es ist immer noch ein GTA ähnliche Spiel“.

## 1. Was gebaut wird
`src/k3/spielstand.js` Fassung 3: der Spielstand bekommt neben den 15 Teilen des Spielers einen Block **`stadt`** – „Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen“ (`verbindungen.md` Grundsatz 9). Ein Spielstand ohne `stadt` (Fassung 1/2 von A11a) lädt weiter wie bisher (Stadt frisch aus der Saat). Das Siegel deckt `stadt` mit ab. Laden bleibt: frische Welt gleicher Saat, vor ihrem ersten Schritt; erst alles prüfen (Spieler **und** Stadt), dann schreiben.

Teile des Blocks `stadt` (je Kern; ein Teil ist `null`, wenn der Kern fehlt):
1. **geld** – jeder Topf, der nicht dem Spieler gehört (Kassen, Häuser, Benannte, Banken, Markt, Topf der Bewohner, Räuber): sauber und schwarz; dazu der Monat der Kontoführung. Laden bringt jeden Topf über `schoepfe(…, 'start')` bzw. `vernichte(…, 'entwickler')` genau auf den Stand (wie A11a beim Spieler) – `geld.pruefe()` bleibt 0.
2. **wirtschaft** – Minute, Monat, Lohnanteil, offene Lieferungen; je Laden: offen (oder nach Pleite zu), Plätze, Miete, feste Kosten, Nachfrage, Tag, Monat, Zähler (Tage, Monate, Umsatz, verpasst, Not), Angestellte (Benannte); je Ware Bestand, Soll, Absatz, verkauft, bestellt, heute; je Haus Tag, Monat, Zähler; je Benannter Arbeitsplatz, Monat, Zähler.
3. **betriebe** – Tag; je Laden Stand (offen/leer), Not-Tage, leer seit, Pleiten, vorsichtig bis, letzter Überfall, Umsatz-Merker (vor, Basis, Tage-Basis), Zustand vor der Pleite (Plätze, Miete, feste Kosten, Angestellte). Eigentum und Schutzgeld bleiben im Teil des Spielers.
4. **leute** (Leute II) – Gerücht je Viertel (Erinnerung je Viertel), Tag, Weitersagen des Abends; je **fester** Person der Daten (Kennung „P…“) die Erinnerung: mag, seit, letzter Vorfall, kennt, Hörensagen, schweigt bis, Gruß, bezeugt, leer bis, Profil.
5. **fund** – durchwühlte Tonnen, Container und Sperrmüll (Rest und Zeit).
6. **kleinkram** – Flaschen je Stelle und Tag.
7. **ware** – wer heute schon gefragt wurde, nur feste und beförderte Benannte nicht (siehe 2.).
8. **flohmarkt** – Tag der Händler, je Stand Ablehnungen, je Stück jetziger Preis und verkauft.

## 2. Was nicht gebaut wird (nicht im Spielstand, entsteht beim Laden neu)
Autos, Läufer, Busse, Bahnen, Taxis, Lieferwagen im Bild (Grundsatz 9: „Nicht jede Figur“); **beförderte** Namenlose (N0001 …) und ihre Zuordnung zu Läufern – sie werden wieder Namenlose (ihre Läufer gibt es in der neuen Welt nicht); „Schweigen als Zahl“ für Läufer-Nummern; wer bei der Ware als Namenloser gefragt wurde; Polizei I (Taten, Melder, Sichtungen – beim Speichern ist die Fahndung 0) und die Zeugen der Leute I; Zufallsstränge (die Stadt geht nach dem Laden mit neuem Zufall weiter); Zähler zur Statistik (`z` der Kerne). Keine Spielstand-Liste, kein Bild.

## 3. Verbindungsplan
| Womit verbunden | Über | Was nie passieren darf | Gemessen in |
|---|---|---|---|
| Stadt ↔ Geld | Töpfe ohne Besitzer „spieler“, `schoepfe 'start'`, `vernichte 'entwickler'` | Geld der Stadt anders als gespeichert; ein Topf des Spielers über den Stadt-Teil; neuer Topf aus dem Stand; `geld.pruefe()` ≠ 0 | ST1, ST3, ST5 |
| Stadt ↔ Wirtschaft, Betriebe | Felder der Läden, Häuser, Benannten, Lieferungen; `S` je Laden | ein Laden nach dem Laden anders als ohne Speichern weiter (Pleite, Neueröffnung, Lager, Lohn, Miete); Angestellter in zwei Läden; offener Laden ohne Öffnungszeiten | ST1, ST2 (Gleichlauf) |
| Stadt ↔ Leute II | `geruecht`, `ben` (feste Personen), `weitersagen` | Erinnerung weg; Gerücht über der Grenze; unbekannte Person | ST1, ST3 |
| Stadt ↔ Fund, Kleinkram, Ware, Flohmarkt | `offen`, `stellen`, `gefragt`, `H` | durchwühlte Tonne wieder voll; Flaschen neu; Händler wieder mit vollem Angebot und alten Preisen | ST1, ST2 |
| Stadt ↔ Spieler-Teil | gleicher Stand, ein Siegel | eigener Betrieb leer; Stadt-Teil schreibt, obwohl der Spieler-Teil abgelehnt wird (oder umgekehrt) | ST3, ST4 |
| Stadt ↔ alte Spielstände | ohne `stadt` | alter Stand nicht mehr ladbar | ST4 |

## 4. Regeln (alle **A**, entschieden nach Vorschlag, 27.–29.11., kippbar)
| Regel | Herkunft |
|---|---|
| Gespeichert werden Stadt-Zahlen je Ort, Erinnerung je Viertel, feste Benannte | `verbindungen.md` Grundsatz 9 |
| Beförderte Namenlose nicht (werden wieder Namenlose) | Grundsatz 9 „Nicht jede Figur“; ihre Läufer gibt es nach dem Laden nicht (A) |
| Laden der Stadt nur zusammen mit dem Spieler, alles oder nichts | A11a (Befund 2 des zweiten Prüfers: nie halb laden) |
| Ein Stand ohne `stadt` bleibt ladbar | A (Spielstände aus Lauf 14) |

## 5. Prüfung zuerst (`test/k3-stadtstand.cjs`, Sollwerte und Feldlisten in eigener Tabelle; Ausgangswert `art/karte3/stadtstand-ausgangswert.txt`)
Die Feldlisten der Prüfung stammen aus dem Durchgehen der Konstruktoren und aller Schreibstellen (`grep "L\.… =", "s\.… ="`) von `wirtschaft.js`, `betriebe.js`, `geld.js`, `npc2.js`, `fund.js`, `kleinkram.js`, `ware.js`, `flohmarkt.js` (LA24 b), nicht aus dem Kern.
- **ST1 Hin und zurück (Gesamtwelt):** Welt A mit Stadt in Bewegung (3 Spieltage, eine erzwungene Pleite, ein Überfall, Schutzgeld, Erinnerung und Gerücht, durchwühlte Tonne, aufgehobene Flaschen, gefragter Benannter, Feilschen am Flohmarkt, offene Lieferungen); speichern; frische Welt B; laden; **direkt an den Kernen** verglichen (jeder Topf der Stadt, jedes Feld der Liste), Summe aller Töpfe gleich, alle `pruefe()` 0.
- **ST2 Gleichlauf (Welt ohne Zufall: Geld, Wirtschaft, Betriebe, Fund, Flohmarkt, Kleinkram, Immobilien):** A speichert nach 3 Spieltagen um 19:30 (die 6 Stunden gehen über Mitternacht) mit Pleite und Überfall und läuft 40 Spieltage weiter; B lädt und läuft dieselbe Zeit; danach jeder Topf, jeder Laden, jeder Betrieb, jede Lieferung gleich (zwei Monatswechsel, Neueröffnung nach der Pleite). Zeigt jedes vergessene Feld (LA24 a).
- **ST3 Laden prüft die Stadt:** unbekannter Topf, Topf des Spielers im Stadt-Teil, falsche Art, negativ, Bruch-Pfennig, Laden fehlt/doppelt/unbekannt, Ware-Liste falscher Länge, negativer Bestand, Stand unbekannt, leer aber offen, offen ohne Öffnungszeiten, Angestellter doppelt oder unbekannt, Lieferung an unbekannten Laden oder unbekannte Ware, Gerücht falscher Länge oder über der Grenze, unbekannte Person, unbekannte Tonne, Flaschen über der Grenze, Händler-Angebot falscher Länge oder Preis unter der Grenze, eigener Betrieb leer, Stadt-Teil `null` bei vorhandenem Kern – jedes Mal abgelehnt mit Grund, Prüfsumme der Welt unverändert (auch der Spieler-Teil nicht geschrieben).
- **ST4 Alte Stände und Siegel:** Stand ohne `stadt` lädt wie A11a (Stadt frisch); Stand mit von Hand geändertem `stadt` → Siegel abgelehnt; Spieler-Teil kaputt → Stadt nicht geschrieben.
- **ST5 Geld:** nach dem Laden ist jedes Pfennig der Welt da, wo es in A war (Summe aller Töpfe gleich A, je Topf); Quellen nur `start`, Senken nur `entwickler`; zwei Ladungen gleiche Prüfsumme.

## Quellen
- `docs/plan/verbindungen.md` (Fassung 3, Stand 29.11.2026, Grundsätze ganz gelesen): Grundsatz 9 „Gespeichert wird wenig: Stadt-Zahlen je Ort, Erinnerung je Viertel, benannte Personen, Besitz. Nicht jede Figur.“; Grundsatz 4 „Eine Figur wird erst zur Person, wenn sie wichtig wird“.
- `docs/plan/bauzettel-spielstand-ab.md` (Fassung 2, Lauf 14): Laden nur vor dem ersten Schritt, alles prüfen vor dem Schreiben, Siegel.
- `docs/plan/lehren-a.md` (LA1–LA24, gelesen 29.11.2026, 12:5x), besonders LA24 (Felder aus den Kernen erheben, direkt an den Kernen vergleichen).
- `docs/plan/ausbau-1127.md` (Stand 29.11.2026, ganz gelesen): Umfang „Technik: Speichern und Laden“.
- `docs/plan/erfahrungen.md` Abschnitt 15 (Speichern als abgerissene Seite – Design, nicht gebaut).
- Kerne (gelesen 29.11., 12:50–12:58): `wirtschaft.js` (Konstruktor, `minute_rechnen`, `haus_monat`), `betriebe.js` (Konstruktor, `tagesrunde`, `pleite`, `neu`, `ueberfall`), `geld.js` (`topf`, `pruefe`, `zustand`), `npc2.js` (`neu_rec`, `befoerdere`, `vorfall`, `stumm`, `binde`, Tageswechsel), `fund.js` (`_aktuell`, `offen`), `kleinkram.js` (`stellen`), `ware.js` (`gefragt`), `flohmarkt.js` (`H`, `angebot`), `lieferwagen.js` (liest `lieferungen`).
- Messung 29.11., 12:52 (Gesamtwelt, Saat 7, 3 Spieltage): 8 666 Töpfe, alle beim Bau angelegt (keiner entsteht im Lauf), 5 250 ändern sich; Lieferungen offen 12; Wirtschaft und Betriebe nutzen keinen Zufallsstrang.

## Annahmen (je Punkt vor dem Bau an den Daten geprüft)
1. **Alle Töpfe der Stadt entstehen beim Bau der Welt** – gemessen (Quellen): vor und nach 3 Spieltagen 8 666 Töpfe, keiner neu. **Stimmte nicht ganz** (zweiter Prüfer, Befund 9): Polizei II legt die Kasse eines Kleiderladens oder Lackierers erst beim Kauf an (`polizei2.js` 69, 97); in der Gesamtwelt sind alle diese Läden in der Wirtschaft (am Daten geprüft), in einer Welt ohne Wirtschaft nicht. Fassung 4: neu entstehen darf genau so eine Kasse, sonst wird jeder fremde Topf abgelehnt.
2. **Wirtschaft und Betriebe rechnen ohne Zufall** – `grep zufall` in beiden Kernen: kein Gebrauch (nur der Strang, den das Fundament jedem System gibt). Darum ist ST2 ein genauer Gleichlauf.
3. **Läden ändern nur die Felder der Liste** – Schreibstellen gezählt (`L.ap`, `L.auf`, `L.benannte`, `L.fix_pf`, `L.miete_pf`, `L.nachfrage`, `L.tag`, `L.mon`, `L.z.*`, Waren `bestand/soll/absatz/verkauft/bestellt/heute`; `L.kap_tag_pf` nur im Konstruktor); Betriebe `stand, not_tage, leer_seit, pleiten, vorsichtig_bis, ueberfall_mm, u_vor, u_basis, t_basis, orig, eigen, schutz`.
4. **Die Öffnungszeiten eines Ladens kommen aus den Daten** – `pleite` setzt `L.auf = null` und merkt sich das alte in `orig.auf`; `neu` setzt es zurück. Der Stand speichert darum nur „offen ja/nein“; geschrieben wird das Objekt der frischen Welt.
5. **Feste Personen haben dieselbe Kennung in jeder Welt gleicher Saat** – `npc2.js` `pers` aus `D.personen` (Daten), Beförderte bekommen fortlaufende Nummern nach der Reihenfolge im Spiel (darum nicht im Stand).

## 6. Befunde des zweiten Prüfers (Lauf 15; 20 Befunde, 20 Varianten) und Fassung 4
Alle als Fehler behandelt; jeder neue Fall am Kern Fassung 3 rot gemessen (`art/karte3/stadtstand-fassung3-gegen-neue-faelle.txt`: ST1 „Stelle der Arbeit nach dem Laden weg (L098 … grund pleite)“, ST3 mit den neuen Fällen rot).
1. **Stelle der Arbeit ging nach dem Laden verloren** (gespeicherte Pleite galt als neu) → nach dem Laden der Stadt misst die Stelle die Pleiten neu als Ausgangswert. Fall in ST1 (Kiosk mit einer früheren Pleite).
2. Lieferungen nicht gegen „bestellt“ geprüft → je Ware höchstens eine Lieferung, Menge = bestellt, bestellte Ware hat ihre Lieferung.
3. Markt-Topf nicht gegen die Nachfrage → Querprüfung (wie `wirtschaft.js` pruefe).
4. Leerer Laden mit Plätzen, Kosten, Angestellten oder Schutzgeld ging durch → Querprüfung.
5. Tonträger ohne Nummer im Rest einer Tonne → Nummer 1…40 verlangt.
6. Profil beliebig → Felder wie NPC I (Gruppe, Frau, Alter, Angst/Jähzorn/Gesetz 0–100).
7. Ablehnungen am Flohmarkt ohne Grenze → bis zur Geduld.
8. `tag: null`, `minute: null` angenommen → Tage und Minute müssen Zahlen sein (der Kern schreibt sie nach dem Schritt beim Speichern immer).
9. Annahme 1 → siehe Annahmen.
10. Regel „offen ohne Öffnungszeiten“ konnte mit den Daten nie greifen (alle 327 Läden haben Zeiten) → gestrichen, die Querprüfung deckt es; ihre Gegenprobe gestrichen.
11. Rückgriff auf die Benannten der Wirtschaft ohne Leute II → gestrichen.
12. „gefragt“ aller Tage statt heute → nur heute.
13. Sperrmüll an jedem Tag angenommen → bleibt (der Kern räumt beim ersten Schritt ab), steht hier.
14.–20. Prüfung: alle `pruefe()` der gespeicherten Kerne; ST1 mit Schutzgeld und Stelle; ST2 über Mitternacht; Werte in den Fällen nur aus den Kernen (Vorfall-Arten, Profil eines echten Läufers); Verweise (der geladene Stand bleibt nach dem Laden unberührt); Fälle für V1–V17; ST2 speichert nach 3 Tagen. Dazu `Kk.lied_nr` (Musik-Würfe) im Stand. Nicht geändert: eigener Betrieb (Kasse gehört der Stadt und kommt mit), Sperrmüll im Stand (Fall nur zum Termin).
