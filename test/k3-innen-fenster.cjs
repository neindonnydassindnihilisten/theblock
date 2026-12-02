// THE BLOCK – Prüfung „Fensterblick auch in nahtlosen Räumen“ (Spur E, Lauf 3, Stück N7; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 16). AUSBAU-E.
// architektur.md 5a: „Fensterblick zeigt die echte Straße“. N1 (Lauf 2) gab nur den Räumen mit Schnitt einen Fensterblick; Kesselhaus (Wohnbereich auf der Empore), Kneipe und
// Lagerhalle hatten Fenster ohne Blick. Eigener Strahl aus den Stadtdaten (haeuser.json, gehwege.json), nicht aus dem Generator. Vor dem Bau geschrieben (Ausgangswert rot).
// Aufruf: node test/k3-innen-fenster.cjs [--daten <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const DATEI = arg.includes('--daten') ? path.resolve(arg[arg.indexOf('--daten') + 1]) : path.join(ROOT, 'art/karte3/innen/innen-daten.json');
// Sollwerte (eigene Tabelle, F66): Auge 1,5 m über dem Boden der Ebene unter dem Fenster, aber im Fenster (10 cm vom Rand: ein hohes Fensterband sieht man nur von seiner Unterkante aus);
// Strahl 80 m; Mitte der Öffnung auf 2 cm; auf der Fassade des eigenen Hauskörpers auf 5 cm; Ziel auf 0,1 m; ein Fenster vor einer Wand näher als 2 m ist ein Fehler (wie V6)
const SOLL = { auge: 1.5, im_fenster: .1, weit: 80, mitte_m: .02, fassade_m: .05, ziel_m: .1, frei_m: 2.0, min_fenster: 8 };
const PRUEF = ['F1 jedes Fenster jedes nahtlosen Raums hat genau einen Fensterblick', 'F2 Punkt auf der Fassade in der Mitte der Öffnung, Richtung nach außen',
  'F3 Augenhöhe: Boden der Ebene + 1,5 m, im Fenster', 'F4 Ziel nachgerechnet (Straße mit Gegenfassade, Haus, frei); keine Brandwand, kein Fenster vor einer Wand',
  'F5 was in der ganzen Öffnung bis 2 m davor steht (Anteil der Fensterhöhe, nächster Körper) – auch dünne Podeste (Lauf 3, zweiter Prüfer N7)'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 14).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const randAbst = (x, z, P) => Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
