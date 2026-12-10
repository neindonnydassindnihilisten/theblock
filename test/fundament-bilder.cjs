// THE BLOCK – Bildrunde zum Fundament (Auftrag 2026-12-10-1832-fundament): vorher an der Grundfassung, nachher an der neuen Spieldatei.
// Bilder: Starttafel, Schulter, oben, Ego, Pause, Entwickler-Menü. Aufruf: node test/fundament-bilder.cjs <spieldatei> <bildordner>
'use strict';
const { chromium } = require('playwright');
(async () => {
  const datei = process.argv[2], aus = process.argv[3], f = [];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } }); p.on('pageerror', e => f.push(e.message));
  await p.goto('file://' + datei + '?uhr=11&entwickler=1');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  const bild = async (n) => { await p.waitForTimeout(2500); await p.screenshot({ path: aus + '/' + n + '.png' }); console.log('Bild', n); };
  await bild('01_start');
  if (await p.evaluate(() => !!document.querySelector('#tafel [data-los="fenster"]'))) await p.click('#tafel [data-los="fenster"]');
  await p.evaluate(() => { __sicht(1); }); await bild('02_schulter');
  await p.evaluate(() => { __sicht(0); __kam.hoehe = 90; }); await bild('03_oben');
  await p.evaluate(() => { __sicht(2); }); await bild('04_ego');
  await p.evaluate(() => { __sicht(1); }); await p.keyboard.press('Escape'); await bild('05_pause');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => { const d = document.getElementById('dev'); if (d.classList.contains('zu')) { if (window.__dev) window.__dev(); else d.classList.remove('zu'); } }); await bild('06_entwickler');
  console.log(f.length ? 'BILDRUNDE: FEHLER ' + JSON.stringify(f) : 'BILDRUNDE: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
