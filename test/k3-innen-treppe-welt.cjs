// THE BLOCK – Weltprüfung N6a „Außentreppe oben: Podest und Tür in den Wohnbereich“ in der Probe-Spieldatei (Spur E, Lauf 4, 30.11.2026; Bauzettel Abschnitt 17). AUSBAU-E.
// Rechnet mit den echten Motorfunktionen (schritt, bodenY, blockiert) in Rechenschritten wie test/k3-innen-welt.cjs (Hilfen von dort übernommen).
// Z0 lädt ohne Fehler, Sprungpunkt da · Z1 auf dem Podest stehen bleiben: kein Fall · Z2 durch die Tür hinein (drinnen, Empore) und wieder hinaus (draußen, Podest)
// Z3 vom Podest in 12 Richtungen 4 s laufen: Höhe bleibt (Geländer, Stützen, Wand halten) · Z4 Sicht 1 und 5 drinnen an der Tür: Dach aus, draußen auf dem Podest: an
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-innen-treppe-welt.cjs [datei]
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
// Lauf 3: zwei Sprungpunkte mehr (Naht der Empore, oben an der Treppe) – 28
// Lauf 4 (N6a): ein Sprungpunkt mehr (Außentreppe oben) – 29
const SOLL_ALT = { orte: 29, schnitt_ueber: 2.6, tuer_aussen_m: 1.6, dt: 1 / 30, r_figur: 0.38 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-e.html');
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), DATEN = fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [], erg = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push('Seitenfehler: ' + e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  const t0 = Date.now(); await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 200000 }); } catch (e) { f.push('lädt nicht in 200 s'); }
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB, geladen in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  const pr = (name, fehler, info) => { erg.push([name, !fehler.length]); console.log((fehler.length ? 'ROT  ' : 'OK   ') + name + '\n       ' + (fehler.length ? fehler : info).slice(0, 10).join('\n       ')); };
  { const w = [...f]; const s = await p.evaluate(() => ({ innen: !!(typeof D !== 'undefined' && D.innen && window.__innen), ort: D.orte.findIndex(o => o.n.startsWith('Test: Innen – Kesselhaus Außentreppe')) }));
    if (!s.innen) w.push('Innenräume fehlen'); if (s.ort < 0) w.push('Sprungpunkt fehlt');
    pr('Z0 Ladetest (ohne Fehler, Sprungpunkt Außentreppe)', w, ['geladen, Sprungpunkt ' + s.ort]); if (w.length) { await b.close(); console.log('ERGEBNIS: 0 von 5 – Abbruch nach Z0'); process.exit(1); } }
  await p.evaluate(() => {
    window.__t = {
      ort: n => D.orte.findIndex(o => o.n.startsWith(n)),
      hin: (n) => { const i = __t.ort(n); sprung(i); for (const k in taste) taste[k] = 0; const gy = bodenY(sp.x, sp.z, steht); steht = gy; return { x: sp.x, z: sp.z, y: steht }; },
      geh: (sek, gier, tasten) => { kam.modus = 1; if (gier !== undefined) kam.gier = gier; kam.neig = -.08; for (const k of tasten || ['KeyW']) taste[k] = 1; const log = [];
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); const gy = bodenY(sp.x, sp.z, steht); steht = gy; log.push([sp.x, sp.z, steht, __innen.zustand().raum]); }
        for (const k in taste) taste[k] = 0; return log; },
      gehBis: (sek, gier) => { kam.modus = 1; kam.gier = gier; kam.neig = -.08; taste.KeyW = 1; const n0 = __innenLog.length; let nach = -1;      // bis gesetzt, dann Tasten los und Blende auslaufen lassen
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); const gy = bodenY(sp.x, sp.z, steht); steht = gy; if (nach < 0 && __innenLog.length > n0) { nach = 0; for (const k in taste) taste[k] = 0; } if (nach >= 0 && ++nach > 15) break; }
        for (const k in taste) taste[k] = 0; return nach; },
      zust: () => Object.assign(__innen.zustand(), { x: sp.x, z: sp.z, y: steht, blick: sp.blick }),
    };
  });
  const I = JSON.parse(DATEN), KH = I.raeume[0], T = KH.tueren.find(t => t.podest), py = T.podest.y, yE = KH.ebenen[1].y;
  const imPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], q = P[j]; if ((a[1] > z) !== (q[1] > z) && x < (q[0] - a[0]) * (z - a[1]) / (q[1] - a[1]) + a[0]) c = !c; } return c; };
  // Z1
  { const w = []; const a = await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Außentreppe')); const log = await p.evaluate(() => __t.geh(2, undefined, []));
    const z = await p.evaluate(() => __t.zust()); if (Math.abs(a.y - py) > .01 || log.some(q => Math.abs(q[2] - py) > .01) || z.drinnen) w.push('Start ' + JSON.stringify(a) + ', danach ' + JSON.stringify(z));
    pr('Z1 auf dem Podest stehen: Höhe bleibt ' + py + ', draußen', w, ['Höhe ' + z.y.toFixed(3) + ' nach 2 s, draußen']); }
  // Z2
  { const w = []; await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Außentreppe'));
    const hin = await p.evaluate(g => __t.geh(3, g), Math.atan2(-T.n[0], T.n[1])); const drin = await p.evaluate(() => __t.zust());
    if (drin.raum !== KH.id || Math.abs(drin.y - yE) > .01 || drin.ebene !== 1) w.push('nicht hinein: ' + JSON.stringify(drin));
    if (hin.some(q => q[2] < py - .05)) w.push('beim Hineingehen gefallen: ' + Math.min(...hin.map(q => q[2])).toFixed(2));
    const raus = await p.evaluate(g => __t.geh(3, g), Math.atan2(T.n[0], -T.n[1])); const aus = await p.evaluate(() => __t.zust());
    if (aus.raum !== null || Math.abs(aus.y - py) > .01 || !imPoly(aus.x, aus.z, T.podest.p)) w.push('nicht hinaus aufs Podest: ' + JSON.stringify(aus));
    if (raus.some(q => q[2] < py - .05)) w.push('beim Hinausgehen gefallen');
    pr('Z2 durch die Tür hinein (Wohnbereich, Ebene 1) und hinaus (Podest)', w, ['drinnen ' + drin.raum + ' Ebene ' + drin.ebene + ' Höhe ' + drin.y.toFixed(2) + ', draußen auf dem Podest ' + aus.y.toFixed(2)]); }
  // Z3
  { const w = []; let n = 0;
    for (let i = 0; i < 12; i++) { await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Außentreppe')); const log = await p.evaluate(g => __t.geh(4, g), i * Math.PI / 6); n++;
      const tief = Math.min(...log.map(q => q[2])); if (tief < py - .05) w.push('Richtung ' + i * 30 + '°: Höhe ' + tief.toFixed(2)); }
    pr('Z3 vom Podest in 12 Richtungen je 4 s: keiner fällt (nur hinein auf die Empore)', w, [n + ' Richtungen, Höhe nie unter ' + py]); }
  // Z4
  { const w = []; await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Außentreppe'));
    const aussen = await p.evaluate(() => [__innen.dachAus(0), __innen.dachAus(4)]); if (aussen.some(Boolean)) w.push('draußen auf dem Podest blendet das Dach aus');
    await p.evaluate(g => __t.geh(2, g), Math.atan2(-T.n[0], T.n[1]));
    const innen = await p.evaluate(() => [__innen.dachAus(0), __innen.dachAus(4), __innen.schnittHoehe(0, steht)]); if (!innen[0] || !innen[1] || Math.abs(innen[2] - yE - 2.6) > .02) w.push('drinnen an der Tür: ' + JSON.stringify(innen));
    pr('Z4 Ausblenden: draußen auf dem Podest nicht, drinnen an der Tür ab Fußhöhe + 2,6 m (Sicht 1 und 5)', w, ['draußen ' + aussen + ', drinnen ' + innen.map(v => typeof v === 'number' ? v.toFixed(2) : v)]); }
  await b.close(); const n = erg.filter(e => e[1]).length; console.log('ERGEBNIS: ' + n + ' von ' + erg.length + ' Prüfungen grün'); process.exit(n === erg.length ? 0 : 1);
})().catch(e => { console.log('ROT: Absturz (' + e.message + ')'); process.exit(1); });
