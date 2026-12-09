// THE BLOCK – Strang H, H0 Prüfung zuerst (Auftrag 2026-12-09-0448-h0, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md).
// Prüft einen Erzeuger begehbarer Häuser gegen das Soll aus dem echten Spiel (art/karte3/h-innen/soll.json, tools/karte3/h0_soll.cjs).
// Fassung 2 nach dem zweiten Prüfer (09.12., 05:0x, 18 Befunde; ein falscher Erzeuger ohne Obergeschosse war grün).
// Aufruf: node test/k3-haeuser-innen.cjs [soll.json] [--erzeuger <modul>] [--mut <name>] [--stichprobe N] [--gegenprobe]
//  HI0 Soll ohne Datenfehler (Achse neben der Wand, Obergeschoss-Felder passen nicht zu den Achsen, Maße des Körpers widersprüchlich)
//  HI1 jede Tür-Achse (T, H, L) und jede Ladentür aus D.tueren: Öffnung „tuer“ über dem Punkt, ≥ 0,9 × 2,0 m; Figur passt durch (frei 0,35 m hinter
//      der Wandlinie); dahinter Boden auf Türhöhe in einem Raum des EG; Strahl durch die Tür frei (Mitte und ±0,35 m, auf 1,0 und 1,9 m)
//  HI2 jede Fenster-Achse (EG F/S, OG-Feld mit Fenster): Öffnung „fenster“ Mitte ±5 cm, 0,6 m ≤ Breite ≤ Achse − 0,2 m, im Band ±5 cm, Brüstung ≥ 0,6 m
//      über dem Geschossboden (außer Schaufenster S), Höhe ≥ 0,6 m; Strahl durch die Mitte frei
//  HI3 Wände halten: an jeder Rasterwand alle 0,5 m auf Brüstungs-, Mitten- und Sturzhöhe jedes Geschosses gesperrt, außer innerhalb einer Achse,
//      die das Soll dort als Öffnung kennt (Band); an jeder Wand ohne Raster (nicht zu einem Körper desselben Hauses) alle 1 m gesperrt, außer an einer
//      Hoftür des Erzeugers; Figur auf der Wandlinie nicht frei
//  HI4 kein Fall: je Raum Raster 0,25 m (0,3 m vom Rand): boden = Boden des Raums ±2 cm; Löcher nur über einer Treppe
//  HI5 jedes Geschoss des Solls hat einen Raum auf seiner Höhe (±5 cm); Flutung (0,25 m, frei, Stufe ≤ 0,45 m auf und ab) ab jeder Tür: zusammen erreichen
//      sie jeden Raum; ab der Haustür (sonst erste Tür) jedes Geschoss
//  HI6 fest: haus(nr) zweimal und in anderer Reihenfolge gleich; dazu Antworten von boden/frei/strahl an festen Punkten gleich
//  HI7 (H1, Wohnhäuser: nicht halle/schuppen, mit Haustür T/H, ≥ 2 Geschosse, Stehfläche): hinter einer Haustür (0,9 m) ein Raum art „treppenhaus“ im EG,
//      eine Treppe beginnt in ihm; je Obergeschoss ≥ 1 Wohnung (Räume mit Feld wohnung); jede Wohnung ≥ 20 m²; ab 45 m² ≥ 2 Räume, und mindestens
//      ein Paar ihrer Räume ist durch eine Wand getrennt (Strahl gesperrt); Wohnungen eines Geschosses sind nur über das Treppenhaus verbunden
//      (Flutung je Geschoss ohne Treppenhaus erreicht keine fremde Wohnung); Fassung 2 nach dem zweiten Prüfer: Wohnung ≤ 160 m², jeder Wohnraum ≥ 3 m² und
//      mindestens 1,6 m breit. Zeit je Haus (erster Aufruf): Mittel ≤ 15 ms, jedes Haus ≤ 50 ms.
//  HI8 Treppen: entlang jedes Laufs (Lage aus haus().laeufe, Höhen nur aus boden) keine Stufe über 0,21 m
// --gegenprobe: am Muster-Erzeuger (test/lib/h0-muster.cjs) – Körper, an denen das Muster grün ist; jede Mutation muss ihre Regel rot machen.
const fs = require('fs'), path = require('path'), G = require('./lib/h0-geo.cjs');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..');
const SOLLD = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(ROOT, 'art/karte3/h-innen/soll.json');
const S = JSON.parse(fs.readFileSync(SOLLD, 'utf8'));
// Lauf H 12 (LH28): Ladenarten aus derselben Datei wie das Spiel (D.k3w = art/karte3/wirtschaft.json, haus_innen_schicht.js) – ohne sie baute der Erzeuger
// hier jeden Laden als „theke“ und die Prüfung maß andere Häuser als das Spiel (106624: Regal vor einem Fenster, im Spiel eine Kneipe ohne Regal)
{ const WI = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8')); S.ladenArt = {}; for (const l of WI.laeden) S.ladenArt[l.id] = l.art; }
// feste Tabelle der Prüfung (LH6: nie aus dem Prüfling); Herkunft je Zahl in wahlen-h.md WH9
const REGELN = { tol: 0.05, minHoehe: 0.6, tuerB: 0.9, tuerH: 2.0, tuerTief: 0.9, tuerHoehe: 0.3, raster: 0.25, rand: 0.3, stufe: 0.45, bodenTol: 0.02, r: 0.3,
  bruestung: 0.6, pfeiler: 0.2, minB: 0.6, wandSchritt: 0.5, hofSchritt: 1.0, ladenTol: 0.5, wohnMin: 20, wohnMax: 160, wohnTeilen: 45, raumHalb: 0.8, raumMin: 3, zeitJeHaus: 15, zeitMax: 50, stufeMax: 0.21 };
const TUER = new Set(['T', 'H', 'L']), FENSTER_EG = new Set(['F', 'S']);
const GESCHW = {}; for (const h of S.haeuser) (GESCHW[h.haus] = GESCHW[h.haus] || []).push(h);   // Körper desselben Hauses
const ebene = (h, g) => g === 0 ? h.z : h.z + h.eg + (g - 1) * h.og;
const hoeheG = (h, g) => g === 0 ? h.eg : h.og;
const hatTuer = h => h.waende.some(W => W.achsen.some(a => TUER.has(a.r)));
const wohnhaus = h => h.art !== 'halle' && h.art !== 'schuppen' && h.geschosse >= 2 && h.waende.some(W => W.achsen.some(a => a.r === 'T' || a.r === 'H')) && nutzbarK(h);   // HI7 (H1)
const nutzbarK = h => { const xs = h.p.map(q => q[0]), zs = h.p.map(q => q[1]); for (let x = Math.min(...xs); x <= Math.max(...xs); x += REGELN.raster) for (let z = Math.min(...zs); z <= Math.max(...zs); z += REGELN.raster) if (G.drin(h.p, x, z) && G.randAbst(h.p, x, z) >= 2 * REGELN.r) return true; return false; };
// Kante i teilt sich mit einem Körper desselben Hauses (innen): ihre Mitte liegt höchstens 10 cm neben dessen Rand
const innenKante = (h, i) => { const A = h.p[i], B = h.p[(i + 1) % h.p.length], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return (GESCHW[h.haus] || []).some(k => k.nr !== h.nr && G.randAbst(k.p, m[0], m[1]) <= 0.1); };
// Ladentüren aus D.tueren je Körper: Körper, an dessen Rand der Punkt am nächsten liegt (höchstens 0,6 m)
const LADENTUER = {}; for (const t of S.tueren || []) { let b = null, m = 0.6; for (const h of S.haeuser) { if (Math.abs(h.p[0][0] - t[0]) > 120 || Math.abs(h.p[0][1] - t[1]) > 120) continue; const e = G.randAbst(h.p, t[0], t[1]); if (e < m) { m = e; b = h; } } if (b) (LADENTUER[b.nr] = LADENTUER[b.nr] || []).push(t); }

// ---- Soll je Körper (unabhängig vom Erzeuger aus den Achsen des Spiels abgeleitet) ----
function soll(h) {
  const out = { tueren: [], fenster: [], laeden: [], erlaubt: [], datenfehler: [], rasterKante: new Set(), nWand: {}, dWand: {} }, s = h.geschosse, P = h.p;
  if (!(s >= 1) || !(h.eg > 0) || (s > 1 && !(Math.abs(h.eg + (s - 1) * h.og - h.hoehe) < 0.05))) out.datenfehler.push('Maße: s ' + s + ', eg ' + h.eg + ', og ' + h.og + ', Höhe ' + h.hoehe);
  for (const W of h.waende) {
    if (W.i >= P.length) { out.datenfehler.push('Wand ' + W.i + ' ohne Kante'); continue; }
    out.rasterKante.add(W.i);
    const wa = G.wand(P, W.i, W.achsen[0] && W.achsen[0].c); out.nWand[W.i] = wa.n; out.dWand[W.i] = wa.d; const mOG = W.achsen.filter(a => a.r !== 'W').length, je = mOG ? W.og.length / mOG : 0;
    if (mOG && W.og.length && (!Number.isInteger(je) || je !== s - 1)) out.datenfehler.push('Wand ' + W.i + ': ' + W.og.length + ' OG-Felder auf ' + mOG + ' Achsen bei ' + s + ' Geschossen');
    let k = 0;
    W.achsen.forEach((a, ai) => {
      const e = G.abst(a.c[0], a.c[1], wa.A, wa.B); if (e > REGELN.tol) out.datenfehler.push('Achse ' + W.i + '/' + ai + ' ' + e.toFixed(3) + ' m neben der Wand');
      const geo = { c: a.c, d: wa.d, n: wa.n, wand: W.i, b: a.b };
      if (TUER.has(a.r)) { out.tueren.push(Object.assign({ y: h.z, r: a.r }, geo)); out.erlaubt.push(Object.assign({ y0: h.z, y1: h.z + h.eg }, geo)); }
      if (a.r === 'S' || a.r === 'D') out.erlaubt.push(Object.assign({ y0: h.z, y1: h.z + h.eg }, geo));
      if (FENSTER_EG.has(a.r)) { const f = Object.assign({ y0: h.z + a.so, y1: h.z + h.eg - a.ge, g: 0, r: a.r }, geo); out.fenster.push(f); if (a.r === 'F') out.erlaubt.push(f); }
      if (a.r === 'W') return;
      if (je && Number.isInteger(je)) for (let j = 1; j <= je; j++) { const key = W.og[k * je + j - 1];
        if (key && !/_wand$/.test(key)) { const f = Object.assign({ y0: ebene(h, j), y1: ebene(h, j) + h.og, g: j, r: 'OG', key }, geo); out.fenster.push(f); out.erlaubt.push(f); } }
      k++;
    });
  }
  for (const t of LADENTUER[h.nr] || []) out.laeden.push({ c: [t[0], t[1]], id: t[2] });
  return out;
}

// ---- Prüfung eines Erzeugers an einer Liste von Körpern ----
function pruefe(Gen, HS, Gen2) {
  const E = { HI0: [], HI1: [], HI2: [], HI3: [], HI4: [], HI5: [], HI6: [], HI7: [], HI8: [] }, Z = { wohnhaeuser: 0, wohnungen: 0, tueren: 0, laeden: 0, fenster: 0, wandproben: 0, raeume: 0, fensterOffen: 0, zugangEigen: 0, zuKlein: 0 }, gruen = [];
  const ok = (n, b, t) => { if (!b) E[n].push(t); return b; };
  for (const h of HS) {
    const nr = h.nr, so = soll(h), vorher = {}; for (const k in E) vorher[k] = E[k].length;
    for (const d of so.datenfehler) E.HI0.push(nr + ': ' + d);
    let H; try { H = Gen.haus(nr); } catch (e) { H = null; }
    const wohn = wohnhaus(h); if (wohn) Z.wohnhaeuser++;
    if (!H) { for (const k in E) if (k !== 'HI0' && (k !== 'HI7' || wohn)) E[k].push(nr + ': kein Haus vom Erzeuger'); continue; }
    const R = H.raeume || [], O = H.oeffnungen || [], T = H.treppen || []; Z.raeume += R.length;
    const B = (x, z, y) => { const b = Gen.boden(nr, x, z, y); return b === undefined ? null : b; };
    const quer = (w, y, aussen, innen, seit) => { const sx = w.c[0] + (w.d ? w.d[0] * (seit || 0) : 0), sz = w.c[1] + (w.d ? w.d[1] * (seit || 0) : 0);
      return Gen.strahl(nr, [sx - w.n[0] * aussen, y, sz - w.n[1] * aussen], [sx + w.n[0] * innen, y, sz + w.n[1] * innen]); };
    const laengs = (o, w) => Math.abs((w.c[0] - o.c[0]) * w.d[0] + (w.c[1] - o.c[1]) * w.d[1]);
    const quer0 = (o, w) => Math.abs((o.c[0] - w.c[0]) * w.n[0] + (o.c[1] - w.c[1]) * w.n[1]);
    const raumBei = (x, z, y) => R.find(r => Math.abs(r.y - y) < 0.05 && G.drin(r.poly, x, z) && !(r.loecher || []).some(L => G.drin(L, x, z)));
    // HI1 Türen
    for (const t of so.tueren) { Z.tueren++; const name = 'Tür ' + t.r + ' Wand ' + t.wand;
      const o = O.find(q => q.art === 'tuer' && quer0(q, t) <= REGELN.tol && laengs(q, t) <= REGELN.tol && Math.abs(q.y0 - t.y) <= REGELN.tol);
      if (!ok('HI1', !!o, nr + ' ' + name + ': keine Öffnung ±5 cm über dem Punkt')) continue;
      if (!ok('HI1', o.b >= REGELN.tuerB && o.y1 - o.y0 >= REGELN.tuerH, nr + ' ' + name + ': Öffnung ' + (+o.b).toFixed(2) + ' × ' + (o.y1 - o.y0).toFixed(2) + ' m zu klein')) continue;
      const ix = t.c[0] + t.n[0] * REGELN.tuerTief, iz = t.c[1] + t.n[1] * REGELN.tuerTief, b = B(ix, iz, t.y + REGELN.tuerHoehe);
      if (!ok('HI1', b !== null && Math.abs(b - t.y) <= REGELN.tuerHoehe && R.some(r => r.geschoss === 0 && Math.abs(r.y - h.z) <= REGELN.tol && G.drin(r.poly, ix, iz)), nr + ' ' + name + ': dahinter kein Raum im EG (Boden ' + b + ')')) continue;
      ok('HI1', Gen.frei(nr, t.c[0] + t.n[0] * 0.35, t.c[1] + t.n[1] * 0.35, t.y, REGELN.r), nr + ' ' + name + ': Figur passt nicht durch (0,35 m hinter der Wandlinie)');
      for (const y of [1.0, 1.9]) for (const sw of [0, -0.35, 0.35]) ok('HI1', quer(t, t.y + y, 0.9, REGELN.tuerTief, sw), nr + ' ' + name + ': Strahl durch die Tür gesperrt (Höhe ' + y + ', seitlich ' + sw + ')'); }
    for (const l of so.laeden) { Z.laeden++; let bi = 0, bm = 1e9; for (let i = 0; i < h.p.length; i++) { const e = G.abst(l.c[0], l.c[1], h.p[i], h.p[(i + 1) % h.p.length]); if (e < bm) { bm = e; bi = i; } }
      const wa = G.wand(h.p, bi, l.c), A = h.p[bi], Bq = h.p[(bi + 1) % h.p.length], dx = Bq[0] - A[0], dz = Bq[1] - A[1], tt = Math.max(0, Math.min(1, ((l.c[0] - A[0]) * dx + (l.c[1] - A[1]) * dz) / (dx * dx + dz * dz || 1)));
      const w = { c: [A[0] + dx * tt, A[1] + dz * tt], d: wa.d, n: wa.n };
      ok('HI1', O.some(q => q.art === 'tuer' && quer0(q, w) <= REGELN.tol && laengs(q, w) <= (q.b || 0) / 2 + REGELN.ladenTol), nr + ' Ladentür ' + l.id + ': keine Tür-Öffnung am Punkt aus der Karte'); }
    // HI2 Fenster
    for (const f of so.fenster) { Z.fenster++;
      const hier = O.filter(q => q.art === 'fenster' && Math.hypot(q.c[0] - f.c[0], q.c[1] - f.c[1]) <= REGELN.tol);
      if (!ok('HI2', hier.length > 0, nr + ' Fenster ' + f.r + ' G' + f.g + ' Wand ' + f.wand + ': keine Öffnung ±5 cm')) continue;
      const brmin = f.r === 'S' ? 0 : REGELN.bruestung, bod = ebene(h, f.g);
      const im = hier.find(q => q.y0 >= f.y0 - REGELN.tol && q.y1 <= f.y1 + REGELN.tol && q.y1 - q.y0 >= REGELN.minHoehe && q.y0 - bod >= brmin - REGELN.tol && q.b >= REGELN.minB && q.b <= f.b - REGELN.pfeiler + 1e-9);
      if (!ok('HI2', !!im, nr + ' Fenster ' + f.r + ' G' + f.g + ': keine Öffnung im Band ' + f.y0.toFixed(2) + '–' + f.y1.toFixed(2) + ', Brüstung ≥ ' + brmin + ', Breite 0,6…Achse−0,2 (' + hier.map(q => (+q.b).toFixed(2) + '×' + q.y0.toFixed(2) + '–' + q.y1.toFixed(2)).join(' ') + ')')) continue;
      if (ok('HI2', quer(f, (im.y0 + im.y1) / 2, 1.0, 0.6), nr + ' Fenster ' + f.r + ' G' + f.g + ': Strahl durch die Mitte gesperrt')) Z.fensterOffen++; }
    // HI3 Wände: Rasterwände dicht abgetastet; erlaubt ist nur, was das Soll an dieser Stelle als Öffnung kennt (Achse, Band)
    const erlaubt = (Wi, x, z, y) => so.erlaubt.some(e => e.wand === Wi && Math.abs((x - e.c[0]) * e.d[0] + (z - e.c[1]) * e.d[1]) <= e.b / 2 && y >= e.y0 - 1e-6 && y <= e.y1 + 1e-6)
      && O.some(o => (o.art === 'fenster' || o.art === 'tuer') && quer0(o, { c: [x, z], n: so.nWand[Wi] }) <= REGELN.tol && Math.abs((x - o.c[0]) * so.dWand[Wi][0] + (z - o.c[1]) * so.dWand[Wi][1]) <= o.b / 2 && y >= o.y0 - 1e-6 && y <= o.y1 + 1e-6);   // nur, wo das Soll eine Öffnung erlaubt UND der Erzeuger eine meldet (Befund 3/15)
    for (let i = 0; i < h.p.length; i++) {
      const A = h.p[i], Bq = h.p[(i + 1) % h.p.length], l = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]); if (l < 0.6) continue;
      const wa = G.wand(h.p, i), raster = so.rasterKante.has(i);
      if (!raster && innenKante(h, i)) continue;   // Wand zu einem Körper desselben Hauses: Durchgänge erlaubt (WH7)
      const schritt = raster ? REGELN.wandSchritt : REGELN.hofSchritt;
      for (let t = 0.3; t <= l - 0.3; t += schritt) { const c = [A[0] + wa.d[0] * t, A[1] + wa.d[1] * t];
        for (let g = 0; g < h.geschosse; g++) { const y0 = ebene(h, g), hh = hoeheG(h, g);
          for (const y of raster ? [y0 + 0.3, y0 + hh / 2, y0 + hh - 0.15] : [y0 + hh / 2]) {
            if (raster && erlaubt(i, c[0], c[1], y)) continue;
            if (!raster && O.some(o => (o.art === 'tuer' || o.art === 'durchgang') && G.abst(o.c[0], o.c[1], A, Bq) <= REGELN.tol && Math.abs((c[0] - o.c[0]) * wa.d[0] + (c[1] - o.c[1]) * wa.d[1]) <= o.b / 2 && y <= o.y1)) continue;
            Z.wandproben++; ok('HI3', !quer({ c, n: wa.n }, y, 1.0, 1.0), nr + ' Wand ' + i + (raster ? '' : ' (ohne Raster)') + ' bei ' + t.toFixed(1) + ' m, G' + g + ', Höhe ' + (y - y0).toFixed(2) + ': Strahl geht durch'); } }
        if (raster && !so.erlaubt.some(e => e.wand === i && Math.abs((c[0] - e.c[0]) * e.d[0] + (c[1] - e.c[1]) * e.d[1]) <= e.b / 2 && e.y0 <= h.z + 0.5)) ok('HI3', !Gen.frei(nr, c[0], c[1], h.z, REGELN.r), nr + ' Wand ' + i + ' bei ' + t.toFixed(1) + ' m: Figur steht in der Wand'); }
    }
    // HI4 kein Fall
    const nutzbar = nutzbarK(h); if (!nutzbar) Z.zuKlein++;
    for (const r of R) { let n = 0, f = 0; const xs = r.poly.map(q => q[0]), zs = r.poly.map(q => q[1]);
      for (const L of r.loecher || []) for (const p of L) ok('HI4', T.some(t => G.drin(t.poly, p[0], p[1]) || G.randAbst(t.poly, p[0], p[1]) <= REGELN.tol), nr + ' Raum ' + r.id + ': Loch ohne Treppe bei ' + p.map(v => v.toFixed(2)).join(','));
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += REGELN.raster) for (let z = Math.min(...zs); z <= Math.max(...zs); z += REGELN.raster) {
        if (!G.drin(r.poly, x, z) || G.randAbst(r.poly, x, z) < REGELN.rand) continue;
        if ((r.loecher || []).some(L => G.drin(L, x, z) || G.randAbst(L, x, z) < REGELN.raster) || T.some(t => G.drin(t.poly, x, z) || G.randAbst(t.poly, x, z) < REGELN.raster)) continue;
        n++; const b = B(x, z, r.y + 0.05); if (b === null || Math.abs(b - r.y) > REGELN.bodenTol) { if (f++ < 1) E.HI4.push(nr + ' Raum ' + r.id + ': Boden bei ' + x.toFixed(2) + ',' + z.toFixed(2) + ' = ' + b + ' statt ' + r.y.toFixed(2)); } }
      ok('HI4', n > 0 || !nutzbar, nr + ' Raum ' + r.id + ': keine Fläche'); }
    // HI5 Geschosse und Wege
    if (nutzbar) {
      for (let g = 0; g < h.geschosse; g++) ok('HI5', R.some(r => r.geschoss === g && Math.abs(r.y - ebene(h, g)) <= REGELN.tol), nr + ': kein Raum im Geschoss ' + g + ' auf ' + ebene(h, g).toFixed(2) + ' m');
      let starts = so.tueren.map(t => ({ c: t.c, n: t.n, y: t.y, haupt: t.r === 'T' || t.r === 'H' }));
      if (!starts.length) { const o = O.find(q => q.art === 'durchgang' || q.art === 'tuer');   // Körper ohne eigene Tür (653 im Soll): Zugang vom Erzeuger (WH7)
        if (o) { let bi = -1, bm = 1e9; for (let i = 0; i < h.p.length; i++) { const e = G.abst(o.c[0], o.c[1], h.p[i], h.p[(i + 1) % h.p.length]); if (e < bm) { bm = e; bi = i; } }
          Z.zugangEigen++;
          if (ok('HI5', bm <= REGELN.tol && !so.rasterKante.has(bi), nr + ': eigener Zugang nicht auf einer Wand ohne Raster (' + bm.toFixed(2) + ' m, Wand ' + bi + ')')) {
            if (o.art === 'durchgang') ok('HI5', innenKante(h, bi) && (GESCHW[h.haus] || []).some(k => k.nr !== nr && ((Gen.haus(k.nr) || {}).oeffnungen || []).some(q => q.art === 'durchgang' && Math.hypot(q.c[0] - o.c[0], q.c[1] - o.c[1]) <= REGELN.tol)), nr + ': Durchgang ohne Gegenstück am Nachbarkörper');
            const wa = G.wand(h.p, bi, o.c); starts = [{ c: o.c, n: wa.n, y: o.y0, haupt: true }]; } } }
      // WH56 (Lauf H 11): Hat der Körper im Soll nur Ladentüren (L) und Obergeschosse, gilt eine Hoftür des Erzeugers als Hauseingang – unter denselben
      // Bedingungen wie der eigene Zugang oben (WH7): auf einer Wand ohne Raster, am Umriss. Die Ladentüren bleiben Starts.
      if (starts.length && so.tueren.every(t => t.r === 'L') && h.geschosse >= 2) for (const o of O.filter(q => q.art === 'tuer' && (q.hof || q.r === 'Hof') && Math.abs(q.y0 - h.z) < 0.3)) {
        let bi = -1, bm = 1e9; for (let i = 0; i < h.p.length; i++) { const e = G.abst(o.c[0], o.c[1], h.p[i], h.p[(i + 1) % h.p.length]); if (e < bm) { bm = e; bi = i; } }
        Z.zugangEigen++;
        if (ok('HI5', bm <= REGELN.tol && !so.rasterKante.has(bi), nr + ': Hoftür nicht auf einer Wand ohne Raster (' + bm.toFixed(2) + ' m, Wand ' + bi + ')')) { const wa = G.wand(h.p, bi, o.c); starts.forEach(q => { q.haupt = false; }); starts.unshift({ c: o.c, n: wa.n, y: o.y0, haupt: true }); } }
      if (ok('HI5', starts.length > 0, nr + ': keine Tür, kein Zugang') && R.length) {
        const xs = h.p.map(q => q[0]), zs = h.p.map(q => q[1]), x0 = Math.min(...xs) - 1, z0 = Math.min(...zs) - 1, nx = Math.ceil((Math.max(...xs) + 1 - x0) / REGELN.raster), nz = Math.ceil((Math.max(...zs) + 1 - z0) / REGELN.raster);
        const flute = st => { const sx = Math.round((st.c[0] + st.n[0] * REGELN.tuerTief - x0) / REGELN.raster), sz = Math.round((st.c[1] + st.n[1] * REGELN.tuerTief - z0) / REGELN.raster);
          const y0 = B(x0 + sx * REGELN.raster, z0 + sz * REGELN.raster, st.y + REGELN.tuerHoehe), besucht = new Set(), erreicht = new Set(), Q = [];
          if (y0 !== null) { Q.push([sx, sz, y0]); besucht.add(sx + ',' + sz + ',' + Math.round(y0 * 50)); }
          let it = 0;
          while (Q.length && it++ < 400000) { const [ix, iz, y] = Q.pop(), x = x0 + ix * REGELN.raster, z = z0 + iz * REGELN.raster, rm = raumBei(x, z, y); if (rm) erreicht.add(rm.id);
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const jx = ix + dx, jz = iz + dz; if (jx < 0 || jz < 0 || jx > nx || jz > nz) continue;
              const X = x0 + jx * REGELN.raster, Zz = z0 + jz * REGELN.raster, b = B(X, Zz, y); if (b === null || b < y - REGELN.stufe || b > y + REGELN.stufe || !Gen.frei(nr, X, Zz, b, REGELN.r)) continue;
              const key = jx + ',' + jz + ',' + Math.round(b * 50); if (besucht.has(key)) continue; besucht.add(key); Q.push([jx, jz, b]); } }
          return erreicht; };
        const alle = new Set(), haupt = starts.find(s => s.haupt) || starts[0]; let hauptG = new Set();
        for (const st of starts) { const e = flute(st); for (const id of e) alle.add(id); if (st === haupt) hauptG = new Set(R.filter(r => e.has(r.id)).map(r => r.geschoss)); }
        const fehlt = R.filter(r => !alle.has(r.id));
        ok('HI5', fehlt.length === 0, nr + ': ' + fehlt.length + ' von ' + R.length + ' Räumen ohne Weg von einer Tür (' + fehlt.slice(0, 3).map(r => r.id).join(', ') + ')');
        ok('HI5', hauptG.size >= h.geschosse, nr + ': ab der Haustür ' + hauptG.size + ' von ' + h.geschosse + ' Geschossen erreicht');
      } else if (!R.length) E.HI5.push(nr + ': keine Räume');
    }
    // HI6 fest
    ok('HI6', JSON.stringify(Gen.haus(nr)) === JSON.stringify(H), nr + ': zweiter Aufruf anders');
    if (Gen2) { ok('HI6', JSON.stringify(Gen2.haus(nr)) === JSON.stringify(H), nr + ': in anderer Reihenfolge erzeugt anders');
      const P0 = h.p[0], P1 = h.p[1], m = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2], wa = G.wand(h.p, 0), q = [m[0] + wa.n[0] * 1.2, m[1] + wa.n[1] * 1.2];
      const antw = gg => JSON.stringify([gg.boden(nr, q[0], q[1], h.z + 0.3), gg.frei(nr, q[0], q[1], h.z, REGELN.r), gg.strahl(nr, [m[0] - wa.n[0], h.z + 1.5, m[1] - wa.n[1]], [q[0], h.z + 1.5, q[1]]),
        gg.boden(nr, q[0], q[1], ebene(h, h.geschosse - 1) + 0.3)]);
      const a1 = antw(Gen); ok('HI6', a1 === antw(Gen2) && a1 === antw(Gen), nr + ': Antworten von boden/frei/strahl nicht fest'); }
    // HI7 Treppenhaus und Wohnungen (H1, nur Wohnhäuser)
    if (wohn && MIT_HI7) {
      const haupt = so.tueren.filter(t => t.r === 'T' || t.r === 'H');
      const th = R.filter(r => r.art === 'treppenhaus' && r.geschoss === 0);
      const hinter = haupt.find(t => th.some(r => G.drin(r.poly, t.c[0] + t.n[0] * REGELN.tuerTief, t.c[1] + t.n[1] * REGELN.tuerTief)));
      if (ok('HI7', !!hinter, nr + ': hinter keiner Haustür (0,9 m) ein Treppenhaus im EG'))
        ok('HI7', T.some(t => t.poly.some(p => th.some(r => G.drin(r.poly, p[0], p[1]) || G.randAbst(r.poly, p[0], p[1]) <= REGELN.tol))), nr + ': keine Treppe beginnt im Treppenhaus');
      const W = {}; for (const r of R) if (r.wohnung) (W[r.wohnung] = W[r.wohnung] || []).push(r);
      for (let g = 1; g < h.geschosse; g++) ok('HI7', Object.values(W).some(L => L[0].geschoss === g), nr + ': keine Wohnung im Geschoss ' + g);
      const innen = r => { const xs = r.poly.map(q => q[0]), zs = r.poly.map(q => q[1]); let best = null, bd = 0;
        for (let x = Math.min(...xs); x <= Math.max(...xs); x += REGELN.raster) for (let z = Math.min(...zs); z <= Math.max(...zs); z += REGELN.raster) {
          if (!G.drin(r.poly, x, z) || T.some(t => G.drin(t.poly, x, z))) continue; const d = G.randAbst(r.poly, x, z); if (d > bd) { bd = d; best = [x, z]; } } return bd >= 0.4 ? best : null; };
      for (const [w, L] of Object.entries(W)) { Z.wohnungen++; const fl = L.reduce((s, r) => s + Math.abs(G.flaeche(r.poly)), 0);
        ok('HI7', fl >= REGELN.wohnMin, nr + ' Wohnung ' + w + ': ' + fl.toFixed(1) + ' m² (< ' + REGELN.wohnMin + ')');
        ok('HI7', fl <= REGELN.wohnMax, nr + ' Wohnung ' + w + ': ' + fl.toFixed(0) + ' m² (> ' + REGELN.wohnMax + ')');
        for (const r of L) { const a = Math.abs(G.flaeche(r.poly)), q = innen(r); ok('HI7', a >= REGELN.raumMin && q && G.randAbst(r.poly, q[0], q[1]) >= REGELN.raumHalb, nr + ' Raum ' + r.id + ': ' + a.toFixed(1) + ' m², schmaler als ' + (2 * REGELN.raumHalb) + ' m'); }
        if (fl >= REGELN.wohnTeilen && ok('HI7', L.length >= 2, nr + ' Wohnung ' + w + ': ' + fl.toFixed(0) + ' m² in einem Raum (keine Innenwände)')) {
          // je Raum bis zu 5 Punkte (0,4 m vom Rand, über den Raum verteilt); eine Wand trennt, wenn ein Strahl zwischen Punkten zweier Räume gesperrt ist
          const punkte = r => { const xs = r.poly.map(q => q[0]), zs = r.poly.map(q => q[1]), L2 = [];
            for (let x = Math.min(...xs); x <= Math.max(...xs); x += REGELN.raster) for (let z = Math.min(...zs); z <= Math.max(...zs); z += REGELN.raster) if (G.drin(r.poly, x, z) && !T.some(t => G.drin(t.poly, x, z)) && G.randAbst(r.poly, x, z) >= 0.4) L2.push([x, z]);
            return L2.length <= 5 ? L2 : [0, 0.25, 0.5, 0.75, 1].map(f => L2[Math.round(f * (L2.length - 1))]); };
          const P = L.map(punkte); let wand = false;
          for (let i = 0; i < P.length && !wand; i++) for (let j = i + 1; j < P.length && !wand; j++) for (const a of P[i]) { for (const b of P[j]) if (!Gen.strahl(nr, [a[0], L[0].y + 1.5, a[1]], [b[0], L[0].y + 1.5, b[1]])) { wand = true; break; } if (wand) break; }
          ok('HI7', wand, nr + ' Wohnung ' + w + ': kein Raumpaar durch eine Wand getrennt'); } }
      // Trennung im 1. OG: Flutung ab einem Raum jeder Wohnung, ohne Treppenhaus, erreicht keine fremde Wohnung
      for (let gT = 0; gT < h.geschosse; gT++) { const y1 = ebene(h, gT), WG = Object.entries(W).filter(([, L]) => L[0].geschoss === gT);
        if (WG.length > 1) for (const [w, L] of WG) { const st = innen(L[0]); if (!st) continue;
          const seen = new Set(), Q = [[st[0], st[1]]], fremd = new Set(); seen.add(st.join(',')); let it = 0;
          while (Q.length && it++ < 60000) { const [x, z] = Q.pop(), rm = raumBei(x, z, y1); if (rm && rm.wohnung && rm.wohnung !== w) fremd.add(rm.wohnung);
            for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = +(x + dx * REGELN.raster).toFixed(3), Zz = +(z + dz * REGELN.raster).toFixed(3), k = X + ',' + Zz; if (seen.has(k)) continue; seen.add(k);
              const b = B(X, Zz, y1); if (b === null || Math.abs(b - y1) > REGELN.bodenTol || !Gen.frei(nr, X, Zz, b, REGELN.r)) continue; const r2 = raumBei(X, Zz, y1); if (!r2 || r2.art === 'treppenhaus' || r2.art === 'flur') continue; /* Treppenhaus und Hausflur sind gemeinsame Wege (WH19) */ Q.push([X, Zz]); } }
          ok('HI7', fremd.size === 0, nr + ' Wohnung ' + w + ': ohne Treppenhaus erreichbar sind ' + [...fremd].join(', ')); } }
    }
    // HI8 Treppen: Stufen nur aus boden gemessen, in 5-cm-Schritten entlang der Laufachse
    if (MIT_HI7) for (const l of H.laeufe || []) { const p = l.poly; if (!p || p.length < 4) continue;
      let a = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], b = [(p[2][0] + p[3][0]) / 2, (p[2][1] + p[3][1]) / 2]; if (l.y0 > l.y1) [a, b] = [b, a]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue;
      let y = B(a[0], a[1], Math.min(l.y0, l.y1) + 0.01), maxS = 0; if (y === null) { E.HI8.push(nr + ': Lauf ohne Boden am Antritt'); continue; }
      for (let t = 0.05; t <= len - 0.02; t += 0.05) { const x = a[0] + (b[0] - a[0]) * t / len, z = a[1] + (b[1] - a[1]) * t / len, yn = B(x, z, y); if (yn === null) break; maxS = Math.max(maxS, Math.abs(yn - y)); y = yn; }
      ok('HI8', maxS <= REGELN.stufeMax + 1e-6, nr + ': Stufe ' + maxS.toFixed(2) + ' m (> ' + REGELN.stufeMax + ')'); }
    if (Object.keys(E).every(k => E[k].length === vorher[k])) gruen.push(nr);
  }
  return { E, Z, gruen };
}

