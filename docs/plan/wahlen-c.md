# Wahlen der Spur C „Leben, Kampf, Crews“ (Ausbau-Läufe 27.–29.11.2026)

Jede Wahl: **entschieden nach Vorschlag, 27.–28.11., kippbar** (ab Lauf 4: **27.–29.11.**, Nachtrag 6 in `ausbau-1127.md`). Grund und Quelle je Punkt; Zahlen mit Herkunft im Bauzettel des Pakets. **A** = Annahme ohne Quelle.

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

## Lauf 2 – Paket C1 Leben fertig: Probe, zweiter Prüfer (27.11.2026, ab 21:07; Auftrag 2026-11-27-2107-ausbau-c; Bauzettel `bauzettel-leben-ab.md` Fassung 2)
Alle: **entschieden nach Vorschlag, 27.–28.11., kippbar.**
- **Liegen erst über 10 m, nicht bei genau 10 m.** Grund: So steht es in der Quelle; Lauf 1 hatte „ab 10 m“ gelesen (zweiter Prüfer, Befund 4). Quelle: `bewegung.md` 3.4 („über 10 m: umfallen und liegen bleiben“).
- **Im Liegen kein Heilen** (Behandlung, Verband, Essen abgelehnt mit „liegt“). Grund: Wer 0,7 s am Boden liegt, kauft nichts; die Regel fehlte (Befund 12). **A**.
- **Schaden wird gerundet; unter einem halben Punkt passiert nichts.** Grund: Der Bauzettel sagte „unter 1 Punkt“, der Kern rundet – der Text ist jetzt genau, der Kern blieb (Befund 3). Folge: ein Sturz aus 4,15 m kostet 1 Punkt. **A**.
- **Solange der Spieler im Krankenhaus liegt, bleibt die Fahndung aus** – der Kern räumt Polizei I in jeder dieser Runden auf (wie beim Tod) und lässt Polizei II vergessen, wen sie sah. Grund: Eine Tat, deren Ereignis in der Runde des Todes gemeldet wird, kam erst danach bei der Polizei an und öffnete eine Fahndung auf einen Toten (Befund 8; mit Schüssen in C3 alltäglich). Quelle: Verbindungsplan des Bauzettels („darf nie passieren“), `polizei2.js` `festnahme` als Muster.
- **Der Kern hält den Spieler im Krankenhaus am Krankenhaus-Punkt** (jede Runde), statt ihn nur beim Tod dorthin zu setzen. Grund: Entlassung „vor dem Krankenhaus“ gilt sonst nur, wenn niemand ihn versetzt (Befund 10).
- **Wird die Uhr zurückgestellt, wandern die Fristen mit** (Krankenhaus 6 Spielstunden ab dem Tod, satt 2 Spielstunden ab dem Essen). Grund: Das Zurückstellen gibt es nur über Entwickler-Knöpfe und Tests; ohne die Regel lag man danach 18 Stunden (Befund 11). **A**.
- **Ohne Krankenhaus in den Daten startet der Kern nicht** (Fehler beim Anlegen). Grund: Ein Tod ohne Krankenhaus buchte halb – Bargeld weg, kein Krankenhaus, keine Entlassung (Befund 9). Quelle: `verbindungen.md` 2.12 („Nichts hängt für immer“).
- **Öffnungszeiten rechnet die Wirtschaft** (`wirtschaft.js` `offen`), wenn ihr Kern da ist; die Regel im Kern Leben ist dieselbe (ohne Zeiten zu, Fenster des Vortags über Mitternacht) und wird gegen sie geprüft. Grund: eine Wahrheit (Befund 6). Quelle: `verbindungen.md` 2.1.
- **Erst das Geld prüfen, dann die Kasse anlegen.** Grund: Ein abgelehnter Kauf darf nichts ändern (Befund 13).
- **Probe: Die Uhr springt 2 echte Sekunden nach dem Tod zur Entlassung** (abschaltbar; Knopf „bis zur Entlassung vorspulen“). Grund: So ist der Zettel „[Tod]“ zu lesen; sonst wartete man 12 echte Minuten. **A**.
- **Probe: Die Figur wird über den Rechenschritt des Motors gebremst und festgehalten, ohne den Motor zu ändern** (`leben_probe.js` legt sich um `window.schritt`). Grund: `tools/welt_motor.html` ist für die Läufe gesperrt; der Kern kann die Figur nicht bewegen. Der Zusammenführ-Lauf sollte das als Haken im Motor vorschlagen (Frage im Kurzstand).
- **Sprungpunkte an der Apotheke und am Imbiss, die dem Krankenhaus am nächsten liegen** (L208, 328 m; L320, 116 m). Grund: nach der Entlassung der kürzeste Weg zum Ansehen.
- **Knöpfe der Probe mit den Zahlen der Studie:** Faust 8, Schläger 21, Pistole 25, Messer 10. Quelle: `re3-studie.md` 27/28. Die Kampf-Pakete legen ihre eigenen Zahlen fest.
- **„Zustand ohne Zähler der Tode“:** Ein Fall mit gleichem Leben und gleich vielen Treffern zeigt die Gegenprobe; nur einen der beiden Zähler (Tode, Entlassungen) zu streichen, ändert nichts Messbares und ist keine Gegenprobe (F72a).
- **Nicht behoben, als Frage:** In welche Senke vernichtetes Geld geht (`tod`, `auswaerts`), lässt sich nicht messen, weil `geld.js` nur eine Summe führt (Befund 15) – `geld.js` wird dafür nicht geändert.

