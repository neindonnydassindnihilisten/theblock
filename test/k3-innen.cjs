// THE BLOCK – Prüfung Innenräume (Spur E, Auftrag 2026-11-29-2319-ausbau-e, Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 4). AUSBAU-E.
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/innen/innen-daten.json, F58). Vor dem Kern geschrieben (F27, F60).
// Aufruf: node test/k3-innen.cjs [--kern <pfad zu innen.js>] [--still]   (Gegenproben: test/k3-innen-mutationen.cjs)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = process.argv.slice(2), still = arg.includes('--still');
const KERN = arg.includes('--kern') ? path.resolve(arg[arg.indexOf('--kern') + 1]) : path.join(ROOT, 'src/k3/innen.js');
const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
// Sollwerte dieser Prüfung (eigene Tabelle, F66) – aus dem Bauzettel und dem Motor (welt_motor.html: Radius der Figur 0,38, STUFE_HOCH 0,6, Absturz-Grenze 1,5)
const SOLL = { r_figur: 0.38, stufe_hoch: 0.6, absturz: 1.5, schritt_m: 0.05, raster_m: 0.25, kamera_abst: 2.4, kamera_hoch: 1.6, kamera_seite: 0.55, kamera_r: 0.22,
  kamera_frei_k: 0.9, kamera_decke_min: 0.3, near: 0.3, fov_schulter: 1.12, fov_ego: 1.25, seiten: 16 / 9, ego_hoehe: 1.45, schnitt_ueber: 2.6, tuer_aussen_m: 1.6, tuer_innen_m: 1.4, blende_max_s: 1.0, blende_ab_s: 0.3,
  haus_toleranz_m: 1.5, haus_ueberstand_m: 0.5, abstand_hart: 0.58, abstand_toleranz: 0.03, wiederholungen: 10, dt: 1 / 30 };
const PRUEF = ['I1 Daten: Wände, Böden, Stellflächen im Raum; Vorlage passt zum Haus', 'I2 Sturzkarte innen: jeder Boden trägt', 'I3 Wände: kein Durchgang außer Tür',
  'I4 Empore nur über die Treppe', 'I5 Hin und zurück (nahtlos und Schnitt)', 'I6 Kamera: kein Blick durch Wände, Ausblenden nur über dem Spieler',
  'I7 Schnittstelle: Ereignisse, Speichern/Laden, Sichtlinie, Stellflächen', 'I8 Gleichlauf: wiederholbar, unabhängig von der Schrittgröße'];
const ERG = [];
function pruef(name, ok, info) { ERG.push({ name, ok }); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + name + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + name); }

process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ') ' + String(e && e.stack).split('\n').slice(1, 3).join(' ')); process.exit(1); });
let IN;
try { IN = require(KERN); } catch (e) { console.log('Kern fehlt oder lädt nicht: ' + KERN + ' (' + String(e.message).split('\n')[0] + ')'); PRUEF.forEach(p => pruef(p, false, ['Kern fehlt'])); ende(); }
function ende() { const n = ERG.filter(e => e.ok).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); }

// ---------- Hilfen (eigene Geometrie, nicht aus dem Kern) ----------
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
function polyAbst(x, z, P) { if (imPoly(x, z, P)) return 0; let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, segAbst(x, z, P[i], P[(i + 1) % P.length])); return m; }
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
const R = DATEN.raeume, KH = R.find(r => r.art === 'nahtlos'), LA = R.find(r => r.art === 'schnitt');
function neu() { return IN.erstelle(JSON.parse(JSON.stringify(DATEN))); }       // jede Welt eine eigene Kopie der Daten (F71)
// Gehen wie der Motor (gang in welt_motor.html): Kollision mit Fußhöhe, Boden höchstens STUFE_HOCH hinauf und 1,5 m hinunter; draußen flaches Gelände in Höhe der Tür
function gaenger(W, x, z, y, aussenY) {
  const g = { x, z, y, treppe: false };
  g.boden = (nx, nz) => { const b = W.boden(nx, nz, g.y); return b === null ? aussenY : b; };
  g.geh = (nx, nz) => { if (W.blockiert(nx, nz, SOLL.r_figur, g.y)) return false; const b = g.boden(nx, nz); if (!(b >= g.y - SOLL.absturz && b <= g.y + SOLL.stufe_hoch)) return false; g.x = nx; g.z = nz; g.y = b; return true; };
  g.richtung = (tx, tz, m) => { let n = 0; for (let s = 0; s < m / SOLL.schritt_m; s++) { const dx = tx - g.x, dz = tz - g.z, l = Math.hypot(dx, dz); if (l < SOLL.schritt_m) break; if (!g.geh(g.x + dx / l * SOLL.schritt_m, g.z + dz / l * SOLL.schritt_m)) n++; } return n; };
  return g;
}
const AUSSEN_Y = r => r.tueren[0].aussen.y;

