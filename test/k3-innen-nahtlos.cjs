// THE BLOCK – Prüfung der nahtlosen Räume in gewöhnlichen Häusern (Spur E, Nachtarbeit N2; Auftrag 2026-11-30-0126-ausbau-e-nacht; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 10). AUSBAU-E.
// Auf denselben Daten wie die Probe (art/karte3/innen/innen-daten.json, F58); Haus, Höhen, Körper des Hauses selbst aus haeuser.json (F66). Vor dem Einbau in den Motor geschrieben.
// Aufruf: node test/k3-innen-nahtlos.cjs [--daten <pfad>] [--kern <pfad>] [--still]   (Gegenproben: test/k3-innen-nahtlos-mutationen.cjs)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = process.argv.slice(2), still = arg.includes('--still');
const opt = n => arg.includes(n) ? path.resolve(arg[arg.indexOf(n) + 1]) : null;
const KERN = opt('--kern') || path.join(ROOT, 'src/k3/innen.js'), DATEI = opt('--daten') || path.join(ROOT, 'art/karte3/innen/innen-daten.json');
const lies = p => JSON.parse(fs.readFileSync(p, 'utf8'));
// Sollwerte (eigene Tabelle, F66)
const SOLL = { r_figur: 0.38, stufe_hoch: 0.6, absturz: 1.5, schnitt_ueber: 2.6, raster_weg: 0.1, dt: 1 / 30, wiederholungen: 10, kamera_decke: 0.3, min_tuer: 1.3, min_tuerhoehe: 2.05 };
// Je Vorlage: Pflicht-Zwecke (q = aus der Quelle: architektur.md 5a „Halle: Lager“, erfahrungen.md 12 „Lagerhallen von innen: Wachen, Tresor knacken“; sonst eigene Wahl), Decke über dem Erdgeschoss ja/nein
const VORLAGEN = {
  kneipe: { datei: 'kneipe.json', zwecke: ['kasse', 'personal', 'gast', 'tisch', 'lager'], q: [], decke: true },
  lagerhalle: { datei: 'lagerhalle.json', zwecke: ['lager', 'wache', 'tresor', 'tisch'], q: ['lager', 'wache', 'tresor'], decke: false } };
const MINDEST = { lager: [0.4, 0.6], tresor: [0.5, 0.5], tisch: [0.5, 0.5], personal: [0.6, 1.0], gast: [0.5, 0.5], wache: [0.6, 0.6] };
const PRUEF = ['N1 Daten: Haus der Karte, Höhen, Decke, Stellflächen, Zonen, Außentüren, Nachbarteile', 'N2 Hülle: Wände bis zur Traufe, nur Türen und Fenster offen; gezeichnete Wände; Trennwände angeschlossen', 'N3 Draußen: Kamera und Leute sehen das Haus wie vorher',
  'N4 Hin und zurück nahtlos (je 10×)', 'N5 Kamera drinnen im Raum und unter der Decke', 'N6 Ausblenden nur drinnen über Fußhöhe + 2,6 m, Decke und obere Stockwerke darüber',
  'N7 Fenster: Blick hinaus frei, kein Durchgang', 'N8 Wege: alles erreichbar, Zonen nur durch Türen'];
