// THE BLOCK – Ladetest B1f „Lange Wagen neben der Nachbarspur“ in der Probe-Spieldatei der Spur B (Lauf 10, 29.11.2026, Auftrag 2026-11-29-0918-ausbau-b; Bauzettel docs/plan/bauzettel-nebenspur-ab.md).
// Lädt die Datei, prüft, dass der Verkehrskern darin die Regel trägt (NB, nebenspur) und der Sprungpunkt der Spur da ist, springt hin und setzt am Knick des Wallrings (Richtung 101) über den Kern
// der Datei Paare ein: ein 12-m-Wagen auf der äußeren Spur, ein 4,4-m-Wagen daneben (Versatz −8 … +8 m), beide mit dem Tempo der Richtung, 30 m vor dem Knick; gerechnet über die Spielschleife (__schritt).
// Gezählt: Zusammenstöße des Kerns zwischen den beiden. Fall nicht leer: ohne Regel (NB.lang_m = ∞) berühren sie sich in mindestens 3 Fällen.
// Gegenprobe: dieselbe Prüfung an der Gamedesign-Probe (Kern ohne B1f) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-nebenspur-welt.cjs [datei] [--gegenprobe]   → „B1F WELT: ok“ oder „B1F WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const SOLL = { punkt: 'Test: Verkehr B – Sattelzug neben der Nachbarspur am Knick (Wallring, behoben)', gruppe: 'Neu zum Testen', r: 101, versatz: [-8, -6, -4, -2, 0, 2, 4, 6, 8], vor: 30, sek: 12, leer_min: 3,
  // Lage des Knicks der äußeren Spur (Mitte der drei Stützpunkte) – die Engstelle beginnt dort für 12/4,4 m mit der Nase rund 33 m nach dem Anfang (b10-b1-flackern.txt)
  eng_d: 33 };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=8');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const hat = await p.evaluate(() => !!(window.__k3 && window.__k3()));
  if (!hat) f.push('kein Verkehr Karte 3 in der Datei (__k3 fehlt)');
  let r = null;
  if (hat) {
    const kern = await p.evaluate(() => { const { V } = __k3(), V3 = (window.K3 || {}).Verkehr3 || {}; return { nb: !!V3.NB, fn: typeof V.nebenspur === 'function' }; });
    if (!kern.nb || !kern.fn) f.push('Verkehrskern ohne B1f (NB oder nebenspur fehlt)');
    const ort = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, SOLL.punkt);
    if (!ort) f.push('Sprungpunkt fehlt: ' + SOLL.punkt); else if (!GR.gruppeOk(ort.k) || ort.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text');
    if (ort && kern.nb) {
      await p.addStyleTag({ content: '#hilfe,#dev{display:none}' });
      r = await p.evaluate(([o, S]) => {
        sprung(o.i); __kam.modus = 1;
        const { V } = __k3(), V3 = K3.Verkehr3, R = V.N.richtungen[S.r], tempo = R.tempo, aus = [];
        const B = V.N.boegen.filter(q => q.nach[0] === S.r), raus = i => (V.seg.get('S' + S.r + '_' + i).raus || [])[0];
        const ein = (i, pos, l) => { // Nase an Lage pos der Spur i; davor im Bogen aus derselben Richtung
          if (pos >= 0.5) return ['S' + S.r + '_' + i, pos];
          const b0 = B.find(q => q.nach[1] === i && B.some(z => z.nach[1] !== i && z.von[0] === q.von[0])); if (!b0) return null; const L = V.seg.get('B' + b0.id).L.l; return L + pos >= 0.5 ? ['B' + b0.id, L + pos] : null; };
        const fall = (o_, ohne) => {
          const l0 = V3.NB.lang_m; if (ohne) V3.NB.lang_m = Infinity; const z0 = V.z.zusammenstoss, st = V.stoss, paar = new Set(); let stoss = 0;
          const a = ein(1, S.eng_d - S.vor, 12), c = ein(0, S.eng_d - S.vor + o_ - 4.6, 4.4); if (!a || !c) { V3.NB.lang_m = l0; return null; }
          const A = V.neu(a[0], a[1], { laenge: 12, klasse: 'gross', v: tempo, ziel: -1 }), C = V.neu(c[0], c[1], { laenge: 4.4, klasse: 'normal', v: tempo, ziel: -1 });
          for (const [w, i] of [[A, 1], [C, 0]]) { const j = raus(i); if (j !== undefined) { w.weg = [j]; w.ziel = V.N.boegen[j].nach[0]; } }
          paar.add(A.nr); paar.add(C.nr);
          V.stoss = function (x, y, wie) { if (wie === 'welt' && paar.has(x.nr) && paar.has(y.nr)) stoss++; return st.call(this, x, y, wie); };
          try { for (let k = 0; k < S.sek * 30; k++) __schritt(1 / 30, 1); } finally { V.stoss = st; V3.NB.lang_m = l0; }
          for (const w of [A, C]) if (V.autos.includes(w)) V.entferne(w, 'test');
          return stoss;
        };
        let mit = 0, ohne = 0, faelle = 0, leer = 0;
        for (const o_ of S.versatz) { const m = fall(o_, false), n = fall(o_, true); if (m === null || n === null) continue; faelle++; mit += m; if (n > 0) leer++; ohne += n; aus.push(o_ + ': ' + m + '/' + n); }
        return { faelle, mit, ohne, leer, aus };
      }, [ort, SOLL]);
      if (r.faelle !== SOLL.versatz.length) f.push('nur ' + r.faelle + ' von ' + SOLL.versatz.length + ' Fällen aufstellbar');
      if (r.mit) f.push(r.mit + ' Zusammenstöße zwischen langem und kurzem Wagen');
      if (r.leer < SOLL.leer_min) f.push('Fall leer: ohne Regel nur ' + r.leer + ' Fälle mit Berührung');
      await p.screenshot({ path: 'b1f_welt_knick.png' });
    }
  }
  await b.close();
  return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei);
  console.log('Datei: ' + datei.split('/').pop());
  if (r) console.log('Wallring-Knick, ' + r.faelle + ' Paare 12/4,4 m: Zusammenstöße mit Regel ' + r.mit + ', ohne Regel ' + r.ohne + ' (' + r.leer + ' Fälle) · je Versatz mit/ohne: ' + r.aus.join(', '));
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B1f): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B1f): GRÜN – FEHLER, die Prüfung merkt den alten Kern nicht'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B1F WELT: FEHLER ' + JSON.stringify(f) : 'B1F WELT: ok'); process.exit(f.length ? 1 : 0);
})();
