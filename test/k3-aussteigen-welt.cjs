// THE BLOCK – Autos als Rechteck statt Kreis: Aussteigen und Heranfahren (Auftrag 2026-12-03-1741-autos-haengen, Bauzettel docs/plan/bauzettel-aussteigen.md).
// Vor dem Bau geschrieben. Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-aussteigen-welt.cjs <datei> [--gegenprobe]
//  A1 nach dem Aussteigen kommt die Figur weg: in mindestens 3 von 4 Richtungen je ≥ 0,2 m in 2 s
//  A2 zu Fuß gegen ein stehendes Auto: die Figur bleibt außerhalb seines Rechtecks (≥ 0,2 m Abstand zur Kante)
//  A3 auf einen zweiten Wagen des Motors zufahren: Lücke zwischen den Rechtecken ≤ 1,0 m und ≥ 0
//  A4 danach rückwärts (Gang R, dann W – wie im Spiel): der Wagen bewegt sich ≥ 0,3 m
// --gegenprobe: Seite mit ?autoKreis=1 (alte Prüfung als Kreis) – A1 muss rot werden; Rückgabewert 0, wenn A1 rot ist
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
if (!datei) { console.log('Aufruf: node k3-aussteigen-welt.cjs <datei> [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }), seite = [], E = {};
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&autoKreis=1' : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const sp = window.__sp, T = window.__taste, K = window.__karren, warte = ms => new Promise(r => setTimeout(r, ms)), out = {};
    // Abstand eines Punkts zur Kante des Wagenrechtecks (negativ: drin); Richtung wie autoFrei im Motor
    const kante = (k, x, z) => { const fx = Math.sin(k.b), fz = -Math.cos(k.b), rx = -fz, rz = fx, dx = x - k.x, dz = z - k.z;
      const lo = Math.abs(dx * fx + dz * fz) - k.L / 2, qu = Math.abs(dx * rx + dz * rz) - k.B / 2; return lo > 0 && qu > 0 ? Math.hypot(lo, qu) : Math.max(lo, qu); };
    const geh = async (taste, ms) => { const a = [sp.x, sp.z]; T[taste] = 1; await warte(ms); T[taste] = 0; await warte(250); return Math.hypot(sp.x - a[0], sp.z - a[1]); };
    // A1
    window.__autoHer(); await warte(800); const a = window.__auto(); if (!a) return { fehler: 'kein Auto' };
    window.__einAus(); await warte(500); out.draussen = !window.__auto();
    const g0 = window.__kam.gier; out.a1 = [];
    for (let i = 0; i < 4; i++) { window.__kam.gier = g0 + i * Math.PI / 2; const d = await geh('KeyW', 2000); out.a1.push(+d.toFixed(2)); }
    window.__kam.gier = g0;
    // A2: zum Auto hin laufen (Blick zur Wagenmitte), 4 s
    const zu = Math.atan2(a.x - sp.x, -(a.z - sp.z)); window.__kam.gier = zu; window.__sp.blick = zu;
    let min = Infinity; T.KeyW = 1; for (let t = 0; t < 40; t++) { await warte(100); min = Math.min(min, kante(a, sp.x, sp.z)); } T.KeyW = 0; await warte(250);
    out.a2 = +min.toFixed(2);
    // A3: wieder einsteigen, zweiten Wagen 7 m vor das eigene Auto stellen, Gas
    const ein = () => { const s = window.__sp; D.orte.push({ n: 'Test', x: a.x + Math.cos(a.b) * 1.7, z: a.z + Math.sin(a.b) * 1.7, blick: a.b }); window.__sprung(D.orte.length - 1); D.orte.pop(); window.__einAus(); };
    ein(); await warte(500); out.drin = window.__auto() === a;
    if (!out.drin) { window.__autoHer(); await warte(800); }
    const c = window.__auto(); const f = [Math.sin(c.b), -Math.cos(c.b)];
    const b = Object.assign(Object.create(Object.getPrototypeOf(c)), c, { fz: null, x: c.x + f[0] * 7, z: c.z + f[1] * 7 }); K.push(b);
    T.KeyW = 1; await warte(12000); T.KeyW = 0; await warte(1200);
    const lueckeL = Math.hypot(c.x - b.x, c.z - b.z) - (c.L / 2 + b.L / 2); out.a3 = +lueckeL.toFixed(2);
    const p0 = [c.x, c.z]; if (window.__schalte) window.__schalte('R'); T.KeyW = 1; await warte(5000); T.KeyW = 0; await warte(400); if (window.__schalte) window.__schalte(1); out.a4 = +Math.hypot(c.x - p0[0], c.z - p0[1]).toFixed(2);   // rückwärts wie im Spiel: Gang R, dann W (Hilfe des Motors)
    K.splice(K.indexOf(b), 1);
    return out; });
  if (r.fehler) ok('A0', false, r.fehler);
  else {
    ok('A1', r.draussen && r.a1.filter(d => d >= 0.2).length >= 3, 'nach dem Aussteigen je Richtung ' + JSON.stringify(r.a1) + ' m (Soll: 3 von 4 mit ≥ 0,2 m)');
    ok('A2', r.a2 >= 0.2, 'Figur kam bis ' + r.a2 + ' m an die Kante des Autos (Soll ≥ 0,2 m)');
    ok('A3', r.a3 <= 1.0 && r.a3 >= 0, 'Lücke zum zweiten Wagen ' + r.a3 + ' m (Soll 0 bis 1,0 m)');
    ok('A4', r.a4 >= 0.3, 'rückwärts nur ' + r.a4 + ' m');
  }
  ok('A0', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  await br.close();
  const namen = ['A0', 'A1', 'A2', 'A3', 'A4'];
  console.log('Messwerte:', JSON.stringify(r));
  for (const n of namen) console.log(n, (E[n] || []).length ? 'ROT  ' + E[n].join(' · ') : 'ok');
  if (GEGEN) { const rot = (E.A1 || []).length > 0; console.log('Gegenprobe (A1 muss rot sein):', rot ? 'ok, rot' : 'FEHLER: A1 grün trotz Gegenprobe'); process.exit(rot ? 0 : 1); }
  process.exit(namen.some(n => (E[n] || []).length) ? 1 : 0);
})();
