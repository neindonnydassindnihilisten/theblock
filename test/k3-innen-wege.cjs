// THE BLOCK – Prüfung „Wege drinnen“ (Spur E, Nachtarbeit N5; Auftrag 2026-11-30-0126-ausbau-e-nacht; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitte 13 und 14.3). AUSBAU-E.
// Schnittstelle für Leute, Personal, Kunden, Wachen und Polizei drinnen (Spur A/C): IN.weg(raum, von, nach, opt) → Punkte [x, z, y] oder null; IN.wegZu(raum, zweck, von, opt) → { id, weg }.
// Lauf 3 (Befunde 4, 8–13, 15 des zweiten Prüfers N4a/N5): geprüft wird mit eigenem Gänger und eigenem kürzesten Weg aus den Daten – Kollision, Boden und Treppe selbst gerechnet,
// nicht mit blockiert()/boden() des Kerns (Befund 8). Erweitert vor der Behebung (Ausgangswert art/karte3/innen/wege-ausgangswert-lauf3.txt).
// Aufruf: node test/k3-innen-wege.cjs [--kern <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
// Sollwerte (eigene Tabelle, F66). Regeln des Gehens wie im Motor (welt_motor.html gang: Radius 0,38, Stufe hinauf 0,6, hinunter 1,5) und W7 (harte Körper 0,2 m mehr);
// Boden trägt bis 1 cm über den Plattenrand (B1); Umweg gegen den eigenen kürzesten Weg auf dem 0,1-m-Raster (8 Nachbarn, also eher zu lang); Zeiten je Weg als Median aus 3 Läufen.
const SOLL = { r_figur: .38, hart_plus: .2, stufe_hoch: .6, absturz: 1.5, greift: 1.5, naht: .01, schritt: .01, zufall: 1500, zugang: .7, raster: .1, umweg_faktor: 1.05, umweg_plus: .3,
  ms_median: 150, ms_max: 400, ms_unmoeglich: 100, ms_erster: 2000, start_weg: .7, kuerzest_plus: .5, min_wege: 70, empore: 6.0 };
const PRUEF = ['W1 von der Tür zu jeder Stellfläche ein Weg', 'W2 jeder Weg ist begehbar (eigener Gänger: keine Wand, kein Körper, keine Stufe zu hoch)', 'W3 kein Umweg gegen den eigenen kürzesten Weg, Ziel erreicht (in der Fläche)',
  'W4 unmögliche Ziele: null, und schnell', 'W5 Empore nur über die Treppe (Kesselhaus)', 'W6 wiederholbar, unabhängig von der Reihenfolge, schnell', 'W7 wegZu nimmt die nächste freie Stellfläche (Belegung)', 'W8 Start im Körper, Ziel ohne Höhe',
  'W9 Prüfräume: Treppe ohne Wangen nur von unten betreten; abgeschlossener Bereich und Podest nur hinunter sofort null; vier Böden übereinander',
  'W10 Zufallswege zwischen erreichbaren Punkten aller Räume: immer ein Weg, immer begehbar (Lauf 3, zweiter Prüfer Befund 4)'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const randAbst = (x, z, P) => Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
const polyAbst = (x, z, P) => imPoly(x, z, P) ? 0 : randAbst(x, z, P);
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
const kast = P => [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))];
let IN; try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht'])); ende(); }
const neu = () => IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
const W = neu();
if (typeof W.weg !== 'function' || typeof W.wegZu !== 'function') { PRUEF.forEach(p => pruef(p, false, ['Kern hat weg/wegZu nicht'])); ende(); }
// ---------- eigene Welt aus den Daten (Befund 8: nicht blockiert()/boden() des Kerns) ----------
const hart = k => k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6);
const treppeY = (t, x, z) => { const s = Math.max(0, Math.min(t.l, (x - t.a[0]) * t.d[0] + (z - t.a[1]) * t.d[1])); return t.y0 + (t.y1 - t.y0) * s / t.l; };
const welt = r => { const K = r.koerper.map(k => ({ p: k.p, y0: k.y0, y1: k.y1, rr: SOLL.r_figur + (hart(k) ? SOLL.hart_plus : 0), b: kast(k.p) }));
  const F = [...r.boeden.map(b => ({ p: b.p, b: kast(b.p), y: () => b.y })), ...r.treppen.map(t => ({ p: t.p, b: kast(t.p), y: (x, z) => treppeY(t, x, z) }))];
  return { r, sperrt: (x, z, y) => K.some(k => !(k.y1 < y + .35 || k.y0 > y + 2) && x > k.b[0] - k.rr && x < k.b[1] + k.rr && z > k.b[2] - k.rr && z < k.b[3] + k.rr && polyAbst(x, z, k.p) < k.rr),
    boden: (x, z, ref) => { if (!imPoly(x, z, r.umriss)) return null; let best = null; for (const f of F) { if (x < f.b[0] - SOLL.naht || x > f.b[1] + SOLL.naht || z < f.b[2] - SOLL.naht || z > f.b[3] + SOLL.naht) continue;
      if (!imPoly(x, z, f.p) && randAbst(x, z, f.p) > SOLL.naht) continue; const y = f.y(x, z); if (y <= ref + SOLL.greift && (best === null || y > best)) best = y; } return best; } }; };
