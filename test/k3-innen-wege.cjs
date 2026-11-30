// THE BLOCK – Prüfung „Wege drinnen“ (Spur E, Nachtarbeit N5; Auftrag 2026-11-30-0126-ausbau-e-nacht; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 13). AUSBAU-E.
// Schnittstelle für Leute, Personal, Kunden, Wachen und Polizei drinnen (Spur A/C): IN.weg(raum, von, nach) → Punkte [x, z, y] oder null; IN.wegZu(raum, zweck, von) → { id, weg }.
// Geprüft wird mit einem eigenen Gänger nach den Regeln des Motors (Radius 0,38, Stufe hinauf 0,6, hinunter 1,5) – nicht mit dem Kern selbst. Vor dem Kern geschrieben.
// Aufruf: node test/k3-innen-wege.cjs [--kern <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
const SOLL = { r_figur: .38, stufe_hoch: .6, absturz: 1.5, schritt: .05, zugang: .7, umweg: 2.5, umweg_plus: 6, ms_je_weg: 250, empore: 6.0 };
const PRUEF = ['W1 von der Tür zu jeder Stellfläche ein Weg', 'W2 jeder Weg ist begehbar (eigener Gänger: keine Wand, kein Körper, keine Stufe zu hoch)', 'W3 kein unsinniger Umweg, Ziel erreicht',
  'W4 unmögliche Ziele: null', 'W5 Empore nur über die Treppe (Kesselhaus)', 'W6 wiederholbar und schnell'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const polyAbst = (x, z, P) => imPoly(x, z, P) ? 0 : Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
let IN; try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht'])); ende(); }
const W = IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
const hat = typeof W.weg === 'function' && typeof W.wegZu === 'function';
if (!hat) { PRUEF.forEach(p => pruef(p, false, ['Kern hat weg/wegZu nicht'])); ende(); }
// eigener Gänger (Regeln wie welt_motor.html gang: Kollision in Fußhöhe, Boden höchstens 0,6 hinauf und 1,5 hinunter)
function geh(r, P) { if (!P || P.length < 1) return 'leer'; let y = P[0][2];
  if (W.blockiert(P[0][0], P[0][1], SOLL.r_figur, y)) return 'Start in einem Körper';
  for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / SOLL.schritt));
    for (let k = 1; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (W.blockiert(x, z, SOLL.r_figur, y)) return 'gesperrt bei (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ' | ' + y.toFixed(2) + ')';
      const b = W.boden(x, z, y); if (b === null) return 'kein Boden bei (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ')'; if (b > y + SOLL.stufe_hoch || b < y - SOLL.absturz) return 'Stufe ' + (b - y).toFixed(2) + ' m'; y = b; } }
  return Math.abs(y - P[P.length - 1][2]) > .05 ? 'Höhe am Ende ' + y.toFixed(2) + ' statt ' + P[P.length - 1][2] : null; }
const laenge = P => P.reduce((s, p, i) => i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
const zugang = (r, s) => { const m = (s.auf || s.in || s.unter) ? r.koerper.find(k => k.art === 'moebel' && k.name === (s.auf || s.in || s.unter) && imPoly(...mitte(s.p), k.p)) : null; return m ? m.p : s.p; };
let wege = 0, zeit = 0; const f1 = [], f2 = [], f3 = [], info = [];
for (const r of DATEN.raeume) { const t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y];
  for (const s of r.stellflaechen) { const t0 = Date.now(), P = W.weg(r.id, von, [...mitte(s.p), r.ebenen.find(e => e.n === s.ebene).y], { flaeche: zugang(r, s) }); zeit += Date.now() - t0; wege++;
    if (!P) { f1.push(r.id + ': kein Weg zu ' + s.id); continue; }
    const g = geh(r, P); if (g) { f2.push(r.id + ' → ' + s.id + ': ' + g); continue; }
    const e = P[P.length - 1]; if (polyAbst(e[0], e[1], zugang(r, s)) > SOLL.zugang) f3.push(r.id + ' → ' + s.id + ': endet ' + polyAbst(e[0], e[1], zugang(r, s)).toFixed(2) + ' m neben der Stellfläche');
    // Luftlinie; liegt das Ziel auf einer anderen Ebene: über die Treppe (Tür → Fuß, Treppe, Kopf → Ziel)
    const tr = r.treppen[0], gerade = (Math.abs(e[2] - von[2]) > 1 && tr) ? Math.hypot(tr.a[0] - von[0], tr.a[1] - von[1]) + tr.l + Math.hypot(tr.a[0] + tr.d[0] * tr.l - e[0], tr.a[1] + tr.d[1] * tr.l - e[1]) : Math.hypot(e[0] - von[0], e[1] - von[1]); if (laenge(P) > SOLL.umweg * gerade + SOLL.umweg_plus) f3.push(r.id + ' → ' + s.id + ': ' + laenge(P).toFixed(1) + ' m für ' + gerade.toFixed(1) + ' m Luftlinie');
    if (Math.hypot(P[0][0] - von[0], P[0][1] - von[1]) > .3) f3.push(r.id + ' → ' + s.id + ': beginnt nicht an der Tür'); }
  info.push(r.id + ': ' + r.stellflaechen.length + ' Wege'); }