## Lauf 3 – Paket C2 Nahkampf, Fassung 1 (28.11.2026, ab 02:12; Auftrag 2026-11-28-0212-ausbau-c; Bauzettel `bauzettel-nahkampf-ab.md`) – nachgetragen in Lauf 4
Alle: **entschieden nach Vorschlag, 27.–28.11., kippbar.** Zahlen mit Herkunft im Bauzettel Abschnitt 4.
- **Fünf Waffen für die Hand:** Faust, Schlagring, Baseballschläger, Messer, Machete. Grund: die Nahkampfwaffen des alten Spiels ohne Gitarre und Wurfwaffen (C3). Quelle: `erfahrungen.md` 6, `erfahrung-altes-spiel.json` WEAPONS.
- **Schaden nach den Vorbildern auf Skala 100:** Faust 8, Schläger 21, Messer 10 (GTA 3 / San Andreas, `re3-studie.md` 27/28); Schlagring 11 und Machete 26 über die Verhältnisse des alten Spiels (**A**).
- **Takt und Reichweite aus dem alten Spiel** (Takt auf Zehntel gerundet; Reichweiten mal 1,6, damit die Faust 1,2 m reicht – **A**). Blick bis 60° (**A**).
- **Leute haben Leben 100, Alte 40.** Quelle: Skala wie der Spieler, `re3-studie.md` 26 („steckt ein“ Alter Mann 2,5).
- **Wehren oder fliehen beim ersten Treffer nach Jähzorn ÷ (Jähzorn + Angst); Alte fliehen immer.** Quelle: `re3-studie.md` 7.2; Formel **A**.
- **Gegner: 8 Punkte, 1 s Takt, 1,5 m; lässt nach 20 s ohne Treffer ab; flieht ab Leben 30.** **A** (Faust 8 wie oben).
- **Baseballschläger stößt 2 s um.** Quelle: „stößt weg“ (`erfahrungen.md` 6); 2 s **A**.
- **Umgehauen 20 s, dann Leben 30 und Flucht; mit Stichwaffe schwer verletzt.** **A**; in C2 stirbt niemand (Tod von Leuten kommt mit C3).
- **Geldbörse fällt mit 0,5, Betrag und „leer bis Tagesende“ wie beim Raub in NPC II; Aufheben bis 2 m, Schwarzgeld; nicht aufgehoben zurück in den Haushalt.** Quelle: `erfahrungen.md` 6 [W] („Kein Geld fürs Töten, Portemonnaie fällt manchmal, Betrag nach Schicht“), Tabelle `beute_dm` (Wahlen Lauf 6, 26.11.); 0,5 und 2 m **A**.
- **Erinnerung „geschlagen“ −60** wie „beraubt“ (**A**, dass Schläge gleich schwer wiegen).
- **Ereignisse `nahkampf_treffer`, `nahkampf_umgehauen`, `geldboerse_faellt`, `geldboerse_genommen`, 30 m, 60 Spielsekunden** – für C4; bis dahin hört sie niemand. Quelle: Maße wie `raub_passant`.
- **Nicht in C2:** Tasten, Bewegungen, Trefferbilder (Steuerung und Gefühl später mit dem Projektinhaber), Kombinationen, Blocken, die vier Stile (Entscheidung 11.11. bleibt, Frage an den Projektinhaber), Kauf der Waffen (C3), Reaktionen Dritter (C4).
- **Probe:** zwei Sprungpunkte „Test: Nahkampf – Markt …“ und „… – Kiosk …“ an Orten, wo tagsüber Läufer gehen; Knöpfe im Entwickler-Menü „Nahkampf (Probe)“.

## Lauf 4 – Paket C2 Nahkampf, Fassung 2 nach dem zweiten Prüfer (29.11.2026, ab 09:59; Auftrag 2026-11-29-0959-ausbau-c)
Alle: **entschieden nach Vorschlag, 27.–29.11., kippbar.** Befunde im Bauzettel Abschnitt 6.
- **Der Gegner rückt bis zur Entfernung des letzten Treffers nach** (mindestens 1,5 m, also höchstens 1,7 m). Grund: sonst verprügelt man mit Schläger oder Machete aus 1,6–1,7 m jeden ohne Gegenschlag (Befund 1); ein echtes Nachsetzen braucht Wege abseits der Gehweglinie. **A**.
- **Er lässt ab, wenn der Spieler weiter als 10 m weg ist.** Grund: niemand bleibt 20 s wie eine Statue stehen, wenn der Angreifer weggeht (Befund 2). **A**.
- **Auf der Fahrbahn wehrt sich niemand, er flieht.** Grund: Autos warten auf Leute auf dem Übergang; NPC II hält dort auch nie an (Befund 4). Quelle: `npc2.js` `halte`.
- **Schwer Verletzte werden nach 60 echten Sekunden abgeholt (der Läufer geht aus der Welt); Benannte sind danach 3 Spieltage nicht unterwegs.** Grund: sonst liegen sie für immer (auch auf der Fahrbahn) oder kommen gesund wieder (Befunde 4, 8). Platzhalter für Rettungswagen und Krankenhaus der Leute; Zahlen **A**. Frage an den Projektinhaber: Rettungswagen sichtbar? Sterben Leute an Stichen (C3)?
- **Wer am Boden liegt, lässt sich nicht ansprechen, bedrohen, berauben, bestechen** (Antwort „liegt“). Gebaut über die Schnittstelle von NPC II in `verknuepfe` (Methoden am Objekt umgelegt), nicht in `npc2.js`. Grund: die Datei bleibt für das Zusammenführen unberührt; Vorbild `leben_probe.js` (legt sich um `window.schritt`) (Befund 3).
- **Ein Plausch endet mit dem ersten Treffer, auch für den, der sich wehrt** (Befund 5).
- **Börsen nur ohne Wand aufheben** (Befund 6), **Börsen-Töpfe mit laufender Nummer** (Befund 12), **nach Festnahme oder Tod ist die Wahl die Faust** (Befund 11).
- **Messer-Takt 0,3 s statt 0,2 s** (wie die Faust). Grund: fünf Stiche je Sekunde fühlen sich wie ein Maschinengewehr an (Befund 7); gemessen: bis „schwer verletzt“ 10 Treffer in 2,7 s statt 1,8 s. **A**.
- **Wer liegt oder sich wehrt, bleibt mit der ganzen Lage am Ort** (Kante, Richtung, Stelle, Seite, Warten am Bordstein). Grund: NPC I verschiebt sonst die Seite beim Ausweichen und `fuss.js` wendet Wartende am Bordstein (Befund 9).
- **Zustand für den Gleichlauf mit allen Feldern einzeln** (Befund 10). Die Zähler „abgewiesen“ bleiben draußen (ein abgelehnter Aufruf ändert nichts, K1).
- **Flucht mit Schwere 2** wie `raub_passant` (Befund 17); **Jähzorn + Angst = 0: flieht** (Befund 18, **A**); **zweiter Treffer am Boden: wieder volle 2 s** (Befund 16, **A**).
- **Gleichwertige Varianten ohne Fall** (v29, v32, v33): Begründung am Ende von `test/k3-nahkampf-mutationen.cjs`.