const WELT = {}; for (const r of DATEN.raeume) WELT[r.id] = welt(r);
// eigener Gänger: Schritt 5 cm, Kollision auf der aktuellen Höhe, Boden höchstens 0,6 hinauf und 1,5 hinunter
function geh(w, P) { if (!P || P.length < 1) return 'leer'; if (P.some(p => p.length !== 3 || p.some(v => !Number.isFinite(v)))) return 'Punkt ohne Zahl'; let y = P[0][2];
  if (w.sperrt(P[0][0], P[0][1], y)) return 'Start in einem Körper'; const b0 = w.boden(P[0][0], P[0][1], y); if (b0 === null || Math.abs(b0 - y) > .05) return 'Start nicht auf dem Boden';
  for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / SOLL.schritt));
    for (let k = 1; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (w.sperrt(x, z, y)) return 'gesperrt bei (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ' | ' + y.toFixed(2) + ')';
      const b = w.boden(x, z, y); if (b === null) return 'kein Boden bei (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ')'; if (b > y + SOLL.stufe_hoch || b < y - SOLL.absturz) return 'Stufe ' + (b - y).toFixed(2) + ' m'; y = b; } }
  return Math.abs(y - P[P.length - 1][2]) > .05 ? 'Höhe am Ende ' + y.toFixed(2) + ' statt ' + P[P.length - 1][2] : null; }
const laenge = P => P.reduce((s, p, i) => i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]) : 0, 0);
// eigener kürzester Weg (Dijkstra, 0,1-m-Raster, 8 Nachbarn, Kanten mit dem eigenen Gänger in 5-cm-Schritten), von der Tür aus, je Raum einmal
function kuerzest(w, von) { const r = w.r, h = SOLL.raster, [xa, xb, za, zb] = kast(r.umriss), nx = Math.ceil((xb - xa) / h) + 2, nz = Math.ceil((zb - za) / h) + 2, X = i => xa - h + i * h, Z = j => za - h + j * h;
  const D = new Map(), Y = new Map(), H = [], key = (i, j, y) => (i * nz + j) * 2000 + Math.round((y - r.y0 + 20) * 40);
  const push = (d, k) => { H.push([d, k]); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return t; };
  const si = Math.round((von[0] - X(0)) / h), sj = Math.round((von[1] - Z(0)) / h), y0 = w.boden(X(si), Z(sj), von[2]); if (y0 === null) return { D, Y, nz, h, X, Z };
  const k0 = key(si, sj, y0); D.set(k0, Math.hypot(X(si) - von[0], Z(sj) - von[1])); Y.set(k0, [si, sj, y0]); push(D.get(k0), k0); const fertig = new Set();
  while (H.length) { const [d, k] = pop(); if (fertig.has(k)) continue; fertig.add(k); const [i, j, y] = Y.get(k);
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
      let yy = y, ok = true; for (let q = 1; q <= 3 && ok; q++) { const x = X(i) + di * h * q / 3, z = Z(j) + dj * h * q / 3; if (w.sperrt(x, z, yy)) { ok = false; break; } const bb = w.boden(x, z, yy); if (bb === null || bb > yy + SOLL.stufe_hoch || bb < yy - SOLL.absturz) ok = false; else yy = bb; }
      if (!ok) continue; const kb = key(a, b, yy), nd = d + Math.hypot(di * h, dj * h, yy - y); if (D.has(kb) && D.get(kb) <= nd) continue; D.set(kb, nd); Y.set(kb, [a, b, yy]); push(nd, kb); } }
  return { D, Y, nz, h, X, Z, fertig }; }
// kürzeste Länge von der Tür zu einem Endpunkt (nächster erreichter Rasterpunkt gleicher Höhe in 0,15 m)
function bisZu(K, e) { let best = Infinity; const i0 = Math.round((e[0] - K.X(0)) / K.h), j0 = Math.round((e[1] - K.Z(0)) / K.h);
  if (!K.zelle) { K.zelle = new Map(); for (const [k, v] of K.Y) { const c = v[0] * K.nz + v[1]; if (!K.zelle.has(c)) K.zelle.set(c, []); K.zelle.get(c).push(k); } }
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const k of K.zelle.get(i * K.nz + j) || []) { const v = K.Y.get(k); if (Math.abs(v[2] - e[2]) > .3) continue;
    const d = K.D.get(k) + Math.hypot(K.X(v[0]) - e[0], K.Z(v[1]) - e[1]); if (d < best) best = d; }
  return best; }
