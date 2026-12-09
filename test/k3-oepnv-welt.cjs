// THE BLOCK – Ladetest der Probe ÖPNV I in der Spieldatei (Gamedesign-Lauf 9, 26.11.2026, Auftrag 2026-11-26-0929-gamedesign; F20, F58, F64).
// Prüft: lädt ohne Fehler; Kern in der Seite = src/k3/oepnv.js (Text); Linien der Seite = art/karte3/oepnv-daten.json; Fahrplan der Seite (schlankes Spurnetz)
// gleich dem Fahrplan in Node (volles Spurnetz, ±1 Spielsekunde); Probelauf der Seite = Node auf denselben Daten der Seite (Prüfsumme);
// Sprungpunkte „Test: Bus – …“ in „Neu zum Testen“; am Markt: Fahrschein kaufen, „Nächster Bus hierher“, über die Spielschleife (__schritt) laufen lassen, bis der Bus
// am Halt steht (außer Sicht erschienen, gezeichnet, Zettel), dann bis er wieder fährt (mindestens 8 echte s gestanden). Gegenprobe: gegen die Hauptspieldatei „ÖPNV fehlt“.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-oepnv-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
  const OD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/oepnv-daten.json'), 'utf8')), N = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8'));
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/oepnv.js'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=14');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!fs.readFileSync(datei, 'utf8').includes(KERN)) f.push('Kern in der Seite ≠ src/k3/oepnv.js');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__oepnv && window.__oepnv())))) f.push('ÖPNV fehlt in der Seite (window.__oepnv)');
    else {
      // Daten und Fahrplan: Seite gegen Node (F58)
      const s = await p.evaluate(() => { const O = window.__oepnv().O; return { halte: D.k3oe.linien.map(L => L.halte.map(h => h.id).join()), plan: O.linien.map(K => ({ id: K.id, U: K.plan.U, n: K.plan.n, ab: K.plan.ab })), netz: JSON.stringify(D.k3v.netz), od: JSON.stringify(D.k3oe) }; });
      if (s.halte.join('|') !== OD.linien.map(L => L.halte.map(h => h.id).join()).join('|')) f.push('Halte der Seite ≠ oepnv-daten.json');
      const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), V3 = require(path.join(ROOT, 'src/k3/verkehr.js')), OM = require(path.join(ROOT, 'src/k3/oepnv.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js'));
      // gleiche Daten wie die Seite (schlankes Spurnetz, Punkte auf 0,1 m): Fahrplan muss gleich sein; gegen das volle Spurnetz: Umlauf und Zahl der Busse gleich, Abweichung nur gemeldet
      const On = new OM.Oepnv({ verkehr: new V3.Verkehr(JSON.parse(s.netz), {}), daten: OD, v3: V3 }), Ov = new OM.Oepnv({ verkehr: new V3.Verkehr(N, {}), daten: OD, v3: V3 });
      for (const P of s.plan) { const Q = On.linien.find(K => K.id === P.id).plan, Qv = Ov.linien.find(K => K.id === P.id).plan; const d = Math.max(...P.ab.map((x, i) => Math.abs(x - Q.ab[i]))), dv = Math.max(...P.ab.map((x, i) => Math.abs(x - Qv.ab[i])));
        console.log('Fahrplan ' + P.id + ': Seite U ' + P.U + ' n ' + P.n + ' · Node (Daten der Seite) U ' + Q.U + ' n ' + Q.n + ', größte Abweichung ' + d.toFixed(3) + ' · Node (volles Spurnetz) U ' + Qv.U + ' n ' + Qv.n + ', Abweichung ' + dv.toFixed(2) + ' Spielsekunden');
        if (P.U !== Q.U || P.n !== Q.n || d > 0.001) f.push('Fahrplan ' + P.id + ' der Seite ≠ Node auf denselben Daten'); if (P.U !== Qv.U || P.n !== Qv.n) f.push('Fahrplan ' + P.id + ': Umlauf auf dem vollen Spurnetz anders'); }
      const GO = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
      const pr = await p.evaluate(() => { const r = window.__oepnv().probe(); return { summe: r.summe, z: r.z }; });
      const pn = OM.probelauf(K3, V3, OM, G3, JSON.parse(s.netz), JSON.parse(s.od), GO);
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node (Daten der Seite):', pn.summe); if (pr.summe !== pn.summe || !pr.z.erschienen) f.push('Probelauf Seite ' + pr.summe + ' ≠ Node ' + pn.summe + ' oder kein Bus erschienen');
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k]).filter(o => o[1].startsWith('Test: Bus')));
      console.log('Sprungpunkte:', t.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (t.length !== 3 || t.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Bus – …“ fehlen');
      for (const markt of t) {
        const r = await p.evaluate((i) => {
          __sprung(i); __k3().W.uhr.stelle(14, 0); __schritt(0.05, 6); window.__oepnvZeichne();
          const H = window.__oepnv(), O = H.O, h = O.halt_bei(H.W.spieler.x, H.W.spieler.y, 12); if (!h) return { fehler: 'keine Haltestelle am Sprungpunkt' };
          const knopf = t => [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t));
          const s0 = O.scheine; knopf('Fahrschein kaufen').click(); const schein = O.scheine - s0;
          knopf('Nächster Bus hierher').click();
          window.__oeTest = { h, z: [], erschienen: null, an: null, ab: null };
          return { halt: h.id, schein, meldung: H.meldung(), zettel: document.getElementById('ozettel').textContent.slice(0, 160) };
        }, markt[0]);
        if (r.fehler) f.push(markt[1] + ': ' + r.fehler);
        else {
          console.log(markt[1] + ':', JSON.stringify(r)); if (r.schein !== 1) f.push(markt[1] + ': Fahrschein nicht gekauft: ' + r.meldung); if (!/Haltestelle L\d-H/.test(r.zettel)) f.push(markt[1] + ': Zettel fehlt: ' + r.zettel);
          const lauf = (bis) => p.evaluate((bis) => {                     // feste Bilder zu 1/30 s über die Spielschleife (höchstens rund 200 s echte Zeit)
            const H = window.__oepnv(), O = H.O, T = window.__oeTest, i = T.h.i;
            for (let k = 0; k < 30 * 200; k++) {
              __schritt(1 / 30, 1);
              const b = O.busse.find(b => b.linie === T.h.L.id && b.modus === 'nah' && b.a && (b.halt === i || (b.a.ziel === T.h.r)));
              if (b && !T.erschienen) { const q = H.V.lage(b.a); T.erschienen = { bus: b.id, sichtbar: k3sicht(q, H.W.spieler), m: Math.round(Math.hypot(q.x - H.W.spieler.x, q.y - H.W.spieler.y)) }; T.bus = b.id; }
              const B = T.bus && O.busse.find(x => x.id === T.bus);
              if (B && B.halt === i && T.an === null) T.an = H.W.uhr.t;
              if (B && T.an !== null && B.halt === null && T.ab === null) T.ab = H.W.uhr.t;
              if (bis === 'steht' && T.an !== null) break; if (bis === 'faehrt' && T.ab !== null) break;
            }
            return { erschienen: T.erschienen, an: T.an, ab: T.ab, g0: H.gezeichnet() };
          }, bis);
          const a1 = await lauf('steht');
          let gez = 0; try { await p.waitForFunction(() => window.__oepnv().gezeichnet() > 0 && window.__oepnv().schilder() > 0, null, { timeout: 30000 }); gez = 1; } catch (e) { gez = 0; }
          const zettel = await p.evaluate(() => { window.__oepnvZeichne(); return document.getElementById('ozettel').textContent.slice(0, 220); });
          await p.evaluate(() => { const H = window.__oepnv(), B = H.O.busse.find(x => x.id === window.__oeTest.bus); if (B && B.a) { const q = H.V.lage(B.a); __sp.blick = __kam.gier = Math.atan2(q.x - __sp.x, -(q.y - __sp.z)); } });
          await p.waitForTimeout(1500); await p.screenshot({ path: 'oepnv_' + r.halt + '.png' });
          const a2 = await lauf('faehrt');
          console.log(markt[1] + ' – Bus:', JSON.stringify({ erschienen: a1.erschienen, an: a1.an, ab: a2.ab, gestanden_s: a2.ab && a1.an ? (a2.ab - a1.an) / 30 : null, gezeichnet: gez, zettel }));
          if (!a1.erschienen || a1.erschienen.sichtbar || a1.erschienen.m < 100) f.push(markt[1] + ': Bus im Blick oder zu nah erschienen: ' + JSON.stringify(a1.erschienen));
          if (a1.an === null) f.push(markt[1] + ': Bus kam nicht an den Halt'); else if (a2.ab === null) f.push(markt[1] + ': Bus fuhr nicht wieder ab'); else if ((a2.ab - a1.an) / 30 < 8 - 0.1) f.push(markt[1] + ': Bus stand nur ' + ((a2.ab - a1.an) / 30).toFixed(1) + ' s');
          if (!gez) f.push(markt[1] + ': Bus oder Schild nie gezeichnet (Zeichen-Haken)');
          if (!/steht an|fährt/.test(zettel)) f.push(markt[1] + ': Zettel zeigt den Bus nicht: ' + zettel);
          const pz = await p.evaluate(() => window.__oepnv().O.pruefe()); if (pz.halt_rest) f.push('Reste in belegt: ' + JSON.stringify(pz));
        }
      }
    }
  }
  console.log(f.length ? 'OEPNV-WELT: FEHLER ' + JSON.stringify(f) : 'OEPNV-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
