// THE BLOCK – Gegenproben zu test/k3-innen-kamera.cjs (Spur E, Nachtarbeit N4a). AUSBAU-E. Jede ändert den Kern an genau einer Stelle (Textersatz, F72: muss treffen), K1 muss rot werden.
// Lauf 3: „Zwischenstand hinter einer Wand nicht erkannt“ (kameraSieht aus) bleibt bisher grün – K4 (5052 Läufe, mit Prüfung der Seite) und K6/K6b (387 Sprünge) finden keinen Fall,
// den nicht schon der Neuanfang nach Sprung und Raumwechsel und kameraFern abfangen. Sie bleibt in der Liste und wird als grün gemeldet (Bauzettel 14.5, Schlussstand: offen).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-kam-'));
const FAELLE = [
  ['K1', 'nie heben (nah_ab 0)', k => k.replace('nah_ab: 0.9,', 'nah_ab: 0.0,')],
  ['K1', 'Decke nicht beachten', k => k.replace('let oben = kopf[1] + R.nah_hoch; if (a.decke) oben = Math.min(oben, a.decke.y0 - R.kamera_decke); if (a.huelle)', 'let oben = kopf[1] + R.nah_hoch + 1.0; if (false)')],
  ['K1', 'zurück ohne Wände zu prüfen', k => k.replace('if (this.blockiert(kopf[0] + bx * s, kopf[2] + bz * s, 0.22)) break; t = s;', 't = s;')],
  ['K1', 'Ziel 3 m vor der Figur', k => k.replace('ziel: [kopf[0] - bx * vor, fuss + 1.3, kopf[2] - bz * vor]', 'ziel: [kopf[0] - bx * 3, fuss + 1.3, kopf[2] - bz * 3]')],
  ['K1', 'Türsturz und Wände nicht beachten', k => k.replace('const koerperFern = (px, pz, py) => a.kw.every(', 'const koerperFern = (px, pz, py) => true || a.kw.every(')],
  ['K1', 'kaum heben (0,1 m)', k => k.replace('nah_hoch: 1.3,', 'nah_hoch: 0.1,').replace('nah_luft: 0.7,', 'nah_luft: 0.05,')],
  ['K1', 'Lauf 3, Befund 1: Luft am Auge statt am Scheitel (0,5 m)', k => k.replace('nah_luft: 0.7,', 'nah_luft: 0.5,')],
  ['K5', 'Lauf 3, Befund 3: Empore ohne Abstand', k => k.replace('const plattenFern = (px, pz, py) => platten.every(', 'const plattenFern = (px, pz, py) => true || platten.every(')],
  ['K5', 'Lauf 3: Sicht durch die Empore', k => k.replace('const inPlatte = (px, pz, py) => platten.some(', 'const inPlatte = (px, pz, py) => false && platten.some(')],
  ['K1', 'Lauf 3: zurück nur halb so weit', k => k.replace('const x = kopf[0] + bx * t, z = kopf[2] + bz * t, fuss', 'const x = kopf[0] + bx * t * .5, z = kopf[2] + bz * t * .5, fuss')],
  ['K2', 'auch draußen heben', k => k.replace('if (!this.zust.raum) return null; const R = this.REGELN;\n      if (Math.hypot', 'const R = this.REGELN;\n      if (!this.zust.raum) return { eye: eye.slice(), ziel: kopf.slice() };\n      if (Math.hypot')],
  ['K2', 'Lauf 3: Folge draußen verändert', k => k.replace('      if (!this.zust.raum) return null;\n      const n = this.kameraNah(', '      if (!this.zust.raum) return { eye: eye.slice(), ziel: ziel.slice() };\n      const n = this.kameraNah(')],
  ['K5', 'Lauf 3: Sicht nur in 10 Schritten', k => k.replace('const n = Math.max(10, Math.ceil(Math.hypot(kopf[0] - x, ty - yy, kopf[2] - z) / .06));', 'const n = 10;')],
  ['K6', 'Lauf 3, zweiter Prüfer Befund 1: kein Neuanfang nach einem Sprung', k => k.replace('nah_sprung: 1.0,', 'nah_sprung: 1000,').replace('abbrechen() { this.blende = null; this.folge = null; }', 'abbrechen() { this.blende = null; }')],
  ['K4', 'Lauf 3: Zwischenstand hinter einer Wand nicht erkannt', k => k.replace('if (!this.kameraFern(out.eye) || !this.kameraSieht(out.eye, kopf)) {', 'if (!this.kameraFern(out.eye)) {')],
  ['K4', 'Lauf 3, Befund 2: kein Übergang (Sprung)', k => k.replace('nah_zeit: 0.6,', 'nah_zeit: 0.001,')],
  ['K4', 'Lauf 3: Zwischenweg ungeprüft', k => k.replace('if (!this.kameraFern(out.eye) || !this.kameraSieht(out.eye, kopf)) {', 'if (!this.kameraSieht(out.eye, kopf)) {')],
  ['K4', 'Lauf 3: Übergang nie fertig', k => k.replace('const s = F.w * F.w * (3 - 2 * F.w),', 'const s = Math.min(.9, F.w * F.w * (3 - 2 * F.w)),')],
];
let ok = 0; const aus = [];
FAELLE.forEach(([soll, name, f], i) => { const k = f(KERN); if (k === KERN) { aus.push('KAPUTT  ' + name + ': Ersatz trifft nicht'); return; }
  const d = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(d, k); let o = ''; try { o = execFileSync('node', [path.join(__dirname, 'k3-innen-kamera.cjs'), '--still', '--kern', d], { encoding: 'utf8' }); } catch (e) { o = String(e.stdout || ''); }
  const rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7)); if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); } else aus.push('GRÜN!   ' + soll + ' ' + name + ' (rot: ' + rot.join(', ') + ')'); });
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot'; console.log(txt);
fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/kamera-gegenproben.txt'), '# Gegenproben test/k3-innen-kamera.cjs\n' + txt + '\n'); process.exit(ok === FAELLE.length ? 0 : 1);
