// THE BLOCK – Ladetest der Probe Reaktionen auf Kampf in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1203-ausbau-c; F20, F58, F64, F67, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C4: „KAMPFREAKTION fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; zwei Sprungpunkte „Test: Reaktionen – …“ in „Neu zum Testen“; am Markt: drei Faustschläge = eine Körperverletzung, ein Schuss = eine Tat „Schüsse“,
// beide bei NPC I als Arten bekannt; Knopf „Fahndung auf Stufe 2“ hebt die Stufe; Knopf „Streife hierher“ – die Einheit schießt nach einem Takt, Leben der Probe sinkt oder ein Schuss ist gezählt;
// im Auto nicht; jeder Knopf mit Wirkung (F80); Selbstprüfungen. Runden genau in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-kampfreaktion-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
const SOLL = { takt: 1.5, ab_stufe: 2 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__kampfreaktion && window.__kampfreaktion())))) f.push('KAMPFREAKTION fehlt in der Seite (window.__kampfreaktion)');
    else {
      const tag0 = await p.evaluate(() => Math.floor(window.__kampfreaktion().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k])), rc = t.filter(o => o[1].startsWith('Test: Reaktionen – '));
      console.log('Sprungpunkte:', rc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (rc.length !== 2 || rc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Reaktionen – …“: ' + rc.length + ' statt 2 in „Neu zum Testen“');
      if (rc.length === 2) {
        await p.evaluate(i => __sprung(i), rc[0][0]); await p.waitForTimeout(800);
        const a = await p.evaluate(SOLL => { const X = window.__kampfreaktion(), R = X.R, nk = window.__nahkampf(), sc = window.__schuss(), F = nk.F, Q = nk.Q, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); };
          Q.gewahrsam = null; Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null; nk.L.leben = 100; for (const m of [...F.leute]) F.entferne(m, 'test'); __schritt(1 / 30, 2);
          O.arten = ['koerperverletzung', 'schuesse', 'toetung'].map(a => !!(window.K3.Npc3.ARTEN[a] && window.K3.Polizei3.REGELN.schwere[a]));
          const z0 = Object.assign({}, R.z); nk.K.waehle('faust'); const m = nk.stelle_hin(); m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 100, jaehzorn: 0, gesetz: 50 }; nk.tritt_an(m);
          for (let k = 0; k < 3; k++) { nk.tritt_an(m); knopf('Zuschlagen'); __schritt(1 / 30, 10); } O.kv = R.z.koerperverletzung - z0.koerperverletzung;
          sc.S.gib('pistole'); sc.S.waehle('pistole'); knopf('Schießen'); __schritt(1 / 30, 3); O.sch = R.z.schuesse - z0.schuesse; sc.S.waehle('faust');
          knopf('Entwickler: Fahndung auf Stufe 2'); O.stufe = X.P ? X.P.fahndung.stufe : -1; O.m1 = X.meldung();
          knopf('Entwickler: nächste Streife hierher'); O.m2 = X.meldung(); const ps0 = R.z.polizei_schuesse, l0 = nk.L.leben;
          __schritt(1 / 30, Math.round(SOLL.takt * 30) + 2); O.schuesse = R.z.polizei_schuesse - ps0; O.dl = l0 - nk.L.leben; O.ziel = R.ziel.size;
          imAuto = karren[0]; const ps1 = R.z.polizei_schuesse; __schritt(1 / 30, 3 * Math.round(SOLL.takt * 30)); O.auto = R.z.polizei_schuesse - ps1; imAuto = null;
          window.__kampfreaktionZeichne(); const zl = document.getElementById('krzettel'); O.zettel = zl && zl.style.display === 'block' ? zl.textContent : null;
          knopf('Zettel Reaktionen an/aus'); O.aus = zl.style.display; knopf('Zettel Reaktionen an/aus'); window.__kampfreaktionZeichne(); O.an = zl.style.display;
          knopf('Fahndung beenden'); O.ende = X.P.fahndung.stufe; O.pr = Object.assign({}, R.pruefe(), nk.K.pruefe()); return O; }, SOLL);
        console.log('Markt:', JSON.stringify(a));
        if (a.arten.some(x => !x)) f.push('Arten fehlen in NPC I oder Polizei I: ' + a.arten);
        if (a.kv !== 1) f.push('drei Schläge: ' + a.kv + ' Körperverletzungen'); if (a.sch !== 1) f.push('ein Schuss: ' + a.sch + ' Taten „Schüsse“');
        if (!(a.stufe >= SOLL.ab_stufe) || !/Stufe/.test(a.m1)) f.push('Fahndung: Stufe ' + a.stufe + ' · ' + a.m1);
        if (!/steht/.test(a.m2)) f.push('Streife hierher: ' + a.m2); else if (a.schuesse < 1 || a.ziel < 1) f.push('Streife schießt nicht: ' + JSON.stringify([a.schuesse, a.dl, a.ziel]));
        if (a.auto) f.push('Polizei schießt ins Auto: ' + a.auto);
        if (!a.zettel || !a.zettel.includes('Stufe')) f.push('Zettel: ' + a.zettel); if (a.aus !== 'none' || a.an !== 'block') f.push('Zettel an/aus'); if (a.ende !== 0) f.push('Fahndung beenden: Stufe ' + a.ende);
        const schlecht = Object.entries(a.pr).filter(e => e[1]); if (schlecht.length) f.push('Zähler: ' + JSON.stringify(schlecht));
      }
    }
  }
  console.log(f.length ? 'KAMPFREAKTION-WELT: FEHLER ' + JSON.stringify(f) : 'KAMPFREAKTION-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
