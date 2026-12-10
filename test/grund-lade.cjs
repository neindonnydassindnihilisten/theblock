// THE BLOCK – Ladetest der Grundfassung (Auftrag 2026-12-10-1357-systeme-raus): Fehlerausgabe, keine System-Haken, Bilder vom Start in vier Sichten, Nacht, Sprungpunkte „Stadt ansehen“, Karte, Entwickler-Menü.
// Aufruf aus einem Arbeitsordner: node test/grund-lade.cjs <spieldatei> <bildordner>
const { chromium } = require('playwright');
(async () => {
  const datei = process.argv[2]; const aus = process.argv[3]; const f = [];
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  const t0 = Date.now(); await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }) } catch (e) { f.push('lädt nicht in 180 s') }
  console.log('geladen in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  const fe = await p.evaluate(() => window.__fehler || null); if (fe) f.push('__fehler: ' + fe);
  const info = await p.evaluate(() => ({ haus: D.haus.length, orte: D.orte.length, gruppen: [...new Set(D.orte.map(o => o.k))], laternen: !!window.__lichtZeichne,
    hooks: ['__k3','__auto','__spiel','__spielUI','__wirtschaft','__k3leute','__spielZugang','__autoBild','__raster'].filter(k => window[k] !== undefined),
    dev: [...document.querySelectorAll('#devliste summary')].map(s => s.textContent), uhr: window.__uhr && window.__uhr.t, himmelFehler: window.__himmelFehler || null }));
  console.log(JSON.stringify(info));
  const bild = async (n) => { await p.waitForTimeout(2500); await p.screenshot({ path: aus + '/' + n + '.png' }); console.log('Bild', n); };
  await p.evaluate(() => { __uhr.t = 11 * 3600; __sicht(1) }); await bild('01_start_schulter_11uhr');
  await p.evaluate(() => { __sicht(0); __kam.hoehe = 90 }); await bild('02_start_oben');
  await p.evaluate(() => { __sicht(2) }); await bild('03_start_ego');
  await p.evaluate(() => { __sicht(3) }); await bild('04_start_flug');
  // Laufen: 3 s mit W
  const vor = await p.evaluate(() => [__sp.x, __sp.z]); await p.evaluate(() => { __sicht(1); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); __schritt(0.05, 60); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })) });
  const nach = await p.evaluate(() => [__sp.x, __sp.z]); console.log('gelaufen', Math.hypot(nach[0] - vor[0], nach[1] - vor[1]).toFixed(1), 'm in 3 s');
  await p.evaluate(() => { __uhr.t = 22 * 3600 }); await bild('05_nacht_22uhr');
  // Uhr läuft?
  const u0 = await p.evaluate(() => __uhr.t); await p.evaluate(() => __schritt(1, 10)); const u1 = await p.evaluate(() => __uhr.t); console.log('Uhr +', u1 - u0, 's Spielzeit in 10 s');
  await p.evaluate(() => { __uhr.t = 11 * 3600 });
  const orte = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[2] === 'Stadt ansehen'));
  let nr = 6;
  for (const [i, n] of orte.slice(0, 6)) { await p.evaluate(i => { __sprung(i); __sicht(1) }, i); await bild(String(nr++).padStart(2, '0') + '_' + n.replace(/[^A-Za-zäöüß0-9]+/g, '-')); }
  await p.keyboard.press('KeyM'); await bild('20_karte_M'); await p.keyboard.press('KeyM');
  await p.keyboard.press('KeyH'); await bild('21_entwickler_H');
  console.log(f.length ? 'LADETEST: FEHLER ' + JSON.stringify(f) : 'LADETEST: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