## Lauf 4 – Paket C3 Schusswaffen und Waffenhandel (29.11.2026, ab 10:56; Auftrag 2026-11-29-1056-ausbau-c; Bauzettel `bauzettel-schusswaffen-ab.md` Fassung 2)
Alle: **entschieden nach Vorschlag, 27.–29.11., kippbar.** Zahlen mit Herkunft im Bauzettel Abschnitt 4, Befunde des zweiten Prüfers in Abschnitt 6.
- **Sieben Schusswaffen:** Pistole, Revolver, Maschinenpistole, Schrotflinte, Abgesägte, Sturmgewehr (die gewünschte Kalaschnikow; Name im Spiel Platzhalter), Scharfschützengewehr. Wurf- und Sprengwaffen (Molli, Granate, Raketenwerfer, Flammenwerfer, Elektroschocker) bleiben offen – Frage an den Projektinhaber. Quelle: `erfahrungen.md` 6.
- **Schaden und Reichweite nach GTA 3** (Pistole 25 bis 30 m, Schrot 100 bis 15 m, Scharfschütze 125 bis 100 m, Sturmgewehr bis 75 m); übrige Werte **A**. Quelle: `re3-studie.md` 28.
- **Zielen ist Platzhalter:** Ziel ist der nächste Läufer im Kegel von 10° vor der Figur ohne Wand; Treffer sicher bis zu einem Drittel der Reichweite, an der Reichweite jeder zweite. Grund: Steuerung und Gefühl kommen später mit dem Projektinhaber. **A**.
- **Munition im Kern, Besitz im Inventar;** leeres Magazin lädt von selbst nach; nur eine neue Waffe kommt geladen. **A**.
- **Wer angeschossen wird, flieht** – auch ein Gegner im Faustkampf. Quelle: `re3-studie.md` 7.2 („wer selbst nur Fäuste hat und einer Schusswaffe gegenübersteht, flieht“).
- **Tot durch Schuss:** liegt, nach 60 s abgeholt (Platzhalter), ein toter Benannter kommt nie wieder; Liegende lassen sich erschießen; die Börse fällt wie beim Umhauen, Geld fürs Töten nie. Quelle: `erfahrungen.md` 6 [W] („Kein Geld fürs Töten“); Rest **A**. In C3 sterben Leute nur durch Schüsse; Stiche machen weiter nur schwer verletzt (C2).
- **Drei Händler unter der Hand:** Hinterzimmer der Hafenkneipen L007 und L008, Pfandhaus L145 an der Meile; Ladenzeiten aus der Wirtschaft; bis 3 m, ohne Wand; nur bar, schwarz zuerst; das Geld verlässt die Stadt. Grund: `erfahrungen.md` 9 („Hehler: Waffen kaufen“); Orte **A** (kein Hehler in den Daten; Spur A baut den Hehler für Ware – beim Zusammenführen abgleichen).
- **Preise:** Pistole 400, Revolver 300, Maschinenpistole 800, Schrotflinte 600, Abgesägte 350, Sturmgewehr 1000, Scharfschützengewehr 2500 DM; Packungen 30–90 DM; Nahkampfwaffen 20–40 DM. Quellen: Berliner Zeitung 2010 und 2012, Blog 2014 (1990er, Balkan), `daten/preise.json` (Sturmgewehr „aus Armeebeständen 1991“); 1996 billiger angesetzt und die MP unter dem Sturmgewehr (wie San Andreas) **A**.
- **Ereignisse `schuss` (150 m), `schuss_treffer`, `person_tot`, `waffe_gekauft`** – nimmt bis C4 niemand wahr. Grund: Reaktionen von Leuten und Polizei sind Paket C4.
- **Probe:** zwei Sprungpunkte „Test: Schusswaffen – Hafenkneipe …“ und „… – Markt …“; Knöpfe „Schusswaffen (Probe)“, Entwickler-Knopf „alle Schusswaffen“.
- **Offen (Frage für das Zusammenführen):** Tote bleiben in der Liste der Benannten von NPC II (höchstens 3000); `npc2.js` bräuchte „vergessen“.
- **Prüfweise:** Im Prüfmodus der Gegenproben bricht ein Lauf bei der ersten roten Prüfung ab (Nahkampf und Schuss); Grund: der volle Lauf dauerte über zwei Stunden; der unveränderte Kern läuft immer ganz. Lehre LC5 (Speicher je Fall).

## Lauf 4 – Paket C4 Reaktionen auf Kampf (29.11.2026, ab 12:03; Auftrag 2026-11-29-1203-ausbau-c; Bauzettel `bauzettel-kampfreaktion-ab.md` Fassung 2)
Alle: **entschieden nach Vorschlag, 27.–29.11., kippbar.** Zahlen mit Herkunft im Bauzettel Abschnitt 4, Befunde des zweiten Prüfers in Abschnitt 6.
- **Brückenkern statt neuer Wahrnehmung:** `src/k3/kampfreaktion.js` macht aus Schlägen, Schüssen und Toten Taten, die NPC I und Polizei I schon kennen; neue Zeilen nur in den Tabellen (Blöcke AUSBAU-C in `npc.js`, `polizei.js`, `npc2.js`). Grund: `verbindungen.md` 2 (ein Kanal), keine zweite Wahrheit über Zeugen und Fahndung.
- **Drei Taten:** Körperverletzung (hören 15 m, sehen 30 m, Schwere 2), Schüsse (150 / 60 / 3), Tötung (0 / 40 / 3); Polizei-Punkte 1 / 2 / 3 (gesehen doppelt, Stufen 1 / 6 / 12 wie bisher). Quelle: Reihenfolge nach GTA 3 (`re3-studie.md` 8); Zahlen **A**.
- **Zusammenfassen:** eine Körperverletzung je Opfer höchstens alle 20 s; Schüsse je Salve (neu nach 10 s Pause), in der Schießerei alle 20 s und nach mehr als 30 m Ortswechsel; je Toten eine Tötung. **A**.
- **Wer meldet nicht:** das Opfer, das Ziel der Schüsse, wer am Boden liegt oder tot ist; wer eingeschüchtert oder bestochen ist (NPC II wie bisher). Grund: Befunde 1, 9 des zweiten Prüfers.
- **Zu Schüssen geht keiner hin:** wer sich einmischen will, flieht. Quelle: `re3-studie.md` 7.2. Polizeischüsse sind für die Leute eine Gefahr (fliehen, keine Zeugen).
- **Polizei schießt zurück (Platzhalter, aus dem Wagen):** ab Stufe 2 und nur, wenn eine Einheit dich in den letzten 60 Spielsekunden erkannt hat; die zwei nächsten Einheiten bis 30 m ohne Wand; erst einen Takt zielen; Streife und Sperre 1,5 s / 0,4 / 15 Punkte, SEK 1,0 s / 0,5 / 20; nie ins Auto, nie auf einen Gesperrten. Quelle: „ab Stufe 2 Pistole“ (`re3-studie.md` 8), 30 m Pistole GTA 3; Rest **A** (schwächer als der Spieler, damit Flucht möglich bleibt – `erfahrungen.md` 5).
- **Probe:** zwei Sprungpunkte „Test: Reaktionen – Markt (Zeugen, Panik, Meldung)“ und „Test: Reaktionen – Kiosk (Polizei schießt ab Stufe 2)“; Zettel „Reaktionen (Probe)“, Knöpfe „Fahndung auf Stufe 2“, „nächste Streife hierher“, „Fahndung beenden“.
- **Offen (Fragen an den Projektinhaber):** Polizisten zu Fuß mit eigener Figur und Aussteigen; Schüsse ins Auto; Stärke der Polizei (Trefferchance, Schaden, wie viele zugleich).
- **Gegenproben nach dem vollen Lauf:** 14 grüne Zeilen bekamen neue Fälle in R7 (Befund 13 neu gefasst, Tötung allein, Hülle um NPC II, Einheit ohne Lage, gleicher Abstand, Treffer-Zähler, Tod in der Runde, Zustand, Probelauf); bei gleichem Abstand zählt jetzt ein Spielraum von 1 µm (Kern). Danach 152 von 152.

