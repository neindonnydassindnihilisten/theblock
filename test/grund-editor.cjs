// THE BLOCK – Test des Grundstücks-Editors (Auftrag 2026-11-17-1505): laden ohne Fehler, Linie anklicken und löschen, Linie einzeichnen
// (Fangen am Blockrand, Ende auf Linie/Rand), rückgängig/wieder, Speichern als Datei. Echte Maus- und Tastenereignisse.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/grund-editor.cjs [datei] [block] → ed_*.png, grundstuecke-hand.json, „EDITORTEST: ok“
const { chromium } = require('playwright');
(async () => {
  const datei = process.argv[2] || '/home/claude/theblock/dist/grundstuecke-editor.html', BID = +(process.argv[3] || 212);
  const b = await chromium.launch(); const f = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true }); const p = await ctx.newPage();
  p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) }); p.on('dialog', d => d.dismiss());
  await p.goto('file://' + datei); await p.waitForFunction('window.__fertig', null, { timeout: 30000 });
  await p.screenshot({ path: 'ed_0_ganz.png' });
  const zahl = () => p.evaluate(id => __ed.BI[id].lin.length, BID);
  await p.evaluate(id => __ed.zuBlock(__ed.BI[id]), BID); await p.screenshot({ path: 'ed_1_vorher.png' });
  const z0 = await zahl(); console.log('Block', BID, 'Linienstücke vorher', z0);
  if (!z0) { console.log('EDITORTEST: FEHLER Block ' + BID + ' hat keine Linien (ein Grundstück) – anderen Block wählen'); await b.close(); process.exit(1) }
  // 1. Linie löschen: Mitte des längsten Linienstücks anklicken, Entf
  const ziel = await p.evaluate(id => { const b = __ed.BI[id], V = __ed.V; let best = null; b.lin.forEach(s => { const l = Math.hypot(s[2] - s[0], s[3] - s[1]); if (!best || l > best[0]) best = [l, s] });
    const s = best[1]; return [((s[0] + s[2]) / 2 - V.ox) * V.s, ((s[1] + s[3]) / 2 - V.oy) * V.s] }, BID);
  await p.mouse.move(ziel[0], ziel[1]); await p.mouse.down(); await p.mouse.up();
  const gewaehlt = await p.evaluate(() => 1); await p.keyboard.press('Delete');
  const z1 = await zahl(); console.log('nach Löschen', z1); if (!(z1 < z0)) f.push('Löschen hat nichts entfernt');
  // 2. Linie einzeichnen: Start auf der Mitte der längsten Randkante, Richtung ins Blockinnere, Ende am ersten Treffer (Linie oder Rand)
  await p.keyboard.press('2');
  const zug = await p.evaluate(id => { const b = __ed.BI[id], V = __ed.V; let best = null; b.rand.forEach(s => { const l = Math.hypot(s[2] - s[0], s[3] - s[1]); if (!best || l > best[0]) best = [l, s] });
    const s = best[1], mx = (s[0] + s[2]) / 2, my = (s[1] + s[3]) / 2, l = best[0]; let nx = -(s[3] - s[1]) / l, ny = (s[2] - s[0]) / l;
    // Normale ins Innere
    const innen = (x, y) => { let n = 0; for (const poly of b.p) for (const ring of poly) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) n++ } return n % 2 === 1 };
    if (!innen(mx + nx, my + ny)) { nx = -nx; ny = -ny }
    let tmin = 1e9; for (const t of b.lin.concat(b.rand)) { if (t === s) continue; const [x3, y3, x4, y4] = t, x1 = mx, y1 = my, x2 = mx + nx * 1e3, y2 = my + ny * 1e3, dn = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(dn) < 1e-9) continue;
      const tt = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / dn, u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / dn; if (tt > 1e-4 && u >= 0 && u <= 1) tmin = Math.min(tmin, tt * 1e3) }
    const ex = mx + nx * tmin, ey = my + ny * tmin; return { a: [(mx - V.ox) * V.s, (my - V.oy) * V.s], e: [(ex - V.ox) * V.s, (ey - V.oy) * V.s], m: tmin } }, BID);
  console.log('Linie zeichnen, Länge', zug.m.toFixed(1), 'm');
  await p.mouse.move(zug.a[0], zug.a[1]); await p.mouse.down(); await p.mouse.up();
  await p.mouse.move(zug.e[0], zug.e[1]); await p.mouse.down(); await p.mouse.up();
  const z2 = await zahl(); const offen = await p.evaluate(id => __ed.offeneEnden(__ed.BI[id]).length, BID);
  console.log('nach Zeichnen', z2, 'offene Enden', offen); if (!(z2 > z1)) f.push('Zeichnen hat keine Linie angelegt'); if (offen) f.push('gezeichnete Linie schließt nicht an');
  await p.screenshot({ path: 'ed_2_nachher.png' });
  // 3. Rückgängig und wieder
  await p.keyboard.press('Control+z'); const z3 = await zahl(); await p.keyboard.press('Control+y'); const z4 = await zahl();
  console.log('rückgängig', z3, 'wieder', z4); if (z3 !== z1 || z4 !== z2) f.push('Rückgängig/Wieder stimmt nicht');
  // 4. Hof markieren (Taste 3): in die Mitte eines Grundstücks klicken; Durchfahrt (Taste 4): auf den Blockrand – Auftrag 2026-11-17-1539
  await p.keyboard.press('3');
  const hp = await p.evaluate(id => { const b = __ed.BI[id], V = __ed.V; const [x0, y0, x1, y1] = b.bb; for (let k = 0; k < 400; k++) { const x = x0 + (x1 - x0) * ((k * 37) % 100) / 100, y = y0 + (y1 - y0) * ((k * 61) % 100) / 100;
    if (__ed.BI[id] && __ed.blockAn && __ed.blockAn(x, y) === b) return [(x - V.ox) * V.s, (y - V.oy) * V.s] } return null }, BID);
  if (hp) { await p.mouse.move(hp[0], hp[1]); await p.mouse.down(); await p.mouse.up() }
  const nh = await p.evaluate(id => __ed.BI[id].hof.length, BID); console.log('Höfe nach Klick', nh); if (!hp || nh < 1) f.push('Hof markieren ging nicht');
  await p.keyboard.press('4');
  const dp = await p.evaluate(id => { const b = __ed.BI[id], V = __ed.V, s = b.strasse.reduce((a, s) => Math.hypot(s[2] - s[0], s[3] - s[1]) > Math.hypot(a[2] - a[0], a[3] - a[1]) ? s : a); return [((s[0] + s[2]) / 2 - V.ox) * V.s, ((s[1] + s[3]) / 2 - V.oy) * V.s] }, BID);
  await p.mouse.move(dp[0], dp[1]); await p.mouse.down(); await p.mouse.up();
  const nd = await p.evaluate(id => __ed.BI[id].df.length, BID); console.log('Durchfahrten nach Klick', nd); if (nd !== 1) f.push('Durchfahrt setzen ging nicht');
  await p.screenshot({ path: 'ed_3_hof.png' });
  // 5. Speichern
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bSpe')]); await dl.saveAs('grundstuecke-hand.json');
  const s = JSON.parse(require('fs').readFileSync('grundstuecke-hand.json', 'utf8')); const n = Object.keys(s.bloecke).length;
  console.log('gespeichert', n, 'Block/Blöcke:', Object.keys(s.bloecke).join(','), 'Höfe', (s.bloecke[BID] || {}).hoefe?.length, 'Durchfahrten', (s.bloecke[BID] || {}).durchfahrten?.length);
  const vorher = await p.evaluate(() => 0); if (!s.bloecke[BID] || !s.bloecke[BID].hoefe.length || !s.bloecke[BID].durchfahrten.length) f.push('Gespeicherte Datei falsch');
  await b.close();
  console.log(f.length ? 'EDITORTEST: FEHLER ' + f.join(' | ') : 'EDITORTEST: ok'); process.exit(f.length ? 1 : 0);
})();