function schnittT(A, B, C, D) { const r = [B[0] - A[0], B[1] - A[1]], s = [D[0] - C[0], D[1] - C[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-12) return null;
  const t = ((C[0] - A[0]) * s[1] - (C[1] - A[1]) * s[0]) / den, u = ((C[0] - A[0]) * r[1] - (C[1] - A[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null; }
const lies = p => JSON.parse(fs.readFileSync(p, 'utf8'));
let D; try { D = lies(DATEI); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Daten fehlen'])); ende(); }
const HAEUSER = lies(path.join(ROOT, 'art/karte3/stadt-haeuser/haeuser.json')).koerper.filter(k => k.p && k.p.length > 2), GW = lies(path.join(ROOT, 'art/karte3/gehwege.json'));
const GEHWEG = GW.kanten.filter(k => ['gehweg', 'ecke', 'uebergang'].includes(k[2])).map(k => [GW.punkte[k[0]], GW.punkte[k[1]]]);
const NR = D.raeume.filter(r => r.art === 'nahtlos');
// eigener Hauskörper: der Körper der Karte, auf dessen Umriss das Fenster liegt (gleiche Punkte wie eine Hülle des Raums)
const eigen = (r, x, z) => { const H = HAEUSER.filter(k => (r.huelle || []).some(h => JSON.stringify(h.p) === JSON.stringify(k.p))); let best = null; for (const k of H) { const d = randAbst(x, z, k.p); if (!best || d < best[0]) best = [d, k]; } return best; };
function strahl(k, A, n, y) {
  const E = [A[0] + n[0] * SOLL.weit, A[1] + n[1] * SOLL.weit]; let g = null; const hs = [];
  for (const [p, q] of GEHWEG) { const t = schnittT(A, E, p, q); if (t !== null && (g === null || t < g)) g = t; }
  for (const h of HAEUSER) { if (h === k || !(h.unten <= y && h.oben >= y)) continue; let m = null; for (let i = 0; i < h.p.length; i++) { const t = schnittT(A, E, h.p[i], h.p[(i + 1) % h.p.length]); if (t !== null && (m === null || t < m)) m = t; } if (m !== null) hs.push([m, h]); }
  hs.sort((a, b) => a[0] - b[0]); const P = t => [A[0] + (E[0] - A[0]) * t, A[1] + (E[1] - A[1]) * t];
  if (hs.length && (g === null || hs[0][0] < g)) return { ziel: 'haus', d: hs[0][0] * SOLL.weit, p: P(hs[0][0]), haus: hs[0][1].haus };
  if (g !== null) return { ziel: 'strasse', d: g * SOLL.weit, p: P(g), gegen: hs.length ? { haus: hs[0][1].haus, d: hs[0][0] * SOLL.weit } : null };
  return { ziel: 'frei', d: SOLL.weit, p: E };
}
const f1 = [], f2 = [], f3 = [], f4 = [], f5 = [], info5 = [], info = []; let n = 0;
// eigene Rechnung F5: drei Spalten (15/50/85 % der Breite), Strecke 5 cm vor der Fassade bis 2 m; jeder Körper (außer dem eigenen), den die Strecke berührt, verdeckt seine Höhe im Fenster
const beruehrt = (A, B, P) => imPoly(A[0], A[1], P) || imPoly(B[0], B[1], P) || P.some((p, i) => schnittT(A, B, p, P[(i + 1) % P.length]) !== null);
function davor(o, k) { let anteil = 0, best = null; const hoch = o.y1 - o.y0;
  for (const t of [.15, .5, .85]) { const q0 = [o.a[0] + (o.b[0] - o.a[0]) * t + o.n[0] * .05, o.a[1] + (o.b[1] - o.a[1]) * t + o.n[1] * .05], q1 = [q0[0] + o.n[0] * 2, q0[1] + o.n[1] * 2], iv = [];
    for (const h of HAEUSER) { if (h === k) continue; const u = Math.max(h.unten, o.y0), w = Math.min(h.oben, o.y1); if (w <= u || !beruehrt(q0, q1, h.p)) continue; iv.push([u, w]);
      const d = imPoly(q0[0], q0[1], h.p) ? 0 : randAbst(q0[0], q0[1], h.p); if (!best || d < best[0]) best = [d, h]; }
    iv.sort((a, b) => a[0] - b[0]); let bed = 0, e = -1e9; for (const [u, w] of iv) { if (u > e) { bed += w - u; e = w; } else if (w > e) { bed += w - e; e = w; } } anteil += bed / hoch / 3; }
  return { anteil, haus: best ? best[1].haus : null, rolle: best ? best[1].rolle || null : null, abstand: best ? best[0] + .05 : null }; }
for (const r of NR) { const F = r.oeffnungen.filter(o => o.art === 'fenster'), FB = r.fensterblick || [];
  if (FB.length !== F.length) f1.push(r.id + ': ' + FB.length + ' Fensterblicke für ' + F.length + ' Fenster');
  for (const o of F) { n++; const b = FB.filter(q => q.fenster === o.id); if (b.length !== 1) { f1.push(r.id + ' ' + o.id + ': ' + b.length + ' Fensterblicke'); continue; } const q = b[0], nm = r.id + ' ' + o.id;
    const mx = (o.a[0] + o.b[0]) / 2, mz = (o.a[1] + o.b[1]) / 2, ek = eigen(r, q.x, q.z);
    if (Math.hypot(q.x - mx, q.z - mz) > SOLL.mitte_m) f2.push(nm + ': Punkt ' + Math.hypot(q.x - mx, q.z - mz).toFixed(2) + ' m neben der Mitte der Öffnung');
    if (!ek || ek[0] > SOLL.fassade_m) f2.push(nm + ': nicht auf der Fassade eines Hauskörpers des Raums (' + (ek ? ek[0].toFixed(2) : '–') + ' m)');
    if (Math.abs(q.n[0] - o.n[0]) > .01 || Math.abs(q.n[1] - o.n[1]) > .01) f2.push(nm + ': Richtung ' + q.n + ' statt ' + o.n);
    if (imPoly(q.x + q.n[0] * .5, q.z + q.n[1] * .5, r.umriss) || !imPoly(q.x - q.n[0] * .5, q.z - q.n[1] * .5, r.umriss)) f2.push(nm + ': Richtung zeigt nicht nach außen');
    const boden = Math.max(...r.ebenen.filter(e => e.y <= o.y0 + .01).map(e => e.y)), soll = Math.min(Math.max(boden + SOLL.auge, o.y0 + SOLL.im_fenster), o.y1 - SOLL.im_fenster);
    if (Math.abs(q.y - soll) > .02) f3.push(nm + ': Auge ' + q.y + ' statt ' + soll.toFixed(2) + ' (Boden ' + boden + ', Fenster ' + o.y0 + '–' + o.y1 + ')');
    const A = [q.x + q.n[0] * .05, q.z + q.n[1] * .05], k = ek ? ek[1] : null;
    const brand = HAEUSER.find(h => h !== k && h.unten <= q.y && h.oben >= q.y && imPoly(A[0], A[1], h.p));
    if (brand) { f4.push(nm + ': Fenster auf einer Brandwand (dahinter ' + brand.haus + ' ' + (brand.rolle || '') + ')'); continue; }
    const e = strahl(k, A, q.n, q.y);
    if (q.ziel !== e.ziel) f4.push(nm + ': Ziel ' + q.ziel + ', nachgerechnet ' + e.ziel + (e.haus ? ' (' + e.haus + ')' : ''));
    else { if (Math.abs(q.abstand - (e.d + .05)) > SOLL.ziel_m || Math.hypot(q.zx - e.p[0], q.zz - e.p[1]) > SOLL.ziel_m) f4.push(nm + ': Ziel in ' + q.abstand + ' m, nachgerechnet ' + (e.d + .05).toFixed(2));
      if (e.ziel === 'haus' && q.haus !== e.haus) f4.push(nm + ': Haus ' + q.haus + ' statt ' + e.haus);
      if (e.ziel === 'strasse') { const g = q.gegenueber || null; if (!e.gegen !== !g) f4.push(nm + ': gegenüber ' + JSON.stringify(g) + ', nachgerechnet ' + JSON.stringify(e.gegen));
        else if (g && (g.haus !== e.gegen.haus || Math.abs(g.abstand - (e.gegen.d + .05)) > SOLL.ziel_m)) f4.push(nm + ': gegenüber ' + g.haus + ', nachgerechnet ' + e.gegen.haus); } }
    { const v = q.verdeckt, e5 = davor(o, k); if (!v) f5.push(nm + ': Feld verdeckt fehlt'); else { if (Math.abs(v.anteil - e5.anteil) > .011) f5.push(nm + ': verdeckt ' + v.anteil + ', nachgerechnet ' + e5.anteil.toFixed(3));
        if (v.haus !== e5.haus || (v.rolle || null) !== e5.rolle) f5.push(nm + ': davor ' + v.haus + '/' + v.rolle + ', nachgerechnet ' + e5.haus + '/' + e5.rolle); else if (e5.abstand !== null && Math.abs(v.abstand - e5.abstand) > SOLL.ziel_m) f5.push(nm + ': davor in ' + v.abstand + ' m, nachgerechnet ' + e5.abstand.toFixed(2));
        info5.push(nm + ': ' + (e5.anteil * 100).toFixed(0) + ' % der Fensterhöhe verdeckt' + (e5.haus ? ' (' + e5.haus + ' ' + (e5.rolle || '') + ' in ' + e5.abstand.toFixed(2) + ' m)' : '')); } }
    if (q.ziel === 'haus' && q.abstand < SOLL.frei_m) f4.push(nm + ': Fenster vor einer Wand (' + q.abstand + ' m bis ' + q.haus + ')');
    info.push(nm + ': ' + q.ziel + ' in ' + Number(q.abstand).toFixed(1) + ' m' + (q.haus ? ' (' + q.haus + ')' : '') + (q.gegenueber ? ', gegenüber ' + q.gegenueber.haus + ' in ' + q.gegenueber.abstand + ' m' : '') + ', Auge ' + q.y); } }
pruef(PRUEF[0], !f1.length && n >= SOLL.min_fenster, f1.length ? f1 : [n + ' Fenster in ' + NR.length + ' nahtlosen Räumen, je ein Fensterblick']);
pruef(PRUEF[1], !f2.length && !f1.length, f2.length ? f2 : ['alle auf der Fassade, in der Mitte der Öffnung, nach außen']);
pruef(PRUEF[2], !f3.length && !f1.length, f3.length ? f3 : ['Augenhöhen wie gerechnet']);
pruef(PRUEF[3], !f4.length && !f1.length, f4.length ? f4 : info);
pruef(PRUEF[4], !f5.length && !f1.length && info5.length >= SOLL.min_fenster, f5.length ? f5 : info5);
ende();
