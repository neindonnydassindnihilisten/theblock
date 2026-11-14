// THE BLOCK – Nahtrunde (Bauzettel „Ufer und Kanten“, 14.11.2026; Lehre 5 aus F32/F33: „Die Bildrunde schaut auf die Nähte“).
// Fotografiert die fünf schlimmsten Stellen jeder Prüfart der Sturzkarte (art/karte2/pruef-sturz.json) – je ein Bild von oben (32 m) auf die Stelle, die Figur steht auf der Stelle.
// Aufruf aus einem Arbeitsordner: node …/test/nahtrunde.cjs [spieldatei] [arten, z. B. ACEFGHI] [je Art, Standard 5]
// Danach: python3 …/tools/nahtrunde_blatt.py <arbeitsordner>  → nahtrunde.png (Blatt mit Beschriftung)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const DATEI = process.argv[2] || path.join(__dirname, '../dist/der-block-welt.html');
const ARTEN = (process.argv[3] || 'ACDEFGHI').split(''); const JE = +(process.argv[4] || 5);
const ST = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte2/pruef-sturz.json'))).ergebnis;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 640, height: 420 } }); p.on('pageerror', e => f.push(e.message));
  await p.goto('file://' + DATEI + '?m=1'); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 });
  await p.addStyleTag({ content: '#hilfe,#dev,#kopf,#ort,#mess,#sicht{opacity:0}' });
  const liste = [];
  for (const a of ARTEN) { const L = (ST[a] && ST[a].liste) || []; for (const s of L.slice(0, JE)) liste.push({ art: a, feld: s.feld, max: s.max_m, punkte: s.punkte }) }
  for (const [k, s] of liste.entries()) {
    await p.evaluate(([fx, fz]) => { const x = (fx + .5) * D.feld, z = (fz + .5) * D.feld; __sicht(0); __sp.x = x; __sp.z = z; __sp.blick = 0; __kam.gier = 0; __kam.hoehe = 32; __steht(null) }, s.feld);
    await p.waitForTimeout(1300); const n = 'naht_' + String(k).padStart(3, '0') + '.png'; await p.screenshot({ path: n }); s.bild = n;
  }
  fs.writeFileSync('nahtrunde.json', JSON.stringify({ datei: DATEI, stellen: liste, fehler: f }, null, 1));
  console.log('Nahtrunde:', liste.length, 'Bilder · Fehler', JSON.stringify(f)); await b.close();
})();
