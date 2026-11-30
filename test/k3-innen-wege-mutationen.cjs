// THE BLOCK – Gegenproben zu test/k3-innen-wege.cjs (Spur E, Nachtarbeit N5). AUSBAU-E. Jede ändert den Kern an genau einer Stelle (Textersatz muss treffen, F72); die genannte Prüfung muss rot werden.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-weg-'));
const FAELLE = [
  ['W2', 'Wände sperren nicht', k => k.replace('const sperrt = (x, z, y) => { for (const k of r.k) {', 'const sperrt = (x, z, y) => { for (const k of []) {')],
  ['W5', 'Stufe beliebig hoch (auf die Empore springen)', k => k.replace('if (b === null || b > ay + .6 || b < ay - 1.5) return null; return b; };', 'if (b === null) return null; return b; };')],
  ['W2', 'Glätten ohne Prüfung', k => k.replace('const yy = strecke(roh[i], roh[j]); if (yy !== null && Math.abs(yy - roh[j][2]) < .02) break;', 'break;')],
  ['W2', 'gerade Linie statt Weg', k => k.replace('      const out = [roh[0]]; let i = 0;', '      return [[von[0], von[1], y0], [nach[0], nach[1], nach[2]]]; const out = [roh[0]]; let i = 0;')],
  ['W3', 'Ziel bis 3 m daneben', k => k.replace('if (nahZiel(bx_, bz_) > (flaeche ? .7 : 1.5)', 'if (nahZiel(bx_, bz_) > (flaeche ? 3 : 1.5)').replace('if (d < (flaeche ? .6 : h * .75)', 'if (d < (flaeche ? 2.9 : h * .75)')],
  ['W4', 'Ziel im Leeren angenommen', k => k.replace('if (nahZiel(bx_, bz_) > (flaeche ? .7 : 1.5) || Math.abs(by_ - nach[2]) > .6) return null;', '')],
  ['W1', 'Diagonale ohne Eckprüfung und nur halbe Suche', k => k.replace('while (H.length && n++ < 400000)', 'while (H.length && n++ < 50)')],
];
let ok = 0; const aus = [];
FAELLE.forEach(([soll, name, f], i) => { const k = f(KERN); if (k === KERN) { aus.push('KAPUTT  ' + name + ': Ersatz trifft nicht'); return; }
  const d = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(d, k); let o = ''; try { o = execFileSync('node', [path.join(__dirname, 'k3-innen-wege.cjs'), '--still', '--kern', d], { encoding: 'utf8' }); } catch (e) { o = String(e.stdout || ''); }
  const rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7)); if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); } else aus.push('GRÜN!   ' + soll + ' ' + name + ' (rot: ' + rot.join(', ') + ')'); });
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot'; console.log(txt);
fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/wege-gegenproben.txt'), '# Gegenproben test/k3-innen-wege.cjs\n' + txt + '\n'); process.exit(ok === FAELLE.length ? 0 : 1);
