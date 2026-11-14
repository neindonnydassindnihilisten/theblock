// THE BLOCK – Karte 3: Bilder von oben an beliebigen Stellen (Bildrunde zum Vergleich vorher/nachher).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/karte3-blick.cjs <datei> <name>:<x>:<z>:<höhe> …   → blick_<name>.png
const { chromium } = require('playwright');
(async () => {
  const [datei, ...stellen] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message));
  await p.goto('file://' + datei);
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 90000 });
  await p.addStyleTag({ content: '#hilfe,#dev,#soll{display:none!important}' });
  for (const s of stellen) {
    const [n, x, z, h] = s.split(':');
    await p.evaluate(([x, z, h]) => { __sp.x = +x; __sp.z = +z; __steht(null); __sp.y = 0; __sicht(0); __kam.hoehe = +h }, [x, z, h]); await p.waitForTimeout(1500);
    await p.screenshot({ path: `blick_${n}.png` });
  }
  console.log(f.length ? 'BLICK: FEHLER ' + JSON.stringify(f) : 'BLICK: ok'); await b.close();
})();
