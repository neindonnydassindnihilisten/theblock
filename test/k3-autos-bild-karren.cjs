// THE BLOCK – F1: fahrbare Wagen als Bild (Auftrag 2026-12-09-0249-f1, Bauzettel docs/plan/bauzettel-autobild-mh.md). Vor dem Bau geschrieben, nach dem zweiten Prüfer geschärft.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-autos-bild-karren.cjs <datei> [--gegenprobe]
//  AF1 über den Sprungpunkt „Test: Auto-Bild – einsteigen“: jeder fahrbare Wagen (karren) mit Länge 2,5–6,5 m wird als Bild gezeichnet (fahrbar = Zahl dieser Wagen, fahrbarKasten = 0)
//  AF2 F am Sprungpunkt steigt ein (ohne die Figur zu versetzen); nach 3 s Gas ist der eigene Wagen weiter ein Bild (eigen = 1, fahrbar = Zahl, fahrbarKasten = 0)
//  AF3 Draufsicht über dem eigenen Wagen (Verkehr kurz aus): in der Bildmitte (16 × 16 um die Figur, ohne den schwarzen Figurpunkt) ist eine Zeichnung, keine glatte Fläche
//      (mittlere Abweichung vom Median > 3; ein Kasten gibt 0; 28 × 28 reichte über das Dach hinaus, Gegenprobe war grün). Ein Vergleich mit ?autobild=0 war am alten Stand grün (Verkehr, Parker, andere Lage; F79).
//  AF4 Neigung beim Bremsen (nur Bilder während der Bremsung, Zähler je Bild): Bild-Ecken des eigenen Wagens werden geneigt, und zwar wie neige() im Motor:
//      mittlere Hebung der vorderen Ecken = mittlerer Abstand nach vorn × pa (± 2 cm; Rollen hebt sich links/rechts auf); pa ≠ 0
//  AF5 keine Seitenfehler; der Verkehr wird weiter als Bild gezeichnet (n > fahrbar)
//  AF6 Kästen, die keine Wagen sind (Marke 4,4 × 1,8 × 0,4 m der Polizei-Probe, Marktstand 3,0 × 1,0 × 0,9 m), werden nicht als Autobild gezeichnet; ein Wagen 4,3 × 1,7 × 1,3 m schon
// --gegenprobe: Seite mit ?autobild=0 – AF1, AF2, AF3 und AF4 müssen rot werden
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
const PUNKT = 'Test: Auto-Bild – einsteigen';
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&autobild=0' : '')); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  const da = await p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click();
    __kam.modus = 1; for (let i = 0; i < 30; i++) __schritt(1 / 30, 1); return true; }, PUNKT);
  ok('AF1', da, 'Sprungpunkt fehlt: ' + PUNKT);
  const zaehle = () => p.evaluate(() => ({ ...window.__autoBild, karren: karren.length, nah: karren.filter(k => k.L >= 2.5 && k.L <= 6.5).length }));
  await p.waitForTimeout(1200); const z1 = await zaehle(); console.log('vorher', JSON.stringify(z1));
  ok('AF1', z1.nah > 0 && z1.fahrbar === z1.nah && z1.fahrbarKasten === 0, 'fahrbar ' + z1.fahrbar + ', als Kasten ' + z1.fahrbarKasten + ' (Wagen 2,5–6,5 m: ' + z1.nah + ')');
  ok('AF5', z1.n > (z1.fahrbar || 0), 'Verkehr nicht als Bild: n ' + z1.n + ', fahrbar ' + z1.fahrbar);
  await p.keyboard.down('f'); await p.evaluate(() => { for (let i = 0; i < 4; i++) __schritt(1 / 30, 1); }); await p.keyboard.up('f');
  const drin = await p.evaluate(() => !!imAuto);
  ok('AF2', drin, 'Einsteigen am Sprungpunkt hat nicht geklappt');
  if (drin) {
    await p.keyboard.down('w'); await p.evaluate(() => { for (let i = 0; i < 90; i++) __schritt(1 / 30, 1); }); await p.keyboard.up('w');
    await p.waitForTimeout(800); const z2 = await zaehle(); console.log('im Wagen', JSON.stringify(z2));
    ok('AF2', z2.eigen === 1 && z2.fahrbar === z2.nah && z2.fahrbarKasten === 0, 'im Wagen: fahrbar ' + z2.fahrbar + ' von ' + z2.nah + ', Kasten ' + z2.fahrbarKasten + ', eigener als Bild ' + z2.eigen);
    // AF4: bremsen in Echtzeit (der Motor zeichnet je Bild), Proben je 60 ms
    const v = await p.evaluate(() => Math.abs(imAuto.v || 0)); await p.keyboard.down('s'); const proben = [];
    for (let i = 0; i < 15; i++) { await p.waitForTimeout(60); proben.push(await p.evaluate(() => ({ n: window.__autoBild.neigeAB, v: window.__autoBild.neigeVorn }))); }
    await p.keyboard.up('s');
    const gut = proben.filter(q => q.n > 0 && q.v && q.v.pa !== 0), stimmt = gut.filter(q => Math.abs(q.v.dy - q.v.l * q.v.pa) < 0.02);
    console.log('AF4 Tempo', v.toFixed(1), 'Proben mit Neigung', gut.length, 'davon wie neige()', stimmt.length, JSON.stringify(gut.slice(0, 2)));
    ok('AF4', gut.length > 0 && stimmt.length === gut.length, 'Neigung beim Bremsen: ' + gut.length + ' Proben mit Neigung, ' + stimmt.length + ' wie neige() (Tempo ' + v.toFixed(1) + ')');
    const bild = async () => { await p.evaluate(() => { window.__A_weg = K3V.autos; K3V.autos = []; __kam.modus = 0; for (let k = 0; k < 3; k++) __schritt(1 / 30, 1); });
      await p.waitForTimeout(1200); const png = await p.screenshot({ clip: { x: 420, y: 240, width: 120, height: 120 } }); await p.evaluate(() => { K3V.autos = window.__A_weg; }); return png; };
    const { execFileSync } = require('child_process'), fs = require('fs'); fs.writeFileSync('af_mit.png', await bild());
    const mad = +execFileSync('python3', ['-c', 'from PIL import Image;import numpy as np;a=np.asarray(Image.open("af_mit.png").convert("L"),float)[52:68,52:68];a=a[a>60];print(np.median(abs(a-np.median(a))))']).toString();
    console.log('AF3 Streuung auf dem eigenen Dach', mad.toFixed(1));
    ok('AF3', mad > 3, 'Dach des eigenen Wagens ist eine glatte Fläche (Kasten): Streuung ' + mad.toFixed(1));
  }
  const z6 = await p.evaluate(() => { const A = window.__autoBild, w = KB_AN, r = {}; KB_AN = 1; let n0 = A.n;
    kasten(0, 0, 0, 0, 4.4, 1.8, 0.4, AFARBE[0]); r.marke = A.n - n0; n0 = A.n; kasten(0, 0, 0, 0, 3.0, 1.0, 0.9, AFARBE[0]); r.stand = A.n - n0; n0 = A.n;
    kasten(0, 0, 0, 0, 4.3, 1.7, 1.3, AFARBE[0]); r.wagen = A.n - n0; KB_AN = w; return r; });
  console.log('AF6', JSON.stringify(z6));
  ok('AF6', z6.marke === 0 && z6.stand === 0 && (GEGEN || z6.wagen === 1), 'Marke ' + z6.marke + ', Stand ' + z6.stand + ', Wagen ' + z6.wagen + ' Bild(er)');
  ok('AF5', !seite.length, seite.slice(0, 3).join(' | '));
  await br.close();
  let rot = 0; for (const n of ['AF1', 'AF2', 'AF3', 'AF4', 'AF5', 'AF6']) { if (!E[n]) { console.log(n, '–'); continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ')); } else console.log(n, 'ok'); }
  if (GEGEN) { const soll = ['AF1', 'AF2', 'AF3', 'AF4'], an = soll.filter(n => E[n] && E[n].length);
    console.log('GEGENPROBE: ' + an.length + ' von 4 schlagen an (' + an.join(', ') + ')'); process.exit(an.length === 4 ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
