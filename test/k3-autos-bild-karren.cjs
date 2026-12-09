// THE BLOCK – F1: fahrbare Wagen als Bild (Auftrag 2026-12-09-0249-f1, Bauzettel docs/plan/bauzettel-autobild-mh.md). Vor dem Bau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-autos-bild-karren.cjs <datei> [--gegenprobe]
//  AF1 jeder fahrbare Wagen (karren) mit Länge 2,5–6,5 m wird als Bild gezeichnet: __autoBild.fahrbar = Zahl dieser Wagen, fahrbarKasten = 0
//  AF2 nach dem Einsteigen und 3 s Fahrt (Kamera hinter der Figur) ist der eigene Wagen weiter ein Bild (fahrbar unverändert, fahrbarKasten = 0)
//  AF3 Draufsicht über dem eigenen Wagen: in der Bildmitte (28 × 28, Dach) ist eine Zeichnung, keine glatte Fläche (mittlere Abweichung vom Median > 3; Kasten = 0).
//      Erst mit/ohne ?autobild=0 verglichen: Ausgangswert war grün durch Verkehr und Parker nebenan und andere Lage (F79), darum jetzt nur das eigene Dach.
//  AF4 Neigung: beim Bremsen aus der Fahrt werden Bild-Ecken des eigenen Wagens geneigt (neigeAB > 0)
//  AF5 keine Seitenfehler; der Verkehr wird weiter als Bild gezeichnet (n > fahrbar)
// --gegenprobe: Seite mit ?autobild=0 – AF1 muss rot werden
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); }, seite = [];
  const oeffne = async (q) => { const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
    await p.goto('file://' + datei + '?uhr=11' + q); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); return p; };
  // Zur ersten Stelle mit einem fahrbaren Wagen (Länge 2,5–6,5 m), Figur 1,8 m daneben; einsteigen über die Taste F des Motors
  const hin = async (p) => p.evaluate(() => { const k = karren.find(k => k.L >= 2.5 && k.L <= 6.5); if (!k) return null;
    __sp.x = k.x + Math.cos(k.b) * 1.8; __sp.z = k.z + Math.sin(k.b) * 1.8; __kam.modus = 1; for (let i = 0; i < 30; i++) __schritt(1 / 30, 1); return karren.indexOf(k); });
  const zaehle = (p) => p.evaluate(() => { const nah = karren.filter(k => k.L >= 2.5 && k.L <= 6.5).length; return { ...window.__autoBild, karren: karren.length, nah }; });
  const p = await oeffne(GEGEN ? '&autobild=0' : '');
  const ki = await hin(p);
  if (ki == null) ok('AF1', false, 'kein fahrbarer Wagen 2,5–6,5 m');
  await p.waitForTimeout(1200); const z1 = await zaehle(p); console.log('vorher', JSON.stringify(z1));
  ok('AF1', z1.fahrbar !== undefined && z1.fahrbar > 0 && !z1.fahrbarKasten, 'fahrbar ' + z1.fahrbar + ', als Kasten ' + z1.fahrbarKasten + ' (Wagen 2,5–6,5 m: ' + z1.nah + ')');
  ok('AF5', z1.n > (z1.fahrbar || 0), 'Verkehr nicht als Bild: n ' + z1.n + ', fahrbar ' + z1.fahrbar);
  // Einsteigen (Taste F wie im Spiel), dann 3 s Gas
  await p.keyboard.down('f'); await p.evaluate(() => { for (let i = 0; i < 4; i++) __schritt(1 / 30, 1); }); await p.keyboard.up('f');
  const drin = await p.evaluate(() => typeof imAuto !== 'undefined' && !!imAuto);
  ok('AF2', drin, 'Einsteigen hat nicht geklappt');
  if (drin) {
    await p.keyboard.down('w'); await p.evaluate(() => { for (let i = 0; i < 90; i++) __schritt(1 / 30, 1); }); await p.keyboard.up('w');
    await p.waitForTimeout(800); const z2 = await zaehle(p); console.log('im Wagen', JSON.stringify(z2));
    ok('AF2', z2.fahrbar > 0 && !z2.fahrbarKasten && z2.eigen === 1, 'im Wagen: fahrbar ' + z2.fahrbar + ', Kasten ' + z2.fahrbarKasten + ', eigener als Bild ' + z2.eigen);
    // Bremsen: Neigung nach vorn
    const v = await p.evaluate(() => Math.abs(imAuto.v || 0)); await p.keyboard.down('s');
    const ne = await p.evaluate(() => { let m = 0; for (let i = 0; i < 20; i++) { __schritt(1 / 30, 1); m = Math.max(m, window.__autoBild.neigeAB || 0); } return m; }); await p.keyboard.up('s');
    await p.waitForTimeout(400); const ne2 = await p.evaluate(() => window.__autoBild.neigeAB || 0);
    console.log('AF4 Tempo', v.toFixed(1), 'geneigte Bild-Ecken', ne, ne2);
    ok('AF4', Math.max(ne, ne2) > 0, 'keine geneigten Bild-Ecken beim Bremsen (Tempo ' + v.toFixed(1) + ')');
  }
  if (drin) {                                                           // AF3: Draufsicht auf den eigenen Wagen, mit und ohne Autobilder
    const bild = async (pp) => { await pp.evaluate(() => { window.__A_weg = K3V.autos; K3V.autos = []; __kam.modus = 0; for (let k = 0; k < 3; k++) __schritt(1 / 30, 1); });   // Verkehr kurz aus: nur der eigene Wagen soll sich unterscheiden (mit Verkehr war der Ausgangswert grün, F79)
      await pp.waitForTimeout(1200); const png = await pp.screenshot({ clip: { x: 420, y: 240, width: 120, height: 120 } }); await pp.evaluate(() => { K3V.autos = window.__A_weg; }); return png; };
    const a = await bild(p);
    const { execFileSync } = require('child_process'), fs = require('fs'); fs.writeFileSync('af_mit.png', a);
    const mad = +execFileSync('python3', ['-c', 'from PIL import Image;import numpy as np;a=np.asarray(Image.open("af_mit.png").convert("L"),float)[46:74,46:74];print(np.median(abs(a-np.median(a))))']).toString();
    console.log('AF3 Streuung auf dem eigenen Dach', mad.toFixed(1));
    ok('AF3', mad > 3, 'Dach des eigenen Wagens ist eine glatte Fläche (Kasten): Streuung ' + mad.toFixed(1));
  }
  ok('AF5', !seite.length, seite.slice(0, 3).join(' | '));
  await br.close();
  let rot = 0; for (const n of ['AF1', 'AF2', 'AF3', 'AF4', 'AF5']) { if (!E[n]) { console.log(n, '–'); continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ')); } else console.log(n, 'ok'); }
  if (GEGEN) { const gut = E.AF1 && E.AF1.length; console.log('GEGENPROBE: ' + (gut ? 'AF1 schlägt an (gewollt)' : 'AF1 schlägt NICHT an')); process.exit(gut ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
