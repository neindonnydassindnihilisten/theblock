// Liest die Geometrie, die der eigene Motor im Fundament baut, unverändert aus (Chromium ohne Grafikkarte).
// Aufruf: node abgreifen.cjs <fundament.html> <ausgabeordner>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [datei, aus] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 400 } });
  p.on('pageerror', e => console.log('Seitenfehler', e.message));
  await p.addInitScript(() => {
    const M = new WeakMap(); window.__pufferDaten = M; const P = WebGL2RenderingContext.prototype; let cur = null;
    const bb = P.bindBuffer; P.bindBuffer = function (t, buf) { if (t === this.ARRAY_BUFFER) cur = buf; return bb.call(this, t, buf); };
    const bd = P.bufferData; P.bufferData = function (t, d, u) { if (t === this.ARRAY_BUFFER && cur && d && d.buffer && u === this.STATIC_DRAW) M.set(cur, d.slice ? d.slice() : d); return bd.call(this, t, d, u); };
  });
  await p.goto('file://' + path.resolve(datei) + '?entwickler=1');
  await p.waitForFunction(() => { try { return typeof koerper !== 'undefined' && koerper && kitG && Object.keys(kitG).length > 0; } catch (e) { return false; } }, null, { timeout: 180000 });
  const namen = await p.evaluate(() => { const o = { boden, formB, markB, spiegelB, koerper }; for (const k in kitG) o['kit_' + k] = kitG[k]; window.__gruppen = o;
    return Object.keys(o).filter(k => o[k]).map(k => [k, o[k].n, !!window.__pufferDaten.get(o[k].b)]); });
  console.log(JSON.stringify(namen));
  const info = {};
  for (const [k, n, ok] of namen) {
    if (!ok) { console.log('fehlt', k); continue; }
    const teile = []; const L = await p.evaluate(k => window.__pufferDaten.get(window.__gruppen[k].b).length, k);
    for (let s = 0; s < L; s += 4000000) {
      const b64 = await p.evaluate(([k, s]) => { const a = window.__pufferDaten.get(window.__gruppen[k].b).subarray(s, s + 4000000); const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let r = ''; for (let i = 0; i < u.length; i += 32768) r += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(r); }, [k, s]);
      teile.push(Buffer.from(b64, 'base64'));
    }
    fs.writeFileSync(path.join(aus, k + '.f32'), Buffer.concat(teile)); info[k] = { ecken: L / 8 };
  }
  // Weitere Werte, die der Motor zur Laufzeit rechnet: Bodenkarte (BF), Laternen, Start
  const extra = await p.evaluate(() => ({ BF: BF ? { w: BF.w, h: BF.h, s: BF.s, k: BF.k } : null, WX, WZ, GW, GH, GS, start: D.start,
    lat: (window.__licht && window.__licht.laternen) || null }));
  info.extra = extra; fs.writeFileSync(path.join(aus, 'info.json'), JSON.stringify(info, null, 1));
  await b.close();
})();
