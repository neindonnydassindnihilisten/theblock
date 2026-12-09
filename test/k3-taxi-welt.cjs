// THE BLOCK – Ladetest der Probe Taxi (ÖPNV II, Teil 9b) in der Spieldatei (Gamedesign-Lauf 11, 26.11.2026, Auftrag 2026-11-26-1523-gamedesign; F20, F58, F64, Regel 12 der Läufe).
// Prüft: lädt ohne Fehler; Kern in der Seite = src/k3/taxi.js (Text); Probelauf der Seite = Node auf denselben Daten der Seite (Prüfsumme);
// drei Sprungpunkte „Test: Taxi – …“ in „Neu zum Testen“; am Stand Bahnhof: einsteigen über den Knopf, über die Spielschleife (__schritt) mitfahren – die Figur bleibt in der
// Mitte des Taxis, das Taxi fährt –, dann vorspulen (Uhr springt, Figur am Ziel, bezahlt); an der Zelle: Taxi rufen, es kommt und hält, einsteigen, vor der Abfahrt aussteigen;
// Winken antwortet. Gegenprobe: gegen die Hauptspieldatei „Taxi fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-taxi-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/taxi.js'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=14');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!fs.readFileSync(datei, 'utf8').includes(KERN)) f.push('Kern in der Seite ≠ src/k3/taxi.js');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__taxi && window.__taxi())))) f.push('Taxi fehlt in der Seite (window.__taxi)');
    else {
      const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), V3 = require(path.join(ROOT, 'src/k3/verkehr.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), TM = require(path.join(ROOT, 'src/k3/taxi.js'));
      const s = await p.evaluate(() => ({ netz: JSON.stringify(D.k3v.netz), od: JSON.stringify(D.k3oe), go: JSON.stringify(D.k3g), tel: JSON.stringify(D.k3p.telefone), vi: JSON.stringify(D.k3v.viertel) }));
      const pr = await p.evaluate(() => { const r = window.__taxi().probe(); return { summe: r.summe, ein: r.ein, los: r.los, vor: r.vor, pf: r.pf }; });
      const pn = TM.probelauf(K3, V3, TM, G3, JSON.parse(s.netz), JSON.parse(s.od), JSON.parse(s.go), JSON.parse(s.tel), JSON.parse(s.vi));
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node (Daten der Seite):', pn.summe, pn.pf);
      if (pr.summe !== pn.summe || !pr.ein || !pr.los || !pr.vor) f.push('Probelauf Seite ' + pr.summe + ' ≠ Node ' + pn.summe + ' oder nicht eingestiegen/losgefahren/vorgespult');
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Taxi')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Taxi – …“ fehlen');
      const knopf = (txt) => p.evaluate((txt) => { const e = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(txt)); if (!e) return 'Knopf fehlt: ' + txt; e.click(); return window.__taxi().meldung(); }, txt);
      const sprung = name => p.evaluate((n) => { const i = D.orte.findIndex(o => o.n === n); __sprung(i); __k3().W.uhr.stelle(14, 0); __schritt(0.05, 6); return i; }, name);
      // ---- Stand am Bahnhof: einsteigen, echt mitfahren, vorspulen ----
      await sprung('Test: Taxi – Stand am Bahnhof');
      const st = await p.evaluate(() => { const H = window.__taxi(), m = H.T.stehende(); if (!m.length) return null; __sp.x = m[0].x + 2; __sp.z = m[0].y; __schritt(1 / 30, 2); return { n: m.length, d: Math.hypot(H.W.spieler.x - m[0].x, H.W.spieler.y - m[0].y) }; });
      console.log('Stand:', JSON.stringify(st)); if (!st || st.n < 2) f.push('am Bahnhof keine zwei stehenden Taxis');
      await p.waitForTimeout(800); await p.screenshot({ path: 'taxi_stand.png' });
      const gz = await p.evaluate(() => window.__taxi().gezeichnet()); if (!gz) f.push('stehende Taxis nicht gezeichnet');
      const m1 = await knopf('Einsteigen (bis 5 m'); console.log('  einsteigen:', m1); if (!/eingestiegen/.test(m1)) f.push('Stand: nicht eingestiegen: ' + m1);
      else {
        await p.evaluate(() => { const w = [...document.querySelectorAll('#devknoepfe select, #uiFenster .ui-inhalt select')].find(x => [...x.options].some(o => o.value === 'V7')); w.value = 'V7'; });
        const m2 = await knopf('Losfahren'); console.log('  losfahren:', m2); if (!/fährt nach/.test(m2)) f.push('Stand: nicht losgefahren: ' + m2);
        const r = await p.evaluate(() => { const H = window.__taxi(), T = H.T, a = T.fahrt && T.fahrt.taxi.a; if (!a) return null; let max_d = 0, weg = 0, alt = null;
          for (let k = 0; k < 30 * 25; k++) { __schritt(1 / 30, 1); if (!T.fahrt || !H.V.autos.includes(a)) break; const q = H.V.koerper(a); max_d = Math.max(max_d, Math.hypot(__sp.x - q.x, __sp.z - q.y)); if (alt) weg += Math.hypot(q.x - alt.x, q.y - alt.y); alt = q; }
          return { max_d, weg, drin: !!T.fahrt, zaehler: T.fahrt && T.fahrt.m }; });
        console.log('  Fahrt 25 s:', JSON.stringify(r)); if (!r || r.max_d > 0.6) f.push('Figur bis ' + (r && r.max_d.toFixed(2)) + ' m neben dem Taxi'); if (!r || r.weg < 60 || !r.drin) f.push('Taxi mit Spieler fuhr nur ' + (r && Math.round(r.weg)) + ' m');
        await p.waitForTimeout(800); await p.screenshot({ path: 'taxi_fahrt.png' });
        const t0 = await p.evaluate(() => __k3().W.uhr.t), b0 = await p.evaluate(() => { const g = window.__geld().g.stand('sp:bar'); return g.s + g.w; });
        const m3 = await knopf('Vorspulen bis zum Ziel'); await p.evaluate(() => __schritt(1 / 30, 30));
        const r2 = await p.evaluate(() => { const H = window.__taxi(), T = H.T, g = window.__geld().g.stand('sp:bar'); const m = T.stehende().map(x => Math.hypot(x.x - __sp.x, x.y - __sp.z)); return { t: H.W.uhr.t, drin: !!T.fahrt, bar: g.s + g.w, taxi_m: Math.min(...m), offen: T.offen_pf, pz: T.pruefe() }; });
        console.log('  vorspulen:', m3, JSON.stringify(r2), 'Uhr +' + ((r2.t - t0) / 60).toFixed(0) + ' Spielmin, bezahlt', (b0 - r2.bar) / 100, 'DM');
        if (!/vorgespult/.test(m3) || r2.drin || r2.t - t0 < 300 || r2.taxi_m > 3) f.push('Vorspulen: ' + m3 + ' ' + JSON.stringify(r2));
        if (b0 - r2.bar <= 0 && !r2.offen) f.push('Vorspulen: nichts bezahlt und nichts offen'); if (r2.pz.marke_falsch) f.push('Marken ≠ stehende Taxis nach dem Vorspulen');
      }
      // ---- Telefonzelle: rufen, Taxi kommt, einsteigen, vor der Abfahrt aussteigen ----
      await sprung('Test: Taxi – Telefonzelle (Taxi rufen)');
      const m4 = await knopf('Taxi rufen'); console.log('  rufen:', m4); if (!/Zentrale angerufen/.test(m4)) f.push('Zelle: nicht angerufen: ' + m4);
      else {
        const r3 = await p.evaluate(() => { const H = window.__taxi(), T = H.T; for (let k = 0; k < 30 * 180; k++) { __schritt(1 / 30, 1); const x = T.taxis.find(q => q.quelle === 'anruf' && q.zustand === 'steht'); if (x) { const pl = T.pid.get(x.platz); return { s: +(k / 30).toFixed(1), d: Math.hypot(pl.x - __sp.x, pl.y - __sp.z), x: pl.x, y: pl.y }; } } return null; });
        console.log('  gerufenes Taxi:', JSON.stringify(r3)); if (!r3) f.push('Zelle: kein Taxi in 180 s'); else if (r3.d > 45) f.push('Zelle: Taxi hält ' + r3.d.toFixed(0) + ' m entfernt');
        if (r3) { await p.evaluate((q) => { __sp.x = q.x + 2; __sp.z = q.y; __schritt(1 / 30, 2); }, r3); const m5 = await knopf('Einsteigen (bis 5 m'); const m6 = await knopf('Aussteigen (Taxi'); console.log('  ', m5, '/', m6);
          if (!/eingestiegen/.test(m5) || !/ausgestiegen/.test(m6)) f.push('Zelle: ein-/aussteigen: ' + m5 + ' / ' + m6); }
      }
      // ---- Straßenrand: Winken antwortet ----
      await sprung('Test: Taxi – Straßenrand (winken)'); await p.evaluate(() => __schritt(1 / 30, 300));
      const m7 = await knopf('Taxi winken'); console.log('  winken:', m7, '· freie Taxis mit Schild:', await p.evaluate(() => window.__taxi().schilder())); if (!/gewunken|geht nicht/.test(m7)) f.push('Winken antwortet nicht: ' + m7);
    }
  }
  console.log(f.length ? 'TAXI-WELT: FEHLER ' + JSON.stringify(f) : 'TAXI-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
