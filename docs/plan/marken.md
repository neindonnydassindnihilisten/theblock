# THE BLOCK – Marken und Ladenketten (Entwurf 4, 11.11.2026, 23:55)

Entwurf 4 ergänzt: Bäckerei-Kette mit Monopol, Baumarkt, Currywurst-Stände, Möbelkatalog, Werksname.

Gehört zu: `the-block-immobilien.md`, `the-block-bauauftrag.md`, `the-block-bevoelkerung.md`.
(Arbeitskopie im Projektordner: `theblock/docs/plan/marken.md`.)

## 1. Entscheidungen des Projektinhabers (11.11.)
- Läden haben **verschiedene Marken für verschiedene Schichten**, wie in echt und wie in GTA.
- Marken für den Anfang: **Supermarkt, Imbiss, Tankstelle, Klamotten, Getränke und Kippen.**
- Ton: **an echte Marken angelehnt, aber satirisch verarscht.** Dazu englische Namen schlecht ins Deutsche übersetzen oder Denglisch.
- **Ketten sind vorerst nicht kaufbar.** Kaufbar sind nur Immobilien und Einzelläden.
- Diese Namen sind **interne Witze und Arbeitstitel**; so geht es nicht an die Öffentlichkeit.

## 2. Vom Projektinhaber gesetzte Namen (11.11.)

| Vorbild | Name im Spiel | Art |
|---|---|---|
| Aldi | **Alda** | Supermarkt, billig |
| Lidl | **SHNIDL** | Supermarkt, billig |
| Penny | **Penner** | Supermarkt, billig |
| Netto | **Fetto** | Supermarkt, billig |
| Norma | **Unnorma** | Supermarkt, billig |
| Edeka | **E'DICKER** | Supermarkt, normal |
| Kaufland | **Saufland** | Supermarkt, groß |
| KiK | **FIK** | Klamotten, billig |
| C&A | **Zeh & Haar** | Klamotten, normal |
| Vögele | **Vögler** | Klamotten, normal |
| Schlecker | **Arschlecker** (oder der echte Name, falls man das darf: offen) | Drogerie |

## 2b. Vom Projektinhaber gesetzte Marken und Orte ohne endgültigen Namen (11.11. abends)

