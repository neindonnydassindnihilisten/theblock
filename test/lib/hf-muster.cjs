// Prüfmittel für test/k3-fassade.cjs (Lauf H 24): ein Muster-Planer aus der Tabelle, NICHT das Spiel. Nur damit die Gegenproben einen grünen Bezug haben.
// Dazu Teile-Maße, wie die gezeichneten Teile sie haben sollen (Tabelle), und ein Muster-Erzeuger, dessen Türen der Tabelle folgen.
// Mutationen (je eine Regel muss rot werden): achse, bildversatz, durchgang, bandimfeld, ueberhaustuer, zuschmal.
const MUT = { achse: 'HF1c', bildversatz: 'HF1a', durchgang: 'HF1b', bandimfeld: 'HF2a', ueberhaustuer: 'HF3', zuschmal: 'HF3' };
const wand = (h, W) => { const P = h.p, a = P[W.i], b = P[(W.i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { a, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L }; };
const uVon = (w, c) => (c[0] - w.a[0]) * w.d[0] + (c[1] - w.a[1]) * w.d[1];
const hk = h => Math.abs(h.eg - 3.6) < 0.05 ? '36' : Math.abs(h.eg - 4.2) < 0.05 ? '42' : null;

function teile(TAB, mut) { const E = TAB.typen.A.eg, T = {}, rand = E.pfeiler.breite / 2 + E.rahmen.breite;
  for (const [k, H] of [['42', E.hoehen['4.2']], ['36', E.hoehen['3.6']]]) {
    const g = E.pfeiler.breite + E.rahmen.breite;
    for (const [suf, l, r] of [['', rand, rand], ['_el', g, rand], ['_er', rand, g], ['_el_er', g, g]]) T['hf_schau_' + k + suf] = { glas_m: { links: l, rechts: r, unten: H.sockel, oben: H.kaempfer_unten } };
    T['hf_tuer_' + k] = { glas_m: { breite: E.ladentuer.breite, unten: 0, oben: E.ladentuer.hoehe } };
    T['hf_haustuer_' + k] = { glas_m: { breite: E.haustuer.breite, unten: 0, oben: E.haustuer.hoehe } }; }
  return T; }

function plane(S, TAB, ART, mut, Gen) {
  const A = TAB.typen.A, E = A.eg, TYPA = new Set(A.bauarten), fronten = [], haustueren = [], tueren = {};
  const loch = (h, W, w, a, art) => { const u = uVon(w, a.c), H = E.hoehen[hk(h) === '36' ? '3.6' : '4.2'];
    if (mut === 'achse') return art === 'schau' ? { u0: u - (a.b - 0.4) / 2, u1: u + (a.b - 0.4) / 2, y0: a.so, y1: h.eg - a.ge } : { u0: u - Math.min(a.b - 0.4, 2) / 2, u1: u + Math.min(a.b - 0.4, 2) / 2, y0: 0, y1: 2.7 };
    if (art === 'schau') { const r = E.pfeiler.breite / 2 + E.rahmen.breite, g = E.pfeiler.breite + E.rahmen.breite, { eL, eR } = ende(w, a);
      return { u0: u - a.b / 2 + (eL ? g : r), u1: u + a.b / 2 - (eR ? g : r), y0: H.sockel, y1: H.kaempfer_unten }; }
    const b = art === 'tuer' ? E.ladentuer.breite : E.haustuer.breite, y1 = art === 'tuer' ? E.ladentuer.hoehe : E.haustuer.hoehe; return { u0: u - b / 2, u1: u + b / 2, y0: 0, y1 }; };
  const ende = (w, a) => { const u = uVon(w, a.c); return { eL: u - a.b / 2 <= 0.3, eR: w.L - (u + a.b / 2) <= 0.3 }; };
  const teil = (h, W, w, i, art) => { const a = W.achsen[i], k = hk(h), L = loch(h, W, w, a, art), e = ende(w, a), t = { achse: i, art, key: 'hf_' + art + '_' + k + (art === 'schau' ? (e.eL ? '_el' : '') + (e.eR ? '_er' : '') : ''), loch: L, mitte: (L.u0 + L.u1) / 2 };
    (tueren[h.nr] = tueren[h.nr] || []).push({ W, w, L, h, art: art === 'schau' ? 'fenster' : 'tuer' }); return t; };
  const belegt = new Set();
  const HA = S.haeuser.filter(h => TYPA.has(h.art));
  for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r === 'L') belegt.add(h.nr + '|' + W.i + '|' + i); });
  const soll = []; for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r !== 'L') return; let bl = null, bd = a.b / 2 + 0.6;
    for (const l of h.laeden || []) { if (!l.tuer) continue; const dd = Math.hypot(l.tuer[0] - a.c[0], l.tuer[1] - a.c[1]); if (dd < bd) { bd = dd; bl = l.id; } } soll.push({ h, W, i, laden: bl }); });
  for (const s of soll) { const { h, W, i } = s, w = wand(h, W), ber = A.ladenzone.achsen_je_art[ART[s.laden]] || A.ladenzone.achsen_je_art.standard;
    const frei = j => { const a = W.achsen[j]; return a && (a.r === 'F' || a.r === 'S') && !belegt.has(h.nr + '|' + W.i + '|' + j); };
    let lo = i, hi = i; const max = mut === 'zuschmal' ? 1 : ber[1];
    while (hi - lo + 1 < max) { if (frei(hi + 1)) hi++; else if (frei(lo - 1)) lo--; else break; }
    if (mut === 'ueberhaustuer') { const j = W.achsen.findIndex(a => a.r === 'T'); if (j >= 0) { lo = Math.min(lo, j); hi = Math.max(hi, j); } }
    const ax = []; for (let j = lo; j <= hi; j++) { ax.push(j); belegt.add(h.nr + '|' + W.i + '|' + j); }
    const ka = j => { const a = W.achsen[j], u = uVon(w, a.c); return [u - a.b / 2, u + a.b / 2]; };
    const band = mut === 'bandimfeld' ? { u0: ka(i)[0], u1: ka(i)[1] } : { u0: ka(lo)[0], u1: ka(hi)[1] };
    fronten.push({ laden: s.laden, haus: h.nr, wand: W.i, achsen: ax, band, teile: ax.filter(j => W.achsen[j].r !== 'T').map(j => teil(h, W, w, j, j === i ? 'tuer' : 'schau')) }); }
  for (const h of HA) for (const W of h.waende) W.achsen.forEach((a, i) => { if (a.r === 'T') haustueren.push({ haus: h.nr, wand: W.i, teil: teil(h, W, wand(h, W), i, 'haustuer') }); });
  // Muster-Erzeuger: Türen wie der Plan (Mutation durchgang: alte Breite)
  const gen = { haus(nr) { const L = tueren[nr] || []; return { oeffnungen: L.map(({ W, w, L: l, h, art }) => { const um = (l.u0 + l.u1) / 2;
    return { art, i: W.i, c: [w.a[0] + w.d[0] * um, w.a[1] + w.d[1] * um], b: mut === 'durchgang' && art === 'tuer' ? 2.0 : l.u1 - l.u0, y0: h.z + l.y0, y1: h.z + l.y1 }; }) }; } };
  return { fronten, haustueren, gen }; }
module.exports = { plane, teile, MUT };
