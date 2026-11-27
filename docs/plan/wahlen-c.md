# Wahlen der Spur C „Leben, Kampf, Crews“ (Ausbau-Läufe 27.–28.11.2026)

Jede Wahl: **entschieden nach Vorschlag, 27.–28.11., kippbar.** Grund und Quelle je Punkt; Zahlen mit Herkunft im Bauzettel des Pakets. **A** = Annahme ohne Quelle.

## Lauf 1 – Paket C1 Leben, Verletzung, Tod, Krankenhaus (27.11.2026, ab 17:09; Bauzettel `bauzettel-leben-ab.md`)
Alle: **entschieden nach Vorschlag, 27.–28.11., kippbar.**
- **Leben als ganze Zahl 0–100, Anzeige in 6 Stufen.** Grund: Die Waffenwerte der Vorbilder gelten für 100 (Faust 8, Schläger 21, Pistole 25); die 6 Stufen des alten Spiels bleiben als Anzeige. Quelle: `re3-studie.md` 27/28, `erfahrungen.md` 2.
- **Schaden nur über eine Schnittstelle des Kerns** (`schaden(betrag, art)`), Arten Sturz, angefahren, Schlag, Schuss, Stich. Grund: eine Wahrheit; C2 und C3 liefern nur Beträge. Quelle: `verbindungen.md` 2.1.
- **Sturz nach Fallhöhe** 4 m → 0, 10 m → 20, 20 m → 50, 40 m → 95, darüber tödlich; ab 10 m 0,7 s liegen. Quelle: `bewegung.md` 3.4 (entschieden 14.11., 02:45); „fast tödlich“ = 95 und „über 40 m tödlich“: **A**.
- **Angefahren nach Tempo** 10 km/h → 0, 30 → 20, 50 → 75, 65 → 100. Quelle: DEKRA-Crashtest (AUTO BILD 2012): glimpflich / lebensgefährlich / kaum zu überleben; Punkte **A**.
- **Verletzt ab Stufe 2 (Leben ≤ 33): Tempo × 0,75.** Grund: „Verletzung“ soll man spüren, ohne neue Anzeigen. **A**.
- **Kein Heilen von selbst.** Grund: wie GTA 3; Geld und Wege bekommen so einen Sinn. Die Bank aus `erfahrungen.md` 2 („Leben kriecht hoch“, bleibt laut 14.11.) kommt, wenn es Bänke als Plätze gibt.
- **Tod: Bargeld weg (Konto und Verstecke bleiben), Waffen und Ware weg, Fahndung endet, Krankenhaus.** Quelle: Entscheidung 25.11. (Bargeld), `re3-studie.md` 8/R37 und gta.wiki „Wasted“ (Waffen, Krankenhaus); Ware und Ende der Fahndung: **A**. Der feste Betrag „krankenhaus 300“ aus `preise.json` entfällt, weil das ganze Bargeld weg ist.
- **6 Spielstunden im Krankenhaus, dann Leben 100 vor der Tür; die Probe überspringt die Zeit.** **A** (GTA 3 aus dem Gedächtnis; auf den gelesenen Seiten nicht belegt).
- **Ein Krankenhaus:** die Sonderfläche „Krankenhaus“ in der Nordvorstadt, Punkt auf dem Gehweg an der Plattenstraße. Das „Hospital (Stift)“ der Altstadt ist ein Stift und kein Wiedereinstieg. Quelle: `lage.json`.
- **Behandlung im Krankenhaus 120 DM, sofort, rund um die Uhr, bar, Geld geht nach auswärts.** Quelle: `preise.json` → `praxis`; sofort und rund um die Uhr **A**. In echt zahlten Kassenpatienten 1996 nur 12 DM je Tag (neue Länder 9 DM; bpb) – Frage im Kurzstand.
- **Verband aus der Apotheke 12 DM, +25, sofort angelegt (kein Inventar).** Quelle: `preise.json` → `verband`; +25 und „sofort“ **A**.
- **Essen im Imbiss: Preis der Wirtschaft (5,00 DM), +10, danach 2 Spielstunden satt.** Quelle: San Andreas (`re3-studie.md` 36); Zahlen **A**.
- **Kein Schaden in Gewahrsam, drinnen und als Fahrgast.** Grund: Kampf in Wagen und Räumen ist nicht gebaut; so muss der Tod keine Fahrt und keinen Gewahrsam abbrechen. **A**.
- **Jacke als Schutz, Bluten, Körperteile, Ertrinken, Rettungswagen, höchstes Leben durch Training: nicht in C1.** Grund: Maßstab „nicht so deep“; Schutz kommt mit dem Waffenhandel (C3).
- **System `leben` im Quellen-Register neu angelegt und einmal abgeglichen** (27.11., 17:13), nachdem alle acht Docs der Leseliste in diesem Lauf ganz gelesen waren (`ausbau-1127.md`, `erfahrungen.md`, `verbindungen.md`, `re3-studie.md`, `gta2-studie.md`, `vorbilder.md`, `bewegung.md`, `pruefer-vorlage.md`). `wahlen-c.md` steht bewusst nicht auf der Leseliste, weil jeder Lauf hier anhängt (sonst schlägt der Quellen-Check nach jedem Lauf fehl, wie bei `oepnv`).