## Lauf 4 – Paket C5 Crews und Reviere (29.11.2026, ab 13:00; Auftrag 2026-11-29-1315-ausbau-c; Bauzettel `bauzettel-crews-ab.md` Fassung 2)
Alle: **entschieden nach Vorschlag, 27.–29.11., kippbar.** Zahlen mit Herkunft im Bauzettel Abschnitt 4, Befunde des zweiten Prüfers in Abschnitt 6.
- **Zwei Crews, Namen Platzhalter:** `[Crew Meile]` (Reviere Hafenvorstadt mit der Meile, Platte Ost) und `[Crew Hafen]` (Hafen West, Stadthafen); die Brache gehört keiner. Quelle: `entscheidungen.md` (11.11., zwei Crews), Texte der Viertel in `lage.json`.
- **Reviere als ganze Viertel** (kein Block-Besitz, kein Erobern). Grund: ohne Sprühen gibt es noch keinen Weg, Blöcke zu wechseln; Viertel liegen fertig in den Daten.
- **Mitglieder:** jeder zehnte Läufer, der im Revier zuerst gesehen wird; keine Alten, keine Benannten; jeder zweite bewaffnet; Bandenprofil Angst 20 / Jähzorn 65 / Gesetz 10 (GTA 3). **A** außer dem Profil.
- **Respekt je Crew** −100 … +100, Start 0 („ignorieren den Spieler zuerst“): schlagen −5, anschießen −10, stirbt es dazu −15; die andere Crew +1 / +2 / +3; Schüsse im Revier −2; zurück zur 0 mit 2 Punkten je Spielstunde in ganzen Punkten. **A**.
- **Haltung:** ab −20 feindlich im eigenen Revier (sehen bis 25 m), ab −50 Krieg (Waffen); ab +20 „mag dich“ noch ohne Folgen. **A**.
- **Vergeltung:** wer ein Mitglied schlägt oder anschießt, wird von dessen Crew bis 20 m um das Opfer 60 s lang angegriffen – überall, auch bei Respekt 0; das Opfer selbst wehrt sich im Nahkampf. Quelle: `re3-studie.md` 7.2, 12–13 („Banden rufen ihre Leute“).
- **Angriff:** höchstens vier zugleich, die nächsten; Faust 1,5 m / 1,2 s / 8; Pistole 30 m / 1,5 s / 0,3 / 15 (schwächer als die Polizei); erst ausholen bzw. zielen; nicht ins Auto, nicht auf einen Gesperrten. Quelle: `erfahrungen.md` 5 [W] (höchstens 4); Rest **A**.
- **Bullen:** Fahndung offen und eine Einheit bis 40 m: der Angreifer flieht 60 s. Quelle: `erfahrungen.md` 5 [W].
- **Crew-Schüsse** melden die Art `gefahr` (Leute fliehen, keine Tat, keine Fahndung); Mitglieder fliehen nicht vor den Schüssen der eigenen Crew. Grund: keine Änderung an NPC I nötig.
- **Probe:** zwei Sprungpunkte „Test: Crews – Meile (Revier der [Crew Meile])“ und „Test: Crews – Hafenkneipe (Revier der [Crew Hafen])“; Zettel „Crews (Probe)“, Knöpfe Respekt −60 / 0 je Crew, „zum nächsten Mitglied“.
- **Offen (Fragen an den Projektinhaber):** Sprühen und Blöcke erobern; Namen, Farben, Bosse; ob Crew-Mitglieder im Bild erkennbar sein sollen (Motor); wie nah ein Angreifer ohne Waffe kommt; Schutzgeld und Aufträge der Crews.

