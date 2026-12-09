// THE BLOCK – Ladetest der Probe Nahkampf in der Probe-Spieldatei der Spur C (Ausbau-Lauf C 3, 28.11.2026, Auftrag 2026-11-28-0212-ausbau-c; F20, F58, F64, F67, F75, F80, LC4).
// Vor der Probe geschrieben (Ausgangswert gegen die Probe-Spieldatei ohne Paket C2: „NAHKAMPF fehlt“). Start am Tag 0 (F67).
// Prüft: lädt ohne Fehler; Kern Nahkampf in der Seite rechnet den Probelauf mit derselben Prüfsumme wie Node (art/karte3/nahkampf-probelauf.json);
// zwei Sprungpunkte „Test: Nahkampf – …“ in „Neu zum Testen“, an jedem liegt ein Gehweg in der Nähe;
// Markt: herantreten (1 m, Blick auf den Läufer – in der Bildschleife der Seite), Faustschlag kostet 8 Punkte; Blick weggedreht: Luftschlag;
// wer sich wehrt, schlägt in der Seite zurück (Leben der Probe Leben sinkt um 8 je Sekunde), wer flieht, entfernt sich;
// Baseballschläger: umgestoßen (2 s am Ort), umgehauen (liegt 20 s am Ort, dann Leben 30); Geldbörse aufheben macht Schwarzgeld, Haushalt und Bargeld stimmen;
// Messer: schwer verletzt, bleibt liegen und ist nach 60 s abgeholt (Fassung 2, 29.11.2026); Waffen stehen im Inventar von Polizei II (nach dem Tod Faust); gesperrt (Gewahrsam, Auto) kein Schlag;
// jeder Knopf einmal mit seiner Wirkung. Jede Station misst die Wirkung ihrer Handlung und einen Gegenwert; „nicht eingetreten“ ist rot (F80).
// Alles, was auf Runden genau gemessen wird, läuft in einem Aufruf in der Seite (LC4).
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-nahkampf-welt.cjs [datei]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
// Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66)
const SOLL = { faust: 8, baseball: 21, messer: 10, leben: 100, alt: 40, gegner: 8, gegner_takt_s: 1, boden_s: 2, ko_s: 20, auf_leben: 30, aufheben_m: 2, takt: { faust: 0.3, baseball: 0.6, messer: 0.3 }, abholen_s: 60 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-c.html');
  const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/nahkampf-probelauf.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 150000 }) } catch (e) { f.push('lädt nicht in 150 s') }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (!f.length) {
    if (!(await p.evaluate(() => !!(window.__nahkampf && window.__nahkampf())))) f.push('NAHKAMPF fehlt in der Seite (window.__nahkampf)');
    else {
      await p.evaluate(SOLL => {
        const X = window.__nahkampf(), K = X.K, F = X.F, L = X.L, G = X.G;
        const knopf = t => { const k = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(b => b.textContent.startsWith(t)); if (!k) throw new Error('Knopf fehlt: ' + t); k.click(); };
        const takt = w => __schritt(1 / 30, Math.round(SOLL.takt[w] * 30) + 1);
        window.__nt = {
          knopf, takt,
          // Spieler gesund, frei, zu Fuß, mittags am Werktag; alle Läufer der Seite weg und ein gestellter mit festem Profil vor dem Spieler
          frisch: (profil) => { const Q = X.Q; Q.gewahrsam = null; Q.drin = null; if (typeof imAuto !== 'undefined') imAuto = null; if (L.krankenhaus) { X.W.uhr.t = L.krankenhaus.bis; __schritt(1 / 30, 4); } L.leben = 100; L.liegt_bis = 0;
            for (const m of [...F.leute]) F.entferne(m, 'test'); __schritt(1 / 30, 2); K.waehle('faust'); __schritt(1 / 30, 30);
            const m = X.stelle_hin(); if (!m) throw new Error('kein Gehweg'); m.v = 1.3; m.npc = Object.assign({ gruppe: 'Normale', frau: false, alter: 'mittel', angst: 0, jaehzorn: 100, gesetz: 50 }, profil || {});
            if (!X.tritt_an(m)) throw new Error('kein Platz am Läufer'); window.__nt.m = m; return m.nr; },
          lage: () => { const m = window.__nt.m, q = F.lage(m), sp = window.__sp, S = K.stand(m), B = G.stand('sp:bar'); window.__nahkampfZeichne(); const zl = document.getElementById('nkzettel');
            return { da: F.leute.includes(m), x: q.x, y: q.y, d: Math.hypot(q.x - sp.x, q.y - sp.z), v: m.v, stand: S, leben_sp: L.leben, kh: !!L.krankenhaus, bar_s: B.s, bar_w: B.w, hand: K.hand(), inv: X.Q.inventar.waffen.slice(),
              boersen: K.boersen(), z: Object.assign({}, K.z), meldung: X.meldung(), zettel: zl && zl.style.display === 'block' ? zl.textContent : null }; },
          topf: () => { const S = K.stand(window.__nt.m), r = S && S.id ? X.N2.rec(S.id) : null, id = r ? (r.neu ? 'hh:' + r.haus : 'p:' + r.id) : null, T = id ? G.stand(id) : null; return T ? T.s + T.w : -1; }
        };
      }, SOLL);
      const tag0 = await p.evaluate(() => Math.floor(window.__nahkampf().W.uhr.t / 86400)); if (tag0 !== 0) f.push('Start nicht am Tag 0: Tag ' + tag0);
      // (1) Probelauf: Seite = Node
      const pr = await p.evaluate(() => window.__nahkampf().probe());
      console.log('Probelauf Seite:', JSON.stringify(pr), '· Node:', JSON.stringify(PL)); if (JSON.stringify(pr) !== JSON.stringify(PL)) f.push('Probelauf Seite ≠ Node');
      // (2) Sprungpunkte: zwei, in „Neu zum Testen“; an jedem ein Gehweg bis 15 m (F64)
      const t = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.k, o.x, o.z]));
      const nk = t.filter(o => o[1].startsWith('Test: Nahkampf – '));
      console.log('Sprungpunkte:', nk.map(x => x[1] + ' [' + x[2] + ']').join(' · '));
      if (nk.length !== 2 || nk.some(x => !GR.gruppeOk(x[2]))) f.push('Sprungpunkte „Test: Nahkampf – …“: ' + nk.length + ' statt 2 in „Neu zum Testen“');
      for (const o of nk) { const d = await p.evaluate(o => { const F = window.__nahkampf().F; let b = 1e9; for (const g of F.gehwege) b = Math.min(b, Math.hypot(g.x - o[3], g.y - o[4])); return b; }, o); if (!(d < 15)) f.push(o[1] + ': nächster Gehweg ' + d.toFixed(0) + ' m'); }
      if (nk.length === 2) {
        // (3) Markt: herantreten und Faustschlag in der Bildschleife der Seite; der Gegner schlägt zurück
        await p.evaluate(i => __sprung(i), nk.find(o => o[1].includes('Markt'))[0]); await p.waitForTimeout(800);
        const a = await p.evaluate(SOLL => { const N = window.__nt; N.frisch({ jaehzorn: 100, angst: 0 }); const vor = N.lage();
          // Blick weggedreht (die Figur schaut vom Läufer weg): Luftschlag
          const sp = window.__sp, b0 = sp.blick; sp.blick = kam.gier = b0 + Math.PI; N.knopf('Zuschlagen'); const luft = N.lage(); sp.blick = kam.gier = b0; N.takt('faust');
          N.knopf('Zuschlagen'); const t1 = N.lage(); __schritt(1 / 30, 29); const s29 = N.lage().leben_sp; __schritt(1 / 30, 3); const s32 = N.lage().leben_sp; __schritt(1 / 30, 30); const s62 = N.lage();
          return { vor, luft, t1, s29, s32, s62 }; }, SOLL);
        console.log('Markt, Faust:', JSON.stringify({ d: a.vor.d.toFixed(2), luft: a.luft.z.luft, treffer: a.t1.stand, spieler: [a.s29, a.s32, a.s62.leben_sp], meldung: a.t1.meldung }));
        if (Math.abs(a.vor.d - 1) > 0.05) f.push('herantreten: Abstand ' + a.vor.d.toFixed(2) + ' m statt 1');
        if (a.luft.z.luft !== a.vor.z.luft + 1 || a.luft.stand) f.push('weggedreht kein Luftschlag: ' + a.luft.meldung);
        if (!a.t1.stand || a.t1.stand.leben !== SOLL.leben - SOLL.faust || a.t1.stand.haltung !== 'wehrt' || !a.t1.stand.kaempft) f.push('Faustschlag: ' + JSON.stringify(a.t1.stand) + ' · ' + a.t1.meldung);
        if (!/trifft Läufer/.test(a.t1.meldung) || !/wehrt sich/.test(a.t1.meldung) || !a.t1.zettel || !a.t1.zettel.includes('Leben ' + (SOLL.leben - SOLL.faust) + ' von ' + SOLL.leben)) f.push('Zettel oder Meldung nach dem Treffer: ' + a.t1.meldung + ' · ' + a.t1.zettel);
        if (a.s29 !== SOLL.leben) f.push('Gegenschlag vor 1 s: Leben ' + a.s29); if (a.s32 !== SOLL.leben - SOLL.gegner) f.push('kein Gegenschlag nach 1 s: Leben ' + a.s32); if (a.s62.leben_sp !== SOLL.leben - 2 * SOLL.gegner) f.push('zweiter Gegenschlag: Leben ' + a.s62.leben_sp);
        if (a.s62.v !== 0 || Math.abs(a.s62.x - a.t1.x) > 0.01) f.push('wer sich wehrt, bleibt in der Seite nicht stehen');
        // (4) flieht: entfernt sich in der Bildschleife
        const fl = await p.evaluate(() => { const N = window.__nt; N.frisch({ jaehzorn: 0, angst: 100 }); N.knopf('Zuschlagen'); const t1 = N.lage(); __schritt(1 / 30, 90); return { t1, nach: N.lage() }; });
        console.log('flieht:', JSON.stringify({ haltung: fl.t1.stand && fl.t1.stand.haltung, d0: fl.t1.d.toFixed(1), d1: fl.nach.d.toFixed(1), leben_sp: fl.nach.leben_sp }));
        if (!fl.t1.stand || fl.t1.stand.haltung !== 'flieht' || !/flieht/.test(fl.t1.meldung)) f.push('flieht nicht: ' + fl.t1.meldung); if (fl.nach.da && !(fl.nach.d > fl.t1.d + 3)) f.push('Flüchtender entfernt sich nicht'); if (fl.nach.leben_sp !== 100) f.push('Flüchtender schlägt zurück');
        // (5) Kiosk: Baseballschläger – umstoßen, umhauen, Geldbörse, aufheben; danach aufstehen
        await p.evaluate(i => __sprung(i), nk.find(o => o[1].includes('Kiosk'))[0]); await p.waitForTimeout(800);
        const k = await p.evaluate(SOLL => { const N = window.__nt, X = window.__nahkampf(), R = {}; let versuche = 0;
          // so lange Alte mit dem Schläger umhauen, bis einer seine Börse fallen lässt (höchstens 20)
          for (;;) { versuche++; N.frisch({ alter: 'alt', jaehzorn: 0, angst: 100 }); N.knopf('Waffe: Baseballschläger'); R.hand = N.lage().hand; R.inv = N.lage().inv;
            N.knopf('Zuschlagen'); R.t1 = N.lage(); R.topf1 = N.topf(); __schritt(1 / 30, 30); R.boden30 = N.lage(); X.tritt_an(N.m); R.bar0 = N.lage(); R.topf_vor = N.topf(); N.knopf('Zuschlagen'); R.t2 = N.lage(); R.topf_nach = N.topf();
            if (R.t2.boersen.length || versuche >= 20) break; }
          R.versuche = versuche; if (!R.t2.boersen.length) return R;
          // zu weit weg: nichts; dann der Knopf „Zur nächsten Geldbörse gehen“ und aufheben
          const sp = window.__sp; sp.x = R.t2.boersen[0].x + SOLL.aufheben_m + 0.3; sp.z = R.t2.boersen[0].y; N.knopf('Geldbörse aufheben'); R.fern = N.lage();
          N.knopf('Zur nächsten Geldbörse gehen'); N.knopf('Geldbörse aufheben'); R.auf = N.lage(); R.topf_auf = N.topf();
          // liegt bis 20 s nach dem Umhauen am Ort, dann Leben 30
          __schritt(1 / 30, Math.round(SOLL.ko_s * 30) - 30); R.vor_auf = N.lage(); __schritt(1 / 30, 60); R.nach_auf = N.lage(); return R; }, SOLL);
        console.log('Kiosk, Schläger:', JSON.stringify({ versuche: k.versuche, hand: k.hand, inv: k.inv, t1: k.t1.stand, t2: k.t2.stand, boerse: k.t2.boersen.map(q => q.pf), auf: k.auf && [k.auf.bar_w - k.bar0.bar_w, k.auf.meldung], danach: k.nach_auf && k.nach_auf.stand }));
        if (k.hand !== 'baseball' || !k.inv.includes('baseball')) f.push('Baseballschläger nicht in Hand und Inventar: ' + k.hand + ' ' + JSON.stringify(k.inv));
        if (!k.t1.stand || k.t1.stand.leben !== SOLL.alt - SOLL.baseball || k.t1.stand.lage !== 'boden' || !/umgestoßen/.test(k.t1.meldung)) f.push('Schläger stößt nicht um: ' + k.t1.meldung);
        if (k.boden30.stand.lage !== 'boden' || k.boden30.v !== 0 || Math.abs(k.boden30.x - k.t1.x) > 0.01) f.push('am Boden bewegt er sich in der Seite');
        if (!k.t2.stand || k.t2.stand.lage !== 'umgehauen' || k.t2.stand.leben !== 0 || !/umgehauen/.test(k.t2.meldung)) f.push('zweiter Schlag haut nicht um: ' + k.t2.meldung);
        if (!k.t2.boersen.length) f.push('Fall leer: in ' + k.versuche + ' Versuchen keine Geldbörse');
        else { const pf = k.t2.boersen[0].pf;
          if (k.topf_nach !== k.topf_vor - pf || !/Geldbörse fällt/.test(k.t2.meldung)) f.push('Börse: Haushalt ' + k.topf_vor + ' → ' + k.topf_nach + ', Börse ' + pf);
          if (k.fern.bar_w !== k.bar0.bar_w || k.fern.boersen.length !== 1 || !/geht nicht/.test(k.fern.meldung)) f.push('Aufheben aus ' + (SOLL.aufheben_m + 0.3) + ' m: ' + k.fern.meldung);
          if (k.auf.bar_w !== k.bar0.bar_w + pf || k.auf.bar_s !== k.bar0.bar_s || k.auf.boersen.length || !/aufgehoben/.test(k.auf.meldung) || k.topf_auf !== k.topf_nach) f.push('Aufheben: schwarz ' + k.bar0.bar_w + ' → ' + k.auf.bar_w + ' · ' + k.auf.meldung);
          if (k.vor_auf.stand.lage !== 'umgehauen' || k.vor_auf.v !== 0 || Math.abs(k.vor_auf.x - k.t2.x) > 0.01) f.push('Umgehauener liegt nicht am Ort bis kurz vor 20 s');
          if (k.nach_auf.da && (k.nach_auf.stand.lage !== 'steht' || k.nach_auf.stand.leben !== SOLL.auf_leben)) f.push('nach 20 s nicht mit Leben 30 auf: ' + JSON.stringify(k.nach_auf.stand)); }
        // (6) „Zuschlagen, bis er liegt“ mit dem Messer: schwer verletzt, bleibt liegen; der Zettel sagt es
        const ms = await p.evaluate(SOLL => { const N = window.__nt; N.frisch({ jaehzorn: 0, angst: 100 }); N.knopf('Waffe: Messer'); N.knopf('Zuschlagen, bis er liegt'); const t = N.lage(); __schritt(1 / 30, Math.round(SOLL.ko_s * 30) + 60); const nach = N.lage(); __schritt(1 / 30, Math.round(SOLL.abholen_s * 30) - Math.round(SOLL.ko_s * 30) - 60); return { t, nach, weg: N.lage() }; }, SOLL);
        console.log('Messer:', JSON.stringify({ stand: ms.t.stand, meldung: ms.t.meldung, nach: ms.nach.stand, treffer: ms.t.z.treffer }));
        if (!ms.t.stand || ms.t.stand.lage !== 'schwer' || !/^10 Treffer/.test(ms.t.meldung) || !/schwer verletzt/.test(ms.t.zettel || '')) f.push('Messer bis er liegt: ' + ms.t.meldung + ' · ' + ms.t.zettel);
        if (!ms.nach.stand || ms.nach.stand.lage !== 'schwer' || ms.nach.v !== 0 || Math.abs(ms.nach.x - ms.t.x) > 0.01) f.push('schwer Verletzter steht in der Seite auf');
        if (ms.weg.da || ms.weg.stand || !(ms.weg.z.abgeholt >= 1)) f.push('schwer Verletzter nach 60 s nicht abgeholt: ' + JSON.stringify({ da: ms.weg.da, stand: ms.weg.stand, abgeholt: ms.weg.z.abgeholt }));
        // (7) Sperren und Inventar der Seite: Gewahrsam und Auto – kein Schlag; Tod – Faust
        const sp = await p.evaluate(() => { const N = window.__nt, X = window.__nahkampf(), R = {}; N.frisch({ jaehzorn: 0, angst: 100 }); const s = window.__sp;
          X.Q.gewahrsam = { seit: 0, stufe: 1, kaution: 1, frei_t: Infinity, ort: { x: s.x, y: s.z }, eingezogen: {} }; N.knopf('Zuschlagen'); R.gew = N.lage(); X.Q.gewahrsam = null;
          imAuto = karren[0]; N.knopf('Zuschlagen'); R.auto = N.lage(); imAuto = null; N.knopf('Waffe: Machete'); R.mach = N.lage().hand; N.knopf('Waffe: Schlagring'); R.ring = N.lage().hand; N.knopf('Waffe: Faust'); R.faust = N.lage().hand; N.knopf('Waffe: Machete');
          N.knopf('An den nächsten Läufer herantreten'); R.heran = N.lage(); X.L.schaden(100, 'schuss'); R.tot = N.lage(); N.knopf('Zuschlagen'); R.tot_schlag = N.lage().meldung;
          N.knopf('Zettel Nahkampf an/aus'); R.aus = document.getElementById('nkzettel').style.display; N.knopf('Zettel Nahkampf an/aus'); window.__nahkampfZeichne(); R.an = document.getElementById('nkzettel').style.display; return R; });
        console.log('Sperren, Inventar:', JSON.stringify({ gew: sp.gew.meldung, auto: sp.auto.meldung, hand: [sp.mach, sp.ring, sp.faust], heran: sp.heran.d.toFixed(2), tot: [sp.tot.hand, sp.tot.inv, sp.tot_schlag] }));
        if (sp.gew.stand || !/Gewahrsam/.test(sp.gew.meldung)) f.push('Schlag in Gewahrsam: ' + sp.gew.meldung); if (sp.auto.stand || !/zu Fuß/.test(sp.auto.meldung)) f.push('Schlag aus dem Auto: ' + sp.auto.meldung);
        if (sp.mach !== 'machete' || sp.ring !== 'schlagring' || sp.faust !== 'faust') f.push('Waffen-Knöpfe: ' + [sp.mach, sp.ring, sp.faust]);
        if (Math.abs(sp.heran.d - 1) > 0.05) f.push('Knopf Herantreten: ' + sp.heran.d.toFixed(2) + ' m');
        if (sp.tot.hand !== 'faust' || sp.tot.inv.length || !sp.tot.kh || !/Krankenhaus/.test(sp.tot_schlag)) f.push('nach dem Tod: Hand ' + sp.tot.hand + ', Inventar ' + JSON.stringify(sp.tot.inv) + ', ' + sp.tot_schlag);
        if (sp.aus !== 'none' || sp.an !== 'block') f.push('Zettel an/aus: ' + sp.aus + ' ' + sp.an);
        // (8) nichts kaputt: Zähler „soll 0“ aller Kerne der Seite, Geld-Bilanz
        const pz = await p.evaluate(() => { const X = window.__nahkampf(), N = window.__nt; N.frisch(); __schritt(1 / 30, 30); return { welt: X.W.pruefe(), k: X.K.pruefe(), g: X.G.pruefe() }; });
        const schlecht = Object.entries(Object.assign({}, pz.k, pz.g)).filter(e => e[1]); if (schlecht.length) f.push('Zähler: ' + JSON.stringify(schlecht));
        console.log('Zähler:', JSON.stringify(pz.k), JSON.stringify(pz.g));
      }
    }
  }
  console.log(f.length ? 'NAHKAMPF-WELT: FEHLER ' + JSON.stringify(f) : 'NAHKAMPF-WELT: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
