// THE BLOCK – Ladetest B1g „Lange Wagen und die Gegenrichtung am Knick“ in der Probe-Spieldatei der Spur B (Lauf 11, 29.11.2026, Auftrag 2026-11-29-1522-ausbau-b; Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md).
// Lädt die Datei, prüft, dass der Verkehrskern darin die Regel trägt (GG, gegenspur) und der Sprungpunkt der Spur da ist, springt hin und setzt am Knick des Wallrings (Richtung 97 gegen 96) über den Kern
// der Datei Paare ein: ein 12-m-Wagen auf Richtung 97, ein 4,4-m-Wagen auf der Gegenrichtung 96 (Versatz −20 … +20 m), beide mit dem Tempo der Richtung, 40 m vor ihrer Lage bei der ersten Berührung
// (Abtastung b1g-abtastung.txt: Nase 74,0 / 32,4 m); gerechnet über die Spielschleife (__schritt). Gezählt: Zusammenstöße des Kerns zwischen den beiden. Fall nicht leer: ohne Regel (GG.min_l = ∞)
// berühren sie sich in mindestens 3 Fällen. Gegenprobe: dieselbe Prüfung an der Probe vor B1g muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-gegenrichtung-welt.cjs [datei] [--gegenprobe]   → „B1G WELT: ok“ oder „B1G WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const SOLL = { punkt: 'Test: Verkehr B – Sattelzug wartet am Knick auf den Gegenverkehr (Wallring, StVO § 6)', gruppe: 'Neu zum Testen', versatz: [-20, -15, -10, -5, 0, 5, 10, 15, 20], vor: 40, sek: 20, leer_min: 3,
  // die drei Engstellen 12/4,4 m am Wallring: Richtung, Gegenrichtung, Lage der Nasen bei der ersten Berührung (eigene Abtastung art/karte3/ausbau-b/b1g-abtastung.txt)
  stellen: [[97, 96, 74.0, 32.4], [101, 100, 32.0, 39.4], [117, 116, 96.5, 25.9]] };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=8');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const hat = await p.evaluate(() => !!(window.__k3 && window.__k3()));
  if (!hat) f.push('kein Verkehr Karte 3 in der Datei (__k3 fehlt)');
  let r = null;
  if (hat) {
    const kern = await p.evaluate(() => { const { V } = __k3(), V3 = (window.K3 || {}).Verkehr3 || {}; return { nb: !!V3.GG, fn: typeof V.gegenspur === 'function' }; });
    if (!kern.nb || !kern.fn) f.push('Verkehrskern ohne B1g (GG oder gegenspur fehlt)');
    const ort = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, SOLL.punkt);
    if (!ort) f.push('Sprungpunkt fehlt: ' + SOLL.punkt); else if (!GR.gruppeOk(ort.k) || ort.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text');
    if (ort && kern.nb) {
      await p.addStyleTag({ content: '#hilfe,#dev{display:none}' });
      r = await p.evaluate(([o, S]) => {
        sprung(o.i); __kam.modus = 1;
        const { V } = __k3(), V3 = K3.Verkehr3, aus = [];
        // Nase an Lage pos der Spur (r, 0); davor im Bogen, der aus einer anderen Kante kommt (kein Wendebogen; derselben Straße zuerst, wie test/k3-gegenrichtung.cjs), sonst auf der Spur davor
        const ein = (r, pos) => {
          if (pos >= 0.5) return { seg: 'S' + r + '_0', d: pos, weg: [] };
          const K = V.N.richtungen[r].kante, BB = V.N.boegen.filter(q => q.nach[0] === r && q.nach[1] === 0 && V.N.richtungen[q.von[0]].kante !== K), b0 = BB.find(q => V.N.richtungen[q.von[0]].strasse === V.N.richtungen[r].strasse) || BB[0]; if (!b0) return null;
          const L = V.seg.get('B' + b0.id).L.l; if (L + pos >= 0.5) return { seg: 'B' + b0.id, d: L + pos, weg: [] };
          const sv = V.seg.get('S' + b0.von[0] + '_' + b0.von[1]); return sv && sv.L.l + L + pos >= 0.5 ? { seg: sv.id, d: sv.L.l + L + pos, weg: [b0.id] } : null; };
        const raus = r => (V.seg.get('S' + r + '_0').raus || [])[0];
        const fall = (st_, o_, ohne) => {
          // die Zonen sind je Spur und Länge zwischengespeichert: beim Umschalten leeren (sonst galt die Regel im Lauf „ohne“ weiter)
          const l0 = V3.GG.min_l; if (ohne) V3.GG.min_l = Infinity; V.ggZ = new Map(); const st = V.stoss, paar = new Set(); let stoss = 0;
          const [R_, G_, di, dj] = st_;
          const a = ein(R_, di - S.vor), c = ein(G_, dj - S.vor + o_); if (!a || !c) { V3.GG.min_l = l0; return null; }
          const A = V.neu(a.seg, a.d, { laenge: 12, klasse: 'gross', v: V.N.richtungen[R_].tempo, ziel: -1, fahrstil: 'normal', wunsch: 1 }), C = V.neu(c.seg, c.d, { laenge: 4.4, klasse: 'normal', v: V.N.richtungen[G_].tempo, ziel: -1, fahrstil: 'normal', wunsch: 1 });
          for (const [w, q, r] of [[A, a, R_], [C, c, G_]]) { const j = raus(r); const weg = q.weg.concat(j === undefined ? [] : [j]); if (weg.length) { w.weg = weg; w.ziel = V.N.boegen[weg[weg.length - 1]].nach[0]; } }
          paar.add(A.nr); paar.add(C.nr);
          V.stoss = function (x, y, wie) { if (wie === 'welt' && paar.has(x.nr) && paar.has(y.nr)) stoss++; return st.call(this, x, y, wie); };
          try { for (let k = 0; k < S.sek * 30; k++) __schritt(1 / 30, 1); } finally { V.stoss = st; V3.GG.min_l = l0; V.ggZ = new Map(); }
          for (const w of [A, C]) if (V.autos.includes(w)) V.entferne(w, 'test');
          return stoss;
        };
        let mit = 0, ohne = 0, faelle = 0, leer = 0;
        for (const st_ of S.stellen) for (const o_ of S.versatz) { const m = fall(st_, o_, false), n = fall(st_, o_, true); if (m === null || n === null) continue; faelle++; mit += m; if (n > 0) leer++; ohne += n; aus.push(st_[0] + '/' + o_ + ': ' + m + '/' + n); }
        return { faelle, mit, ohne, leer, aus };
      }, [ort, SOLL]);
      if (r.faelle !== SOLL.versatz.length * SOLL.stellen.length) f.push('nur ' + r.faelle + ' von ' + SOLL.versatz.length * SOLL.stellen.length + ' Fällen aufstellbar');
      if (r.mit) f.push(r.mit + ' Zusammenstöße zwischen langem Wagen und Gegenverkehr');
      if (r.leer < SOLL.leer_min) f.push('Fall leer: ohne Regel nur ' + r.leer + ' Fälle mit Berührung');
      await p.screenshot({ path: 'b1g_welt_knick.png' });
    }
  }
  await b.close();
  return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei);
  console.log('Datei: ' + datei.split('/').pop());
  if (r) console.log('Wallring-Knicke 97/96, 101/100, 117/116, ' + r.faelle + ' Paare 12/4,4 m (Gegenrichtung): Zusammenstöße mit Regel ' + r.mit + ', ohne Regel ' + r.ohne + ' (' + r.leer + ' Fälle) · je Versatz mit/ohne: ' + r.aus.join(', '));
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B1g): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B1g): GRÜN – FEHLER, die Prüfung merkt den alten Kern nicht'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B1G WELT: FEHLER ' + JSON.stringify(f) : 'B1G WELT: ok'); process.exit(f.length ? 1 : 0);
})();