// Stellfläche: Ziel ist die Fläche selbst – außer sie liegt auf/in/unter einem Möbel, dann der Zugang an das Möbel (höchstens 0,7 m daneben)
const moebel = (r, s) => (s.auf || s.in || s.unter) ? r.koerper.find(k => k.art === 'moebel' && k.name === (s.auf || s.in || s.unter) && imPoly(...mitte(s.p), k.p)) : null;
// Kann man in der Fläche stehen (eigener Raster 5 cm)? Sonst darf der Weg davor enden (höchstens 0,7 m)
const stehbar = (w, s, y) => { const [xa, xb, za, zb] = kast(s.p); for (let x = xa; x <= xb; x += .05) for (let z = za; z <= zb; z += .05) if (imPoly(x, z, s.p) && !w.sperrt(x, z, y) && w.boden(x, z, y) !== null && Math.abs(w.boden(x, z, y) - y) < .05) return true; return false; };
const zeitMedian = f => { const t = []; let v; for (let i = 0; i < 3; i++) { const t0 = process.hrtime.bigint(); v = f(); t.push(Number(process.hrtime.bigint() - t0) / 1e6); } t.sort((a, b) => a - b); return [v, t[1]]; };
// ---------- W1–W3, W6 (Zeiten) ----------
let W9info = ''; let wege = 0; const f1 = [], f2 = [], f3 = [], zeiten = [], erste = [], info = [];
for (const r of DATEN.raeume) { const w = WELT[r.id], t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y];
  { const W1 = neu(), s = r.stellflaechen[0], t0 = process.hrtime.bigint(); W1.weg(r.id, von, [...mitte(s.p), r.ebenen.find(e => e.n === s.ebene).y]); erste.push([r.id, Number(process.hrtime.bigint() - t0) / 1e6]); }
  const K = kuerzest(w, von);
  for (const s of r.stellflaechen) { const ey = r.ebenen.find(e => e.n === s.ebene).y, m = moebel(r, s), opt = m ? { flaeche: m.p, zugang: true } : { flaeche: s.p };
    const [P, ms] = zeitMedian(() => W.weg(r.id, von, [...mitte(s.p), ey], opt)); zeiten.push([r.id + ' → ' + s.id, ms]); wege++;
    if (!P) { f1.push(r.id + ': kein Weg zu ' + s.id); continue; }
    const g = geh(w, P); if (g) { f2.push(r.id + ' → ' + s.id + ': ' + g); continue; }
    const e = P[P.length - 1];
    if (m) { if (polyAbst(e[0], e[1], m.p) > SOLL.zugang) f3.push(r.id + ' → ' + s.id + ': endet ' + polyAbst(e[0], e[1], m.p).toFixed(2) + ' m neben ' + m.name); }
    else if (polyAbst(e[0], e[1], s.p) > 1e-6) { if (stehbar(w, s, ey)) f3.push(r.id + ' → ' + s.id + ': endet ' + polyAbst(e[0], e[1], s.p).toFixed(2) + ' m vor der Fläche statt darin (Befund 4)'); else if (polyAbst(e[0], e[1], s.p) > SOLL.zugang) f3.push(r.id + ' → ' + s.id + ': Fläche nicht stehbar, Weg endet ' + polyAbst(e[0], e[1], s.p).toFixed(2) + ' m davor'); }
    if (Math.abs(e[2] - ey) > .6) f3.push(r.id + ' → ' + s.id + ': endet auf ' + e[2].toFixed(2) + ' statt ' + ey);
    const kl = bisZu(K, e); if (!Number.isFinite(kl)) f3.push(r.id + ' → ' + s.id + ': eigener Weg findet das Ende nicht'); else if (laenge(P) > kl * SOLL.umweg_faktor + SOLL.umweg_plus) f3.push(r.id + ' → ' + s.id + ': ' + laenge(P).toFixed(2) + ' m, eigener kürzester ' + kl.toFixed(2) + ' m');
    if (Math.hypot(P[0][0] - von[0], P[0][1] - von[1]) > .3) f3.push(r.id + ' → ' + s.id + ': beginnt nicht an der Tür'); }
  info.push(r.id + ': ' + r.stellflaechen.length + ' Wege'); }
