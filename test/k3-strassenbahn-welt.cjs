// THE BLOCK – Ladetest der Probe Straßenbahn (ÖPNV II, Teil 9c) in der Spieldatei (Gamedesign-Lauf 12, 26.11.2026, Auftrag 2026-11-26-1826-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern in der Seite = src/k3/strassenbahn.js (Text), Daten = art/karte3/tram-daten.json; Probelauf der Seite = Node auf denselben Daten der Seite;
// Sprungpunkte „Test: Straßenbahn – …“ in „Neu zum Testen“; Nordtor: Bahn holen, einsteigen über den Knopf, über die Spielschleife (__schritt) mitfahren bis zum Bahnhof
// (Figur in der Mitte des Wagens, Wagen auf dem Gleis), aussteigen; Endstelle Nord: Gleiswechsel Ankunft → Gegengleis (ein Wagen, gezeichnet); Bahnhof: einsteigen,
// vorspulen bis zur Endstelle. Gegenprobe: gegen die Hauptspieldatei „Straßenbahn fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-strassenbahn-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/strassenbahn.js'), 'utf8'), TD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/tram-daten.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=14');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!fs.readFileSync(datei, 'utf8').includes(KERN)) f.push('Kern in der Seite ≠ src/k3/strassenbahn.js');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__strassenbahn && window.__strassenbahn())))) f.push('Straßenbahn fehlt in der Seite (window.__strassenbahn)');
    else {
      const sd = await p.evaluate(() => JSON.stringify(D.k3sb)); if (sd !== JSON.stringify(TD)) f.push('Daten der Seite ≠ tram-daten.json (F58)');
      const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), V3 = require(path.join(ROOT, 'src/k3/verkehr.js')), OM = require(path.join(ROOT, 'src/k3/oepnv.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), MM = require(path.join(ROOT, 'src/k3/mitfahren.js')), SM = require(path.join(ROOT, 'src/k3/strassenbahn.js'));
      const s = await p.evaluate(() => ({ netz: JSON.stringify(D.k3v.netz), od: JSON.stringify(D.k3oe), go: JSON.stringify(D.k3g) }));
      const pr = await p.evaluate(() => { const r = window.__strassenbahn().probe(); return { summe: r.summe, ein: r.ein, vor: r.vor }; });
      const pn = SM.probelauf(K3, V3, OM, G3, MM, JSON.parse(s.netz), TD, JSON.parse(s.od), JSON.parse(s.go));
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node (Daten der Seite):', pn.summe, JSON.stringify(pn.vor));
      if (pr.summe !== pn.summe || !pr.ein || !pr.vor || !pr.vor.ok) f.push('Probelauf Seite ' + pr.summe + ' ≠ Node ' + pn.summe + ' oder nicht eingestiegen/vorgespult');
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Straßenbahn')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Straßenbahn – …“ fehlen');
      const knopf = (txt) => p.evaluate((txt) => { const e = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(txt)); if (!e) return 'Knopf fehlt: ' + txt; e.click(); return window.__strassenbahn().meldung(); }, txt);
      const GLEIS = new Set(TD.gleis.nord.concat(TD.gleis.sued).map(r => 'S' + r + '_0').concat(TD.linien[0].wege.flat().map(b => 'B' + b)));
      // bis eine Bahn an Halt id steht (vorher „hierher“)
      const warte = (id) => p.evaluate((id) => { const H = window.__strassenbahn(), S = H.S, h = S.halte.get(id); S.hierher(id);
        for (let k = 0; k < 30 * 200; k++) { __schritt(1 / 30, 1); const b = S.busse.find(b => b.modus === 'nah' && b.a && b.halt === h.i && H.V.autos.includes(b.a)); if (b) return { halt: id, bus: b.id, t: H.W.uhr.t, gez: H.gezeichnet() }; } return { fehler: 'keine Bahn kam an ' + id }; }, id);
      for (const [i, name] of t) {
        await p.evaluate((i) => { __sprung(i); __k3().W.uhr.stelle(14, 0); __schritt(0.05, 6); }, i);
        if (/Nordtor/.test(name) || /Bahnhof/.test(name)) {
          const id = /Nordtor/.test(name) ? 'T1-H01' : 'T1-H02', w = await warte(id); console.log(name + ' – Bahn:', JSON.stringify(w)); if (w.fehler) { f.push(name + ': ' + w.fehler); continue; }
          await p.evaluate((id) => { const h = window.__strassenbahn().S.halte.get(id); __sp.x = h.sx; __sp.z = h.sy; __schritt(1 / 30, 2); }, id);
          const m1 = await knopf('Bahn: einsteigen mit Fahrschein'); console.log('  einsteigen:', m1); if (!/eingestiegen/.test(m1)) { f.push(name + ': nicht eingestiegen: ' + m1); continue; }
          if (/Nordtor/.test(name)) {
            const r = await p.evaluate((G) => { const G_ = new Set(G), H = window.__strassenbahn(), M = H.M, b = M.fahrt.bus, h0 = b.halt; let max_d = 0, weg = 0, alt = null, an = null, neben = 0, gez = 0;
              for (let k = 0; k < 30 * 200; k++) { __schritt(1 / 30, 1); if (!M.fahrt) break; const q = H.V.koerper(b.a); max_d = Math.max(max_d, Math.hypot(__sp.x - q.x, __sp.z - q.y)); if (alt) weg += Math.hypot(q.x - alt.x, q.y - alt.y); alt = q; if (!G_.has(b.a.seg)) neben++; gez = Math.max(gez, H.gezeichnet());
                if (b.halt !== null && b.halt !== h0) { an = b.K.halte[b.halt].id; break; } }
              return { max_d, weg, an, neben, gez }; }, [...GLEIS]);
            console.log('  Fahrt:', JSON.stringify(r)); if (r.max_d > 0.6) f.push(name + ': Figur ' + r.max_d.toFixed(2) + ' m neben der Mitte'); if (r.weg < 150 || r.an !== 'T1-H02') f.push(name + ': fuhr ' + Math.round(r.weg) + ' m / kam an ' + r.an); if (r.neben) f.push(name + ': ' + r.neben + '-mal neben dem Gleis'); if (!r.gez) f.push(name + ': Wagen nie gezeichnet');
            await p.waitForTimeout(800); await p.screenshot({ path: 'strassenbahn_mitfahrt.png' });
            const m2 = await knopf('Bahn: aussteigen'); const pos = await p.evaluate(() => { const H = window.__strassenbahn(), h = H.S.halte.get('T1-H02'); return { d: Math.hypot(__sp.x - h.sx, __sp.z - h.sy), drin: !!H.M.fahrt }; });
            console.log('  aussteigen:', m2, JSON.stringify(pos)); if (pos.drin || Math.abs(pos.d - 1.5) > 0.4) f.push(name + ': nach dem Aussteigen ' + JSON.stringify(pos));
          } else {
            const t0 = await p.evaluate(() => window.__strassenbahn().W.uhr.t); const m2 = await knopf('Bahn: vorspulen bis zur Endstelle'); await p.evaluate(() => __schritt(1 / 30, 60));
            const r = await p.evaluate(() => { const H = window.__strassenbahn(), h = H.S.halte.get('T1-H05'); return { t: H.W.uhr.t, d: Math.hypot(__sp.x - h.sx, __sp.z - h.sy), drin: !!H.M.fahrt, rest: H.S.pruefe().halt_rest, autos: H.V.autos.length }; });
            console.log('  vorspulen:', m2, JSON.stringify(r), 'Uhr +' + ((r.t - t0) / 60).toFixed(0) + ' Spielmin'); await p.screenshot({ path: 'strassenbahn_vorgespult.png' });
            if (!/vorgespult bis T1-H05/.test(m2) || r.drin || Math.abs(r.d - 1.5) > 0.5 || r.t - t0 < 300) f.push(name + ': Vorspulen nicht an der Endstelle: ' + m2 + ' ' + JSON.stringify(r));
            if (r.rest) f.push(name + ': Reste in belegt'); if (!r.autos) f.push(name + ': Verkehr füllt sich nicht');
          }
        } else {
          // Endstelle: Ankunft (T1-H05), dann Gleiswechsel auf T1-H06 – ein Wagen, gleiche Kennung
          const w = await warte('T1-H05'); console.log(name + ' – Bahn an der Ankunft:', JSON.stringify(w)); if (w.fehler) { f.push(name + ': ' + w.fehler); continue; }
          const r = await p.evaluate((bus) => { const H = window.__strassenbahn(), S = H.S, h6 = S.halte.get('T1-H06'); let auf = null, mehr = 0;
            for (let k = 0; k < 30 * 30; k++) { __schritt(1 / 30, 1); const W_ = H.V.autos.filter(a => a.typ === 'tram' && a.bus === bus); if (W_.length > 1) mehr++; const b = S.busse.find(x => x.id === bus); if (b.halt === h6.i && auf === null) { auf = { t: H.W.uhr.t, seg: b.a.seg, d: b.a.d }; break; } }
            return { auf, mehr, t: H.W.uhr.t }; }, w.bus);
          console.log('  Gleiswechsel:', JSON.stringify(r), 'nach', r.auf ? ((r.auf.t - w.t) / 30).toFixed(1) + ' s' : '–'); await p.screenshot({ path: 'strassenbahn_endstelle.png' });
          if (!r.auf || r.mehr || r.auf.seg !== 'S' + TD.linien[0].halte[5].r + '_0' || (r.auf.t - w.t) / 30 > 12) f.push(name + ': Gleiswechsel ' + JSON.stringify(r));
        }
      }
    }
  }
  console.log(f.length ? 'STRASSENBAHN-WELT: FEHLER ' + JSON.stringify(f) : 'STRASSENBAHN-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
