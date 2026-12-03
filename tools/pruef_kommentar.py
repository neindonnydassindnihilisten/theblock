# THE BLOCK – Prüfung: Code, der in einem Zeilenkommentar verschwunden ist (F82 b, F83 a, F84; 03.12.2026).
# Geprüft werden nur Kommentare hinter Code in derselben Zeile. Beim Einfügen per Skript landete dreimal Code hinter einem `//` in derselben Zeile und lief nie. Dieser Prüfer sucht Zeilenkommentare,
# in denen Anweisungen stehen (Zuweisung mit Semikolon, Aufruf mit Semikolon, Schlüsselwörter wie const/let/await/return).
# Aufruf: python3 tools/pruef_kommentar.py <datei.js|.cjs|.html> …   Rückgabewert 1 bei Funden.
import re, sys
MUSTER = re.compile(r'(\b(const|let|await|return)\b[^;]*;|\b[\w.\[\]]+\s*=\s*[^=;]+;|\b[\w.]+\([^()]*\)\s*;)')
fund = 0
for pfad in sys.argv[1:]:
    for nr, z in enumerate(open(pfad, encoding='utf-8'), 1):
        # nur // außerhalb von Zeichenketten (grob: vor dem // eine gerade Zahl von ' und ")
        for m in re.finditer(r'//', z):
            vor = z[:m.start()]
            if not vor.strip(): break                       # ganze Kommentarzeile: kein Einfügefehler
            if vor.count("'") % 2 or vor.count('"') % 2 or vor.count('`') % 2 or vor.endswith(':'): continue
            rest = z[m.end():]
            if MUSTER.search(rest): print('%s:%d: Code im Kommentar? %s' % (pfad, nr, rest.strip()[:140])); fund += 1
            break
print('ok – kein Code in Zeilenkommentaren' if not fund else '%d Verdacht(e)' % fund)
sys.exit(1 if fund else 0)