pruef(PRUEF[0], !f1.length && wege >= SOLL.min_wege, f1.length ? f1 : [wege + ' Wege von der Tür zu allen Stellflächen in ' + DATEN.raeume.length + ' Räumen']);
pruef(PRUEF[1], !f2.length && !f1.length, f2.length ? f2 : ['alle Wege mit dem eigenen Gänger abgelaufen (eigene Kollision und eigener Boden, Schritt ' + SOLL.schritt + ' m)']);
pruef(PRUEF[2], !f3.length && !f1.length, f3.length ? f3 : ['jeder Weg endet in der Fläche (oder höchstens ' + SOLL.zugang + ' m am Möbel), höchstens ' + SOLL.umweg_faktor + ' × eigener kürzester Weg + ' + SOLL.umweg_plus + ' m']);
// ---------- W4: unmögliche Ziele ----------
{ const f = []; let mx = 0; const W4 = neu();
  for (const r of DATEN.raeume) { const t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y];
    const ms = r.koerper.filter(k => k.art === 'moebel' && Math.min(...k.p.map(q => q[0])) + 1.2 < Math.max(...k.p.map(q => q[0])) && k.y1 - k.y0 > 1.5).slice(0, 3);
    W4.weg(r.id, von, [...mitte(r.stellflaechen[0].p), r.y0]);    // Netz bauen (die erste Anfrage zählt in W6)
    for (const m of ms) { const [P, d] = zeitMedian(() => W4.weg(r.id, von, [...mitte(m.p), r.y0])); mx = Math.max(mx, d); if (d > SOLL.ms_unmoeglich) f.push(r.id + ': Ziel in ' + m.name + ' braucht ' + d.toFixed(0) + ' ms');
      if (P && polyAbst(P[P.length - 1][0], P[P.length - 1][1], m.p) < .2) f.push(r.id + ': Weg endet in ' + m.name); }
    const [mx_, mz] = mitte(r.umriss); { const [P, d] = zeitMedian(() => W4.weg(r.id, von, [mx_ + 500, mz + 500, r.y0])); mx = Math.max(mx, d); if (P !== null) f.push(r.id + ': Weg nach draußen ins Leere'); if (d > SOLL.ms_unmoeglich) f.push(r.id + ': Ziel draußen braucht ' + d.toFixed(0) + ' ms'); }
    if (W4.weg('gibt-es-nicht', von, von) !== null) f.push('unbekannter Raum liefert einen Weg'); if (W4.wegZu(r.id, 'gibt-es-nicht', von) !== null) f.push(r.id + ': unbekannter Zweck liefert einen Weg'); }
  pruef(PRUEF[3], !f.length, f.length ? f : ['Ziele im Möbel, im Leeren, unbekannte Räume und Zwecke: kein Weg; langsamste unmögliche Anfrage ' + mx.toFixed(1) + ' ms (Grenze ' + SOLL.ms_unmoeglich + ')']); }
// ---------- W5: Empore nur über die Treppe ----------
{ const f = []; const K = DATEN.raeume.find(r => r.id === 'kesselhaus'), t = K.tueren[0], bett = K.stellflaechen.find(s => s.zweck === 'bett'), tr = K.treppen[0];
  const z = W.wegZu(K.id, 'bett', [t.innen.x, t.innen.z, t.innen.y]);
  if (!z || !z.weg) f.push('kein Weg zum Bett auf der Empore'); else { const P = z.weg; if (z.id !== bett.id) f.push('falsches Ziel ' + z.id); if (Math.abs(P[P.length - 1][2] - (K.y0 + SOLL.empore)) > .05) f.push('Weg endet nicht auf der Empore');
    let ueber = false; for (let i = 1; i < P.length; i++) { if (Math.abs(P[i][2] - P[i - 1][2]) > .02) { const xm = (P[i][0] + P[i - 1][0]) / 2, zm = (P[i][1] + P[i - 1][1]) / 2; if (!imPoly(xm, zm, tr.p) && polyAbst(xm, zm, tr.p) > .4) f.push('Höhenwechsel neben der Treppe bei (' + xm.toFixed(1) + ' | ' + zm.toFixed(1) + ')'); else ueber = true; } }
    if (!ueber) f.push('Weg nimmt die Treppe nicht'); const g = geh(WELT[K.id], P); if (g) f.push('Weg zum Bett: ' + g); }
  pruef(PRUEF[4], !f.length, f.length ? f : ['Halle → Bett auf der Empore über die Treppe, ' + (z ? z.weg.length : 0) + ' Punkte']); }
// ---------- W6: wiederholbar, Reihenfolge, Zeit ----------
{ const f = []; const A = neu(), B = neu(), Q = [];
  for (const r of DATEN.raeume) { const t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y]; for (const s of r.stellflaechen.slice(-3)) Q.push([r.id, von, [...mitte(s.p), r.ebenen.find(e => e.n === s.ebene).y]]); }
  const ra = Q.map(q => JSON.stringify(A.weg(...q))), rb = Q.slice().reverse().map(q => JSON.stringify(B.weg(...q))).reverse();     // Befund 15: umgekehrte Reihenfolge, gleiche Wege
  Q.forEach((q, i) => { if (ra[i] !== rb[i]) f.push(q[0] + ': Weg hängt von der Reihenfolge der Anfragen ab'); });
  const z = zeiten.map(t => t[1]).sort((a, b) => a - b), med = z[Math.floor(z.length / 2)], mx = z[z.length - 1], lang = zeiten.slice().sort((a, b) => b[1] - a[1])[0];
  if (med > SOLL.ms_median) f.push('Median ' + med.toFixed(0) + ' ms je Weg (Grenze ' + SOLL.ms_median + ')'); if (mx > SOLL.ms_max) f.push('langsamster Weg ' + lang[0] + ' ' + mx.toFixed(0) + ' ms (Grenze ' + SOLL.ms_max + ')');
  for (const [id, ms] of erste) if (ms > SOLL.ms_erster) f.push(id + ': erste Anfrage ' + ms.toFixed(0) + ' ms (Grenze ' + SOLL.ms_erster + ')');
  pruef(PRUEF[5], !f.length && zeiten.length > 0, f.length ? f : ['zwei Welten, umgekehrte Reihenfolge: gleiche Wege (' + Q.length + '); Median ' + med.toFixed(1) + ' ms, langsamster ' + mx.toFixed(0) + ' ms, erste Anfrage je Raum höchstens ' + Math.max(...erste.map(e => e[1])).toFixed(0) + ' ms']); }
