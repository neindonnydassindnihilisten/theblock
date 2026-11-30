// THE BLOCK – Prüfung „Kamera an der Wand hebt sich“ (Spur E, Nachtarbeit N4a; Frage 4 aus Lauf 1, entschieden nach Vorschlag (a), kippbar W34). AUSBAU-E.
// Bisher: rückt die Schulterkamera drinnen an einer Wand an den Kopf, füllt die Figur das Bild. Jetzt: unter nah_ab (horizontal) hebt sie sich bis unter die Decke, geht so weit zurück, wie frei ist,
// und schaut von oben auf die Figur. Vor dem Kern geschrieben. Aufruf: node test/k3-innen-kamera.cjs [--kern <pfad>] [--still]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
// Sollwerte (eigene Tabelle): Motor (kam.abst 2,4, kam.hoch 1,6, kam.seite 0,55, Nahebene 0,3, fov Schulter 1,12, Seitenverhältnis 16:9), Figur 2,0 m
const SOLL = { abst: 2.4, hoch: 1.6, seite: .55, r_figur: .38, fov: 1.12, seiten: 16 / 9, nah_ab: .9, decke_abst: .3, wand_abst: .45, figur_oben: 1.9, figur_mitte: 1.0, min_faelle: 40, luft: 0.55, sturz_abst: 0.5, dt: 1 / 30,
  scheitel: 2.0, ueber_scheitel: 0.3, kopf_abst: 0.6, zurueck: 1.2, zurueck_frei: .5, sprung: .3, sprung_mehr: 1.1, sprung_plus: 5, nahebene: .3, ruhe: 1.0, min_empore: 15 };   // Lauf 3 (Befunde 1–3, 6, 7 des zweiten Prüfers N4a/N5): Scheitel 2,0 m, Kamera mindestens 0,3 m darüber und 0,6 m vom Kopf   // luft: Kopf bis Decke − 0,3 m; darunter darf die Kamera am Kopf bleiben (eigene Regel, etwas über nah_luft des Kerns)
const PRUEF = ['K1 an der Wand: Kamera hebt sich, bleibt im Raum, unter der Decke, weg von Wänden, Figur im Bild', 'K2 sonst unverändert (frei, draußen, Schnitt-Raum gleich wie vorher)', 'K3 wiederholbar',
  'K4 Folge im Lauf: kein zusätzlicher Sprung, nie in Wand oder Platte, kommt im Stand am Ziel an', 'K5 Prüfraum ohne Treppenwangen: Kamera an der Treppe nie in der Empore, Sicht nie durch die Empore',
  'K6 nach einem Sprung im Raum (mit und ohne abbrechen): Kamera im Raum, keine Wand zwischen Kamera und Kopf (Lauf 3, zweiter Prüfer Befund 1)'];