function bericht(titel, r, n) {
  console.log('== ' + titel + ' (' + n + ' Körper) – Türen ' + r.Z.tueren + ', Ladentüren aus der Karte ' + r.Z.laeden + ', Fenster ' + r.Z.fenster + ' (als Öffnung frei: ' + r.Z.fensterOffen + '), Wandproben ' + r.Z.wandproben + ', Räume ' + r.Z.raeume + ', Zugang über eigene Öffnung des Erzeugers ' + r.Z.zugangEigen + ', ohne Stehfläche ' + r.Z.zuKlein);
  let alle = true;
  for (const k of Object.keys(r.E)) { const L = r.E[k]; if (L.length) alle = false; console.log(k + (L.length ? ' ROT (' + L.length + ')' : ' grün')); for (const t of L.slice(0, process.argv.includes('--alle') ? 1e9 : 4)) console.log('   ' + t); }
  console.log('Körper ganz grün: ' + r.gruen.length + ' von ' + n);
  return alle;
}

const rueck = (gen, L) => { for (const h of L.slice().reverse()) try { gen.haus(h.nr); } catch (e) { } return gen; };
const zieh = (L, n) => { if (!n || n >= L.length) return L; const out = [], st = L.length / n; for (let i = 0; i < n; i++) out.push(L[Math.floor(i * st)]); return out; };   // feste Stichprobe, gleichmäßig über die Liste
const NUR = arg('--nur', '');   // --nur wohn: nur Wohnhäuser (Ziel von H1)
const NRN = arg('--nr', '') ? new Set(arg('--nr', '').split(',').map(Number)) : null;   // --nr a,b,c: nur diese Körper
const HS = zieh(S.haeuser.filter(h => (NUR !== 'wohn' || wohnhaus(h)) && (!NRN || NRN.has(h.nr))), +arg('--stichprobe', 0));
const MIT_HI7 = !process.argv.includes('--gegenprobe');   // Muster des H0 kennt kein Treppenhaus; HI7 hat eigene Gegenproben (--gegenprobe-h1)

