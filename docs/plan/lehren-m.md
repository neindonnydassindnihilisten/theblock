# Lehren Strang M

- **LM1 (M0, 09.12.2026, 02:19):** Ein Prüfwerkzeug selbst prüfen, bevor man seinen Zahlen glaubt: die „Gegenproben-Läufe“ starteten nur die Listen (Daten, rc 0 in 0 s), und vier Browser-Tests ohne „-welt“ liefen auf der alten Datei (F87). Erkennbar an 0 Sekunden Laufzeit und fehlender Datei-Angabe. Regel: jede Art im Prüfstand mit einem Lauf von Hand gegenprüfen (Dauer, Befehl, Datei).
- **LM2 (M0, 09.12.2026, 02:19):** Im flachen Klon brechen Wächter mit alten Commits ab oder melden Kerne als geändert (F78). Erst vertiefen (blob:none), dann lesen.
- **LM3 (M0, 09.12.2026, 02:19):** Tests, die den Arbeitsstand lesen, nicht ändern, während ein Hintergrundlauf sie noch braucht – geänderte Fassungen erst nach dem Ausgangswert einsetzen.
- **LM4 (M1a, 09.12.2026, 03:05):** Der Kern `aktionen.js` war vor der Prüfung entworfen. Er wurde beiseitegelegt, die Prüfung geschrieben und der Ausgangswert ohne Kern genommen (0 von 7), dann zurückgelegt. Regel 14 heißt: Prüfung zuerst – auch beim Entwurf nicht vorgreifen.
- **LM5 (M1a, 09.12.2026, 03:05):** Den Messpunkt des Kerns übernehmen, nicht die Ladenmitte: der zweite Prüfer fand fünf Zeilen, die von einem anderen Punkt maßen als ihr Kern (Kleidung, Werkstatt, Händler, Tuner, Hehler). Die Grenzprüfung A4 fragt jetzt den Kern direkt am Rand.
- **LM6 (M1a, 09.12.2026, 03:05):** Eine Handlung verschmutzt den Zustand für die nächste (Geld, Gewahrsam, drinnen). Jede Randprüfung bekommt eine frische Welt; sonst wird eine falsche Ursache gemessen.
- **LM7 (M1a, 09.12.2026, 03:05):** Gegenproben-Stellen veralten mit jedem Umbau des Kerns (zwei Stellen fehlten nach der Überarbeitung). Vor dem Gegenprobenlauf jede Stelle auf „genau einmal“ prüfen – das Werkzeug tut es, aber erst beim Lauf.
