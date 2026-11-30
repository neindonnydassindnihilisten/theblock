// THE BLOCK – Gegenproben zu test/k3-innen-treppe.cjs (N6a Außentreppe, Spur E, Lauf 4, 30.11.2026). AUSBAU-E.
// Je Regel eine Änderung der Daten oder des Kerns im Speicher bzw. in einer Kopie; die genannte Prüfung muss rot werden (sonst prüft sie nichts, F72).
// Aufruf: node test/k3-innen-treppe-mutationen.cjs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'treppe-mut-'));
const D0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8')), K0 = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8');
const kh = D => D.raeume.find(r => r.id === 'kesselhaus'), tuer = D => kh(D).oeffnungen.find(o => o.id === 'tuer_treppe');
const ohne = (D, f) => { const r = kh(D); r.boeden = r.boeden.filter(b => !f(b)); };
const M = [
  ['T2', 'Podest-Boden fehlt', D => ohne(D, b => b.name === '[Podest der Außentreppe]')],
  ['T3', 'Podest-Boden fehlt (Durchgang)', D => ohne(D, b => b.name === '[Podest der Außentreppe]')],
  ['T2', 'Podest ohne Feld „aussen“ (trägt nur im Umriss)', D => { const b = kh(D).boeden.find(b => b.name === '[Podest der Außentreppe]'); delete b.aussen; }],
  ['T4', 'Geländer am Podest fehlt', D => { const r = kh(D); r.koerper = r.koerper.filter(k => k.name !== '[Geländer der Außentreppe]'); }],
  ['T4', 'ein Geländerstück fehlt', D => { const r = kh(D), i = r.koerper.findIndex(k => k.name === '[Geländer der Außentreppe]'); r.koerper.splice(i, 1); }],
  ['T3', 'Schwelle in der Wanddicke fehlt', D => ohne(D, b => b.name === '[Schwelle]')],
  ['T3', 'Tür zugemauert (Wandstück in der Öffnung)', D => { const r = kh(D), o = tuer(D), e = [o.n[0] * .5, o.n[1] * .5];
    r.koerper.push({ p: [o.a, o.b, [o.b[0] - e[0], o.b[1] - e[1]], [o.a[0] - e[0], o.a[1] - e[1]]], y0: o.y0, y1: o.y1, art: 'wand' }); }],
  ['T1', 'Tür 0,3 m schmaler', D => { const o = tuer(D), u = [(o.b[0] - o.a[0]) * .23, (o.b[1] - o.a[1]) * .23]; o.b = [o.b[0] - u[0], o.b[1] - u[1]]; }],
  ['T1', 'Tür 0,5 m zu tief (nicht auf Emporenhöhe)', D => { tuer(D).y0 -= .5; }],
  ['T1', 'Fenster in die Tür geschoben', D => { const r = kh(D), f = r.oeffnungen.find(o => o.id === 'fenster_wohnen_1'), o = tuer(D); f.a = o.a.slice(); f.b = o.b.slice(); }],
  ['T5', 'zweite Tür fehlt in den Türen', D => { const r = kh(D); r.tueren = r.tueren.filter(t => t.id !== 'tuer_treppe'); }],
  ['T5', 'Platz draußen neben dem Podest', D => { const t = kh(D).tueren.find(t => t.id === 'tuer_treppe'); t.aussen.x += t.n[0] * 2; t.aussen.z += t.n[1] * 2; }],
  ['T6', 'Sprungpunkt ohne Höhe des Podests', D => { D.orte.find(o => o.id === 'k_aussentreppe').ebene_y -= 6; }],
  ['T6', 'Sprungpunkt fehlt', D => { D.orte = D.orte.filter(o => o.id !== 'k_aussentreppe'); }],
  ['T7', 'Geländer reicht bis zum Boden', D => { for (const k of kh(D).koerper) if (k.name === '[Geländer der Außentreppe]') k.y0 = 3.6; }],
  ['T2', 'Kern: Boden „aussen“ trägt ohne Bezug (auch vom Hof aus)', null, K => K.replace('if (ref >= b.y - G && (ba === null || b.y > ba)', 'if ((ba === null || b.y > ba)')],
  ['T2', 'Kern: Boden „aussen“ trägt nicht (Zweig fehlt)', null, K => K.replace('if (ba !== null) return ba; continue; }', 'continue; }')],
  ['T4', 'Kern: Kollision prüft nur im Kasten des Umrisses', null, K => K.replace('if (x < q.ka - r - 1 || x > q.kc + r + 1 || z < q.kb - r - 1 || z > q.kd + r + 1) continue;', 'if (x < q.a - r - 1 || x > q.c + r + 1 || z < q.b - r - 1 || z > q.d + r + 1) continue;')],
];
let gut = 0; const zeilen = [];
for (const [pr, name, fd, fk] of M) {
  const args = [path.join(__dirname, 'k3-innen-treppe.cjs'), '--still'];
  if (fd) { const D = JSON.parse(JSON.stringify(D0)); fd(D); const f = path.join(TMP, 'd.json'); fs.writeFileSync(f, JSON.stringify(D)); args.push('--daten', f); }
  if (fk) { const K = fk(K0); if (K === K0) { zeilen.push('FEHLT ' + name + ': Ersatz im Kern nicht gefunden'); continue; } const f = path.join(TMP, 'k.js'); fs.writeFileSync(f, K); args.push('--kern', f); }
  const out = spawnSync('node', args, { encoding: 'utf8' }).stdout || '';
  const rot = out.split('\n').filter(l => l.startsWith('ROT')).map(l => l.slice(5));
  const ok = rot.some(l => l.startsWith(pr)); if (ok) gut++;
  zeilen.push((ok ? 'ROT wie erwartet ' : 'GRÜN (Lücke)     ') + pr + ' · ' + name + (rot.length ? '  [rot: ' + rot.map(l => l.slice(0, 2)).join(' ') + ']' : ''));
}
console.log(zeilen.join('\n')); console.log('ERGEBNIS: ' + gut + ' von ' + M.length + ' Gegenproben rot wie erwartet'); process.exit(gut === M.length ? 0 : 1);
