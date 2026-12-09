// THE BLOCK – Ladetest der Probe Wirtschaft I in der Spieldatei (Gamedesign-Lauf 2, 25.11.2026, Auftrag 2026-11-25-1221-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Wirtschafts-Kern in der Seite rechnet den Probelauf (7 Spieltage) mit derselben Prüfsumme wie Node (art/karte3/wirtschaft-probelauf.json);
// Daten in der Seite = art/karte3/wirtschaft.json; Sprungpunkte „Test: Wirtschaft – …“ in „Neu zum Testen“; vor dem Laden erscheint der Zettel; „Lager leeren“ hebt den
// Preis um 30 %; nach „1 Spieltag vorspulen“ ist geliefert. Gegenprobe: gegen die Hauptspieldatei meldet er „Wirtschaft fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-wirtschaft-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const WD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8')), PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__wirtschaft && window.__wirtschaft())))) f.push('Wirtschaft fehlt in der Seite (window.__wirtschaft)');
    else {
      const pr = await p.evaluate(() => window.__wirtschaft().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', PL.summe); if (pr.summe !== PL.summe || pr.fehler) f.push('Prüfsumme Seite ' + pr.summe + ' ≠ Node ' + PL.summe);
      const n = await p.evaluate(() => [D.k3w.laeden.length, D.k3w.haeuser.length, D.k3w.benannte.length, D.k3w.bewohner]);
      if (n.join() !== [WD.laeden.length, WD.haeuser.length, WD.benannte.length, WD.bewohner].join()) f.push('Daten in der Seite ≠ wirtschaft.json'); else console.log('Daten gleich wie wirtschaft.json:', n.join(' / '));
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Wirtschaft')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Wirtschaft – …“ fehlen');
      for (const [i, name] of t) {
        const r = await p.evaluate((i) => { __sprung(i); __schritt(0.05, 6); window.__wirtschaftZeichne(); const h = window.__wirtschaft().hier(); const z0 = document.getElementById('wzettel'), z = z0 && z0.style.display === 'block' ? z0 : null;
          return { laden: h && h.id, art: h && h.art, zettel: z ? z.textContent.slice(0, 160) : null }; }, i);
        console.log(name + ':', JSON.stringify(r)); if (!r.zettel || !name.toLowerCase().includes(r.art)) f.push(name + ': kein Laden-Zettel oder falscher Laden (' + r.art + ')');
      }
      const m = await p.evaluate(() => { const H = window.__wirtschaft(), L = H.hier(), x = L.ware[0], p0 = H.w.preis(L, 0);
        [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === 'Lager dieses Ladens leeren').click(); const p1 = H.w.preis(L, 0);
        [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === '1 Spieltag vorspulen').click(); for (let k = 0; k < 4; k++) __schritt(0.05, 2);
        H.W.uhr.t += 86400; for (let k = 0; k < 4; k++) __schritt(0.05, 2);
        return { laden: L.id, p0, p1, bestand: x.bestand, soll: x.soll, geliefert: H.w.z.geliefert, pruefe: H.w.pruefe(), geld: H.g.pruefe() }; });
      console.log('Mangel und Lieferung:', JSON.stringify(m));
      if (m.p1 !== Math.round(m.p0 * 1.3) || !(m.bestand > 0) || Object.values(m.pruefe).some(x => x) || Object.values(m.geld).some(x => x)) f.push('Mangel/Lieferung falsch: ' + JSON.stringify(m));
      await p.evaluate(() => { [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === 'Stadt-Kennzahlen').click(); window.__wirtschaftZeichne(); });
      await p.screenshot({ path: 'wirtschaft_probe.png' });
    }
  }
  console.log(f.length ? 'WIRTSCHAFT-WELT: FEHLER ' + JSON.stringify(f) : 'WIRTSCHAFT-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
