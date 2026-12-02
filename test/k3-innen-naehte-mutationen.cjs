// THE BLOCK – Gegenproben zu test/k3-innen-naehte.cjs (Spur E, Lauf 3, Befund 14). AUSBAU-E. Jede ändert den Kern an genau einer Stelle (Textersatz muss treffen, F72); die genannte Prüfung muss rot werden.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-naht-'));
const FAELLE = [
  ['B1', 'ohne Toleranz (Stand vor Lauf 3)', k => k.replace('naht_toleranz: 0.01,', 'naht_toleranz: 0.0,')],
  ['B3', 'Toleranz 5 cm (Empore wächst in den Luftraum)', k => k.replace('naht_toleranz: 0.01,', 'naht_toleranz: 0.05,')],
  ['B1', 'Toleranz nur an Treppen', k => k.replace('z >= b.b - E && z <= b.d + E && imPolyT(x, z, b.p, E)) best = b.y;', 'z >= b.b - E && z <= b.d + E && imPoly(x, z, b.p)) best = b.y;')],
  ['B3', 'Lauf 3, zweiter Prüfer Befund 7: Toleranz 2,5 cm', k => k.replace('naht_toleranz: 0.01,', 'naht_toleranz: 0.025,')],
  ['B2', 'Plattenrand 1 cm nach innen', k => k.replace('function imPolyT(x, z, P, e) { if (imPoly(x, z, P)) return true;', 'function imPolyT(x, z, P, e) { if (imPoly(x, z, P)) { for (let n = 0; n < P.length; n++) if (abst2(x, z, P[n], P[(n + 1) % P.length]) < 1e-4) return false; return true; }')],
];
let ok = 0; const aus = [];
FAELLE.forEach(([soll, name, f], i) => { const k = f(KERN); if (k === KERN) { aus.push('KAPUTT  ' + name + ': Ersatz trifft nicht'); return; }
  const d = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(d, k); let o = ''; try { o = execFileSync('node', [path.join(__dirname, 'k3-innen-naehte.cjs'), '--still', '--kern', d], { encoding: 'utf8' }); } catch (e) { o = String(e.stdout || ''); }
  const rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7)); if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); } else aus.push('GRÜN!   ' + soll + ' ' + name + ' (rot: ' + rot.join(', ') + ')'); });
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot'; console.log(txt);
fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/naehte-gegenproben.txt'), '# Gegenproben test/k3-innen-naehte.cjs\n' + txt + '\n'); process.exit(ok === FAELLE.length ? 0 : 1);