## Lauf 4 – Paket C6 Szenen am Straßenrand (29.11.2026, ab 14:46; Auftrag 2026-11-29-1446-ausbau-c; Bauzettel `bauzettel-szenen-ab.md` Fassung 2)
Alle: **entschieden nach Vorschlag, 27.–29.11., kippbar.**
- **Zwei Szenen:** Prügelei und Handtaschenraub unter Leuten; Unfall bleibt bei Spur B (B4), Deal bei Spur A (A6). Quelle: `erfahrungen.md` 12.
- **Takt:** eine Szene je Spielstunde (120 echte s) in der Blase bis 80 m, höchstens eine zugleich, je zur Hälfte. **A**.
- **Paar** höchstens 3 m, freie Sicht, keine Alten, nicht auf der Fahrbahn, niemand in einer Reaktion, im Kampf, im Gespräch (Leute II) oder im Crew-Angriff. **A**.
- **Prügelei:** 30 s stehen, Streit alle 5 s (NPC I: gaffen, einmischen, weggehen); der Ängstlichere flieht danach. Quelle: `re3-studie.md` 7.2 (Angst gegen Jähzorn).
- **Raub:** nur Kriminelle rauben; Panik am Opfer, beide rennen auseinander. Quelle: `re3-studie.md` 7.2.
- **Ohne Polizei, Zeugen, Geld, Schaden** unter Leuten (Platzhalter). Grund: Polizei I, Nahkampf und Geld rechnen heute nur mit dem Spieler; Änderung dort wäre ein eigenes Paket.
- **Der Spieler stört:** Treffer an einem Beteiligten beendet die Szene; danach gilt alles wie bei jeder Tat. **A**.
- **Probe:** zwei Sprungpunkte „Test: Szenen – Markt (Prügelei und Raub unter Leuten)“ und „Test: Szenen – Meile (dazwischengehen)“; Zettel „Szenen (Probe)“, Knöpfe „Prügelei hier“, „Handtaschenraub hier“.
- **Offen (Fragen):** Polizei und Zeugen für Taten unter Leuten; Geld des Opfers (mit Spur A); ob NPC I Beteiligte einer Szene ganz ausnehmen soll (Änderung an `npc.js`).

## C8 Inventar und Ausrüstung (Lauf 6, 29.11.2026; Bauzettel `bauzettel-inventar-ab.md`) – alle: entschieden nach Vorschlag, 27.–29.11., kippbar
- **Dinge:** Brecheisen 28 DM, Bolzenschneider 65 DM, Seil 19 DM, Sturmhaube 12 DM, Tasche 35 DM (alle `daten/preise.json` → baumarkt); Bohrmaschine 129 DM und Handschuhe 8 DM **A** (kein Beleg für 1996 gefunden). Gewichte **A**. Bezeichnungen sind Gattungen, keine Namen oder Marken.
- **Plätze 4, mit Tasche 8; 30 kg; Tempo ab 10 kg bis 0,6 bei 30 kg.** Grund: „große Beute macht langsamer“ (Wunsch 29.11.), Maßstab GTA. **A**.
- **Waffen zählen nur beim Gewicht** (bleiben in Polizei II, eine Wahrheit; `schuss.js` unverändert, Waffenkauf ohne Platzprüfung). Grund: Waffen trägt man in GTA am Körper; sonst bräche C3.
- **Läden:** Baumarkt alles; Elektro nur Bohrmaschine; Hehler (Pfandhaus) Werkzeug, Sturmhaube, Tasche für 60 %, schwarz; Waffenhändler aus C3 Sturmhaube und Handschuhe. Normale Läden: Geld in die Kasse; unter der Hand: nach auswärts (wie C3). **A**.
- **Baumarkt ohne Tür im Gehwegnetz:** Eingang = nächster Punkt des Gehwegnetzes. Grund: Daten (`npc-daten.json`).
- **Ablagen:** Unterschlüpfe von Polizei II (S1, S2) und eigene Wohnungen über den Haken `wohnungen()` (Spur A); je 40 Stück, ohne Gewichtsgrenze. **A**.
- **Festnahme** zieht alles Getragene ein (Haken `taschen` in `polizei2.js`, AUSBAU-C); **Tod** nimmt alles Getragene; Abgelegtes bleibt. Grund: `gamedesign-1125.md` (Festnahme zieht das Platzhalter-Inventar ein), C1 (Tod nimmt Waffen und Ware).
- **Verdächtig:** Sturmhaube auf oder großes Werkzeug ohne Tasche; Ereignis `verdaechtig` sofort und alle 30 echte s; Art in NPC I (Klasse verbrechen, Schwere 1, sehen 20 m, hören 0). Quelle: GTA V „sichtbare Waffe“ (`verbindungen.md` 1); Zahlen **A**.
- **Fassung 2 (zweiter Prüfer, 29.11.):** Sturmhaube = Art `vermummt` (Polizei I Schwere 1, Beschreibung „vermummt“), Werkzeug = `verdaechtig` (Polizei I Schwere 0), alle 60 s; zwei große Dinge ohne Tasche; Ware 0,5 kg je Einheit; Schusswaffen nur bis 30 kg; drinnen im Unterschlupf ablegen. Grund: Befunde 1–9 des zweiten Prüfers (`bauzettel-inventar-ab.md` Abschnitt 6). **A**.
- **Fassung 3 – vom Projektinhaber entschieden, 29.11. (Fragerunde zu Überfällen, 17:1x–17:5x):** Beute erst ab großer Beute: unter 5 000 DM Wert zählt ein Beutestück weder beim Platz noch beim Gewicht; ab 5 000 DM braucht es eine Tasche (ohne Tasche abgelehnt: `braucht_tasche`), es belegt einen Platz und wiegt. Tresorbohrer und Sprengmittel nur als Platzhalter-Gegenstände, nicht kaufbar (Bezug „Spezialhändler über Kontakte – ruht mit den Heists“). Schnittstelle `beschreibung()` für die Zeugen-Beschreibung von Spur A. Die Grenze 5 000 DM: Wortlaut „ab etwa 5 000 DM“; genau 5 000,00 DM gilt als groß (**A** an der Grenze).

## C6 Szenen Fassung 3 – Abstimmung nach Messung (Lauf 7, 29.11.2026; Bauzettel `bauzettel-szenen-ab.md` Abschnitt 6a) – entschieden nach Vorschlag, 27.–29.11., kippbar
- **Ort bis 100 m statt 80 m.** Grund: Langlauf-Messung an der Meile (Lauf 6: 0,50 Szenen je Spielstunde, jeder zweite Takt ohne Paar); Suchlauf über REGELN-Zahlen (Mittel über drei Saaten): Ort 100 m 0,73 Szenen/Spielstunde und 0,27 Takte ohne Paar (Ziel 0,7–1,0 und unter 0,3); kleinste Änderung im Ziel, Paar bleibt 3 m (Befund 5 des zweiten Prüfers), bleibt in der Blase der Läufer (bis 110 m, `fuss.js`). Quelle: `art/karte3/c-langlauf-vorher.txt`, Suchlauf in Abschnitt 6a. **A**.
- **Probe-Text:** „bis 3 m auseinander“ (stand noch „8 m“ aus Fassung 1) und „bis 100 m von dir“.
- **Messung Raub:** Ziel „Anteil Raub 0,3–0,7“ nur noch nachts (Fall A2, 23 Uhr); mittags „Frage“, weil die Belegung an der Meile mittags fast keine Kriminellen hat (Stichprobe 0 von 785). Gemessen nachher (Saat 7): mittags 1,00 Szenen je Spielstunde, 0,00 ohne Paar; nachts 0,60, 0,40, Raub 0,17. Grund: Daten statt Schluss aus der Regel (F35).