const ERG = []; const pruef = (n, ok, info) => { ERG.push(ok); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + n + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + n); };
const ende = () => { const n = ERG.filter(Boolean).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); };
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ')'); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
const polyAbst = (x, z, P) => imPoly(x, z, P) ? 0 : Math.min(...P.map((p, i) => segAbst(x, z, p, P[(i + 1) % P.length])));
let IN; try { IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Kern lädt nicht'])); ende(); }
const neu = () => IN.erstelle(JSON.parse(JSON.stringify(DATEN)));
const hart = k => k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6);
// Platten der Ebenen über dem Boden als Scheiben (Unterseite = Boden − Emporendicke); Lauf 3: die Sicht darf auch nicht durch eine Empore gehen (Befund 6)
const inPlatte = (r, x, z, y) => r.boeden.some(b => b.ebene > 0 && y >= b.y - (r.empore_dicke || 0) - .02 && y <= b.y + .02 && imPoly(x, z, b.p));
const plattenAbst = (r, x, z, y) => Math.min(9, ...r.boeden.filter(b => b.ebene > 0).map(b => { const dy = y > b.y ? y - b.y : y < b.y - (r.empore_dicke || 0) ? b.y - (r.empore_dicke || 0) - y : 0; return Math.hypot(polyAbst(x, z, b.p), dy); }));
// Standorte: jede Bodenplatte (auch die Empore) und jede Treppe (Lauf 3, Befund 6: vorher nur der unterste Boden)
const stellen = r => { const S = []; for (const b of r.boeden) { const xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]); for (let x = Math.min(...xs) + .2; x < Math.max(...xs); x += .6) for (let z = Math.min(...zs) + .2; z < Math.max(...zs); z += .6) if (imPoly(x, z, b.p) && !r.treppen.some(t => imPoly(x, z, t.p))) S.push([x, z, b.y, b.ebene || 0]); }
  for (const t of r.treppen) for (let s = .6; s < t.l - .3; s += .4) S.push([t.a[0] + t.d[0] * s, t.a[1] + t.d[1] * s, t.y0 + (t.y1 - t.y0) * s / t.l, 't']); return S; };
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
let faelle = 0, frei = 0, niedrig = 0, tuer = 0, empore = 0, empore_geh = 0;
// ================= K1 =================
{
  const f = [];
  if (typeof neu().kameraNah !== 'function') f.push('Kern hat kameraNah nicht');
  else for (const r of R) { const W = neu(), wand = r.koerper.filter(hart);
    for (const [x, z, by, eb] of stellen(r)) { const b = { y: by };
      if (W.blockiert(x, z, SOLL.r_figur, b.y) || Math.abs((W.boden(x, z, b.y) ?? -99) - b.y) > .02) continue; if (eb !== 0) empore++;
      if (r.tueren.some(t => Math.hypot(x - (t.innen_tuer || t).x, z - (t.innen_tuer || t).z) < 1.4)) continue;
      W.abbrechen(); W.schritt(SOLL.dt, { x, z, y: b.y, blick: 0, auto: false }); if (!W.zustand().drinnen) continue;
      // Kopf = Mitte der Figur in Kopfhöhe (der Motor-Haken übergibt [sp.x, Fuß + kam.hoch, sp.z]); die Figur hält 0,58 m von harten Körpern
      for (let gi = 0; gi < 8; gi++) { const s = schulter(W, x, z, b.y, gi * Math.PI / 4 + .1, -.08), kopf = [x, b.y + SOLL.hoch, z], dh = Math.hypot(s.eye[0] - kopf[0], s.eye[2] - kopf[2]);
        const n = W.kameraNah(s.eye, kopf, s.r);
        if (dh >= SOLL.nah_ab) { if (n) f.push(r.id + ': Kamera frei (' + dh.toFixed(2) + ' m) und trotzdem gehoben'); else frei++; continue; }
        faelle++; const nm = r.id + ' (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') Gier ' + gi;
        if (!n) { const d0 = decke(r, x, z, b.y + .5); if (d0 !== null && d0 - SOLL.decke_abst - (b.y + SOLL.scheitel + SOLL.ueber_scheitel) < .05) { niedrig++; continue; }      // zu niedrig zum Heben (Keller, Platte 2,6 m): erlaubt – Lauf 3: gemessen am Scheitel, nicht am Auge
          if (wand.some(w => w.y0 > kopf[1] && w.y0 < kopf[1] + 1.5 && polyAbst(x, z, w.p) < SOLL.sturz_abst)) { tuer++; continue; }                   // unter einem Türsturz: erlaubt (kurz beim Durchgehen)
          f.push(nm + ': Kamera ' + dh.toFixed(2) + ' m am Kopf, nicht gehoben'); continue; }
        const e = n.eye; if (!imPoly(e[0], e[2], r.umriss)) { f.push(nm + ': gehobene Kamera außerhalb'); continue; }
        const d = decke(r, e[0], e[2], b.y + .5); if (d !== null && e[1] > d - SOLL.decke_abst + 1e-6) f.push(nm + ': Kamera ' + (e[1] - b.y).toFixed(2) + ' m, Decke ' + (d - b.y).toFixed(2));
        if (e[1] < b.y + SOLL.scheitel + SOLL.ueber_scheitel - 1e-6) f.push(nm + ': Kamera nur ' + (e[1] - b.y - SOLL.scheitel).toFixed(2) + ' m über dem Scheitel');
        if (Math.hypot(e[0] - kopf[0], e[1] - kopf[1], e[2] - kopf[2]) < SOLL.kopf_abst - 1e-6) f.push(nm + ': Kamera ' + Math.hypot(e[0] - kopf[0], e[1] - kopf[1], e[2] - kopf[2]).toFixed(2) + ' m vom Kopf');
        if (plattenAbst(r, e[0], e[2], e[1]) < SOLL.wand_abst - 1e-6) f.push(nm + ': Kamera ' + plattenAbst(r, e[0], e[2], e[1]).toFixed(2) + ' m an einer Empore');
        if (eb !== 0) empore_geh++;
        { // zurück so weit, wie frei ist (Befund 7): 0,1 m weiter hinten wäre noch frei und das Höchstmaß nicht erreicht → Fehler
          const bv = [-s.r[0], -s.r[2]], lb = Math.hypot(...bv), ux = bv[0] / lb, uz = bv[1] / lb, t = (e[0] - x) * ux + (e[2] - z) * uz;
          if (t < SOLL.zurueck - .06) { let freiW = true; for (let q = .05; q <= t + .1 + 1e-9 && freiW; q += .05) { const px = x + ux * q, pz = z + uz * q; if (r.koerper.some(w => hart(w) && w.y0 <= b.y + 3.95 && w.y1 >= b.y + .3 && polyAbst(px, pz, w.p) < SOLL.zurueck_frei)) freiW = false; }
            if (freiW && imPoly(x + ux * (t + .1), z + uz * (t + .1), r.umriss)) f.push(nm + ': Kamera nur ' + t.toFixed(2) + ' m zurück, frei wäre mehr'); } }
        for (const w of wand) if (e[1] >= w.y0 && e[1] <= w.y1 + .5 && polyAbst(e[0], e[2], w.p) < SOLL.wand_abst - 1e-6) { f.push(nm + ': Kamera ' + polyAbst(e[0], e[2], w.p).toFixed(2) + ' m an ' + (w.name || w.art)); break; }
        // Figur im Bild: Kopf (1,9 m) und Mitte (1,0 m) innerhalb des Sichtkegels, Sicht zum Kopf frei von Wänden
        const v = [n.ziel[0] - e[0], n.ziel[1] - e[1], n.ziel[2] - e[2]], lv = Math.hypot(...v);
        for (const hy of [SOLL.figur_oben, SOLL.figur_mitte]) { const q = [x - e[0], b.y + hy - e[1], z - e[2]], lq = Math.hypot(...q), cw = (v[0] * q[0] + v[1] * q[1] + v[2] * q[2]) / (lv * lq);
          if (Math.acos(Math.min(1, cw)) > SOLL.fov / 2) { f.push(nm + ': Figur (' + hy + ' m) nicht im Bild (' + (Math.acos(cw) * 180 / Math.PI).toFixed(0) + '°)'); break; } }
        for (let t = .05; t < .95; t += .05) { const px = e[0] + (x - e[0]) * t, pz = e[2] + (z - e[2]) * t, py = e[1] + (b.y + SOLL.figur_oben - e[1]) * t;
          if (r.koerper.some(w => w.art === 'wand' && py >= w.y0 && py <= w.y1 && imPoly(px, pz, w.p))) { f.push(nm + ': Wand zwischen Kamera und Kopf'); break; }
          if (inPlatte(r, px, pz, py)) { f.push(nm + ': Empore zwischen Kamera und Kopf'); break; } }
        if (f.length > 25) break; } } }
  if (empore_geh < SOLL.min_empore) f.push('nur ' + empore_geh + ' gehobene Stellungen auf Empore und Treppe (' + empore + ' Standorte)');
  pruef(PRUEF[0], !f.length && faelle - niedrig - tuer >= SOLL.min_faelle, f.length ? f : [faelle + ' Stellungen an Wänden: Kamera gehoben, im Raum, unter der Decke, Figur im Bild (davon ' + niedrig + ' in zu niedrigen Räumen und ' + tuer + ' unter Türstürzen wie vorher am Kopf; ' + empore_geh + ' auf Empore und Treppe); ' + frei + ' freie Stellungen unverändert']);
}
// ================= K2 =================
{
  const f = []; const W = neu();
  if (typeof W.kameraNah !== 'function') f.push('Kern hat kameraNah nicht');
  else { const t = R[0].tueren[0]; W.schritt(SOLL.dt, { x: t.aussen.x + t.n[0] * 3, z: t.aussen.z + t.n[1] * 3, y: t.aussen.y, blick: 0, auto: false });
    if (W.kameraNah([t.aussen.x + t.n[0] * 3.2, t.aussen.y + 1.6, t.aussen.z + t.n[1] * 3.2], [t.aussen.x + t.n[0] * 3, t.aussen.y + 1.6, t.aussen.z + t.n[1] * 3], [0, 0, 1])) f.push('draußen gehoben');
    if (typeof W.kameraFolge !== 'function') f.push('Kern hat kameraFolge nicht');
    else for (let i = 0; i < 20; i++) if (W.kameraFolge([t.aussen.x + t.n[0] * 3.2, t.aussen.y + 1.6, t.aussen.z + t.n[1] * 3.2], [0, 0, 0], [t.aussen.x + t.n[0] * 3, t.aussen.y + 1.6, t.aussen.z + t.n[1] * 3], [0, 0, 1], SOLL.dt)) { f.push('Folge draußen nicht unverändert'); break; }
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
// ================= K4 (Lauf 3, Befunde 2 und 3): Folge im Lauf – rückwärts an Wände, die Treppe hinauf und hinunter, 30 Bilder je Sekunde =================
{
  const f = []; let bilder = 0, spr0 = 0, spr1 = 0, ruhig = 0, laeufe = 0, vorher = 0;
  if (typeof neu().kameraFolge !== 'function') f.push('Kern hat kameraFolge nicht');
  else for (const r of R) { const wand = r.koerper.filter(hart), S = stellen(r).filter(s => s[3] !== 't');
    // Läufe: von jedem 7. Standort 2,5 m rückwärts (Blick fest), 1,4 m/s, dann 1 s Stand; dazu jede Treppe ganz hinauf und hinunter
    const L = []; for (let i = 0; i < S.length; i += 7) for (const g of [.3, 1.9, 3.5, 5.1]) L.push({ start: S[i], gier: g });
    for (const t of r.treppen) { L.push({ treppe: t, hoch: true }); L.push({ treppe: t, hoch: false }); }
    for (const l of L) { const W = neu(); let x, z, y, gier, prev0 = null, prev1 = null, n = 0; const N = Math.round((l.treppe ? l.treppe.l + 1.2 : 2.5) / 1.4 / SOLL.dt), NR = Math.round(SOLL.ruhe / SOLL.dt);
      for (let k = 0; k <= N + NR; k++) { const s = Math.min(k, N) / N;
        if (l.treppe) { const t = l.treppe, q = l.hoch ? s : 1 - s, d = -.6 + q * (t.l + 1.2); x = t.a[0] + t.d[0] * d; z = t.a[1] + t.d[1] * d; gier = Math.atan2(t.d[0], -t.d[1]) + (l.hoch ? 0 : Math.PI); }
        else { gier = l.gier; const bx = -Math.sin(gier), bz = Math.cos(gier); x = l.start[0] + bx * 2.5 * s; z = l.start[1] + bz * 2.5 * s; }
        const yb = W.boden(x, z, y === undefined ? (l.treppe ? (l.hoch ? l.treppe.y0 : l.treppe.y1) : l.start[2]) : y); if (yb === null || W.blockiert(x, z, SOLL.r_figur, yb) || (y !== undefined && (yb > y + .6 || yb < y - 1.5))) break; y = yb;
        W.schritt(SOLL.dt, { x, z, y, blick: gier, auto: false }); if (!W.zustand().drinnen) break;
        const sh = schulter(W, x, z, y, gier, -.08), kopf = [x, y + SOLL.hoch, z], e0 = sh.eye, out = W.kameraFolge(e0, sh.ziel, kopf, sh.r, SOLL.dt), e1 = out ? out.eye : e0; n++; bilder++;
        if (prev0 && Math.hypot(e0[0] - prev0[0], e0[1] - prev0[1], e0[2] - prev0[2]) > SOLL.sprung) spr0++;
        if (prev1 && Math.hypot(e1[0] - prev1[0], e1[1] - prev1[1], e1[2] - prev1[2]) > SOLL.sprung) spr1++;
        prev0 = e0; prev1 = e1;
        const inW = e => wand.some(w => e[1] >= w.y0 && e[1] <= w.y1 && polyAbst(e[0], e[2], w.p) < SOLL.nahebene - 1e-6) || plattenAbst(r, e[0], e[2], e[1]) < SOLL.nahebene - 1e-6;
        if (inW(e0)) vorher++;      // die Kamera des Motors selbst (ohne Heben) – nur gezählt; Fehler ist nur, was das Heben verursacht
        // Lauf 3 (zweiter Prüfer Befund 1): gehoben auch im Umriss und ohne Wand zwischen Kamera und Kopf (eigene Rechnung)
        if (out && (!imPoly(e1[0], e1[2], r.umriss) || (() => { for (let u = .05; u < .95; u += .05) { const px = e1[0] + (x - e1[0]) * u, pz = e1[2] + (z - e1[2]) * u, py = e1[1] + (kopf[1] - e1[1]) * u; if (wand.some(w => w.art === 'wand' && py >= w.y0 && py <= w.y1 && imPoly(px, pz, w.p))) return true; } return false; })())) { if (f.length < 30) f.push(r.id + ': gehobene Kamera im Lauf außerhalb oder hinter einer Wand (' + e1.map(v => v.toFixed(2)).join(' | ') + ')'); }
        if (out && inW(e1)) { if (f.length < 30) f.push(r.id + ': gehobene Kamera im Lauf ' + (l.treppe ? 'Treppe' : 'rückwärts') + ' in Wand oder Empore bei (' + e1.map(v => v.toFixed(2)).join(' | ') + ')' + (inW(e0) ? ' (ungehoben auch)' : '')); }
        if (k === N + NR) { const zn = W.kameraNah(e0, kopf, sh.r), soll = zn ? zn.eye : e0; if (Math.hypot(e1[0] - soll[0], e1[1] - soll[1], e1[2] - soll[2]) > .01) f.push(r.id + ': nach ' + SOLL.ruhe + ' s Stand ' + Math.hypot(e1[0] - soll[0], e1[1] - soll[1], e1[2] - soll[2]).toFixed(2) + ' m neben dem Ziel'); else ruhig++; } }
      if (n > 5) laeufe++; } }
  if (spr1 > spr0 * SOLL.sprung_mehr + SOLL.sprung_plus) f.push('Sprünge über ' + SOLL.sprung + ' m je Bild: ' + spr1 + ' mit, ' + spr0 + ' ohne Heben');
  if (laeufe < 100) f.push('zu wenig Läufe (' + laeufe + ')');
  pruef(PRUEF[3], !f.length, f.length ? f : [laeufe + ' Läufe, ' + bilder + ' Bilder: Sprünge über ' + SOLL.sprung + ' m ' + spr1 + ' mit, ' + spr0 + ' ohne Heben; gehoben nie in Wand oder Empore (die Kamera des Motors ungehoben, wie vorher: ' + vorher + ' Bilder näher als ' + SOLL.nahebene + ' m); ' + ruhig + ' Läufe im Stand am Ziel']);
}
// ================= K5 (Lauf 3, Gegenproben fanden: die Treppenwangen nehmen der Empore jede Wirkung – darum ein Prüfraum ohne sie) =================
// Kesselhaus ohne die Körper „treppe“ (Wangen und Unterseite): an der Treppe steht die Empore dann direkt neben und über der Kamera; der Kern muss sie selbst beachten.
{
  const f = []; let n = 0, geh = 0;
  if (typeof neu().kameraNah !== 'function') f.push('Kern hat kameraNah nicht');
  else { const D2 = JSON.parse(JSON.stringify(DATEN)), K = D2.raeume.find(r => r.id === 'kesselhaus'); K.koerper = K.koerper.filter(k => k.art !== 'treppe');
    const W = IN.erstelle(D2), t = K.treppen[0];
    for (let s = .4; s < t.l; s += .2) for (const quer of [-.3, 0, .3]) { const x = t.a[0] + t.d[0] * s + t.d[1] * quer, z = t.a[1] + t.d[1] * s - t.d[0] * quer, y = W.boden(x, z, t.y0 + (t.y1 - t.y0) * s / t.l); if (y === null) continue;
      W.abbrechen(); W.schritt(SOLL.dt, { x, z, y, blick: 0, auto: false }); if (!W.zustand().drinnen) continue;
      for (let gi = 0; gi < 16; gi++) { const g = gi * Math.PI / 8, r = [Math.sin(g), -.08, -Math.cos(g)], kopf = [x, y + SOLL.hoch, z], e0 = [x - r[0] * .3, y + SOLL.hoch, z - r[2] * .3], q = W.kameraNah(e0, kopf, r); n++; if (!q) continue; geh++;
        const e = q.eye, nm = 'Treppe s ' + s.toFixed(1) + ' quer ' + quer + ' Gier ' + gi;
        if (plattenAbst(K, e[0], e[2], e[1]) < SOLL.wand_abst - 1e-6) f.push(nm + ': Kamera ' + plattenAbst(K, e[0], e[2], e[1]).toFixed(2) + ' m an der Empore');
        for (const hy of [SOLL.hoch, 1.3]) for (let u = .05; u < .95; u += .05) { const px = e[0] + (x - e[0]) * u, pz = e[2] + (z - e[2]) * u, py = e[1] + (y + hy - e[1]) * u; if (inPlatte(K, px, pz, py)) { f.push(nm + ': Empore zwischen Kamera und Figur'); u = 2; } }
        if (f.length > 20) break; } } }
  pruef(PRUEF[4], !f.length && geh >= 40, f.length ? f : [n + ' Stellungen auf und neben der Treppe ohne Wangen, ' + geh + ' gehoben: nie näher als ' + SOLL.wand_abst + ' m an der Empore, Sicht frei']);
}
// ================= K6 (Lauf 3, zweiter Prüfer Befund 1): Sprung innerhalb des Raums, während die Kamera gehoben ist =================
// Erst 40 Bilder an einer Stelle, an der sie sich hebt; dann Sprung an eine andere Stelle ≥ 4 m weiter (a: mit abbrechen() wie der Motor beim Sprungpunkt und Spielstand, b: ohne),
// je 20 Bilder: jedes Bild muss die Kamera im Umriss des Raums haben und keine Wand (eigene Rechnung) zwischen Kamera und Kopf.
{
  const f = []; let n = 0, spruenge = 0;
  if (typeof neu().kameraFolge !== 'function') f.push('Kern hat kameraFolge nicht');
  else for (const r of R) { const wand = r.koerper.filter(k => k.art === 'wand'), S = stellen(r).filter(q => q[3] !== 't'), W0 = neu();
    const geh = []; for (const q of S) { if (W0.blockiert(q[0], q[1], SOLL.r_figur, q[2]) || r.tueren.some(t => Math.hypot(q[0] - (t.innen_tuer || t).x, q[1] - (t.innen_tuer || t).z) < 2)) continue; W0.abbrechen(); W0.schritt(SOLL.dt, { x: q[0], z: q[1], y: q[2], blick: 0, auto: false }); if (!W0.zustand().drinnen) continue;
      for (let gi = 0; gi < 8; gi++) { const sh = schulter(W0, q[0], q[1], q[2], gi * Math.PI / 4 + .1, -.08); if (W0.kameraNah(sh.eye, [q[0], q[2] + SOLL.hoch, q[1]], sh.r)) { geh.push([q, gi]); break; } } if (geh.length >= 6) break; }
    const frei = S.filter(q => !W0.blockiert(q[0], q[1], SOLL.r_figur, q[2]));
    // Ziel nicht an einer Tür (die Blende setzte die Figur sonst hinaus)
    // Ziele an den Außenwänden (höchstens 1,2 m vom Umriss: dort zeigte der alte Versatz durch die Wand), je Raum bis 12, jedes mit und ohne abbrechen
    const ziele = frei.filter(o => r.tueren.every(t => Math.hypot(o[0] - (t.innen_tuer || t).x, o[1] - (t.innen_tuer || t).z) > 2) && Math.min(...r.umriss.map((p, i) => segAbst(o[0], o[1], p, r.umriss[(i + 1) % r.umriss.length]))) < 1.2);
    const Z = ziele.filter((o, i) => i % Math.max(1, Math.floor(ziele.length / 12)) === 0).slice(0, 12);
    for (const [q, gi] of geh.slice(0, 3)) for (const ziel of Z) for (const mitAbbr of [true, false]) { if (Math.hypot(ziel[0] - q[0], ziel[1] - q[1]) < 2 || Math.abs(ziel[2] - q[2]) > .1) continue; spruenge++;
      const W = neu(), lauf = (x, z, y, g, N) => { for (let k = 0; k < N; k++) { W.schritt(SOLL.dt, { x, z, y, blick: 0, auto: false }); if (!W.zustand().drinnen || W.zustand().blende > 0) { f.push(r.id + ': Prüffall verlässt den Raum (Tür)'); return; } const sh = schulter(W, x, z, y, g, -.08), kopf = [x, y + SOLL.hoch, z], o = W.kameraFolge(sh.eye, sh.ziel, kopf, sh.r, SOLL.dt), e = o ? o.eye : sh.eye; n++;
          if (!imPoly(e[0], e[2], r.umriss)) { f.push(r.id + ': Kamera außerhalb des Raums (' + e.map(v => v.toFixed(2)).join(' | ') + ')' + (mitAbbr ? ' nach abbrechen' : ' ohne abbrechen')); return; }
          for (let u = .05; u < .95; u += .05) { const px = e[0] + (x - e[0]) * u, pz = e[2] + (z - e[2]) * u, py = e[1] + (kopf[1] - e[1]) * u; if (wand.some(w => py >= w.y0 && py <= w.y1 && imPoly(px, pz, w.p))) { f.push(r.id + ': Wand zwischen Kamera und Kopf nach dem Sprung' + (mitAbbr ? ' (abbrechen)' : '')); return; } } } };
      lauf(q[0], q[1], q[2], gi * Math.PI / 4 + .1, 40); if (mitAbbr) W.abbrechen(); for (const g of [0, 1.6, 3.1, 4.7]) lauf(ziel[0], ziel[1], ziel[2], g, 5); } }
  // K6b (Fall des zweiten Prüfers): gehoben mit einem Versatz ≥ 1 m, dann Sprung an eine Stelle, von der aus derselbe Versatz durch eine Außenwand zeigt, die Kamera des Motors
  // aber weit hinten frei ist (dort hebt sich nichts) – das erste Bild danach darf die Kamera nicht hinter die Wand setzen
  if (typeof neu().kameraFolge === 'function') for (const r of R.filter(q => q.art === 'nahtlos')) { const wand = r.koerper.filter(k => k.art === 'wand'), y = r.y0, S = stellen(r).filter(q => q[3] === 0 && Math.abs(q[2] - y) < .01); let gefunden = 0;
    const kreuzt = (a, b) => wand.some(w => { for (let i = 0; i <= 40; i++) { const u = i / 40; if (imPoly(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, w.p)) return true; } return false; });
    for (const q of S) { if (gefunden >= 3) break; const W = neu(); if (W.blockiert(q[0], q[1], SOLL.r_figur, y)) continue;
      for (let a = 0; a < 8 && gefunden < 3; a++) { const g = a * Math.PI / 4, rv = [Math.sin(g), 0, -Math.cos(g)], kopf = [q[0], y + SOLL.hoch, q[1]], e = [q[0] - rv[0] * .5, kopf[1], q[1] - rv[2] * .5], zi = [q[0] + rv[0], kopf[1], q[1] + rv[2]];
        W.abbrechen(); W.schritt(SOLL.dt, { x: q[0], z: q[1], y, blick: g, auto: false }); let o = null; for (let k = 0; k < 45; k++) o = W.kameraFolge(e, zi, kopf, rv, SOLL.dt); if (!o) continue;
        const off = [o.eye[0] - kopf[0], o.eye[1] - kopf[1], o.eye[2] - kopf[2]]; if (Math.hypot(off[0], off[2]) < 1) continue;
        for (const q2 of S) { if (W.blockiert(q2[0], q2[1], SOLL.r_figur, y) || !kreuzt([q2[0], q2[1]], [q2[0] + off[0], q2[1] + off[2]])) continue;
          let ok = false; for (let b = 0; b < 8 && !ok; b++) { const g2 = b * Math.PI / 4, r2 = [Math.sin(g2), 0, -Math.cos(g2)], e2 = [q2[0] - r2[0] * 2.4, y + SOLL.hoch + .3, q2[1] - r2[2] * 2.4];
            if (W.blockiert(e2[0], e2[2], .22) || !imPoly(e2[0], e2[2], r.umriss)) continue; ok = true; spruenge++; gefunden++;
            const V = neu(); V.schritt(SOLL.dt, { x: q[0], z: q[1], y, blick: g, auto: false }); for (let k = 0; k < 45; k++) V.kameraFolge(e, zi, kopf, rv, SOLL.dt);
            V.schritt(SOLL.dt, { x: q2[0], z: q2[1], y, blick: g2, auto: false }); const k2 = [q2[0], y + SOLL.hoch, q2[1]], o2 = V.kameraFolge(e2, [q2[0] + r2[0], k2[1], q2[1] + r2[2]], k2, r2, SOLL.dt); n++;
            if (o2 && (kreuzt([q2[0], q2[1]], [o2.eye[0], o2.eye[2]]) || !imPoly(o2.eye[0], o2.eye[2], r.umriss))) f.push(r.id + ': nach dem Sprung (' + q2[0].toFixed(1) + ' | ' + q2[1].toFixed(1) + ') Kamera hinter der Wand (' + o2.eye.map(v => v.toFixed(2)).join(' | ') + ')'); }
          if (ok) break; } } } }
  pruef(PRUEF[5], !f.length && spruenge >= 20, f.length ? f.slice(0, 12) : [spruenge + ' Sprünge aus gehobener Kamera, ' + n + ' Bilder: Kamera immer im Raum, keine Wand vor dem Kopf']);
}
ende();
