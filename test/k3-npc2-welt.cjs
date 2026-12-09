// THE BLOCK – Ladetest der Probe NPC II in der Spieldatei (Gamedesign-Lauf 6, 26.11.2026, Auftrag 2026-11-26-0019-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern NPC II in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/npc2-probelauf.json);
// Sprungpunkte „Test: Leute II – …“ in „Neu zum Testen“; am Markt machen Ansprechen, Bedrohen und Bestechen aus einem Läufer einen Benannten, der Zettel zeigt ihn;
// am Grün erscheinen um 15 Uhr Benannte (weiße Kästchen). Gegenprobe: gegen die Hauptspieldatei meldet er „NPC2 fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-npc2-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/npc2-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__npc2 && window.__npc2())))) f.push('NPC2 fehlt in der Seite (window.__npc2)');
    else {
      const pr = await p.evaluate(() => window.__npc2().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', PL.summe); if (pr.summe !== PL.summe) f.push('Prüfsumme Seite ' + pr.summe + ' ≠ Node ' + PL.summe);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Leute II')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 2 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Leute II – …“ fehlen (' + t.length + ')');
      const knopf = t => `[...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === ${JSON.stringify(t)}).click()`;
      const markt = t.find(x => x[1].includes('Markt')), gruen = t.find(x => x[1].includes('Grün'));
      if (markt) {
        const r = await p.evaluate(([i, k1, k2, k3]) => { __sprung(i); const X = window.__npc2(); __schritt(0.05, 60);
          const aus = [];
          for (const kn of [k1, k2, k3]) {
            const m = X.F.leute.filter(m => X.F.K[m.e][2] === 'gehweg' && !m.benannt).sort((a, b) => a.nr - b.nr)[0]; if (!m) { aus.push('kein Läufer'); continue; }
            const q = X.F.lage(m); X.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; eval(kn); aus.push(X.meldung());
          }
          window.__npc2Zeichne(); const z = document.getElementById('n2zettel');
          return { aus, befoerdert: X.n2.befoerderte.length, zettel: z && z.style.display === 'block' ? z.textContent.slice(0, 300) : null }; },
          [markt[0], knopf('Ansprechen'), knopf('Bedrohen'), knopf('Bestechen 20 DM')]);
        console.log('Markt:', JSON.stringify(r));
        if (!(r.befoerdert >= 3) || r.aus.some(a => /niemand|kein Läufer/.test(a)) || !r.zettel || !/Leute II \(Probe\)/.test(r.zettel) || !/Gerücht/.test(r.zettel)) f.push('Markt: ' + JSON.stringify(r));
      }
      if (gruen) {
        const g = await p.evaluate(([i, k]) => { __sprung(i); eval(k); const X = window.__npc2(); const e0 = X.n2.z.erschienen; for (let n = 0; n < 400 && X.n2.z.erschienen === e0; n++) __schritt(0.05, 10); __schritt(0.05, 10);
          window.__npc2Zeichne(); return { uhr: X.W.uhr.text(), sicht: X.n2.sicht.size, erschienen: X.n2.z.erschienen - e0, benannte: X.F.leute.filter(m => m.benannt && m.benannt[0] === 'P').length, zettel: document.getElementById('n2zettel').textContent.slice(0, 200) }; }, [gruen[0], knopf('Uhr auf 15:00 (Benannte draußen)')]);
        console.log('Grün:', JSON.stringify(g)); if (!(g.erschienen > 0)) f.push('Grün: kein Benannter erschienen ' + JSON.stringify(g));
        await p.waitForTimeout(3000);
        const gz = await p.evaluate(() => window.__npc2().gezeichnet()); console.log('weiße Kästchen gezeichnet:', gz); if (!(gz > 0)) f.push('keine Kästchen über Benannten gezeichnet');
        await p.screenshot({ path: 'npc2_probe_gruen.png' });
      }
    }
  }
  console.log(f.length ? 'NPC2-WELT: FEHLER ' + JSON.stringify(f) : 'NPC2-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
