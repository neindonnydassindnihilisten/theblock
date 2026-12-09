// THE BLOCK – schreibt die Liste der Handlungen aus der Tabelle der Aktionsschicht (src/k3/aktionen.js) nach docs/plan/aktionen-liste.md (Strang M, Paket M1a).
// Eine Wahrheit: die Liste ist die Tabelle im Kern. Aufruf: node tools/aktionen_liste.cjs [--pruef] (--pruef: nur vergleichen, Rückgabe 1 bei Abweichung)
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), AUS = path.join(ROOT, 'docs/plan/aktionen-liste.md');
const md = require(path.join(ROOT, 'src/k3/aktionen.js')).liste_md();
if (process.argv.includes('--pruef')) { const alt = fs.existsSync(AUS) ? fs.readFileSync(AUS, 'utf8') : ''; console.log(alt === md ? 'Liste aktuell' : 'Liste veraltet – node tools/aktionen_liste.cjs'); process.exit(alt === md ? 0 : 1); }
fs.writeFileSync(AUS, md); console.log('geschrieben: ' + path.relative(ROOT, AUS) + ' (' + md.split('\n').length + ' Zeilen)');
