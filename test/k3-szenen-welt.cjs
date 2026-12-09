// THE BLOCK – Ladetest der Probe Szenen am Straßenrand in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1446-ausbau-c; F20, F58, F64, F67, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C6: „SZENEN fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; zwei Sprungpunkte „Test: Szenen – …“ in „Neu zum Testen“; am Markt: „Prügelei hier“ – zwei stehen, nach 30 s zu Ende, einer flieht;
// „Handtaschenraub hier“ – Panik, beide fliehen; jeder Knopf mit Wirkung (F80); Selbstprüfungen. Runden genau in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-szenen-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
const SOLL = { dauer: 30 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__szenen && window.__szenen())))) f.push('SZENEN fehlt in der Seite (window.__szenen)');
    else {
      const tag0 = await p.evaluate(() => Math.floor(window.__szenen().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k])), rc = t.filter(o => o[1].startsWith('Test: Szenen – '));
      console.log('Sprungpunkte:', rc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (rc.length !== 2 || rc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Szenen – …“: ' + rc.length + ' statt 2 in „Neu zum Testen“');
      if (rc.length === 2) {
        await p.evaluate(i => __sprung(i), rc[0][0]); await p.waitForTimeout(800);
        const a = await p.evaluate(SOLL => { const X = window.__szenen(), Z = X.Z, nk = window.__nahkampf(), F = nk.F, N = nk.N, O = {};
          const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); };
          nk.Q.gewahrsam = null; nk.Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null; for (const m of [...F.leute]) F.entferne(m, 'test'); __schritt(1 / 30, 2);
          const m1 = nk.stelle_hin(), m2 = F.neu(m1.e, Math.max(0, m1.s - 2), m1.vor); m2.v = m1.v; m2.seite = m1.seite; for (const m of [m1, m2]) m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; N.r.clear(); __schritt(1 / 30, 2);
          O.abstand = Math.hypot(F.lage(m1).x - F.lage(m2).x, F.lage(m1).y - F.lage(m2).y);
          knopf('Entwickler: Prügelei hier'); O.m1 = X.meldung(); O.laeuft = !!Z.szene && Z.szene.art === 'pruegelei';
          __schritt(1 / 30, 30); O.stehen = m1.v === 0 && m2.v === 0; __schritt(1 / 30, Math.round(SOLL.dauer * 30)); O.ende = !Z.szene; O.flieht = [m1, m2].filter(m => { const r = N.r.get(m.nr); return r && r.art === 'fliehen'; }).length;
          for (const m of [m1, m2]) N.r.delete(m.nr); m1.v = m2.v = 0; m2.e = m1.e; m2.vor = m1.vor; m2.s = Math.max(0, m1.s - 2); m2.seite = m1.seite; nk.tritt_an(m1); __schritt(1 / 30, 2);
          m1.npc.gruppe = 'Kriminelle'; knopf('Entwickler: Handtaschenraub hier'); O.m2 = X.meldung(); __schritt(1 / 30, 3); O.raub_flieht = [m1, m2].filter(m => { const r = N.r.get(m.nr); return r && r.art === 'fliehen'; }).length;
          // Fassung 5/6: Anlauf – das Opfer 6 m weiter, der Täter rennt hin (3,5 m/s) und reißt bis 2 m die Tasche weg (oder das Opfer entwischt) – in einem Aufruf (LC4)
          for (const m of [m1, m2]) { N.r.delete(m.nr); } m1.v = m2.v = 0; m2.e = m1.e; m2.vor = m1.vor; m2.s = Math.max(0, m1.s - 6); m2.seite = m1.seite; nk.tritt_an(m1); __schritt(1 / 30, 2); const r0 = Z.z.raube, e0 = Z.z.entwischt + Z.z.unterbrochen;
          O.abstand6 = Math.hypot(F.lage(m1).x - F.lage(m2).x, F.lage(m1).y - F.lage(m2).y); knopf('Entwickler: Handtaschenraub hier'); O.m3 = X.meldung(); __schritt(1 / 30, 3); const ta = Z.szene ? F.leute.find(m => m.nr === Z.szene.t) : null; O.renn = ta ? ta.v : null;
          let k = 0; while (Z.szene && k < 16 * 30) { __schritt(1 / 30, 1); k++; } O.anlauf_s = k / 30; O.anlauf_ende = Z.z.raube > r0 ? 'raub' : (Z.z.entwischt + Z.z.unterbrochen > e0 ? 'ohne' : (Z.szene ? 'läuft' : 'sonst'));
          window.__szenenZeichne(); const zl = document.getElementById('szzettel'); O.zettel = zl && zl.style.display === 'block' ? zl.textContent : null;
          knopf('Zettel Szenen an/aus'); O.aus = zl.style.display; knopf('Zettel Szenen an/aus'); window.__szenenZeichne(); O.an = zl.style.display;
          O.pr = Object.assign({}, Z.pruefe(), nk.K.pruefe()); return O; }, SOLL);
        console.log('Markt:', JSON.stringify(a));
        if (!(a.abstand <= 3)) f.push('gestellte Läufer ' + a.abstand + ' m auseinander');
        if (!a.laeuft || !/Prügelei beginnt/.test(a.m1)) f.push('Prügelei hier: ' + a.m1); else { if (!a.stehen) f.push('die beiden stehen nicht'); if (!a.ende || a.flieht !== 1) f.push('nach 30 s: Ende ' + a.ende + ', fliehen ' + a.flieht); }
        if (!/Handtaschenraub beginnt/.test(a.m2) || a.raub_flieht !== 2) f.push('Raub: ' + a.m2 + ', fliehen ' + a.raub_flieht);
        if (!(a.abstand6 > 2.1) || !/rennt auf Läufer/.test(a.m3 || '') || a.renn !== 3.5 || a.anlauf_ende === 'läuft' || a.anlauf_ende === 'sonst') f.push('Anlauf 6 m: ' + JSON.stringify([a.abstand6, a.m3, a.renn, a.anlauf_s, a.anlauf_ende]));
        if (!a.zettel || !a.zettel.includes('Prügeleien')) f.push('Zettel: ' + a.zettel); if (a.aus !== 'none' || a.an !== 'block') f.push('Zettel an/aus');
        const schlecht = Object.entries(a.pr).filter(e => e[1]); if (schlecht.length) f.push('Zähler: ' + JSON.stringify(schlecht));
      }
    }
  }
  console.log(f.length ? 'SZENEN-WELT: FEHLER ' + JSON.stringify(f) : 'SZENEN-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
