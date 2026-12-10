// THE BLOCK – Bildrunde der Kartenrunde Stufe 1 (Auftrag 2026-12-10-2136-kartenrunde-s1): je Sprungpunkt „Test: Karte – …“ ein Bild hinter der Figur und eins von oben.
// Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/kartenrunde-bilder.cjs <spieldatei> <bildordner> [Teil des Namens …]
'use strict';
const { chromium } = require('playwright');
(async () => {
  const [datei, aus, ...nur] = process.argv.slice(2), f = [];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } }); p.on('pageerror', e => f.push(e.message));
  await p.goto('file://' + datei + '?direkt=1&uhr=11&entwickler=1');
  await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 240000 });
  const namen = await p.evaluate(() => [...document.querySelectorAll('#devliste button')].map((x, i) => [i, x.title || x.textContent]));
  const ziel = namen.filter(([i, n]) => n.includes('Test: Karte') && (!nur.length || nur.some(t => n.includes(t))));
  console.log('Sprungpunkte Karte:', ziel.length);
  let nr = 0;
  for (const [i, n] of ziel) {
    await p.evaluate(i => document.querySelectorAll('#devliste button')[i].click(), i);
    await p.evaluate(() => { __sicht(1); }); await p.waitForTimeout(1200);
    await p.evaluate(() => { for (const e of document.querySelectorAll('button,span,a,div')) if (['✕', '×'].includes(e.textContent.trim()) && e.offsetWidth < 40) e.click(); }); await p.waitForTimeout(1500);   // Soll-Kasten schließen, damit er den Bau nicht verdeckt
    const kurz = n.replace('Test: Karte – ', '').replace(/[^A-Za-zÄÖÜäöüß0-9]+/g, '_').slice(0, 40); nr++;
    await p.screenshot({ path: `${aus}/${String(nr).padStart(2, '0')}_${kurz}_schulter.jpg`, quality: 82 });
    await p.evaluate(() => { __sicht(0); __kam.hoehe = 70; }); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${aus}/${String(nr).padStart(2, '0')}_${kurz}_oben.jpg`, quality: 82 });
    console.log('Bild', nr, n);
  }
  console.log(f.length ? 'BILDRUNDE: FEHLER ' + JSON.stringify(f) : 'BILDRUNDE: ok');
  await b.close(); process.exit(f.length ? 1 : 0);
})();
