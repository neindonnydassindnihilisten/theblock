// THE BLOCK – Autos als Bild in der Spielfassung (Auftrag 2026-12-07-0040-nacht). Vor dem Bau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-autos-bild.cjs <datei> [--gegenprobe]
//  AB1 Daten: D.autobild hat die Modelle ost, west, liefer; je Modell ein Bild im Kit (a_<modell>) und Kabine/Haube/Heck als Anteile 0–1
//  AB2 Zeichnen: an drei Verkehrs-Sprungpunkten werden nach 20 s Spielzeit Wagen als Bild gezeichnet (window.__autoBild.n > 0); jeder Kasten im Verkehrsblock
//      ist ein Laster über 6,5 m, ein Zweirad unter 2,5 m oder seit F1 (09.12.) kein Wagen (Marke oder Stand einer Probe: unter 1 m hoch oder unter 1,3 m breit)
//  AB3 Bild sichtbar: in der Draufsicht über einem Bildwagen unterscheidet sich der Bildausschnitt vom Bild ohne Autobilder (?autobild=0) deutlich (mittlere Abweichung > 4)
//  AB4 keine Seitenfehler
// --gegenprobe: Seite mit ?autobild=0 – AB2 muss rot werden
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); }, seite = [];
  const oeffne = async (q) => { const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
    await p.goto('file://' + datei + '?uhr=11' + q); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); return p; };
  const p = await oeffne(GEGEN ? '&autobild=0' : '');
  const d = await p.evaluate(() => ({ m: Object.keys(D.autobild || {}), kit: Object.keys(D.kit || {}).filter(k => k.startsWith('a_')), werte: Object.values(D.autobild || {}).every(m => m.kab[0] > 0 && m.kab[1] <= 1 && m.kab[0] < m.kab[1] && m.haube > 0 && m.haube <= 1 && m.heck > 0 && m.heck <= 1) }));
  ok('AB1', ['ost', 'west', 'liefer'].every(k => d.m.includes(k) && d.kit.includes('a_' + k)) && d.werte, JSON.stringify(d));
  const orte = ['Test: Verkehr – Ampel', 'Test: Verkehr – Vorfahrt', 'Test: Verkehr B – Wagentypen Hafen (Tag)'];
  let erster = null;
  for (const n of orte) {
    const r = await p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return null; b.click();
      for (let k = 0; k < 20 * 30; k++) __schritt(1 / 30, 1); return { ...window.__autoBild }; }, n);
    if (!r) { ok('AB2', false, n + ': Sprungpunkt fehlt'); continue; }
    await p.waitForTimeout(1500); const z = await p.evaluate(() => ({ ...window.__autoBild }));
    ok('AB2', z.n > 0 && z.kasten - z.lang - z.kurz - (z.keinWagen || 0) === 0, n + ': ' + z.n + ' Bilder, ' + z.kasten + ' Kästen (davon ' + z.lang + ' Laster, ' + z.kurz + ' Zweiräder)');
    console.log(n, JSON.stringify(z));
    if (!erster && z.n > 0) erster = n;
  }
  if (!GEGEN && erster) {                                                          // AB3: Draufsicht auf den nächsten Wagen, mit und ohne Autobilder
    const bild = async (pp) => { const pos = await pp.evaluate(() => { const { V } = __k3(); const a = V.autos.find(a => a.l >= 2.5 && a.l <= 6.5); if (!a) return null; const q = V.koerper(a);
        __sp.x = q.x + 0.01; __sp.z = q.y + 0.01; __kam.modus = 0; for (let k = 0; k < 2; k++) __schritt(1 / 30, 1); return [q.x, q.y]; });
      await pp.waitForTimeout(1200); return { pos, png: await pp.screenshot({ clip: { x: 330, y: 150, width: 300, height: 300 } }) }; };
    const a = await bild(p);
    const p2 = await oeffne('&autobild=0'); await p2.evaluate(n => { [...document.querySelectorAll('#devliste button')].find(x => x.title === n).click(); for (let k = 0; k < 20 * 30; k++) __schritt(1 / 30, 1); }, erster);
    const b = await bild(p2);
    const { execFileSync } = require('child_process'), fs = require('fs'); fs.writeFileSync('ab_mit.png', a.png); fs.writeFileSync('ab_ohne.png', b.png);
    const diff = +execFileSync('python3', ['-c', 'import sys;from PIL import Image,ImageChops,ImageStat;a=Image.open("ab_mit.png").convert("L");b=Image.open("ab_ohne.png").convert("L");print(ImageStat.Stat(ImageChops.difference(a,b)).mean[0])']).toString();
    console.log('AB3 Abweichung', diff.toFixed(1), 'Wagen bei', JSON.stringify(a.pos));
    ok('AB3', diff > 4, 'Draufsicht mit/ohne Autobilder kaum verschieden: ' + diff.toFixed(1));
  }
  ok('AB4', !seite.length, seite.slice(0, 3).join(' | '));
  await br.close();
  let rot = 0; for (const n of ['AB1', 'AB2', 'AB3', 'AB4']) { if (!E[n]) { console.log(n, '–'); continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ')); } else console.log(n, 'ok'); }
  if (GEGEN) { const gut = E.AB2 && E.AB2.length; console.log('GEGENPROBE: ' + (gut ? 'AB2 schlägt an (gewollt)' : 'AB2 schlägt NICHT an')); process.exit(gut ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
