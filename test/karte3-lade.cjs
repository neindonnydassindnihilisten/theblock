// THE BLOCK – Karte 3: Ladetest mit Fehlerausgabe (F20) und Bild an jedem Sprungpunkt „Neu zum Testen“ (aus Sicht der Figur und von oben).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/karte3-lade.cjs [datei]   → k3_<nr>_<sicht>.png, Ausgabe „LADETEST: ok“ oder „LADETEST: FEHLER …“
const { chromium } = require('playwright');
(async () => {
  const datei = process.argv[2] || '/home/claude/theblock/dist/der-block-karte3.html';
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 90000 }) } catch (e) { f.push('lädt nicht in 90 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  if (!f.length) {
    await p.addStyleTag({ content: '#hilfe,#dev{display:none}' });
    // Gehtest über jede Brückenplatte (zweiter Prüfer 17:3x: die Teichgrabenbrücke war nicht passierbar): 10 m davor starten, mit W geradeaus, 800 Schritte zu 0,05 s (40 s Gehen) – danach muss die Figur hinter dem Ende sein
    const br = await p.evaluate(() => D.bruecken.map(b => [b.n, b.p[0], b.p[b.p.length - 1]]));
    for (const [n, a, e] of br) {
      for (const seite of [-1, 0, 1]) {
        const ok = await p.evaluate(async ([a, e, seite]) => {
          const dx = e[0] - a[0], dz = e[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, q = seite * 4;
          __sp.x = a[0] - ux * 10 - uz * q; __sp.z = a[1] - uz * 10 + ux * q; __sp.blick = __kam.gier = Math.atan2(ux, -uz); __steht(null); __sp.y = 0;
          window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); __schritt(0.05, 800); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));
          const s = (__sp.x - a[0]) * ux + (__sp.z - a[1]) * uz; return [Math.round(s), Math.round(l)];
        }, [a, e, seite]);
        const durch = ok[0] > ok[1] + 2; console.log('Gehtest Brücke', n, 'Seite', seite, durch ? 'durch' : 'HÄNGT', JSON.stringify(ok)); if (!durch) f.push('Brücke nicht passierbar: ' + n);
      }
    }
    const orte = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]));
    const nurNeu = process.env.ALLE !== '1';                 // Standard: nur „Neu zum Testen“ fotografieren (spart ohne Grafikkarte rund 10 Minuten); ALLE=1 für alle Teststellen
    for (const [i, n, k] of orte) {
      if (!n.startsWith('Test: ') || (nurNeu && k !== 'Neu zum Testen')) continue;                 // alle Teststellen, auch die schon getesteten (Vergleich)
      for (const m of [1, 0]) {
        await p.evaluate(([i, m]) => { __sprung(i); __sicht(m); if (m === 0) { __kam.hoehe = 90 } }, [i, m]); await p.waitForTimeout(1500);
        await p.screenshot({ path: `k3_${String(i).padStart(2, '0')}_${m ? 'schulter' : 'oben'}.png` });
      }
      const info = await p.evaluate((i) => { const o = D.orte[i]; return { y: __hoehe ? __hoehe(o.x, o.z) : null, typ: __typ ? __typ(o.x, o.z) : null } }, i);
      console.log('Sprungpunkt', i, n, JSON.stringify(info));
    }
  }
  // Karte (Taste M) und Soll-Text am Sprungpunkt (14.11., 21:01 / 20:59)
  if (await p.evaluate(() => !!D.karte)) {
    await p.keyboard.press('KeyM'); await p.waitForTimeout(1500); await p.screenshot({ path: 'k3_karte.png' });
    // In der Spielfassung (Spiel-UI, Auftrag 2026-12-03-1618-spiel-ui) öffnet M den Stadtplan #spielKarte statt der Entwicklerkarte #karte – dieselbe Prüfung an der Karte, die M dort öffnet
    const KID = await p.evaluate(() => (window.__spielUI && window.__spielUI()) ? 'spielKarte' : 'karte'), KAUF = KID === 'karte' ? 'flex' : 'block';
    const offen = await p.evaluate(id => document.getElementById(id).style.display, KID); if (offen !== KAUF) f.push('Karte öffnet nicht');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const zu = await p.evaluate(id => document.getElementById(id).style.display, KID); if (zu !== 'none') f.push('Karte schließt nicht');
    const soll = await p.evaluate(() => { const i = D.orte.findIndex(o => o.soll); __sprung(i); const e = document.getElementById('soll'); return e.style.display + '|' + e.textContent.slice(0, 40) });
    console.log('Soll-Text:', soll); if (!soll.startsWith('block')) f.push('Soll-Text fehlt');
  }
  console.log(f.length ? 'LADETEST: FEHLER ' + JSON.stringify(f) : 'LADETEST: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