pruef(PRUEF[0], !f1.length && wege >= 70, f1.length ? f1 : [wege + ' Wege von der Tür zu allen Stellflächen in ' + DATEN.raeume.length + ' Räumen']);
pruef(PRUEF[1], !f2.length && !f1.length, f2.length ? f2 : ['alle Wege mit dem eigenen Gänger abgelaufen (Schritt ' + SOLL.schritt + ' m): keine Wand, kein Körper, keine zu hohe Stufe']);
pruef(PRUEF[2], !f3.length && !f1.length, f3.length ? f3 : ['jeder Weg endet höchstens ' + SOLL.zugang + ' m an der Stellfläche (oder ihrem Möbel), kein Umweg über ' + SOLL.umweg + ' × Luftlinie + ' + SOLL.umweg_plus + ' m']);
// W4
{ const f = []; for (const r of DATEN.raeume) { const t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y];
    const m = r.koerper.find(k => k.art === 'moebel' && Math.min(...k.p.map(q => q[0])) + 1.2 < Math.max(...k.p.map(q => q[0])) && k.y1 - k.y0 > 1.5);
    if (m) { const P = W.weg(r.id, von, [...mitte(m.p), r.y0]); if (P && polyAbst(P[P.length - 1][0], P[P.length - 1][1], m.p) < .2) f.push(r.id + ': Weg endet in ' + m.name); }
    const [mx, mz] = mitte(r.umriss); if (W.weg(r.id, von, [mx + 500, mz + 500, r.y0]) !== null) f.push(r.id + ': Weg nach draußen ins Leere');
    if (W.weg('gibt-es-nicht', von, von) !== null) f.push('unbekannter Raum liefert einen Weg'); if (W.wegZu(r.id, 'gibt-es-nicht', von) !== null) f.push(r.id + ': unbekannter Zweck liefert einen Weg'); }
  pruef(PRUEF[3], !f.length, f.length ? f : ['Ziele im Möbel, im Leeren, unbekannte Räume und Zwecke: kein Weg']); }
// W5
{ const f = []; const K = DATEN.raeume.find(r => r.id === 'kesselhaus'), t = K.tueren[0], bett = K.stellflaechen.find(s => s.zweck === 'bett'), tr = K.treppen[0];
  const z = W.wegZu(K.id, 'bett', [t.innen.x, t.innen.z, t.innen.y]);
  if (!z || !z.weg) f.push('kein Weg zum Bett auf der Empore'); else { const P = z.weg; if (z.id !== bett.id) f.push('falsches Ziel ' + z.id); if (Math.abs(P[P.length - 1][2] - (K.y0 + SOLL.empore)) > .05) f.push('Weg endet nicht auf der Empore');
    let ueber = false; for (let i = 1; i < P.length; i++) { if (Math.abs(P[i][2] - P[i - 1][2]) > .02) { const xm = (P[i][0] + P[i - 1][0]) / 2, zm = (P[i][1] + P[i - 1][1]) / 2; if (!imPoly(xm, zm, tr.p) && polyAbst(xm, zm, tr.p) > .4) f.push('Höhenwechsel neben der Treppe bei (' + xm.toFixed(1) + ' | ' + zm.toFixed(1) + ')'); else ueber = true; } }
    if (!ueber) f.push('Weg nimmt die Treppe nicht'); const g = geh(K, P); if (g) f.push('Weg zum Bett: ' + g); }
  pruef(PRUEF[4], !f.length, f.length ? f : ['Halle → Bett auf der Empore über die Treppe, ' + (z ? z.weg.length : 0) + ' Punkte']); }
// W6
{ const f = []; const W2 = IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
  for (const r of DATEN.raeume) { const t = r.tueren[0], von = [t.innen.x, t.innen.z, t.innen.y], s = r.stellflaechen[r.stellflaechen.length - 1], z = [...mitte(s.p), r.y0];
    if (JSON.stringify(W.weg(r.id, von, z)) !== JSON.stringify(W2.weg(r.id, von, z))) f.push(r.id + ': zweimal verschieden'); }
  if (zeit / Math.max(1, wege) > SOLL.ms_je_weg) f.push('im Mittel ' + (zeit / wege).toFixed(0) + ' ms je Weg');
  pruef(PRUEF[5], !f.length && wege > 0, f.length ? f : ['zwei Welten gleich, im Mittel ' + (zeit / wege).toFixed(1) + ' ms je Weg (Grenze ' + SOLL.ms_je_weg + ')']); }
ende();