// ================= I1 Daten =================
{
  const f = [];
  for (const r of R) {
    const rand = r.art === 'schnitt' ? Math.SQRT2 * 0.2 + 0.01 : 0.02;          // Schnitt-Raum: Wände (0,2 m) liegen außen um den Umriss, Ecke √2 · 0,2 m
    // Lauf 4 (N6a): Körper „aussen“ (Geländer der Außentreppe) müssen auf einem Boden „aussen“ stehen statt im Umriss – gleiche Toleranz
    for (const k of r.koerper) for (const p of k.p) if (k.aussen ? !r.boeden.some(b => b.aussen && polyAbst(p[0], p[1], b.p) <= rand) : polyAbst(p[0], p[1], r.umriss) > rand) { f.push(r.id + ': Körper ' + k.art + ' ' + (k.name || '') + ' außerhalb des Umrisses'); break; }
    const moebel = r.koerper.filter(k => k.art === 'moebel');
    for (const s of r.stellflaechen) {
      const [cx, cz] = mitte(s.p);
      if (!imPoly(cx, cz, r.umriss)) f.push(r.id + ': Stellfläche ' + s.id + ' außerhalb');
      const boden = r.boeden.find(b => b.ebene === s.ebene && imPoly(cx, cz, b.p));
      if (!boden) { f.push(r.id + ': Stellfläche ' + s.id + ' ohne Boden ihrer Ebene'); continue; }
      const unter = moebel.filter(m => m.p.some(q => imPoly(q[0], q[1], s.p)) || imPoly(cx, cz, m.p));
      if (s.auf || s.unter || s.in) {
        const m = moebel.find(m => m.name === (s.auf || s.unter || s.in) && imPoly(cx, cz, m.p));
        if (!m) f.push(r.id + ': Stellfläche ' + s.id + ' nicht ' + (s.auf ? 'auf' : s.unter ? 'unter' : 'in') + ' ' + (s.auf || s.unter || s.in));
        else if (s.auf && Math.abs(s.y - m.y1) > 0.01) f.push(r.id + ': ' + s.id + ' liegt nicht oben auf ' + s.auf);
        else if ((s.unter || s.in) && !(s.y > m.y0 && s.y < m.y1)) f.push(r.id + ': ' + s.id + ' nicht in der Höhe von ' + (s.unter || s.in));
      } else {
        if (Math.abs(s.y - boden.y) > 0.01) f.push(r.id + ': ' + s.id + ' nicht auf dem Boden');
        for (const m of unter) if (m.name !== s.name) f.push(r.id + ': ' + s.id + ' liegt in ' + m.name);
      }
    }
    for (const t of r.tueren) {
      if (imPoly(t.aussen.x, t.aussen.z, r.umriss)) f.push(r.id + ': Platz vor der Tür liegt im Raum');
      if (!imPoly(t.innen.x, t.innen.z, r.umriss)) f.push(r.id + ': Platz hinter der Tür liegt nicht im Raum');
      const da = Math.hypot(t.aussen.x - t.x, t.aussen.z - t.z); if (Math.abs(da - SOLL.tuer_aussen_m) > 0.02) f.push(r.id + ': vor der Tür ' + da.toFixed(2) + ' m statt ' + SOLL.tuer_aussen_m);
    }
  }
  { const W = neu(); for (const o of DATEN.orte) { const r = R.find(q => imPoly(o.x, o.z, q.umriss)); if (!r) continue; const y = o.ebene_y !== undefined ? o.ebene_y : r.y0;
      if (W.blockiert(o.x, o.z, SOLL.r_figur, y)) f.push('Sprungpunkt ' + o.n + ' liegt in einem Körper'); if (W.boden(o.x, o.z, y) !== y) f.push('Sprungpunkt ' + o.n + ' ohne Boden auf ' + y); } }
  const tr = LA.stellflaechen.find(s => s.zweck === 'tresor'), hz = LA.zonen.find(z => z.id === 'hinterzimmer');
  if (!tr || !imPoly(...mitte(tr.p), hz.p)) f.push('Tresorplatz nicht im Hinterzimmer');
  const al = LA.stellflaechen.find(s => s.zweck === 'stiller_alarm'); if (!al || al.unter !== '[Tresen]') f.push('stiller Alarm nicht unter dem Tresen');
  for (const z of ['kasse', 'tresor', 'stiller_alarm', 'kunde', 'personal', 'auslage']) if (!LA.stellflaechen.some(s => s.zweck === z)) f.push('Laden ohne Stellfläche ' + z);
  for (const z of ['lager', 'bett']) if (!KH.stellflaechen.some(s => s.zweck === z)) f.push('Kesselhaus ohne Stellfläche ' + z);
  if (Math.abs(LA.hausmasse.breite - LA.masse.breite) > SOLL.haus_toleranz_m || Math.abs(LA.hausmasse.tiefe - LA.masse.tiefe) > SOLL.haus_toleranz_m) f.push('Vorlage ' + LA.masse.breite + ' × ' + LA.masse.tiefe + ' passt nicht zum Haus ' + LA.hausmasse.breite + ' × ' + LA.hausmasse.tiefe);
  { let ue = 0; for (let k = 0; k <= 40; k++) for (const [p0, p1] of LA.umriss.map((q, i) => [q, LA.umriss[(i + 1) % LA.umriss.length]])) { const x = p0[0] + (p1[0] - p0[0]) * k / 40, z = p0[1] + (p1[1] - p0[1]) * k / 40; if (!imPoly(x, z, LA.haus_p)) ue = Math.max(ue, polyAbst(x, z, LA.haus_p)); }
    if (ue > SOLL.haus_ueberstand_m) f.push('Laden-Raum ragt ' + ue.toFixed(2) + ' m über den Grundriss des Hauses'); var ueberstand = ue; }
  if (KH.ebenen.length !== 2 || Math.abs(KH.ebenen[1].y - KH.ebenen[0].y - 6.0) > 0.01) f.push('Empore nicht 6 m über der Halle');
  pruef(PRUEF[0], !f.length, f.length ? f : [R.length + ' Räume, ' + R.reduce((s, r) => s + r.stellflaechen.length, 0) + ' Stellflächen, ' + R.reduce((s, r) => s + r.koerper.length, 0) + ' Körper; Haus ' + LA.hausmasse.breite + ' × ' + LA.hausmasse.tiefe + ' m, Vorlage ' + LA.masse.breite + ' × ' + LA.masse.tiefe + ' m, ragt höchstens ' + ueberstand.toFixed(2) + ' m über den Grundriss']);
}

// ================= I2 Sturzkarte innen =================
{
  const W = neu(), f = []; let n = 0;
  for (const r of R) for (const b of r.boeden) {
    const xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]);
    for (let x = Math.min(...xs) + .01; x < Math.max(...xs); x += SOLL.raster_m) for (let z = Math.min(...zs) + .01; z < Math.max(...zs); z += SOLL.raster_m) {
      if (!imPoly(x, z, b.p) || polyAbst(x, z, b.p) < 0) continue;
      if (r.treppen.some(t => imPoly(x, z, t.p))) continue;
      for (const dy of [0, 0.2, -0.2]) { n++; const y = W.boden(x, z, b.y + dy); if (y === null || Math.abs(y - b.y) > 1e-6) { f.push(r.id + ' Ebene ' + b.ebene + ' (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ') bei ' + (b.y + dy).toFixed(2) + ': ' + y); break; } }
    }
    if (b.ebene === 1) for (let k = 0; k < 200; k++) { const p = b.p[k % b.p.length], q = b.p[(k + 1) % b.p.length], t = (k % 7 + .5) / 7, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t;
      const [mx, mz] = mitte(b.p), xx = x + (mx - x) * .02, zz = z + (mz - z) * .02; if (!imPoly(xx, zz, b.p)) continue; n++;
      // Lauf 4 (N6a): unter einem Boden „aussen“ außerhalb des Umrisses liefert der Kern nichts (dort gilt der Boden der Welt)
      if (b.aussen && !imPoly(xx, zz, r.umriss)) { const g = W.boden(xx, zz, r.ebenen[0].y); if (g !== null) f.push(r.id + ': unter dem Podest (' + xx.toFixed(2) + ' | ' + zz.toFixed(2) + ') liefert ' + g + ' statt nichts'); continue; }
      const unten = W.boden(xx, zz, r.ebenen[0].y); if (Math.abs(unten - r.ebenen[0].y) > 1e-6) f.push(r.id + ': unter der Empore (' + xx.toFixed(2) + ' | ' + zz.toFixed(2) + ') liefert ' + unten + ' statt unten'); }
  }
  // Treppe auf 1 mm: Fuß und Richtung stehen in den Daten auf 3 Nachkommastellen (der Kern projiziert auf die gerundete Richtung)
  for (const r of R) for (const t of r.treppen) for (let s = 0.02; s <= t.l - 0.02; s += 0.25) { const x = t.a[0] + t.d[0] * s, z = t.a[1] + t.d[1] * s, soll = t.y0 + (t.y1 - t.y0) * s / t.l; n++; const y = W.boden(x, z, soll); if (y === null || Math.abs(y - soll) > 1e-3) f.push(r.id + ' Treppe bei ' + s.toFixed(2) + ' m: ' + y + ' statt ' + soll.toFixed(3)); }
  { const [mx, mz] = mitte(KH.umriss); if (W.boden(mx, mz, undefined) !== KH.y0) f.push('Kesselhaus ohne Bezug (Autos, Sprungpunkte) liefert ' + W.boden(mx, mz, undefined) + ' statt den Boden unten'); }
  if (W.boden(LA.tueren[0].aussen.x, LA.tueren[0].aussen.z, LA.tueren[0].aussen.y) !== null) f.push('vor dem Laden liefert der Boden innen etwas (Raum schwebt über der Straße)');
  { const [mx, mz] = mitte(LA.umriss); if (W.boden(mx, mz, undefined) !== null || W.boden(mx, mz, LA.tueren[0].aussen.y) !== null) f.push('unter dem Schnitt-Raum (Straßenhöhe, auch ohne Bezug) liefert der Boden den Raum'); }
  pruef(PRUEF[1], !f.length && n > 1000, f.length ? f : [n + ' Punkte auf allen Böden und Treppen tragen (Raster ' + SOLL.raster_m + ' m, ±0,2 m), unter der Empore unten']);
}

