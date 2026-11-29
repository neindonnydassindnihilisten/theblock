# Lehren Spur E (Innenräume) – LE1 …

Nummern LE statt F-Nummern (ausbau-1127.md, Regel 4). Jede Lehre: was passiert ist, warum, was daraus folgt.

- **LE1 – Kommentar am Zeilenende schluckte Code (29.11.2026, Lauf 1; selbst gefunden).** Beim Einfügen eines Kommentars hinter `const eye = …;` per Textersatz stand der folgende Befehl `eye[1] = W.kameraY(eye, y);` auf derselben Zeile hinter `//` – die Prüfung I6 rechnete ohne die Deckenregel und war rot, obwohl der Kern richtig war. Gleicher Grund wie F59/F80. **Folge:** Kommentare beim Textersatz immer auf eine eigene Zeile; nach jedem Ersatz die geänderte Zeile ansehen (`grep -n`), bevor eine rote Prüfung dem Kern zugeschrieben wird.
