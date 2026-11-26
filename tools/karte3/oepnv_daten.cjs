// THE BLOCK – Daten ÖPNV I (Gamedesign-Lauf 9, 26.11.2026, Auftrag 2026-11-26-0929-gamedesign; Bauzettel docs/plan/bauzettel-oepnv-gd.md).
// Legt drei Buslinien (Platzhalter-Nummern) mit Halten auf dem Spurnetz an und speichert je Abschnitt den Weg (Bögen) aus der Wegsuche des Verkehrs
// (verkehr.js, unverändert, „Laster und Busse meiden Wohnstraßen und Gassen“). Der Kern rechnet daraus den Fahrplan; der Test prüft, dass der Weg derselbe ist (F58).
// Aufruf: node tools/karte3/oepnv_daten.cjs [ausgabe]   → art/karte3/oepnv-daten.json
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..');
const { Verkehr, lage } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const N = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8'));
const V = new Verkehr(N, {});
const R = {
  // Halt: Haupt- oder Sammelstraße (Bus hält am Fahrbahnrand in der rechten Spur, der Verkehr dahinter wartet), nicht Kreisel, nicht einspurige Gasse
  kl: ['haupt', 'sammel'], min_l: 45, vorn_min: 25, vorn_rest: 20, bus_l: 12,
  abstand: [350, 250], anker_max_m: 250, schild_m: 4.5,
  // Linien nach Vorbild grob (Bauzettel Abschnitt 4): je Linie Ankerpunkte (Ort der Karte) in Fahrtrichtung hin; „Markt“ am Wall (Mitte der Wallanlagen):
  // die Altstadt um den Markt erreicht man nur über Gassen, der Bus fährt außen auf dem Wallring
  linien: [
    { id: 'L1', anker: [['Fischhafen West', 438, 1848], ['Meile', 500, 1615], ['Markt', 1169, 1601], ['Ostvorstadt', 1783, 1682]] },
    { id: 'L2', anker: [['Platte West', 840, 318], ['Nordvorstadt', 1065, 831], ['Bahnhof', 1050, 1075], ['Tor des Werks', 680, 1255]] },
    { id: 'L3', anker: [['Platte Ost', 1548, 288], ['Gewerbe am Güterbahnhof', 1829, 1064], ['Bahngelände', 1459, 1017], ['Bahnhof', 1050, 1075]] }
  ],
  automat: ['Markt', 'Bahnhof']                                   // Fahrscheinautomat an den Halten dieser Anker und an beiden Endhalten (sonst nur beim Fahrer, Paket 9)
};
const sp = r => N.richtungen[r].spuren[0];
// rechte Spur (Bordstein): die mit dem größten Abstand d zur Straßenmitte (Spurnetz: d 1,5 und 4,5 m bei 2 + 2)
const rechts = r => N.richtungen[r].spuren.reduce((a, b) => (b.d > a.d ? b : a)).i;
const kand = N.richtungen.filter(r => R.kl.includes(r.kl) && !r.kreisel && !r.einspurig && Math.min(...r.spuren.map(s => s.l)) >= R.min_l).map(r => {
  const i = rechts(r.id), L = V.seg.get('S' + r.id + '_' + i).L, l = L.l, d = Math.round(Math.min(l - R.vorn_rest, Math.max(R.vorn_min, l / 2 + R.bus_l / 2)) * 10) / 10;
  const m = lage(L, d - R.bus_l / 2), g = V.gegen.get(r.id);
  // Schild auf der Bordsteinseite, 4,5 m neben der Spurlinie, weg von der Straßenmitte (Gegenrichtung) bzw. rechts der Fahrtrichtung
  let nx = Math.sin(m.w), ny = -Math.cos(m.w);
  if (g !== undefined) { const q = lage(V.seg.get('S' + g + '_0').L, V.seg.get('S' + g + '_0').L.l / 2); const mm = lage(L, l / 2); if ((q.x - mm.x) * nx + (q.y - mm.y) * ny > 0) { nx = -nx; ny = -ny; } }
  else { nx = -nx; ny = -ny; }
  return { r: r.id, spur: i, d, x: +m.x.toFixed(1), y: +m.y.toFixed(1), sx: +(m.x + nx * R.schild_m).toFixed(1), sy: +(m.y + ny * R.schild_m).toFixed(1), strasse: r.strasse, kl: r.kl };
});
const KR = new Map(kand.map(k => [k.r, k]));
const naechst = (x, y, ohne = new Set()) => { let b = null, bd = Infinity; for (const k of kand) { if (ohne.has(k.r)) continue; const d = Math.hypot(k.x - x, k.y - y); if (d < bd) { bd = d; b = k; } } return [b, bd]; };
const rlen = r => sp(r).l, blen = b => V.seg.get('B' + b).L.l;
function strecke(a, b, w) { let s = rlen(a.r) - a.d; let r = a.r; for (const bid of w) { s += blen(bid); r = N.boegen[bid].nach[0]; s += r === b.r ? b.d : rlen(r); } return s; }   // Länge der Fahrt von Halt a bis Halt b
const aus = { stand: '26.11.2026, Gamedesign-Lauf 9', quelle: 'tools/karte3/oepnv_daten.cjs; spurnetz.json, verkehr.js (Wegsuche für große Wagen)', regeln: { kl: R.kl, min_l: R.min_l, abstand: R.abstand, anker_max_m: R.anker_max_m }, kandidaten: kand.length, linien: [] };
const fehler = [];
// Weg nur, wenn er keine Wohnstraße und keine Gasse braucht (die Wegsuche des Verkehrs meidet sie nur – Busse dürfen dort nie fahren)
const eng = r => ['wohn', 'gasse'].includes(N.richtungen[r].kl);
const wegM = new Map(); const weg = (a, b) => { const k = a + '>' + b; if (!wegM.has(k)) { const w = V.weg(a, b, true); wegM.set(k, w && !w.some(bid => eng(N.boegen[bid].nach[0])) ? w : null); } return wegM.get(k); };
const nahe = (x, y, ohne) => kand.filter(k => !ohne.has(k.r) && Math.hypot(k.x - x, k.y - y) <= R.anker_max_m).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y));
// eine Linie aus den Ankern; e0/e1: welcher der nahen Kandidaten an den beiden Endhalten (Wahl über die kürzeste Umlauflänge, Wende eingerechnet)
function baue(Ld, e0, e1) {
  const genutzt = new Set(), hin = [], f = [];
  const A = Ld.anker;
  const k0 = nahe(A[0][1], A[0][2], genutzt)[e0]; if (!k0) return null; genutzt.add(k0.r); hin.push(Object.assign({ anker: A[0][0] }, k0));
  for (let i = 1; i < A.length; i++) {
    const a = hin[hin.length - 1], letzte = i === A.length - 1, L = nahe(A[i][1], A[i][2], genutzt); if (!L.length) return null;
    // Anker: unter den nahen Halten der mit dem kürzesten Weg (vom letzten Halt, dazu halb der Weg zum nächsten Anker) – sonst fährt der Bus am Anker eine Schleife
    let b = null;
    if (letzte) b = L[e1]; else { let bk = Infinity; for (const k of L.slice(0, 6)) { const w = weg(a.r, k.r); if (!w) continue; const n = nahe(A[i + 1][1], A[i + 1][2], genutzt)[0]; const w2 = n ? weg(k.r, n.r) : []; const c = strecke(a, k, w) + (w2 ? 0.5 * strecke(k, n, w2) : 1e6); if (c < bk) { bk = c; b = k; } } }
    if (!b) return null; b = Object.assign({ anker: A[i][0] }, b);
    const w = weg(a.r, b.r); if (!w) return null;
    // dazwischen Halte auf Kandidaten des Wegs: seit dem letzten Halt mindestens 350 m, bis zum nächsten Anker mindestens 250 m
    let seit = rlen(a.r) - a.d;
    for (const bid of w) {
      const r2 = N.boegen[bid].nach[0]; seit += blen(bid);
      if (r2 === b.r) break;
      const k = KR.get(r2);
      if (k && !genutzt.has(r2) && seit + k.d >= R.abstand[0]) { const w3 = weg(k.r, b.r); if (w3 && strecke(k, b, w3) >= R.abstand[1]) { hin.push(k); genutzt.add(r2); seit = rlen(r2) - k.d; continue; } }
      seit += rlen(r2);
    }
    genutzt.add(b.r); hin.push(b);
  }
  // zurück: die Gegenrichtung der Zwischenhalte (wenn sie selbst ein Halt sein kann), rückwärts; Endhalte gibt es je einmal (Wende dazwischen)
  const zur = [];
  for (let i = hin.length - 2; i >= 1; i--) { const g = V.gegen.get(hin[i].r); const k = g !== undefined ? KR.get(g) : null; if (k && !genutzt.has(k.r)) { zur.push(Object.assign({ anker: hin[i].anker || null }, k)); genutzt.add(k.r); } else f.push(Ld.id + ': keine Gegenrichtung für Halt an ' + hin[i].strasse + ' (' + hin[i].r + ')'); }
  const halte = hin.concat(zur).map((h, i) => ({ id: Ld.id + '-H' + String(i + 1).padStart(2, '0'), r: h.r, spur: h.spur, d: h.d, x: h.x, y: h.y, sx: h.sx, sy: h.sy, strasse: h.strasse, anker: h.anker || null,
    ende: i === 0 || i === hin.length - 1, automat: i === 0 || i === hin.length - 1 || R.automat.includes(h.anker) }));
  // Spur je Bogen: dieselben Richtungen wie die Wegsuche, aber möglichst aus der rechten Spur in die rechte Spur (ein 12-m-Bus auf der inneren Spur
  // einer Kurve ragt mit der Sehne über die Mitte – gemessen 26.11. am Wallring: Streifer mit dem Gegenverkehr)
  const spurtreu = w => w.map((bid, j) => { const b = N.boegen[bid], vr = rechts(b.von[0]), nr = rechts(b.nach[0]);
    const alle = N.boegen.filter(x => x.von[0] === b.von[0] && x.nach[0] === b.nach[0] && x.art === b.art);
    const best = alle.find(x => x.von[1] === vr && x.nach[1] === nr) || alle.find(x => x.nach[1] === nr) || alle.find(x => x.von[1] === vr) || b; return best.id; });
  const wege = halte.map((h, i) => { const n = halte[(i + 1) % halte.length], w = weg(h.r, n.r); if (!w) f.push(Ld.id + ': kein Weg ' + h.id + ' → ' + n.id); return w ? spurtreu(w) : []; });
  const laengen = halte.map((h, i) => +strecke(h, halte[(i + 1) % halte.length], wege[i]).toFixed(1));
  return { L: { id: Ld.id, name: 'Linie ' + Ld.id.slice(1) + ' (Platzhalter)', anker: A.map(a => a[0]), halte, wege, laengen, hin: hin.length }, f, summe: laengen.reduce((x, y) => x + y, 0) };
}
for (const Ld of R.linien) {
  let best = null;
  for (let e0 = 0; e0 < 4; e0++) for (let e1 = 0; e1 < 4; e1++) { const b = baue(Ld, e0, e1); if (!b) continue; const c = b.summe + 5000 * b.f.length; if (!best || c < best.c) best = Object.assign(b, { c }); }
  if (!best) { fehler.push(Ld.id + ': keine Linie gefunden'); continue; }
  fehler.push(...best.f); aus.linien.push(best.L);
}
const AUS = process.argv[2] || path.join(ROOT, 'art/karte3/oepnv-daten.json');
fs.writeFileSync(AUS, JSON.stringify(aus, null, 0));
for (const L of aus.linien) console.log(L.id, L.halte.length, 'Halte (hin ' + L.hin + '),', Math.round(L.laengen.reduce((a, b) => a + b, 0)), 'm Umlauf; Abschnitte', L.laengen.map(Math.round).join(' '));
if (fehler.length) { console.log('FEHLER:\n  ' + fehler.join('\n  ')); process.exitCode = 1; }
console.log('oepnv-daten.json:', aus.linien.length, 'Linien,', aus.kandidaten, 'mögliche Halte');
