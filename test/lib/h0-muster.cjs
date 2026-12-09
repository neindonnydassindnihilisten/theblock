// THE BLOCK – Strang H, H0: Muster-Erzeuger, nur Prüfmittel (nicht das Spiel). Zeigt, dass test/k3-haeuser-innen.cjs grün werden kann;
// seine Mutationen sind die Gegenproben. Ein Raum je Geschoss auf dem Grundriss, Öffnungen an den Achsen des Rasters, gerade Treppe hinter der ersten Tür;
// Körper ohne eigene Tür bekommen eine Hoftür auf der ersten Wand ohne Raster (nicht zu einem Körper desselben Hauses).
// Mutationen: fenster6cm, glas, fensterschmal (1 cm), bruestung (OG 0,1 m), tuer (keine Türen), tuerschmal (0,5 m), ladentuer (Ladentüren 3 m versetzt),
//             wand (Strahl überall frei), wandstueck (Fenster lässt 0,4 m neben der Öffnung durch), hofwand (Wände ohne Raster durchlässig),
//             loch (Loch im EG ohne Meldung), lochfrei (gemeldetes Loch ohne Treppe), treppe (keine Treppe), flach (alle Räume im EG),
//             zugang (Hoftür 1 m im Haus statt auf der Wand), zufall (Fensterhöhe mit Zufall), zufallstrahl (Strahl mit Zufall)
const G = require('./h0-geo.cjs');
const STEIG = 0.18, AUFTRITT = 0.25, BREITE = 1.1, VOR = 1.5;
function erstelle(S, mut) {
  const idx = {}, gesch = {}; for (const h of S.haeuser) { idx[h.nr] = h; (gesch[h.haus] = gesch[h.haus] || []).push(h); } const cache = {};
  const ebenen = h => { const L = []; for (let g = 0; g < h.geschosse; g++) L.push(g === 0 ? h.z : h.z + h.eg + (g - 1) * h.og); return L; };
  const innenKante = (h, i) => { const A = h.p[i], B = h.p[(i + 1) % h.p.length], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return (gesch[h.haus] || []).some(k => k.nr !== h.nr && G.randAbst(k.p, m[0], m[1]) <= 0.1); };
  function bau(h) {
    const P = h.p, Y = ebenen(h), O = [], rk = new Set(h.waende.map(W => W.i)), zz = () => mut === 'zufall' ? Math.random() * 0.01 : 0;
    const fb = a => mut === 'fensterschmal' ? 0.01 : Math.min(1.2, a.b - 0.4);
    let t0 = null;
    for (const W of h.waende) { if (W.i >= P.length) continue; const wa = G.wand(P, W.i, W.achsen[0] && W.achsen[0].c), m = W.achsen.filter(a => a.r !== 'W').length, je = m ? W.og.length / m : 0; let k = 0;
      for (const a of W.achsen) {
        const c = mut === 'fenster6cm' ? [a.c[0] + wa.d[0] * 0.06, a.c[1] + wa.d[1] * 0.06] : a.c;
        if (a.r === 'T' || a.r === 'H' || a.r === 'L') { if (!t0) t0 = { c: a.c, wa };
          if (mut !== 'tuer') { const cc = mut === 'ladentuer' && a.r === 'L' ? [a.c[0] + wa.d[0] * 3, a.c[1] + wa.d[1] * 3] : a.c; O.push({ art: 'tuer', c: cc, b: mut === 'tuerschmal' ? 0.5 : (a.r === 'L' ? Math.min(a.b - 0.4, 2) : 1.2), y0: h.z, y1: h.z + 2.4, d: wa.d }); } }
        if (a.r === 'F' || a.r === 'S') { const y0 = h.z + a.so, y1 = h.z + h.eg - a.ge, rand = Math.max(0, Math.min(0.2, (y1 - y0 - 0.6) / 2)); O.push({ art: 'fenster', c, b: fb(a), y0: Math.max(y0 + rand, a.r === 'F' ? h.z + 0.9 : y0) + zz(), y1: y1 - rand, d: wa.d }); }
        if (a.r === 'W') continue;
        if (je && Number.isInteger(je)) for (let j = 1; j <= je; j++) { const key = W.og[k * je + j - 1]; if (key && !/_wand$/.test(key)) { const y0 = h.z + h.eg + (j - 1) * h.og;
          O.push({ art: 'fenster', c, b: fb(a), y0: y0 + (mut === 'bruestung' ? 0.1 : 0.9) + zz(), y1: y0 + h.og - 0.3, d: wa.d }); } }
        k++; } }
    if (!t0) for (let i = 0; i < P.length; i++) { if (rk.has(i) || innenKante(h, i)) continue; const A = P[i], B = P[(i + 1) % P.length]; if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 2.5) continue;
      const wa = G.wand(P, i), c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; t0 = { c, wa };
      const cc = mut === 'zugang' ? [c[0] + wa.n[0] * 1, c[1] + wa.n[1] * 1] : c; O.push({ art: 'tuer', c: cc, b: 1.2, y0: h.z, y1: h.z + 2.4, d: wa.d, hof: true }); break; }
    // Treppe hinter der ersten Tür
    let tr = null;
    if (t0 && mut !== 'treppe' && mut !== 'flach' && Y.length > 1) { const wa = t0.wa, dy = Math.max(...Y.slice(1).map((y, i) => y - Y[i])), k = Math.ceil(dy / STEIG), lauf = k * AUFTRITT;
      const s = [t0.c[0] + wa.n[0] * VOR, t0.c[1] + wa.n[1] * VOR], q = [wa.d[0] * BREITE / 2, wa.d[1] * BREITE / 2], e = [s[0] + wa.n[0] * lauf, s[1] + wa.n[1] * lauf];
      const poly = [[s[0] - q[0], s[1] - q[1]], [s[0] + q[0], s[1] + q[1]], [e[0] + q[0], e[1] + q[1]], [e[0] - q[0], e[1] - q[1]]];
      if (poly.every(p => G.drin(P, p[0], p[1]) && G.randAbst(P, p[0], p[1]) >= 0.3)) tr = { s, n: wa.n, lauf, poly }; }
    const quadrat = (m, r) => [[m[0] - r, m[1] - r], [m[0] + r, m[1] - r], [m[0] + r, m[1] + r], [m[0] - r, m[1] + r]];
    const vorTuer = t0 ? [t0.c[0] + t0.wa.n[0] * 0.9 + t0.wa.d[0] * 1.5, t0.c[1] + t0.wa.n[1] * 0.9 + t0.wa.d[1] * 1.5] : null;
    const loch = (mut === 'loch' || mut === 'lochfrei') && vorTuer ? quadrat(vorTuer, 0.4) : null;
    const raeume = (mut === 'flach' ? Y.map(() => Y[0]) : Y).map((y, g) => ({ id: h.nr + '-G' + g, geschoss: g, y, poly: P, loecher: (tr ? [tr.poly] : []).concat(mut === 'lochfrei' && g === 0 && loch ? [loch] : []) }));
    return { h, Y: mut === 'flach' ? [Y[0]] : Y, O, tr, loch, rk, aus: { nr: h.nr, raeume, oeffnungen: O.map(o => ({ art: o.art, c: o.c, b: o.b, y0: o.y0, y1: o.y1 })), treppen: tr ? [{ poly: tr.poly }] : [] } };
  }
  const hol = nr => cache[nr] && mut !== 'zufall' ? cache[nr] : (cache[nr] = idx[nr] ? bau(idx[nr]) : null);
  return {
    haus(nr) { const b = hol(nr); return b ? JSON.parse(JSON.stringify(b.aus)) : null; },
    boden(nr, x, z, y) { const b = hol(nr); if (!b || !G.drin(b.h.p, x, z)) return null; let best = null; const nimm = v => { if (v <= y + 0.45 + 1e-9 && (best === null || v > best)) best = v; };
      const imLoch = b.tr && G.drin(b.tr.poly, x, z);
      b.Y.forEach((yy, g) => { if (imLoch) return; if (g === 0 && b.loch && G.drin(b.loch, x, z)) return; nimm(yy); });
      if (imLoch) { const t = (x - b.tr.s[0]) * b.tr.n[0] + (z - b.tr.s[1]) * b.tr.n[1];
        for (let g = 0; g + 1 < b.Y.length; g++) { const dy = b.Y[g + 1] - b.Y[g], k = Math.ceil(dy / STEIG), st = Math.min(k, Math.floor(t / AUFTRITT) + 1); nimm(b.Y[g] + dy * st / k); } }
      return best; },
    frei(nr, x, z, y, r) { const b = hol(nr); return !!b && G.drin(b.h.p, x, z) && G.randAbst(b.h.p, x, z) >= r; },
    strahl(nr, a, c) { if (mut === 'wand') return true; if (mut === 'zufallstrahl' && Math.random() < 0.5) return Math.random() < 0.5;
      const b = hol(nr); if (!b) return true; const P = b.h.p, p = [a[0], a[2]], q = [c[0], c[2]];
      for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], t = G.schnitt(p, q, A, B); if (t === null) continue;
        if (mut === 'hofwand' && !b.rk.has(i)) continue;
        const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, y = a[1] + (c[1] - a[1]) * t;
        const durch = b.O.some(o => (o.art === 'tuer' || mut !== 'glas') && G.abst(o.c[0], o.c[1], A, B) < 0.06 && Math.abs((x - o.c[0]) * o.d[0] + (z - o.c[1]) * o.d[1]) <= o.b / 2 + (mut === 'wandstueck' && o.art === 'fenster' ? 0.4 : 0) && y >= o.y0 && y <= o.y1);
        if (!durch) return false; }
      return true; }
  };
}
module.exports = { erstelle };