## Antworten des Projektinhabers auf die Fragerunde (29.11.2026, 21:3x, im Chat von Lauf 7) – vom Projektinhaber entschieden, 29.11.
Nicht mehr gebaut (Stopp 21:30); gilt für den nächsten Bau der Spur C bzw. beim Zusammenführen.
- **Szenen-Ort:** „100 m lassen“ – Beteiligte bis 100 m vom Spieler bleiben (Fassung 3, Frage 12 Teil 1 erledigt).
- **Raub:** „Krimineller sucht Opfer“ – ein Krimineller in der Nähe sucht sich ein Opfer, statt auf ein zufälliges Paar mit Kriminellem zu warten; nachts deutlich mehr Raub, tagsüber weiter selten nach der Belegung (Frage 12 Teil 2). Zu bauen: Auswahl in `szenen.js` (Prüfung zuerst, Ziel A2 nachts Anteil Raub 0,3–0,7).
- **Crews:** „Etwas schwächer“ – feindlich (−30) eher 45–60 echte s bis tot, Krieg (−60) rund 30 s, wenn der Spieler sich nicht wehrt (Frage 5). Zu bauen: REGELN der Crews nach Messung `mess_c_langlauf.cjs` Fälle B/C.
- **Sturmhaube / vor der Fahndung** (Wortlaut): „Wir brauchen ein Leben vor Fahndung Stufe 1, sowas wie „Ermittlung“. Wer sturmhabe aufzieht, sich aber nicht verdächtig verhält sollte kein Problem bekommen, weißt?“ – Lesart (Vorschlag, mit dem Projektinhaber abzustimmen): eine Stufe **„Ermittlung“ vor Fahndung Stufe 1** – Meldungen und Beobachtungen (vermummt gesehen, Werkzeug, Beschreibung) sammeln sich als Verdacht/Ermittlung, ohne dass Streifen jagen; erst eine Tat oder verdächtiges Verhalten (z. B. vermummt in einen Laden, rennen nach einem Lärm, Werkzeug an einer Tür) macht daraus Fahndung. Sturmhaube allein, ohne verdächtiges Verhalten: kein Problem (keine Punkte, keine Meldung). Betrifft Polizei I (`polizei.js`, Spur des Zusammenführens) und C8 (`inventar.js`: `vermummt` dann nur noch Hinweis für Zeugen); eigener Bauzettel mit Verbindungsplan nötig.

## Fragerunde „Ermittlung“ (29.11.2026, 21:4x, im Chat von Lauf 7) – vom Projektinhaber entschieden, 29.11.
Bestätigt: Lesart „Ermittlung vor Fahndung Stufe 1“ („Stimmt“). Nicht gebaut (nach dem Stopp); eigener Bauzettel mit Verbindungsplan (Polizei I, Polizei II, NPC I, C8 Inventar, C3 Schuss).
- **Verdächtiges Verhalten** (macht aus einer Beobachtung Ermittlung bzw. Fahndung): vermummt in einen offenen Laden, eine Bank oder Post gehen oder davor warten; Werkzeug (Brecheisen, Bolzenschneider, Bohrer) an einer fremden Tür, einem Schloss oder Auto benutzen; Waffe sichtbar in der Hand (wie GTA V „sichtbare Waffe“). Nicht gewählt: Wegrennen nach Lärm. Sturmhaube oder Werkzeug allein, ohne dieses Verhalten: kein Problem.
- **Polizei während der Ermittlung:** „Mischung aus deinem Vorschlag 1 und 3“ – eine Streife fährt zum gemeldeten Ort und schaut sich um; trifft sie den Spieler nach der Beschreibung, spricht sie ihn an und kontrolliert ihn (Taschen); bei verdächtigem Verhalten oder Gefundenem wird es Stufe 1 oder Festnahme, sonst passiert nichts.
- **Verfall:** „Einige Spielstunden“ ohne neue Hinweise; neue Hinweise verlängern.
- **Anzeige:** dezent sichtbar – eigenes Zeichen vor den Sternen (Design vom Projektinhaber, bis dahin Platzhalter).
- **Zweite Runde (29.11., 21:5x):**
  - **Fund bei der Kontrolle nach Art:** Werkzeug und Sturmhaube nur Hinweis in der Akte (legal zu kaufen); Schusswaffe, Ware, große Beute: Festnahme bzw. Stufe 1, wenn man flieht.
  - **Entziehen:** „Beides. Man sollte bevor es zu irgendwas kommt aber einfach den Ort verlassen können und der Gefahr entgehen“ – Weglaufen oder Wegfahren aus einer laufenden Kontrolle gibt Stufe 1; Bestechen geht mit Risiko (wie bei Zeugen, NPC II); **vorher** (Streife noch unterwegs oder sucht nur) kann man einfach den Ort verlassen, ohne Folgen.
  - **Dauer:** 3 Spielstunden ohne neue Hinweise (rund 6 echte Minuten).
  - **Sturmhaube hilft teilweise:** wer nur vermummt gesehen wurde, ist nach dem Abnehmen nur über Statur und Kleidung erkennbar; Kleidung wechseln plus Sturmhaube ab macht schwer erkennbar (passt zu „Maske hilft nur teilweise“, Fragerunde Überfälle 29.11.).

