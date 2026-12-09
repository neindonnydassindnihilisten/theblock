// THE BLOCK – Ladetest der Probe Polizei I in der Spieldatei (Gamedesign-Lauf 7, 26.11.2026, Auftrag 2026-11-26-0318-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern Polizei in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/polizei-probelauf.json);
// Sprungpunkte „Test: Polizei – …“ in „Neu zum Testen“; am Kiosk: Überfall → der Laden meldet nach 3 Spielminuten, Stufe 1, eine Streife im Einsatz, Zettel zeigt die Fahndung, Marken gezeichnet;
// an der Zelle am Markt: ein Melder geht hin und meldet. Gegenprobe: gegen die Hauptspieldatei meldet er „POLIZEI fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-polizei-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/polizei-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__polizei && window.__polizei())))) f.push('POLIZEI fehlt in der Seite (window.__polizei)');
    else {
      const pr = await p.evaluate(() => window.__polizei().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', JSON.stringify(PL)); if (pr.summe !== PL.summe) f.push('Prüfsumme Seite ' + pr.summe + ' ≠ Node ' + PL.summe);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Polizei –')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Polizei – …“ fehlen (' + t.length + ')');
      const kiosk = t.find(x => x[1].includes('Kiosk')), zelle = t.find(x => x[1].includes('Telefonzelle'));
      if (kiosk) {
        const r = await p.evaluate(i => { __sprung(i); const X = window.__polizei(), P = X.P; __schritt(0.05, 20);
          const s = { x: X.W.spieler.x, y: X.W.spieler.y }, L = D.k3w.laeden.filter(l => D.k3n.laeden[l.id]).sort((a, b) => Math.hypot(D.k3n.laeden[a.id][0] - s.x, D.k3n.laeden[a.id][1] - s.y) - Math.hypot(D.k3n.laeden[b.id][0] - s.x, D.k3n.laeden[b.id][1] - s.y))[0];
          const m0 = P.meldungen.length; X.W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: L.id } });
          window.__sp.x = s.x + 60; window.__sp.z = s.y + 60;   // die Figur weg (der Motor setzt W.spieler jede Runde aus der Figur)
          for (let n = 0; n < 300 && !P.meldungen.slice(m0).some(m => m.quelle === 'laden'); n++) __schritt(0.05, 4);
          __schritt(0.05, 4); window.__polizeiZeichne(); const z = document.getElementById('pzettel');
          return { meldungen: P.meldungen.slice(m0).map(m => m.quelle), stufe: P.fahndung.stufe, einsatz: P.einheiten.filter(u => u.zustand === 'einsatz').length, melder: P.melder.size, zettel: z && z.style.display === 'block' ? z.textContent.slice(0, 260) : null }; }, kiosk[0]);
        console.log('Kiosk:', JSON.stringify(r));
        if (!r.meldungen.includes('laden') || r.stufe < 1 || r.einsatz < 1 || !r.zettel || !/Stufe 1/.test(r.zettel)) f.push('Kiosk: ' + JSON.stringify(r));
        await p.evaluate(() => [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === 'Streife hierher (hält 30 m vor dir)').click());
        await p.waitForTimeout(2500); const gz = await p.evaluate(() => [window.__polizei().gezeichnet(), window.__polizei().zellen(), window.__polizei().meldung()]); console.log('Marken gezeichnet:', JSON.stringify(gz)); if (!(gz[0] > 0) || !(gz[1] > 0)) f.push('Marken oder Zellen nicht gezeichnet ' + JSON.stringify(gz));
        await p.screenshot({ path: 'polizei_probe_kiosk.png' });
      }
      if (zelle) {
        const z = await p.evaluate(i => { __sprung(i); const X = window.__polizei(), P = X.P; if (P.fahndung.stufe) P.ende(); __schritt(0.05, 40);
          const m = X.F.leute.filter(m => X.F.K[m.e][2] === 'gehweg').sort((a, b) => a.nr - b.nr)[0]; if (!m) return { fehlt: 'kein Läufer' };
          const q = X.F.lage(m), m0 = P.meldungen.length;
          X.W.ereignisse.melde('zeuge_will_melden', { x: q.x, y: q.y, reichweite: 0, dauer: 1800, von: 'npc', daten: { ereignis: null, art: 'raub_passant', nr: m.nr, beschreibung: true } });
          
          let war = false; for (let n = 0; n < 900 && P.meldungen.length === m0; n++) { __schritt(0.05, 4); if (P.melder.has(m.nr)) war = true; }
          return { war, meldung: P.meldungen.slice(m0).map(x => x.quelle), uhr: X.W.uhr.text() }; }, zelle[0]);
        console.log('Zelle:', JSON.stringify(z)); if (!z.war || !z.meldung || !z.meldung.includes('zeuge')) f.push('Zelle: ' + JSON.stringify(z));
      }
    }
  }
  console.log(f.length ? 'POLIZEI-WELT: FEHLER ' + JSON.stringify(f) : 'POLIZEI-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