if (process.argv.includes('--gegenprobe')) {
  const M = require('./lib/h0-muster.cjs');
  const r0 = pruefe(M.erstelle(S, ''), HS, rueck(M.erstelle(S, ''), HS)); bericht('Muster ohne Mutation', r0, HS.length);
  const gr = HS.filter(h => r0.gruen.includes(h.nr)), GH = zieh(gr.filter(h => !hatTuer(h)), 10).concat(zieh(gr.filter(hatTuer), 40));
  console.log('Gegenproben an ' + GH.length + ' grünen Körpern, davon ohne eigene Tür ' + GH.filter(h => !hatTuer(h)).length + ', mit Ladentür aus der Karte ' + GH.filter(h => LADENTUER[h.nr]).length);
  if (GH.length < 20) { console.log('GEGENPROBE: zu wenig grüne Körper am Muster (' + GH.length + ')'); process.exit(1); }
  const MUT = { fenster6cm: 'HI2', glas: 'HI2', fensterschmal: 'HI2', bruestung: 'HI2', tuer: 'HI1', tuerschmal: 'HI1', ladentuer: 'HI1', wand: 'HI3', wandstueck: 'HI3', hofwand: 'HI3',
    loch: 'HI4', lochfrei: 'HI4', treppe: 'HI5', flach: 'HI5', zugang: 'HI5', zufall: 'HI6', zufallstrahl: 'HI6' };
  let rot = 0; const n = Object.keys(MUT).length;
  const rk = pruefe(M.erstelle(S, ''), GH, rueck(M.erstelle(S, ''), GH)); const kontrolle = Object.values(rk.E).every(L => !L.length);
  console.log('Kontrolle (ohne Mutation, ' + GH.length + ' Körper): ' + (kontrolle ? 'grün' : 'ROT'));
  for (const [m, regel] of Object.entries(MUT)) { const r = pruefe(M.erstelle(S, m), GH, rueck(M.erstelle(S, m), GH)); const schlaegt = r.E[regel].length > 0; if (schlaegt) rot++;
    console.log('Mutation ' + m + ' → ' + regel + ': ' + (schlaegt ? 'ROT (' + r.E[regel].length + ', z. B. ' + r.E[regel][0] + ')' : 'grün – Prüfung schlägt NICHT an')); }
  console.log('GEGENPROBE: ' + rot + ' von ' + n + ' schlagen an' + (kontrolle ? '' : ' – Kontrolle rot, ungültig'));
  process.exit(rot === n && kontrolle ? 0 : 1);
}