## Lauf 8 (29.11.2026, ab 21:27): C8 Fassung 4, Szenen Fassung 4, Crews Fassung 3 – nach dem zweiten Prüfer über C8 Fassung 3 und den Antworten des Projektinhabers oben
- **C8 – Sturmhaube allein bringt keine Fahndung** (Polizei I Schwere `vermummt` 0 statt 1) – **vom Projektinhaber entschieden, 29.11.** („Wer sturmhabe aufzieht, sich aber nicht verdächtig verhält sollte kein Problem bekommen“). Die Stufe „Ermittlung“ selbst ist nicht gebaut (eigener Bauzettel).
- **C8 – Beschreibung mit Sturmhaube behält die Kleidung** und sagt `vermummt: true` dazu – **vom Projektinhaber entschieden, 29.11.** („nach dem Abnehmen nur über Statur und Kleidung erkennbar“); vorher ersetzte „vermummt“ die Kleidung (zweiter Prüfer, Befund 3).
- **C8 – Grenze 5 000 DM für die Summe der getragenen Beute** statt je Stück; mit der großen zählt auch die kleine. Grund: zweiter Prüfer, Befund 1 (20 Ringe zu 4 999,99 DM ohne Tasche); Wortlaut „ab etwa 5 000 DM braucht es eine Tasche“. Entschieden nach Vorschlag, 27.–30.11., kippbar.
- **C8 – ein Beutestück über 2 kg ist nie kleine Beute** (Tasche, Platz, Gewicht). Grund: Befund 2 (500 kg „klein“ ohne Last). **A** (passt in eine Jackentasche). Entschieden nach Vorschlag, 27.–30.11., kippbar.
- **C8 – Tresorbohrer 35 kg** (über 30 kg: nicht zu tragen; Bezug „abholen mit dem Transportauto“). Grund: Befund 4 und Wortlaut „Transportauto für die Werkzeuge organisieren“. **A**. Entschieden nach Vorschlag, 27.–30.11., kippbar.
- **C8 – Handschuhe gelten als angezogen, solange man sie trägt**; `beschreibung()` im Auto ohne Werkzeug und Tasche, mit `im_auto`. Grund: Befunde 5 und 6; Platzhalter ohne An- und Ausziehen. **A**. Entschieden nach Vorschlag, 27.–30.11., kippbar.
- **C6 – Szenen Fassung 4: der Kriminelle sucht sich ein Opfer** – **vom Projektinhaber entschieden, 29.11.** („Krimineller sucht Opfer“). Umsetzung entschieden nach Vorschlag, 27.–30.11., kippbar: Raub mit einem Opfer bis **10 m** (`opfer_m`, statt Paar bis 3 m; die Prügelei bleibt bei 3 m), und findet sich für eine Prügelei kein Paar, wird es ein Raub, wenn ein Krimineller ein Opfer hat. Suchlauf (Bauzettel Szenen Abschnitt 6b): nachts mit 10 m und „Raub statt Prügelei“ 0,78 Szenen je Spielstunde, 0,22 ohne Paar, Anteil Raub 0,41 – alle im Ziel; mittags 0,77 / 0,23 / 0,13. 10 m **A** (ein paar Schritte, die der Täter heranrennt).
- **C5 – Crews Fassung 3: Faustschaden 3 statt 8** – Stärke **vom Projektinhaber entschieden, 29.11.** („Etwas schwächer“: feindlich 45–60 echte s bis tot, Krieg rund 30 s, wenn der Spieler sich nicht wehrt). Zahl entschieden nach Vorschlag, 27.–30.11., kippbar. Suchlauf (Saat 11 wie die Messung): heute 25 s / 20 s; Schaden 3: 50 s / 32 s; Schaden 4: 39 s / 31 s; Takt 2,4 s: 40 s / 31 s. Gewählt die eine Zahl, die beide Ziele trifft.

## Lauf 9 – Nachtlauf (30.11.2026, ab 01:24; Regel „Nachts weiterarbeiten“, Auftrag 2026-11-30-0124-ausbau-c): C9 Wurfwaffen (Bauzettel `bauzettel-wurfwaffen-ab.md` Fassung 2)
Alle: **nach Vorschlag, 30.11., kippbar** (Frage an den Projektinhaber, nach Vorschlag entschieden; Regel 30.11., 00:31). Zahlen mit Herkunft im Bauzettel Abschnitt 4, Befunde des zweiten Prüfers in Abschnitt 6.
- **Frage 2 „Wurf- und Sprengwaffen?“ – gebaut: Pfandflasche, Molli, Granate.** Nicht: Raketenwerfer, Flammenwerfer (Kriegsgerät, 1996 kaum zu bekommen; bräuchten Treffer an Autos – Spur B), Elektroschocker (später mit den Kampfstilen). Sprengmittel für Tresore bleiben bei den Heists. Grund: Wurfwaffen gehören zum GTA-Kampf; „[W] Pfandflasche wird geworfen“ (`erfahrungen.md` 6).
- **Pfandflasche = volle Bierflasche vom Späti und Getränkeladen, 1,50 DM** (`daten/wirtschaft.json` → `spaeti`), bis 15 m, 20 Punkte als Schlag am nächsten Stehenden bis 1 m, höchstens 6. Grund: Pfand zum Finden kommt mit Spur A (Fundsachen); 20 Punkte wie ein Schläger, fünf hauen um. **A**.
- **Molli 5 DM, Granate 150 DM nur unter der Hand** bei den Waffenhändlern aus C3 (bar, schwarz zuerst, nach auswärts). Quelle: `preise.json` → `muni` (je Packung zu 8 Stück), 1996 nicht belegt (Suche 30.11. ohne Zahl) – **A**.
- **Molli:** bis 15 m, direkt 25 bis 1 m, Feuer 2,5 m für 8 s, 10 je Sekunde; **wer Feuer fängt, brennt 3 s weiter** (GTA 3 bis V). **Granate:** bis 25 m, zündet 3 s nach dem Wurf, 100 bis 3 m, linear auf 0 bei 8 m. Beide auch am Spieler, nicht durch Wände, **nicht im Auto** (bis Spur B Autos und Insassen rechnet). **A**.
- **Ziel wie beim Schuss** (Kegel 10°, Wand, nicht tot), Wurf auf den Ort beim Wurf, Streuung bis 5 % der Weite, Flug 15 m/s, ohne Ziel 10 m geradeaus bis vor die Wand. **A**.
- **Explosion und Brand melden das Ereignis `schuss`** am Aufschlag – die Kampfreaktion (C4) macht daraus die Tat „Schüsse“, Crews (C5) und Leute reagieren wie auf Schüsse. Grund: kein bestehender Kern wird geändert; `npc.js` nennt `gefahr` schon „Platzhalter für Schuss und Explosion“. Dazu eigene Ereignisse `wurf`, `explosion`, `feuer` für spätere Systeme.
- **Eine Hand mit Nahkampf und Schuss; Besitz im Inventar von Polizei II, Stückzahl im Kern; Gewicht je Stück im Inventar C8, keine Plätze** (wie Schusswaffen). Festnahme und Tod nehmen sie.
- **Nicht in C9:** Wurfbogen, Kraft, Aussehen, Scherben, Ton, Feuer, das sich ausbreitet, Treffer an Autos und Polizei-Einheiten, Molli selbst bauen, leere Flaschen finden, Verdacht durch eine sichtbare Granate (kommt mit der Stufe „Ermittlung“).
- **Probe:** zwei Sprungpunkte „Test: Wurfwaffen – Späti an der Meile (Pfandflaschen kaufen und werfen)“ und „Test: Wurfwaffen – Hafenkneipe (Molli und Granate)“; Zettel „Wurfwaffen (Probe)“.

