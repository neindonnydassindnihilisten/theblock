// THE BLOCK – Ladetest der Probe Geld in der Spieldatei (Gamedesign-Lauf 25.11.2026, Auftrag 2026-11-25-1135-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Geld-Kern in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/geld-probelauf.json, geschrieben von test/k3-geld.cjs);
// die Orte in der Seite sind dieselben wie in art/karte3/geld-orte.json; die Sprungpunkte „Test: Geld – …“ stehen in „Neu zum Testen“; am Automaten der eigenen Bank
// abheben (Knopf), am fremden Gebühr, Anzeige blendet den Betrag ein, P öffnet das Portemonnaie. Schritte über __schritt (F21: ohne Grafikkarte rund 2 Bilder/s).
// Gegenprobe: dieselbe Prüfung gegen die Hauptspieldatei (ohne Geld) muss „FEHLER … Geld fehlt“ melden.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-geld-welt.cjs [datei]   → „GELD-WELT: ok“ oder „GELD-WELT: FEHLER …“
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const ORTE = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 120000 }) } catch (e) { f.push('lädt nicht in 120 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    const da = await p.evaluate(() => !!(window.__geld && window.__geld()));
    if (!da) f.push('Geld fehlt in der Seite (window.__geld)');
    else {
      const pr = await p.evaluate(() => window.__geld().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', PL.summe); if (pr.summe !== PL.summe || pr.fehler) f.push('Prüfsumme Seite ' + pr.summe + ' ≠ Node ' + PL.summe);
      const n = await p.evaluate(() => [D.k3g.automaten.length, D.k3g.verstecke.length, JSON.stringify(D.k3g.automaten.map(a => [a.id, a.x, a.y]))]);
      if (n[0] !== ORTE.automaten.length || n[1] !== ORTE.verstecke.length || n[2] !== JSON.stringify(ORTE.automaten.map(a => [a.id, a.x, a.y]))) f.push('Orte in der Seite ≠ geld-orte.json'); else console.log('Orte gleich wie geld-orte.json:', n[0], 'Automaten,', n[1], 'Verstecke');
      const tests = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Geld')));
      console.log('Sprungpunkte:', tests.map(t => t[1] + ' [' + t[2] + ']').join(' · '));
      if (tests.length !== 3 || tests.some(t => !GR.gruppeOk(t[2]))) f.push('Sprungpunkte „Test: Geld – …“ fehlen oder nicht in „Neu zum Testen“');
      const andereNeu = await p.evaluate(() => D.orte.filter(o => o.k === 'Neu zum Testen' && !/^Test: (Geld|Wirtschaft|Lieferung|Betriebe|Leute|Leute II|Polizei|Polizei II|Bus|Mitfahren|Taxi|Straßenbahn|Gesamt) – /.test(o.n)).length); if (andereNeu && GR.probe) f.push(andereNeu + ' andere Punkte in „Neu zum Testen“');
      // Ablauf am eigenen Automaten
      const lauf = async (name) => {
        const i = tests.find(t => t[1].includes(name))[0];
        return p.evaluate((i) => { __sprung(i); __schritt(0.05, 6); window.__geldZeichne(); const o = document.querySelectorAll('.zettel'); const z = [...o].find(e => e.innerHTML.includes('data-a="ab"') || e.innerHTML.includes('data-a="vin"')); const W = window.__geld().W; return { zettel: z ? z.textContent.slice(0, 120) : null, spieler: [Math.round(W.spieler.x), Math.round(W.spieler.y)] }; }, i);
      };
      const e1 = await lauf('eigene Bank'); console.log('Am eigenen Automaten:', JSON.stringify(e1)); if (!e1.zettel || !e1.zettel.includes('eigene Bank')) f.push('kein Automaten-Zettel am eigenen Automaten');
      const r1 = await p.evaluate(() => { const g = window.__geld().g, k0 = g.stand('sp:konto').s; document.querySelector('button[data-a="ab"][data-b="100"]').click(); const leer = g.stand('sp:konto').s === k0 && g.stand('sp:bar').s === 5000;
        [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === '+500 DM aufs Konto').click();
        window.__geldZeichne(); document.querySelector('button[data-a="ab"][data-b="100"]').click(); return { leer, bar: g.stand('sp:bar').s, konto: g.stand('sp:konto').s, anzeige: window.__geldAnzeige }; });
      console.log('Abheben eigene Bank:', JSON.stringify(r1)); if (!r1.leer || r1.bar !== 15000 || r1.konto !== 40000 || !/\+100,00 DM/.test(r1.anzeige)) f.push('Abheben am eigenen Automaten falsch: ' + JSON.stringify(r1));
      const e2 = await lauf('fremde Bank'); const r2 = await p.evaluate(() => { const g = window.__geld().g; document.querySelector('button[data-a="ab"][data-b="50"]').click(); return { konto: g.stand('sp:konto').s, bar: g.stand('sp:bar').s }; });
      console.log('Am fremden Automaten:', JSON.stringify(e2), JSON.stringify(r2)); if (r2.konto !== 40000 - 5400 || r2.bar !== 20000) f.push('Gebühr am fremden Automaten falsch: ' + JSON.stringify(r2));
      const e3 = await lauf('Versteck'); const r3 = await p.evaluate(() => { const g = window.__geld().g; document.querySelector('button[data-a="vin"]').click(); const v = [...g.verstecke.keys()][0];
        const vor = g.stand('sp:versteck:' + v).w + g.stand('sp:versteck:' + v).s; [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === 'Tod (Bargeld weg)').click(); const nach = g.stand('sp:versteck:' + v).w + g.stand('sp:versteck:' + v).s;
        return { vor, nach, bar: g.stand('sp:bar').s + g.stand('sp:bar').w, pruefe: g.pruefe() }; });
      console.log('Versteck:', JSON.stringify(e3), JSON.stringify(r3)); if (r3.vor !== 20000 || r3.nach !== 20000 || r3.bar !== 0 || Object.values(r3.pruefe).some(x => x)) f.push('Versteck/Tod falsch: ' + JSON.stringify(r3));
      await p.keyboard.press('KeyP'); await p.waitForTimeout(400);
      const pm = await p.evaluate(() => [...document.querySelectorAll('.zettel')].some(e => e.style.display === 'block' && e.textContent.startsWith('Portemonnaie')));
      console.log('Portemonnaie (P):', pm); if (!pm) f.push('Portemonnaie öffnet nicht mit P');
      await p.screenshot({ path: 'geld_probe.png' });
    }
  }
  console.log(f.length ? 'GELD-WELT: FEHLER ' + JSON.stringify(f) : 'GELD-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
