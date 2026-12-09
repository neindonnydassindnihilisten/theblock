// THE BLOCK – Ladetest der Probe Wurfwaffen in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 9, 30.11.2026, Auftrag 2026-11-30-0124-ausbau-c; F20, F58, F64, F67, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C9: „WURF fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; zwei Sprungpunkte „Test: Wurfwaffen – …“ in „Neu zum Testen“; am Späti: kaufen (Kasse), werfen auf einen Läufer (Treffer genau beim Aufschlag),
// Schlag mit der Flasche abgelehnt; an der Hafenkneipe: Granate auf einen Läufer (zündet nach 3 s, Tat „Schüsse“), Molli (Feuer, dann aus); Gewicht im Inventar; Zettel; jeder Knopf mit Wirkung (F80);
// Selbstprüfungen; Probelauf gleich wie in Node. Runden in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-wurf-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__wurf && window.__wurf())))) f.push('WURF fehlt in der Seite (window.__wurf)');
    else {
      const tag0 = await p.evaluate(() => Math.floor(window.__wurf().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k])), rc = t.filter(o => o[1].startsWith('Test: Wurfwaffen – '));
      console.log('Sprungpunkte:', rc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (rc.length !== 2 || rc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Wurfwaffen – …“: ' + rc.length + ' statt 2 in „Neu zum Testen“');
      if (rc.length === 2) {
        await p.evaluate(i => __sprung(i), rc[0][0]); await p.waitForTimeout(800);
        const a = await p.evaluate(() => { const Y = window.__wurf(), X = Y.X, W = Y.W, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); return Y.meldung(); };
          Y.Q.gewahrsam = null; Y.Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null;
          const tag = Math.floor(W.uhr.t / 86400); W.uhr.t = tag * 86400 + 12 * 3600;   // 12 Uhr: Späti und Händler offen
          O.zum = knopf('Zum nächsten Späti'); __schritt(1 / 30, 2); O.geld = knopf('200 DM bar dazu');
          const L0 = [...Y.G.t.keys()].filter(k => k.startsWith('kasse:L')).map(k => [k, Y.G.stand(k).s + Y.G.stand(k).w]); O.kauf = knopf('Kaufen: Pfandflasche');
          O.kasse = [...Y.G.t.keys()].filter(k => k.startsWith('kasse:L')).map(k => [k, Y.G.stand(k).s + Y.G.stand(k).w - ((L0.find(x => x[0] === k) || [0, 0])[1])]).filter(x => x[1]);
          O.stueck = X.stueck('flasche'); O.wahl = knopf('Wählen: Pfandflasche');
          O.schlag = Y.K.schlag(); O.hin = knopf('Läufer in 10 m vor dich stellen'); const ziel = X.ziel('flasche'); O.ziel = ziel ? ziel.m.nr : null; O.leben0 = ziel && Y.K.stand(ziel.m) ? Y.K.stand(ziel.m).leben : 100;
          if (ziel) { ziel.m.v = 0; } O.wurf = knopf('Werfen'); __schritt(1 / 30, 25); O.leben1 = ziel && Y.K.stand(ziel.m) ? Y.K.stand(ziel.m).leben : 100;
          window.__wurfZeichne(); const zl = document.getElementById('wfzettel'); O.zettel = zl && zl.style.display === 'block' ? zl.textContent : null;
          knopf('Zettel Wurfwaffen an/aus'); O.aus = zl.style.display; knopf('Zettel Wurfwaffen an/aus'); window.__wurfZeichne(); O.an = zl.style.display;
          O.faust = knopf('Wurfwaffe weg (Faust)'); O.hand = X.hand();
          O.pr = X.pruefe(); return O; });
        console.log('Späti:', JSON.stringify(a).slice(0, 900));
        if (!/du stehst vor L/.test(a.zum)) f.push('zum Späti: ' + a.zum); if (!/gekauft für 1,50 DM/.test(a.kauf) || a.stueck !== 1) f.push('Kauf Pfandflasche: ' + a.kauf + ' (' + a.stueck + ')');
        if (a.kasse.length !== 1 || a.kasse[0][1] !== 150) f.push('Kasse des Spätis: ' + JSON.stringify(a.kasse)); if (!/in der Hand/.test(a.wahl)) f.push('Wahl: ' + a.wahl);
        if (!a.schlag || a.schlag.ok !== false) f.push('Schlag mit der Flasche in der Hand: ' + JSON.stringify(a.schlag)); if (!a.ziel) f.push('kein Ziel nach „Läufer in 10 m“: ' + a.hin);
        if (!/geworfen auf Läufer/.test(a.wurf)) f.push('Wurf: ' + a.wurf); if (a.leben0 - a.leben1 !== 20) f.push('Treffer der Flasche: Leben ' + a.leben0 + ' → ' + a.leben1);
        if (!a.zettel || !/Wurfwaffen \(Probe\)/.test(a.zettel) || !/Pfandflasche 0/.test(a.zettel)) f.push('Zettel: ' + a.zettel); if (a.aus !== 'none' || a.an !== 'block') f.push('Zettel an/aus: ' + a.aus + '/' + a.an);
        if (a.hand !== null || !/Faust/.test(a.faust)) f.push('Faust: ' + a.faust + ' Hand ' + a.hand);
        for (const [k, v] of Object.entries(a.pr)) if (v) f.push('Selbstprüfung Späti ' + k + ' = ' + v);
        await p.evaluate(i => __sprung(i), rc[1][0]); await p.waitForTimeout(800);
        const c = await p.evaluate(() => { const Y = window.__wurf(), X = Y.X, W = Y.W, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); return Y.meldung(); };
          Y.Q.gewahrsam = null; Y.Q.drin = null; const tag = Math.floor(W.uhr.t / 86400); W.uhr.t = tag * 86400 + 12 * 3600;
          O.zum = knopf('Zum nächsten Waffenhändler'); __schritt(1 / 30, 2); knopf('200 DM bar dazu'); O.kauf = knopf('Kaufen: Granate'); O.g0 = Y.I ? Y.I.gewicht() : null; O.ent = knopf('Entwickler: je 4 Stück'); O.g1 = Y.I ? Y.I.gewicht() : null;
          // Lauf 10: mit der Probe Ermittlung (C10) ist die Granate in der Hand verdächtig – Leute reagieren darauf; erst melden lassen, dann das Ziel stellen (es reagiert nicht mehr), damit der Treffer nach 3 s gemessen wird
          O.wahl = knopf('Wählen: Granate'); __schritt(1 / 30, 3); O.hin = knopf('Läufer in 10 m vor dich stellen'); const z = X.ziel('granate'); O.ziel = z ? z.m.nr : null; if (z) { z.m.v = 0; if (Y.N && Y.N.r) Y.N.r.delete(z.m.nr); }
          const ev = []; W.ereignisse.hoere(e => ev.push(e.art)); O.wurf = knopf('Werfen'); __schritt(1 / 30, 89); O.vor = z && Y.K.stand(z.m) ? Y.K.stand(z.m).leben : 100; O.ex0 = X.z.explosionen;
          __schritt(1 / 30, 3); O.nach = z && Y.K.stand(z.m) ? Y.K.stand(z.m).lage : 'steht'; O.ex1 = X.z.explosionen; O.ev = ev.slice();
          O.wm = knopf('Wählen: Molli'); const s = W.spieler; s.blick += 0.9; O.w2 = knopf('Werfen'); __schritt(1 / 30, 45); O.feuer = X.feuer.length; __schritt(1 / 30, 30 * 9); O.feuer2 = X.feuer.length;
          O.probe = JSON.stringify(Y.probe()); O.pr = X.pruefe(); return O; });
        console.log('Hafenkneipe:', JSON.stringify(c).slice(0, 900));
        if (!/du stehst vor L/.test(c.zum)) f.push('zum Händler: ' + c.zum); if (!/Granate gekauft für 150,00 DM/.test(c.kauf)) f.push('Kauf Granate: ' + c.kauf);
        if (c.g0 === null || Math.abs(c.g1 - c.g0 - (4 * 0.9 + 4 * 0.9 + 4 * 0.6)) > 1e-6) f.push('Gewicht im Inventar: ' + c.g0 + ' → ' + c.g1);
        if (!c.ziel) f.push('kein Ziel für die Granate: ' + c.hin); if (!/zündet 3 s nach dem Wurf/.test(c.wurf)) f.push('Wurf Granate: ' + c.wurf);
        if (c.vor !== 100 || c.ex0 !== 0) f.push('Granate vor 3 s: Leben ' + c.vor + ', Explosionen ' + c.ex0); if (c.ex1 !== 1 || c.nach !== 'tot') f.push('Granate nach 3 s: ' + c.nach + ', Explosionen ' + c.ex1);
        for (const art of ['wurf', 'schuss', 'explosion', 'schuesse']) if (!c.ev.includes(art)) f.push('Ereignis ' + art + ' fehlt: ' + c.ev.join(','));
        if (!/Molli geworfen/.test(c.w2) || c.feuer !== 1 || c.feuer2 !== 0) f.push('Molli: ' + c.w2 + ' Feuer ' + c.feuer + ' → ' + c.feuer2);
        const pn = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wurf-probelauf.json'), 'utf8')); if (c.probe !== JSON.stringify(pn)) f.push('Probelauf Seite ' + c.probe + ' ≠ Node ' + JSON.stringify(pn));
        for (const [k, v] of Object.entries(c.pr)) if (v) f.push('Selbstprüfung Hafenkneipe ' + k + ' = ' + v);
      }
    }
  }
  await b.close();
  console.log(f.length ? 'WURF-WELT: FEHLER\n  ' + f.join('\n  ') : 'WURF-WELT: ok'); process.exit(f.length ? 1 : 0);
})();
