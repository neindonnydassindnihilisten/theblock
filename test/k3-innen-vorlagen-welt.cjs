// THE BLOCK – Weltprüfung der Grundriss-Vorlagen mit Schnitt in der Probe-Spieldatei (Spur E, Nachtarbeit N1; Auftrag 2026-11-30-0126-ausbau-e-nacht; F20, F58). AUSBAU-E.
// Mit den echten Motorfunktionen der Seite (sprung, schritt, bodenY, blockiert, frei, zeichne) in Rechenschritten – ohne Grafikkarte zählt die Logik.
// X0 lädt ohne Fehler, Daten = art/karte3/innen/innen-daten.json · X1 je Raum: an die Haustür, Schnitt hinein, hinter der Tür mit Blick in den Raum
// X2 je Raum: 16 Richtungen je 6 s laufen – nie aus dem Umriss, nie in einen Körper · X3 je Raum: zum Eingang innen, Schnitt hinaus, 1,6 m vor derselben Tür, Blick nach draußen, Platz frei
// X4 je Raum Kamera in Sicht 1, 2, 3, 5: Schulter und Brust im Raum, von oben und isometrisch Schnitt bei Fußhöhe + 2,6 m; Bilder art/karte3/innen/vorlage-<id>-sicht<n>.png
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-innen-vorlagen-welt.cjs [datei]
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
const SOLL = { vorlagen: ['altbauwohnung', 'plattenwohnung', 'garage-werkstatt', 'keller'], schnitt_ueber: 2.6, tuer_aussen_m: 1.6, r_figur: 0.38 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-e.html');
  const DATEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [], erg = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push('Seitenfehler: ' + e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  const t0 = Date.now(); await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 200000 }); } catch (e) { f.push('lädt nicht in 200 s'); }
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB, geladen in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  const pr = (name, fehler, info) => { erg.push([name, !fehler.length]); console.log((fehler.length ? 'ROT  ' : 'OK   ') + name + '\n       ' + (fehler.length ? fehler : info).slice(0, 12).join('\n       ')); };
  const imPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], q = P[j]; if ((a[1] > z) !== (q[1] > z) && x < (q[0] - a[0]) * (z - a[1]) / (q[1] - a[1]) + a[0]) c = !c; } return c; };
  const RAEUME = SOLL.vorlagen.map(v => DATEN.raeume.find(r => r.vorlage_id === v));
  // X0
  { const w = [...f];
    const s = await p.evaluate(() => ({ innen: !!(typeof D !== 'undefined' && D.innen && window.__innen), raeume: D.innen ? JSON.stringify(D.innen.raeume.filter(r => r.art === 'schnitt')) : '', proben: D.innen ? JSON.stringify(D.innen.proben || []) : '', orte: D.orte.map(o => [o.n, o.k]) }));
    if (!s.innen) w.push('Innenräume fehlen in der Seite');
    else { if (s.raeume !== JSON.stringify(DATEN.raeume.filter(r => r.art === 'schnitt'))) w.push('Räume mit Schnitt in der Seite ≠ innen-daten.json'); if (s.proben !== JSON.stringify(DATEN.proben || [])) w.push('Proben in der Seite ≠ innen-daten.json'); }
    RAEUME.forEach((r, i) => { if (!r) w.push('Raum ' + SOLL.vorlagen[i] + ' fehlt in den Daten'); });
    for (const r of RAEUME.filter(Boolean)) for (const n of ['vor der Tür', 'drinnen']) if (!s.orte.some(o => o[0].startsWith('Test: Innen – ' + r.name.slice(1, -1) + ' ' + n) && GR.gruppeOk(o[1]))) w.push('Sprungpunkt ' + r.name + ' ' + n + ' fehlt in „Neu zum Testen“');
    pr('X0 Ladetest (lädt ohne Fehler, Räume und Proben gleich den Daten, Sprungpunkte)', w, ['geladen, ' + RAEUME.length + ' Vorlagen-Räume gleich den Daten, je zwei Sprungpunkte']);
    if (w.length) { await b.close(); console.log('ERGEBNIS: 0 von 5 – Abbruch nach X0'); process.exit(1); }
  }
  await p.evaluate(() => {
    window.__t = {
      ort: n => D.orte.findIndex(o => o.n.startsWith(n)),
      hin: n => { const i = __t.ort(n); sprung(i); for (const k in taste) taste[k] = 0; steht = bodenY(sp.x, sp.z, steht); return { x: sp.x, z: sp.z, y: steht }; },
      geh: (sek, gier) => { kam.modus = 1; kam.gier = gier; kam.neig = -.08; taste.KeyW = 1; const log = [];
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); steht = bodenY(sp.x, sp.z, steht); log.push([sp.x, sp.z, steht, __innen.zustand().raum, __innen.zustand().blende, blockiert(sp.x, sp.z, .3, steht) ? 1 : 0]); }
        taste.KeyW = 0; return log; },
      gehBis: (sek, gier) => { kam.modus = 1; kam.gier = gier; kam.neig = -.08; taste.KeyW = 1; const n0 = __innenLog.length; let nach = -1;
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); steht = bodenY(sp.x, sp.z, steht); if (nach < 0 && __innenLog.length > n0) { nach = 0; taste.KeyW = 0; } if (nach >= 0 && ++nach > 15) break; }
        taste.KeyW = 0; return nach; },
      zust: () => Object.assign(__innen.zustand(), { x: sp.x, z: sp.z, y: steht, blick: sp.blick }),
    };
  });
  // X1 hinein
  { const w = [], info = [];
    for (const r of RAEUME) { const T = r.tueren[0], nm = 'Test: Innen – ' + r.name.slice(1, -1) + ' vor der Tür';
      await p.evaluate(n => { __t.hin(n); __innenLog.length = 0; }, nm);
      await p.evaluate(g => __t.gehBis(4, g), Math.atan2(-T.n[0], T.n[1]));
      const z = await p.evaluate(() => __t.zust());
      if (z.raum !== r.id || Math.hypot(z.x - T.innen.x, z.z - T.innen.z) > .05 || Math.abs(z.y - T.innen.y) > .01) w.push(r.id + ': nicht hinter der Tür (' + JSON.stringify(z) + ')');
      else if (Math.abs(Math.atan2(Math.sin(z.blick - T.innen.blick), Math.cos(z.blick - T.innen.blick))) > .01) w.push(r.id + ': Blick drinnen nicht in den Raum');
      else info.push(r.id + ': drinnen bei ' + z.y.toFixed(2) + ' m'); }
    pr('X1 Schnitt hinein an der Haustür (Motor)', w, info);
  }
  // X2 laufen in 16 Richtungen
  { const w = [], info = [];
    for (const r of RAEUME) { let n = 0, raus = 0, inK = 0;
      for (let k = 0; k < 16; k++) {
        await p.evaluate(nm => __t.hin(nm), 'Test: Innen – ' + r.name.slice(1, -1) + ' drinnen');
        const log = await p.evaluate(g => __t.geh(6, g), k * Math.PI / 8 + .05);
        for (const q of log) { n++; if (q[4] > 0 || q[3] !== r.id) continue;            // Blende an der Tür: hinaus ist dort erlaubt (X3)
          if (!imPoly(q[0], q[1], r.umriss)) raus++;
          if (q[5]) inK++; } }
      if (raus) w.push(r.id + ': ' + raus + ' Bilder außerhalb des Umrisses'); if (inK) w.push(r.id + ': ' + inK + ' Bilder in einem Körper');
      info.push(r.id + ': ' + n + ' Bilder in 16 Richtungen, nie hinaus, nie in einen Körper'); }
    pr('X2 Wände halten (16 Richtungen je Raum, Motor)', w, info);
  }
  // X3 hinaus
  { const w = [], info = [];
    for (const r of RAEUME) { const T = r.tueren[0];
      await p.evaluate(([n, x, z, y, bl]) => { __t.hin(n); sp.x = x; sp.z = z; steht = y; sp.blick = bl; __innen.abbrechen(); __innen.schritt(0, { x, z, y, blick: bl, auto: false }); __innenLog.length = 0; }, ['Test: Innen – ' + r.name.slice(1, -1) + ' drinnen', T.innen.x, T.innen.z, T.innen.y, T.innen.blick]);
      // erst 1,5 m vom Eingang weg (die Tür wird wieder scharf), dann zum Eingang und hindurch
      await p.evaluate(g => __t.geh(0.9, g), Math.atan2(-T.n[0], T.n[1]));
      await p.evaluate(g => __t.gehBis(6, g), Math.atan2(T.n[0], -T.n[1]));
      const z = await p.evaluate(() => Object.assign(__t.zust(), { frei: frei(sp.x, sp.z, .38, steht), log: __innenLog.length }));
      if (z.raum !== null || Math.hypot(z.x - T.aussen.x, z.z - T.aussen.z) > .05) w.push(r.id + ': draußen nicht vor der Tür (' + JSON.stringify(z) + ')');
      else { const d = Math.hypot(z.x - T.x, z.z - T.z); if (Math.abs(d - SOLL.tuer_aussen_m) > .02) w.push(r.id + ': ' + d.toFixed(2) + ' m vor der Tür');
        if (Math.abs(Math.atan2(Math.sin(z.blick - T.aussen.blick), Math.cos(z.blick - T.aussen.blick))) > .01) w.push(r.id + ': Blick draußen nicht nach draußen');
        if (!z.frei) w.push(r.id + ': Platz vor der Tür gesperrt'); info.push(r.id + ': ' + d.toFixed(2) + ' m vor der Haustür, Platz frei'); } }
    pr('X3 Schnitt hinaus vor die richtige Tür (Motor)', w, info);
  }
  // X4 Kamera in allen Sichten, Bilder
  { const w = [], bilder = [];
    for (const r of RAEUME) for (const m of [0, 1, 2, 4]) {
      const q = await p.evaluate(([n, m]) => { __t.hin(n); sicht(m); kam.neig = m === 1 ? -.3 : kam.neig; schritt(0); zeichne(1 / 30); return Object.assign({ eye: eye.slice(), steht, bild: window.__innenBild }, __innen.zustand()); }, ['Test: Innen – ' + r.name.slice(1, -1) + ' drinnen', m]);
      const nm = r.id + ' Sicht ' + (m + 1);
      if (q.raum !== r.id) { w.push(nm + ': nicht drinnen'); continue; }
      if ((m === 1 || m === 2) && !imPoly(q.eye[0], q.eye[2], r.umriss)) w.push(nm + ': Kamera außerhalb des Raums');
      if ((m === 1 || m === 2) && q.eye[1] > r.dach - .3 + 1e-6) w.push(nm + ': Kamera ' + (q.eye[1] - r.y0).toFixed(2) + ' m über dem Boden, Decke bei ' + (r.dach - r.y0).toFixed(2));
      const soll = m === 0 || m === 4 ? q.steht + SOLL.schnitt_ueber : null;
      if (soll !== null && Math.abs(q.bild.schnitt - soll) > 1e-6) w.push(nm + ': Schnitt ' + q.bild.schnitt + ' statt ' + soll);
      if (soll === null && isFinite(q.bild.schnitt)) w.push(nm + ': schneidet');
      if (m !== 2) { await p.evaluate(() => { document.getElementById('soll').style.display = 'none'; }); await p.waitForTimeout(1200); const fn = path.join(ROOT, 'art/karte3/innen', 'vorlage-' + r.vorlage_id + '-sicht' + (m + 1) + '.png'); await p.screenshot({ path: fn }); bilder.push(path.basename(fn)); } }
    pr('X4 Kamera und Ausblenden in Sicht 1, 2, 3, 5 (Motor, zeichne)', w, ['Schulter und Brust im Raum unter der Decke, von oben und isometrisch Schnitt bei Fußhöhe + ' + SOLL.schnitt_ueber + ' m; Bilder: ' + bilder.join(', ')]);
  }
  // X5 (N4a): Rücken zur Eingangstür, 1,05 m dahinter (die Tür löst erst unter 0,9 m aus) – die Schulterkamera kommt nicht hinaus (Sturz), rückt an den Kopf und hebt sich
  // (Lauf 3, Befund 1: Räume ab 2,65 m Höhe – Kamera mindestens 0,3 m über dem Scheitel 2,0 m und 0,35 m unter der Decke; Keller 2,3 m und Platte 2,6 m bleiben wie vorher.
  // Lauf 3, Befund 2: der Übergang dauert 0,6 s – darum 40 Bilder zu 1/30 s, gemessen wird das letzte)
  { const w = [], info = [];
    for (const r of RAEUME) { const T = r.tueren[0], hoch = r.dach - r.y0 >= 2.65 + 1e-6;
      const q = await p.evaluate(([n, x, z, y, g]) => { __t.hin(n); sp.x = x; sp.z = z; steht = y; __innen.abbrechen(); __innen.schritt(0, { x, z, y, blick: 0, auto: false }); sicht(1); kam.gier = g; kam.neig = -.08; for (let i = 0; i < 40; i++) zeichne(1 / 30); return { eye: eye.slice(), nah: !!window.__innenNah, steht }; },
        ['Test: Innen – ' + r.name.slice(1, -1) + ' drinnen', T.innen_tuer.x - T.n[0] * 1.05, T.innen_tuer.z - T.n[1] * 1.05, T.innen.y, Math.atan2(-T.n[0], T.n[1])]);
      if (hoch && !q.nah) w.push(r.id + ': Kamera an der Tür nicht gehoben');
      if (!hoch && q.nah) w.push(r.id + ': im niedrigen Raum gehoben');
      if (q.nah && (!imPoly(q.eye[0], q.eye[2], r.umriss) || q.eye[1] > r.dach - .3 + 1e-6 || q.eye[1] < q.steht + 1.6 + .7 - 1e-6)) w.push(r.id + ': gehobene Kamera falsch (' + q.eye.map(v => v.toFixed(2)).join(' | ') + ')');
      info.push(r.id + ': ' + (q.nah ? 'gehoben auf ' + (q.eye[1] - q.steht).toFixed(2) + ' m' : 'wie vorher (Raum ' + (r.dach - r.y0).toFixed(1) + ' m hoch)')); }
    pr('X5 Kamera an der Wand hebt sich (Motor, N4a)', w, info);
  }
  await b.close();
  const n = erg.filter(e => e[1]).length; console.log('ERGEBNIS: ' + n + ' von ' + erg.length + ' Weltprüfungen grün'); process.exit(n === erg.length ? 0 : 1);
})();
