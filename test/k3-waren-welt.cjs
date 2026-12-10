// THE BLOCK – Ü3 in der Welt (Strang M, Auftrag 2026-12-10-1140-ue3): Aktionsmenü und Theke kaufen im echten Spiel dieselbe Ware zum selben Preis mit derselben Wirkung.
// Aufruf aus einem Arbeitsordner: node test/k3-waren-welt.cjs <probe.html>
//  WW1 Menü L am Imbiss L111: je Essen der Tabelle eine Zeile „[Ware] Preis“ (Preis der Wirtschaft), am Kleidungsladen je Stück eine Zeile
//  WW2 Aktion „Essen“ mit Currywurst: Bargeld − Preis der Wirtschaft, Lager −1, Leben + Wert der Tabelle (Soll aus daten/wirtschaft.json)
//  WW3 dieselbe Ware an der Theke im selben Ausgangszustand: gleiches Bargeld, gleiches Leben
'use strict';
const { chromium } = require('playwright'), path = require('path');
const datei = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')));
const WT = require('../daten/wirtschaft.json').wirkung || {};
const NR = 100938, ID = 'L111', WARE = 'Currywurst';
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 960, height: 600 } }); const fehler = []; p.on('pageerror', e => fehler.push(String(e).slice(0, 200)));
  await p.goto('file://' + datei + '?uhr=12');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); await p.waitForTimeout(2000);
  // Figur an den Imbiss-Punkt der Aktionen (leben-daten, D.k3lb.essen), Geld für alle Zeilen
  await p.evaluate(id => { const q = D.k3lb.essen.find(x => x.id === id); __sp.x = q.x; __sp.z = q.y; const g = window.__aktionen().T.G; g.schoepfe('sp:bar', 100000, 's', 'entwickler'); }, ID);
  await p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), 10);
  let r = await p.evaluate(([nr, id, ware]) => {
    const AK = window.__aktionen(), T = AK.T, L = T.Wi.laeden.get(id), l = T.L, ge = T.G, TH = window.__ladenTheke().TH, H = window.__hausInnen();
    const bar = () => { const s = ge.stand('sp:bar'); return s.s + s.w; };
    const out = { waren3: !!(window.K3 && K3.Waren3) };
    // Uhr auf eine offene Zeit des Imbiss
    for (let tag = 0, ok = false; tag < 7 && !ok; tag++) for (let h = 10; h < 22; h++) if (T.Wi.offen(L, tag, h * 60 + 30)) { T.W.uhr.t = tag * 86400 + (h * 60 + 30) * 60; ok = true; break; }
    l.leben = 50; l.satt_bis = 0; for (const x of L.ware) x.bestand = Math.max(x.bestand, 3);   // verletzt und hungrig, sonst bietet das Menü kein Essen an (machbar: gesund/satt)
    out.zeilen = (AK.varianten('essen', id) || []).map(v => v.t);
    out.preise = Object.fromEntries(L.ware.map((x, i) => [x.n, T.Wi.preis(L, i)]));
    const i = L.ware.findIndex(x => x.n === ware), X = L.ware[i];
    const neu = () => { X.bestand = 5; l.leben = 50; l.satt_bis = 0; if (bar() < 100000) ge.schoepfe('sp:bar', 100000, 's', 'entwickler'); };
    neu(); out.preis = T.Wi.preis(L, i); let b0 = bar(); const ra = AK.tue('essen', { t: ware, arg: ware }, id);
    out.aktion = { ok: ra.ok, grund: ra.grund, bar: b0 - bar(), lager: 5 - X.bestand, leben: l.leben - 50, ware: ra.ware };
    return out;
  }, [NR, ID, WARE]);
  // Kleidung: Figur an den Punkt vor dem ersten Kleidungsladen (polizei2-daten), alle Stücke auf Lager
  await p.evaluate(() => { const q = D.k3p2.klamotten[0], T = window.__aktionen().T, K = T.Wi.laeden.get(q.id); for (const x of K.ware) x.bestand = Math.max(x.bestand, 3); __sp.x = q.x; __sp.z = q.y; });
  await p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), 10);
  r.kleidung = await p.evaluate(() => { const T = window.__aktionen().T, q = D.k3p2.klamotten[0], K = T.Wi.laeden.get(q.id), t = T.W.uhr.t;
    for (let tag = 0, ok = false; tag < 7 && !ok; tag++) for (let h = 10; h < 18; h++) if (T.Wi.offen(K, tag, h * 60 + 30)) { T.W.uhr.t = tag * 86400 + (h * 60 + 30) * 60; ok = true; break; }
    const z = (window.__aktionen().varianten('kleidung_kaufen', q.id) || []).map(v => v.t); T.W.uhr.t = t; return z; });
  // Theke: Figur zum Haus (wie k3-laden-wirkung-welt.cjs), Haus erzeugen lassen
  await p.evaluate(nr => { const H = window.__hausInnen(), s = H.soll(nr), c = s.p.reduce((a, q) => [a[0] + q[0] / s.p.length, a[1] + q[1] / s.p.length], [0, 0]); __sp.x = c[0]; __sp.z = c[1]; }, NR);
  await p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), 30);
  r.theke = await p.evaluate(([nr, id, ware]) => {
    const AK = window.__aktionen(), T = AK.T, L = T.Wi.laeden.get(id), l = T.L, ge = T.G, TH = window.__ladenTheke().TH, H = window.__hausInnen();
    const bar = () => { const s = ge.stand('sp:bar'); return s.s + s.w; };
    const i = L.ware.findIndex(x => x.n === ware), X = L.ware[i];
    const neu = () => { X.bestand = 5; l.leben = 50; l.satt_bis = 0; if (bar() < 100000) ge.schoepfe('sp:bar', 100000, 's', 'entwickler'); };
    if (!H.erzeugt(nr)) return { fehler: 'Haus nicht erzeugt' };
    neu(); const b = TH.betrete(nr, id); const E = TH.einrichtung(), hk = E && E.haken.find(x => x.n === ware);
    if (!b.ok || !hk) return { fehler: 'kein Haken ' + ware };
    const ku = E.kunde; TH.welt.spieler = { x: ku[0], y: ku[1], blick: Math.atan2(hk.p[0] - ku[0], hk.p[2] - ku[1]), boden: E.y };
    TH.zeige(); const b0 = bar(); const rt = TH.kaufe(); const o = { ok: rt.ok, grund: rt.grund, bar: b0 - bar(), lager: 5 - X.bestand, leben: l.leben - 50, preis: T.Wi.preis(L, i) }; TH.verlasse();
    return o;
  }, [NR, ID, WARE]);
  const z = []; let rot = 0; const ok = (n, b, t) => { z.push(n + (b ? ' grün' : ' ROT') + ' · ' + t); if (!b) rot++; };
  console.log(JSON.stringify(r)); if (fehler.length) console.log('Seitenfehler: ' + fehler.join(' | '));
  const essen = Object.keys(WT).filter(n => WT[n].art === 'essen' && r.preise && n in r.preise);
  ok('WW1', r.waren3 && essen.length >= 2 && essen.every(n => r.zeilen.some(t => t.startsWith('[' + n + ']') && t.includes((r.preise[n] / 100).toFixed(2).replace('.', ',')))), 'Imbiss: ' + r.zeilen.join(' · '));
  ok('WW1', r.kleidung.length >= 5, 'Kleidung: ' + r.kleidung.join(' · '));
  ok('WW2', r.aktion.ok && r.aktion.bar === r.preis && r.aktion.lager === 1 && r.aktion.leben === WT[WARE].leben, 'Aktion ' + JSON.stringify(r.aktion) + ' Preis ' + r.preis + ' Soll Leben +' + WT[WARE].leben);
  ok('WW3', r.theke && r.theke.ok && r.theke.bar === r.aktion.bar && r.theke.leben === r.aktion.leben, 'Theke ' + JSON.stringify(r.theke));
  console.log(z.join('\n')); console.log(rot ? 'ERGEBNIS ROT' : 'ALLES GRÜN'); await br.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.log('ABBRUCH ' + e); process.exit(2); });
