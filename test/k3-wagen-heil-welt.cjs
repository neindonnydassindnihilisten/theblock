// THE BLOCK – Knopf „Wagen heil (Probe)“ (Auftrag 2026-12-02-1743-aufraeumen, Bauzettel docs/plan/bauzettel-aufraeumen-gesamt.md Abschnitt 3). Vor dem Bau geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-wagen-heil-welt.cjs <datei>
//  H1 im Wagen mit „Schaden −30 % (Probe)“ bis „Totalschaden“: der Wagen steht (fährt in 1 s unter 0,2 m)
//  H2 Knopf „Wagen heil (Probe)“ ist da (im Fenster oder H-Menü), meldet 100 %, der Wagen fährt in 1 s mehr als 1 m
//  H3 die Regel bleibt: danach wieder Schaden bis „Totalschaden“ – der Wagen steht wieder
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--'));
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }); const seite = []; p.on('pageerror', e => seite.push(String(e).slice(0, 160)));
  await p.goto('file://' + datei + '?uhr=11'); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 });
  const r = await p.evaluate(() => {
    const z = [], f = []; if (!window.__schaden || !window.__schaden()) return { z, f: ['keine Schaden-Probe in der Datei'] };
    const S = window.__schaden(), K = __karren[0], T = __taste;
    __sp.x = K.x + Math.cos(K.b) * 2.2; __sp.z = K.z + Math.sin(K.b) * 2.2; if (__auto() !== K) __einAus(); if (__auto() !== K) return { z, f: ['nicht eingestiegen'] };
    const knopf = t => [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t));
    const fahre = () => { const x0 = K.fz.x, y0 = K.fz.y; __schalte(2); for (const k in T) T[k] = 0; T.KeyW = 1; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); T.KeyW = 0; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); return Math.hypot(K.fz.x - x0, K.fz.y - y0); };
    const kaputtMachen = () => { const b = knopf('Schaden −30'); if (!b) return 'Knopf „Schaden −30 %“ fehlt'; for (let i = 0; i < 8 && !/Totalschaden|jetzt 0 %/.test(S.meldung() || ''); i++) b.click(); return S.meldung(); };
    // H1
    const m1 = kaputtMachen(), w1 = fahre(); z.push('H1: ' + m1 + ', fährt ' + w1.toFixed(2) + ' m'); if (!(w1 < 0.2)) f.push('H1: Wagen fährt trotz Totalschaden (' + w1.toFixed(2) + ' m)');
    // H2
    const h = knopf('Wagen heil'); if (!h) f.push('H2: Knopf „Wagen heil (Probe)“ fehlt');
    else { h.click(); const m2 = S.meldung(), w2 = fahre(); z.push('H2: ' + m2 + ', fährt ' + w2.toFixed(2) + ' m'); if (!/100/.test(m2 || '') || !(w2 > 1)) f.push('H2: ' + m2 + ', ' + w2.toFixed(2) + ' m'); }
    // H3
    const m3 = kaputtMachen(), w3 = fahre(); z.push('H3: ' + m3 + ', fährt ' + w3.toFixed(2) + ' m'); if (!(w3 < 0.2)) f.push('H3: Regel Totalschaden greift nicht mehr (' + w3.toFixed(2) + ' m)');
    return { z, f };
  });
  await br.close(); if (seite.length) r.f.push('Seitenfehler: ' + seite.slice(0, 2).join(' | '));
  console.log(r.z.join('\n')); console.log(r.f.length ? 'WAGEN-HEIL: FEHLER ' + JSON.stringify(r.f) : 'WAGEN-HEIL: ok'); process.exit(r.f.length ? 1 : 0);
})();
