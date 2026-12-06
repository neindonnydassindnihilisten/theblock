// THE BLOCK – Fassaden-Raster (Auftrag 2026-12-06-1638-raster, Bauzettel docs/plan/bauzettel-raster.md). Vor dem Bau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-raster-welt.cjs <spieldatei> [--haupt <hauptspieldatei> <sha1-12>] [--gegenprobe]
//  R0 Raster-Schicht vorhanden (window.__raster, mindestens ein Haus mit Raster)
//  R1 jeder Laden mit Türpunkt an einem Körper mit Raster hat eine Ladenfront-Achse (Rolle L), in der seine Tür liegt (Abstand zur Achsmitte ≤ halbe Achsbreite + 0,1 m)
//  R2 jeder Körper mit eigener Haustür hat genau eine Tür-Achse (Rolle T), in der der Türpunkt liegt (wie R1)
//  R3 keine Ladenfront (L) und kein Schaufenster (S) an Körpern ohne Laden
//  R4 Achsbreite 2,4–5,0 m (Reste unter 1 m schluckt die Nachbarachse); an der Hausecke ein Mauerstück 1–2,4 m (Rolle B); Wände unter 2,4 m: eine Achse B
//  R5 Geschosse: 1 Erdgeschoss + (stock − 1) Obergeschosse; Erdgeschoss mindestens 2,6 m (Tür 2,4 m), Obergeschoss mindestens 2,4 m
//  R6 Bilder (Schlüssel r_*) nur an Körpern der Bauart altbau/mitte innerhalb der Probestellen; außerhalb der Probe kein Raster (Probe-Modus)
//  R7 Hauptspieldatei unverändert (sha1, wenn --haupt angegeben)
// --gegenprobe: alle Türpunkte werden um 4 m verschoben, bevor geprüft wird – R1 und R2 müssen dann rot sein (prüft die Prüfung).
const { chromium } = require('playwright'); const fs = require('fs'), crypto = require('crypto');
const arg = process.argv.slice(2), GEGEN = arg.includes('--gegenprobe');
const hi = arg.indexOf('--haupt'), HAUPT = hi >= 0 ? [arg[hi + 1], arg[hi + 2]] : null;
const datei = arg.find((a, i) => !a.startsWith('--') && !(hi >= 0 && (i === hi + 1 || i === hi + 2)));
if (!datei) { console.log('Aufruf: node k3-raster-welt.cjs <spieldatei> [--haupt <datei> <sha1-12>] [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = {};
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  const R = await p.evaluate(() => window.__raster ? { k: window.__raster.koerper, modus: window.__raster.modus, n: window.__raster.koerper.length } : null);
  ok('R0', !!R && R.n > 0, 'keine Raster-Schicht (window.__raster fehlt oder leer)');
  if (R && R.n) {
    const schub = GEGEN ? 4 : 0, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let nL = 0, nT = 0; const mx = { L: 0, T: 0, bmin: 99, bmax: 0 };
    for (const k of R.k) {
      const ach = k.waende.flatMap(w => w.achsen);
      for (const L of k.laeden) {                                                  // R1
        nL++; const t = [L.tuer[0] + schub, L.tuer[1]];
        const La = ach.filter(a => a.r === 'L'), drin = La.filter(a => d(a.c, t) <= a.b / 2 + 0.1), best = Math.min(...La.map(a => d(a.c, t)), Infinity); mx.L = Math.max(mx.L, drin.length ? Math.min(...drin.map(a => d(a.c, t))) : 0);
        ok('R1', drin.length > 0, k.nr + ' Laden ' + L.id + ': Ladenfront ' + (best === Infinity ? 'fehlt' : best.toFixed(1) + ' m von der Tür, nicht in ihrer Achse'));
      }
      if (k.tuer) {                                                                // R2
        nT++; const t = [k.tuer[0] + schub, k.tuer[1]], T = ach.filter(a => a.r === 'T');
        ok('R2', T.length === 1 && d(T[0].c, t) <= T[0].b / 2 + 0.1, k.nr + ': ' + T.length + ' Tür-Achsen' + (T.length ? ', Abstand ' + d(T[0].c, t).toFixed(1) + ' m bei Achse ' + T[0].b.toFixed(1) + ' m' : '')); if (T.length) mx.T = Math.max(mx.T, d(T[0].c, t));
      }
      if (!k.laeden.length) ok('R3', !ach.some(a => a.r === 'L' || a.r === 'S'), k.nr + ': Ladenfront ohne Laden');   // R3
      for (const w of k.waende) {                                                  // R4
        if (w.laenge < 2.4) ok('R4', w.achsen.length === 1 && w.achsen[0].r === 'B', k.nr + ' Wand ' + w.i + ': ' + w.laenge.toFixed(1) + ' m ohne blinde Achse');
        else w.achsen.forEach((a, j) => { const rand = (j === 0 || j === w.achsen.length - 1) && a.r === 'B'; ok('R4', rand ? a.b >= 1.0 - 1e-6 && a.b < 2.4 + 1e-6 : a.b >= 2.4 - 1e-6 && a.b <= 5.0 + 1e-6, k.nr + ' Wand ' + w.i + ': Achse ' + a.b.toFixed(2) + ' m (' + a.r + ')'); if (!rand) { mx.bmin = Math.min(mx.bmin, a.b); mx.bmax = Math.max(mx.bmax, a.b) } });
      }
      ok('R5', k.geschosse === k.stock && k.eg >= 2.6 - 1e-6 && (k.stock < 2 || k.og >= 2.4 - 1e-6), k.nr + ': Geschosse ' + k.geschosse + '/' + k.stock + ', EG ' + k.eg.toFixed(2) + ', OG ' + (k.og || 0).toFixed(2));
      const bild = ach.some(a => /^r_/.test(a.key)) || k.waende.some(w => w.og.some(q => /^r_/.test(q)));
      ok('R6', !bild || (/^(altbau|mitte)$/.test(k.art) && k.probe), k.nr + ': Bild an ' + k.art + (k.probe ? '' : ' außerhalb der Probe'));
      if (R.modus === 'probe') ok('R6', k.probe, k.nr + ': Raster außerhalb der Probestellen');
    }
    console.log('Raster: ' + R.n + ' Körper (' + R.modus + '), ' + nL + ' Läden, ' + nT + ' Haustüren geprüft; größter Abstand Tür–Achsmitte: Laden ' + mx.L.toFixed(2) + ' m, Haustür ' + mx.T.toFixed(2) + ' m; Achsen ' + mx.bmin.toFixed(2) + '–' + mx.bmax.toFixed(2) + ' m');
  }
  if (HAUPT) { const s = crypto.createHash('sha1').update(fs.readFileSync(HAUPT[0])).digest('hex').slice(0, 12); ok('R7', s === HAUPT[1], 'Hauptspieldatei sha1 ' + s + ' statt ' + HAUPT[1]); }
  ok('R0', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  await br.close();
  let rot = 0;
  for (const n of ['R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7']) {
    if (!E[n]) { console.log(n, '–  (nicht geprüft)'); continue; }
    if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].length + ' Befunde: ' + E[n].slice(0, 4).join(' · ')); } else console.log(n, 'ok');
  }
  if (GEGEN) { const gut = E.R1 && E.R1.length && E.R2 && E.R2.length; console.log('GEGENPROBE: ' + (gut ? 'R1 und R2 schlagen an (gewollt)' : 'R1/R2 schlagen NICHT an – Prüfung taugt nicht')); process.exit(gut ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})().catch(e => { console.log('ABBRUCH', e.message); process.exit(2); });
