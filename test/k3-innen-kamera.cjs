// THE BLOCK – Prüfung „Kamera an der Wand hebt sich“ (Spur E, Nachtarbeit N4a; Frage 4 aus Lauf 1, entschieden nach Vorschlag (a), kippbar W34). AUSBAU-E.
// Bisher: rückt die Schulterkamera drinnen an einer Wand an den Kopf, füllt die Figur das Bild. Jetzt: unter nah_ab (horizontal) hebt sie sich bis unter die Decke, geht so weit zurück, wie frei ist,
// und schaut von oben auf die Figur. Vor dem Kern geschrieben. Aufruf: node test/k3-innen-kamera.cjs [--kern <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
// Sollwerte (eigene Tabelle): Motor (kam.abst 2,4, kam.hoch 1,6, kam.seite 0,55, Nahebene 0,3, fov Schulter 1,12, Seitenverhältnis 16:9), Figur 2,0 m
const SOLL = { abst: 2.4, hoch: 1.6, seite: .55, r_figur: .38, fov: 1.12, seiten: 16 / 9, nah_ab: .9, decke_abst: .3, wand_abst: .45, figur_oben: 1.9, figur_mitte: 1.0, min_faelle: 40, luft: 0.55, sturz_abst: 0.5, dt: 1 / 30 };   // luft: Kopf bis Decke − 0,3 m; darunter darf die Kamera am Kopf bleiben (eigene Regel, etwas über nah_luft des Kerns)
const PRUEF = ['K1 an der Wand: Kamera hebt sich, bleibt im Raum, unter der Decke, weg von Wänden, Figur im Bild', 'K2 sonst unverändert (frei, draußen, Schnitt-Raum gleich wie vorher)', 'K3 wiederholbar'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const polyAbst = (x, z, P) => imPoly(x, z, P) ? 0 : Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
let IN; try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht'])); ende(); }
const neu = () => IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
const hart = k => k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6);
function decke(r, x, z, y) { let d = null; const nimm = v => { if (v > y && (d === null || v < d)) d = v; };      // eigene Rechnung (wie test/k3-innen.cjs)
  for (const b of r.boeden) if (b.ebene > 0 && imPoly(x, z, b.p)) nimm(b.y - (r.empore_dicke || 0)); if (r.decke) nimm(r.decke.y0); if (r.huelle) for (const h of r.huelle) if (imPoly(x, z, h.p)) nimm(h.oben); return d; }
