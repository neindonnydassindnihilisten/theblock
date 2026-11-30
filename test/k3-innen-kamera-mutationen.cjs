// THE BLOCK – Gegenproben zu test/k3-innen-kamera.cjs (Spur E, Nachtarbeit N4a). AUSBAU-E. Jede ändert den Kern an genau einer Stelle (Textersatz, F72: muss treffen), K1 muss rot werden.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-kam-'));
const FAELLE = [
  ['K1', 'nie heben (nah_ab 0)', k => k.replace('nah_ab: 0.9,', 'nah_ab: 0.0,')],
  ['K1', 'Decke nicht beachten', k => k.replace('let y = this.kameraY([x, kopf[1] + R.nah_hoch, z], fuss);', 'let y = kopf[1] + R.nah_hoch + 1.0;')],
  ['K1', 'zurück ohne Wände zu prüfen', k => k.replace('if (this.blockiert(kopf[0] + bx * s, kopf[2] + bz * s, 0.22)) break; t = s;', 't = s;')],
  ['K1', 'Ziel 3 m vor der Figur', k => k.replace('ziel: [kopf[0] - bx * vor, fuss + 1.3, kopf[2] - bz * vor]', 'ziel: [kopf[0] - bx * 3, fuss + 1.3, kopf[2] - bz * 3]')],
  ['K1', 'Türsturz nicht beachten', k => k.replace('frei = yy => !a.kw.some(', 'frei = yy => true || !a.kw.some(')],
  ['K1', 'kaum heben (0,1 m)', k => k.replace('nah_hoch: 1.3,', 'nah_hoch: 0.1,').replace('nah_luft: 0.5,', 'nah_luft: 0.05,')],
  ['K2', 'auch draußen heben', k => k.replace('if (!this.zust.raum) return null; const R = this.REGELN;\n      if (Math.hypot', 'const R = this.REGELN;\n      if (!this.zust.raum) return { eye: eye.slice(), ziel: kopf.slice() };\n      if (Math.hypot')],
];
let ok = 0; const aus = [];
FAELLE.forEach(([soll, name, f], i) => { const k = f(KERN); if (k === KERN) { aus.push('KAPUTT  ' + name + ': Ersatz trifft nicht'); return; }
  const d = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(d, k); let o = ''; try { o = execFileSync('node', [path.join(__dirname, 'k3-innen-kamera.cjs'), '--still', '--kern', d], { encoding: 'utf8' }); } catch (e) { o = String(e.stdout || ''); }
  const rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7)); if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name); } else aus.push('GRÜN!   ' + soll + ' ' + name + ' (rot: ' + rot.join(', ') + ')'); });
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot'; console.log(txt);
fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/kamera-gegenproben.txt'), '# Gegenproben test/k3-innen-kamera.cjs\n' + txt + '\n'); process.exit(ok === FAELLE.length ? 0 : 1);
