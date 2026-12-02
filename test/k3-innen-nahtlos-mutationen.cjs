// THE BLOCK – Gegenproben zur Prüfung der nahtlosen Räume (Spur E, Nachtarbeit N2; Auftrag 2026-11-30-0126-ausbau-e-nacht). AUSBAU-E.
// Jede Gegenprobe verdirbt die erzeugten Daten (oder den Kern) an genau einer Stelle; die genannte Prüfung muss rot werden; jede ändert nachweislich etwas (F72), gleicher Modus (F73).
// Aufruf: node test/k3-innen-nahtlos-mutationen.cjs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), PRUEF = path.join(__dirname, 'k3-innen-nahtlos.cjs');
const ORIG = fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-naht-'));
const raum = (D, v) => D.raeume.find(r => r.vorlage_id === v && r.art === 'nahtlos');
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
const kasten = (a, b, n, d) => [[a[0], a[1]], [b[0], b[1]], [b[0] - n[0] * d, b[1] - n[1] * d], [a[0] - n[0] * d, a[1] - n[1] * d]];
const FAELLE = [
  ['N1', 'Kneipe: Umriss 0,5 m verschoben', D => { raum(D, 'kneipe').umriss.forEach(p => { p[0] += .5; }); }],
  ['N1', 'Kneipe: Decke 1 m tiefer', D => { raum(D, 'kneipe').decke.y0 -= 1; }],
  ['N1', 'Lagerhalle: Hülle 3 m niedriger', D => { raum(D, 'lagerhalle').huelle[0].oben -= 3; }],
  ['N1', 'Lagerhalle ohne Plätze für Wachen', D => { const r = raum(D, 'lagerhalle'); r.stellflaechen = r.stellflaechen.filter(s => s.zweck !== 'wache'); }],
  ['N1', 'Lagerhalle: Tresorplatz im Schreibtisch', D => { const r = raum(D, 'lagerhalle'), m = r.koerper.find(k => k.name === '[Schreibtisch]'); r.stellflaechen.find(s => s.zweck === 'tresor').p = JSON.parse(JSON.stringify(m.p)); }],
  ['N1', 'Kneipe: falscher Laden', D => { raum(D, 'kneipe').laden = 'L1'; }],
  ['N1', 'Lagerhalle ohne Nachbarteile (Oberlichter)', D => { raum(D, 'lagerhalle').nachbarn = []; }],
  ['N1', 'Kneipe: Boden 1 m über der Straße', D => { raum(D, 'kneipe').y0 += 1; }],
  ['N2', 'Kneipe: obere Stockwerke an einer Seite ohne Wand', D => { const r = raum(D, 'kneipe'), g = r.geschoss; r.koerper = r.koerper.filter((k, i) => !(k.art === 'wand' && k.y0 > r.y_unten + g && k.p === r.koerper.filter(q => q.art === 'wand' && q.y0 > r.y_unten + g)[0].p)); r.koerper = r.koerper.filter(k => !(k.art === 'wand' && k.y1 - k.y0 > 10)); }],
  ['N2', 'Kneipe: Sturz über einem Fenster fehlt', D => { const r = raum(D, 'kneipe'), o = r.oeffnungen.find(o => o.art === 'fenster'); r.koerper = r.koerper.filter(k => !(k.art === 'wand' && Math.abs(k.y0 - o.y1) < 1e-6)); }],
  ['N3', 'Kern: Hülle sperrt die Kamera von draußen nicht', null, k => k.replace("if (imPoly(x, z, q.umriss)) return true; for (const k of q.w)", "if (false) return true; for (const k of q.w)")],
  ['N4', 'Kneipe: Kneipentür zugemauert', D => { const r = raum(D, 'kneipe'), o = r.oeffnungen.find(o => o.id === 'tuer_strasse'); r.koerper.push({ p: kasten(o.a, o.b, o.n, o.dicke), y0: r.y_unten, y1: r.y0 + 2.5, art: 'wand' }); }],
  ['N5', 'Kern: Kamera bis an die Decke (kamera_decke 0)', null, k => k.replace('kamera_decke: 0.35,', 'kamera_decke: 0.0,')],
  ['N6', 'Kern: Schnitt erst 5 m über den Füßen', null, k => k.replace('schnitt_ueber: 2.6,', 'schnitt_ueber: 5.0,')],
  ['N6', 'Kneipe: Decke unter dem Schnitt (2,4 m)', D => { const r = raum(D, 'kneipe'); r.decke.y0 = r.y0 + 2.4; }],
  ['N7', 'Kneipe: Brüstung unter einem Fenster fehlt', D => { const r = raum(D, 'kneipe'), o = r.oeffnungen.find(o => o.art === 'fenster'); r.koerper = r.koerper.filter(k => !(k.art === 'wand' && Math.abs(k.y1 - o.y0) < 1e-6)); }],
  ['N7', 'Kneipe: Fenster zugemauert', D => { const r = raum(D, 'kneipe'), o = r.oeffnungen.find(o => o.art === 'fenster'); r.koerper.push({ p: kasten(o.a, o.b, o.n, o.dicke), y0: o.y0, y1: o.y1, art: 'wand' }); }],
  ['N8', 'Lagerhalle: Bürotür zugemauert', D => { const r = raum(D, 'lagerhalle'), o = r.oeffnungen.find(o => o.art === 'tuer_innen'); const e = [o.n[0] * .06, o.n[1] * .06];
    r.koerper.push({ p: [[o.a[0] + e[0], o.a[1] + e[1]], [o.b[0] + e[0], o.b[1] + e[1]], [o.b[0] - e[0], o.b[1] - e[1]], [o.a[0] - e[0], o.a[1] - e[1]]], y0: r.y0, y1: r.y0 + 3, art: 'wand', name: '[Wand]' }); }],
  ['N8', 'Kneipe: Trennwand zu Toiletten und Lager fehlt', D => { const r = raum(D, 'kneipe'); r.koerper = r.koerper.filter(k => !(k.art === 'wand' && k.innen)); }],
  // nach dem zweiten Prüfer N2 (Befunde 1–3, 7–9)
  ['N2', 'Kneipe: Trennwand 15 cm vor der schrägen Außenwand zu Ende (Schlitz)', D => { const r = raum(D, 'kneipe'), ro = r.rahmen, uv0 = q => (q[0] - ro.O[0]) * ro.v[0] + (q[1] - ro.O[1]) * ro.v[1], w = r.koerper.filter(k => k.art === 'wand' && k.innen).sort((a, b) => (Math.max(...b.p.map(uv0)) - Math.min(...b.p.map(uv0))) - (Math.max(...a.p.map(uv0)) - Math.min(...a.p.map(uv0))))[0];
    const uv = q => [(q[0] - ro.O[0]) * ro.u[0] + (q[1] - ro.O[1]) * ro.u[1], (q[0] - ro.O[0]) * ro.v[0] + (q[1] - ro.O[1]) * ro.v[1]], W_ = (u, v) => [ro.O[0] + ro.u[0] * u + ro.v[0] * v, ro.O[1] + ro.u[1] * u + ro.v[1] * v];
    const vs = w.p.map(q => uv(q)[1]), lo = Math.min(...vs); w.p = w.p.map(q => { const [u, v] = uv(q); return W_(u, v < lo + .01 ? lo + .6 : v); }); }],
  ['N2', 'Kneipe: eine gezeichnete Wand der Hülle fehlt', D => { raum(D, 'kneipe').waende.splice(3, 1); }],
  ['N2', 'Kneipe: gezeichnete Wände nur bis 9,65 m', D => { const r = raum(D, 'kneipe'); r.waende.forEach(x => { x.y1 = Math.min(x.y1, 9.65); }); }],
  ['N2', 'Lagerhalle: gezeichnete Wand ohne Dicke', D => { raum(D, 'lagerhalle').waende[0].dicke = 0; }],
  ['N2', 'Lagerhalle: Bürowand ohne Kennzeichen innen (würde nicht gezeichnet)', D => { const w = raum(D, 'lagerhalle').koerper.find(k => k.innen); delete w.innen; }],
  ['N1', 'Lagerhalle: Wache in der Zone Büro', D => { raum(D, 'lagerhalle').stellflaechen.find(s => s.zweck === 'wache').zone = 'buero'; }],
  ['N1', 'Lagerhalle: Zonen decken nur ein Viertel', D => { const z = raum(D, 'lagerhalle').zonen.find(z => z.id === 'halle'), [cx, cz] = mitte(z.p); z.p = z.p.map(q => [cx + (q[0] - cx) * .5, cz + (q[1] - cz) * .5]); }],
  ['N1', 'Kneipe: Decke nur ein Dreieck', D => { const r = raum(D, 'kneipe'); r.decke.p = r.decke.p.slice(0, 3); }],
  ['N1', 'Kneipe: Decke ohne Dicke', D => { const r = raum(D, 'kneipe'); r.decke.y1 = r.decke.y0; }],
  ['N1', 'Kneipe: Hintertür in die Rückwand des Nachbarn', D => { const r = raum(D, 'kneipe'), o = r.oeffnungen.find(o => o.name === '[Hintertür]'); o.n = [-o.n[0], -o.n[1]]; }],
];
const aus = []; let ok = 0;
const lauf = (daten, kern) => { const a = [PRUEF, '--still', '--daten', daten].concat(kern ? ['--kern', kern] : []); try { return execFileSync('node', a, { encoding: 'utf8' }); } catch (e) { return String(e.stdout || ''); } };
const basis = lauf(path.join(ROOT, 'art/karte3/innen/innen-daten.json'));
if (!/ERGEBNIS: 8 von 8/.test(basis)) { console.log('Vergleichslauf nicht grün:\n' + basis); process.exit(1); }
FAELLE.forEach(([soll, name, fd, fk], i) => {
  const D = JSON.parse(ORIG); let dat = path.join(ROOT, 'art/karte3/innen/innen-daten.json'), kern = null;
  if (fd) { fd(D); const s = JSON.stringify(D); if (s === JSON.stringify(JSON.parse(ORIG))) { aus.push('KAPUTT  ' + soll + ' ' + name + ': ändert nichts'); return; } dat = path.join(TMP, 'm' + i + '.json'); fs.writeFileSync(dat, s); }
  if (fk) { const k = fk(KERN); if (k === KERN) { aus.push('KAPUTT  ' + soll + ' ' + name + ': Kern unverändert'); return; } kern = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(kern, k); }
  const o = lauf(dat, kern), rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7));
  if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); }
  else aus.push('GRÜN!   ' + soll + ' ' + name + ' – Prüfung merkt es nicht' + (rot.length ? ' (rot nur ' + rot.join(', ') + ')' : ''));
});
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot';
console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/nahtlos-gegenproben.txt'), '# Gegenproben test/k3-innen-nahtlos.cjs (node test/k3-innen-nahtlos-mutationen.cjs)\n' + txt + '\n');
process.exit(ok === FAELLE.length ? 0 : 1);