// ================= I3 Wände =================
{
  const W = neu(), f = []; let n = 0, tuerDurch = 0;
  for (const r of R) {
    const ebenen = r.ebenen.map(e => e.y);
    for (const k of r.koerper.filter(k => k.art === 'wand')) {
      const [a, b, c] = k.p, ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), nx = c[0] - b[0], nz = c[1] - b[1], dk = Math.hypot(nx, nz);
      for (const y of ebenen) { if (k.y1 < y + .35 || k.y0 > y + 2) continue;
        for (let t = .25; t < L - .1; t += .5) { const px = a[0] + ux / L * t + nx / 2, pz = a[1] + uz / L * t + nz / 2; n++;
          for (const sg of [1, -1]) { const sx = px + nx / dk * sg * 1.2, sz = pz + nz / dk * sg * 1.2, zx = px - nx / dk * sg * 1.2, zz = pz - nz / dk * sg * 1.2;
            if (W.blockiert(sx, sz, SOLL.r_figur, y)) continue;
            let x = sx, z = sz, ok = true; for (let s = 0; s < 48; s++) { const qx = x + (zx - sx) / 48, qz = z + (zz - sz) / 48; if (W.blockiert(qx, qz, SOLL.r_figur, y)) { ok = false; break; } x = qx; z = qz; }
            if (ok) f.push(r.id + ': durch die Wand bei (' + px.toFixed(2) + ' | ' + pz.toFixed(2) + ') auf ' + y.toFixed(2)); } } }
    }
    for (const o of r.oeffnungen.filter(o => o.art === 'tuer' || o.art === 'tuer_innen')) {
      const mx = (o.a[0] + o.b[0]) / 2, mz = (o.a[1] + o.b[1]) / 2, y = r.ebenen[0].y; let x = mx + o.n[0] * 1.2, z = mz + o.n[1] * 1.2, ok = true;
      for (let s = 0; s < 48; s++) { x -= o.n[0] * 2.4 / 48; z -= o.n[1] * 2.4 / 48; if (W.blockiert(x, z, SOLL.r_figur, y)) { ok = false; break; } }
      if (ok) tuerDurch++; else f.push(r.id + ': ' + o.name + ' nicht begehbar');
    }
    for (const o of r.oeffnungen.filter(o => o.art === 'fenster')) for (const y of ebenen) { const mx = (o.a[0] + o.b[0]) / 2, mz = (o.a[1] + o.b[1]) / 2; if (!W.blockiert(mx - o.n[0] * .1, mz - o.n[1] * .1, SOLL.r_figur, y)) f.push(r.id + ': durch ' + o.name + ' auf ' + y.toFixed(2)); }
  }
  let koerperGesperrt = 0;
  for (const r of R) for (const k of r.koerper.filter(k => k.art === 'moebel' || k.art === 'saeule' || k.art === 'treppe')) {
    const y = r.ebenen.map(e => e.y).filter(e => e <= k.y0 + .01).pop(); if (y === undefined || k.y1 < y + .35 || k.y0 > y + 2) continue;
    const [cx, cz] = mitte(k.p), gross = Math.max(...k.p.map(q => Math.hypot(q[0] - cx, q[1] - cz)));
    for (let a = 0; a < 4; a++) { const dx = Math.cos(a * Math.PI / 2 + .3), dz = Math.sin(a * Math.PI / 2 + .3); let x = cx + dx * (gross + 1.2), z = cz + dz * (gross + 1.2);
      if (W.blockiert(x, z, SOLL.r_figur, y)) continue; let ok = true;
      for (let st = 0; st < 60; st++) { const nx = x - dx * (gross + 1.2) / 60, nz = z - dz * (gross + 1.2) / 60; if (W.blockiert(nx, nz, SOLL.r_figur, y)) { ok = false; break; } x = nx; z = nz; }
      if (ok) f.push(r.id + ': durch ' + (k.name || k.art) + ' hindurch'); else koerperGesperrt++; } }
  // Abstand: an Wand, Treppenwange und hohen Körpern (ab 1,6 m) bleibt die Figur abstand_hart vom Körper (W7; eigene Regel der Prüfung) – 0,45 m vor jeder Seite muss gesperrt sein
  let naeh = 0;
  for (const r of R) for (const k of r.koerper.filter(k => k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6))) {
    const y = r.ebenen.map(e => e.y).filter(e => e <= k.y0 + .01).pop(); if (y === undefined || k.y1 < y + .35 || k.y0 > y + 2) continue;
    for (let a = 0; a < k.p.length; a++) { const p0 = k.p[a], p1 = k.p[(a + 1) % k.p.length], ex = (p0[0] + p1[0]) / 2, ez = (p0[1] + p1[1]) / 2, el = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (el < .05) continue;
      let dx = -(p1[1] - p0[1]) / el, dz = (p1[0] - p0[0]) / el; if (imPoly(ex + dx * .01, ez + dz * .01, k.p)) { dx = -dx; dz = -dz; }
      const d = SOLL.abstand_hart - .13, x = ex + dx * d, z = ez + dz * d; if (polyAbst(x, z, k.p) < d - .01) continue; naeh++;
      if (!W.blockiert(x, z, SOLL.r_figur, y)) { f.push(r.id + ': ' + d.toFixed(2) + ' m vor ' + (k.name || k.art) + ' nicht gesperrt'); break; } } }
  if (naeh < 100) f.push('zu wenig Annäherungen an harte Körper (' + naeh + ')');
  pruef(PRUEF[2], !f.length && n > 200 && tuerDurch >= 3 && koerperGesperrt > 50, f.length ? f : [n + ' Stellen an allen Wänden je beide Richtungen gesperrt, ' + tuerDurch + ' Türen begehbar, Fenster gesperrt; Möbel, Säulen, Wangen: ' + koerperGesperrt + ' Wege hinein gesperrt']);
}