| Was | Stand | Regel |
|---|---|---|
| **Bäckerei-Kette** | Name: Platzhalter | **Einzige Bäckerei im Block (Monopol).** Filialen an Hauptstraßen und Haltestellen. Verkauft Leberkäsweckle („LKW") und anderes deutsches Fast Food. Macht krumme Dinger, ist für die Geschichte wichtig. Nicht kaufbar. |
| **Baumarkt** | Name: Platzhalter | einer im Block (Ostkreuz); Technik für Farm und Ausbau |
| **Currywurst-Stände** | Einzelstände, kein Kettenname | überall verteilt; als Einzelläden kaufbar |
| **Möbelkatalog** | Name: Platzhalter | gezeichnet wie ein Versandhauskatalog der 90er; bestellen mit Lieferung |
| **Hörma und Söhne** | Platzhalter vom Projektinhaber | Name des alten Werks, zu dem das Kesselhaus gehörte; kann am Torbogen stehen |

Es gibt keine andere Bäckerei-Marke. Supermärkte führen kein frisches Brot (Vorschlag von Claude, damit das Monopol spürbar bleibt).

## 3. Aufbau
- Jede Ladenart hat zwei bis drei Marken: **billig, normal, fein.**
- Die Marke bestimmt Preis (Faktor in `src/05-preise.js`), Auswahl, Aussehen und Kundschaft.
- Leute kaufen nach Schicht ein (Bevölkerungsplan).
- **Ketten:** überall gleiches Schild, gleiche Preise, ein Design für alle Filialen. Nicht kaufbar; man kann dort einkaufen, arbeiten, klauen, sie überfallen.
- **Einzelläden** (Kiosk, Kneipe, Friseur, Trödel) gehören einer benannten Person und sind kaufbar.
- Marken tauchen in der Welt auf: Tüten, Plakate, Lieferwagen, Müll, Werbung an der Hochbahn, Kleidung der Leute.
- Im Bauauftrag bekommt jeder Laden die Felder **Marke** und **Preisklasse**.

## 4. Draft A von Claude: verdrehte deutsche Marken (nichts beschlossen)

| Art | billig | normal | fein |
|---|---|---|---|
| Supermarkt | Oldi, Brutto | Ödeka, Plusminus | Kanzler's |
| Kaufhaus, Kram | Wollwert, Schlucker | Härte | Kahlstadt |
| Imbiss | Nordpfütze | McDoof, Bürger King | Wienerwahn |
| Tankstelle | Jetzt | Aal, Asso | Hell |
| Klamotten | Z&A, Abibas (Fälschung vom Markt) | Hä&M, Pumo | Filou |
| Bier | Sternchen, Halsten | Bäck's, Astro | |
| Limo | Koka, Fantom | | |
| Kippen | Ost, Klub | Kamel, Lacky Streik | Marlbrocken |

## 5. Draft B von Claude: schlecht übersetzt und Denglisch (Beispiele)
- Imbiss: „Burger König", „Hühnchen aus Kentucky gebraten", „Untergrundbahn-Brote", „Pizza Hütte"
- Klamotten: „Nur Mach Es", „Fußschrank", „Levi's Sohn", „Der Nordgesicht"
- Getränke: „Roter Bulle", „Berg Tau", „Sieben Hoch"
- Kippen: „Glücklicher Streik", „Kamel ohne Filter"
- Tankstelle: „Muschel", „Britisches Petroleum"
- Elektronik und Kram: „Bester Kauf", „Radio Bude", „Spielzeug sind wir"
- Denglisch-Sprüche für Schilder: „Come in und find raus", „Super Sale Schluss Verkauf", „Fresh Brötchen every Day"

## 6. Vor einer Veröffentlichung zu klären
- **Echte Markennamen** (zum Beispiel der Original-Name einer Drogeriekette) darf man in einem verkauften Spiel nicht ohne Erlaubnis des Rechteinhabers nutzen, auch wenn es die Firma nicht mehr gibt; die Rechte am Namen bestehen oft weiter.
- Namen, die einer echten Marke sehr ähnlich sind, können ebenfalls Ärger machen, vor allem mit ähnlichem Logo oder ähnlichen Farben. Für die öffentliche Fassung braucht jede Marke genug Abstand in Name, Schrift und Farbe; das sollte dann jemand vom Fach prüfen.
- Bis dahin sind alle Namen Arbeitstitel.

## 7. Offen
- Weitere Namen vom Projektinhaber (Imbiss, Tankstelle, Getränke, Kippen).
- Namen für Bäckerei-Kette, Baumarkt, Möbelkatalog.
- Marken für Autos, Elektronik, Zeitungen, Banken, Wettbüros, Fitnessstudio (später).
- Welche Kette in welchem Viertel sitzt (kommt mit Karte 2; Schicht der Zone bestimmt die Marke).

## 8. Nachtrag 13.11.2026, 20:21 – Entscheidungen des Projektinhabers zu Karte V1
Diese Angaben gehen den Tabellen in Abschnitt 2 vor.
- **Supermärkte nach Klasse:** Fetto und Penner – kleine Discounter, Konkurrenten · SHNIDL – Mittelklasse · E'DICKER und Alda – gehoben · **Saufland – die Kaufhalle** (Fetto ist keine Kaufhalle).
- **Zeh & Haar und Arschlecker stehen in der Platte.**
- **Gesetzte Namen:** Bäckerei-Kette „Goldene Kruste“ · Baumarkt „Halbe Sachen“ · Banken „Deutsch & Blank“ und „Schweinspart“ · Autohändler „Fast wie neu“ · Fitnessstudio „Alles Natur Bruder“ · Club „Speckschüttler“ · Spielhalle „Glückssträhne“ · Wettbüro „Glückspilz“ · Amt „Unsicher“ · Klinik „Melusinenhospital“ · Jugendtreff „Pisser“.
- Liste aller Läden mit Stand: `ladenliste-v1.md`.
- **20:29:** Tankstelle „Deutsche Wüste“. Fetto steht in der Platte nahe Penner; Alda und SHNIDL getauscht (Alda Kanalviertel, SHNIDL Feld); in der Mitte statt Zeh & Haar jetzt Vögler, statt Arschlecker eine Videothek (Name offen). In der Karte seit Entwurf 16.
- **20:45:** Videothek „Brenner“ (Mitte). Einzelläden vorerst mit den Vorschlägen aus `ladenliste-v1.md` Abschnitt 2.

