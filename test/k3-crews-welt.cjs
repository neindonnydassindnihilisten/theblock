// THE BLOCK – Ladetest der Probe Crews und Reviere in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1315-ausbau-c; F20, F58, F64, F67, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C5: „CREWS fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; zwei Sprungpunkte „Test: Crews – …“ in „Neu zum Testen“, beide im Revier ihrer Crew; an der Meile: ein Mitglied (gestellt) greift bei Respekt −60 an
// und schlägt (Leben sinkt), ein Schlag des Spielers kostet 5 Respekt und gibt der anderen Crew 1; im Auto nicht; jeder Knopf mit Wirkung (F80); Selbstprüfungen. Runden genau in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-crews-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
const SOLL = { takt: 1.2, schaden: 3, schlag: -5, feind: 1 };   // schaden 3 seit Crews Fassung 3 (Lauf 8, 29.11.; vorher 8)
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__crews && window.__crews())))) f.push('CREWS fehlt in der Seite (window.__crews)');
    else {
      const tag0 = await p.evaluate(() => Math.floor(window.__crews().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.x, o.z])), rc = t.filter(o => o[1].startsWith('Test: Crews – '));
      console.log('Sprungpunkte:', rc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (rc.length !== 2 || rc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Crews – …“: ' + rc.length + ' statt 2 in „Neu zum Testen“');
      const rv = await p.evaluate(rc => rc.map(x => window.__crews().C.revier(x[3], x[4])), rc); if (rv[0] !== 'meile' || rv[1] !== 'hafen') f.push('Sprungpunkte nicht im Revier: ' + rv);
      if (rc.length === 2) {
        await p.evaluate(i => __sprung(i), rc[0][0]); await p.waitForTimeout(800);
        const a = await p.evaluate(SOLL => { const X = window.__crews(), C = X.C, nk = window.__nahkampf(), F = nk.F, Q = nk.Q, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); };
          Q.gewahrsam = null; Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null; nk.L.leben = 100; for (const m of [...F.leute]) F.entferne(m, 'test'); __schritt(1 / 30, 2);
          nk.K.waehle('faust'); const m = nk.stelle_hin(); m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; m.v = 0; C.nimm_auf(m, 'meile', false); __schritt(1 / 30, 2);
          O.mitglied = !!C.mitglied(m);
          knopf('Entwickler: Respekt [Crew Meile] auf −60'); O.r1 = C.respekt('meile'); O.m1 = X.meldung();
          knopf('Entwickler: zum nächsten Mitglied'); O.m2 = X.meldung();
          nk.tritt_an(m); const l0 = nk.L.leben; __schritt(1 / 30, Math.round(SOLL.takt * 30) + 4); O.angreifer = C.angreifer.has(m.nr); O.dl = l0 - nk.L.leben;
          knopf('Entwickler: Respekt [Crew Meile] auf 0'); O.r0 = C.respekt('meile');
          const h0 = C.respekt('hafen'), r0 = C.respekt('meile'); nk.tritt_an(m); knopf('Zuschlagen'); __schritt(1 / 30, 3); O.dr = Math.round((C.respekt('meile') - r0) * 100) / 100; O.dh = Math.round((C.respekt('hafen') - h0) * 100) / 100;
          window.__crewsZeichne(); const zl = document.getElementById('crzettel'); O.zettel = zl && zl.style.display === 'block' ? zl.textContent : null;
          knopf('Zettel Crews an/aus'); O.aus = zl.style.display; knopf('Zettel Crews an/aus'); window.__crewsZeichne(); O.an = zl.style.display;
          // zuletzt ins Auto (die Figur fährt mit dem Wagen weg; der Läufer bleibt zurück): Vergeltung läuft, aber kein Schlag ins Auto
          nk.tritt_an(m); __schritt(1 / 30, 2); imAuto = karren[0]; const s0 = C.z.schlaege; __schritt(1 / 30, 3 * Math.round(SOLL.takt * 30)); O.auto = C.z.schlaege - s0; O.auto_angreifer = C.angreifer.size; imAuto = null;
          O.pr = Object.assign({}, C.pruefe(), nk.K.pruefe()); return O; }, SOLL);
        console.log('Meile:', JSON.stringify(a));
        if (!a.mitglied) f.push('Mitglied nicht aufgenommen');
        if (a.r1 !== -60 || !/−60/.test(a.m1)) f.push('Knopf −60: ' + a.r1 + ' · ' + a.m1); if (!/Mitglied \d+ von \[Crew Meile\]/.test(a.m2)) f.push('Knopf zum Mitglied: ' + a.m2);
        if (!a.angreifer || a.dl < SOLL.schaden) f.push('Mitglied greift nicht an: ' + JSON.stringify([a.angreifer, a.dl]));
        if (a.auto || a.auto_angreifer) f.push('Angriff ins Auto: ' + a.auto + ' Schläge, ' + a.auto_angreifer + ' Angreifer');
        if (a.r0 !== 0) f.push('Knopf 0: ' + a.r0); if (!(Math.abs(a.dr - SOLL.schlag) < 0.05) || !(Math.abs(a.dh - SOLL.feind) < 0.05)) f.push('Schlag: Meile ' + a.dr + ', Hafen ' + a.dh);
        if (!a.zettel || !a.zettel.includes('Respekt') || !a.zettel.includes('Revier von [Crew Meile]')) f.push('Zettel: ' + a.zettel); if (a.aus !== 'none' || a.an !== 'block') f.push('Zettel an/aus');
        const schlecht = Object.entries(a.pr).filter(e => e[1]); if (schlecht.length) f.push('Zähler: ' + JSON.stringify(schlecht));
      }
    }
  }
  console.log(f.length ? 'CREWS-WELT: FEHLER ' + JSON.stringify(f) : 'CREWS-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