// ================= I4 Empore nur über die Treppe =================
{
  const f = [], W = neu(), y0 = KH.ebenen[0].y, y1 = KH.ebenen[1].y, t = KH.treppen[0];
  // hinauf: vor dem Fuß der Treppe starten, die Treppe hinauf, oben auf die Empore
  const g = gaenger(W, t.a[0] - t.d[0] * .8, t.a[1] - t.d[1] * .8, y0, AUSSEN_Y(KH));
  g.richtung(t.a[0] + t.d[0] * (t.l + 1.2), t.a[1] + t.d[1] * (t.l + 1.2), 12);
  const oben = Math.abs(g.y - y1) < 1e-6; if (!oben) f.push('über die Treppe nicht auf die Empore (Höhe ' + g.y.toFixed(2) + ')');
  W.schritt(SOLL.dt, { x: g.x, z: g.z, y: g.y, blick: 0, auto: false }); if (W.zustand().ebene !== 1) f.push('oben nicht Ebene 1, sondern ' + W.zustand().ebene);
  // wieder hinunter
  g.richtung(t.a[0] - t.d[0] * .8, t.a[1] - t.d[1] * .8, 12); if (Math.abs(g.y - y0) > 1e-6) f.push('über die Treppe nicht wieder hinunter (Höhe ' + g.y.toFixed(2) + ')');
  W.schritt(SOLL.dt, { x: g.x, z: g.z, y: g.y, blick: 0, auto: false }); if (W.zustand().ebene !== 0) f.push('unten nicht Ebene 0');
  // ohne Treppe: Zufallswege unten und oben (fester Zufall), jeder Wechsel der Ebene muss auf der Treppe geschehen
  let s = 12345; const zuf = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
  const aufTreppe = (x, z) => KH.treppen.some(q => imPoly(x, z, q.p));
  const starts = [];
  for (const b of KH.boeden) { const [mx, mz] = mitte(b.p); starts.push([mx, mz, b.y]); }
  for (const q of KH.treppen) { starts.push([q.a[0] - q.d[0] * .6, q.a[1] - q.d[1] * .6, KH.ebenen[0].y, Math.atan2(q.d[0], -q.d[1])]); starts.push([q.a[0] + q.d[0] * (q.l + .6), q.a[1] + q.d[1] * (q.l + .6), KH.ebenen[1].y, Math.atan2(-q.d[0], q.d[1])]); }
  let wechsel = 0, schritte = 0;
  for (let w = 0; w < 60; w++) {
    const st = starts[w % starts.length]; const h = gaenger(W, st[0], st[1], st[2], AUSSEN_Y(KH)); if (W.blockiert(h.x, h.z, SOLL.r_figur, h.y)) continue;
    let ri = st.length > 3 ? st[3] : zuf() * 6.283;
    for (let k = 0; k < 1500; k++) { if (zuf() < (st.length > 3 && k < 60 ? 0 : .05)) ri = zuf() * 6.283; const yv = h.y; const ok = h.geh(h.x + Math.sin(ri) * .3, h.z - Math.cos(ri) * .3); schritte++;
      if (!ok) { ri = zuf() * 6.283; continue; }
      if (Math.abs(h.y - yv) > SOLL.stufe_hoch + 1e-9) f.push('Sprung der Höhe ' + yv.toFixed(2) + ' → ' + h.y.toFixed(2));
      const ebAlt = yv > y0 + 3 ? 1 : 0, ebNeu = h.y > y0 + 3 ? 1 : 0;
      if (ebAlt !== ebNeu) { wechsel++; if (!aufTreppe(h.x, h.z)) f.push('Ebene gewechselt ohne Treppe bei (' + h.x.toFixed(2) + ' | ' + h.z.toFixed(2) + ')'); } } }
  // Springen an der Kante der Empore (1 m hoch): der Boden bleibt unten
  for (const b of KH.boeden.filter(b => b.ebene === 1)) for (let i = 0; i < b.p.length; i++) { const p = b.p[i], q = b.p[(i + 1) % b.p.length], [mx, mz] = mitte(b.p), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, dx = x - mx, dz = z - mz, l = Math.hypot(dx, dz) || 1;
    const ax = x + dx / l * .5, az = z + dz / l * .5; if (imPoly(ax, az, KH.umriss) && !KH.boeden.some(o => o.ebene === 1 && imPoly(ax, az, o.p))) { const y = W.boden(x - dx / l * .1, z - dz / l * .1, y0 + 1.0); if (Math.abs(y - y0) > 1e-6) f.push('Sprung von unten an die Kante landet auf ' + y); } }
  pruef(PRUEF[3], !f.length && oben && wechsel > 0, f.length ? f : ['Treppe hinauf und hinunter; ' + schritte + ' Zufallsschritte, ' + wechsel + ' Ebenenwechsel – alle auf der Treppe; Sprung an der Kante bleibt unten']);
}

