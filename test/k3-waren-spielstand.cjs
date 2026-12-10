// THE BLOCK – Ü3 und Spielstand (Strang M, Auftrag 2026-12-10-1140-ue3; zweiter Prüfer Ü3 Befund 4): mehr Waren je Laden dürfen einen Stand von vorher nicht unladbar machen.
// Welt wie die Seite aus der Probe (dist/probe-m.html, Tabelle mit Ü3), Node-Welt aus test/k3-aktionen-welt.cjs (wie test/k3-speicherweg.cjs).
//  WS1 Speichern → Laden: jede Ware jedes Ladens hat danach dasselbe Lager (per Name)
//  WS2 Stand von vor Ü3 (Warenliste ohne Namen, Imbiss 2, Kleidung 1 Eintrag, Siegel neu): lädt; Läden mit anderer Länge behalten ihr frisches Lager; Lieferungen dieser Läden verfallen
//  WS3 Stand mit Namen in anderer Reihenfolge: Lager folgt dem Namen
// Aufruf: node --max-old-space-size=6000 test/k3-waren-spielstand.cjs [<probe.html>] [--gegenprobe streng]
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
const datei = process.argv.slice(2).find(a => !a.startsWith('--') && a !== 'streng') || path.join(ROOT, 'dist/probe-m.html');
const GEGEN = process.argv.includes('--gegenprobe') ? 'streng' : '';
const html = fs.readFileSync(datei, 'utf8'), src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const SP3 = require(path.join(ROOT, 'src/k3/spielstand.js'));
if (GEGEN === 'streng') { const o = SP3.Spielstand.prototype.lade; SP3.Spielstand.prototype.lade = function (S) { const W = this.T.Wi; if (S && S.stadt && S.stadt.wirtschaft) for (const l of S.stadt.wirtschaft.laeden) if (l.ware.length !== W.laeden.get(l.id).ware.length) return { ok: false, grund: 'kaputt:wirtschaft' }; return o.call(this, S); }; }
const E = {}; const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const J = x => JSON.stringify(x);
const welt = () => nodeWelt(html, 11 * 3600, 1).T;
const lager = T => Object.fromEntries([...T.Wi.laeden.values()].map(L => [L.id, Object.fromEntries(L.ware.map(x => [x.n, x.bestand]))]));
// Welt mit verändertem Lager
const T = welt(); let k = 0; for (const L of T.Wi.laeden.values()) for (const x of L.ware) x.bestand = (x.bestand + 7 * (++k % 5)) % 97;
const r = T.Sp.speichere({ entwickler: true }); ok('WS1', r && r.ok, 'speichere ' + J(r && r.grund));
const S0 = JSON.parse(JSON.stringify(r.stand)), soll = lager(T);
{ const T2 = welt(), l = T2.Sp.lade(JSON.parse(JSON.stringify(S0))); ok('WS1', l && l.ok, 'lade ' + J(l && l.grund)); if (l && l.ok) ok('WS1', J(lager(T2)) === J(soll), 'Lager nach Laden anders'); }
// WS2: alter Stand
{ const S = JSON.parse(JSON.stringify(S0)), Wd = S.stadt.wirtschaft, kurz = new Set();
  for (const l of Wd.laeden) { const L = T.Wi.laeden.get(l.id); const n = L.art === 'imbiss' ? 2 : L.art === 'klamotten' ? 1 : l.ware.length; if (n === l.ware.length) continue; kurz.add(l.id); l.ware = l.ware.slice(0, n).map(({ n: _, ...x }) => Object.assign(x, { bestellt: 0 })); }   // alte Läden: ohne Namen, ohne offene Bestellung (deren Lieferungen fallen unten weg)
  Wd.lieferungen = Wd.lieferungen.filter(e => !kurz.has(e[1]));
  // Lieferungen der übrigen Läden passen weiter (Namen weg, gleiche Länge)
  for (const l of Wd.laeden) if (!kurz.has(l.id)) l.ware.forEach(x => { delete x.n; });
  S.siegel = SP3.siegel(S);
  const T2 = welt(), frisch = lager(T2), l = T2.Sp.lade(S); ok('WS2', l && l.ok, 'alter Stand lädt nicht: ' + J(l && l.grund) + ' (' + kurz.size + ' Läden mit anderer Warenliste)');
  if (l && l.ok) { const ist = lager(T2); let f = 0; for (const id of Object.keys(ist)) { const s = kurz.has(id) ? frisch[id] : soll[id]; if (J(ist[id]) !== J(s)) f++; } ok('WS2', f === 0, f + ' Läden mit falschem Lager');
    ok('WS2', T2.Wi.lieferungen.every(e => e.i >= 0 && e.i < e.L.ware.length), 'Lieferung mit Index außerhalb'); }
  console.log('WS2: ' + kurz.size + ' Läden mit anderer Warenliste (Imbiss, Kleidung)'); }
// WS3: Namen in anderer Reihenfolge
{ const S = JSON.parse(JSON.stringify(S0)), Wd = S.stadt.wirtschaft; let n = 0;
  for (const l of Wd.laeden) if (l.ware.length > 1 && !l.ware.some(x => x.bestellt)) { l.ware.reverse(); n++; }
  S.siegel = SP3.siegel(S);
  const T2 = welt(), l = T2.Sp.lade(S); ok('WS3', l && l.ok, 'lade ' + J(l && l.grund)); if (l && l.ok) ok('WS3', J(lager(T2)) === J(soll), 'Lager folgt nicht dem Namen'); console.log('WS3: ' + n + ' Läden umgedreht'); }
let rot = 0; for (const n of ['WS1', 'WS2', 'WS3']) { const b = E[n] || []; console.log(n + (b.length ? ' ROT · ' + b.slice(0, 4).join(' · ') : ' grün')); if (b.length) rot++; }
console.log(rot ? 'ERGEBNIS ROT' : 'ALLES GRÜN'); process.exit(rot ? 1 : 0);
