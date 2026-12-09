// THE BLOCK – Ladetest der Probe Schusswaffen in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1056-ausbau-c; F20, F58, F64, F67, F75, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C3: „SCHUSS fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; Kern Schuss in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/schuss-probelauf.json);
// zwei Sprungpunkte „Test: Schusswaffen – …“ in „Neu zum Testen“; an der Hafenkneipe kaufen (Geld, Inventar, Magazin), Munition; vor 10 Uhr zu;
// am Markt: Läufer in 5 m, Schrotflinte tötet, Toter liegt am Ort, nach 60 s abgeholt; in 20 m: ins Leere; Pistole: Magazin, Nachladen in der Seite;
// mit Schusswaffe kein Faustschlag (Knopf des Nahkampfs); Sperren (Gewahrsam, Auto); jeder Knopf einmal mit seiner Wirkung (F80). Runden genau in einem Aufruf (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-schuss-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
// Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66)
const SOLL = { pistole: { preis: 400, mag: 12, pack: 50, pack_dm: 45, lade: 1.5, takt: 0.3 }, flinte: { schaden: 100, reich: 15 }, abholen_s: 60, haendler: 'L007' };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const PLf = path.join(ROOT, 'art/karte3/schuss-probelauf.json'), PL = fs.existsSync(PLf) ? JSON.parse(fs.readFileSync(PLf, 'utf8')) : null;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__schuss && window.__schuss())))) f.push('SCHUSS fehlt in der Seite (window.__schuss)');
    else {
      await p.evaluate(() => {
        const X = window.__schuss(), S = X.S, K = X.K, F = X.F, G = X.G;
        const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); };
        window.__st = { knopf,
          frisch: () => { const Q = X.Q; Q.gewahrsam = null; Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null; if (X.L.krankenhaus) { X.W.uhr.t = X.L.krankenhaus.bis; __schritt(1 / 30, 4); } X.L.leben = 100; X.L.liegt_bis = 0;
            for (const m of [...F.leute]) F.entferne(m, 'test'); __schritt(1 / 30, 2); },
          lage: () => { const B = G.stand('sp:bar'), w = S.hand(); window.__schussZeichne(); const zl = document.getElementById('swzettel');
            return { hand: w, mun: w ? S.munition(w) : null, laedt: !!S.lade_w, inv: X.Q.inventar.waffen.slice(), bar: B.s + B.w, z: Object.assign({}, S.z), kz: Object.assign({}, K.z), meldung: X.meldung(), zettel: zl && zl.style.display === 'block' ? zl.textContent : null }; } };
      });
      const tag0 = await p.evaluate(() => Math.floor(window.__schuss().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      // (1) Probelauf: Seite = Node
      const pr = await p.evaluate(() => window.__schuss().probe()); console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', JSON.stringify(PL)); if (JSON.stringify(pr) !== JSON.stringify(PL)) f.push('Probelauf Seite ≠ Node');
      // (2) Sprungpunkte
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.x, o.z])), sc = t.filter(o => o[1].startsWith('Test: Schusswaffen – '));
      console.log('Sprungpunkte:', sc.map(x => x[1] + ' [' + x[2] + ']').join(' · ')); if (sc.length !== 2 || sc.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Schusswaffen – …“: ' + sc.length + ' statt 2 in „Neu zum Testen“');
      if (sc.length === 2) {
        // (3) Hafenkneipe: um 9:59 zu, um 12 Uhr kaufen; Munition
        await p.evaluate(i => __sprung(i), sc.find(o => o[1].includes('Hafenkneipe'))[0]); await p.waitForTimeout(800);
        const k = await p.evaluate(() => { const N = window.__st, X = window.__schuss(), R = {}; N.frisch(); X.W.uhr.t = 9 * 3600 + 59 * 60; N.knopf('Zum nächsten Händler gehen'); R.weg = N.lage(); N.knopf('1.000 DM bar dazu'); R.geld = N.lage();
          N.knopf('Kaufen: Pistole'); R.zu = N.lage(); X.W.uhr.t = 12 * 3600; N.knopf('Kaufen: Pistole'); R.kauf = N.lage(); N.knopf('Wählen: Pistole'); R.wahl = N.lage(); N.knopf('Munition für die Waffe in der Hand kaufen'); R.mun = N.lage(); return R; });
        console.log('Hafenkneipe:', JSON.stringify({ zu: k.zu.meldung, kauf: k.kauf.meldung, bar: [k.geld.bar, k.kauf.bar, k.mun.bar], mun: [k.wahl.mun, k.mun.mun] }));
        if (!/vor L007/.test(k.weg.meldung)) f.push('zum Händler: ' + k.weg.meldung); if (k.geld.bar - k.weg.bar !== 100000) f.push('1.000 DM dazu: ' + (k.geld.bar - k.weg.bar));
        if (!/hat zu/.test(k.zu.meldung) || k.zu.bar !== k.geld.bar || k.zu.inv.includes('pistole')) f.push('um 9:59: ' + k.zu.meldung);
        if (k.geld.bar - k.kauf.bar !== SOLL.pistole.preis * 100 || !k.kauf.inv.includes('pistole') || !/gekauft/.test(k.kauf.meldung)) f.push('Kauf: ' + k.kauf.meldung);
        if (k.wahl.hand !== 'pistole' || !k.wahl.mun || k.wahl.mun.mag !== SOLL.pistole.mag || k.wahl.mun.vorrat !== SOLL.pistole.pack - SOLL.pistole.mag) f.push('gewählt: ' + JSON.stringify(k.wahl.mun));
        if (k.kauf.bar - k.mun.bar !== SOLL.pistole.pack_dm * 100 || k.mun.mun.vorrat !== 2 * SOLL.pistole.pack - SOLL.pistole.mag) f.push('Munition: ' + k.mun.meldung + ' ' + JSON.stringify(k.mun.mun));
        if (!k.mun.zettel || !k.mun.zettel.includes('Magazin ' + SOLL.pistole.mag + ' von ' + SOLL.pistole.mag)) f.push('Zettel nach dem Kauf: ' + k.mun.zettel);
        // (4) Markt: Schrotflinte in 5 m tötet, Toter bleibt liegen, nach 60 s abgeholt; in 20 m ins Leere; Pistole leer schießen und nachladen; mit Schusswaffe kein Faustschlag
        await p.evaluate(i => __sprung(i), sc.find(o => o[1].includes('Markt'))[0]); await p.waitForTimeout(800);
        const m = await p.evaluate(SOLL => { const N = window.__st, X = window.__schuss(), F = X.F, K = X.K, R = {}; N.frisch(); N.knopf('Entwickler: alle Schusswaffen'); N.knopf('Wählen: Schrotflinte'); N.knopf('Läufer in 5 m vor dich stellen');
          const opfer = F.leute[F.leute.length - 1], q0 = F.lage(opfer); R.vor = N.lage(); N.knopf('Schießen'); R.schuss = N.lage(); R.stand = K.stand(opfer);
          __schritt(1 / 30, Math.round(SOLL.abholen_s * 30) - 2); const q1 = F.lage(opfer); R.liegt = { da: F.leute.includes(opfer), lage: K.stand(opfer) && K.stand(opfer).lage, weg: Math.hypot(q1.x - q0.x, q1.y - q0.y) };
          __schritt(1 / 30, 3); R.abgeholt = { da: F.leute.includes(opfer), stand: K.stand(opfer) };
          N.frisch(); __schritt(1 / 30, 30); N.knopf('Läufer in 20 m vor dich stellen'); N.knopf('Schießen'); R.fern = N.lage();
          N.frisch(); N.knopf('Wählen: Pistole'); window.__sp.x += 200; __schritt(1 / 30, 30); let n = 0; for (let i = 0; i < SOLL.pistole.mag; i++) { N.knopf('Schießen'); n++; __schritt(1 / 30, Math.round(SOLL.pistole.takt * 30)); }
          R.leer = N.lage(); __schritt(1 / 30, Math.round(SOLL.pistole.lade * 30)); R.voll = N.lage();
          N.knopf('Läufer in 5 m vor dich stellen'); const s0 = X.K.z.schlaege; [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent === 'Zuschlagen').click(); R.faust = { meldung: window.__nahkampf().meldung(), schlaege: X.K.z.schlaege - s0 };
          N.knopf('Waffe weg (Faust)'); R.weg = N.lage(); return R; }, SOLL);
        console.log('Markt:', JSON.stringify({ schuss: m.schuss.meldung, stand: m.stand, liegt: m.liegt, abgeholt: m.abgeholt.da, fern: m.fern.meldung, leer: m.leer.mun, voll: m.voll.mun, faust: m.faust }));
        if (!m.stand || m.stand.lage !== 'tot' || !/tot/.test(m.schuss.meldung)) f.push('Schrotflinte in 5 m tötet nicht: ' + m.schuss.meldung);
        if (!m.liegt.da || m.liegt.lage !== 'tot' || m.liegt.weg > 0.01) f.push('Toter bleibt nicht am Ort: ' + JSON.stringify(m.liegt)); if (m.abgeholt.da || m.abgeholt.stand) f.push('Toter nach 60 s nicht abgeholt');
        if (!/ins Leere/.test(m.fern.meldung)) f.push('Schrotflinte auf 20 m: ' + m.fern.meldung);
        if (!m.leer.mun || m.leer.mun.mag !== 0 || !m.leer.laedt) f.push('Pistole leer: ' + JSON.stringify(m.leer.mun)); if (!m.voll.mun || m.voll.mun.mag !== SOLL.pistole.mag || m.voll.laedt) f.push('nach dem Nachladen: ' + JSON.stringify(m.voll.mun));
        if (m.faust.schlaege !== 0 || !/Schusswaffe/.test(m.faust.meldung)) f.push('Faustschlag mit der Pistole: ' + JSON.stringify(m.faust)); if (m.weg.hand !== null) f.push('Waffe weg: Hand ' + m.weg.hand);
        // (5) Sperren: Gewahrsam, Auto
        const sp = await p.evaluate(() => { const N = window.__st, X = window.__schuss(), R = {}; N.frisch(); N.knopf('Wählen: Revolver'); const s = window.__sp;
          X.Q.gewahrsam = { seit: 0, stufe: 1, kaution: 1, frei_t: Infinity, ort: { x: s.x, y: s.z }, eingezogen: {} }; N.knopf('Schießen'); R.gew = N.lage(); X.Q.gewahrsam = null;
          imAuto = karren[0]; N.knopf('Schießen'); R.auto = N.lage(); imAuto = null; N.knopf('Zettel Schusswaffen an/aus'); R.aus = document.getElementById('swzettel').style.display; N.knopf('Zettel Schusswaffen an/aus'); window.__schussZeichne(); R.an = document.getElementById('swzettel').style.display; return R; });
        console.log('Sperren:', JSON.stringify({ gew: sp.gew.meldung, auto: sp.auto.meldung }));
        if (!/Gewahrsam/.test(sp.gew.meldung) || sp.gew.z.schuesse !== sp.auto.z.schuesse) f.push('Schuss in Gewahrsam: ' + sp.gew.meldung); if (!/zu Fuß/.test(sp.auto.meldung)) f.push('Schuss aus dem Auto: ' + sp.auto.meldung);
        if (sp.aus !== 'none' || sp.an !== 'block') f.push('Zettel an/aus: ' + sp.aus + ' ' + sp.an);
        // (6) nichts kaputt: Selbstprüfungen der Kerne der Seite
        const pz = await p.evaluate(() => { const X = window.__schuss(); window.__st.frisch(); __schritt(1 / 30, 30); return { s: X.S.pruefe(), k: X.K.pruefe(), g: X.G.pruefe() }; });
        const schlecht = Object.entries(Object.assign({}, pz.s, pz.k, pz.g)).filter(e => e[1]); if (schlecht.length) f.push('Zähler: ' + JSON.stringify(schlecht)); console.log('Zähler:', JSON.stringify(pz));
      }
    }
  }
  console.log(f.length ? 'SCHUSS-WELT: FEHLER ' + JSON.stringify(f) : 'SCHUSS-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