// ---------- W7: wegZu nimmt die nächste, Belegung ----------
{ const f = []; let n = 0;
  for (const r of DATEN.raeume) { const t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y], zw = {}; for (const s of r.stellflaechen) (zw[s.zweck] = zw[s.zweck] || []).push(s);
    for (const [zweck, S] of Object.entries(zw)) { if (S.length < 2) continue; n++;
      const L = S.map(s => { const m = moebel(r, s), P = W.weg(r.id, von, [...mitte(s.p), r.ebenen.find(e => e.n === s.ebene).y], m ? { flaeche: m.p, zugang: true } : { flaeche: s.p }); return [s.id, P ? laenge(P) : Infinity]; }).sort((a, b) => a[1] - b[1]);
      const z = W.wegZu(r.id, zweck, von); if (!z) { f.push(r.id + ' ' + zweck + ': kein Weg'); continue; }
      const lz = (L.find(l => l[0] === z.id) || [0, Infinity])[1]; if (lz > L[0][1] + SOLL.kuerzest_plus) f.push(r.id + ' ' + zweck + ': ' + z.id + ' (' + lz.toFixed(1) + ' m) statt ' + L[0][0] + ' (' + L[0][1].toFixed(1) + ' m)');
      const z2 = W.wegZu(r.id, zweck, von, { belegt: [z.id] }); if (!z2 || z2.id === z.id) f.push(r.id + ' ' + zweck + ': Belegung ' + z.id + ' nicht beachtet');
      if (W.wegZu(r.id, zweck, von, { belegt: S.map(s => s.id) }) !== null) f.push(r.id + ' ' + zweck + ': alle belegt und trotzdem ein Weg'); } }
  pruef(PRUEF[6], !f.length && n >= 8, f.length ? f : [n + ' Zwecke mit mehreren Stellflächen: wegZu nimmt die nächste (höchstens ' + SOLL.kuerzest_plus + ' m länger), belegte werden übersprungen']); }
// ---------- W8: Start im Körper, Ziel ohne Höhe ----------
{ const f = []; let n = 0;
  for (const r of DATEN.raeume) { const w = WELT[r.id], t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y], ziel = r.stellflaechen.find(s => !moebel(r, s));
    // Start 0,2 m vor einem niedrigen Möbel (Radius 0,38 → im Körper), Ziel eine freie Stellfläche
    const m = r.koerper.find(k => k.art === 'moebel' && k.y1 - k.y0 < 1.2 && k.y0 < r.y0 + .5 && imPoly(...mitte(k.p), r.umriss));
    if (m && ziel) { const c = mitte(m.p), d = [von[0] - c[0], von[1] - c[1]], l = Math.hypot(...d); let s = null;
      for (let q = 0; q < 6; q += .05) { const x = c[0] + d[0] / l * q, z = c[1] + d[1] / l * q; if (!imPoly(x, z, m.p) && polyAbst(x, z, m.p) > .1) { s = [x, z, r.y0]; break; } }
      if (s && w.sperrt(s[0], s[1], s[2])) { n++; const P = W.weg(r.id, s, [...mitte(ziel.p), r.ebenen.find(e => e.n === ziel.ebene).y], { flaeche: ziel.p });
        if (!P) f.push(r.id + ': Start an ' + m.name + ' (im Körper): kein Weg'); else { if (Math.hypot(P[0][0] - s[0], P[0][1] - s[1]) > SOLL.start_weg) f.push(r.id + ': Weg beginnt ' + Math.hypot(P[0][0] - s[0], P[0][1] - s[1]).toFixed(2) + ' m vom Start'); const g = geh(w, P); if (g) f.push(r.id + ': Weg vom Körper weg: ' + g); } } }
    // Ziel ohne Höhe: Boden am Ziel von der Höhe des Starts aus (keine NaN)
    if (ziel) { n++; const P = W.weg(r.id, von, mitte(ziel.p), { flaeche: ziel.p }); if (!P) f.push(r.id + ': Ziel ohne Höhe: kein Weg'); else { const g = geh(w, P); if (g) f.push(r.id + ': Ziel ohne Höhe: ' + g); } } }
  pruef(PRUEF[7], !f.length && n >= 12, f.length ? f : [n + ' Fälle: Start im Körper weicht höchstens ' + SOLL.start_weg + ' m aus, Ziel ohne Höhe nimmt den Boden darunter']); }
