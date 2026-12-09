// THE BLOCK – Ladetest und Weltprüfung Innenräume in der Probe-Spieldatei (Spur E, AUSBAU-E; Auftrag 2026-11-29-2319-ausbau-e; F20, F58, F80).
// Rechnet mit den echten Motorfunktionen der Seite (schritt, bodenY, blockiert, frei, sprung, zeichne) in Rechenschritten – ohne Grafikkarte zählt die Logik, nicht die Bildrate.
// W0 lädt ohne Fehler, Kern = src/k3/innen.js, Daten = art/karte3/innen/innen-daten.json, Sprungpunkte · W1 Kesselhaus hinein und hinaus · W2 Treppe hinauf, Empore nicht herunter
// W3 Wände (16 Richtungen, hinaus nur durch die Tür) · W4 Laden mit Schnitt hin und zurück · W5 Kamera und Ausblenden in allen Sichten · W6 drinnen kein Einsteigen ins Auto.
// Gegenprobe: mit der Hauptspieldatei als Datei meldet W0 „Innenräume fehlen“. Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-innen-welt.cjs [datei]
// Nachtarbeit (30.11.2026): Sprungpunkte „Test: Innen – …“ jetzt 26 (10 aus Lauf 1, je zwei für Altbauwohnung, Plattenwohnung, Garage/Werkstatt, Keller – N1 –, je vier für Kneipe und Lagerhalle – N2); die neuen Räume prüfen test/k3-innen-vorlagen-welt.cjs und test/k3-innen-nahtlos-welt.cjs.
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const ROOT = path.join(__dirname, '..');
// Lauf 3: zwei Sprungpunkte mehr (Naht der Empore, oben an der Treppe) – 28
// Lauf 4 (N6a): ein Sprungpunkt mehr (Außentreppe oben) – 29
const SOLL = { orte: 29, schnitt_ueber: 2.6, tuer_aussen_m: 1.6, dt: 1 / 30, r_figur: 0.38 };
(async () => {
  const datei = process.argv[2] || path.join(ROOT, 'dist/der-block-karte3-probe-e.html');
  const KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), DATEN = fs.readFileSync(path.join(ROOT, 'art/karte3/innen/innen-daten.json'), 'utf8');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [], erg = [];
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } }); p.on('pageerror', e => f.push('Seitenfehler: ' + e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  const t0 = Date.now(); await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 200000 }); } catch (e) { f.push('lädt nicht in 200 s'); }
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB, geladen in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  const pr = (name, fehler, info) => { erg.push([name, !fehler.length]); console.log((fehler.length ? 'ROT  ' : 'OK   ') + name + '\n       ' + (fehler.length ? fehler : info).slice(0, 10).join('\n       ')); };
  // W0
  { const w = [...f]; const html = fs.readFileSync(datei, 'utf8');
    if (!html.includes(KERN)) w.push('Kern in der Seite ≠ src/k3/innen.js');
    const s = await p.evaluate(() => ({ innen: !!(typeof D !== 'undefined' && D.innen && window.__innen), daten: D.innen ? JSON.stringify(Object.assign({}, D.innen, { raeume: D.innen.raeume.map(r => r.waende ? Object.assign({}, r, { waende: r.waende.map(x => Object.assign({}, x, { h: undefined })) }) : r) })) : '',
      orte: D.orte.map(o => [o.n, o.k]) }));
    if (!s.innen) w.push('Innenräume fehlen in der Seite');
    else { const a = JSON.parse(DATEN), c = JSON.parse(s.daten); for (const r of c.raeume) for (const x of r.waende || []) delete x.h; if (JSON.stringify(a) !== JSON.stringify(c)) w.push('Daten der Seite ≠ art/karte3/innen/innen-daten.json'); }
    const neu = s.orte.filter(o => o[1] === 'Neu zum Testen'), innen = s.orte.filter(o => o[0].startsWith('Test: Innen – '));
    if (innen.length !== SOLL.orte || innen.some(o => !GR.gruppeOk(o[1])) || (GR.probe && neu.length !== innen.length)) w.push('Sprungpunkte: ' + innen.length + ' „Test: Innen – …“, ' + neu.length + ' in „Neu zum Testen“');
    pr('W0 Ladetest (lädt ohne Fehler, Kern und Daten gleich, Sprungpunkte)', w, ['geladen, Kern = src/k3/innen.js, Daten gleich, ' + innen.length + ' Sprungpunkte in „Neu zum Testen“']);
    if (w.length) { await b.close(); console.log('ERGEBNIS: 0 von 8 – Abbruch nach W0'); process.exit(1); }
  }
  // Hilfen in der Seite: gehen mit dem Motor (schritt + Bodenhöhe wie zeichne), Sprung über den Namen
  await p.evaluate(() => {
    window.__t = {
      ort: n => D.orte.findIndex(o => o.n.startsWith(n)),
      hin: (n) => { const i = __t.ort(n); sprung(i); for (const k in taste) taste[k] = 0; const gy = bodenY(sp.x, sp.z, steht); steht = gy; return { x: sp.x, z: sp.z, y: steht }; },
      geh: (sek, gier, tasten) => { kam.modus = 1; if (gier !== undefined) kam.gier = gier; kam.neig = -.08; for (const k of tasten || ['KeyW']) taste[k] = 1; const log = [];
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); const gy = bodenY(sp.x, sp.z, steht); steht = gy; log.push([sp.x, sp.z, steht, __innen.zustand().raum]); }
        for (const k in taste) taste[k] = 0; return log; },
      gehBis: (sek, gier) => { kam.modus = 1; kam.gier = gier; kam.neig = -.08; taste.KeyW = 1; const n0 = __innenLog.length; let nach = -1;      // bis gesetzt, dann Tasten los und Blende auslaufen lassen
        for (let i = 0; i < sek * 30; i++) { schritt(1 / 30); const gy = bodenY(sp.x, sp.z, steht); steht = gy; if (nach < 0 && __innenLog.length > n0) { nach = 0; for (const k in taste) taste[k] = 0; } if (nach >= 0 && ++nach > 15) break; }
        for (const k in taste) taste[k] = 0; return nach; },
      zust: () => Object.assign(__innen.zustand(), { x: sp.x, z: sp.z, y: steht, blick: sp.blick }),
    };
  });
  const I = JSON.parse(DATEN), KH = I.raeume[0], LA = I.raeume[1], imPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], q = P[j]; if ((a[1] > z) !== (q[1] > z) && x < (q[0] - a[0]) * (z - a[1]) / (q[1] - a[1]) + a[0]) c = !c; } return c; };
  // W1 Kesselhaus hinein und hinaus
  { const w = []; const T = KH.tueren[0];
    await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus vor der Tür'));
    const hin = await p.evaluate(g => __t.geh(4, g), Math.atan2(-T.n[0], T.n[1]));
    const drin = await p.evaluate(() => __t.zust());
    if (drin.raum !== KH.id || !imPoly(drin.x, drin.z, KH.umriss) || Math.abs(drin.y - KH.y0) > .01) w.push('nicht hinein: ' + JSON.stringify(drin));
    const raus = await p.evaluate(g => __t.geh(4, g), Math.atan2(T.n[0], -T.n[1]));
    const aus = await p.evaluate(() => __t.zust()); if (aus.raum !== null || imPoly(aus.x, aus.z, KH.umriss)) w.push('nicht hinaus: ' + JSON.stringify(aus));
    if (hin.concat(raus).some(q => !isFinite(q[0]) || !isFinite(q[2]))) w.push('ungültige Lage');
    pr('W1 Kesselhaus nahtlos hinein und hinaus (Motor)', w, ['hinein: drinnen bei Höhe ' + drin.y.toFixed(2) + ', hinaus: draußen bei ' + aus.y.toFixed(2)]);
  }
  // W2 Treppe hinauf, Empore nicht herunter außer über die Treppe
  { const w = []; const t = KH.treppen[0], yE = KH.ebenen[1].y;
    await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Fuß der Treppe'));
    await p.evaluate(g => __t.geh(7, g), Math.atan2(t.d[0], -t.d[1]));
    const oben = await p.evaluate(() => __t.zust()); if (Math.abs(oben.y - yE) > .01 || oben.ebene !== 1) w.push('nicht auf der Empore: ' + JSON.stringify(oben));
    const log = await p.evaluate(() => { const L = []; for (let k = 0; k < 40; k++) L.push(...__t.geh(1.5, (k * 2.39) % 6.283)); return L; });
    let unten = 0; for (const q of log) if (q[2] < yE - .01 && !imPoly(q[0], q[1], t.p)) unten++;
    if (unten) w.push(unten + ' Bilder unter der Empore ohne Treppe');
    // hinunter: an den Kopf der Treppe, dann gegen die Laufrichtung
    await p.evaluate(([x, z, y]) => { sp.x = x; sp.z = z; steht = y; }, [t.a[0] + t.d[0] * (t.l + .7), t.a[1] + t.d[1] * (t.l + .7), yE]);
    await p.evaluate(g => __t.geh(8, g), Math.atan2(-t.d[0], t.d[1]));
    const unten2 = await p.evaluate(() => __t.zust()); if (Math.abs(unten2.y - KH.y0) > .01) w.push('Treppe hinunter endet auf ' + unten2.y.toFixed(2));
    pr('W2 Treppe hinauf und hinunter, von der Empore nur über die Treppe (Motor)', w, ['oben auf ' + oben.y.toFixed(2) + ' m (Ebene ' + oben.ebene + '), hinunter wieder unten, ' + log.length + ' Bilder Zufallsweg oben: nie unten außer auf der Treppe (' + log.filter(q => q[2] < yE - .01).length + ' Bilder auf der Treppe)']);
  }
  // W3 Wände: aus der Halle in 16 Richtungen; hinaus nur durch die Tür
  { const w = []; const T = KH.tueren[0]; let durch = 0;
    for (let k = 0; k < 16; k++) {
      await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Halle unten'));
      const log = await p.evaluate(g => __t.geh(12, g), k * Math.PI / 8 + .05);
      for (let i = 1; i < log.length; i++) { const a = imPoly(log[i - 1][0], log[i - 1][1], KH.umriss), c = imPoly(log[i][0], log[i][1], KH.umriss);
        if (a && !c) { durch++; if (Math.hypot(log[i][0] - T.x, log[i][1] - T.z) > 1.2) w.push('Richtung ' + k + ': hinaus bei (' + log[i][0].toFixed(2) + ' | ' + log[i][1].toFixed(2) + '), nicht an der Tür'); } } }
    pr('W3 Wände: 16 Richtungen aus der Halle, hinaus nur durch die Tür (Motor)', w, ['16 Wege je 12 s, ' + durch + ' davon durch die Tür hinaus, keiner durch eine Wand']);
  }
  // W4 Laden mit Schnitt hin und zurück
  { const w = []; const T = LA.tueren[0];
    await p.evaluate(() => { __t.hin('Test: Innen – Laden vor der Tür'); __innenLog.length = 0; });
    await p.evaluate(g => __t.gehBis(4, g), Math.atan2(-T.n[0], T.n[1]));
    const drin = await p.evaluate(() => __t.zust());
    if (drin.raum !== LA.id || Math.hypot(drin.x - T.innen.x, drin.z - T.innen.z) > .05 || Math.abs(drin.y - T.innen.y) > .01) w.push('drinnen nicht hinter der Tür: ' + JSON.stringify(drin));
    const g2 = await p.evaluate(() => sp.blick); if (Math.abs(Math.atan2(Math.sin(g2 - T.innen.blick), Math.cos(g2 - T.innen.blick))) > .01) w.push('drinnen Blick ' + g2.toFixed(3) + ' statt ' + T.innen.blick);
    await p.evaluate(g => __t.gehBis(6, g), Math.atan2(T.n[0], -T.n[1]));
    const aus = await p.evaluate(() => Object.assign(__t.zust(), { frei: frei(sp.x, sp.z, .38, steht), log: __innenLog.length }));
    if (aus.raum !== null || Math.hypot(aus.x - T.aussen.x, aus.z - T.aussen.z) > .05) w.push('draußen nicht vor der Tür: ' + JSON.stringify(aus));
    if (Math.abs(Math.atan2(Math.sin(aus.blick - T.aussen.blick), Math.cos(aus.blick - T.aussen.blick))) > .01) w.push('draußen Blick nicht nach draußen');
    if (!aus.frei) w.push('Platz vor der Tür im Motor gesperrt'); if (aus.log !== 2) w.push(aus.log + ' Mal gesetzt statt 2');
    const sh = await p.evaluate(() => { kam.modus = 1; zeichne(0); return document.getElementById('innenBlende').style.opacity; });
    pr('W4 Laden mit Schnitt hin und zurück (Motor)', w, ['drinnen hinter der Tür (Blick in den Raum), draußen ' + Math.hypot(aus.x - T.x, aus.z - T.z).toFixed(2) + ' m vor derselben Tür, Platz frei, zweimal gesetzt, Blende jetzt ' + sh]);
  }
  // W5 Kamera und Ausblenden: echte Kamera aus zeichne(), alle Sichten; Bilder
  { const w = []; const bilder = [];
    for (const [ort, raum] of [['Test: Innen – Kesselhaus Halle unten', KH], ['Test: Innen – Kesselhaus Empore', KH], ['Test: Innen – Laden Verkaufsraum', LA], ['Test: Innen – Kesselhaus vor der Tür', null]]) {
      for (const m of [0, 1, 2, 4]) {
        const r = await p.evaluate(([ort, m]) => { __t.hin(ort); sicht(m); kam.neig = m === 1 ? -.3 : kam.neig; schritt(0); zeichne(1 / 30); return Object.assign({ eye: eye.slice(), steht, bild: window.__innenBild, huellen: D.haus.filter(h => h.ix === 1).length }, __innen.zustand()); }, [ort, m]);   // draußen fehlen genau die Wände der Hüllen (seit N2: Kesselhaus 4, Kneipe 1, Lagerhalle 1)
        const name = ort.replace('Test: Innen – ', '') + ' Sicht ' + (m + 1);
        if (raum) {
          if (r.raum !== raum.id) { w.push(name + ': nicht drinnen'); continue; }
          if ((m === 1 || m === 2) && !imPoly(r.eye[0], r.eye[2], raum.umriss)) w.push(name + ': Kamera außerhalb des Raums');
          const soll = m === 0 || m === 4 ? r.steht + SOLL.schnitt_ueber : null;
          if (soll !== null && Math.abs(r.bild.schnitt - soll) > 1e-6) w.push(name + ': Schnitt ' + r.bild.schnitt + ' statt ' + soll);
          if (soll === null && r.bild.schnitt !== null && isFinite(r.bild.schnitt)) w.push(name + ': schneidet in Sicht ' + (m + 1));
          if (raum.art === 'nahtlos' && (m === 0 || m === 4) && r.bild.weg <= 4) w.push(name + ': Dach nicht ausgeblendet');
        } else if (r.raum !== null || isFinite(r.bild.schnitt) || r.bild.weg !== r.huellen || r.bild.geschnitten) w.push(name + ': draußen wird ausgeblendet (' + JSON.stringify(r.bild) + ')');
        if (raum && raum.art === 'nahtlos' && (m === 0 || m === 4) && !(r.bild.geschnitten > 0)) w.push(name + ': Nachbarteile und Dach nicht mit Schnitt gezeichnet');
        if (m !== 2) { await p.evaluate(() => { document.getElementById('soll').style.display = 'none'; }); await p.waitForTimeout(1200); const fn = path.join(ROOT, 'art/karte3/innen', 'welt-' + (raum ? raum.id.split(':')[0] : 'draussen') + '-' + ort.split('– ')[1].split(' ')[1].replace(/[^a-zäöü]/gi, '') + '-sicht' + (m + 1) + '.png'); await p.screenshot({ path: fn }); bilder.push(path.basename(fn)); }
      } }
    pr('W5 Kamera und Ausblenden in allen Sichten (Motor, zeichne)', w, ['Schulter und Brust im Raum, von oben und isometrisch Schnitt bei Spielerhöhe + ' + SOLL.schnitt_ueber + ' m, Dach weg; draußen nichts ausgeblendet; Bilder: ' + bilder.length]);
  }
  // W6 drinnen kein Einsteigen
  { const w = []; await p.evaluate(() => __t.hin('Test: Innen – Laden Verkaufsraum'));
    const r = await p.evaluate(() => { if (typeof autoHer === 'function') { const i0 = imAuto; einAus(); return { vorher: !!i0, nachher: !!imAuto }; } return { fehlt: true }; });
    if (r.nachher) w.push('drinnen ins Auto gestiegen');
    const T = LA.tueren[0], g = await p.evaluate(([x, z]) => blockiert(x, z, .3), [T.aussen.x + T.n[0] * 2, T.aussen.z + T.n[1] * 2]); if (g) w.push('drinnen sperrt blockiert ohne Höhe (Passanten) die Straße');
    // Sicht 5: der Türdurchgang dreht die Ansicht nicht
    const g0 = Math.atan2(-T.n[0], T.n[1]);
    const iso = await p.evaluate(g => { __t.hin('Test: Innen – Laden vor der Tür'); sicht(4); kam.gier = g; taste.KeyW = 1; const a0 = __innenLog.length; let n = -1;
      for (let i = 0; i < 150; i++) { schritt(1 / 30); const gy = bodenY(sp.x, sp.z, steht); steht = gy; if (n < 0 && __innenLog.length > a0) { n = 0; taste.KeyW = 0; } if (n >= 0 && ++n > 15) break; }
      taste.KeyW = 0; return { gier: kam.gier, modus: kam.modus, raum: __innen.zustand().raum }; }, g0);
    if (iso.raum !== LA.id) w.push('Sicht 5: nicht in den Laden gekommen'); else if (Math.abs(iso.gier - g0) > 1e-9 || iso.modus !== 4) w.push('Sicht 5 dreht beim Türdurchgang (' + iso.gier.toFixed(3) + ' statt ' + g0.toFixed(3) + ')');
    await p.evaluate(() => sicht(1));
    pr('W6 drinnen kein Einsteigen, Passanten sehen die Straße, Sicht 5 ohne Drehung', w, ['einAus drinnen ohne Wirkung, blockiert ohne Höhe draußen frei, Sicht 5 durch die Ladentür ohne Drehung']); }
  // W7 (Lauf 3, Befunde 14 und 3 des zweiten Prüfers): an der Naht zweier Emporenplatten im Zickzack über die Naht – nie tiefer als die Empore;
  // oben an der Treppe in Sicht 2 in 8 Richtungen je 40 Bilder: wo die Kamera gehoben ist, liegt sie über dem Scheitel und nicht in der Empore, mindestens eine Richtung hebt sich
  { const w = []; const yE = KH.ebenen[1].y, dk = KH.empore_dicke || 0;
    await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus Empore an der Naht'));
    const start = await p.evaluate(() => __t.zust()); if (Math.abs(start.y - yE) > .01) w.push('Sprungpunkt nicht auf der Empore: ' + start.y);
    const log = await p.evaluate(() => { const L = []; const g0 = Math.atan2(-0.163, -0.987); for (let k = 0; k < 8; k++) L.push(...__t.geh(.5, g0 + (k % 2 ? .5 : -.5) + (k >= 4 ? Math.PI : 0))); return L; });
    const tief = log.filter(q => q[2] < yE - .01); if (tief.length) w.push(tief.length + ' Bilder unter der Empore an der Naht, z. B. (' + tief[0].slice(0, 3).map(v => v.toFixed(3)).join(' | ') + ')');
    await p.evaluate(() => __t.hin('Test: Innen – Kesselhaus oben an der Treppe'));
    const K = await p.evaluate(() => { const A = []; const y = steht; for (let k = 0; k < 8; k++) { kam.modus = 1; kam.gier = k * Math.PI / 4 + .1; kam.neig = -.08; for (let i = 0; i < 40; i++) zeichne(1 / 30); A.push({ nah: !!window.__innenNah, eye: eye.slice(), y }); } return A; });
    let hoch = 0; for (const q of K) { if (!q.nah) continue; hoch++; if (q.eye[1] < q.y + 1.6 + .7 - 1e-6) w.push('gehoben nur auf ' + (q.eye[1] - q.y).toFixed(2) + ' m');
      if (KH.boeden.some(bb => bb.ebene > 0 && q.eye[1] >= bb.y - dk - .3 && q.eye[1] <= bb.y + .3 && imPoly(q.eye[0], q.eye[2], bb.p))) w.push('Kamera in der Empore (' + q.eye.map(v => v.toFixed(2)).join(' | ') + ')'); }
    if (!hoch) w.push('oben an der Treppe in keiner Richtung gehoben');
    pr('W7 Lauf 3: Naht der Empore trägt, Kamera oben an der Treppe (Motor)', w, [log.length + ' Bilder im Zickzack über die Naht, immer auf ' + yE.toFixed(2) + ' m; oben an der Treppe in ' + hoch + ' von 8 Richtungen gehoben, über dem Scheitel und nicht in der Empore']); }
  await b.close();
  const n = erg.filter(e => e[1]).length; console.log('ERGEBNIS: ' + n + ' von ' + erg.length + ' Weltprüfungen grün'); process.exit(n === erg.length ? 0 : 1);
})();
