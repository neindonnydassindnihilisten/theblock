// THE BLOCK – Spiel-UI: Karte, Route, Minikarte, Namen an Türen (Auftrag 2026-12-03-1618-spiel-ui, Bauzettel docs/plan/bauzettel-spiel-ui.md).
// Vor dem Bau geschrieben. Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-spiel-ui-welt.cjs <datei> [--gegenprobe]
//  UI1 jede Route (10 Ziele, fester Zufall) läuft nur über Kanten des Gehwegnetzes (D.k3f); Länge ≥ Luftlinie
//  UI2 jede Route endet höchstens 15 m vom Ziel
//  UI3 Klick auf die große Karte setzt das Ziel an die angeklickte Weltstelle (≤ 3 m)
//  UI4 Symbole: Bildlage der Symbole entspricht der Weltlage der Orte (≤ 3 m), je Ortsart mindestens eins
//  UI5 vor dem Kiosk steht sein Name sichtbar im Fenster; höchstens 8 Namen, keiner weiter als 30 m
//  UI5b der Name eines Ladens, vor dem ein Haus steht (Figur hinter dem Haus), ist ausgeblendet
//  UI6 Minikarte: ein Ziel 60 m genau vor der Figur liegt oberhalb der Mitte
//  UI7 (nachgetragen beim Bau, vor dem Fix geschrieben – die Minikarte war gestreckt und UI6 grün): die Minikarte ist im Fenster 250 × 250 groß, und auf ihr sind Punkte in der Farbe der Route zu sehen (Bild, nicht Rechnung)
// --gegenprobe: Seite mit ?uiGegenprobe=luftlinie (Route als gerade Linie) – UI1 muss rot werden; Rückgabewert 0, wenn UI1 rot ist
// --gegenprobe=durchsicht: Namen ohne Prüfung der Sichtlinie – UI5b muss rot werden
const { chromium } = require('playwright');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GA = process.argv.find(a => a.startsWith('--gegenprobe')), GEGEN = GA ? (GA.split('=')[1] || 'luftlinie') : '';
if (!datei) { console.log('Aufruf: node k3-spiel-ui-welt.cjs <datei> [--gegenprobe]'); process.exit(2); }
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } }), seite = [], E = {};
  p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
  const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
  await p.goto('file://' + datei + '?uhr=11' + (GEGEN ? '&uiGegenprobe=' + GEGEN : ''));
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  if (!(await p.evaluate(() => typeof window.__spielUI === 'function' && !!window.__spielUI()))) { await br.close(); console.log('UI0 ROT  keine Spiel-UI (window.__spielUI fehlt)'); process.exit(GEGEN ? 1 : 1); }
  // UI1, UI2
  const r12 = await p.evaluate(() => {
    const U = window.__spielUI(), S = window.__spiel(), K = D.k3f, kante = new Set();
    for (const k of K.kanten) { kante.add(k[0] + ',' + k[1]); kante.add(k[1] + ',' + k[0]); }
    let z = 12345; const zuf = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
    const orte = S.ORTE, out = [];
    for (let i = 0; i < 10; i++) { const o = orte[Math.floor(zuf() * orte.length)], st = { x: W0().x, y: W0().y }, R = U.route(st, o);
      let falsch = 0; for (let j = 1; j < R.knoten.length; j++) if (R.knoten[j] !== R.knoten[j - 1] && !kante.has(R.knoten[j - 1] + ',' + R.knoten[j])) falsch++;
      const luft = Math.hypot(o.x - st.x, o.y - st.y), ende = R.punkte.length ? R.punkte[R.punkte.length - 1] : [st.x, st.y];
      out.push({ n: o.name, falsch, knoten: R.knoten.length, laenge: R.laenge, luft, rest: Math.hypot(ende[0] - o.x, ende[1] - o.y) }); }
    function W0() { return window.__k3().W.spieler; }
    return out; });
  for (const r of r12) {
    ok('UI1', r.knoten >= 2 && r.falsch === 0, r.n + ': ' + r.falsch + ' Abschnitte ohne Kante im Gehwegnetz (' + r.knoten + ' Knoten)');
    ok('UI1', r.laenge >= r.luft * 0.99, r.n + ': Route ' + Math.round(r.laenge) + ' m kürzer als Luftlinie ' + Math.round(r.luft) + ' m');
    ok('UI2', r.rest <= 15, r.n + ': Route endet ' + Math.round(r.rest) + ' m vom Ziel');
  }
  // UI3, UI4 – große Karte
  await p.keyboard.press('KeyM'); await p.waitForTimeout(800);
  const k0 = await p.evaluate(() => { const U = window.__spielUI(); return { offen: U.karteOffen() }; });
  ok('UI3', k0.offen, 'M öffnet die Karte nicht');
  const r3 = await p.evaluate(() => { const U = window.__spielUI(), s = window.__k3().W.spieler, w = { x: s.x + 140, y: s.y - 90 }, b = U.weltZuBild(w.x, w.y); return { w, b }; });
  await p.mouse.click(r3.b[0], r3.b[1]); await p.waitForTimeout(500);
  const z3 = await p.evaluate(() => window.__spielUI().ziel());
  ok('UI3', z3 && Math.hypot(z3.x - r3.w.x, z3.y - r3.w.y) <= 3, 'Ziel nach Klick ' + JSON.stringify(z3) + ' statt ' + JSON.stringify(r3.w));
  const r4 = await p.evaluate(() => { const U = window.__spielUI(), Y = U.symbole(), je = {}, fehl = [];
    for (const y of Y) { je[y.art] = (je[y.art] || 0) + 1; const w = U.bildZuWelt(y.bx, y.by); if (Math.hypot(w[0] - y.x, w[1] - y.y) > 3) fehl.push(y.name + ' ' + Math.round(Math.hypot(w[0] - y.x, w[1] - y.y)) + ' m'); }
    return { je, fehl: fehl.slice(0, 5), n: Y.length }; });
  ok('UI4', r4.fehl.length === 0, 'Symbole verschoben: ' + r4.fehl.join(', '));
  for (const a of ['kiosk', 'werkstatt', 'autohaendler', 'waffen', 'krankenhaus', 'apotheke', 'telefon', 'haltestelle']) ok('UI4', (r4.je[a] || 0) > 0, 'kein Symbol der Art ' + a);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok('UI3', !(await p.evaluate(() => window.__spielUI().karteOffen())), 'Esc schließt die Karte nicht');
  // UI5 – Namen an Türen
  await p.evaluate(() => { const i = D.orte.findIndex(o => /^Test: Spiel – Kiosk/.test(o.n)); window.__sprung(i); });
  await p.waitForTimeout(3000);
  const r5 = await p.evaluate(() => { const U = window.__spielUI(), S = window.__spiel(), o = S.naechster('kiosk'), T = U.tuerNamen(); return { kiosk: o.name, T }; });
  const k5 = r5.T.find(t => t.name === r5.kiosk);
  ok('UI5', !!k5 && k5.sx >= 0 && k5.sx <= 1280 && k5.sy >= 0 && k5.sy <= 720, 'Name „' + r5.kiosk + '“ nicht sichtbar: ' + JSON.stringify(r5.T.map(t => t.name)).slice(0, 160));
  ok('UI5', r5.T.length <= 8, r5.T.length + ' Namen zugleich');
  ok('UI5', r5.T.every(t => t.d <= 30), 'Name weiter als 30 m: ' + JSON.stringify(r5.T.filter(t => t.d > 30).map(t => [t.name, Math.round(t.d)])));
  // UI5b – hinter dem Haus
  // Laden mit Tür abseits der Mitte (sonst gibt es kein „hinter dem Haus“): Figur auf der Rückseite, Blick zur Tür, erster freie Punkt 10–22 m hinter der Mitte
  const r5b = await p.evaluate(async () => { const U = window.__spielUI(), S = window.__spiel(), s = window.__sp;
    const kand = S.ORTE.filter(o => o.L).map(o => ({ o, L: D.k3w.laeden.find(l => l.id === o.L) })).filter(q => Math.hypot(q.o.x - q.L.x, q.o.y - q.L.y) > 4)
      .sort((a, b) => Math.hypot(a.o.x - s.x, a.o.y - s.z) - Math.hypot(b.o.x - s.x, b.o.y - s.z));
    for (const { o, L } of kand.slice(0, 15)) { const dx = L.x - o.x, dy = L.y - o.y, d = Math.hypot(dx, dy);
      for (const m of [10, 14, 18, 22]) { const bx = L.x + dx / d * m, by = L.y + dy / d * m; if (window.__blockiert(bx, by, 0.4) || Math.hypot(bx - o.x, by - o.y) > 28) continue;
        D.orte.push({ n: 'Test: hinter dem Haus', x: bx, z: by, blick: Math.atan2(-dx, dy) }); window.__sprung(D.orte.length - 1); D.orte.pop();
        await new Promise(r => setTimeout(r, 2500)); const T = U.tuerNamen();
        return { name: o.name, frei: !window.__blockiert(window.__sp.x, window.__sp.z, 0.3), sicht: T.some(t => t.name === o.name), d: Math.hypot(window.__sp.x - o.x, window.__sp.z - o.y) }; } }
    return { name: '–', frei: false, sicht: false, d: 0 }; });
  ok('UI5b', r5b.frei, 'Testpunkt hinter dem Haus liegt in einem Körper – Fall nicht prüfbar');
  ok('UI5b', !r5b.sicht, 'Name „' + r5b.name + '“ scheint durch das Haus (' + Math.round(r5b.d) + ' m)');
  // UI6 – Minikarte
  const r6 = await p.evaluate(async () => { const U = window.__spielUI(), s = window.__sp, k = window.__kam;
    const g = k.gier, w = { x: s.x + Math.sin(g) * 60, y: s.z - Math.cos(g) * 60 }; U.zielSetzen({ name: 'Test', x: w.x, y: w.y });
    await new Promise(r => setTimeout(r, 600)); return U.miniZiel(); });
  ok('UI6', r6 && r6.dy < -10 && Math.abs(r6.dx) < Math.abs(r6.dy) * 0.3, 'Ziel vor der Figur liegt auf der Minikarte bei ' + JSON.stringify(r6));
  const r7 = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 400)); const c = document.querySelector('#spielMini canvas'), b = c.getBoundingClientRect(), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 255) < 12 && Math.abs(d[i + 1] - 90) < 25 && Math.abs(d[i + 2] - 31) < 25) n++; return { w: Math.round(b.width), h: Math.round(b.height), n }; });
  ok('UI7', Math.abs(r7.w - 250) <= 6 && Math.abs(r7.h - 250) <= 6, 'Minikarte im Fenster ' + r7.w + ' × ' + r7.h + ' statt 250 × 250');
  ok('UI7', r7.n >= 60, 'auf der Minikarte nur ' + r7.n + ' Bildpunkte in der Farbe der Route');
  ok('UI0', seite.length === 0, 'Seitenfehler: ' + seite.slice(0, 3).join(' | '));
  await br.close();
  const namen = ['UI0', 'UI1', 'UI2', 'UI3', 'UI4', 'UI5', 'UI5b', 'UI6', 'UI7'];
  for (const n of namen) console.log(n, (E[n] || []).length ? 'ROT  ' + E[n].join(' · ') : 'ok');
  if (GEGEN) { const n = GEGEN === 'durchsicht' ? 'UI5b' : 'UI1', rot = (E[n] || []).length > 0; console.log('Gegenprobe ' + GEGEN + ' (' + n + ' muss rot sein):', rot ? 'ok, rot' : 'FEHLER: ' + n + ' grün trotz Gegenprobe'); process.exit(rot ? 0 : 1); }
  process.exit(namen.some(n => (E[n] || []).length) ? 1 : 0);
})();
