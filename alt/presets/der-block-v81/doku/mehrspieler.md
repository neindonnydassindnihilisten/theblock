# THE BLOCK – Mehrspieler und Zukunftsfestigkeit (Fassung 2, 11.11.2026, 23:40)

Fassung 2: an den Gesamtplan Fassung 3 angepasst (PC zuerst, neuer Motor, Kacheln, 900 benannte Personen, Einrichten). Die zehn Regeln sind unverändert. Gehört zum Gesamtplan (`the-block-gesamtplan.md`, Phase 11). Hier steht, was jedes neue System von Anfang an einhalten muss, damit Mehrspieler, Speichern, Handy und weitere Viertel später wenig kosten.

## 1. Entscheidungen des Projektinhabers (11.11.)

| Frage | Entscheidung |
|---|---|
| Wie viele Spieler | **Erst 4**, später gern mehr. |
| Zusammen oder gegeneinander | **Beides, zuerst zusammen.** Gegeneinander soll nachrüstbar sein. |
| Bleibt die Welt bestehen | **Nein, vorerst hängt die Welt am Gastgeber.** |
| Plattform | **PC zuerst** (Entscheidung 19:12). Handy später. |

## 2. Was das bedeutet

- **Mehr als 4 Spieler** ist nachrüstbar. Die Grenze kommt heute aus zwei Dingen: der Übertragung über den Dienst von claude.ai (wenige Kilobyte) und dem Rechner des Gastgebers. Mit eigenem Server sind 8 bis 16 realistisch. Voraussetzung sind die Punkte 2, 3, 4, 6 und 9 unten.
- **Gegeneinander unter Freunden** gibt es heute schon (verschiedene Crews) und bleibt möglich.
- **Faires Gegeneinander mit Fremden** ist nicht ohne Weiteres nachrüstbar. Zwei Schwächen: Der Gastgeber hat keine Verzögerung, und jeder Spieler bestimmt heute die eigene Figur selbst (leicht zu schummeln). Dafür braucht es einen neutralen Server, der alles rechnet. Das wird durch die Punkte 1, 7 und 10 vorbereitet.
- **Dauerhafte Welt** bleibt offen: Wenn der Gastgeber die Welt speichern kann (Punkt 8), kann später auch ein Server sie halten.

## 3. Die zehn Regeln für jedes neue System

1. **Simulation und Darstellung trennen.** Die Simulation bekommt Befehle und liefert Zustand. Zeichnen, Ton und Eingabe hängen außen dran.
2. **Auf Schienen beschreiben.** Auto = Spur, Stelle, Tempo. Person = Weg, Stelle, Ziel. Keine freie Lage, wo es nicht nötig ist.
3. **Fester Zufall, fester Takt.** Die ferne Stufe entsteht aus Uhrzeit, Person und festem Zufall und wird nicht übertragen. Übertragen wird nur, was vom Plan abweicht.
4. **Ereignisse sind die Einheit der Übertragung.** Der Ereignis-Kanal ist zugleich das, was durchs Netz geht.
5. **Feste Nummern** für jede Person, jedes Auto, jeden Platz und jede Spur, bei allen gleich und nach dem Laden gleich.
6. **Stufen und Kacheln je Spieler.** Nah, mittel und fern gelten für mehrere Spieler; die Kontingente werden geteilt. Geladen sind die 3 × 3 Kacheln um jeden Spieler; die Lastgrenze (400 Häuser je 3 × 3) gilt je Spieler.
7. **Wer entscheidet, ist eine Einstellung.** Heute: Gastgeber für die Welt, jeder Spieler für die eigene Figur und das eigene Auto. Später umstellbar auf „der Server entscheidet alles". Kein System darf fest davon ausgehen, dass der Spieler seine Figur selbst bestimmt.
8. **Speichern und Übertragen sind dieselbe Sache.** Eine Art, den Zustand aufzuschreiben, für beides.
9. **Netz-Schicht austauschbar.** Die Simulation weiß nicht, worüber sie sendet.
10. **Test:** Zwei Simulationen ohne Bild mit denselben Befehlen haben nach 10 Minuten dieselbe Prüfsumme.

## 4. Was heute dagegen verstößt (beim Bau der Grundbausteine beheben)
- `Math.random` an vielen Stellen statt festem Zufall.
- Simulation greift auf Zeichnen und Eingabe zu (z. B. `Render.view` bestimmt, wo Leute entstehen).
- Autos und Leute haben keine festen Nummern über das Laden hinweg.
- Mehrspieler-Code kennt nur den Dienst von claude.ai.
- Kein Prüfsummen-Test.

Behoben wird das mit dem neuen Motor (Phase 2) und den Grundbausteinen (Phase 3), nicht mehr im alten Code.

## 4b. Was neu dazugehört
- **Besitz und Einrichtung** (Möbel, Wände, Böden je Immobilie) haben feste Nummern und gehören zum gespeicherten und übertragenen Zustand.
- **900 benannte Personen** entstehen aus festem Zufall und Schablonen; übertragen wird nur, was abweicht (Regel 3).
- **Karten-Presets:** Jede Karte hat Namen und Prüfsumme; alle Mitspieler müssen dieselbe haben.

## 5. Offen
- Ab wann ein eigener Server gebaut wird (nötig für mehr als 4 Spieler, faires Gegeneinander, Steam und Handy).
- Ob Mitspieler die Bevölkerung mit Namen und Erinnerung teilen oder nur der Gastgeber sie „besitzt".