const ERG = [];
function pruef(name, ok, info) { ERG.push({ name, ok }); if (!still) console.log((ok ? 'OK   ' : 'ROT  ') + name + (info && info.length ? '\n       ' + info.slice(0, 12).join('\n       ') : '')); if (!ok && still) console.log('ROT: ' + name); }
function ende() { const n = ERG.filter(e => e.ok).length; console.log('ERGEBNIS: ' + n + ' von ' + ERG.length + ' Prüfungen grün'); process.exit(n === ERG.length ? 0 : 1); }
process.on('uncaughtException', e => { console.log('ROT: Absturz der Prüfung (' + String(e && e.message).split('\n')[0] + ') ' + String(e && e.stack).split('\n').slice(1, 3).join(' ')); process.exit(1); });
function imPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segAbst(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }
function randAbst(x, z, P) { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, segAbst(x, z, P[i], P[(i + 1) % P.length])); return m; }
const polyAbst = (x, z, P) => imPoly(x, z, P) ? 0 : randAbst(x, z, P);
const mitte = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
let DATEN, IN;
try { DATEN = lies(DATEI); IN = require(KERN); } catch (e) { PRUEF.forEach(p => pruef(p, false, ['Daten oder Kern fehlen: ' + String(e.message).split('\n')[0]])); ende(); }
const HAEUSER = lies(path.join(ROOT, 'art/karte3/stadt-haeuser/haeuser.json')).koerper;
const NR = DATEN.raeume.filter(r => r.art === 'nahtlos' && VORLAGEN[r.vorlage_id]);
const welt = () => IN.erstelle(JSON.parse(JSON.stringify({ raeume: DATEN.raeume })));
const hausK = r => HAEUSER.find(k => k.haus === r.haus && k.tuer && randAbst(k.tuer[0], k.tuer[1], [[r.tueren[0].x - .01, r.tueren[0].z], [r.tueren[0].x + .01, r.tueren[0].z]]) < 1.0) || null;
const gh = k => (k.oben - k.unten) / Math.max(1, k.stock);

