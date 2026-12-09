// THE BLOCK – Welttest H1d „Dinge frei von Türen“ (Lauf H 10, 09.12.2026, Auftrag 2026-12-09-1348-h1d; Bauzettel docs/plan/bauzettel-dinge-frei-mh.md).
// Prüft in der Spieldatei (F58: dieselben Daten wie test/k3-dinge-frei.cjs):
//   DW1 lädt ohne Fehler; Fundsachen (A8) und Geld da
//   DW2 Tonnen, Container (x, y, r, sp) in der Seite = art/karte3/fund-daten.json; Automaten (x, y) = art/karte3/geld-orte.json
//   DW3 der Kern legt den Sperrmüll an `sp` (nicht mehr auf die Tonne): an einem Sperrmüll-Abend jedes Sperrmüll-Ding an sp seiner Tonne
//   DW4 gezeichnet wird jedes Ding an seiner Lage mit seiner Drehung (kasten-Aufrufe der Fundsachen-Schicht nahe dem Sprungpunkt), kein Versatz 0,9 m
//   DW5 Sprungpunkt „Test: Dinge an der Tür“ in „Neu zum Testen“; dort ist der Container in Griffweite vom Standpunkt davor (vor) – Durchwühlen findet ihn
//   DW6 Sprungpunkte „Test: Geld – Geldautomat …“ stehen höchstens 3 m vor ihrem Automaten (sonst kein Zettel, geld_probe nah 3 m)
// Ausgangswert: dieselbe Prüfung gegen die Hauptfassung vor H1d (alte Daten) muss rot sein.
// Aufruf aus einem Arbeitsordner: node <repo>/test/k3-dinge-welt.cjs <datei>   → „DINGE-WELT: ALLES GRÜN“ oder Liste der roten Punkte
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const datei = process.argv[2]; if (!datei) { console.error('Datei fehlt'); process.exit(2); }
  const FD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/fund-daten.json'), 'utf8')), GO = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }); const f = [], E = {};
  const rot = (k, w) => { E[k] = E[k] || []; E[k].push(w); };
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message));
  await p.goto('file://' + datei);
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const fehler = await p.evaluate(() => window.__fehler || null); if (fehler) f.push('__fehler: ' + fehler);
  console.log('Datei:', datei, (fs.statSync(datei).size / 1e6).toFixed(2), 'MB');
  if (f.length) rot('DW1', f.join('; '));
  const da = await p.evaluate(() => !!(window.__ausbauA && window.__ausbauA().a8 && typeof D !== 'undefined' && D.k3fd && D.k3g));
  if (!da) rot('DW1', 'Fundsachen oder Geld fehlen in der Seite');
  if (!E.DW1) {
    // DW2
    const S = await p.evaluate(() => JSON.stringify([D.k3fd.tonnen.map(t => [t.id, t.x, t.y, t.r || 0, t.sp || null]), D.k3fd.container.map(c => [c.id, c.x, c.y, c.r || 0]), D.k3g.automaten.map(a => [a.id, a.x, a.y])]));
    const F = JSON.stringify([FD.tonnen.map(t => [t.id, t.x, t.y, t.r || 0, t.sp || null]), FD.container.map(c => [c.id, c.x, c.y, c.r || 0]), GO.automaten.map(a => [a.id, a.x, a.y])]);
    if (S !== F) rot('DW2', 'Lage in der Seite ≠ fund-daten.json/geld-orte.json'); else console.log('DW2 Lage in der Seite = Dateien:', FD.tonnen.length, 'Tonnen,', FD.container.length, 'Container,', GO.automaten.length, 'Automaten');
    // DW3 Sperrmüll-Abend
    const s3 = await p.evaluate(() => { const A = window.__ausbauA().a8, fd = A.fd, W = A.W, t0 = W.uhr.t;
      for (let d = Math.floor(t0 / 86400) + 1; d < Math.floor(t0 / 86400) + 40; d++) if (window.K3.Fund3.sperrmuell(fd.saat, d, fd.tonnen, fd.R).length) { W.uhr.t = (d - 1) * 86400 + 16.5 * 3600; break; }
      const T = new Map(D.k3fd.tonnen.map(t => [t.haus, t])), sp = fd.dinge().filter(d => d.art === 'sperrmuell');
      const falsch = sp.filter(d => { const t = T.get(d.haus); const q = t.sp || [t.x + 0.9, t.y]; return Math.abs(d.x - q[0]) > 0.01 || Math.abs(d.y - q[1]) > 0.01 || !t.sp; }).map(d => d.id);
      W.uhr.t = t0; return { n: sp.length, falsch: falsch.length, bsp: falsch.slice(0, 3) }; });
    console.log('DW3 Sperrmüll am Abend:', JSON.stringify(s3)); if (!s3.n) rot('DW3', 'kein Sperrmüll am Abend gefunden'); if (s3.falsch) rot('DW3', s3.falsch + ' Sperrmüll nicht an sp: ' + s3.bsp.join(', '));
    // DW5 Sprungpunkt
    const sp5 = await p.evaluate(() => { const i = D.orte.findIndex(o => o.n === 'Test: Dinge an der Tür'); return i < 0 ? null : [i, D.orte[i].k, D.orte[i].x, D.orte[i].z]; });
    if (!sp5) rot('DW5', 'Sprungpunkt „Test: Dinge an der Tür“ fehlt'); else if (sp5[1] !== 'Neu zum Testen') rot('DW5', 'Sprungpunkt nicht in „Neu zum Testen“');
    // DW4 Zeichnen (Fundsachen-Schicht allein über __k3zeichne: alle kasten-Aufrufe mitschreiben)
    const eye = sp5 ? [sp5[2], 0, sp5[3]] : [FD.container[0].x, 0, FD.container[0].y];
    const z4 = await p.evaluate((eye) => { const K = []; window.__k3zeichne((x, y, z, r, L, B, H) => K.push([x, z, r, L, B]), () => 0, eye, null); return K; }, eye);
    const dinge = FD.tonnen.map(t => [t.x, t.y, t.r || 0, 0.35]).concat(FD.container.map(c => [c.x, c.y, c.r || 0, 0.9])).filter(d => Math.abs(d[0] - eye[0]) + Math.abs(d[1] - eye[2]) <= 80);
    const getroffen = dinge.filter(d => z4.some(k => Math.abs(k[0] - d[0]) < 0.01 && Math.abs(k[1] - d[1]) < 0.01 && Math.abs(k[2] - d[2]) < 1e-3 && Math.abs(k[3] - d[3]) < 1e-3)).length;
    console.log('DW4 Dinge bis 80 m:', dinge.length, '· gezeichnet an Lage und Drehung:', getroffen, '· kasten-Aufrufe gesamt:', z4.length);
    if (!dinge.length || getroffen !== dinge.length) rot('DW4', (dinge.length - getroffen) + ' von ' + dinge.length + ' Dingen nicht an ihrer Lage/Drehung gezeichnet');
    if (sp5) { const r5 = await p.evaluate((i) => { __sprung(i); __schritt(0.05, 4); const A = window.__ausbauA().a8, W = A.W, c = D.k3fd.container.filter(c => c.vor).sort((a, b) => Math.hypot(a.tuer[0] - D.orte[i].x, a.tuer[1] - D.orte[i].z) - Math.hypot(b.tuer[0] - D.orte[i].x, b.tuer[1] - D.orte[i].z))[0];
        window.__sp.x = c.vor[0]; window.__sp.z = c.vor[1]; __schritt(0.05, 4); const r = A.fd.wuehle(); return { c: c.id, r: r && (r.ding || r.grund), pos: [W.spieler.x, W.spieler.y] }; }, sp5[0]);
      console.log('DW5 am Container:', JSON.stringify(r5)); if (r5.r !== r5.c) rot('DW5', 'Durchwühlen vom Standpunkt vor dem Container findet ' + r5.r + ' statt ' + r5.c); }
    // DW6 Geld-Sprungpunkte
    const g6 = await p.evaluate(() => D.orte.filter(o => o.n.startsWith('Test: Geld – Geldautomat')).map(o => { const a = D.k3g.automaten.filter(a => o.n.includes(a.bank)).map(a => Math.hypot(a.x - o.x, a.y - o.z)); return [o.n, Math.min(...a)]; }));
    console.log('DW6 Geld-Sprungpunkte:', JSON.stringify(g6)); if (g6.length < 2 || g6.some(g => g[1] > 3)) rot('DW6', 'Sprungpunkt weiter als 3 m vom Automaten: ' + JSON.stringify(g6));
  }
  if (E.DW1) for (const k of ['DW2', 'DW3', 'DW4', 'DW5', 'DW6']) rot(k, 'nicht gelaufen (DW1 rot)');
  for (const k of ['DW1', 'DW2', 'DW3', 'DW4', 'DW5', 'DW6']) console.log(k + ' ' + (E[k] ? 'ROT – ' + E[k].join('; ') : 'grün'));
  console.log(Object.keys(E).length ? 'DINGE-WELT: NICHT GRÜN (' + Object.keys(E).length + ' von 6 rot)' : 'DINGE-WELT: ALLES GRÜN');
  await b.close(); process.exit(Object.keys(E).length ? 1 : 0);
})();
