// THE BLOCK – Ladetest der Probe NPC I in der Spieldatei (Gamedesign-Lauf 5, 25.11.2026, Auftrag 2026-11-25-2121-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern NPC I in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/npc-probelauf.json);
// Sprungpunkte „Test: Leute – …“ in „Neu zum Testen“; am Markt löst „Streit hier“ Reaktionen aus, „Gefahr hier“ lässt Leute fliehen, die Kästchen werden gezeichnet und der Zettel erscheint;
// am Kiosk bringt der Überfall (Knopf der Betriebe) eine Zeugenliste. Gegenprobe: gegen die Hauptspieldatei meldet er „NPC fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-npc-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/npc-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__npc && window.__npc())))) f.push('NPC fehlt in der Seite (window.__npc)');
    else {
      const pr = await p.evaluate(() => window.__npc().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', PL.summe); if (pr.summe !== PL.summe) f.push('Prüfsumme Seite ' + pr.summe + ' ≠ Node ' + PL.summe);
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Leute – ')));   // nicht „Test: Leute II – …“ (Lauf 6)
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Leute – …“ fehlen (' + t.length + ')');
      const knopf = t => `[...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === ${JSON.stringify(t)}).click()`;
      const markt = t.find(x => x[1].includes('Markt')), kiosk = t.find(x => x[1].includes('Kiosk'));
      if (markt) {
        const r = await p.evaluate(([i, k1, k2]) => { __sprung(i); const N = window.__npc(); __schritt(0.05, 40);
          // warten, bis zwei Läufer höchstens 12 m entfernt sind (höchstens 900 s, Lauf 6: vorher 300 s – seit den Benannten ist die Stelle seltener belebt): ein Streit braucht Zuschauer
          for (let k = 0; k < 900 && N.F.leute.filter(m => { const q = N.F.lage(m); return Math.hypot(q.x - N.W.spieler.x, q.y - N.W.spieler.y) < 12; }).length < 2; k++) __schritt(0.05, 20);
          const a0 = N.n.z.reaktionen, e0 = N.n.z.ereignisse, nah0 = Math.min(...N.F.leute.map(m => { const q = N.F.lage(m); return Math.hypot(q.x - N.W.spieler.x, q.y - N.W.spieler.y); }));
          eval(k1); __schritt(0.05, 4); const streit = { nah0: +nah0.toFixed(1), ereignisse: N.n.z.ereignisse - e0, reaktionen: N.n.z.reaktionen - a0, wahr: N.n.z.wahrgenommen, laeufer: N.F.leute.length, je: Object.assign({}, N.n.z.je) };
          __schritt(0.05, 200); const a1 = N.n.z.je.fliehen || 0; eval(k2); __schritt(0.05, 4); const flieh = (N.n.z.je.fliehen || 0) - a1;
          window.__npcZeichne(); const z = document.getElementById('nzettel'); return { streit, flieh, aktiv: N.n.r.size, zettel: z && z.style.display === 'block' ? z.textContent.slice(0, 260) : null }; },
          [markt[0], knopf('Streit hier (laut)'), knopf('Gefahr hier (Platzhalter für Schuss/Explosion)')]);
        console.log('Markt:', JSON.stringify(r));
        if (!(r.streit.reaktionen > 0) || !(r.flieh > 0) || !r.zettel || !/Leute \(Probe\)/.test(r.zettel)) f.push('Markt: ' + JSON.stringify(r));
        await p.waitForTimeout(3000);
        const g = await p.evaluate(() => window.__npc().gezeichnet()); console.log('Kästchen gezeichnet:', g); if (!(g > 0)) f.push('keine Kästchen über den Köpfen gezeichnet');
        await p.screenshot({ path: 'npc_probe_markt.png' });
      }
      if (kiosk) {
        const u = await p.evaluate(([i, kn]) => { __sprung(i); const N = window.__npc(), B = window.__betriebe(); N.W.uhr.stelle(14); __schritt(0.05, 600); window.__wirtschaftZeichne();
          // Vorbedingung (F69): mindestens drei Läufer bis 20 m vor dem Laden mit freier Sicht, sonst gibt es keine Zeugen zu prüfen – dann „Fall leer“ (Lauf 8: vorher lief der Fall nach 900 Runden ohne Zuschauer weiter, um 21:21 Uhr)
          // Uhr auf 14 Uhr (belebt; vorher lief die Uhr aus den Fällen davor bis in den Abend)
          const nah = () => N.F.leute.filter(m => { const q = N.F.lage(m); return Math.hypot(q.x - N.W.spieler.x, q.y - N.W.spieler.y) < 20 && N.n.frei(q.x, q.y, N.W.spieler.x, N.W.spieler.y); }).length;
          for (let k = 0; k < 900 && nah() < 3; k++) __schritt(0.05, 2); if (nah() < 3) return { fall_leer: true, nah: nah(), uhr: N.W.uhr.text() };
          eval(kn); const m0 = B.meldung(), L0 = window.__wirtschaft().hier(); for (let k = 0; k < 170; k++) __schritt(0.05, 1); __schritt(0.05, 3);
          const ev = N.n.zeugen.length ? N.n.zeugen[N.n.zeugen.length - 1].ereignis : null, z = N.n.zeugen.filter(q => q.ereignis === ev);
          window.__npcZeichne(); return { m0, laden: L0 && L0.id, uhr: N.W.uhr.text(), ueberfaelle: B.b.z.ueberfaelle, zeugen: z.length, art: z.length ? z[0].art : null, sahen: z.filter(q => q.sah).length, melden: z.filter(q => q.will_melden).length, zettel: document.getElementById('nzettel').textContent.slice(0, 400) }; }, [kiosk[0], knopf('Überfall (7 s hierbleiben)')]);
        console.log('Kiosk:', JSON.stringify(u));
        if (u.fall_leer) f.push('Kiosk: Fall leer (weniger als 3 Läufer bis 20 m mit Sicht) ' + JSON.stringify(u)); else if (!u.ueberfaelle || u.art !== 'ueberfall_laden' || !(u.zeugen > 0) || !/Zeugen/.test(u.zettel)) f.push('Kiosk: ' + JSON.stringify(u));
      }
    }
  }
  console.log(f.length ? 'NPC-WELT: FEHLER ' + JSON.stringify(f) : 'NPC-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
