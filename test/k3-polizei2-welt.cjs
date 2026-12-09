// THE BLOCK – Ladetest der Probe Polizei II in der Spieldatei (Gamedesign-Lauf 8, 26.11.2026, Auftrag 2026-11-26-0618-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern Polizei II in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/polizei2-probelauf.json);
// fünf Sprungpunkte „Test: Polizei II – …“ in „Neu zum Testen“; am Markt: Waffe + Ware, Fahndung, Streife hierher → Zugriff, Festnahme, Figur an der Wache, Zettel „In Gewahrsam“,
// bis morgen sitzen → frei; am Unterschlupf: rein → drin; am Lackierer: im Auto lackieren → nach 30 Spielminuten andere Farbe. Gegenprobe: gegen die Hauptspieldatei „POLIZEI II fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-polizei2-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/polizei2-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  const knopf = t => p.evaluate(t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === t); if (!k) return false; k.click(); return true; }, t);
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__polizei2 && window.__polizei2())))) f.push('POLIZEI II fehlt in der Seite (window.__polizei2)');
    else {
      const pr = await p.evaluate(() => window.__polizei2().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', JSON.stringify(PL)); if (pr.summe !== PL.summe || pr.festnahme !== 1) f.push('Probelauf Seite ' + JSON.stringify(pr) + ' ≠ Node ' + PL.summe);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Polizei II')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 5 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Polizei II – …“: ' + t.length + ' statt 5');
      const such = s => t.find(x => x[1].includes(s));
      const fest = such('Festnahme'), us = such('Unterschlupf'), la = such('Lackierer');
      if (fest) {
        await p.evaluate(i => { __sprung(i); const X = window.__polizei2(); if (X.P.fahndung.stufe) X.P.ende(); X.W.uhr.stelle(11); __schritt(0.05, 10); }, fest[0]);
        for (const k of ['Waffe + Ware dazu (Platzhalter)', 'Fahndung hier (Platzhalter: Raub gemeldet)', 'Streife hierher (hält 30 m vor dir)']) if (!(await knopf(k))) f.push('Knopf fehlt: ' + k);
        const r = await p.evaluate(() => { const X = window.__polizei2(), Q = X.Q; let zg = false; for (let n = 0; n < 400 && !Q.gewahrsam; n++) { __schritt(0.05, 4); if (X.P.einheiten.some(u => u.zustand === 'zugriff')) zg = true; }
          for (let n = 0; n < 4; n++) __schritt(0.05, 2); window.__polizei2Zeichne(); const z = document.getElementById('p2zettel'), sp = window.__sp, w = D.k3p2.wache;
          return { zugriff: zg, gewahrsam: !!Q.gewahrsam, eingezogen: Q.gewahrsam && Q.gewahrsam.eingezogen, an_wache: Math.hypot(sp.x - w.x, sp.z - w.y), stufe: X.P.fahndung.stufe, zettel: z && z.style.display === 'block' ? z.textContent.slice(0, 200) : null }; });
        console.log('Festnahme:', JSON.stringify(r));
        if (!r.zugriff || !r.gewahrsam || !r.eingezogen || r.eingezogen.waffen !== 1 || r.eingezogen.ware !== 1 || r.an_wache > 2 || r.stufe || !r.zettel || !/In Gewahrsam/.test(r.zettel)) f.push('Festnahme: ' + JSON.stringify(r));
        await p.screenshot({ path: 'polizei2_probe_gewahrsam.png' });
        await knopf('Bis morgen sitzen (vorspulen)'); const fr = await p.evaluate(() => { __schritt(0.05, 4); const X = window.__polizei2(); return { frei: !X.Q.gewahrsam, uhr: X.W.uhr.text(), meldung: X.meldung() }; });
        console.log('Sitzen:', JSON.stringify(fr)); if (!fr.frei || fr.uhr !== '08:00' && !/^08:0/.test(fr.uhr)) f.push('Sitzen: ' + JSON.stringify(fr));
      }
      if (us) {
        const r = await p.evaluate(i => { __sprung(i); const X = window.__polizei2(); __schritt(0.05, 4); const a = X.Q.rein(); __schritt(0.05, 4); const drin = !!X.Q.drin; const b2 = X.Q.raus(); return { a, drin, raus: b2.ok }; }, us[0]);
        console.log('Unterschlupf:', JSON.stringify(r)); if (!r.a.ok || !r.drin || !r.raus) f.push('Unterschlupf: ' + JSON.stringify(r));
      }
      if (la) {
        const r = await p.evaluate(i => { __sprung(i); const X = window.__polizei2(), Q = X.Q; X.W.uhr.stelle(10); if (X.W.uhr.tag % 7 >= 5) X.W.uhr.t += 86400 * (7 - X.W.uhr.tag % 7);
          imAuto = karren[0]; imAuto.v = 0; const f0 = AFARBE.indexOf(karren[0].f); const ge = window.__geld(); ge.g.schoepfe('sp:bar', 200000, 's', 'entwickler'); window.__sp.x = karren[0].x; window.__sp.z = karren[0].z; __schritt(0.05, 4);
          const a = Q.lackieren(); X.W.uhr.t += 1810; __schritt(0.05, 4); const f1 = AFARBE.indexOf(karren[0].f); const r = { a, f0, f1, drin: !!Q.drin }; imAuto = null; return r; }, la[0]);
        console.log('Lackierer:', JSON.stringify(r)); if (!r.a.ok || r.f0 === r.f1 || r.drin) f.push('Lackierer: ' + JSON.stringify(r));
      }
    }
  }
  console.log(f.length ? 'POLIZEI2-WELT: FEHLER ' + JSON.stringify(f) : 'POLIZEI2-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
