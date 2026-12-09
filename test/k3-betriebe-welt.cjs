// THE BLOCK – Ladetest der Probe Betriebe / Wirtschaft II in der Spieldatei (Gamedesign-Lauf 4, 25.11.2026, Auftrag 2026-11-25-1821-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern Betriebe in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/betriebe-probelauf.json);
// Sprungpunkte „Test: Betriebe – …“ in „Neu zum Testen“; vor dem Laden erscheint der Zettel „Betrieb“; Überfall über den Knopf zahlt nach 7 s Schwarzgeld aus;
// Betrieb kaufen über den Knopf; „Pleite erzwingen“ zeigt „ZU VERMIETEN“. Gegenprobe: gegen die Hauptspieldatei meldet er „Betriebe fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-betriebe-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/betriebe-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__betriebe && window.__betriebe())))) f.push('Betriebe fehlt in der Seite (window.__betriebe)');
    else {
      const pr = await p.evaluate(() => window.__betriebe().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', PL.summe); if (pr.summe !== PL.summe || pr.fehler) f.push('Prüfsumme Seite ' + pr.summe + ' ≠ Node ' + PL.summe);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Betriebe')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Betriebe – …“ fehlen');
      const knopf = t => `[...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === ${JSON.stringify(t)}).click()`;
      for (const [i, name] of t) {
        const r = await p.evaluate(([i, kn]) => { __sprung(i); __schritt(0.05, 6); window.__wirtschaftZeichne(); window.__betriebeZeichne(); const H = window.__wirtschaft().hier(), z = document.getElementById('bzettel');
          return { laden: H && H.id, art: H && H.art, zettel: z && z.style.display === 'block' ? z.textContent.slice(0, 200) : null }; }, [i]);
        console.log(name + ':', JSON.stringify(r)); if (!r.zettel) { f.push(name + ': kein Zettel „Betrieb“'); continue; }
        if (name.includes('Kiosk')) {
          const u = await p.evaluate((kn) => { const B = window.__betriebe(), w0 = B.g.stand('sp:bar').w; eval(kn); for (let k = 0; k < 170; k++) __schritt(0.05, 1);
            window.__betriebeZeichne(); return { meldung: B.meldung(), schwarz: B.g.stand('sp:bar').w - w0, ueberfaelle: B.b.z.ueberfaelle, geld: B.g.pruefe() }; }, knopf('Überfall (7 s hierbleiben)'));
          console.log('  Überfall:', JSON.stringify(u)); if (!u.ueberfaelle || !(u.schwarz > 0) || !/Beute/.test(u.meldung) || Object.values(u.geld).some(x => x)) f.push('Überfall über den Knopf: ' + JSON.stringify(u));
        }
        if (name.includes('Kneipe')) {
          const k = await p.evaluate((kn) => { const B = window.__betriebe(), L = window.__wirtschaft().hier(); B.g.schoepfe('sp:bar', 50000000, 's', 'entwickler'); eval(kn); window.__betriebeZeichne();
            return { eigen: B.b.S.get(L.id).eigen, meldung: B.meldung(), zettel: document.getElementById('bzettel').textContent.slice(0, 200) }; }, knopf('Betrieb kaufen'));
          console.log('  Kauf:', JSON.stringify(k)); if (!k.eigen || !/dein Betrieb/.test(k.zettel)) f.push('Kauf über den Knopf: ' + JSON.stringify(k));
        }
        if (name.includes('Supermarkt')) {
          const k = await p.evaluate((kn) => { const B = window.__betriebe(), L = window.__wirtschaft().hier(); eval(kn); window.__betriebeZeichne(); return { stand: B.b.S.get(L.id).stand, zettel: document.getElementById('bzettel').textContent.slice(0, 120) }; }, knopf('Pleite erzwingen'));
          console.log('  Pleite:', JSON.stringify(k)); if (k.stand !== 'leer' || !/ZU VERMIETEN/.test(k.zettel)) f.push('Pleite über den Knopf: ' + JSON.stringify(k));
          await p.screenshot({ path: 'betriebe_probe.png' });
        }
      }
    }
  }
  console.log(f.length ? 'BETRIEBE-WELT: FEHLER ' + JSON.stringify(f) : 'BETRIEBE-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
