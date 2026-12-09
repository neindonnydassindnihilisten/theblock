// THE BLOCK – Strang H, Lauf H 15 (09.12.2026, 21:4x; zweiter Prüfer Befund 1/3, vor der Änderung geschrieben): Weg nach draußen für Körper ohne eigene Tür (WH7, WH70).
// Aufruf: node test/k3-zugang.cjs [--erzeuger <modul>] [--alt <modul>]
//  HZ1 Jeder Körper, der ohne eigene Tür ist, erreicht über Durchgänge (gleiche Mitte ±5 cm in beiden Körpern) einen Körper mit Tür im EG (art tuer, auch Hoftür).
//      Mit --alt: kein Körper ist neu ohne Weg (die Menge der Eingesperrten darf nur kleiner werden) – Fassung 1 misst nur gegen den alten Stand, weil der alte Stand selbst Eingesperrte hat.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const S = JSON.parse(fs.readFileSync(ROOT + '/art/karte3/h-innen/soll.json', 'utf8')), WI = JSON.parse(fs.readFileSync(ROOT + '/art/karte3/wirtschaft.json', 'utf8'));
S.ladenArt = {}; for (const l of WI.laeden) S.ladenArt[l.id] = l.art;
const lade = f => { const m = require(path.resolve(f)), K = m.InnenGen || (m.K3 && m.K3.InnenGen) || m; return K.erstelle(JSON.parse(JSON.stringify(S)), arg('--mut', '')); };
function eingesperrt(Gen) { const gesch = {}; for (const h of S.haeuser) (gesch[h.haus] = gesch[h.haus] || []).push(h); const raus = new Set();
  for (const haus in gesch) { const L = gesch[haus], info = {};
    for (const h of L) { let H; try { H = Gen.haus(h.nr); } catch (e) { H = null; } info[h.nr] = { tuer: !!H && H.oeffnungen.some(o => o.art === 'tuer' && Math.abs(o.y0 - h.z) < 0.3), d: H ? H.oeffnungen.filter(o => o.art === 'durchgang').map(o => o.c) : [] }; Gen.vergiss(h.nr); }
    if (!L.some(h => info[h.nr].d.length)) continue;
    const nb = h => L.filter(k => k !== h && info[h.nr].d.some(c => info[k.nr].d.some(c2 => Math.hypot(c[0] - c2[0], c[1] - c2[1]) <= 0.05)));
    for (const h of L) { if (info[h.nr].tuer) continue; const seen = new Set([h]), Q = [h]; let ok = false; while (Q.length && !ok) { const q = Q.pop(); if (info[q.nr].tuer) { ok = true; break; } for (const k of nb(q)) if (!seen.has(k)) { seen.add(k); Q.push(k); } }
      if (!ok) raus.add(h.nr); } }
  return raus; }
const neu = eingesperrt(lade(arg('--erzeuger', ROOT + '/src/k3/innen_gen.js')));
console.log('HZ1 Körper ohne Weg nach draußen: ' + neu.size);
let gruen = true;
if (arg('--alt')) { const alt = eingesperrt(lade(arg('--alt'))), neuDazu = [...neu].filter(n => !alt.has(n)); console.log('alt ' + alt.size + ', neu dazu ' + neuDazu.length + (neuDazu.length ? ': ' + neuDazu.join(',') : '')); if (neuDazu.length) gruen = false; }
console.log(gruen ? 'HZ1 grün' : 'HZ1 ROT'); process.exit(gruen ? 0 : 1);