const modul = arg('--erzeuger', path.join(ROOT, 'src/k3/innen_gen.js'));
let Gen = null, Gen2 = null;
try { const m = require(path.resolve(modul)), K = m.InnenGen || (m.K3 && m.K3.InnenGen) || m; Gen = K.erstelle(S, arg('--mut', '')); Gen2 = K.erstelle(S, arg('--mut', '')); } catch (e) { console.log('ERZEUGER FEHLT: ' + path.relative(ROOT, path.resolve(modul)) + ' (' + String(e.message).split('\n')[0].replace(/'\/[^']*'/, '') + ')'); }
if (!Gen) {
  const innen = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8')), mitRaum = new Set(innen.raeume.map(r => r.haus).filter(Boolean));
  const so = HS.map(soll), nT = so.reduce((s, q) => s + q.tueren.length, 0), nF = so.reduce((s, q) => s + q.fenster.length, 0), nD = so.reduce((s, q) => s + q.datenfehler.length, 0), nL = so.reduce((s, q) => s + q.laeden.length, 0);
  console.log('AUSGANGSWERT: Räume heute ' + innen.raeume.length + ' (innen-daten.json), Körper mit Raster und Raum ' + HS.filter(h => mitRaum.has(h.haus)).length + ' von ' + HS.length + '; Fenster als Öffnung 0 von ' + nF + '; Türen ' + nT + ', Ladentüren aus der Karte ' + nL + '; Datenfehler im Soll ' + nD);
  console.log('HI0 ' + (nD ? 'ROT (' + nD + ')' : 'grün')); for (const k of ['HI1', 'HI2', 'HI3', 'HI4', 'HI5', 'HI6']) console.log(k + ' ROT (kein Erzeuger)');
  process.exit(1);
}
rueck(Gen2, HS);   // Reihenfolge-Gegenlauf: zweiter Erzeuger bekommt die Körper rückwärts zuerst
if (process.argv.includes('--gegenprobe-h1')) {   // H1: Mutationen des echten Erzeugers (erstelle(S, mut)), je Regel rot
  const MUT7 = { eineWohnung: 'HI7', steil: 'HI8', keinewand: 'HI7', wohnungoffen: 'HI7', ohnetreppenhaus: 'HI7', jederaum: 'HI7', keinegeschosse: 'HI5', treppeloch: 'HI5', bodenloch: 'HI4', wandloch: 'HI3', fensterzu: 'HI2', tuerzu: 'HI1' };
  const m = require(path.resolve(modul)), K = m.InnenGen || (m.K3 && m.K3.InnenGen) || m, r0 = pruefe(K.erstelle(S, ''), HS, rueck(K.erstelle(S, ''), HS)), GH = zieh(HS.filter(h => r0.gruen.includes(h.nr)), 40);
  console.log('Stichprobe ' + HS.length + ' Körper, davon grün ' + r0.gruen.length + '; Gegenproben an ' + GH.length + ' grünen');
  const rk = pruefe(K.erstelle(S, ''), GH, rueck(K.erstelle(S, ''), GH)), kon = Object.values(rk.E).every(L => !L.length); let rot = 0;
  console.log('Kontrolle (' + GH.length + ' Körper, ohne Mutation): ' + (kon ? 'grün' : 'ROT ' + Object.entries(rk.E).filter(([, L]) => L.length).map(([k, L]) => k + ' ' + L.length + ': ' + L[0]).join(' | ')));
  for (const [mu, regel] of Object.entries(MUT7)) { const r2 = pruefe(K.erstelle(S, mu), GH, rueck(K.erstelle(S, mu), GH)), sl = r2.E[regel].length > 0; if (sl) rot++;
    console.log('Mutation ' + mu + ' → ' + regel + ': ' + (sl ? 'ROT (' + r2.E[regel].length + ', z. B. ' + r2.E[regel][0] + ')' : 'grün – Prüfung schlägt NICHT an')); }
  console.log('GEGENPROBE H1: ' + rot + ' von ' + Object.keys(MUT7).length + ' schlagen an' + (kon ? '' : ' – Kontrolle rot, ungültig'));
  process.exit(rot === Object.keys(MUT7).length && kon ? 0 : 1);
}
{ const K3g = require(path.resolve(modul)), Kg = K3g.InnenGen || (K3g.K3 && K3g.K3.InnenGen) || K3g, G3 = Kg.erstelle(S, ''), t0 = process.hrtime.bigint();   // Zeit je Haus, erster Aufruf
  let mx = 0, mxNr = 0; for (const h of HS) { const t1 = process.hrtime.bigint(); G3.haus(h.nr); const d = Number(process.hrtime.bigint() - t1) / 1e6; if (d > mx) { mx = d; mxNr = h.nr; } }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / Math.max(1, HS.length);
  console.log('Zeit je Haus (erster Aufruf, ' + HS.length + ' Körper): Mittel ' + ms.toFixed(2) + ' ms (Grenze ' + REGELN.zeitJeHaus + '), höchstens ' + mx.toFixed(1) + ' ms bei ' + mxNr + ' (Grenze ' + REGELN.zeitMax + ') ' + (ms <= REGELN.zeitJeHaus && mx <= REGELN.zeitMax ? 'grün' : 'ROT'));
  if (ms > REGELN.zeitJeHaus || mx > REGELN.zeitMax) process.exitCode = 1; }
const t = Date.now(), r = pruefe(Gen, HS, Gen2), alle = bericht('Erzeuger ' + path.basename(modul), r, HS.length);
console.log('Zeit ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
process.exit(alle && !process.exitCode ? 0 : 1);
