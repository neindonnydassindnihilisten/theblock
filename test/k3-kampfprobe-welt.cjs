// THE BLOCK – P Kampf-Prototyp im Spiel (Auftrag 2026-12-09-0354-p, Bauzettel docs/plan/bauzettel-kampfprobe-mh.md). Vor der Schicht geschrieben.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-kampfprobe-welt.cjs <datei>
//  W1 Sprungpunkt „Test: Kampf“ da; danach ist das Gelände aktiv, 3 Gegner, Zeichenfläche der Schicht da
//  W2 Maus links am Schläger (1 m, Gegner ruhig): sein Leben sinkt um den Faustschlag; Maus halten: schwerer Schlag (er liegt); Maus rechts zur rechten Zeit: Konter
//  W3 R nimmt die Pistole; Maus rechts halten: Schulterkamera (Abstand kleiner), Figur schaut in Kamerarichtung; Maus links: Schuss (Einschlag oder Treffer);
//     loslassen: Kamera wie vorher (Abstand, Seite, Höhe)
//  W4 die Kisten blockieren den Weg (globales blockiert = ja und gang() des Motors = nein; __blockiert ist das alte Original), 1 m daneben nicht; das Auto steht im Gelände
//  W5 außerhalb des Geländes alles wie vorher: Leertaste springt, Maus links schlägt nicht, Kamera gleich; Bildausschnitt am Start (ohne Verkehr und Leute)
//     gleich mit ?kampfprobe=0 (mittlere Abweichung < 0,5)
//  W6 keine Seitenfehler; Leertaste im Gelände weicht aus statt zu springen; Schaden am Spieler geht über leben.js (Leben sinkt)
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process');
const datei = process.argv.slice(2).find(a => !a.startsWith('--'));
const PUNKT = 'Test: Kampf';
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); }, seite = [];
  const lade = async (q) => { const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
    await p.goto('file://' + datei + '?uhr=11' + (q || ''), { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); return p; };
  const p = await lade(); const schr = n => p.evaluate(n => { for (let i = 0; i < n; i++) __schritt(1 / 60, 1); }, n);
  // W5 zuerst (am Start, außerhalb): Leertaste, Maus, Kamera
  const k0 = await p.evaluate(() => JSON.stringify([__kam.abst, __kam.seite, __kam.hoch]));
  await p.keyboard.down('Space'); await schr(3); await p.keyboard.up('Space'); const sprung = await p.evaluate(() => __sp.luft || __sp.y > 0.01);
  await schr(60); await p.mouse.move(480, 300); await p.mouse.down(); await schr(10); await p.mouse.up(); await schr(10);
  const aussen = await p.evaluate(() => ({ kp: !!window.__kampf, aktiv: window.__kampf ? __kampf().aktiv : false, schlaege: window.__kampf ? __kampf().K.z.schlaege : 0, kam: JSON.stringify([__kam.abst, __kam.seite, __kam.hoch]) }));
  ok('W5', sprung, 'Leertaste springt außerhalb nicht'); ok('W5', !aussen.aktiv && aussen.schlaege === 0 && aussen.kam === k0, 'außerhalb: ' + JSON.stringify(aussen) + ' Kamera vorher ' + k0);
  // W1
  const da = await p.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, PUNKT);
  ok('W1', da, 'Sprungpunkt fehlt: ' + PUNKT);
  if (da) {
    await schr(30);
    const w1 = await p.evaluate(() => { const q = window.__kampf && __kampf(); return q ? { aktiv: q.aktiv, n: q.K.gegner.length, arten: q.K.gegner.map(g => g.art).join(','), flaeche: !!document.getElementById('kampfLeinwand') } : null; });
    console.log('W1', JSON.stringify(w1));
    ok('W1', w1 && w1.aktiv && w1.n === 3 && w1.flaeche, 'Gelände: ' + JSON.stringify(w1));
    // W4
    const w4 = await p.evaluate(() => { const q = __kampf(); return { kisten: q.kisten.map(c => [blockiert(c[0], c[1], .3) && !gang(c[0], c[1], .38), !blockiert(c[0] + Math.max(c[3], c[4]) / 2 + 1, c[1], .3)]), auto: !!q.auto && __karren.includes(q.auto) }; });
    console.log('W4', JSON.stringify(w4));
    ok('W4', w4.kisten.length >= 3 && w4.kisten.every(c => c[0] && c[1]) && w4.auto, 'Kisten/Auto: ' + JSON.stringify(w4));
    // W2: Schläger 1 m vor die Figur, Gegner ruhig
    const vor = () => p.evaluate(() => { const q = __kampf(), K = q.K, g = K.gegner.find(x => x.art === 'schlaeger'); K.ki = false; for (const h of K.gegner) { h.akt = null; if (h.lage !== 'ko' && h.lage !== 'tot') { h.lage = 'steht'; } }
      const b = __sp.blick; g.x = __sp.x + Math.sin(b) * 1.0; g.y = -(__sp.z - Math.cos(b) * 1.0); return g.leben; });
    const l0 = await vor(); await p.mouse.down(); await schr(4); await p.mouse.up(); await schr(30);
    const l1 = await p.evaluate(() => __kampf().K.gegner.find(x => x.art === 'schlaeger').leben);
    ok('W2', Math.abs(l0 - l1 - 8) < 1e-6, 'Klick: Leben ' + l0 + ' → ' + l1);
    await schr(60); await vor(); await p.mouse.down(); await schr(40); await p.mouse.up(); await schr(30);
    const lage = await p.evaluate(() => __kampf().K.gegner.find(x => x.art === 'schlaeger').lage);
    ok('W2', lage === 'boden', 'Maus halten: Lage ' + lage);
    await schr(150); await vor(); await p.evaluate(() => { const K = __kampf().K; K.angriff(K.gegner.find(x => x.art === 'schlaeger')); }); await schr(30);
    await p.mouse.down({ button: 'right' }); await schr(2); await p.mouse.up({ button: 'right' }); await schr(40);
    const kon = await p.evaluate(() => __kampf().K.z.konter); ok('W2', kon === 1, 'Konter mit Maus rechts: ' + kon);
    // W6: Leertaste im Gelände
    await schr(60); await p.keyboard.down('Space'); await schr(3); await p.keyboard.up('Space'); await schr(30);
    const w6 = await p.evaluate(() => ({ aus: __kampf().K.z.ausgewichen, luft: __sp.luft || __sp.y > 0.01 }));
    ok('W6', w6.aus === 1 && !w6.luft, 'Leertaste im Gelände: ' + JSON.stringify(w6));
    // W3
    await schr(30); const kv = await p.evaluate(() => [__kam.abst, __kam.seite, __kam.hoch]);
    await p.keyboard.down('r'); await schr(2); await p.keyboard.up('r');
    await p.mouse.down({ button: 'right' }); await schr(40);
    const ziel = await p.evaluate(() => ({ abst: __kam.abst, zielt: __kampf().K.sp.zielt, blick: Math.abs(Math.atan2(Math.sin(__sp.blick - __kam.gier), Math.cos(__sp.blick - __kam.gier))), waffe: __kampf().K.sp.waffe }));
    await p.mouse.down(); await schr(2); await p.mouse.up(); await schr(20);
    const sch = await p.evaluate(() => { const z = __kampf().K.z; return { s: z.schuesse, e: z.einschlaege + z.schuss_treffer }; });
    await p.mouse.up({ button: 'right' }); await schr(60);
    const kn = await p.evaluate(() => [__kam.abst, __kam.seite, __kam.hoch]);
    console.log('W3', JSON.stringify({ kv, ziel, sch, kn }));
    ok('W3', ziel.waffe === 'pistole' && ziel.zielt && ziel.abst < kv[0] - 0.3 && ziel.blick < 0.05, 'Zielen: ' + JSON.stringify(ziel) + ' vorher Abstand ' + kv[0]);
    ok('W3', sch.s === 1 && sch.e === 1, 'Schuss: ' + JSON.stringify(sch));
    ok('W3', JSON.stringify(kn) === JSON.stringify(kv), 'Kamera nach dem Zielen ' + JSON.stringify(kn) + ' statt ' + JSON.stringify(kv));
    // W6: Schaden über leben.js
    const lb = await p.evaluate(() => { const L = __leben().L, a = L.leben, K = __kampf().K, g = K.gegner.find(x => x.lage === 'steht' && x.art !== 'schuetze') || K.gegner[0];
      g.lage = 'steht'; g.leben = 100; const b = __sp.blick; g.x = __sp.x + Math.sin(b); g.y = -(__sp.z - Math.cos(b)); K.angriff(g); for (let i = 0; i < 80; i++) __schritt(1 / 60, 1); return [a, L.leben]; });
    ok('W6', lb[1] < lb[0], 'Leben über leben.js: ' + lb.join(' → '));
    await p.screenshot({ path: 'kampf-welt.jpg' });
  }
  // W5 Bildvergleich am Start (erste Seite vorher schließen: drei Seiten zu 40 MB zugleich überschreiten sonst die Ladezeit)
  await p.close();
  const bild = async (q, n) => { const s = await lade(q); await s.evaluate(() => { K3V.autos = []; __leute.length = 0; __kam.modus = 1; for (let i = 0; i < 5; i++) __schritt(1 / 30, 1); });
    await s.waitForTimeout(1500); await s.screenshot({ path: n, clip: { x: 280, y: 150, width: 400, height: 300 } }); await s.close(); };
  await bild('', 'w5_mit.png'); await bild('&kampfprobe=0', 'w5_ohne.png');
  const d = +execFileSync('python3', ['-c', 'from PIL import Image;import numpy as np;a=np.asarray(Image.open("w5_mit.png").convert("L"),float);b=np.asarray(Image.open("w5_ohne.png").convert("L"),float);print(abs(a-b).mean())']).toString();
  console.log('W5 Bildabweichung', d.toFixed(3)); ok('W5', d < 0.5, 'Start sieht anders aus: ' + d.toFixed(3));
  ok('W6', !seite.length, seite.slice(0, 3).join(' | '));
  await br.close();
  let rot = 0; for (const n of ['W1', 'W2', 'W3', 'W4', 'W5', 'W6']) { if (!E[n]) { console.log(n, '–'); rot++; continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ')); } else console.log(n, 'ok'); }
  process.exit(rot ? 1 : 0);
})();
