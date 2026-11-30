// THE BLOCK – Wächter „Gegenproben finden ihre Stelle“ (Spur B, Lauf 15, 30.11.2026, Auftrag 2026-11-30-0557-ausbau-b; Lehre LB45).
// Befund Lauf 15: Gegenproben, deren Stelle eine spätere Änderung entfernt oder verdoppelt hat, zählen still nicht („Stelle nicht gefunden“) – C07–C09 und A09/A10 (k3-verkehr-b1,
// seit B1g), M76 (k3-autoklau, seit B9), Q13 (k3-gesamt, seit B8). Jede Gegenprobe ersetzt Text, der genau einmal im Kern stehen muss (so prüfen es die Tests selbst).
// Diese Prüfung liest jede Liste test/k3-*-mutationen.cjs im Format [name, datei, von, nach, …] mit datei unter src/k3 und meldet jede Stelle, die nicht genau einmal vorkommt.
// Listen in anderem Format (Objekte, Pfade außerhalb src/k3) werden gezählt und genannt, nicht geprüft.
// Aufruf: node test/k3-gegenproben-stellen.cjs [--kerne <ordner>] [--alle]   (ohne --alle nur die Listen der Spur B, deren Prüfungen Spur B pflegt oder als Pflicht laufen lässt)
// Gegenprobe des Wächters: --selbsttest verdoppelt in einer Kopie eine Stelle und erwartet „rot“.
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..'), A_ = process.argv;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const SPUR_B = ['verkehr-b1', 'wagentypen', 'dynamik', 'verkehrsleute', 'polizeiwagen', 'autoklau', 'schaden', 'autohaendler', 'rennen', 'nebenspur', 'gegenrichtung', 'gesamt'];
const listen = fs.readdirSync(path.join(ROOT, 'test')).filter(f => /^k3-.*-mutationen\.cjs$/.test(f)).filter(f => A_.includes('--alle') || SPUR_B.includes(f.slice(3, -15)));
function pruefe(dir) {
  const fehler = [], nicht = []; let n = 0;
  for (const f of listen) { const M = require(path.join(ROOT, 'test', f));
    if (!Array.isArray(M)) { nicht.push(f + ' (kein Array)'); continue; }
    for (const m of M) { if (!Array.isArray(m) || typeof m[1] !== 'string' || !fs.existsSync(path.join(dir, m[1]))) { nicht.push(f + ': ' + String(Array.isArray(m) ? m[0] : '?').slice(0, 50)); continue; }
      const s = fs.readFileSync(path.join(dir, m[1]), 'utf8'); n++;
      for (const v of [].concat(m[2])) { const k = s.split(v).length - 1; if (k !== 1) fehler.push(f.slice(3, -15) + ' ' + String(m[0]).split(' ')[0] + ' (' + m[1] + ': ' + k + '-mal)'); } } }
  return { fehler, nicht, n };
}
if (A_.includes('--selbsttest')) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gst-')); for (const x of fs.readdirSync(DIR)) if (x.endsWith('.js')) fs.copyFileSync(path.join(DIR, x), path.join(d, x));
  const M = require(path.join(ROOT, 'test/k3-nebenspur-mutationen.cjs')), m = M[0], p = path.join(d, m[1]); fs.appendFileSync(p, '\n// ' + [].concat(m[2])[0] + '\n');
  const r = pruefe(d); console.log('Selbsttest (eine Stelle in einer Kopie verdoppelt): ' + (r.fehler.length ? 'rot – richtig (' + r.fehler[0] + ')' : 'GRÜN – FEHLER'));
  process.exit(r.fehler.length ? 0 : 1);
}
const r = pruefe(DIR);
console.log('=== Gegenproben finden ihre Stelle (test/k3-gegenproben-stellen.cjs) ===');
console.log('Listen: ' + listen.length + ', Gegenproben geprüft: ' + r.n + (r.nicht.length ? ', nicht prüfbar (anderes Format oder Datei außerhalb ' + path.relative(ROOT, DIR) + '): ' + r.nicht.length : ''));
if (r.n === 0) { console.log('ERGEBNIS: rot – keine Gegenprobe gelesen (leerer Fall)'); process.exit(1); }
console.log(r.fehler.length ? '  ✗ nicht genau einmal: ' + r.fehler.join('; ') : '  ✔ jede Stelle genau einmal');
console.log('ERGEBNIS: ' + (r.fehler.length ? 'rot (' + r.fehler.length + ')' : 'grün'));
process.exit(r.fehler.length ? 1 : 0);
