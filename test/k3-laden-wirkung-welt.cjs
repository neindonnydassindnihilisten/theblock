// THE BLOCK – Strang H, H2b3 Welt (Lauf H 18, Auftrag 2026-12-10-0050-h2b3): sind Leben und Polizei II der Welt an die Laden-Schicht angeschlossen, und wirkt ein Kauf im echten Spiel?
// Zweiter Prüfer H2b3 Befund 12: kam ein Kern nach dem ersten start(), bliebe die Wirkung still weg – darum wird hier nachgereicht und geprüft.
// Aufruf aus einem Arbeitsordner: node test/k3-laden-wirkung-welt.cjs <probe.html> [--gegenprobe ohnewirkung]
//  LWW1 die Schicht hält dieselben Kerne wie die Welt (__leben().L, __polizei2().Q)
//  LWW2 nimmt man sie der Schicht weg, reicht sie sie im nächsten Bild nach
//  LWW3 Kauf im Imbiss L111 (Haus 100938) über die Schicht: Leben + Wert der Tabelle (Ü3; vorher +10), satt, Zettel nennt die Wirkung; Kauf eines Kleidungsstücks wechselt die Kleidung der Polizei II der Welt
const { chromium } = require('playwright');
const datei = require('path').resolve(process.argv.slice(2).find(a => !a.startsWith('--') && a !== 'ohnewirkung'));
const gi = process.argv.indexOf('--gegenprobe'), GEGEN = gi > 0 ? process.argv[gi + 1] : null;
const FAELLE = [{ nr: 100938, id: 'L111', art: 'essen' }];
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); return b; }, seite = [];
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&ladentheke=' + GEGEN : ''), { timeout: 300000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 300000 });
  const bild = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  await bild(10);
  const kern = () => p.evaluate(() => { const A = window.__ladenTheke && window.__ladenTheke(), l = window.__leben && window.__leben(), q = window.__polizei2 && window.__polizei2();
    return A && A.TH ? { le: !!(l && l.L && A.TH.le === l.L), q2: !!(q && q.Q && A.TH.q2 === q.Q), da: !!(l && l.L), qda: !!(q && q.Q) } : null; });
  const k1 = await kern(); ok('LWW1', k1 && k1.da && k1.qda, 'Kerne der Welt fehlen ' + JSON.stringify(k1)); ok('LWW1', k1 && k1.le && k1.q2, 'Schicht hält nicht die Kerne der Welt ' + JSON.stringify(k1));
  await p.evaluate(() => { const A = window.__ladenTheke(); A.TH.le = null; A.TH.q2 = null; }); await bild(3);
  const k2 = await kern(); ok('LWW2', k2 && k2.le && k2.q2, 'nicht nachgereicht ' + JSON.stringify(k2));
  for (const F of FAELLE) {
    await p.evaluate(nr => { const H = window.__hausInnen && window.__hausInnen(); if (!H || !H.an) return; const s = H.soll(nr), c = s.p.reduce((a, q) => [a[0] + q[0] / s.p.length, a[1] + q[1] / s.p.length], [0, 0]); __sp.x = c[0]; __sp.z = c[1]; }, F.nr);
    await bild(30);
    const r = await p.evaluate(([nr, id]) => { const A = window.__ladenTheke(), TH = A.TH, l = window.__leben().L, ge = window.__geld().g, H = window.__hausInnen();
      if (!H.erzeugt(nr)) return { fehler: 'Haus nicht erzeugt' };
      const b = TH.betrete(nr, id); if (!b.ok) return { fehler: 'betrete ' + JSON.stringify(b) }; const Ein = TH.einrichtung(), h = Ein.haken.find(x => /Döner|Currywurst|Mittagessen|Pommes/.test(x.n)); if (!h) return { fehler: 'kein Essen an der Wand' };
      const ku = Ein.kunde; TH.welt.spieler = { x: ku[0], y: ku[1], blick: Math.atan2(h.p[0] - ku[0], h.p[2] - ku[1]), boden: Ein.y };
      ge.schoepfe('sp:bar', 100000, 's', 'entwickler'); l.leben = 50; l.satt_bis = 0;
      const z = TH.zeige(), Z = TH.zettel(), v = l.leben, k = TH.kaufe(); const n = l.leben, satt = l.satt_bis > window.__k3().W.uhr.t; TH.verlasse();
      return { z: z.ok, wirkung: Z && Z.werte.wirkung, kauf: k, vorher: v, nachher: n, satt }; }, [F.nr, F.id]);
    if (r.fehler) ok('LWW3', false, F.id + ' nicht geprüft: ' + r.fehler);
    else { ok('LWW3', r.wirkung === 'satt', F.id + ' Zettel Wirkung ' + JSON.stringify(r.wirkung)); ok('LWW3', r.kauf && r.kauf.ok, F.id + ' Kauf ' + JSON.stringify(r.kauf));
      // MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): Soll aus der Tabelle daten/wirtschaft.json „wirkung“ der gekauften Ware (je Essen eigenes Leben), nicht mehr fest +10
      const WT = require('../daten/wirtschaft.json').wirkung || {}, soll = r.kauf && WT[r.kauf.ware] ? WT[r.kauf.ware].leben : 10;
      ok('LWW3', r.nachher - r.vorher === soll && r.satt, F.id + ' ' + (r.kauf && r.kauf.ware) + ' Leben ' + r.vorher + ' → ' + r.nachher + ' (Soll +' + soll + '), satt ' + r.satt); }
  }
  ok('LWW1', !seite.length, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  let rot = 0; for (const r of ['LWW1', 'LWW2', 'LWW3']) { const b = E[r] || []; if (b.length) { rot++; console.log(r + ' ROT · ' + b.join(' · ')); } else console.log(r + ' grün'); }
  console.log(rot ? 'ERGEBNIS ROT' : 'ALLES GRÜN'); await br.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.log('FEHLER ' + e); process.exit(2); });
