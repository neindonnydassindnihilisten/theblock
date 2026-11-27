// THE BLOCK – Ladetest der Probe Leben in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 2, 27.11.2026, Auftrag 2026-11-27-2107-ausbau-c; F20, F58, F64, F67, F75, F80).
// Vor der Probe geschrieben (Ausgangswert gegen die Gamedesign-Probe: „LEBEN fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; Kern Leben in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/leben-probelauf.json);
// drei Sprungpunkte „Test: Leben – …“ in „Neu zum Testen“ (und nichts anderes dort), jeder liegt an seinem Ort der Daten;
// Krankenhaus: Schaden über den Knopf, Behandlung kostet 120 DM bar und füllt das Leben; fern vom Krankenhaus abgelehnt;
// verletzt: die Figur geht in der Bildschleife mit 0,75-fachem Tempo; Sturz aus 12 m: 0,7 s liegen, dann wieder gehen;
// Tod: Bargeld und Inventar weg, Figur am Krankenhaus festgehalten (auch aus dem Auto heraus), Zettel „[Tod]“, die Uhr springt zur Entlassung, danach Leben 100 und wieder gehen;
// Apotheke: Verband +25 für 12 DM in die Kasse, sonntags zu; Imbiss: Essen +10, danach satt; in Gewahrsam kein Schaden (Zustand von Polizei II).
// Jede Station misst die Wirkung ihrer Handlung und einen Gegenwert; „nicht eingetreten“ ist rot (F80).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-leben-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
// Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66)
const SOLL = { behandlung_pf: 12000, verband_pf: 1200, verband_plus: 25, essen_plus: 10, tempo_verletzt: 0.75, liegen_s: 0.7, krankenhaus_s: 6 * 3600, laden_m: 8,
  knopf: { faust: 8, schlaeger: 21, pistole: 25 } };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-probelauf.json'), 'utf8'));
  const LD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  const knopf = t => p.evaluate(t => { const k = [...document.querySelectorAll('#devknoepfe button')].find(b => b.textContent === t); if (!k) return false; k.click(); return true; }, t);
  const druecke = async t => { if (!(await knopf(t))) f.push('Knopf fehlt: ' + t); };
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__leben && window.__leben())))) f.push('LEBEN fehlt in der Seite (window.__leben)');
    else {
      // Hilfen in der Seite: Zustand lesen, gehen (Taste W, feste Rechenschritte – F21), Werktag mittags stellen
      await p.evaluate(() => {
        window.__lt = {
          z: () => { const X = window.__leben(), L = X.L, B = X.G.stand('sp:bar'), I = X.Q ? X.Q.inventar : null, sp = window.__sp; window.__lebenZeichne();
            const zl = document.getElementById('lbzettel');
            return { leben: L.leben, stufe: L.stufe(), kh: !!L.krankenhaus, bis: L.krankenhaus ? L.krankenhaus.bis : 0, bar: B.s + B.w, waffen: I ? I.waffen.length : -1, ware: I ? I.ware : -1, x: sp.x, z: sp.z, t: X.W.uhr.t,
              faktor: L.tempo_faktor(), tode: L.z.tode, entlassen: L.z.entlassen, auto: !!imAuto, meldung: X.meldung(), zettel: zl && zl.style.display === 'block' ? zl.textContent : null }; },
          // n Rechenschritte mit gedrückter Taste W; zurück: gegangene Strecke
          geh: n => { const sp = window.__sp, x0 = sp.x, z0 = sp.z; window.__taste.KeyW = 1; __schritt(1 / 30, n); window.__taste.KeyW = 0; return Math.hypot(sp.x - x0, sp.z - z0); },
          werktag: h => { const X = window.__leben(); X.W.uhr.stelle(h); while (Math.floor(X.W.uhr.t / 86400) % 7 >= 5) X.W.uhr.t += 86400; },
          heil: () => { const L = window.__leben().L; if (L.krankenhaus) { window.__leben().W.uhr.t = L.krankenhaus.bis; __schritt(1 / 30, 4); } L.leben = 100; L.liegt_bis = 0; L.satt_bis = 0; },
          // Knopf in der Seite drücken, ohne dass die Bildschleife dazwischen rechnet (für alles, was auf Runden genau gemessen wird)
          knopf: t => { const k = [...document.querySelectorAll('#devknoepfe button')].find(b => b.textContent === t); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); },
          geld: pf => { const G = window.__leben().G, B = G.stand('sp:bar'); if (B.s + B.w) G.vernichte('sp:bar', B.s + B.w, 'auswaerts', {}); if (pf) G.schoepfe('sp:bar', pf, 's', 'entwickler'); }
        };
      });
      const tag0 = await p.evaluate(() => Math.floor(window.__leben().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      // (1) Probelauf: Seite = Node
      const pr = await p.evaluate(() => window.__leben().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', JSON.stringify(PL)); if (pr.summe !== PL.summe || pr.tode !== 1 || pr.entlassen !== 1) f.push('Probelauf Seite ' + JSON.stringify(pr) + ' ≠ Node ' + PL.summe);
      // (2) Sprungpunkte: drei, in „Neu zum Testen“, sonst nichts dort; jeder an seinem Ort (F64)
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.x, o.z]));
      const neu = t.filter(o => o[2] === 'Neu zum Testen'), lb = t.filter(o => o[1].startsWith('Test: Leben – '));
      console.log('Sprungpunkte:', lb.map(x => x[1] + ' [' + x[2] + ']').join(' · '));
      if (lb.length !== 3 || lb.some(x => x[2] !== 'Neu zum Testen')) f.push('Sprungpunkte „Test: Leben – …“: ' + lb.length + ' statt 3 in „Neu zum Testen“');
      if (neu.some(o => !o[1].startsWith('Test: Leben – '))) f.push('in „Neu zum Testen“ steht Fremdes: ' + neu.filter(o => !o[1].startsWith('Test: Leben – ')).map(o => o[1]).slice(0, 3).join(' · '));
      const such = s => lb.find(x => x[1].includes(s));
      const kh = such('Krankenhaus'), ap = such('Apotheke'), im = such('Imbiss'), K = LD.krankenhaus;
      const nah = (o, liste) => liste.some(L => Math.hypot(L.x - o[3], L.y - o[4]) <= SOLL.laden_m);
      if (!kh || !nah(kh, [K])) f.push('Sprungpunkt Krankenhaus fehlt oder liegt nicht bis 8 m am Krankenhaus-Punkt');
      if (!ap || !nah(ap, LD.apotheken)) f.push('Sprungpunkt Apotheke fehlt oder liegt nicht bis 8 m vor einer Apotheke');
      if (!im || !nah(im, LD.essen)) f.push('Sprungpunkt Imbiss fehlt oder liegt nicht bis 8 m vor einem Imbiss');
      if (kh && ap && im && !f.length) {
        // (3) Krankenhaus: Schaden über die Knöpfe, Behandlung; Gegenwert: fern vom Krankenhaus abgelehnt, Geld bleibt
        await p.evaluate(i => { __sprung(i); __lt.werktag(12); __lt.heil(); __lt.geld(50000); __schritt(1 / 30, 4); }, kh[0]);
        const a0 = await p.evaluate(() => __lt.z());
        await druecke('Schlag mit der Faust (8)'); await druecke('Schlag mit dem Schläger (21)'); await druecke('Schuss aus der Pistole (25)');
        const a1 = await p.evaluate(() => { __schritt(1 / 30, 4); return __lt.z(); });
        const sumk = SOLL.knopf.faust + SOLL.knopf.schlaeger + SOLL.knopf.pistole;
        if (a0.leben !== 100 || a1.leben !== 100 - sumk || !a1.zettel || !a1.zettel.includes('Leben ' + (100 - sumk) + ' von 100')) f.push('Krankenhaus, Schaden: ' + JSON.stringify([a0.leben, a1.leben, a1.zettel]));
        await druecke('Behandlung im Krankenhaus (120 DM, bis 8 m)');
        const a2 = await p.evaluate(() => { __schritt(1 / 30, 4); return __lt.z(); });
        console.log('Krankenhaus:', JSON.stringify({ vor: a1.leben, nach: a2.leben, bar_vor: a1.bar, bar_nach: a2.bar, meldung: a2.meldung }));
        if (a2.leben !== 100 || a1.bar - a2.bar !== SOLL.behandlung_pf) f.push('Behandlung: ' + JSON.stringify([a1.leben, a2.leben, a1.bar, a2.bar]));
        await p.screenshot({ path: 'leben_probe_krankenhaus.png' });
        const a3 = await p.evaluate(i => { __sprung(i); __schritt(1 / 30, 4); window.__leben().L.schaden(30, 'schlag'); return __lt.z(); }, ap[0]);
        await druecke('Behandlung im Krankenhaus (120 DM, bis 8 m)');
        const a4 = await p.evaluate(() => { __schritt(1 / 30, 4); return __lt.z(); });
        if (a4.leben !== 70 || a4.bar !== a3.bar || !/geht nicht/.test(a4.meldung)) f.push('Behandlung fern vom Krankenhaus nicht abgelehnt: ' + JSON.stringify([a4.leben, a3.bar, a4.bar, a4.meldung]));
        // (4) Tempo: gesund gegen verletzt, gleiche Stelle, gleiche Schritte (Bildschleife der Seite, feste Rechenschritte)
        const tm = await p.evaluate(i => { const r = {}; const L = window.__leben().L;
          __sprung(i); __lt.heil(); __schritt(1 / 30, 4); r.gesund = __lt.geh(60);
          __sprung(i); __lt.heil(); L.schaden(66, 'entwickler'); __schritt(1 / 30, 4); r.leben34 = L.leben; r.bei34 = __lt.geh(60);
          __sprung(i); __lt.heil(); L.schaden(67, 'entwickler'); __schritt(1 / 30, 4); r.leben33 = L.leben; r.bei33 = __lt.geh(60);
          return r; }, kh[0]);
        // Sturz aus 12 m über den Knopf: 0,7 s liegen (21 Runden), danach wieder gehen – Knopf und Schritte in einem Zug, damit keine Bildrunde dazwischenliegt
        const tl = await p.evaluate(i => { const r = {}; __sprung(i); __lt.heil(); __schritt(1 / 30, 4); __lt.knopf('Sturz aus 12 m (bleibt liegen)'); r.leben = window.__leben().L.leben; r.liegt18 = __lt.geh(18); r.dann5 = __lt.geh(5); r.danach = __lt.geh(30); return r; }, kh[0]);
        console.log('Tempo:', JSON.stringify(tm), '· Liegen:', JSON.stringify(tl));
        const v = tm.bei33 / tm.gesund;
        if (tm.gesund < 3 || Math.abs(tm.bei34 - tm.gesund) > 0.02 || Math.abs(v - SOLL.tempo_verletzt) > 0.02) f.push('Tempo verletzt: ' + JSON.stringify(tm) + ' (Verhältnis ' + v.toFixed(3) + ')');
        // 0,7 s = 21 Runden: nach 18 Schritten (0,6 s) noch keine Bewegung; in den nächsten 5 Schritten (bis 0,77 s) steht sie auf: 3 Schritte gegangen (± 1,5 für den Takt der Seite); danach volles Tempo (Leben 74)
        const je = tm.gesund / 60;
        if (tl.leben !== 74 || tl.liegt18 > 0.001 || tl.dann5 > je * 4.5 || tl.dann5 < je * 1.5 || Math.abs(tl.danach - tm.gesund / 2) > 0.05) f.push('Liegen nach Sturz: ' + JSON.stringify(tl));
        // (5) Tod an der Apotheke: Bargeld und Inventar weg, Figur am Krankenhaus fest, Zettel [Tod]; Uhr springt, Entlassung, wieder gehen
        await p.evaluate(i => { __sprung(i); __lt.werktag(12); __lt.heil(); __lt.geld(30000); const X = window.__leben(); X.Q.inventar.waffen.push('platzhalter'); X.Q.inventar.ware = 2; X.vorspulen(false); __schritt(1 / 30, 4); }, ap[0]);
        const d0 = await p.evaluate(() => __lt.z());
        await druecke('Sturz aus 45 m (tödlich)');
        const d1 = await p.evaluate(() => { __schritt(1 / 30, 6); const r = __lt.z(); r.weg = __lt.geh(30); r.z2 = __lt.z(); return r; });
        console.log('Tod:', JSON.stringify({ leben: d1.leben, kh: d1.kh, bar: d1.bar, waffen: d1.waffen, ware: d1.ware, am_kh: Math.hypot(d1.x - K.x, d1.z - K.y).toFixed(2), weg: d1.weg, meldung: d1.meldung }));
        if (d0.bar !== 30000 || d0.waffen < 1 || !d1.kh || d1.leben !== 0 || d1.bar !== 0 || d1.waffen !== 0 || d1.ware !== 0 || Math.hypot(d1.x - K.x, d1.z - K.y) > 1.5 || d1.weg > 0.001 || Math.hypot(d1.z2.x - K.x, d1.z2.z - K.y) > 1.5
          || !d1.zettel || !d1.zettel.includes('[Tod]') || d1.tode !== d0.tode + 1 || Math.abs(d1.bis - d1.t - SOLL.krankenhaus_s) > 30) f.push('Tod: ' + JSON.stringify(d1));
        await p.screenshot({ path: 'leben_probe_tod.png' });
        // ohne Vorspulen bleibt er liegen (Gegenwert: 4 echte Sekunden); der Knopf „vorspulen“ entlässt
        const d2 = await p.evaluate(() => { __schritt(1 / 30, 120); return __lt.z(); });
        if (!d2.kh || d2.entlassen !== d1.entlassen) f.push('ohne Vorspulen schon entlassen: ' + JSON.stringify(d2));
        await druecke('Krankenhaus: bis zur Entlassung vorspulen');
        const d3 = await p.evaluate(() => { __schritt(1 / 30, 6); const r = __lt.z(); r.weg = __lt.geh(30); return r; });
        console.log('Entlassung (Knopf):', JSON.stringify({ kh: d3.kh, leben: d3.leben, entlassen: d3.entlassen, uhr_plus_h: ((d3.t - d1.t) / 3600).toFixed(2), weg: d3.weg.toFixed(2), meldung: d3.meldung }));
        if (d3.kh || d3.leben !== 100 || d3.entlassen !== d1.entlassen + 1 || d3.t < d1.bis || d3.t > d1.bis + 600 || d3.weg < tm.gesund / 2 - 0.05) f.push('Entlassung über den Knopf: ' + JSON.stringify(d3));
        // von selbst: die Uhr springt 2 echte Sekunden nach dem Tod – nach 1,5 s noch im Krankenhaus, nach 2,5 s entlassen (Tod und Schritte in einem Zug)
        const d4 = await p.evaluate(i => { const X = window.__leben(); __sprung(i); __lt.werktag(12); __schritt(1 / 30, 4); X.vorspulen(true); const t0 = X.W.uhr.t; __lt.knopf('Angefahren mit 65 km/h (tödlich)'); const bis = X.L.krankenhaus ? X.L.krankenhaus.bis : 0;
          __schritt(1 / 30, 45); const m = __lt.z(); __schritt(1 / 30, 30); const r = __lt.z(); r.mitte_kh = m.kh; r.mitte_t = m.t; r.t0 = t0; r.bis0 = bis; r.weg = __lt.geh(30); return r; }, ap[0]);
        console.log('Entlassung (von selbst):', JSON.stringify({ nach_1_5_s_im_kh: d4.mitte_kh, nach_2_5_s_im_kh: d4.kh, leben: d4.leben, uhr_plus_h: ((d4.t - d4.t0) / 3600).toFixed(2), weg: d4.weg.toFixed(2) }));
        if (!d4.bis0 || !d4.mitte_kh || d4.mitte_t > d4.t0 + 120 || d4.kh || d4.leben !== 100 || d4.entlassen !== d3.entlassen + 1 || d4.t < d4.bis0 || d4.t > d4.bis0 + 600 || d4.weg < tm.gesund / 2 - 0.05) f.push('Entlassung von selbst: ' + JSON.stringify(d4));
        // (6) Tod im Auto: die Figur sitzt danach nicht mehr im Auto und steht am Krankenhaus
        const au = await p.evaluate(i => { __sprung(i); __lt.heil(); const sp = window.__sp; imAuto = karren[0]; imAuto.v = 0; sp.x = karren[0].x; sp.z = karren[0].z; __schritt(1 / 30, 4); const vor = !!imAuto, q = window.__leben().L.schaden(100, 'schuss'); __schritt(1 / 30, 4); const r = __lt.z(); r.vor = vor; r.q = q; return r; }, ap[0]);
        console.log('Tod im Auto:', JSON.stringify({ vor: au.vor, auto: au.auto, kh: au.kh, am_kh: Math.hypot(au.x - K.x, au.z - K.y).toFixed(2) }));
        if (!au.vor || !au.q.tot || au.auto || !au.kh || Math.hypot(au.x - K.x, au.z - K.y) > 1.5) f.push('Tod im Auto: ' + JSON.stringify(au));
        // (7) Apotheke: Verband werktags mittags; Kasse des Ladens; sonntags zu (Gegenwert)
        const A = LD.apotheken.find(L => Math.hypot(L.x - ap[3], L.y - ap[4]) <= SOLL.laden_m);
        await p.evaluate(i => { __lt.heil(); __sprung(i); __lt.werktag(12); __lt.geld(5000); window.__leben().L.schaden(50, 'entwickler'); __schritt(1 / 30, 4); }, ap[0]);
        const v0 = await p.evaluate(id => { const r = __lt.z(); const k = window.__leben().G.stand('kasse:' + id); r.kasse = k ? k.s + k.w : 0; return r; }, A.id);
        await druecke('Verband kaufen (12 DM, vor einer offenen Apotheke)');
        const v1 = await p.evaluate(id => { __schritt(1 / 30, 4); const r = __lt.z(); const k = window.__leben().G.stand('kasse:' + id); r.kasse = k ? k.s + k.w : 0; return r; }, A.id);
        console.log('Apotheke ' + A.id + ':', JSON.stringify({ vor: v0.leben, nach: v1.leben, bar: v0.bar - v1.bar, kasse: v1.kasse - v0.kasse, meldung: v1.meldung }));
        if (v0.leben !== 50 || v1.leben !== 50 + SOLL.verband_plus || v0.bar - v1.bar !== SOLL.verband_pf || v1.kasse - v0.kasse !== SOLL.verband_pf) f.push('Verband: ' + JSON.stringify([v0.leben, v1.leben, v0.bar, v1.bar, v0.kasse, v1.kasse]));
        await p.evaluate(() => { const X = window.__leben(); X.W.uhr.stelle(12); while (Math.floor(X.W.uhr.t / 86400) % 7 !== 6) X.W.uhr.t += 86400; __schritt(1 / 30, 4); });
        await druecke('Verband kaufen (12 DM, vor einer offenen Apotheke)');
        const v2 = await p.evaluate(() => { __schritt(1 / 30, 4); return __lt.z(); });
        if (v2.leben !== v1.leben || v2.bar !== v1.bar || !/geht nicht/.test(v2.meldung)) f.push('Verband am Sonntag nicht abgelehnt: ' + JSON.stringify([v2.leben, v2.bar, v2.meldung]));
        // (8) Imbiss: Essen +10, zweites Essen abgelehnt (satt)
        await p.evaluate(i => { __lt.heil(); __sprung(i); __lt.werktag(12); __lt.geld(5000); window.__leben().L.schaden(50, 'entwickler'); __schritt(1 / 30, 4); }, im[0]);
        const e0 = await p.evaluate(() => __lt.z());
        await druecke('Essen (vor einem offenen Imbiss)');
        const e1 = await p.evaluate(() => { __schritt(1 / 30, 4); return __lt.z(); });
        await druecke('Essen (vor einem offenen Imbiss)');
        const e2 = await p.evaluate(() => { __schritt(1 / 30, 4); return __lt.z(); });
        console.log('Imbiss:', JSON.stringify({ vor: e0.leben, nach: e1.leben, bar: e0.bar - e1.bar, zweites: e2.meldung }));
        const I = LD.essen.find(L => Math.hypot(L.x - im[3], L.y - im[4]) <= SOLL.laden_m);
        if (e0.leben !== 50 || e1.leben !== 50 + SOLL.essen_plus || e0.bar - e1.bar !== Math.round(I.preis * 100) || e2.leben !== e1.leben || e2.bar !== e1.bar || !/geht nicht/.test(e2.meldung) || !e2.zettel.includes('satt')) f.push('Essen: ' + JSON.stringify([e0.leben, e1.leben, e2.leben, e0.bar, e1.bar, e2.bar, e2.meldung]));
        await p.screenshot({ path: 'leben_probe_imbiss.png' });
        // (9) Zustand von Polizei II: in Gewahrsam kein Schaden über den Knopf (F75); danach wieder
        const g = await p.evaluate(() => { __lt.heil(); const X = window.__leben(), sp = window.__sp; X.Q.gewahrsam = { seit: 0, stufe: 1, kaution: 1, frei_t: Infinity, ort: { x: sp.x, y: sp.z }, eingezogen: {} }; return __lt.z().leben; });
        await druecke('Schuss aus der Pistole (25)');
        const g1 = await p.evaluate(() => { __schritt(1 / 30, 2); const r = __lt.z(); window.__leben().Q.gewahrsam = null; return r; });
        await druecke('Schuss aus der Pistole (25)');
        const g2 = await p.evaluate(() => { __schritt(1 / 30, 2); return __lt.z(); });
        console.log('Gewahrsam:', JSON.stringify({ vor: g, drin: g1.leben, meldung: g1.meldung, danach: g2.leben }));
        if (g !== 100 || g1.leben !== 100 || !/gewahrsam/.test(g1.meldung) || g2.leben !== 100 - SOLL.knopf.pistole) f.push('Gewahrsam: ' + JSON.stringify([g, g1.leben, g1.meldung, g2.leben]));
      }
    }
  }
  console.log(f.length ? 'LEBEN-WELT: FEHLER ' + JSON.stringify(f) : 'LEBEN-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
