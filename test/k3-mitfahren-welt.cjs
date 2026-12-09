// THE BLOCK – Ladetest der Probe Mitfahren (ÖPNV II, Teil 9a) in der Spieldatei (Gamedesign-Lauf 10, 26.11.2026, Auftrag 2026-11-26-1223-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern in der Seite = src/k3/mitfahren.js (Text); Probelauf der Seite = Node auf denselben Daten der Seite (Prüfsumme);
// Sprungpunkte „Test: Mitfahren – …“ in „Neu zum Testen“; am Markt: Bus holen, einsteigen über den Knopf, über die Spielschleife (__schritt) mitfahren – die Figur bleibt
// in der Mitte des Busses, der Bus fährt (der Spieler als Hindernis bremst ihn nicht), am nächsten Halt aussteigen (Figur 1,5 m neben dem Schild);
// am Bahnhof: einsteigen, vorspulen bis zur Endstation (Uhr springt, Figur am Ziel, Verkehr füllt sich wieder). Gegenprobe: gegen die Hauptspieldatei „Mitfahren fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-mitfahren-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/mitfahren.js'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=14');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!fs.readFileSync(datei, 'utf8').includes(KERN)) f.push('Kern in der Seite ≠ src/k3/mitfahren.js');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__mitfahren && window.__mitfahren())))) f.push('Mitfahren fehlt in der Seite (window.__mitfahren)');
    else {
      const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), V3 = require(path.join(ROOT, 'src/k3/verkehr.js')), OM = require(path.join(ROOT, 'src/k3/oepnv.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), MM = require(path.join(ROOT, 'src/k3/mitfahren.js'));
      const s = await p.evaluate(() => ({ netz: JSON.stringify(D.k3v.netz), od: JSON.stringify(D.k3oe), go: JSON.stringify(D.k3g) }));
      const pr = await p.evaluate(() => { const r = window.__mitfahren().probe(); return { summe: r.summe, ein: r.ein, vor: r.vor, z: r.z }; });
      const pn = MM.probelauf(K3, V3, OM, G3, MM, JSON.parse(s.netz), JSON.parse(s.od), JSON.parse(s.go));
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node (Daten der Seite):', pn.summe, JSON.stringify(pn.vor));
      if (pr.summe !== pn.summe || !pr.ein || !pr.vor || !pr.vor.ok) f.push('Probelauf Seite ' + pr.summe + ' ≠ Node ' + pn.summe + ' oder nicht eingestiegen/vorgespult');
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Mitfahren')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 2 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Mitfahren – …“ fehlen');
      const knopf = (txt) => p.evaluate((txt) => { const e = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(txt)); if (!e) return 'Knopf fehlt: ' + txt; e.click(); return window.__mitfahren().meldung(); }, txt);
      // bis ein Bus am Halt des Sprungpunkts steht (Bus vorher „hierher“ geholt)
      const warte_bus = () => p.evaluate(() => { const H = window.__mitfahren(), O = H.O, h = O.halt_bei(H.W.spieler.x, H.W.spieler.y, 12); if (!h) return { fehler: 'keine Haltestelle' };
        O.hierher(h.id); for (let k = 0; k < 30 * 200; k++) { __schritt(1 / 30, 1); const b = H.M.bus_am(h); if (b) return { halt: h.id, bus: b.id, t: H.W.uhr.t }; } return { fehler: 'kein Bus kam an ' + h.id }; });
      for (const [i, name] of t) {
        await p.evaluate((i) => { __sprung(i); __k3().W.uhr.stelle(14, 0); __schritt(0.05, 6); }, i);
        const w = await warte_bus(); console.log(name + ' – Bus:', JSON.stringify(w)); if (w.fehler) { f.push(name + ': ' + w.fehler); continue; }
        await p.evaluate(() => { __sp.x = window.__mitfahren().O.halt_bei(__sp.x, __sp.z, 12).sx; __sp.z = window.__mitfahren().O.halt_bei(__sp.x, __sp.z, 12).sy; __schritt(1 / 30, 2); });
        const m1 = await knopf('Einsteigen mit Fahrschein'); console.log('  einsteigen:', m1); if (!/eingestiegen/.test(m1)) { f.push(name + ': nicht eingestiegen: ' + m1); continue; }
        if (/Markt/.test(name)) {
          // echt mitfahren bis zum nächsten Halt: Figur in der Mitte des Busses, Bus fährt
          const r = await p.evaluate(() => { const H = window.__mitfahren(), M = H.M, b = M.fahrt.bus, h0 = b.halt; let max_d = 0, weg = 0, alt = null, an = null;
            for (let k = 0; k < 30 * 200; k++) { __schritt(1 / 30, 1); if (!M.fahrt) break; const q = H.V.koerper(b.a); max_d = Math.max(max_d, Math.hypot(__sp.x - q.x, __sp.z - q.y)); if (alt) weg += Math.hypot(q.x - alt.x, q.y - alt.y); alt = q;
              if (b.halt !== null && b.halt !== h0) { an = b.K.halte[b.halt].id; break; } }
            return { max_d, weg, an, drin: !!M.fahrt }; });
          console.log('  Fahrt:', JSON.stringify(r)); if (r.max_d > 0.6) f.push(name + ': Figur bis ' + r.max_d.toFixed(2) + ' m neben dem Bus'); if (r.weg < 200 || !r.an) f.push(name + ': Bus mit Spieler fuhr nur ' + Math.round(r.weg) + ' m / kam nicht an');
          await p.evaluate(() => { const H = window.__mitfahren(), b = H.M.fahrt && H.M.fahrt.bus; if (b && b.a) { const q = H.V.koerper(b.a); __kam.gier = q.a; } }); await p.waitForTimeout(1200); await p.screenshot({ path: 'mitfahren_im_bus.png' });
          const m2 = await knopf('Aussteigen'); const pos = await p.evaluate(() => { const H = window.__mitfahren(), h = H.O.halt_bei(__sp.x, __sp.z, 12); return h ? { halt: h.id, d: Math.hypot(__sp.x - h.sx, __sp.z - h.sy), drin: !!H.M.fahrt } : null; });
          await p.evaluate(() => __schritt(1 / 30, 30)); const pos2 = await p.evaluate(() => { const H = window.__mitfahren(), h = H.O.halt_bei(__sp.x, __sp.z, 12); return h ? Math.hypot(__sp.x - h.sx, __sp.z - h.sy) : null; });
          console.log('  aussteigen:', m2, JSON.stringify(pos), 'nach 1 s', pos2); if (!pos || pos.drin || Math.abs(pos.d - 1.5) > 0.3 || pos2 === null || Math.abs(pos2 - 1.5) > 0.5) f.push(name + ': Figur nach dem Aussteigen nicht 1,5 m neben dem Schild: ' + JSON.stringify(pos) + ' / ' + pos2);
        } else {
          const t0 = await p.evaluate(() => window.__mitfahren().W.uhr.t);
          const m2 = await knopf('Vorspulen bis zur Endstation');
          await p.evaluate(() => __schritt(1 / 30, 60));
          const r = await p.evaluate(() => { const H = window.__mitfahren(), h = H.O.halt_bei(__sp.x, __sp.z, 12); return { t: H.W.uhr.t, halt: h && h.id, d: h && Math.hypot(__sp.x - h.sx, __sp.z - h.sy), drin: !!H.M.fahrt, autos: H.V.autos.length, rest: H.O.pruefe().halt_rest }; });
          console.log('  vorspulen:', m2, JSON.stringify(r), 'Uhr +' + ((r.t - t0) / 60).toFixed(0) + ' Spielmin'); await p.screenshot({ path: 'mitfahren_vorgespult.png' });
          if (!/vorgespult bis L3-H01/.test(m2) || r.halt !== 'L3-H01' || r.drin || Math.abs(r.d - 1.5) > 0.5 || r.t - t0 < 600) f.push(name + ': Vorspulen nicht an der Endstation L3-H01: ' + m2 + ' ' + JSON.stringify(r));
          if (r.rest) f.push(name + ': Reste in belegt nach dem Vorspulen');
          if (!r.autos) f.push(name + ': nach dem Vorspulen füllt sich der Verkehr nicht');
        }
      }
    }
  }
  console.log(f.length ? 'MITFAHREN-WELT: FEHLER ' + JSON.stringify(f) : 'MITFAHREN-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