// Schulterkamera wie der Motor (zeichne, Haken der Probe)
function schulter(W, x, z, y, gier, neig) {
  const rechts = [Math.cos(gier), 0, Math.sin(gier)], cs = Math.cos(neig), r = [Math.sin(gier) * cs, Math.sin(neig), -Math.cos(gier) * cs];
  let sv = SOLL.seite; for (; Math.abs(sv) > .05 && W.blockiert(x + rechts[0] * sv, z + rechts[2] * sv, .2); sv *= .6);
  const tp = [x + rechts[0] * sv, y + SOLL.hoch, z + rechts[2] * sv]; let k = 1; for (; k > .12; k -= .06) if (!W.blockiert(tp[0] - r[0] * SOLL.abst * k, tp[2] - r[2] * SOLL.abst * k, .22)) break;
  k = W.kameraK(tp, r, SOLL.abst, k); const ex = tp[0] - r[0] * SOLL.abst * k, ez = tp[2] - r[2] * SOLL.abst * k, b = W.boden(ex, ez, y);
  const eye = [ex, Math.max((b === null ? y : b) + .35, tp[1] - r[1] * SOLL.abst * k), ez]; eye[1] = W.kameraY(eye, y);
  return { eye, r, tp, ziel: [eye[0] + r[0], eye[1] + r[1], eye[2] + r[2]] };
}
const R = DATEN.raeume;
let faelle = 0, frei = 0, niedrig = 0, tuer = 0;
// ================= K1 =================
{
  const f = [];
  if (typeof neu().kameraNah !== 'function') f.push('Kern hat kameraNah nicht');
  else for (const r of R) { const W = neu(), b = r.boeden[0], xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]), wand = r.koerper.filter(hart);
    for (let x = Math.min(...xs) + .2; x < Math.max(...xs); x += .6) for (let z = Math.min(...zs) + .2; z < Math.max(...zs); z += .6) {
      if (!imPoly(x, z, b.p) || W.blockiert(x, z, SOLL.r_figur, b.y) || r.treppen.some(t => imPoly(x, z, t.p))) continue;
      if (r.tueren.some(t => Math.hypot(x - (t.innen_tuer || t).x, z - (t.innen_tuer || t).z) < 1.4)) continue;
      W.abbrechen(); W.schritt(SOLL.dt, { x, z, y: b.y, blick: 0, auto: false }); if (!W.zustand().drinnen) continue;
      // Kopf = Mitte der Figur in Kopfhöhe (der Motor-Haken übergibt [sp.x, Fuß + kam.hoch, sp.z]); die Figur hält 0,58 m von harten Körpern
      for (let gi = 0; gi < 8; gi++) { const s = schulter(W, x, z, b.y, gi * Math.PI / 4 + .1, -.08), kopf = [x, b.y + SOLL.hoch, z], dh = Math.hypot(s.eye[0] - kopf[0], s.eye[2] - kopf[2]);
        const n = W.kameraNah(s.eye, kopf, s.r);
        if (dh >= SOLL.nah_ab) { if (n) f.push(r.id + ': Kamera frei (' + dh.toFixed(2) + ' m) und trotzdem gehoben'); else frei++; continue; }
        faelle++; const nm = r.id + ' (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') Gier ' + gi;
        if (!n) { const d0 = decke(r, x, z, b.y + .5); if (d0 !== null && d0 - SOLL.decke_abst - kopf[1] < SOLL.luft) { niedrig++; continue; }      // zu niedrig zum Heben (Keller): erlaubt
          if (wand.some(w => w.y0 > kopf[1] && w.y0 < kopf[1] + 1.5 && polyAbst(x, z, w.p) < SOLL.sturz_abst)) { tuer++; continue; }                   // unter einem Türsturz: erlaubt (kurz beim Durchgehen)
          f.push(nm + ': Kamera ' + dh.toFixed(2) + ' m am Kopf, nicht gehoben'); continue; }
        const e = n.eye; if (!imPoly(e[0], e[2], r.umriss)) { f.push(nm + ': gehobene Kamera außerhalb'); continue; }
        const d = decke(r, e[0], e[2], b.y + .5); if (d !== null && e[1] > d - SOLL.decke_abst + 1e-6) f.push(nm + ': Kamera ' + (e[1] - b.y).toFixed(2) + ' m, Decke ' + (d - b.y).toFixed(2));
        if (e[1] < kopf[1] + .3 - 1e-6) f.push(nm + ': Kamera nicht über dem Kopf (' + (e[1] - b.y).toFixed(2) + ' m)');
        for (const w of wand) if (e[1] >= w.y0 && e[1] <= w.y1 + .5 && polyAbst(e[0], e[2], w.p) < SOLL.wand_abst - 1e-6) { f.push(nm + ': Kamera ' + polyAbst(e[0], e[2], w.p).toFixed(2) + ' m an ' + (w.name || w.art)); break; }
        // Figur im Bild: Kopf (1,9 m) und Mitte (1,0 m) innerhalb des Sichtkegels, Sicht zum Kopf frei von Wänden
        const v = [n.ziel[0] - e[0], n.ziel[1] - e[1], n.ziel[2] - e[2]], lv = Math.hypot(...v);
        for (const hy of [SOLL.figur_oben, SOLL.figur_mitte]) { const q = [x - e[0], b.y + hy - e[1], z - e[2]], lq = Math.hypot(...q), cw = (v[0] * q[0] + v[1] * q[1] + v[2] * q[2]) / (lv * lq);
          if (Math.acos(Math.min(1, cw)) > SOLL.fov / 2) { f.push(nm + ': Figur (' + hy + ' m) nicht im Bild (' + (Math.acos(cw) * 180 / Math.PI).toFixed(0) + '°)'); break; } }
        for (let t = .05; t < .95; t += .05) { const px = e[0] + (x - e[0]) * t, pz = e[2] + (z - e[2]) * t, py = e[1] + (b.y + SOLL.figur_oben - e[1]) * t;
          if (r.koerper.some(w => w.art === 'wand' && py >= w.y0 && py <= w.y1 && imPoly(px, pz, w.p))) { f.push(nm + ': Wand zwischen Kamera und Kopf'); break; } }
        if (f.length > 25) break; } } }
  pruef(PRUEF[0], !f.length && faelle - niedrig - tuer >= SOLL.min_faelle, f.length ? f : [faelle + ' Stellungen an Wänden: Kamera gehoben, im Raum, unter der Decke, Figur im Bild (davon ' + niedrig + ' in zu niedrigen Räumen und ' + tuer + ' unter Türstürzen wie vorher am Kopf); ' + frei + ' freie Stellungen unverändert']);
}
// ================= K2 =================
{
  const f = []; const W = neu();
  if (typeof W.kameraNah !== 'function') f.push('Kern hat kameraNah nicht');
  else { const t = R[0].tueren[0]; W.schritt(SOLL.dt, { x: t.aussen.x + t.n[0] * 3, z: t.aussen.z + t.n[1] * 3, y: t.aussen.y, blick: 0, auto: false });
    if (W.kameraNah([t.aussen.x + t.n[0] * 3.2, t.aussen.y + 1.6, t.aussen.z + t.n[1] * 3.2], [t.aussen.x + t.n[0] * 3, t.aussen.y + 1.6, t.aussen.z + t.n[1] * 3], [0, 0, 1])) f.push('draußen gehoben');
    if (frei < 100) f.push('zu wenig freie Stellungen (' + frei + ')'); }
  pruef(PRUEF[1], !f.length, f.length ? f : ['draußen nie, frei nie gehoben (' + frei + ' freie Stellungen)']);
}
// ================= K3 =================
{
  const f = []; if (typeof neu().kameraNah !== 'function') f.push('Kern hat kameraNah nicht');
  else { const r = R[1], W1 = neu(), W2 = neu(), t = r.tueren[0]; for (const W of [W1, W2]) W.schritt(SOLL.dt, { x: t.innen.x, z: t.innen.z, y: t.innen.y, blick: 0, auto: false });
    const e = [t.innen.x - t.n[0] * .2, t.innen.y + 1.6, t.innen.z - t.n[1] * .2], k = [t.innen.x, t.innen.y + 1.6, t.innen.z], rv = [-t.n[0], 0, -t.n[1]];
    if (JSON.stringify(W1.kameraNah(e, k, rv)) !== JSON.stringify(W2.kameraNah(e, k, rv))) f.push('zweimal verschieden'); }
  pruef(PRUEF[2], !f.length, f.length ? f : ['gleiche Eingabe, gleiche Kamera']);
}
ende();
