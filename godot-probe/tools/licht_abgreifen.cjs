// Liest Laternen und die Tageslicht-Tabelle (Sonne, Farben je Uhrzeit) aus dem Fundament.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [datei, aus] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 400 } });
  await p.goto('file://' + path.resolve(datei));
  await p.waitForFunction(() => window.__licht && window.__licht().laternen > 0, null, { timeout: 240000 });
  const r = await p.evaluate(() => { const LK = K3.Licht3, tab = [];
    for (let h = 0; h < 24; h += 0.25) tab.push({ h, sonne: LK.sonne(h), farben: LK.farben(h), fenster: LK.fensterAnteil ? LK.fensterAnteil(h) : null });
    const L = window.__licht(); const lat = L.laternenNah(100000).map(q => [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10]);
    return { laternen: lat, tab, stand: { laternen: L.laternen } }; });
  fs.writeFileSync(aus, JSON.stringify(r)); console.log(r.laternen.length, 'Laternen', JSON.stringify(r.tab[48]).slice(0, 600));
  await b.close();
})();