// ---------- W9 (Lauf 3, nach den Gegenproben): Regeln, die die echten Räume nie fordern, an Prüfräumen ----------
// (a) Kesselhaus ohne Treppenwangen: seitlich auf die Treppe wäre eine Stufe bis 1,5 m – der Weg zum Bett darf die Treppe nur von unten nehmen (Stufe hinauf höchstens 0,6 m).
// (b) Lagerhalle mit einem geschlossenen Kasten aus vier Wänden (3 × 3 m) um freien Boden: Ziel darin ist unerreichbar – null in höchstens ms_unmoeglich.
{ const f = []; const D2 = JSON.parse(JSON.stringify(DATEN)), K = D2.raeume.find(r => r.id === 'kesselhaus'); K.koerper = K.koerper.filter(k => k.art !== 'treppe');
  const W2 = IN.erstelle(D2), w2 = welt(K), t = K.tueren[0], bett = K.stellflaechen.find(s => s.zweck === 'bett');
  const z = W2.wegZu(K.id, 'bett', [t.innen.x, t.innen.z, t.innen.y]); if (!z) f.push('ohne Wangen kein Weg zum Bett'); else { const g = geh(w2, z.weg); if (g) f.push('ohne Wangen: ' + g); if (z.id !== bett.id) f.push('ohne Wangen falsches Ziel'); }
  const D3 = JSON.parse(JSON.stringify(DATEN)), L = D3.raeume.find(r => r.id.startsWith('lagerhalle')), wl = welt(L);
  let c = null; for (const s of L.stellflaechen) { const m = mitte(s.p); if (!L.koerper.some(k => polyAbst(m[0], m[1], k.p) < 2.6) && !wl.sperrt(m[0], m[1], L.y0)) { c = m; break; } }
  if (!c) { const [xa, xb, za, zb] = kast(L.umriss); for (let x = xa + 3; x < xb - 3 && !c; x += .5) for (let zz = za + 3; zz < zb - 3 && !c; zz += .5) if (imPoly(x, zz, L.umriss) && !L.koerper.some(k => polyAbst(x, zz, k.p) < 2.6)) c = [x, zz]; }
  if (!c) f.push('kein Platz für den Kasten'); else {
    for (const [a, b] of [[[-1.5, -1.5], [1.5, -1.5]], [[1.5, -1.5], [1.5, 1.5]], [[1.5, 1.5], [-1.5, 1.5]], [[-1.5, 1.5], [-1.5, -1.5]]]) { const ax = c[0] + a[0], az = c[1] + a[1], bx = c[0] + b[0], bz = c[1] + b[1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * .1, nz = (bx - ax) / l * .1;
      L.koerper.push({ art: 'wand', name: '[Prüfwand]', innen: 1, y0: L.y0, y1: L.y0 + 3, p: [[ax - nx - (bx - ax) / l * .1, az - nz - (bz - az) / l * .1], [bx - nx + (bx - ax) / l * .1, bz - nz + (bz - az) / l * .1], [bx + nx + (bx - ax) / l * .1, bz + nz + (bz - az) / l * .1], [ax + nx - (bx - ax) / l * .1, az + nz - (bz - az) / l * .1]] }); }
    const W3 = IN.erstelle(D3), tl = L.tueren[0], von = [tl.innen.x, tl.innen.z, tl.innen.y]; W3.weg(L.id, von, [...mitte(L.stellflaechen[0].p), L.y0]);
    const [P, ms] = zeitMedian(() => W3.weg(L.id, von, [c[0], c[1], L.y0], { flaeche: [[c[0] - .5, c[1] - .5], [c[0] + .5, c[1] - .5], [c[0] + .5, c[1] + .5], [c[0] - .5, c[1] + .5]] }));
    if (P !== null) f.push('Weg in den geschlossenen Kasten'); if (ms > SOLL.ms_unmoeglich) f.push('geschlossener Kasten braucht ' + ms.toFixed(0) + ' ms (Grenze ' + SOLL.ms_unmoeglich + ')');
    W9info = 'Kasten bei (' + c[0].toFixed(1) + ' | ' + c[1].toFixed(1) + '): null in ' + ms.toFixed(1) + ' ms'; }
  // (a2) seitlich neben der Treppenmitte auf die Treppe (Höhe dort etwa 1,2 m): ohne Stufenregel ginge es direkt hinauf
  { const tt = K.treppen[0], sm = 2.0, qx = -tt.d[1], qz = tt.d[0]; for (const sg of [1, -1]) { const ax = tt.a[0] + tt.d[0] * sm + qx * sg * 1.8, az = tt.a[1] + tt.d[1] * sm + qz * sg * 1.8;
      if (w2.sperrt(ax, az, K.y0) || w2.boden(ax, az, K.y0) !== K.y0) continue; const ty = tt.y0 + (tt.y1 - tt.y0) * sm / tt.l, P = W2.weg(K.id, [ax, az, K.y0], [tt.a[0] + tt.d[0] * sm, tt.a[1] + tt.d[1] * sm, ty]);
      W9info += '; seitlich zur Treppe: ' + (P ? P.length + ' Punkte' : 'kein Weg'); if (P) { const g = geh(w2, P); if (g) f.push('seitlich auf die Treppe: ' + g); } } }
  // (c) Podest 4 × 4 m auf +1,0 m in der Lagerhalle: hinunter geht (Stufe bis 1,5 m), hinauf nicht (über 0,6 m) – Ziel oben vom Boden aus: null, schnell (Befund 5)
  { const D4 = JSON.parse(JSON.stringify(DATEN)), L4 = D4.raeume.find(r => r.id.startsWith('lagerhalle')); let c4 = null;
    const [xa, xb, za, zb] = kast(L4.umriss); for (let x = xa + 4; x < xb - 4 && !c4; x += .5) for (let zz = za + 4; zz < zb - 4 && !c4; zz += .5) if (imPoly(x, zz, L4.umriss) && !L4.koerper.some(k => polyAbst(x, zz, k.p) < 3.5) && !L4.stellflaechen.some(q => polyAbst(x, zz, q.p) < 3)) c4 = [x, zz];
    if (!c4) f.push('kein Platz für das Podest'); else { L4.boeden.push({ ebene: 0, y: L4.y0 + 1.0, p: [[c4[0] - 2, c4[1] - 2], [c4[0] + 2, c4[1] - 2], [c4[0] + 2, c4[1] + 2], [c4[0] - 2, c4[1] + 2]] });
      const W4 = IN.erstelle(D4), w4 = welt(L4), tl = L4.tueren[0], von = [tl.innen.x, tl.innen.z, tl.innen.y]; W4.weg(L4.id, von, [...mitte(L4.stellflaechen[0].p), L4.y0]);
      const [P1, ms1] = zeitMedian(() => W4.weg(L4.id, von, [c4[0], c4[1], L4.y0 + 1])), [P2, ms2] = zeitMedian(() => W4.weg(L4.id, von, [c4[0], c4[1], L4.y0 + 1], { flaeche: [[c4[0] - 1, c4[1] - 1], [c4[0] + 1, c4[1] - 1], [c4[0] + 1, c4[1] + 1], [c4[0] - 1, c4[1] + 1]] }));
      if (P1 && P1[P1.length - 1][2] > L4.y0 + .5) f.push('Weg hinauf aufs Podest'); if (P2) f.push('Weg in die Fläche auf dem Podest'); if (Math.max(ms1, ms2) > SOLL.ms_unmoeglich) f.push('Podest: null nach ' + Math.max(ms1, ms2).toFixed(0) + ' ms (Grenze ' + SOLL.ms_unmoeglich + ')');
      const P3 = W4.weg(L4.id, [c4[0], c4[1], L4.y0 + 1], von); if (!P3) f.push('vom Podest hinunter kein Weg'); else { const g = geh(w4, P3); if (g) f.push('vom Podest hinunter: ' + g); }
      W9info += '; Podest: hinauf null in ' + Math.max(ms1, ms2).toFixed(1) + ' ms, hinunter ' + (P3 ? 'ein Weg' : 'keiner'); } }
  // (c2) Kette nur hinunter (Nachprüfer Lauf 3, Befund 1): Podest 5 × 5 m auf +1,0 m, darauf mittig 2 × 2 m auf +2,0 m; vom oberen auf den Hallenboden geht es nur über das untere –
  // der Hallenboden ist vom oberen Podest aus nur über einen Zwischenteil erreichbar (prüft die Erreichbarkeit über mehrere Teile)
  { const D6 = JSON.parse(JSON.stringify(DATEN)), L6 = D6.raeume.find(r => r.id.startsWith('lagerhalle')); let c6 = null;
    const [xa, xb, za, zb] = kast(L6.umriss); for (let x = xa + 6; x < xb - 6 && !c6; x += .5) for (let zz = za + 6; zz < zb - 6 && !c6; zz += .5) if (imPoly(x, zz, L6.umriss) && !L6.koerper.some(k => polyAbst(x, zz, k.p) < 5) && !L6.stellflaechen.some(q => polyAbst(x, zz, q.p) < 4)) c6 = [x, zz];
    if (!c6) f.push('kein Platz für die Podeste'); else { const Q = (hb) => [[c6[0] - hb, c6[1] - hb], [c6[0] + hb, c6[1] - hb], [c6[0] + hb, c6[1] + hb], [c6[0] - hb, c6[1] + hb]];
      L6.boeden.push({ ebene: 0, y: L6.y0 + 1.0, p: Q(2.5) }, { ebene: 0, y: L6.y0 + 2.0, p: Q(1.0) });
      const W6 = IN.erstelle(D6), w6 = welt(L6), P = W6.weg(L6.id, [c6[0], c6[1], L6.y0 + 2.0], [c6[0] + 5, c6[1], L6.y0]);
      if (!P) f.push('Kette hinunter: kein Weg vom oberen Podest auf den Hallenboden'); else { const g = geh(w6, P); if (g) f.push('Kette hinunter: ' + g); if (Math.abs(P[P.length - 1][2] - L6.y0) > .01) f.push('Kette hinunter endet auf ' + P[P.length - 1][2]); }
      const P2 = W6.weg(L6.id, [c6[0] + 5, c6[1], L6.y0], [c6[0], c6[1], L6.y0 + 2.0]); if (P2 && P2[P2.length - 1][2] > L6.y0 + .5) f.push('Kette hinauf: Weg aufs Podest');
      W9info += '; Kette hinunter über zwei Absätze: ' + (P ? 'Weg' : 'keiner') + ', hinauf ' + (P2 && P2[P2.length - 1][2] > L6.y0 + .5 ? 'Weg' : 'keiner'); } }
  // (d) vier Böden übereinander (Prüfraum aus dem Laden: drei Platten mehr über dem Verkaufsraum, je 3 m): auf der obersten von Ecke zu Ecke (Befund 8)
  { const D5 = JSON.parse(JSON.stringify(DATEN)), R5 = D5.raeume.find(r => r.id.startsWith('laden')), B0 = R5.boeden[0], [xa, xb, za, zb] = kast(B0.p), m5 = [(xa + xb) / 2, (za + zb) / 2];
    const Q = [[m5[0] - 1, m5[1] - 1], [m5[0] + 1, m5[1] - 1], [m5[0] + 1, m5[1] + 1], [m5[0] - 1, m5[1] + 1]]; for (const dy of [3, 6, 9]) R5.boeden.push({ ebene: 0, y: R5.y0 + dy, p: Q });
    R5.koerper = R5.koerper.filter(k => polyAbst(m5[0], m5[1], k.p) > 1.8); R5.dach = R5.y0 + 12;
    const W5 = IN.erstelle(D5), w5 = welt(R5), P = W5.weg(R5.id, [m5[0] - .8, m5[1] - .8, R5.y0 + 9], [m5[0] + .8, m5[1] + .8, R5.y0 + 9]);
    if (!P) f.push('vierter Boden: kein Weg auf der obersten Platte'); else { const g = geh(w5, P); if (g) f.push('vierter Boden: ' + g); if (Math.abs(P[P.length - 1][2] - (R5.y0 + 9)) > .01) f.push('vierter Boden: Weg endet auf ' + P[P.length - 1][2]); }
    W9info += '; vier Böden übereinander: ' + (P ? 'Weg oben' : 'kein Weg'); }
  pruef(PRUEF[8], !f.length, f.length ? f : ['ohne Wangen zum Bett nur von unten über die Treppe; ' + W9info]); }
// ---------- W10 (Lauf 3, Befund 4): Zufallswege zwischen Punkten, die der eigene kürzeste Weg von der Tür erreicht ----------
{ const f = []; let n = 0, seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const r of DATEN.raeume) { const w = WELT[r.id], t = r.tueren[0], K = kuerzest(w, [t.innen.x, t.innen.z, t.innen.y]), E = [...K.fertig].map(k => K.Y.get(k)), m = Math.round(SOLL.zufall / DATEN.raeume.length);
    for (let i = 0; i < m && E.length; i++) { const a = E[Math.floor(rnd() * E.length)], b = E[Math.floor(rnd() * E.length)], von = [K.X(a[0]) + (rnd() - .5) * .08, K.Z(a[1]) + (rnd() - .5) * .08, a[2]], nach = [K.X(b[0]) + (rnd() - .5) * .08, K.Z(b[1]) + (rnd() - .5) * .08, b[2]];
      if (w.sperrt(von[0], von[1], von[2]) || w.boden(von[0], von[1], von[2]) === null) continue; n++;
      const P = W.weg(r.id, von, nach); if (!P) { f.push(r.id + ': kein Weg (' + von.map(v => v.toFixed(2)).join(' | ') + ') → (' + nach.map(v => v.toFixed(2)).join(' | ') + ')'); continue; }
      const g = geh(w, P); if (g) f.push(r.id + ' (' + von.map(v => v.toFixed(2)).join(' | ') + ') → (' + nach.map(v => v.toFixed(2)).join(' | ') + '): ' + g); } }
  pruef(PRUEF[9], !f.length && n >= SOLL.zufall * .9, f.length ? [f.length + ' von ' + n + ' Zufallswegen falsch'].concat(f) : [n + ' Zufallswege (eigener Gänger in ' + SOLL.schritt * 100 + '-cm-Schritten): alle gefunden und begehbar']); }
ende();
