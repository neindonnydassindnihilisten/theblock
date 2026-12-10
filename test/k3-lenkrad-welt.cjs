// THE BLOCK – F2 Lenkrad doppelt in der Ich-Sicht (Auftrag 2026-12-10-0218-f2, Bauzettel docs/plan/bauzettel-lenkrad-mh.md). Vor dem Fix geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-lenkrad-welt.cjs <datei> [--gegenprobe]
//  LW1 zu Fuß, Ich-Sicht, Baseballschläger: #spielHand sichtbar mit hand_baseball
//  LW2 im Auto, Ich-Sicht, 5 Bilder: je Bild genau ein Lenkrad, und zwar das des Cockpits
//      (gezählt: Abrufe B.get('lenkrad'|'lenkrad1') in K3.Cockpit.Ego.cockpit, nur wenn #ego sichtbar ist, + #spielHand sichtbar, + #armaturen sichtbar)
//  LW3 ausgestiegen, Ich-Sicht: Hand wieder sichtbar
// --gegenprobe: Datei mit F2_GEGENPROBE=1 gebaut – LW2 muss rot sein (Rückgabewert 0, wenn rot)
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
if (!datei) { console.log('Aufruf: node k3-lenkrad-welt.cjs <datei> [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = { LW1: [], LW2: [], LW3: [] }, info = [];
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  const da = await p.evaluate(() => ({ bilder: typeof window.__spielBilder === 'function' && !!window.__spielBilder(), ck: !!(window.K3 && window.K3.Cockpit && window.K3.Cockpit.Ego), ckAn: !!(window.__ck && window.__ck().an) }));
  if (!da.bilder || !da.ck || !da.ckAn) { await br.close(); console.log('LW0 ROT  ' + JSON.stringify(da)); process.exit(1); }
  // Zähler um das echte Cockpit legen (CK === window.K3.Cockpit im Motor)
  await p.evaluate(() => { const Ego = window.K3.Cockpit.Ego, alt = Ego.cockpit; window.__lwZ = [];
    Ego.cockpit = function (F, ...rest) { const B = F.B, g0 = B.get; let n = 0; B.get = function (k, ...r) { if (k === 'lenkrad' || k === 'lenkrad1') n++; return g0.call(this, k, ...r); };
      try { return alt.call(this, F, ...rest); } finally { B.get = g0; window.__lwZ.push(n); } }; });
  const sichtbar = id => `(() => { const e = document.getElementById('${id}'); if (!e) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().height > 50; })()`;
  const hand = async () => { await p.evaluate(() => { window.__schritt(1 / 30, 2); window.__spielBilder().hand(); });
    await p.waitForFunction(() => { const i = document.querySelector('#spielHand img'); return !i || !i.getAttribute('src') || i.complete; }, null, { timeout: 10000 }).catch(() => {});
    return p.evaluate(`({ da: ${sichtbar('spielHand')}, bild: (document.querySelector('#spielHand img') || {}).dataset ? document.querySelector('#spielHand img').dataset.bild : null, sicht: window.__kam && window.__kam.modus, auto: !!(window.__auto && window.__auto()), wo: window.__sp ? [Math.round(window.__sp.x), Math.round(window.__sp.z)] : null })`); };

  // LW1 zu Fuß mit Waffe
  // Sprung über den Namen (zweiter Prüfer F2, Befund 2): der Sprungpunkt dieses Fixes, sonst „Test: Fahren – Gerade“ (dieselbe Stelle, derselbe Wagen)
  const sp = await p.evaluate(() => { const n = ['Test: Fahren – Ich-Sicht (ein Lenkrad)', 'Test: Fahren – Gerade']; for (const x of n) { const i = D.orte.findIndex(o => o.n === x); if (i >= 0) { window.__sprung(i); return x; } } return null; });
  info.push('Sprungpunkt: ' + sp + ' · Gegenprobe-Schalter in der Datei: ' + (await p.evaluate(() => !!D.f2Gegenprobe)));
  if (!sp) { await br.close(); console.log('LW0 ROT  kein Sprungpunkt „Test: Fahren – Gerade“'); process.exit(1); }
  await p.waitForTimeout(800);
  await p.evaluate(() => window.__sicht(2)); await p.waitForTimeout(500);
  await p.evaluate(() => { const N = window.__nahkampf(); N.K.nimm('baseball'); N.K.waehle('baseball'); }); await p.waitForTimeout(500);
  let z = await hand(); info.push('LW1 zu Fuß: ' + JSON.stringify(z));
  ok('LW1', z.sicht === 2 && !z.auto, 'nicht zu Fuß in der Ich-Sicht: ' + JSON.stringify(z));
  ok('LW1', z.da && z.bild === 'hand_baseball', 'zu Fuß mit Baseballschläger: Hand ' + (z.da ? 'sichtbar' : 'unsichtbar') + ', Bild ' + z.bild + ' statt hand_baseball');

  // LW2 im Auto
  const imAuto = await p.evaluate(() => !!(window.__autoHer && window.__autoHer())); await p.waitForTimeout(1200);
  await p.evaluate(() => window.__sicht(2));
  ok('LW2', imAuto, 'Auto hierher hat nicht geklappt');
  const je = [];
  for (let i = 0; i < 5; i++) {
    const zh = await hand();
    const r = await p.evaluate(`(() => { window.__lwZ = []; window.__bild(1/30); return { ck: window.__lwZ.slice(), arm: ${sichtbar('armaturen')}, ego: ${sichtbar('ego')} }; })()`);
    const ck = r.ego ? r.ck.reduce((a, b) => a + b, 0) : 0, n = ck + (zh.da ? 1 : 0) + (r.arm ? 1 : 0);
    je.push({ bild: i + 1, cockpitLenkrad: ck, egoSichtbar: r.ego, cockpitAufrufe: r.ck.length, hand: zh.da ? zh.bild : null, armaturen: r.arm, summe: n, auto: zh.auto, sicht: zh.sicht, wo: zh.wo });
  }
  info.push('LW2 im Auto je Bild: ' + JSON.stringify(je));
  for (const b of je) {
    ok('LW2', b.auto && b.sicht === 2, 'Bild ' + b.bild + ': nicht im Auto in der Ich-Sicht');
    ok('LW2', b.summe === 1, 'Bild ' + b.bild + ': ' + b.summe + ' Lenkräder (Cockpit ' + b.cockpitLenkrad + ', Hand ' + b.hand + ', Armaturen ' + b.armaturen + ') statt 1');
    ok('LW2', b.cockpitLenkrad === 1, 'Bild ' + b.bild + ': Cockpit-Lenkrad ' + b.cockpitLenkrad + '× statt 1×');
  }

  // LW3 aussteigen
  const aus = await p.evaluate(() => { if (window.__auto && window.__auto()) window.__einAus(); window.__schritt(1 / 30, 3); return !(window.__auto && window.__auto()); });
  await p.waitForTimeout(800); await p.evaluate(() => window.__sicht(2));
  z = await hand(); info.push('LW3 ausgestiegen: ' + JSON.stringify(z));
  ok('LW3', aus, 'Aussteigen hat nicht geklappt');
  ok('LW3', z.da && /^hand_/.test(z.bild || '') && z.bild !== 'hand_lenkrad', 'nach dem Aussteigen: Hand ' + (z.da ? 'sichtbar' : 'unsichtbar') + ', Bild ' + z.bild);

  for (const z of info) console.log(z);
  let rot = 0; for (const n of ['LW1', 'LW2', 'LW3']) { if (E[n].length) { rot++; console.log(n + ' ROT  ' + E[n].slice(0, 5).join(' | ')); } else console.log(n + ' ok'); }
  if (seite.length) { rot++; console.log('Seite ROT  ' + seite.slice(0, 3).join(' | ')); } else console.log('Seite ok');
  console.log(rot ? 'ROT: ' + rot : 'ALLES GRÜN');
  await br.close();
  if (GEGEN) { const r2 = E.LW2.length > 0; console.log('Gegenprobe (LW2 muss rot sein): ' + (r2 ? 'ok, rot' : 'FEHLER, grün')); process.exit(r2 ? 0 : 1); }
  process.exit(rot ? 1 : 0);
})();
