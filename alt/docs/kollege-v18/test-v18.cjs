/* Blicke auf die Neuerungen von V18: Stadtbild, Karte, Beutel, Dev-Menü, Lagerhalle */
const {chromium} = require('playwright');
const tag = process.argv[2] || '';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1280, height: 780}});
  const errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await p.goto('file:///home/claude/theblock/dist/test.html');
  await p.waitForTimeout(800);
  await p.evaluate(() => {__TB.Style.hasProfile = true});
  await p.click('#bPlay');
  await p.waitForTimeout(250);
  await p.keyboard.press('Enter');
  await p.waitForTimeout(2200);

  /* 1: normale Strassenansicht */
  await p.screenshot({path: `test/v18-1-strasse${tag}.png`});

  /* 2: an eine Kreuzung stellen */
  await p.evaluate(() => {
    const T = __TB, L = T.World.L, G = T.Game, isR = t => t === 1 || t === 9 || (t >= 10 && t <= 13);
    for (let y = 30; y < L.h - 30; y++) for (let x = 30; x < L.w - 30; x++) {
      if (!isR(L.get(x, y))) continue;
      if (isR(L.get(x - 1, y)) && isR(L.get(x + 1, y)) && isR(L.get(x, y - 1)) && isR(L.get(x, y + 1))
        && isR(L.get(x - 3, y)) && isR(L.get(x + 3, y)) && isR(L.get(x, y - 3)) && isR(L.get(x, y + 3))) {
        G.player.x = x + .5; G.player.y = y + .5; return
      }
    }
  });
  await p.waitForTimeout(900);
  await p.screenshot({path: `test/v18-2-kreuzung${tag}.png`});

  /* 3: Gehweg mit Strassenbaum */
  await p.evaluate(() => {
    const T = __TB, L = T.World.L, G = T.Game;
    for (let y = 20; y < L.h - 20; y++) for (let x = 20; x < L.w - 20; x++)
      if (L.get(x, y) === 7 && (L.get(x + 1, y) === 2 || L.get(x - 1, y) === 2)) {G.player.x = x + 1.5; G.player.y = y + .5; return}
  });
  await p.waitForTimeout(900);
  await p.screenshot({path: `test/v18-3-baum${tag}.png`});

  /* 4: grosse Karte */
  await p.keyboard.press('KeyM');
  await p.waitForTimeout(600);
  await p.mouse.move(640, 390);
  await p.waitForTimeout(400);
  await p.screenshot({path: `test/v18-4-karte${tag}.png`});
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);

  /* 5: Beutel */
  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(500);
  await p.screenshot({path: `test/v18-5-beutel${tag}.png`});
  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(400);
  const bagZu = await p.evaluate(() => !__TB.UI.modalOpen);
  console.log('Beutel schliesst mit Q:', bagZu);

  /* 6: Dev-Menue */
  await p.keyboard.press('F8');
  await p.waitForTimeout(500);
  await p.screenshot({path: `test/v18-6-dev${tag}.png`});
  await p.keyboard.press('F8');
  await p.waitForTimeout(300);

  /* 7: Lagerhalle betreten */
  const hall = await p.evaluate(() => {
    const T = __TB; if (!window.Indoor || !window.Indoor.halls.length) return null;
    const p = T.Game.player;
    const h = window.Indoor.halls.slice().sort((a,b)=>Math.hypot(a.door.x-p.x,a.door.y-p.y)-Math.hypot(b.door.x-p.x,b.door.y-p.y))[0];
    p.x = h.door.x; p.y = h.door.y; return {x: h.door.x, y: h.door.y}
  });
  console.log('Lagerhalle:', hall);
  if (hall) {
    await p.waitForTimeout(500);
    await p.screenshot({path: `test/v18-7-tor${tag}.png`});
    await p.keyboard.press('e');
    await p.waitForTimeout(900);
    await p.screenshot({path: `test/v18-8-halle${tag}.png`});
    await p.keyboard.down('d'); await p.waitForTimeout(700);
    await p.keyboard.press('Space'); await p.waitForTimeout(500);
    await p.keyboard.up('d');
    await p.screenshot({path: `test/v18-9-sprung${tag}.png`});
    const st = await p.evaluate(() => ({drin: window.Indoor.on, hp: __TB.Game.player.hp, wp: __TB.Game.wp, geld: __TB.Game.money, wachen: window.Indoor.lvl?window.Indoor.lvl.guards.length:0, beute: window.Indoor.lvl?window.Indoor.lvl.loot.length:0}));
    console.log('Im Gebaeude:', JSON.stringify(st));
  }
  console.log(errs.length ? errs : 'keine Fehler');
  await b.close()
})();
