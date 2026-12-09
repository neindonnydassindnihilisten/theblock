// THE BLOCK – Strang H, H2a (Lauf H 9, Befund 7 des zweiten Prüfers): Läden ändern Obergeschosse und Treppenhäuser nicht.
// Vergleich je Körper mit Laden: Erzeuger mit Läden gegen denselben Erzeuger ohne Ladenmodul (--mut ohneladen): Zahl der Treppenhäuser/Läufe, Wohnungen je Geschoss
// mit Fläche (±0,5 m²), Wände der Obergeschosse (Summe Länge ±0,05 m). Aufruf: node test/k3-laeden-og.cjs
const fs = require('fs'), path = require('path'), G = require('./lib/h0-geo.cjs'), ROOT = path.join(__dirname, '..');
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/h-innen/soll.json'), 'utf8')), WI = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8'));
S.ladenArt = {}; for (const l of WI.laeden) S.ladenArt[l.id] = l.art;
const { InnenGen } = require(path.join(ROOT, 'src/k3/innen_gen.js')), A = InnenGen.erstelle(S, ''), B = InnenGen.erstelle(S, 'ohneladen');
const L = S.haeuser.filter(h => h.laeden.length || S.tueren.some(t => G.randAbst(h.p, t[0], t[1]) < 0.6));
const sig = H => { const w = {}; for (const r of H.raeume) if (r.geschoss > 0 && r.wohnung) w[r.wohnung] = (w[r.wohnung] || 0) + Math.abs(G.flaeche(r.poly));
  const wl = H.waende.filter(x => x.y0 > H.raeume[0].y + 0.5).reduce((s, x) => s + Math.hypot(x.b[0] - x.a[0], x.b[1] - x.a[1]), 0);
  return { th: H.raeume.filter(r => r.art === 'treppenhaus').length, laeufe: H.laeufe.length, w, wl }; };
let rot = 0; const aus = [];
for (const h of L) { const a = sig(A.haus(h.nr)), b = sig(B.haus(h.nr)); const f = [];
  if (a.laeufe !== b.laeufe) f.push('Läufe ' + b.laeufe + '→' + a.laeufe);
  const ka = Object.keys(a.w).sort(), kb = Object.keys(b.w).sort(); if (ka.join() !== kb.join()) f.push('Wohnungen ' + kb.length + '→' + ka.length); else for (const k of ka) if (Math.abs(a.w[k] - b.w[k]) > 0.5) { f.push('Fläche ' + k); break; }
  if (Math.abs(a.wl - b.wl) > 0.05) f.push('Wände OG ' + b.wl.toFixed(1) + '→' + a.wl.toFixed(1));
  if (f.length) { rot++; aus.push(h.nr + ': ' + f.join(', ')); } }
console.log('Körper mit Laden ' + L.length + ', Obergeschosse/Treppen anders: ' + rot); for (const s of aus.slice(0, 15)) console.log('   ' + s);
console.log(rot ? 'NICHT GRÜN' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
