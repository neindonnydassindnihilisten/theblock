// THE BLOCK – Ladetest der Probe Lieferwagen in der Spieldatei (Gamedesign-Lauf 3, 25.11.2026, Auftrag 2026-11-25-1521-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern in der Seite = src/k3/lieferwagen.js (Text); Daten der Seite = wirtschaft.json und Spurnetz (Zahl der Plätze);
// Sprungpunkte „Test: Lieferung – …“ in „Neu zum Testen“; an jedem: Lieferung bestellen, über die Spielschleife des Motors (__schritt) laufen lassen,
// bis der Wagen erschienen ist (außer Sicht), steht (und gezeichnet wird), wieder abfährt; dabei keine Fehler, keine übrig gebliebene Belegung.
// Gegenprobe: gegen die Hauptspieldatei meldet er „Lieferwagen fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-lieferwagen-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const N = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8')), WD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8'));
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/lieferwagen.js'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=7');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!fs.readFileSync(datei, 'utf8').includes(KERN)) f.push('Kern in der Seite ≠ src/k3/lieferwagen.js');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__lieferwagen && window.__lieferwagen())))) f.push('Lieferwagen fehlt in der Seite (window.__lieferwagen)');
    else {
      const n = await p.evaluate(() => [__k3().V.N.parken.length, D.k3w.laeden.length]);
      if (n.join() !== [N.parken.length, WD.laeden.length].join()) f.push('Daten in der Seite ≠ spurnetz.json / wirtschaft.json: ' + n.join()); else console.log('Daten gleich (Plätze / Läden):', n.join(' / '));
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Lieferung')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 2 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Lieferung – …“ fehlen');
      for (const [i, name] of t) {
        // 1. hinspringen, bestellen, laufen lassen bis der Wagen steht (die Seite zeichnet während evaluate nicht – deshalb in Abschnitten)
        const r = await p.evaluate((i) => {
          __sprung(i); __schritt(0.05, 6); window.__wirtschaftZeichne();
          const H = window.__lieferwagen(), L = window.__wirtschaft().hier(); if (!L) return { fehler: 'kein Laden am Sprungpunkt' };
          [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith('Lieferung hierher')).click();
          window.__lwTest = { L, z: [], g: null, erschienen: null };
          return { laden: L.id, art: L.art };
        }, i);
        if (r.fehler) { f.push(name + ': ' + r.fehler); continue; }
        const lauf = (bis) => p.evaluate((bis) => {                     // feste Bilder zu 1/30 s über die Spielschleife, bis Zustand „bis“ erreicht ist (höchstens rund 130 s echte Zeit)
          const H = window.__lieferwagen(), T = window.__lwTest;
          for (let k = 0; k < 2 * 60 * 30 * 2.2; k++) {
            __schritt(1 / 30, 1);
            if (!T.g) { T.g = H.lw.wagen.find(x => x.laden === T.L.id) || null; if (T.g) { const a = T.g.a, q = a ? H.V.lage(a) : H.lw.mitte(T.g); T.erschienen = { zustand: T.g.zustand, sichtbar: k3sicht(q, H.W.spieler), m: Math.round(Math.hypot(q.x - H.W.spieler.x, q.y - H.W.spieler.y)) }; } }
            if (T.g && (!T.z.length || T.z[T.z.length - 1] !== T.g.zustand)) T.z.push(T.g.zustand);
            if (T.g && T.g.zustand === bis) break;
          }
          return { z: T.z.slice(), g0: H.gezeichnetSteht() };
        }, bis);
        const a1 = await lauf('steht');
        let gez = 0; try { await p.waitForFunction((g0) => window.__lieferwagen().gezeichnetSteht() > g0, a1.g0, { timeout: 30000 }); gez = 1; } catch (e) { gez = 0; }
        const zettel = await p.evaluate(() => { window.__lieferwagenZeichne(); return document.getElementById('lzettel').textContent.slice(0, 120); });
        await p.evaluate(() => { const H = window.__lieferwagen(), m = H.lw.stehende().find(x => x.laden === window.__lwTest.L.id); if (m) { __sp.blick = __kam.gier = Math.atan2(m.x - __sp.x, -(m.y - __sp.z)); } });   // zum Wagen schauen (Bild für die eigene Prüfung)
        await p.waitForTimeout(1500); await p.screenshot({ path: 'lieferwagen_' + r.art + '.png' });
        await lauf('fertig');
        const e = await p.evaluate(() => { const H = window.__lieferwagen(), T = window.__lwTest; let rest = 0; for (const v of H.V.belegt.values()) if (v === 'liefer') rest++;
          return { zustaende: T.z, grund: T.g && T.g.grund, erschienen: T.erschienen, rest, pruefe: H.lw.pruefe() }; });
        console.log(name + ':', JSON.stringify(Object.assign(r, e, { gezeichnet: gez, zettel })));
        if (e.zustaende.join() !== 'faehrt,steht,fertig' || e.grund !== 'abgefahren') f.push(name + ': Ablauf ' + e.zustaende.join(' → ') + ' / ' + e.grund + ' statt faehrt → steht → fertig / abgefahren');
        if (!e.erschienen || e.erschienen.sichtbar) f.push(name + ': im Blick erschienen ' + JSON.stringify(e.erschienen));
        if (!gez) f.push(name + ': stehender Wagen nie gezeichnet (Zeichen-Haken)');
        if (!/steht vor dem Laden/.test(zettel)) f.push(name + ': Zettel zeigt nicht „steht vor dem Laden“: ' + zettel);
        if (e.rest || e.pruefe.liefer_belegung) f.push(name + ': Belegung übrig ' + e.rest + ' / ' + JSON.stringify(e.pruefe));
      }
    }
  }
  console.log(f.length ? 'LIEFERWAGEN-WELT: FEHLER ' + JSON.stringify(f) : 'LIEFERWAGEN-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
