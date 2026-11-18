// THE BLOCK – Sicht 4 „Flug“ (Auftrag 2026-11-18-1017): freie Kamera in der Spieldatei. Aus einem Arbeitsordner aufrufen (legt Bilder ab).
// Aufruf: node /home/claude/theblock/test/k3-flug.cjs [datei]
// Prüft: Taste 4 schaltet in den Flug; E steigt, W fliegt in Blickrichtung, Q sinkt, aber nie unter den Boden; die Figur bleibt stehen;
// Verkehr und Fußgänger folgen dem Punkt unter der Kamera; Taste 2 führt zurück zur Figur; keine Fehler in der Seite. Bilder: flug_oben.png, flug_schraeg.png.
const { chromium } = require('playwright');
const datei = process.argv[2] || '/home/claude/theblock/dist/der-block-karte3.html';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const fehler = [];
  p.on('pageerror', e => fehler.push(String(e))); p.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto('file://' + datei + '?uhr=11');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 });
  await p.addStyleTag({ content: '#dev{display:none}' });
  const f = [];
  const lage = () => p.evaluate(() => ({ m: __kam.modus, x: __flug.x, y: __flug.y, z: __flug.z, sx: __sp.x, sz: __sp.z, gier: __kam.gier, neig: __kam.neig }));
  const halte = async (taste, s) => { await p.keyboard.down(taste); await p.evaluate(n => __schritt(1 / 30, n), Math.round(s * 30)); await p.keyboard.up(taste); };
  await p.keyboard.press('Digit4'); await p.evaluate(() => __schritt(1 / 30, 1)); const a = await lage();
  if (a.m !== 3) f.push('Taste 4 schaltet nicht in den Flug: ' + a.m);
  await halte('KeyE', 4); const b1 = await lage(); if (!(b1.y > a.y + 80)) f.push('E steigt nicht: ' + a.y.toFixed(1) + ' → ' + b1.y.toFixed(1));
  await halte('KeyW', 4); const c = await lage(); const weg = Math.hypot(c.x - b1.x, c.z - b1.z);
  if (!(weg > 30)) f.push('W fliegt nicht: ' + weg.toFixed(1) + ' m');
  if (Math.hypot(c.sx - a.sx, c.sz - a.sz) > 0.01) f.push('Figur bewegt sich im Flug');
  await p.keyboard.down('ShiftLeft'); await halte('KeyW', 4); await p.keyboard.up('ShiftLeft'); const c2 = await lage();
  const weg2 = Math.hypot(c2.x - c.x, c2.z - c.z); if (!(weg2 > weg * 3)) f.push('Shift macht nicht schneller: ' + weg.toFixed(0) + ' → ' + weg2.toFixed(0) + ' m');
  // Verkehr folgt dem Flugpunkt
  await p.evaluate(() => __schritt(1 / 30, 90)); const v = await p.evaluate(() => { const k = __k3 && __k3(); return k ? { x: k.W.spieler.x, y: k.W.spieler.y } : null; });
  if (v && Math.hypot(v.x - c2.x, v.y - c2.z) > 1) f.push('Verkehr folgt nicht dem Flugpunkt');
  // Bild von oben: steil nach unten, 300 m
  await p.evaluate(() => { __flug.y = 300; __kam.neig = -1.5; __schritt(1 / 30, 2); }); await p.screenshot({ path: 'flug_oben.png' });
  await p.evaluate(() => { __flug.y = 60; __kam.neig = -0.35; __schritt(1 / 30, 60); }); await p.screenshot({ path: 'flug_schraeg.png' });
  // Q sinkt bis kurz über den Boden, nie darunter
  await halte('KeyQ', 8); const d = await lage(); if (!(d.y < 60)) f.push('Q sinkt nicht: ' + d.y.toFixed(1));
  const unter = await p.evaluate(() => { let n = 0; for (let i = 0; i < 300; i++) { __flug.x += 3; __flug.y = -50; __schritt(1 / 30, 1); if (!(__flug.y > -5)) n++; } return n; });   // Boden der Stadt liegt bei 0–10 m, Wassergrund wenige Meter darunter
  if (unter) f.push('Kamera unter dem Boden: ' + unter + ' Mal');
  await p.keyboard.press('Digit2'); await p.evaluate(() => __schritt(1 / 30, 2)); const e = await lage();
  if (e.m !== 1) f.push('Taste 2 führt nicht zurück');
  if (fehler.length) f.push('Fehler in der Seite: ' + fehler.slice(0, 3).join(' | '));
  console.log('Start', JSON.stringify(a), '\nnach E', b1.y.toFixed(1), 'nach W', weg.toFixed(1), 'm, mit Shift', weg2.toFixed(1), 'm');
  console.log(f.length ? 'FLUG: ' + f.length + ' Befunde\n' + f.join('\n') : 'FLUG: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
