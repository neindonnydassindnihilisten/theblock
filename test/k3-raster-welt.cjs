// THE BLOCK – Fassaden-Raster (Auftrag 2026-12-06-1638-raster, Bauzettel docs/plan/bauzettel-raster.md). Vor dem Bau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-raster-welt.cjs <spieldatei> [--haupt <hauptspieldatei> <sha1-12>] [--gegenprobe]
//  R0 Raster-Schicht vorhanden (window.__raster, mindestens ein Haus mit Raster)
//  R1 jeder Laden mit Türpunkt an einem Körper mit Raster hat eine Ladenfront-Achse (Rolle L), in der seine Tür liegt (Abstand zur Achsmitte ≤ halbe Achsbreite + 0,1 m)
//  R2 jeder Türpunkt eines Körpers (k.tueren, aus tools/karte3/tueren.py oder der Karte) liegt in einer eigenen Tür-Achse (Rolle T); so viele T-Achsen wie Türpunkte
//  R3 keine Ladenfront (L) und kein Schaufenster (S) an Körpern ohne Laden
//  R4 (Probe 2, Okay 17:46/17:48) Achsbreite 2,5–3,6 m; Mauerstück (B) nur, wo ein Rest nicht teilbar ist (neben B liegt keine weitere B-Achse, B unter 2,5 m);
//     Wände unter 2,5 m: eine Achse B; vorgemerkte Haustür (H) an schmalen Ladenhäusern auch auf einem Mauerstück ab 2,2 m (Türfeld 1,6 m + Mauer 2 × 0,3 m)
//  R5 Geschosse: 1 Erdgeschoss + (stock − 1) Obergeschosse; Erdgeschoss mindestens 2,6 m (Tür 2,4 m), Obergeschoss mindestens 2,4 m
//  R6 (ab 07.12.: Grundteile) jedes Bild gehört zum Satz der Bauart (D.rasterErlaubt aus art/spiel/grundteile/grundteile.json); ohne Tabelle wie bisher:
//  R6 Bilder (Schlüssel r_*) nur an Körpern der Bauart altbau/mitte innerhalb der Probestellen; außerhalb der Probe kein Raster (Probe-Modus)
//  R7 Hauptspieldatei unverändert (sha1, wenn --haupt angegeben)
//  R9  Erdgeschoss-Zonen: Fensterachsen (F) haben einen Sockel von mindestens 0,9 m unter der Öffnung und ein Gesims darüber
//  R10 jedes Haus mit Straßenwand hat eine Haustür (T) oder eine vorgemerkte Haustür (H); an Straßenwänden über 25 m kein Stück über 25 m ohne T/H
//  R11 (Probe 3, Antwort 18:36) Straßenecke: an jedem Wandende, das Straßenecke ist, steht ein Eckpfeiler (Rolle E, 0,5 m); Schaufenster und Laden enden davor (Wände ab 3,5 m)
//  R13 (Probe 3) Tür und Durchfahrt als Feld in der Achse: Haustür (T ohne Bild, H) 1,4–1,8 m breit mit Mauer links und rechts (je mindestens 0,3 m) und Sturz darüber;
//      Durchfahrt-Achse (D) mit Mauer beidseits und Sturz; echte Durchfahrt (Lücke): Sturz vorn und hinten, wenn die lichte Höhe unter der Erdgeschosshöhe liegt
//  R12 Durchfahrt: über jeder Durchfahrt liegt eine Decke (Unterseite des Obergeschoss-Körpers); jede Wand, vor deren Mitte die Durchfahrt liegt, ist Wandart „durchfahrt“ ohne Fassadenbild
// --gegenprobe=zonen: Seite mit ?rv=O (Variante ohne Zonen) – R9 muss rot sein.
// --gegenprobe: alle Türpunkte werden um 4 m verschoben, bevor geprüft wird – R1 und R2 müssen dann rot sein (prüft die Prüfung).
const { chromium } = require('playwright'); const fs = require('fs'), crypto = require('crypto');
const arg = process.argv.slice(2), GEGEN = arg.includes('--gegenprobe'), GZ = arg.includes('--gegenprobe=zonen');
const hi = arg.indexOf('--haupt'), HAUPT = hi >= 0 ? [arg[hi + 1], arg[hi + 2]] : null;
const datei = arg.find((a, i) => !a.startsWith('--') && !(hi >= 0 && (i === hi + 1 || i === hi + 2)));
if (!datei) { console.log('Aufruf: node k3-raster-welt.cjs <spieldatei> [--haupt <datei> <sha1-12>] [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = {};
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11' + (GZ ? '&rv=O' : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  const R = await p.evaluate(() => window.__raster ? { k: window.__raster.koerper, modus: window.__raster.modus, n: window.__raster.koerper.length, erl: (typeof D !== 'undefined' && D.rasterErlaubt) || null } : null);
  ok('R0', !!R && R.n > 0, 'keine Raster-Schicht (window.__raster fehlt oder leer)');
  if (R && R.n) {
    const schub = GEGEN ? 4 : 0, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let nL = 0, nT = 0, nB = 0, nF = 0, nE = 0, nTf = 0; const hs = {}; const mx = { L: 0, T: 0, bmin: 99, bmax: 0 };
    for (const k of R.k) {
      const ach = k.waende.flatMap(w => w.achsen);
      for (const L of k.laeden) {                                                  // R1
        nL++; const t = [L.tuer[0] + schub, L.tuer[1]];
        const La = ach.filter(a => a.r === 'L'), drin = La.filter(a => d(a.c, t) <= a.b / 2 + 0.1), best = Math.min(...La.map(a => d(a.c, t)), Infinity); mx.L = Math.max(mx.L, drin.length ? Math.min(...drin.map(a => d(a.c, t))) : 0);
        ok('R1', drin.length > 0, k.nr + ' Laden ' + L.id + ': Ladenfront ' + (best === Infinity ? 'fehlt' : best.toFixed(1) + ' m von der Tür, nicht in ihrer Achse'));
      }
      const TT = k.tueren || (k.tuer ? [k.tuer] : []);                           // R2: jeder Türpunkt liegt in einer eigenen Tür-Achse; so viele Tür-Achsen wie Türpunkte
      if (TT.length) {
        const T = ach.filter(a => a.r === 'T'); ok('R2', T.length === TT.length, k.nr + ': ' + T.length + ' Tür-Achsen für ' + TT.length + ' Türpunkte');
        for (const p of TT) { nT++; const t = [p[0] + schub, p[1]], dd = T.map(a => d(a.c, t)), j = dd.indexOf(Math.min(...dd, Infinity));
          ok('R2', j >= 0 && dd[j] <= T[j].b / 2 + 0.1, k.nr + ': Haustür ' + (j < 0 ? 'ohne Tür-Achse' : dd[j].toFixed(1) + ' m neben der Achsmitte bei Achse ' + T[j].b.toFixed(1) + ' m')); if (j >= 0) mx.T = Math.max(mx.T, dd[j]); }
      }
      if (!k.laeden.length) ok('R3', !ach.some(a => a.r === 'L' || a.r === 'S'), k.nr + ': Ladenfront ohne Laden');   // R3
      for (const w of k.waende) {                                                  // R4
        if (w.art === 'durchfahrt') continue;
        if (w.laenge < 2.5) { ok('R4', w.achsen.length === 1 && w.achsen[0].r === 'B', k.nr + ' Wand ' + w.i + ': ' + w.laenge.toFixed(1) + ' m ohne blinde Achse'); continue; }
        w.achsen.forEach((a, j) => {
          if (a.r === 'H' && a.b < 2.5 - 1e-6) ok('R4', a.b >= 2.2 - 1e-3, k.nr + ' Wand ' + w.i + ': Türachse ' + a.b.toFixed(2) + ' m (unter 2,2 m)');
          else if (a.r === 'B') { ok('R4', a.b < 2.5 + 1e-6, k.nr + ' Wand ' + w.i + ': Mauerstück ' + a.b.toFixed(2) + ' m (teilbar)'); ok('R4', !(w.achsen[j + 1] && w.achsen[j + 1].r === 'B'), k.nr + ' Wand ' + w.i + ': zwei Mauerstücke nebeneinander'); nB++; }
          else if (a.r !== 'E') { ok('R4', a.b >= 2.5 - 1e-3 && a.b <= 3.6 + 1e-3, k.nr + ' Wand ' + w.i + ': Achse ' + a.b.toFixed(2) + ' m (' + a.r + ')'); mx.bmin = Math.min(mx.bmin, a.b); mx.bmax = Math.max(mx.bmax, a.b); }
          if (a.r === 'F' && k.teil !== 'og') { nF++; ok('R9', a.so >= 0.9 - 1e-6 && a.ge > 0.05, k.nr + ' Wand ' + w.i + ': Fensterachse Sockel ' + (a.so || 0).toFixed(2) + ' m, Gesims ' + (a.ge || 0).toFixed(2) + ' m'); }
        });
        if (w.art === 'strasse' && w.laenge > 25 && k.teil !== 'og') {                                // R10 Stücke
          let l0 = 0, lauf = 0; for (const a of w.achsen) { if (a.r === 'T' || a.r === 'H') { ok('R10', lauf + a.b / 2 - l0 <= 25 + 1e-6, k.nr + ' Wand ' + w.i + ': ' + (lauf + a.b / 2 - l0).toFixed(1) + ' m ohne Haustür'); l0 = lauf + a.b / 2; } lauf += a.b; }
          ok('R10', lauf - l0 <= 25 + 1e-6, k.nr + ' Wand ' + w.i + ': ' + (lauf - l0).toFixed(1) + ' m ohne Haustür (Ende)');
        }
        if (w.art === 'strasse' && w.laenge >= 3.5) for (const e of (w.ecken || [])) {   // R11: e = 0 (Anfang der Wand ist Straßenecke) oder 1 (Ende)
          const a = e ? w.achsen[w.achsen.length - 1] : w.achsen[0]; nE++;
          ok('R11', a.r === 'E' && Math.abs(a.b - 0.5) < 0.01, k.nr + ' Wand ' + w.i + ': an der Ecke ' + a.r + ' ' + a.b.toFixed(2) + ' m statt Eckpfeiler 0,5 m');
        }
        for (const a of w.achsen) {                                                // R13
          if (!(((a.r === 'T' || a.r === 'H') && /^rp_/.test(a.key)) || a.r === 'D')) continue; nTf++;
          const lo = a.r === 'D' ? 2.2 : 1.4, hi = a.r === 'D' ? 3.3 : 1.8;
          ok('R13', a.tb >= lo - 1e-6 && a.tb <= hi + 1e-6 && (a.b - a.tb) / 2 >= 0.3 - 1e-6 && a.st > 0.05, k.nr + ' Wand ' + w.i + ': ' + a.r + '-Feld ' + (a.tb || 0).toFixed(2) + ' m in Achse ' + a.b.toFixed(2) + ' m, Sturz ' + (a.st || 0).toFixed(2) + ' m');
        }
      }
      if (k.haus) { const H = hs[k.haus] = hs[k.haus] || { str: 0, tuer: 0 }; for (const w of k.waende) { if (w.art === 'strasse') H.str++; if (w.achsen.some(a => a.r === 'T' || a.r === 'H')) H.tuer++; } }
      const nurDf = k.waende.length && k.waende.every(w => w.art === 'durchfahrt');
      if (nurDf) {} else if (k.teil === 'og') { ok('R5', k.geschosse === k.stock - 1 && k.eg >= 2.4 - 1e-6 && k.waende.every(w => w.achsen.every(a => a.r === 'F' || a.r === 'B' || a.r === 'E')), k.nr + ': über der Durchfahrt ' + k.geschosse + '/' + (k.stock - 1) + ' Geschosse, Rollen ' + k.waende.map(w => w.achsen.map(a => a.r).join('')).join('|')); }
      else ok('R5', k.geschosse === k.stock && k.eg >= 2.6 - 1e-6 && (k.stock < 2 || k.og >= 2.4 - 1e-6), k.nr + ': Geschosse ' + k.geschosse + '/' + k.stock + ', EG ' + k.eg.toFixed(2) + ', OG ' + (k.og || 0).toFixed(2));
      const bilder = [...new Set(ach.map(a => a.key).concat(...k.waende.map(w => w.og)).filter(q => q && !/^rp_/.test(q)))];
      if (R.erl) { const er = new Set((R.erl[k.art] || []).concat(R.erl['*'] || [])); for (const q of bilder) ok('R6', er.has(q), k.nr + ': Bild ' + q + ' an Bauart ' + k.art); }
      else ok('R6', !bilder.length || (/^(altbau|mitte)$/.test(k.art) && k.probe), k.nr + ': Bild an ' + k.art + (k.probe ? '' : ' außerhalb der Probe'));
      if (R.modus === 'probe') ok('R6', k.probe, k.nr + ': Raster außerhalb der Probestellen');
    }
    for (const [n, H] of Object.entries(hs)) if (H.str) ok('R10', H.tuer > 0, 'Haus ' + n + ': Straßenwand, aber keine Haustür (T/H)');
    // R12: unabhängig nachgerechnet aus D.haus und den Kästen der Durchfahrten
    const r12 = await p.evaluate(() => { const df = D.rasterDf || [], aus = [];
      const drin = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      for (const q of df) { const o = { haus: q.haus, decke: (window.__raster.decken || []).some(d => d.nr === q.og), waende: 0, falsch: [], sturzSoll: q.sturz, sturz: (window.__raster.sturz || []).filter(d => d.nr === q.og).length };
        for (const h of D.haus) { if (Math.abs(h.p[0][0] - q.m[0]) > 60 || Math.abs(h.p[0][1] - q.m[1]) > 60 || h.z > q.z + 1.5 || h.z + h.h < q.z + 1) continue;
          const P = h.p; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; if (l < 1) continue; let nx = (B[1] - A[1]) / l, ny = -(B[0] - A[0]) / l; const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
            if (drin(P, mx + nx * .3, my + ny * .3)) { nx = -nx; ny = -ny; } if (!drin(q.kasten, mx + nx, my + ny)) continue;
            o.waende++; const e = h.rs && h.rs[i]; if (!e || e[1] !== 'W') o.falsch.push(h.nr + ' Wand ' + i + (e ? ' Rollen ' + e[1] : ' ohne Raster')); } }
        aus.push(o); } return aus; });
    for (const o of r12) { ok('R12', o.decke, 'Durchfahrt Haus ' + o.haus + ': keine Decke'); ok('R12', o.waende >= 1, 'Durchfahrt Haus ' + o.haus + ': keine Innenwand gefunden'); ok('R12', !o.falsch.length, 'Durchfahrt Haus ' + o.haus + ': ' + o.falsch.join(', ')); if (o.sturzSoll) ok('R13', o.sturz >= 2, 'Durchfahrt Haus ' + o.haus + ': ' + o.sturz + ' Sturz-Flächen statt 2'); }
    console.log('Probe 2: ' + nF + ' Fensterachsen, ' + nB + ' Mauerstücke, ' + nE + ' Straßenecken, ' + nTf + ' Tür-/Durchfahrtfelder, ' + Object.keys(hs).length + ' Häuser, ' + r12.length + ' Durchfahrten (' + r12.reduce((a, o) => a + o.waende, 0) + ' Innenwände)');
    console.log('Raster: ' + R.n + ' Körper (' + R.modus + '), ' + nL + ' Läden, ' + nT + ' Haustüren geprüft; größter Abstand Tür–Achsmitte: Laden ' + mx.L.toFixed(2) + ' m, Haustür ' + mx.T.toFixed(2) + ' m; Achsen ' + mx.bmin.toFixed(2) + '–' + mx.bmax.toFixed(2) + ' m');
  }
  if (HAUPT) { const s = crypto.createHash('sha1').update(fs.readFileSync(HAUPT[0])).digest('hex').slice(0, 12); ok('R7', s === HAUPT[1], 'Hauptspieldatei sha1 ' + s + ' statt ' + HAUPT[1]); }
  ok('R0', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  await br.close();
  let rot = 0;
  for (const n of ['R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R9', 'R10', 'R11', 'R12', 'R13']) {
    if (!E[n]) { console.log(n, '–  (nicht geprüft)'); continue; }
    if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].length + ' Befunde: ' + E[n].slice(0, process.env.ALLE ? 1e9 : 4).join(' · ')); } else console.log(n, 'ok');
  }
  if (GZ) { const gut = E.R9 && E.R9.length; console.log('GEGENPROBE Zonen: ' + (gut ? 'R9 schlägt an (gewollt)' : 'R9 schlägt NICHT an – Prüfung taugt nicht')); process.exit(gut ? 0 : 1); }
  if (GEGEN) { const gut = E.R1 && E.R1.length && E.R2 && E.R2.length; console.log('GEGENPROBE: ' + (gut ? 'R1 und R2 schlagen an (gewollt)' : 'R1/R2 schlagen NICHT an – Prüfung taugt nicht')); process.exit(gut ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})().catch(e => { console.log('ABBRUCH', e.message); process.exit(2); });