// ================= N1 Daten =================
{
  const f = [], info = [];
  for (const [id, S] of Object.entries(VORLAGEN)) { if (!NR.some(r => r.vorlage_id === id)) f.push('nahtloser Raum ' + id + ' fehlt'); }
  for (const r of NR) { const S = VORLAGEN[r.vorlage_id], V = lies(path.join(ROOT, 'daten/innen', S.datei)), k = hausK(r);
    if (!k) { f.push(r.id + ': Haus ' + r.haus + ' mit dieser Tür nicht in haeuser.json'); continue; }
    if (JSON.stringify(r.umriss) !== JSON.stringify(k.p.map(q => [Math.round(q[0] * 1000) / 1000, Math.round(q[1] * 1000) / 1000]))) f.push(r.id + ': Umriss ≠ Grundriss des Hauses');
    const h = r.huelle && r.huelle[0]; if (!h || h.unten !== k.unten || h.oben !== k.oben || r.dach !== k.oben || r.y_unten !== k.unten) f.push(r.id + ': Hülle/Höhen ≠ Haus (unten ' + k.unten + ', oben ' + k.oben + ')');
    if (r.laden !== (k.laden || null)) f.push(r.id + ': Laden ' + r.laden + ' statt ' + k.laden);
    const t = r.tueren[0]; if (r.y0 < k.unten - 1e-6 || r.y0 - t.aussen.y > SOLL.stufe_hoch || r.y0 - t.schwelle_y > SOLL.stufe_hoch) f.push(r.id + ': Boden ' + r.y0 + ' passt nicht zur Tür (draußen ' + t.aussen.y + ', Schwelle ' + t.schwelle_y + ')');
    if (t.breite < SOLL.min_tuer - 1e-6) f.push(r.id + ': Tür nur ' + t.breite + ' m breit');
    if (S.decke) { const soll = r.y0 + gh(k) - V.decke_dicke; if (!r.decke || Math.abs(r.decke.y0 - soll) > .02) f.push(r.id + ': Decke ' + (r.decke && r.decke.y0) + ' statt ' + soll.toFixed(2)); }
    else if (r.decke) f.push(r.id + ': Halle mit Zwischendecke');
    const zw = new Set(r.stellflaechen.map(s => s.zweck)); for (const z of S.zwecke) if (!zw.has(z)) f.push(r.id + ': Stellfläche ' + z + ' fehlt');
    const moebel = r.koerper.filter(q => q.art === 'moebel'), waende = r.koerper.filter(q => q.art === 'wand');
    for (const q of r.koerper) for (const p of q.p) if (polyAbst(p[0], p[1], r.umriss) > .02) { f.push(r.id + ': Körper ' + (q.name || q.art) + ' außerhalb'); break; }
    for (const s of r.stellflaechen) { const [cx, cz] = mitte(s.p); if (!imPoly(cx, cz, r.umriss)) f.push(r.id + ': ' + s.id + ' außerhalb');
      const tr = s.auf || s.in || s.unter; if (tr) { const m = moebel.find(m => m.name === tr && imPoly(cx, cz, m.p)); if (!m) f.push(r.id + ': ' + s.id + ' nicht an ' + tr); else if (!s.auf && !(s.y > m.y0 && s.y < m.y1)) f.push(r.id + ': ' + s.id + ' nicht in der Höhe von ' + tr); }
      else { if (Math.abs(s.y - r.y0) > .01) f.push(r.id + ': ' + s.id + ' nicht auf dem Boden'); for (const m of moebel.concat(waende)) if (m.name !== s.name && (imPoly(cx, cz, m.p) || s.p.some(q => imPoly(q[0], q[1], m.p) && randAbst(q[0], q[1], m.p) > 1e-3))) f.push(r.id + ': ' + s.id + ' liegt in ' + (m.name || m.art)); }
      const mi = MINDEST[s.zweck]; if (mi) { const a = Math.hypot(s.p[1][0] - s.p[0][0], s.p[1][1] - s.p[0][1]), c = Math.hypot(s.p[2][0] - s.p[1][0], s.p[2][1] - s.p[1][1]); if (Math.min(a, c) < mi[0] - 1e-6 || Math.max(a, c) < mi[1] - 1e-6) f.push(r.id + ': ' + s.id + ' zu klein'); } }
    // Nachbarteile: alle anderen Körper desselben Hauses, die den Grundriss berühren (Oberlichter, obere Teile), dazu das flache Dach vielseitiger Giebelhäuser
    const andere = HAEUSER.filter(b => b.haus === k.haus && b !== k && (b.p.some(q => imPoly(q[0], q[1], k.p)) || k.p.some(q => imPoly(q[0], q[1], b.p))));
    const nb = (r.nachbarn || []).map(n => JSON.stringify(n.p)); for (const b of andere) if (!nb.includes(JSON.stringify(b.p))) f.push(r.id + ': Nachbarteil ' + (b.teil || '') + ' fehlt');
    if (k.dachp && k.f && k.p.length !== 4 && !nb.includes(JSON.stringify(k.dachp))) f.push(r.id + ': flaches Dach fehlt bei den Nachbarteilen');
    // Zonen: jede Stellfläche in ihrer Zone; freier Boden (Raster 0,5 m, nicht in Körpern) zu mindestens 98 % in einer Zone (zweiter Prüfer N2, Befund 3)
    for (const s of r.stellflaechen) { const [cx, cz] = mitte(s.p); if (!(r.zonen || []).some(z => z.id === s.zone && imPoly(cx, cz, z.p))) f.push(r.id + ': ' + s.id + ' nicht in Zone ' + s.zone); }
    { let fr = 0, oz = 0; const xs = r.umriss.map(q => q[0]), zs = r.umriss.map(q => q[1]);
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += .5) for (let z = Math.min(...zs); z <= Math.max(...zs); z += .5) { if (!imPoly(x, z, r.umriss) || r.koerper.some(q => imPoly(x, z, q.p))) continue; fr++; if (!(r.zonen || []).some(zo => imPoly(x, z, zo.p))) oz++; }
      if (oz > fr * .02) f.push(r.id + ': ' + oz + ' von ' + fr + ' Bodenpunkten in keiner Zone'); }
    // Außentüren: auf der Hülle, davor 1,2 m frei von anderen Häusern (Hof oder Straße)
    for (const o of r.oeffnungen.filter(o => o.art === 'tuer')) { const mx = (o.a[0] + o.b[0]) / 2, mz = (o.a[1] + o.b[1]) / 2; if (randAbst(mx, mz, k.p) > .02) f.push(r.id + ': ' + o.name + ' nicht auf der Hülle');
      const ax = mx + o.n[0] * 1.2, az = mz + o.n[1] * 1.2; const h2 = HAEUSER.find(h => h !== k && h.p.length > 2 && imPoly(ax, az, h.p)); if (h2 || imPoly(ax, az, k.p)) f.push(r.id + ': vor ' + o.name + ' steht ' + (h2 ? h2.haus : 'das Haus selbst')); }
    // Decke: deckt den Raum (Raster 1 m, mindestens Wanddicke + 0,1 m vom Rand), mindestens 0,1 m dick
    if (r.decke) { const d_ = V.wand_dicke + .1, xs = r.umriss.map(q => q[0]), zs = r.umriss.map(q => q[1]); let loch = 0;
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 1) if (imPoly(x, z, r.umriss) && randAbst(x, z, r.umriss) > d_ && !imPoly(x, z, r.decke.p)) loch++;
      if (loch) f.push(r.id + ': Decke deckt ' + loch + ' Rasterpunkte nicht'); if (r.decke.y1 - r.decke.y0 < .1) f.push(r.id + ': Decke dünner als 0,1 m'); }
    info.push(r.id + ' (' + k.art + ', ' + k.viertel + ', ' + k.stock + ' Geschosse): Boden ' + r.y0 + ', ' + (r.decke ? 'Decke ' + (r.decke.y0 - r.y0).toFixed(2) + ' m' : 'bis unters Dach ' + (r.dach - r.y0).toFixed(2) + ' m') + ', ' + r.stellflaechen.length + ' Stellflächen, ' + andere.length + ' Nachbarteile');
  }
  pruef(PRUEF[0], !f.length && NR.length >= 2, f.length ? f : info);
}
// ================= N2 Hülle =================
{
  const f = []; let n = 0;
  for (const r of NR) { const k = hausK(r); if (!k) continue; const W = r.koerper.filter(q => q.art === 'wand'), O = r.oeffnungen.filter(o => o.art === 'tuer' || o.art === 'fenster'), [mx, mz] = mitte(r.umriss);
    const hs = [k.unten + .1]; for (let g = 0; g < k.stock; g++) hs.push(k.unten + (g + .5) * gh(k)); hs.push(k.oben - .05);
    for (let i = 0; i < r.umriss.length; i++) { const p0 = r.umriss[i], p1 = r.umriss[(i + 1) % r.umriss.length], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / L, uz = (p1[1] - p0[1]) / L;
      let nx = -uz, nz = ux; if (!imPoly((p0[0] + p1[0]) / 2 + nx * .05, (p0[1] + p1[1]) / 2 + nz * .05, r.umriss)) { nx = -nx; nz = -nz; }
      for (let t = .25; t < L - .2; t += .5) { const x = p0[0] + ux * t + nx * .1, z = p0[1] + uz * t + nz * .1;
        for (const y of hs) { n++; if (W.some(w => y >= w.y0 && y <= w.y1 && imPoly(x, z, w.p))) continue; if (O.some(o => y >= o.y0 && y <= o.y1 && segAbst(x, z, o.a, o.b) < .15)) continue;
          f.push(r.id + ': keine Wand bei (' + x.toFixed(2) + ' | ' + z.toFixed(2) + ') in ' + (y - k.unten).toFixed(2) + ' m'); t = L; break; } } } }
  // gezeichnete Wände (r.waende, im Motor außen genau wie die Häuser): je Wandkörper der Hülle genau ein Eintrag mit denselben Enden und Höhen; Dicke wie die Vorlage;
  // jeder Wandkörper ist Hülle (gezeichnet über waende) oder Trennwand (innen = 1, gezeichnet als Kasten); Trennwände schließen an beiden Enden an eine Wand an oder enden an einer Tür (Befunde 1, 2, 7)
  for (const r of NR) { const V = lies(path.join(ROOT, 'daten/innen', VORLAGEN[r.vorlage_id].datei)), W = r.koerper.filter(q => q.art === 'wand'), TI = r.oeffnungen.filter(o => o.art === 'tuer_innen' || o.art === 'tuer');
    for (const w of W) { if (w.innen) continue; const nah = (q, P) => P.some(v => Math.hypot(v[0] - q[0], v[1] - q[1]) < .01) || randAbst(q[0], q[1], P) < .01;
      const e = r.waende.filter(x => Math.abs(x.y0 - w.y0) < 1e-6 && Math.abs(x.y1 - w.y1) < 1e-6 && nah(x.a, w.p) && nah(x.b, w.p) && Math.abs(polyAbst(...mitte([x.a, x.b]), w.p)) < .01);
      if (e.length !== 1) { f.push(r.id + ': Wandkörper ohne gezeichnete Wand (' + w.p[0].map(v => v.toFixed(1)).join(' | ') + ', ' + w.y0 + '–' + w.y1 + ')'); break; }
      if (Math.abs(e[0].dicke - V.wand_dicke) > 1e-6 || e[0].dicke <= 0) f.push(r.id + ': Wanddicke ' + e[0].dicke); }
    if (r.waende.length !== W.filter(w => !w.innen).length) f.push(r.id + ': ' + r.waende.length + ' gezeichnete Wände für ' + W.filter(w => !w.innen).length + ' Wandkörper der Hülle');
    for (const w of W.filter(w => w.innen)) { let best = null; for (let i = 0; i < w.p.length; i++) { const j = (i + 1) % w.p.length, d = Math.hypot(w.p[i][0] - w.p[j][0], w.p[i][1] - w.p[j][1]); if (!best || d > best[0]) best = [d, w.p[i], w.p[j]]; }   // Achse = längste Kante
      const [cx, cz] = mitte(w.p), ux = (best[2][0] - best[1][0]) / best[0], uz = (best[2][1] - best[1][1]) / best[0], pr = w.p.map(q => (q[0] - cx) * ux + (q[1] - cz) * uz);
      for (const t of [Math.min(...pr), Math.max(...pr)]) { const ex = cx + ux * t, ez = cz + uz * t;
        const an = W.some(o => o !== w && o.y0 <= w.y0 + .5 && o.y1 >= w.y0 + .5 && polyAbst(ex, ez, o.p) < .05) || TI.some(o => segAbst(ex, ez, o.a, o.b) < .15);
        if (!an) f.push(r.id + ': Trennwand endet frei bei (' + ex.toFixed(2) + ' | ' + ez.toFixed(2) + ')'); } } }
  pruef(PRUEF[1], !f.length && n > 500 && NR.length >= 2, f.length ? f : [n + ' Stellen rund um die Häuser in allen Geschossen in einer Wand oder in Tür und Fenstern']);
}
// ================= N3 Draußen =================
{
  const f = []; let n = 0;
  for (const r of NR) { const W = welt(); const t = r.tueren[0]; W.schritt(SOLL.dt, { x: t.aussen.x + t.n[0] * 3, z: t.aussen.z + t.n[1] * 3, y: t.aussen.y, blick: 0, auto: false });
    if (W.spielerDrinnen()) f.push(r.id + ': vor der Tür gilt als drinnen');
    for (let i = 0; i < r.umriss.length; i++) { const p0 = r.umriss[i], p1 = r.umriss[(i + 1) % r.umriss.length], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / L, uz = (p1[1] - p0[1]) / L;
      let nx = -uz, nz = ux; if (imPoly((p0[0] + p1[0]) / 2 + nx * .05, (p0[1] + p1[1]) / 2 + nz * .05, r.umriss)) { nx = -nx; nz = -nz; }
      for (let tt = .5; tt < L - .5; tt += 1) { const x = p0[0] + ux * tt, z = p0[1] + uz * tt; n++;
        if (W.blockiert(x + nx * .3, z + nz * .3, .22)) f.push(r.id + ': draußen 0,3 m vor der Wand für die Kamera gesperrt');
        for (const ab of [.3, 1.0]) if (!W.blockiert(x - nx * ab, z - nz * ab, .22)) f.push(r.id + ': von draußen kommt die Kamera ins Haus (' + (x - nx * ab).toFixed(1) + ' | ' + (z - nz * ab).toFixed(1) + ')'); if (f.length > 20) break; } } }
  pruef(PRUEF[2], !f.length && n > 50 && NR.length >= 2, f.length ? f : [n + ' Stellen: draußen vor der Wand frei, im Haus für die Kamera von draußen gesperrt (wie die massiven Häuser)']);
}
// ================= N4 Hin und zurück =================
function gang(W, r) {
  const t = r.tueren[0], g = { x: t.aussen.x + t.n[0] * 1.4, z: t.aussen.z + t.n[1] * 1.4, y: t.aussen.y }, out = { hoch: 0 };
  const geh = (nx, nz) => { if (W.blockiert(nx, nz, SOLL.r_figur, g.y)) return false; const b = W.boden(nx, nz, g.y), y = b === null ? t.aussen.y : b; if (!(y >= g.y - SOLL.absturz && y <= g.y + SOLL.stufe_hoch)) return false; out.hoch = Math.max(out.hoch, Math.abs(y - g.y)); g.x = nx; g.z = nz; g.y = y; return true; };
  const zug = (tx, tz, sek) => { for (let i = 0; i < sek / SOLL.dt; i++) { W.schritt(SOLL.dt, { x: g.x, z: g.z, y: g.y, blick: 0, auto: false }); const dx = tx - g.x, dz = tz - g.z, l = Math.hypot(dx, dz); if (l > .05) geh(g.x + dx / l * 2.3 * SOLL.dt, g.z + dz / l * 2.3 * SOLL.dt); } W.schritt(SOLL.dt, { x: g.x, z: g.z, y: g.y, blick: 0, auto: false }); };
  zug(t.innen.x - t.n[0] * 1.0, t.innen.z - t.n[1] * 1.0, 5); out.drin = W.zustand(); out.drinY = g.y; zug(t.aussen.x + t.n[0] * 1.5, t.aussen.z + t.n[1] * 1.5, 5); out.draussen = W.zustand(); return out;
}
{
  const f = [], info = [];
  for (const r of NR) { const W = welt(); const ev = []; W.abonniere(e => ev.push(e.art)); let erst = null;
    for (let i = 0; i < SOLL.wiederholungen; i++) { const o = gang(W, r);
      if (!o.drin.drinnen || o.drin.raum !== r.id || Math.abs(o.drinY - r.y0) > 1e-6) { f.push(r.id + ': Durchgang ' + (i + 1) + ' nicht drinnen (' + JSON.stringify(o.drin) + ')'); break; }
      if (o.draussen.drinnen) { f.push(r.id + ': Durchgang ' + (i + 1) + ' nicht wieder draußen'); break; }
      if (W.zustand().blende) f.push(r.id + ': Blende bei nahtlos');
      const sig = JSON.stringify([o.drin.raum, o.draussen.raum]); if (erst === null) erst = sig; else if (sig !== erst) { f.push(r.id + ': anders beim ' + (i + 1) + '. Mal'); break; } }
    W.schritt(SOLL.dt, { x: 0, z: 0, y: 0, blick: 0, auto: false });
    if (ev.filter(e => e === 'betreten').length !== SOLL.wiederholungen || ev.filter(e => e === 'verlassen').length !== SOLL.wiederholungen) f.push(r.id + ': Ereignisse ' + ev.length);
    info.push(r.id + ': ' + SOLL.wiederholungen + '× durch die Tür hinein und hinaus, ohne Blende, Ereignisse je einmal'); }
  pruef(PRUEF[3], !f.length && NR.length >= 2, f.length ? f : info);
}
// ================= N5 Kamera =================
function flut(W, r) {
  const xs = r.umriss.map(p => p[0]), zs = r.umriss.map(p => p[1]), x0 = Math.min(...xs) - 1, z0 = Math.min(...zs) - 1, h = SOLL.raster_weg;
  const nx = Math.ceil((Math.max(...xs) + 1 - x0) / h), nz = Math.ceil((Math.max(...zs) + 1 - z0) / h), frei = new Uint8Array(nx * nz), da = new Uint8Array(nx * nz);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * h, z = z0 + j * h; frei[i * nz + j] = imPoly(x, z, r.umriss) && !W.blockiert(x, z, SOLL.r_figur, r.y0) && W.boden(x, z, r.y0) === r.y0 ? 1 : 0; }
  // Start hinter jeder Außentür (Kneipe: Kneipentür, Haustür, Hintertür)
  const st = []; for (const o of r.oeffnungen.filter(o => o.art === 'tuer')) { const mx = (o.a[0] + o.b[0]) / 2 - o.n[0] * 1.2, mz = (o.a[1] + o.b[1]) / 2 - o.n[1] * 1.2, si = Math.round((mx - x0) / h), sj = Math.round((mz - z0) / h);
    if (!frei[si * nz + sj]) return { fehler: 'Platz hinter ' + o.name + ' gesperrt' }; da[si * nz + sj] = 1; st.push([si, sj]); }
  const Z = r.zonen || [], zone = (x, z) => { for (let k = 0; k < Z.length; k++) if (imPoly(x, z, Z[k].p)) return k; return -1; }, zc = new Int16Array(nx * nz).fill(-2), wechsel = [];
  const tueren = r.oeffnungen.filter(o => o.art === 'tuer' || o.art === 'tuer_innen');
  while (st.length) { const [i, j] = st.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const q = a * nz + b; if (!frei[q]) continue;
    const p0 = i * nz + j; if (zc[p0] === -2) zc[p0] = zone(x0 + i * h, z0 + j * h); if (zc[q] === -2) zc[q] = zone(x0 + a * h, z0 + b * h);
    if (zc[p0] >= 0 && zc[q] >= 0 && zc[p0] !== zc[q] && Z[zc[p0]].name !== Z[zc[q]].name) { const mx = x0 + (i + a) / 2 * h, mz = z0 + (j + b) / 2 * h; if (!tueren.some(o => segAbst(mx, mz, o.a, o.b) < .7)) wechsel.push(Z[zc[p0]].id + '→' + Z[zc[q]].id); }
    if (!da[q]) { da[q] = 1; st.push([a, b]); } } }
  const pkt = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (da[i * nz + j]) pkt.push([x0 + i * h, z0 + j * h]); return { pkt, wechsel };
}
const FL = {}; for (const r of NR) FL[r.id] = flut(welt(), r);
{
  const f = []; let n = 0;
  for (const r of NR) { const W = welt(), fl = FL[r.id]; if (fl.fehler) { f.push(r.id + ': ' + fl.fehler); continue; } const P = fl.pkt.filter((p, i) => i % Math.max(1, Math.floor(fl.pkt.length / 60)) === 0), oben = r.decke ? r.decke.y0 : r.dach;
    for (const [x, z] of P) { W.schritt(SOLL.dt, { x, z, y: r.y0, blick: 0, auto: false }); if (!W.zustand().drinnen) { f.push(r.id + ': (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ') nicht drinnen'); continue; }
      for (let gi = 0; gi < 8; gi++) for (const neig of [-1.1, -.08, .6]) { const g = gi * Math.PI / 4 + .1, rv = [Math.sin(g) * Math.cos(neig), Math.sin(neig), -Math.cos(g) * Math.cos(neig)], tp = [x, r.y0 + 1.6, z]; n++;
        let k = 1; for (; k > .12; k -= .06) if (!W.blockiert(tp[0] - rv[0] * 2.4 * k, tp[2] - rv[2] * 2.4 * k, .22)) break; k = W.kameraK(tp, rv, 2.4, k);
        const eye = [tp[0] - rv[0] * 2.4 * k, Math.max(r.y0 + .35, tp[1] - rv[1] * 2.4 * k), tp[2] - rv[2] * 2.4 * k]; eye[1] = W.kameraY(eye, r.y0);
        if (!imPoly(eye[0], eye[2], r.umriss)) f.push(r.id + ': Kamera außerhalb bei (' + x.toFixed(1) + ' | ' + z.toFixed(1) + ')');
        else if (eye[1] > oben - SOLL.kamera_decke + 1e-6) f.push(r.id + ': Kamera ' + (eye[1] - r.y0).toFixed(2) + ' m hoch, Decke ' + (oben - r.y0).toFixed(2));
        if (f.length > 20) break; } } }
  pruef(PRUEF[4], !f.length && n > 1000 && NR.length >= 2, f.length ? f : [n + ' Kamerastellungen (Schulter, 8 Richtungen × 3 Neigungen) im Raum und mindestens ' + SOLL.kamera_decke + ' m unter Decke oder Dach']);
}
// ================= N6 Ausblenden =================
{
  const f = [];
  for (const r of NR) { const W = welt(), t = r.tueren[0]; W.schritt(SOLL.dt, { x: t.innen.x, z: t.innen.z, y: r.y0, blick: 0, auto: false });
    for (const m of [0, 4]) { if (Math.abs(W.schnittHoehe(m, r.y0) - (r.y0 + SOLL.schnitt_ueber)) > 1e-9 || !W.dachAus(m)) f.push(r.id + ': Sicht ' + (m + 1) + ' drinnen nicht bei Fußhöhe + ' + SOLL.schnitt_ueber); }
    for (const m of [1, 2]) if (W.schnittHoehe(m, r.y0) !== Infinity || W.dachAus(m)) f.push(r.id + ': Sicht ' + (m + 1) + ' schneidet');
    if (r.decke && r.decke.y0 <= r.y0 + SOLL.schnitt_ueber) f.push(r.id + ': Decke liegt unter dem Schnitt (von oben bliebe sie stehen)');
    W.schritt(SOLL.dt, { x: t.aussen.x + t.n[0] * 3, z: t.aussen.z + t.n[1] * 3, y: t.aussen.y, blick: 0, auto: false }); for (const m of [0, 1, 2, 4]) if (W.schnittHoehe(m, t.aussen.y) !== Infinity || W.dachAus(m)) f.push(r.id + ': draußen schneidet Sicht ' + (m + 1)); }
  pruef(PRUEF[5], !f.length && NR.length >= 2, f.length ? f : ['drinnen von oben und isometrisch Schnitt bei Fußhöhe + ' + SOLL.schnitt_ueber + ' m (Decke und obere Stockwerke liegen darüber), Schulter und Brust ohne Schnitt, draußen nichts']);
}
// ================= N7 Fenster =================
{
  const f = []; let n = 0;
  for (const r of NR) { const W = welt(); for (const o of r.oeffnungen.filter(o => o.art === 'fenster')) { n++; const mx = (o.a[0] + o.b[0]) / 2, mz = (o.a[1] + o.b[1]) / 2, ym = (o.y0 + o.y1) / 2;
      if (o.y0 - r.y0 < 0.35 && o.y0 - r.y0 > -1) f.push(r.id + ': ' + o.name + ' ohne Brüstung');
      if (!W.blockiert(mx - o.n[0] * .1, mz - o.n[1] * .1, SOLL.r_figur, r.y0)) f.push(r.id + ': durch ' + o.name + ' kann man gehen');
      if (!W.sichtFrei(mx - o.n[0] * 1.5, mz - o.n[1] * 1.5, mx + o.n[0] * 3, mz + o.n[1] * 3, ym)) f.push(r.id + ': durch ' + o.name + ' kein Blick hinaus');
      if (W.sichtFrei(mx - o.n[0] * 1.5, mz - o.n[1] * 1.5, mx + o.n[0] * 3, mz + o.n[1] * 3, o.y1 + .3)) f.push(r.id + ': über ' + o.name + ' Blick durch die Wand'); } }
  pruef(PRUEF[6], !f.length && n >= 4 && NR.length >= 2, f.length ? f : [n + ' Fenster: Blick hinaus frei, darüber Wand, kein Durchgang']);
}
// ================= N8 Wege =================
{
  const f = [], info = [];
  for (const r of NR) { const fl = FL[r.id]; if (fl.fehler) { f.push(r.id + ': ' + fl.fehler); continue; } const P = fl.pkt;
    for (const z of r.zonen || []) if (!P.some(p => imPoly(p[0], p[1], z.p))) f.push(r.id + ': Zone ' + z.id + ' nicht erreichbar');
    if (fl.wechsel.length) f.push(r.id + ': ' + fl.wechsel.length + ' Übergänge zwischen Zonen ohne Tür, z. B. ' + fl.wechsel[0]);
    const moebel = r.koerper.filter(q => q.art === 'moebel');
    for (const s of r.stellflaechen) { const ziel = (s.auf || s.in || s.unter) ? (moebel.find(m => m.name === (s.auf || s.in || s.unter) && imPoly(...mitte(s.p), m.p)) || s).p : s.p; if (!P.some(p => polyAbst(p[0], p[1], ziel) <= 0.7)) f.push(r.id + ': ' + s.id + ' nicht erreichbar'); }
    info.push(r.id + ': ' + P.length + ' erreichbare Rasterpunkte, ' + (r.zonen || []).length + ' Zonen, ' + r.stellflaechen.length + ' Stellflächen erreichbar'); }
  pruef(PRUEF[7], !f.length && NR.length >= 2, f.length ? f : info);
}
ende();
