// THE BLOCK – Wagenwahl in der Spieldatei (Auftrag 2026-11-18-2050). Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-wagenwahl.cjs [datei]
// Start mit dem Turbo GT; alle 17 Wagen im Entwickler-Menü; je Wagen wählen, „Auto hierher“, 3 s Vollgas – sitzt im Wagen, kein NaN, fährt (über 5 km/h); keine Seitenfehler.
const { chromium } = require('playwright');
const datei = process.argv[2] || '/home/claude/theblock/dist/der-block-karte3.html';
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const fe = []; p.on('pageerror', e => fe.push(e.message));
  await p.goto('file://' + datei); await p.waitForFunction(() => window.__karren && window.__karren.length, null, { timeout: 120000 });
  const r = await p.evaluate(() => { const ids = [...document.querySelectorAll('#wagenwahl option')].map(o => o.value), aus = [];
    const start = window.__karren[0].wagen;
    const iG = D.orte.findIndex(o => o.n === 'Test: Fahren – Gerade'); const K = window.__karren[0];
    for (const id of ids) { window.__wagen(id); if (window.__auto()) window.__einAus(); window.__sprung(iG); window.__schritt(1 / 30, 1);   /* jeder Wagen frisch an der langen Geraden */
      window.__stehtAuf(K.x, K.z); window.__sp.x = K.x + Math.cos(K.b) * (K.B / 2 + 1.4); window.__sp.z = K.z + Math.sin(K.b) * (K.B / 2 + 1.4); window.__einAus();
      const ok = window.__auto() === K && window.__autoHer(); const k = window.__auto(); let v = 0;
      if (k) { window.__taste.KeyW = true; window.__schritt(1 / 30, 90); window.__taste.KeyW = false; v = Math.hypot(k.fz.vx, k.fz.vy) * 3.6; }
      aus.push([id, k && k.n, k && k.L, ok, isFinite(v) ? v.toFixed(0) : 'NaN']); }
    return { start, n: ids.length, aus }; });
  console.log('Start:', r.start, '· Wagen im Menü:', r.n); r.aus.forEach(a => console.log(' ', a.join(' | '))); console.log('Seitenfehler:', fe.length ? fe.join('; ') : 'keine');
  const schlecht = r.aus.filter(a => !a[3] || a[4] === 'NaN' || +a[4] < 5); const ok = r.start === 'sport' && r.n === 17 && !schlecht.length && !fe.length; process.exitCode = ok ? 0 : 1;
  console.log(r.start === 'sport' && r.n === 17 && !schlecht.length && !fe.length ? 'WAGENWAHL: ok' : 'WAGENWAHL: FEHLER ' + schlecht.map(a => a[0]).join(','));
  await b.close(); })();
