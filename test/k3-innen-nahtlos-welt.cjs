// THE BLOCK – Weltprüfung der nahtlosen Räume (Kneipe, Lagerhalle) in der Probe-Spieldatei (Spur E, Nachtarbeit N2; Auftrag 2026-11-30-0126-ausbau-e-nacht; F20, F58). AUSBAU-E.
// Mit den echten Motorfunktionen der Seite (sprung, schritt, bodenY, blockiert, zeichne) in Rechenschritten – ohne Grafikkarte zählt die Logik.
// Y0 lädt ohne Fehler, Räume = Daten, Hülle ohne Kollision des Motors (k = 0, Wände aus den Raumdaten), Sprungpunkte · Y1 durch die Tür hinein (ohne Blende)
// Y2 16 Richtungen je 6 s: nie durch eine Wand hinaus, nie in einen Körper · Y3 durch die Tür wieder hinaus · Y4 Sichten 1, 2, 3, 5 drinnen und draußen; Bilder art/karte3/innen/nahtlos-<id>-sicht<n>.png
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-innen-nahtlos-welt.cjs [datei]
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
const SOLL = { vorlagen: ['kneipe', 'lagerhalle'], schnitt_ueber: 2.6, kamera_decke: 0.3 };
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
  const RAEUME = SOLL.vorlagen.map(v => DATEN.raeume.find(r => r.vorlage_id === v && r.art === 'nahtlos'));
  const NAME = r => r.name.slice(1, -1);
  { const w = [...f];
    const s = await p.evaluate(ids => ({ innen: !!(typeof D !== 'undefined' && D.innen && window.__innen), raeume: D.innen ? ids.map(id => { const r = D.innen.raeume.find(q => q.id === id); return r ? JSON.stringify(Object.assign({}, r, { waende: r.waende.map(x => Object.assign({}, x, { h: undefined })) })) : null; }) : [],
      huelle: D.innen ? ids.map(id => { const ir = D.innen.raeume.findIndex(q => q.id === id); return D.haus.filter(h => h.ir === ir && h.ix === 1).map(h => [h.k, JSON.stringify(h.p)]); }) : [], orte: D.orte.map(o => [o.n, o.k]),
      ueber: D.innen ? ids.map(id => { const r = D.innen.raeume.find(q => q.id === id); if (!r) return []; const ip = (x, z, P) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const A = P[a], B = P[b]; if ((A[1] > z) !== (B[1] > z) && x < (B[0] - A[0]) * (z - A[1]) / (B[1] - A[1]) + A[0]) c = !c; } return c; };
        // Rasterpunkte (0,5 m) im Grundriss, mindestens 0,3 m vom Rand (gemeinsame Brandwände zählen nicht): liegt einer in einem Körper ohne Schnitt?
        const sa = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); };
        const xs = r.umriss.map(q => q[0]), zs = r.umriss.map(q => q[1]), P = [];
        for (let x = Math.min(...xs); x <= Math.max(...xs); x += .5) for (let z = Math.min(...zs); z <= Math.max(...zs); z += .5) if (ip(x, z, r.umriss) && Math.min(...r.umriss.map((q, i) => sa(x, z, q, r.umriss[(i + 1) % r.umriss.length]))) > .3) P.push([x, z]);
        return D.haus.filter(h => !h.ix && P.some(q => ip(q[0], q[1], h.p))).map(h => h.nr); }) : [] }), RAEUME.map(r => r && r.id));
    if (!s.innen) w.push('Innenräume fehlen in der Seite');
    RAEUME.forEach((r, i) => { if (!r) { w.push('Raum ' + SOLL.vorlagen[i] + ' fehlt in den Daten'); return; }
      const c = JSON.parse(s.raeume[i] || 'null'); if (!c) { w.push(r.id + ' fehlt in der Seite'); return; } for (const x of c.waende) delete x.h; if (JSON.stringify(c) !== JSON.stringify(r)) w.push(r.id + ': Daten der Seite ≠ innen-daten.json');
      const h = s.huelle[i]; if (h.length !== 1 || h[0][0] !== 0 || h[0][1] !== JSON.stringify(r.huelle[0].p)) w.push(r.id + ': Hülle im Motor nicht genau ein Körper ohne Kollision (' + JSON.stringify(h.map(x => x[0])) + ')');
      // jeder Körper der Seite, der den Grundriss des Raums berührt, ist Hülle (ix 1) oder Nachbarteil mit Schnitt (ix 3) – aus den Daten der Seite, nicht aus dem Baukasten (LE6)
      const fremd = s.ueber[i]; if (fremd.length) w.push(r.id + ': ' + fremd.length + ' Körper über dem Grundriss ohne Schnitt');
      for (const n of ['vor der Tür', 'drinnen', 'von oben', 'isometrisch']) if (!s.orte.some(o => o[0].startsWith('Test: Innen – ' + NAME(r) + ' ' + n) && GR.gruppeOk(o[1]))) w.push('Sprungpunkt ' + NAME(r) + ' ' + n + ' fehlt'); });
    pr('Y0 Ladetest (lädt ohne Fehler, Räume gleich den Daten, Hülle ohne Kollision des Motors, Sprungpunkte)', w, ['geladen, ' + RAEUME.length + ' nahtlose Räume gleich den Daten, Hülle je ein Körper mit k = 0, je vier Sprungpunkte']);
    if (w.length) { await b.close(); console.log('ERGEBNIS: 0 von 6 – Abbruch nach Y0'); process.exit(1); }
  }
  await p.evaluate(() => {
    window.__t = {
      hin: n => { const i = D.orte.findIndex(o => o.n.startsWith(n)); sprung(i); for (const k in taste) taste[k] = 0; steht = bodenY(sp.x, sp.z, steht); return { x: sp.x, z: sp.z, y: steht }; },
      geh: (sek, gier) => { kam.modus = 1; kam.gier = gier; kam.neig = -.08; taste.KeyW = 1; const log = [];
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); steht = bodenY(sp.x, sp.z, steht); const z = __innen.zustand(); log.push([sp.x, sp.z, steht, z.raum, z.blende, blockiert(sp.x, sp.z, .3, steht) ? 1 : 0]); }
        taste.KeyW = 0; return log; },
      zust: () => Object.assign(__innen.zustand(), { x: sp.x, z: sp.z, y: steht }) };
  });
  { const w = [], info = [];
    for (const r of RAEUME) { const T = r.tueren[0]; await p.evaluate(n => __t.hin(n), 'Test: Innen – ' + NAME(r) + ' vor der Tür');
      const log = await p.evaluate(g => __t.geh(5, g), Math.atan2(-T.n[0], T.n[1])); const z = await p.evaluate(() => __t.zust());
      if (z.raum !== r.id || Math.abs(z.y - r.y0) > .01 || !imPoly(z.x, z.z, r.umriss)) w.push(r.id + ': nicht hinein (' + JSON.stringify(z) + ')');
      if (log.some(q => q[4] > 0)) w.push(r.id + ': Blende bei nahtlos'); else info.push(r.id + ': drinnen bei ' + z.y.toFixed(2) + ' m ohne Blende'); }
    pr('Y1 durch die Tür hinein (Motor, ohne Blende)', w, info);
  }
  { const w = [], info = [];
    for (const r of RAEUME) { let n = 0, raus = 0, inK = 0; const T = r.tueren[0];
      for (let k = 0; k < 16; k++) { await p.evaluate(nm => __t.hin(nm), 'Test: Innen – ' + NAME(r) + ' drinnen');
        const log = await p.evaluate(g => __t.geh(6, g), k * Math.PI / 8 + .05); let vor = true;
        for (const q of log) { n++; const drin = imPoly(q[0], q[1], r.umriss); if (vor && !drin && Math.hypot(q[0] - T.x, q[1] - T.z) > 1.2) raus++; vor = vor && drin; if (drin && q[5]) inK++; } }
      if (raus) w.push(r.id + ': ' + raus + ' Mal nicht an der Tür hinaus'); if (inK) w.push(r.id + ': ' + inK + ' Bilder in einem Körper');
      info.push(r.id + ': ' + n + ' Bilder in 16 Richtungen, hinaus nur durch die Tür, nie in einen Körper'); }
    pr('Y2 Wände halten (16 Richtungen, Motor)', w, info);
  }
  { const w = [], info = [];
    for (const r of RAEUME) { const T = r.tueren[0];
      await p.evaluate(([x, z, y]) => { sp.x = x; sp.z = z; steht = y; }, [T.innen.x, T.innen.z, T.innen.y]); await p.evaluate(() => { schritt(0); });
      await p.evaluate(g => __t.geh(4, g), Math.atan2(T.n[0], -T.n[1])); const z = await p.evaluate(() => __t.zust());
      if (z.raum !== null || imPoly(z.x, z.z, r.umriss)) w.push(r.id + ': nicht hinaus (' + JSON.stringify(z) + ')'); else info.push(r.id + ': draußen ' + Math.hypot(z.x - T.x, z.z - T.z).toFixed(1) + ' m vor der Tür'); }
    pr('Y3 durch die Tür wieder hinaus (Motor)', w, info);
  }
  { const w = [], bilder = [];
    for (const r of RAEUME) for (const [ort, drinnen] of [['drinnen', true], ['vor der Tür', false]]) for (const m of [0, 1, 2, 4]) {
      const q = await p.evaluate(([n, m]) => { __t.hin(n); sicht(m); kam.neig = m === 1 ? -.3 : kam.neig; schritt(0); zeichne(1 / 30); const R = window.__innenBild.umkreis, umgSoll = D.haus.filter(h => !h.ix && h.p.some(q => q) && (() => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const q of h.p) { x0 = Math.min(x0, q[0]); z0 = Math.min(z0, q[1]); x1 = Math.max(x1, q[0]); z1 = Math.max(z1, q[1]); } const dx = Math.max(x0 - sp.x, 0, sp.x - x1), dz = Math.max(z0 - sp.z, 0, sp.z - z1); return dx * dx + dz * dz <= R * R; })()).length;
        return Object.assign({ eye: eye.slice(), steht, bild: window.__innenBild, umgSoll }, __innen.zustand()); }, ['Test: Innen – ' + NAME(r) + ' ' + ort, m]);
      const nm = r.id + ' ' + ort + ' Sicht ' + (m + 1), oben = r.decke ? r.decke.y0 : r.dach;
      if (drinnen) {
        if (q.raum !== r.id) { w.push(nm + ': nicht drinnen'); continue; }
        if ((m === 1 || m === 2) && !imPoly(q.eye[0], q.eye[2], r.umriss)) w.push(nm + ': Kamera außerhalb');
        if ((m === 1 || m === 2) && q.eye[1] > oben - SOLL.kamera_decke + 1e-6) w.push(nm + ': Kamera über der Decke');
        if (m === 0 || m === 4) { if (Math.abs(q.bild.schnitt - (q.steht + SOLL.schnitt_ueber)) > 1e-6) w.push(nm + ': Schnitt ' + q.bild.schnitt); if (!(q.bild.geschnitten > 0)) w.push(nm + ': Dach/obere Stockwerke nicht geschnitten'); if (r.vorlage_id === 'kneipe' && !(q.bild.umgebung > 0)) w.push(nm + ': Nachbarhäuser im Umkreis nicht geschnitten (verdecken isometrisch den Raum)');
          if (q.umgSoll !== q.bild.umgebung) w.push(nm + ': ' + q.bild.umgebung + ' Nachbarkörper geschnitten, im Umkreis ' + q.bild.umkreis.toFixed(0) + ' m liegen ' + q.umgSoll); }
        else if (isFinite(q.bild.schnitt)) w.push(nm + ': schneidet');
      } else if (q.raum !== null || isFinite(q.bild.schnitt) || q.bild.geschnitten || q.bild.umgebung) w.push(nm + ': draußen geschnitten (' + JSON.stringify(q.bild) + ')');
      if (m !== 2 && (drinnen || m === 1)) { await p.evaluate(() => { document.getElementById('soll').style.display = 'none'; }); await p.waitForTimeout(1200); const fn = path.join(ROOT, 'art/karte3/innen', 'nahtlos-' + r.vorlage_id + (drinnen ? '' : '-draussen') + '-sicht' + (m + 1) + '.png'); await p.screenshot({ path: fn }); bilder.push(path.basename(fn)); } }
    pr('Y4 Sichten drinnen und draußen (Motor, zeichne)', w, ['drinnen: Schulter und Brust im Raum unter der Decke, von oben und isometrisch Schnitt bei Fußhöhe + ' + SOLL.schnitt_ueber + ' m mit Dach und oberen Teilen; draußen nichts geschnitten; Bilder: ' + bilder.join(', ')]);
  }
  // Y5 (Lauf 3, N7): nahe jedem Fenster der nahtlosen Räume (Kneipe, Lagerhalle, Kesselhaus) zeigt der Zettel dessen Fensterblick aus den Daten (Ziel und Abstand)
  { const w = [], info = []; const KH = DATEN.raeume.find(r => r.id === 'kesselhaus');
    for (const r of RAEUME.concat([KH])) for (const q of (r.fensterblick || [])) { const ey = Math.max(...r.ebenen.filter(e => e.y <= q.y).map(e => e.y));
      const t = await p.evaluate(([x, z, y]) => { sp.x = x; sp.z = z; steht = y; __innen.abbrechen(); for (let i = 0; i < 12; i++) schritt(1 / 30); return document.getElementById('innenZettel').innerText; }, [q.x - q.n[0] * 1.4, q.z - q.n[1] * 1.4, ey]);
      const soll = 'Fenster: ' + q.ziel + ' in ' + Number(q.abstand).toFixed(1) + ' m'; if (!t.includes(soll)) w.push(r.id + ' ' + q.fenster + ': Zettel ohne „' + soll + '“ (' + t.replace(/\n/g, ' | ').slice(0, 120) + ')'); else info.push(r.id + ' ' + q.fenster + ': ' + soll);
      // auch ohne steht (Füße aus bodenY wie im Spiel; zweiter Prüfer N7, Befund 6) – nur im Erdgeschoss, wo der Boden unten der Boden der Ebene ist
      if (ey === r.y0) { const t2 = await p.evaluate(([x, z]) => { sp.x = x; sp.z = z; steht = undefined; __innen.abbrechen(); for (let i = 0; i < 12; i++) schritt(1 / 30); return document.getElementById('innenZettel').innerText; }, [q.x - q.n[0] * 1.4, q.z - q.n[1] * 1.4]);
        if (!t2.includes(soll)) w.push(r.id + ' ' + q.fenster + ': ohne steht Zettel ohne „' + soll + '“'); } }
    pr('Y5 Lauf 3: Fensterblick am Fenster im Zettel (Motor)', w, info.length ? info : ['keine Fenster']); }
  await b.close();
  const n = erg.filter(e => e[1]).length; console.log('ERGEBNIS: ' + n + ' von ' + erg.length + ' Weltprüfungen grün'); process.exit(n === erg.length ? 0 : 1);
})();