// ================= I5 Hin und zurück =================
function laufHin(W, r, mit) {      // läuft von 3 m vor der Tür hinein und wieder hinaus; gibt Zustände und gesetzte Plätze zurück
  const t = r.tueren[0], out = { log: [], setze: [] }; const dt = mit && mit.dt || SOLL.dt;
  const s = { x: t.x + t.n[0] * 3, z: t.z + t.n[1] * 3, y: t.aussen.y, blick: 0, auto: false };
  const g = gaenger(W, s.x, s.z, s.y, t.aussen.y);
  const zug = (tx, tz, sek) => { for (let i = 0; i < sek / dt; i++) { const a = W.schritt(dt, { x: g.x, z: g.z, y: g.y, blick: 0, auto: false });
    if (a && a.setze) { g.x = a.setze.x; g.z = a.setze.z; g.y = a.setze.y; out.setze.push(Object.assign({}, a.setze)); }
    const zs = W.zustand(); if (zs.halte) { g.x = zs.halte.x; g.z = zs.halte.z; } else { const dx = tx() - g.x, dz = tz() - g.z, l = Math.hypot(dx, dz); if (l > .05) g.geh(g.x + dx / l * 2.3 * dt, g.z + dz / l * 2.3 * dt); }
    out.log.push(zs.raum); } };
  if (r.art === 'nahtlos') { zug(() => t.innen.x - t.n[0] * 2, () => t.innen.z - t.n[1] * 2, 6); out.drin = W.zustand(); zug(() => t.aussen.x + t.n[0] * 2, () => t.aussen.z + t.n[1] * 2, 6); out.draussen = W.zustand(); }
  else { zug(() => t.x - t.n[0], () => t.z - t.n[1], 3); out.drin = W.zustand(); out.drinPos = { x: g.x, z: g.z, y: g.y }; const it = t.innen_tuer;
    zug(() => it.x + t.n[0], () => it.z + t.n[1], 3.5); out.draussen = W.zustand(); out.endPos = { x: g.x, z: g.z, y: g.y }; }
  return out;
}
{
  const f = [];
  for (const r of R) {
    const W = neu(); const ev = []; W.abonniere(e => ev.push(e.art + ':' + e.raum));
    const o = laufHin(W, r); const t = r.tueren[0];
    if (!o.drin.drinnen || o.drin.raum !== r.id) f.push(r.id + ': nach dem Hineingehen nicht drinnen (' + JSON.stringify(o.drin) + ')');
    if (o.draussen.drinnen) f.push(r.id + ': nach dem Hinausgehen noch drinnen');
    if (r.art === 'schnitt') {
      if (o.setze.length !== 2) f.push(r.id + ': ' + o.setze.length + ' Mal gesetzt statt 2');
      else { const [a, b] = o.setze;
        if (Math.hypot(a.x - t.innen.x, a.z - t.innen.z) > .01 || Math.abs(a.y - t.innen.y) > .01) f.push(r.id + ': drinnen nicht hinter der Tür');
        if (Math.abs(Math.atan2(Math.sin(a.blick - t.innen.blick), Math.cos(a.blick - t.innen.blick))) > .01) f.push(r.id + ': drinnen Blick nicht in den Raum');
        const fx = Math.sin(a.blick), fz = -Math.cos(a.blick); if (fx * -t.n[0] + fz * -t.n[1] < .99) f.push(r.id + ': Blick drinnen zeigt nicht von der Tür weg');
        if (Math.hypot(b.x - t.aussen.x, b.z - t.aussen.z) > .01) f.push(r.id + ': draußen nicht vor der richtigen Tür');
        const d = Math.hypot(b.x - t.x, b.z - t.z); if (Math.abs(d - SOLL.tuer_aussen_m) > .02) f.push(r.id + ': draußen ' + d.toFixed(2) + ' m vor der Tür');
        const bx = Math.sin(b.blick), bz = -Math.cos(b.blick); if (bx * t.n[0] + bz * t.n[1] < .99) f.push(r.id + ': Blick draußen nicht nach draußen');
        if (W.blockiert(b.x, b.z, SOLL.r_figur, b.y)) f.push(r.id + ': Platz vor der Tür gesperrt'); }
      const bl = o.log.length; // Blende: wie lange halten?
    }
    const ein = ev.filter(e => e.startsWith('betreten')).length, aus = ev.filter(e => e.startsWith('verlassen')).length;
    if (ein !== 1 || aus !== 1) f.push(r.id + ': Ereignisse ' + ev.join(', '));
    // zehnmal hintereinander gleich
    const W2 = neu(); let erst = null;
    for (let i = 0; i < SOLL.wiederholungen; i++) { const q = laufHin(W2, r); const sig = JSON.stringify([q.drin.raum, q.draussen.raum, q.setze.map(p => [p.x, p.z, p.y, p.blick])]); if (erst === null) erst = sig; else if (sig !== erst) { f.push(r.id + ': Durchgang ' + (i + 1) + ' anders'); break; } }
  }
  // Blende: hält höchstens blende_max_s, setzt nach blende_ab_s
  { const W = neu(), t = LA.tueren[0]; let k = 0, gesetzt = -1, frei = -1; W.schritt(SOLL.dt, { x: t.x + t.n[0] * .6, z: t.z + t.n[1] * .6, y: t.aussen.y, blick: 0, auto: false });
    for (let i = 0; i < 90; i++) { const a = W.schritt(SOLL.dt, { x: t.x + t.n[0] * .6, z: t.z + t.n[1] * .6, y: t.aussen.y, blick: 0, auto: false }); if (a && a.setze && gesetzt < 0) gesetzt = (i + 1) * SOLL.dt; if (gesetzt >= 0 && frei < 0 && W.zustand().blende === 0) frei = (i + 1) * SOLL.dt; }
    { const W4 = neu(), st = { x: t.x + t.n[0] * .6, z: t.z + t.n[1] * .6, y: t.aussen.y, blick: 0, auto: false }; let max = 0, nachher = 0, gs = false, halteFalsch = 0;
      for (let i = 0; i < 40; i++) { const a = W4.schritt(SOLL.dt, st); if (a && a.setze) { gs = true; Object.assign(st, a.setze); }   // wie der Motor: die Figur steht danach am gesetzten Platz
        const z = W4.zustand(); max = Math.max(max, z.blende); if (gs && z.blende > 0) nachher++;
        if (z.blende > 0 && (!z.halte || Math.hypot(z.halte.x - (gs ? t.innen.x : t.x + t.n[0] * .6), z.halte.z - (gs ? t.innen.z : t.z + t.n[1] * .6)) > .01)) halteFalsch++; }
      if (max < .95) f.push('Blende wird nicht dunkel (höchstens ' + max.toFixed(2) + ')'); if (nachher < 5) f.push('kein Aufblenden nach dem Setzen (' + nachher + ' Schritte)'); if (halteFalsch) f.push(halteFalsch + ' Schritte der Blende ohne richtigen Halteplatz'); }
    { const W5 = neu(); let a2 = null; for (let i = 0; i < 40; i++) { const a = W5.schritt(SOLL.dt, { x: t.x + t.n[0] * .6, z: t.z + t.n[1] * .6, y: t.aussen.y + 10, blick: 0, auto: false }); if (a || W5.zustand().blende > 0) { a2 = 1; break; } } if (a2) f.push('Tür löst 10 m über dem Boden aus'); }
    { const W6 = neu(), st = { x: t.x + t.n[0] * .6, z: t.z + t.n[1] * .6, y: t.aussen.y, blick: 0, auto: false }; W6.schritt(SOLL.dt, st); W6.schritt(SOLL.dt, st); let setz = 0;
      for (let i = 0; i < 30; i++) { const a = W6.schritt(SOLL.dt, Object.assign({}, st, { auto: true })); if (a && a.setze) setz++; } if (setz || W6.zustand().blende > 0) f.push('Einsteigen während der Blende bricht sie nicht ab');
      const W7 = neu(); W7.schritt(SOLL.dt, st); W7.abbrechen(); for (let i = 0; i < 30; i++) { const a = W7.schritt(SOLL.dt, Object.assign({}, st, { x: st.x + t.n[0] * 3, z: st.z + t.n[1] * 3 })); if (a && a.setze) setz++; } if (setz) f.push('abbrechen() setzt trotzdem'); }
    if (gesetzt < 0 || Math.abs(gesetzt - SOLL.blende_ab_s) > 2 * SOLL.dt) f.push('Blende setzt nach ' + gesetzt.toFixed(3) + ' s statt ' + SOLL.blende_ab_s);
    if (frei < 0 || frei > SOLL.blende_max_s) f.push('Blende frei nach ' + frei.toFixed(3) + ' s');
    const W3 = neu(); for (let i = 0; i < 60; i++) { const a = W3.schritt(SOLL.dt, { x: t.x + t.n[0] * .6, z: t.z + t.n[1] * .6, y: t.aussen.y, blick: 0, auto: true }); if ((a && a.setze) || W3.zustand().blende > 0) { f.push('im Auto durch die Ladentür (oder Blende)'); break; } } }
  pruef(PRUEF[4], !f.length, f.length ? f : ['Kesselhaus nahtlos hinein und hinaus, Laden mit Blende (setzt nach ' + SOLL.blende_ab_s + ' s), drinnen hinter der Tür mit Blick in den Raum, draußen ' + SOLL.tuer_aussen_m + ' m vor der richtigen Tür mit Blick nach draußen; je ' + SOLL.wiederholungen + '× gleich; Ereignisse je einmal; im Auto kein Schnitt']);
}

