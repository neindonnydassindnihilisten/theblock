// THE BLOCK – P Kampf-Prototyp im Spiel (Auftrag 2026-12-09-0354-p, Bauzettel docs/plan/bauzettel-kampfprobe-mh.md). Vor der Schicht geschrieben,
// nach dem zweiten Prüfer (09.12., Befunde 4–8, 13–19) neu gefasst.
// Aufruf aus einem Arbeitsordner: node /home/claude/theblock/test/k3-kampfprobe-welt.cjs <datei> [--gegenprobe]
//  W1 Sprungpunkt „Test: Kampf“ da; danach ist das Gelände aktiv, 3 Gegner, Zeichenfläche der Schicht da
//  W2 Maus links am Schläger (1 m, Gegner ruhig): sein Leben sinkt um genau den Faustschlag (8); Maus halten: schwerer Schlag (er liegt); Maus rechts zur rechten Zeit: Konter
//  W3 R nimmt die Pistole (Anzeige unten rechts zeigt sie); Maus rechts halten: Schulterkamera (Abstand kleiner); Maus links: genau ein Schuss, und der Einschlag liegt
//     höchstens 1 m neben dem Punkt, auf den die Bildmitte zeigt; loslassen: Kamera wie vorher. Von oben (Sicht 1) setzt Maus rechts kein Zielen.
//  W4 die Kisten blockieren den Weg (globales blockiert = ja und gang() des Motors = nein; __blockiert ist das alte Original), 1 m daneben nicht; das Auto steht im Gelände
//  W5 außerhalb alles wie vorher: am Start springt die Leertaste, die Kamera ist unverändert; nach einem Besuch im Gelände und zurück am Start ist das Bild in den Sichten
//     von oben, Schulter und Brust gleich dem Bild einer Seite mit ?kampfprobe=0 (ohne Verkehr und Leute; mittlere Abweichung < 0,5)
//  W6 keine Seitenfehler; Leertaste im Gelände weicht aus statt zu springen, auch gehalten (Wiederholung) erreicht sie den Motor nicht; Q gehalten dreht die Kamera nicht;
//     ein Schlag des Schlägers kostet über leben.js genau 8
//  W7 Taten erreichen die Welt: ein Faustschlag im Gelände zählt bei kampfreaktion.js eine Körperverletzung
//  W8 Treffer-Gefühl: nach dem Treffer Aufblitzen des Getroffenen, Wackeln > 0, ein Klang; Hitstop: der Kern hält an (halt > 0) im Bild des Treffers
// --gegenprobe: Seite mit ?kampfprobe=gegenprobe (Schicht überall aktiv) – W5 muss rot werden
const { chromium } = require('playwright'), { execFileSync } = require('child_process');
const datei = process.argv.slice(2).find(a => !a.startsWith('--')), GEGEN = process.argv.includes('--gegenprobe');
const PUNKT = 'Test: Kampf', START = 'Bahnhofsvorplatz (Start)';
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); }, seite = [];
  const lade = async (q) => { const p = await br.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => seite.push(String(e).slice(0, 200)));
    await p.goto('file://' + datei + '?uhr=11' + (q || ''), { timeout: 240000 }); await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 }); return p; };
  const springe = (s, n) => s.evaluate(n => { const b = [...document.querySelectorAll('#devliste button')].find(x => x.title === n); if (!b) return false; b.click(); __kam.modus = 1; return true; }, n);
  const p = await lade(GEGEN ? '&kampfprobe=gegenprobe' : ''); const schr = n => p.evaluate(n => { for (let i = 0; i < n; i++) __schritt(1 / 60, 1); }, n);
  if (!GEGEN) {
    // W5 am Start: Leertaste springt, Kamera gleich
    const k0 = await p.evaluate(() => JSON.stringify([__kam.abst, __kam.seite, __kam.hoch]));
    await p.keyboard.down('Space'); await schr(3); await p.keyboard.up('Space'); const sprung = await p.evaluate(() => __sp.luft || __sp.y > 0.01);
    await schr(60); const aussen = await p.evaluate(() => ({ aktiv: window.__kampf ? __kampf().aktiv : false, kam: JSON.stringify([__kam.abst, __kam.seite, __kam.hoch]) }));
    ok('W5', sprung, 'Leertaste springt außerhalb nicht'); ok('W5', !aussen.aktiv && aussen.kam === k0, 'außerhalb: ' + JSON.stringify(aussen) + ' Kamera vorher ' + k0);
  }
  const da = await springe(p, PUNKT); ok('W1', da, 'Sprungpunkt fehlt: ' + PUNKT);
  if (da && !GEGEN) {
    await schr(30);
    const w1 = await p.evaluate(() => { const q = window.__kampf && __kampf(); return q ? { aktiv: q.aktiv, n: q.K.gegner.length, arten: q.K.gegner.map(g => g.art).join(','), flaeche: !!document.getElementById('kampfLeinwand') } : null; });
    console.log('W1', JSON.stringify(w1)); ok('W1', w1 && w1.aktiv && w1.n === 3 && w1.flaeche, 'Gelände: ' + JSON.stringify(w1));
    // W4
    const w4 = await p.evaluate(() => { const q = __kampf(); return { kisten: q.kisten.map(c => [blockiert(c[0], c[1], .3) && !gang(c[0], c[1], .38), !blockiert(c[0] + Math.max(c[3], c[4]) / 2 + 1, c[1], .3)]), auto: !!q.auto && __karren.includes(q.auto) }; });
    console.log('W4', JSON.stringify(w4)); ok('W4', w4.kisten.length >= 3 && w4.kisten.every(c => c[0] && c[1]) && w4.auto, 'Kisten/Auto: ' + JSON.stringify(w4));
    // W2, W7, W8: Schläger 1 m vor die Figur, Gegner ruhig
    const vor = () => p.evaluate(() => { const K = __kampf().K, g = K.gegner.find(x => x.art === 'schlaeger'); K.ki = false; for (const h of K.gegner) { h.akt = null; if (h.lage !== 'ko' && h.lage !== 'tot') h.lage = 'steht'; }
      const b = __sp.blick; g.x = __sp.x + Math.sin(b) * 1.0; g.y = -(__sp.z - Math.cos(b) * 1.0); return g.leben; });
    const kr0 = await p.evaluate(() => { const r = window.__kampfreaktion && __kampfreaktion(); return r ? r.R.z.koerperverletzung : null; });
    const l0 = await vor(); const k0 = await p.evaluate(() => __kampf().klaenge);
    await p.mouse.down(); await schr(4); await p.mouse.up();
    const gefuehl = await p.evaluate(() => { const K = __kampf().K, g = K.gegner.find(x => x.art === 'schlaeger'); for (let i = 0; i < 40; i++) { __schritt(1 / 60, 1); const q = __kampf();
        if (g.leben < 100 - 1e-9 && q.wackel > 0) return { halt: K.halt, wackel: q.wackel, blitz: q.blitze.some(b => b.id === g.id), klaenge: q.klaenge }; } return null; });
    await schr(30); const l1 = await p.evaluate(() => __kampf().K.gegner.find(x => x.art === 'schlaeger').leben);
    ok('W2', Math.abs(l0 - l1 - 8) < 1e-6, 'Klick: Leben ' + l0 + ' → ' + l1);
    console.log('W8', JSON.stringify(gefuehl), 'Klänge vorher', k0);
    ok('W8', gefuehl && gefuehl.halt > 0 && gefuehl.wackel > 0 && gefuehl.blitz && gefuehl.klaenge > k0, 'Treffer-Gefühl: ' + JSON.stringify(gefuehl));
    await schr(120); const kr1 = await p.evaluate(() => { const r = window.__kampfreaktion && __kampfreaktion(); return r ? r.R.z.koerperverletzung : null; });
    ok('W7', kr0 !== null && kr1 === kr0 + 1, 'Körperverletzung bei kampfreaktion: ' + kr0 + ' → ' + kr1);
    await vor(); await p.mouse.down(); await schr(40); await p.mouse.up(); await schr(30);
    const lage = await p.evaluate(() => __kampf().K.gegner.find(x => x.art === 'schlaeger').lage); ok('W2', lage === 'boden', 'Maus halten: Lage ' + lage);
    await schr(150); await vor(); await p.evaluate(() => { const K = __kampf().K; K.angriff(K.gegner.find(x => x.art === 'schlaeger')); }); await schr(30);
    await p.mouse.down({ button: 'right' }); await schr(2); await p.mouse.up({ button: 'right' }); await schr(40);
    const kon = await p.evaluate(() => __kampf().K.z.konter); ok('W2', kon === 1, 'Konter mit Maus rechts: ' + kon);
    // W6: Leertaste und Q im Gelände, auch gehalten
    await schr(60); const g0 = await p.evaluate(() => __kam.gier);
    await p.keyboard.down('Space'); await schr(2); await p.keyboard.down('Space'); await schr(2); await p.keyboard.down('Space'); await schr(20);
    const w6 = await p.evaluate(() => ({ aus: __kampf().K.z.ausgewichen, luft: __sp.luft || __sp.y > 0.01, taste: !!__taste.Space })); await p.keyboard.up('Space');
    ok('W6', w6.aus === 1 && !w6.luft && !w6.taste, 'Leertaste im Gelände (gehalten): ' + JSON.stringify(w6));
    await p.keyboard.down('q'); await schr(2); await p.keyboard.down('q'); await schr(30); await p.keyboard.down('q'); await schr(30); await p.keyboard.up('q'); await schr(2);
    const g1 = await p.evaluate(() => ({ gier: __kam.gier, taste: !!__taste.KeyQ })); ok('W6', Math.abs(g1.gier - g0) < 1e-6 && !g1.taste, 'Q gehalten dreht die Kamera: ' + g0 + ' → ' + JSON.stringify(g1));
    await p.evaluate(() => __kampf().K.deckung(null));
    // W3
    await schr(30); const kv = await p.evaluate(() => [__kam.abst, __kam.seite, __kam.hoch]);
    await p.keyboard.down('r'); await schr(2); await p.keyboard.up('r'); await p.evaluate(() => __kampfZeichne());
    const anz = await p.evaluate(() => (document.getElementById('spielWaffe') || {}).textContent || '');
    ok('W3', /Pistole/.test(anz), 'Anzeige unten rechts: ' + anz);
    await p.evaluate(() => { for (const g of __kampf().K.gegner) { g.x = __sp.x - 9; g.y = -__sp.z; g.akt = null; } });   // Gegner aus der Schusslinie: gemessen wird der Einschlag
    await p.mouse.down({ button: 'right' }); await schr(40);
    const ziel = await p.evaluate(() => ({ abst: __kam.abst, zielt: __kampf().K.sp.zielt, waffe: __kampf().K.sp.waffe, punkt: __kampf().kameraStrahl(), e0: __kampf().einschuesse.length }));
    await p.mouse.down(); await schr(2); await p.mouse.up(); await schr(20);
    const sch = await p.evaluate(() => { const q = __kampf(), z = q.K.z; return { s: z.schuesse, e: z.einschlaege + z.schuss_treffer, letzter: q.einschuesse[q.einschuesse.length - 1] || null, n: q.einschuesse.length }; });
    await p.mouse.up({ button: 'right' }); await schr(60);
    const kn = await p.evaluate(() => [__kam.abst, __kam.seite, __kam.hoch]);
    const ab = sch.letzter && sch.n > ziel.e0 ? Math.hypot(sch.letzter[0] - ziel.punkt.x, sch.letzter[2] + ziel.punkt.y) : null;
    console.log('W3', JSON.stringify({ kv, ziel, sch, kn, ab }));
    ok('W3', ziel.waffe === 'pistole' && ziel.zielt && ziel.abst < kv[0] - 0.3, 'Zielen: ' + JSON.stringify(ziel) + ' vorher Abstand ' + kv[0]);
    ok('W3', sch.s === 1 && sch.e === 1 && ab !== null && ab < 1, 'Schuss: ' + JSON.stringify(sch) + ', Abstand zum Ziel der Bildmitte ' + ab);
    ok('W3', JSON.stringify(kn) === JSON.stringify(kv), 'Kamera nach dem Zielen ' + JSON.stringify(kn) + ' statt ' + JSON.stringify(kv));
    await p.evaluate(() => { __kam.modus = 0; for (let i = 0; i < 3; i++) __schritt(1 / 60, 1); }); await p.mouse.down({ button: 'right' }); await schr(10);
    const oben = await p.evaluate(() => __kampf().K.sp.zielt); await p.mouse.up({ button: 'right' }); await p.evaluate(() => { __kam.modus = 1; });
    ok('W3', oben === false, 'von oben setzt Maus rechts Zielen');
    // W6: Schaden über leben.js, genau 8
    const lb = await p.evaluate(() => { const L = __leben().L, a = L.leben, K = __kampf().K, g = K.gegner.find(x => x.art === 'schlaeger');
      g.lage = 'steht'; g.leben = 100; const b = __sp.blick; g.x = __sp.x + Math.sin(b); g.y = -(__sp.z - Math.cos(b)); K.angriff(g); for (let i = 0; i < 80; i++) __schritt(1 / 60, 1); return [a, L.leben]; });
    ok('W6', Math.abs(lb[0] - lb[1] - 8) < 1e-6, 'Leben über leben.js: ' + lb.join(' → ') + ' (soll −8)');
    await p.screenshot({ path: 'kampf-welt.jpg' });
  }
  // W5 Bildvergleich am Start, nach dem Besuch im Gelände, drei Sichten, gegen ?kampfprobe=0
  const bilder = async (s, n) => { const r = []; for (const m of [0, 1, 2]) { await s.evaluate(m => { K3V.autos = []; __leute.length = 0; __kam.modus = m; for (let i = 0; i < 5; i++) __schritt(1 / 30, 1); }, m);
    await s.waitForTimeout(1200); const f = n + '_' + m + '.png'; await s.screenshot({ path: f, clip: { x: 180, y: 100, width: 600, height: 400 } }); r.push(f); } return r; };
  await schr(120); await springe(p, START); await schr(30); const mit = await bilder(p, 'w5_mit'); await p.close();
  const s0 = await lade('&kampfprobe=0'); await springe(s0, START); const ohne = await bilder(s0, 'w5_ohne'); await s0.close();
  for (let i = 0; i < 3; i++) { const d = +execFileSync('python3', ['-c', 'import sys;from PIL import Image;import numpy as np;a=np.asarray(Image.open(sys.argv[1]).convert("L"),float);b=np.asarray(Image.open(sys.argv[2]).convert("L"),float);print(abs(a-b).mean())', mit[i], ohne[i]]).toString();
    console.log('W5 Sicht', i, 'Bildabweichung', d.toFixed(3)); ok('W5', d < 0.5, 'Start in Sicht ' + i + ' sieht anders aus: ' + d.toFixed(3)); }
  ok('W6', !seite.length, seite.slice(0, 3).join(' | '));
  await br.close();
  if (GEGEN) { const an = E.W5 && E.W5.length; console.log('GEGENPROBE: W5 ' + (an ? 'schlägt an' : 'SCHLÄGT NICHT AN')); process.exit(an ? 0 : 1); }
  let rot = 0; for (const n of ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']) { if (!E[n]) { console.log(n, '–'); rot++; continue; } if (E[n].length) { rot++; console.log(n, 'ROT  ' + E[n].join(' · ')); } else console.log(n, 'ok'); }
  process.exit(rot ? 1 : 0);
})();
