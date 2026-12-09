// THE BLOCK – Strang H, H0 (Auftrag 2026-12-09-0448-h0): Soll der begehbaren Häuser aus dem echten Spiel ziehen (gleiche Daten wie das Spiel, F58).
// Lädt die Hauptfassung, liest window.__raster.koerper (Wände, Achsen, Rollen, Geschosse aus RW in welt3.py), D.tueren, Läden, Haus-Grundrisse
// und schreibt art/karte3/h-innen/soll.json. Aufruf: node tools/karte3/h0_soll.cjs <spieldatei> [<ausgabe>]
const { chromium } = require('playwright'), fs = require('fs');
const datei = process.argv[2], aus = process.argv[3] || 'art/karte3/h-innen/soll.json';
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 640, height: 400 } }); const fehler = []; p.on('pageerror', e => fehler.push(String(e).slice(0, 200)));
  await p.goto('file://' + require('path').resolve(datei) + '?uhr=11', { timeout: 300000 });
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  const s = await p.evaluate(() => {
    const R = window.__raster || { koerper: [] }, Hs = (D.haus || []);
    const hi = {}; for (const h of Hs) hi[h.nr] = h;
    const r2 = v => Math.round(v * 1000) / 1000;
    const haeuser = R.koerper.map(K => { const h = hi[K.nr] || {};
      return { nr: K.nr, haus: K.haus || null, art: K.art, geschosse: K.geschosse, eg: r2(K.eg), og: r2(K.og), z: h.z, u: h.u, hoehe: h.h, p: (h.p || []).map(q => [r2(q[0]), r2(q[1])]),
        tuer: K.tuer || null, laeden: (K.laeden || []).map(l => Object.assign({}, l)),
        waende: K.waende.map(W => ({ i: W.i, laenge: r2(W.laenge), art: W.art, og: W.og, achsen: W.achsen.map(a => ({ c: [r2(a.c[0]), r2(a.c[1])], b: r2(a.b), r: a.r, key: a.key, so: r2(a.so || 0), ge: r2(a.ge || 0), tb: r2(a.tb || 0), st: r2(a.st || 0) })) })) }; });
    return { stand: new Date().toISOString(), modus: R.modus, keys: D.rasterKeys, voll: D.rasterVoll || {}, tueren: D.tueren || [], n_haus: Hs.length, haeuser };
  });
  s.datei = require('path').basename(datei); s.seitenfehler = fehler;
  fs.writeFileSync(aus, JSON.stringify(s)); console.log('Häuser mit Raster', s.haeuser.length, 'HAUS', s.n_haus, 'Türen', s.tueren.length, 'Seitenfehler', fehler.length);
  await br.close();
})().catch(e => { console.error('FEHLER', e); process.exit(1); });