// ================= I6 Kamera =================
function kameraSchulter(W, x, z, y, gier, neig) {     // wie zeichne() im Motor (Schulter, zu Fuß) mit den Haken der Probe (__innenKamK, __innenKamY)
  const rechts = [Math.cos(gier), 0, Math.sin(gier)], cs = Math.cos(neig), r = [Math.sin(gier) * cs, Math.sin(neig), -Math.cos(gier) * cs];
  let sv = SOLL.kamera_seite; for (; Math.abs(sv) > .05 && W.blockiert(x + rechts[0] * sv, z + rechts[2] * sv, .2); sv *= .6);
  const A = SOLL.kamera_abst, tp = [x + rechts[0] * sv, y + SOLL.kamera_hoch, z + rechts[2] * sv];
  let k = 1; for (; k > .12; k -= .06) if (!W.blockiert(tp[0] - r[0] * A * k, tp[2] - r[2] * A * k, SOLL.kamera_r)) break;
  k = W.kameraK(tp, r, A, k);
  const ex = tp[0] - r[0] * A * k, ez = tp[2] - r[2] * A * k, bo = W.boden(ex, ez, y); const eye = [ex, Math.max((bo === null ? y : bo) + .35, tp[1] - r[1] * A * k), ez];
  eye[1] = W.kameraY(eye, y);
  // Motor: Höhe mindestens bodenY(ex, ez, steht) + 0,35; danach der Haken der Probe (__innenKamY)
  return { eye, f: r, rechts };
}
function decke(r, x, z, y) {     // eigene Rechnung aus den Daten (F66): Unterseite der Empore, Traufe der Hülle, Decke des Schnitt-Raums – die niedrigste über y
  let d = null; const nimm = v => { if (v > y && (d === null || v < d)) d = v; };
  for (const b of r.boeden) if (b.ebene > 0 && imPoly(x, z, b.p)) nimm(b.y - r.empore_dicke);
  if (r.decke) nimm(r.decke.y0); if (r.huelle) for (const h of r.huelle) if (imPoly(x, z, h.p)) nimm(h.oben);
  return d;
}
function durchWand(W, r, eye, f, rechts, fov) {      // Ecken der Nahebene und Strahlen dorthin: liegt ein Punkt in einer Wand, hinter einer Decke oder außerhalb?
  const hh = SOLL.near * Math.tan(fov / 2), hw = hh * SOLL.seiten, oben = [rechts[1] * f[2] - rechts[2] * f[1], rechts[2] * f[0] - rechts[0] * f[2], rechts[0] * f[1] - rechts[1] * f[0]];
  const up = oben[1] < 0 ? oben.map(v => -v) : oben;
  for (const sx of [-1, 0, 1]) for (const sy of [-1, 0, 1]) for (const t of [.25, .5, .75, 1]) {
    const p = [0, 1, 2].map(i => eye[i] + (f[i] * SOLL.near + rechts[i] * sx * hw + up[i] * sy * hh) * t);
    if (t === .25 && sx === 0 && sy === 0 && !imPoly(eye[0], eye[2], r.umriss)) return 'Kamera außerhalb des Raums';   // draußen hinter der Tür sehen ist erlaubt (offene Tür); Wände fangen die Proben darunter
    for (const k of r.koerper) if ((k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6)) && p[1] >= k.y0 && p[1] <= k.y1 && imPoly(p[0], p[2], k.p)) return 'in ' + (k.name || k.art);   // Wände, Wangen, hohe Körper (eigene Regel: ab 1,6 m sieht man nicht darüber)
    for (const b of r.boeden) if (b.ebene > 0 && p[1] > b.y - r.empore_dicke - .01 && p[1] < b.y + .01 && imPoly(p[0], p[2], b.p)) return 'in der Empore';
    const dach = r.decke ? r.decke.y0 : r.huelle.filter(h => imPoly(p[0], p[2], h.p)).reduce((m, h) => Math.min(m, h.oben), 1e9); if (p[1] > dach) return 'über der Decke (' + dach.toFixed(2) + ')';
    const d = decke(r, p[0], p[2], eye[1]); if (d !== null && p[1] > d) return 'über der Decke (' + d.toFixed(2) + ')';   // Decke = nächste Fläche über dem Auge
    const b = W.boden(p[0], p[2], eye[1] - 1.5); if (b !== null && p[1] < b - .01) return 'unter dem Boden';
  }
  return null;
}
{
  const f = []; let n = 0;
  for (const r of R) {
    const W = neu();
    for (const b of r.boeden) { const xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]);
      for (let x = Math.min(...xs) + .3; x < Math.max(...xs); x += 0.9) for (let z = Math.min(...zs) + .3; z < Math.max(...zs); z += 0.9) {
        if (!imPoly(x, z, b.p) || W.blockiert(x, z, SOLL.r_figur, b.y)) continue;
        if (b.aussen && !imPoly(x, z, r.umriss)) continue;
        if (r.treppen.some(t => imPoly(x, z, t.p))) continue;
        if (r.tueren.some(t => t.innen_tuer && Math.hypot(x - t.innen_tuer.x, z - t.innen_tuer.z) < 1.0)) continue;   // dort beginnt der Schnitt hinaus (I5)                     // unter der Treppe kommt keiner hin (Wangen geschlossen); auf der Treppe: eigene Stellen unten
        W.schritt(SOLL.dt, { x, z, y: b.y, blick: 0, auto: false }); if (!W.zustand().drinnen) { f.push(r.id + ': (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') nicht drinnen'); continue; }
        for (let gi = 0; gi < 8; gi++) for (const neig of [-1.1, -.08, .6]) { const gier = gi * Math.PI / 4 + .1; n++;
          const c = kameraSchulter(W, x, z, b.y, gier, neig), e1 = durchWand(W, r, c.eye, c.f, c.rechts, SOLL.fov_schulter);
          if (e1) { f.push(r.id + ' Schulter (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ' | ' + b.y.toFixed(1) + ') Gier ' + gier.toFixed(2) + ' Neig ' + neig + ': ' + e1); if (f.length > 30) break; }
          const ego = [x, b.y + SOLL.ego_hoehe, z], e2 = durchWand(W, r, ego, c.f, c.rechts, SOLL.fov_ego);
          if (e2) { f.push(r.id + ' Brust (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ' | ' + b.y.toFixed(1) + ') Gier ' + gier.toFixed(2) + ': ' + e2); }
        }
        // von oben und isometrisch: Schnitt genau Spielerhöhe + schnitt_ueber, drinnen; Schulter und Brust ohne Schnitt
        for (const m of [0, 4]) if (Math.abs(W.schnittHoehe(m, b.y) - (b.y + SOLL.schnitt_ueber)) > 1e-9) f.push(r.id + ': Schnitt in Sicht ' + m + ' = ' + W.schnittHoehe(m, b.y));
        for (const m of [1, 2]) if (W.schnittHoehe(m, b.y) !== Infinity) f.push(r.id + ': Sicht ' + m + ' schneidet');
        if (!W.dachAus(0) || !W.dachAus(4) || W.dachAus(1) || W.dachAus(2)) f.push(r.id + ': Dach in der falschen Sicht ausgeblendet');
      } }
    // besondere Stellen: hinter der Tür mit dem Rücken zur Tür (die Kamera darf nicht hinaus)
    for (const t of r.tueren) for (const ab of [.7, 1.0, 1.5]) for (const vers of [0, -SOLL.kamera_seite]) { const tp_ = r.art === 'schnitt' ? t.innen_tuer : t, g_ = Math.atan2(-t.n[0], t.n[1]), x = tp_.x - t.n[0] * ab + Math.cos(g_) * vers, z = tp_.z - t.n[1] * ab + Math.sin(g_) * vers, y = r.y0;   // vers: so, dass der Kopfpunkt der Kamera genau in der Türachse liegt
      if (W.blockiert(x, z, SOLL.r_figur, y)) continue; const W2 = neu(); W2.schritt(SOLL.dt, { x, z, y, blick: 0, auto: false }); if (W2.zustand().halte) continue;
      for (const neig of [-.5, -.08]) { n++; const c = kameraSchulter(W2, x, z, y, Math.atan2(-t.n[0], t.n[1]), neig), e = durchWand(W2, r, c.eye, c.f, c.rechts, SOLL.fov_schulter); if (e) f.push(r.id + ' Schulter ' + ab + ' m hinter der Tür: ' + e); } }
    // freier Raum: wo die Strecke Kopf–Kamera nach eigener Rechnung frei ist, bleibt die Kamera mindestens kamera_frei_k × Abstand hinter dem Kopf
    { let frei = 0; for (const b of r.boeden) { const xs = b.p.map(p => p[0]), zs = b.p.map(p => p[1]);
      for (let x = Math.min(...xs) + .45; x < Math.max(...xs); x += 1.3) for (let z = Math.min(...zs) + .45; z < Math.max(...zs); z += 1.3) {
        if (!imPoly(x, z, b.p) || W.blockiert(x, z, SOLL.r_figur, b.y) || r.treppen.some(t => imPoly(x, z, t.p))) continue; W.schritt(SOLL.dt, { x, z, y: b.y, blick: 0, auto: false }); if (!W.zustand().drinnen || W.zustand().halte) continue;
        for (let gi = 0; gi < 8; gi++) { const gier = gi * Math.PI / 4 + .1, c = kameraSchulter(W, x, z, b.y, gier, -.08), tp = [x + c.rechts[0] * SOLL.kamera_seite, b.y + SOLL.kamera_hoch, z + c.rechts[2] * SOLL.kamera_seite];
          let ok = imPoly(tp[0], tp[2], r.umriss);
          for (let i = 0; ok && i <= 40; i++) { const tt = SOLL.kamera_abst * i / 40, px = tp[0] - c.f[0] * tt, pz = tp[2] - c.f[2] * tt; if (!imPoly(px, pz, r.umriss)) ok = false;
            for (const k of r.koerper) if (ok && (k.art === 'wand' || k.art === 'treppe' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6)) && k.y0 < tp[1] + 1.5 && k.y1 > b.y - .1 && polyAbst(px, pz, k.p) < .75) ok = false; }
          if (!ok) continue; frei++; const ab = Math.hypot(c.eye[0] - tp[0], c.eye[2] - tp[2]);
          if (ab < SOLL.kamera_frei_k * SOLL.kamera_abst * Math.cos(.08) - .01) { f.push(r.id + ' Schulter (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ' | ' + b.y.toFixed(1) + ') Gier ' + gier.toFixed(2) + ': Kamera ohne Grund nah am Kopf (' + ab.toFixed(2) + ' m)'); if (f.length > 40) break; } } } }
      // Mindestzahl für den Beleg: 50 im Kesselhaus (Lauf 1); kleinere nahtlose Räume seit N2 (Kneipe 6 m breit) mindestens 10
      if (r.art === 'nahtlos' && frei < (r.id === 'kesselhaus' ? 50 : 10)) f.push(r.id + ': zu wenig freie Kamerastellungen (' + frei + ')'); }
    // Decke im Umkreis: Auge 0,1 m unter der Unterseite der Empore, 0,3 m neben ihrer Kante – die Kamera muss mindestens kamera_decke_min darunter
    if (r.art === 'nahtlos' && r.boeden.some(q => q.ebene === 1 && q.name)) { const b = r.boeden.find(q => q.ebene === 1 && q.name), [mx, mz] = mitte(b.p);   // nur Räume mit Empore (Nachtarbeit N2: Kneipe und Halle haben keine)
      for (let i = 0; i < b.p.length; i++) { const p0 = b.p[i], p1 = b.p[(i + 1) % b.p.length], ex = (p0[0] + p1[0]) / 2, ez = (p0[1] + p1[1]) / 2, dx = ex - mx, dz = ez - mz, l = Math.hypot(dx, dz), x = ex + dx / l * .3, z = ez + dz / l * .3;
        if (!imPoly(x, z, r.umriss) || r.boeden.some(q => q.ebene === 1 && imPoly(x, z, q.p))) continue; W.schritt(SOLL.dt, { x, z, y: r.y0, blick: 0, auto: false });
        const unter = b.y - r.empore_dicke, y = W.kameraY([x, unter - .1, z], r.y0); n++; if (y > unter - SOLL.kamera_decke_min + 1e-9) f.push(r.id + ': Kamera neben der Empore auf ' + y.toFixed(2) + ' (Unterseite ' + unter.toFixed(2) + ')'); } }
    for (const t of r.treppen) for (let sd = 0.4; sd < t.l; sd += 0.8) { const x = t.a[0] + t.d[0] * sd, z = t.a[1] + t.d[1] * sd, y = t.y0 + (t.y1 - t.y0) * sd / t.l;
      W.schritt(SOLL.dt, { x, z, y, blick: 0, auto: false });
      for (let gi = 0; gi < 8; gi++) for (const neig of [-1.1, -.08, .6]) { const gier = gi * Math.PI / 4 + .1; n++; const c = kameraSchulter(W, x, z, y, gier, neig), e1 = durchWand(W, r, c.eye, c.f, c.rechts, SOLL.fov_schulter);
        if (e1) f.push(r.id + ' Schulter auf der Treppe bei ' + sd.toFixed(1) + ' m, Gier ' + gier.toFixed(2) + ' Neig ' + neig + ': ' + e1);
        const e2 = durchWand(W, r, [x, y + SOLL.ego_hoehe, z], c.f, c.rechts, SOLL.fov_ego); if (e2) f.push(r.id + ' Brust auf der Treppe bei ' + sd.toFixed(1) + ' m: ' + e2); } }
    // draußen: nichts ausgeblendet
    { const Wd = neu(); Wd.schritt(SOLL.dt, { x: KH.tueren[0].aussen.x, z: KH.tueren[0].aussen.z, y: KH.tueren[0].aussen.y, blick: 0, auto: false }); const [mx, mz] = mitte(KH.umriss);
      if (!Wd.blockiert(mx, mz, SOLL.kamera_r)) f.push('draußen geht die Kamera ins Kesselhaus'); }
    { const Wk = neu(), xs = r.umriss.map(p => p[0]), zs = r.umriss.map(p => p[1]); let k = 0;
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += .7) for (let z = Math.min(...zs); z <= Math.max(...zs); z += .7) { if (imPoly(x, z, r.umriss) || polyAbst(x, z, r.umriss) < .05) continue; k++;
        Wk.schritt(SOLL.dt, { x, z, y: r.y0, blick: 0, auto: false }); if (Wk.zustand().drinnen || Wk.dachAus(0)) { f.push(r.id + ': außerhalb des Umrisses (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') gilt als drinnen'); break; } }
      if (r.art === 'nahtlos' && k < 10) f.push('zu wenig Punkte neben dem Umriss'); }
    if (r.art === 'schnitt') { const [mx, mz] = mitte(r.umriss); W.schritt(SOLL.dt, { x: mx, z: mz, y: r.tueren[0].aussen.y, blick: 0, auto: false }); if (W.zustand().drinnen) f.push(r.id + ': auf Straßenhöhe unter dem Raum gilt als drinnen'); }
    const t = r.tueren[0]; W.schritt(SOLL.dt, { x: t.aussen.x + t.n[0] * 3, z: t.aussen.z + t.n[1] * 3, y: t.aussen.y, blick: 0, auto: false });
    for (const m of [0, 1, 2, 4]) if (W.schnittHoehe(m, t.aussen.y) !== Infinity || W.dachAus(m)) f.push(r.id + ': draußen blendet Sicht ' + m + ' aus');
  }
  pruef(PRUEF[5], !f.length && n > 500, f.length ? f : [n + ' Kamerastellungen (Schulter und Brust, 8 Richtungen × 3 Neigungen auf allen Böden) ohne Blick durch Wand, Decke oder Boden; von oben und isometrisch Schnitt bei Spielerhöhe + ' + SOLL.schnitt_ueber + ' m nur drinnen']);
}

// ================= I7 Schnittstelle =================
{
  const f = [];
  // Speichern und Laden
  { const W = neu(), t = LA.tueren[0]; W.schritt(SOLL.dt, { x: t.innen.x, z: t.innen.z, y: t.innen.y, blick: 1, auto: false });
    const st = W.speichern(); const W2 = neu(); const a = W2.laden(JSON.parse(JSON.stringify(st)));
    if (!st || st.raum !== LA.id) f.push('Speichern drinnen kennt den Raum nicht');
    if (!a || Math.hypot(a.x - t.innen.x, a.z - t.innen.z) > .01 || Math.abs(a.y - t.innen.y) > .01) f.push('Laden setzt nicht an denselben Platz');
    else { W2.schritt(SOLL.dt, { x: a.x, z: a.z, y: a.y, blick: a.blick, auto: false }); if (!W2.spielerDrinnen() || W2.raum() !== LA.id) f.push('nach dem Laden nicht drinnen'); }
    if (!st || !(Math.abs(st.blick - 1) < 1e-9)) f.push('Speichern ohne Blick');
    const tr = LA.koerper.find(k => k.name === '[Tresen]'), [tx_, tz_] = mitte(tr.p);
    for (const [nm, q] of [['im Tresen', { v: 1, raum: LA.id, x: tx_, z: tz_, y: LA.y0, blick: 0 }], ['in der Luft', { v: 1, raum: LA.id, x: t.innen.x, z: t.innen.z, y: LA.y0 + 5, blick: 0 }]]) { const a3 = W2.laden(q); if (!a3 || Math.hypot(a3.x - t.aussen.x, a3.z - t.aussen.z) > .01) f.push('Stand ' + nm + ' wird angenommen'); }
    const kaputt = W2.laden({ v: 1, raum: LA.id, x: 0, z: 0, y: 0, blick: 0 }); if (!kaputt || Math.hypot(kaputt.x - t.aussen.x, kaputt.z - t.aussen.z) > .01) f.push('kaputter Stand landet nicht vor der Tür');
    if (W2.laden({ v: 1, raum: 'gibt-es-nicht', x: 0, z: 0, y: 0 }) !== null) f.push('unbekannter Raum wird geladen');
    const W3 = neu(); W3.schritt(SOLL.dt, { x: t.aussen.x, z: t.aussen.z, y: t.aussen.y, blick: 0, auto: false }); const s3 = W3.speichern(); if (s3.raum !== null) f.push('draußen speichert einen Raum'); }
  // Sichtlinie: durch die Wand nein, durch die offene Tür ja, in den Schnitt-Raum nie
  { const W = neu(), t = KH.tueren[0], y = KH.ebenen[0].y + 1.6;
    if (!W.sichtFrei(t.aussen.x + t.n[0] * 2, t.aussen.z + t.n[1] * 2, t.innen.x, t.innen.z, y)) f.push('Sicht durch die offene Tür gesperrt');
    const w = KH.koerper.find(k => k.art === 'wand' && k.y0 <= y && k.y1 >= y + 1), [mx, mz] = mitte(w.p), [cx, cz] = mitte(KH.umriss);
    const dx = mx - cx, dz = mz - cz, l = Math.hypot(dx, dz); if (W.sichtFrei(mx + dx / l * 3, mz + dz / l * 3, mx - dx / l * 3, mz - dz / l * 3, y)) f.push('Sicht durch die Wand frei');
    const tl = LA.tueren[0]; if (W.sichtFrei(tl.aussen.x, tl.aussen.z, tl.innen.x, tl.innen.z, tl.innen.y + 1.6)) f.push('Schnitt-Raum von draußen sichtbar'); }
  { const W = neu(), ev = []; const ab = W.abonniere(e => ev.push(e)); ab(); const t = LA.tueren[0]; for (let i = 0; i < 3; i++) W.schritt(SOLL.dt, { x: t.innen.x, z: t.innen.z, y: t.innen.y, blick: 0, auto: false }); if (ev.length) f.push('Abmelden wirkt nicht'); }
  { const W = neu(); const a = W.stellflaechen(LA.id, 'tresor'); a[0].p[0][0] += 100; a[0].zweck = 'x'; const b = W.stellflaechen(LA.id, 'tresor'); if (!b.length || Math.abs(b[0].p[0][0] - a[0].p[0][0] + 100) > 1e-9) f.push('Stellflächen geben Verweise auf die Kerndaten heraus'); }
  // Stellflächen über die Schnittstelle (Überfall, Spur A)
  { const W = neu(); for (const z of ['kasse', 'tresor', 'stiller_alarm', 'kunde']) if (!W.stellflaechen(LA.id, z).length) f.push('Stellfläche ' + z + ' fehlt über die Schnittstelle');
    if (W.stellflaechen(LA.id, 'tresor')[0].zone !== 'hinterzimmer') f.push('Tresor über die Schnittstelle nicht im Hinterzimmer');
    if (W.stellflaechen(KH.id, 'lager').length !== KH.stellflaechen.filter(s => s.zweck === 'lager').length) f.push('Lagerplätze Kesselhaus unvollständig'); }
  // Ereignisse wirken in der nächsten Runde (verbindungen.md)
  { const W = neu(), t = LA.tueren[0]; const ev = []; W.abonniere(e => ev.push(e)); W.schritt(SOLL.dt, { x: t.innen.x, z: t.innen.z, y: t.innen.y, blick: 0, auto: false });
    const sofort = ev.length; W.schritt(SOLL.dt, { x: t.innen.x, z: t.innen.z, y: t.innen.y, blick: 0, auto: false }); if (sofort !== 0 || ev.length !== 1 || ev[0].art !== 'betreten' || ev[0].raum !== LA.id) f.push('Ereignis nicht in der nächsten Runde (' + sofort + ', ' + JSON.stringify(ev) + ')'); }
  pruef(PRUEF[6], !f.length, f.length ? f : ['Speichern/Laden drinnen gleich, kaputter Stand vor der Tür, unbekannter Raum abgewiesen; Sicht durch Tür frei, durch Wand und in den Schnitt-Raum gesperrt; Stellflächen Kasse, Tresor, stiller Alarm, Kunde; Ereignis in der nächsten Runde']);
}

// ================= I8 Gleichlauf =================
{
  const f = [];
  for (const r of R) {
    const a = laufHin(neu(), r), b = laufHin(neu(), r), c = laufHin(neu(), r, { dt: 1 / 60 });
    const sig = q => JSON.stringify([q.drin.raum, q.draussen.raum, q.setze.map(p => [p.x, p.z, p.y, p.blick])]);
    if (sig(a) !== sig(b)) f.push(r.id + ': zweimal verschieden');
    if (sig(a) !== sig(c)) f.push(r.id + ': mit 1/60 s anders als mit 1/30 s');
  }
  const W1 = neu(), W2 = neu(); laufHin(W1, LA); laufHin(W2, LA); if (W1.pruefsumme() !== W2.pruefsumme()) f.push('Prüfsumme verschieden');
  { const W3 = neu(); if (W3.pruefsumme() === W1.pruefsumme()) f.push('Prüfsumme zeigt den Durchgang nicht'); }
  pruef(PRUEF[7], !f.length, f.length ? f : ['zweimal gleich, 1/30 s wie 1/60 s, Prüfsumme gleich']);
}
ende();