## Lauf 9/10 – Szenen Fassung 5 und 6 (30.11.2026; Bauzettel `bauzettel-szenen-ab.md` Abschnitte 6c, 6d; Auftrag 2026-11-30-0528-ausbau-c)
Alle: **nach Vorschlag, 30.11., kippbar** (Regel 30.11., 00:31).
- **Frage 12 Teil 3 „Täter sichtbar hingehen sehen?“ – ja (Fassung 5, Lauf 9):** beim Raub rennt der Täter (3,5 m/s, kleinste Flucht in NPC I) auf das Opfer zu und reißt die Tasche erst bis 2,0 m mit freier Sicht weg; nach 15 s ohne Zugriff ist das Opfer entwischt. Grund: zwei Leute 10 m auseinander rannten sonst plötzlich los, ohne dass man etwas sah. Zahlen **A** (Herkunft Bauzettel Abschnitt 4).
- **Fassung 6 (Lauf 10, nach dem zweiten Prüfer):** jede Reaktion ab Schwere 2 beendet den Anlauf („unterbrochen“, wie die Prügelei); **eine** Reaktion je Anlauf in NPC I (neu ausgerichtet wird ihr Ziel); **nie auf der Fahrbahn: Täter auf dem Übergang – unterbrochen, Opfer auf dem Übergang – „über die Straße entwischt“** (**A**); nach dem Abbruch geht der Täter auf derselben Kante in seine alte Richtung weiter. Grund: Befunde 5–9 des zweiten Prüfers; Verbindungsplan „eine Szene auf der Fahrbahn darf nie passieren“.

## Lauf 10 – C10 Ermittlung (30.11.2026; Bauzettel `bauzettel-ermittlung-ab.md` Fassung 2; Auftrag 2026-11-30-0637-ausbau-c)
Grundlage: die Antworten des Projektinhabers vom 29.11., 21:3x–21:5x (oben). Was offen blieb: **nach Vorschlag, 30.11., kippbar** (Regel 30.11., 00:31).
- **Ermittlung als eigener Kern** `src/k3/ermittlung.js` vor Polizei I: verdächtiges Verhalten wird als neue Art (NPC I, Block AUSBAU-C) gemeldet wie jede Tat; Polizei I zählt 0 Punkte (Block AUSBAU-C), die Ermittlung macht daraus einen Hinweis. Grund: kein bestehender Kern außer zwei kleinen Blöcken wird geändert.
- **„davor warten“ = stehen (bis 0,5 m/s) 3 s bis 8 m vor einem offenen Laden mit Kundschaft** (nicht Lager, Spedition, Bootswerft; Bank, Post, Kneipe, Amt ja). „Hineingehen“ nur als Schnittstelle (keine Innenräume). Grund: zweiter Prüfer 1.5, 2.3, 2.4 – sonst wäre jeder, der vermummt an einer Ladenzeile vorbeigeht, verdächtig.
- **Waffe sichtbar in der Hand** = Schusswaffe oder Nahkampfwaffe (nicht die Faust) zu Fuß.
- **Zeuge meldet „vermummt“ statt des Verhaltens** (gemessen: er sieht zuerst die Sturmhaube): zählt als Hinweis, wenn das Verhalten bis 60 echte s und 8 m davon gemeldet wurde; je Melder und Szene ein Hinweis.
- **Eine Streife je Ermittlung, 60 s umschauen, höchstens 60 s anfahren**, 10 s ohne Sicht verloren (wie Polizei II); ein abgesuchter Ort bekommt erst mit einem neuen Hinweis wieder eine Streife.
- **Kontrolle:** Beamte steigen aus (3 m/s, bis 30 m wie Polizei II), bis 8 m, 10 s; über 15 m weg, wegfahren (Auto ab 1 m/s), hineingehen oder als Fahrgast einsteigen: Stufe 1; **verdächtiges Verhalten in der Kontrolle: Stufe 1** (Wortlaut „bei verdächtigem Verhalten … Stufe 1“).
- **Fund:** Schusswaffe, Ware, große Beute (wie C8) – Festnahme ohne Fahndung (Kaution Stufe 1); **Messer, Schläger** wie Werkzeug und Sturmhaube nur Hinweis (Wortlaut nennt nur die Schusswaffe).
- **Sturmhaube hilft teilweise:** umgezogen und ohne Sturmhaube nicht erkannt; Statur gibt es im Spiel noch nicht.
- **Anzeige:** Platzhalter `[E]` vor den Sternen im Zettel der Probe (Design vom Projektinhaber).
- **Nicht gebaut:** Bestechen in der Kontrolle (braucht die Bestechung aus NPC II mit Risiko), Werkzeug an Türen, Polizisten zu Fuß als Figuren, Autos durchsuchen, Täterprofil (Spur A).
- **Fassung 3 (nach dem zweiten Prüfer über Fassung 2):** Verdacht in der Kontrolle nur, wenn die Streife ihn sieht; vor dem Laden erst nach 3 s neuem Stehen in der Kontrolle (Zeit, die Sturmhaube abzusetzen), eine Waffe in der Hand sofort; Hinfahren höchstens 180 s; ohne Tempo der Figur gilt „stehen“; die letzte Beschreibung gilt. **A**, kippbar.
- **Offen zum Kippen:** „Sturmhaube allein … keine Meldung“ – das Inventar (C8) lässt Zeugen „vermummt“ weiter melden (0 Punkte); Vorschlag für später: Klasse der Arten „vermummt“ und „verdaechtig“ in NPC I auf „auffällig“ (Leute schauen, niemand meldet).
