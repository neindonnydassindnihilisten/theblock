/* Beutel: Reiter, Tabelle, Q schließt, Werte stimmen */
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1280, height: 800}});
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/claude/theblock/alt/dist/test.html');
  await p.waitForTimeout(800);
  await p.evaluate(() => {__TB.Style.hasProfile = true});
  await p.click('#bPlay');
  await p.waitForTimeout(250);
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1800);

  /* Etwas zum Anzeigen besorgen */
  await p.evaluate(() => {
    const T = __TB;
    T.Game.addMoney(5000, false);
    T.Game.lose = 1800;
    T.TT.add('ka', 7); T.TT.add('lp', 3); T.TT.add('cd', 2);
    T.Game.inv.flasche = 4; T.Game.inv.pistole = 20; T.Game.zettel = 2;
    T.Game.ruf = 42; T.Game.dreh = 3;
  });

  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(500);
  const auf = await p.evaluate(() => !!document.querySelector('.bagtab-tbl'));
  await p.screenshot({path: 'test/beutel-1-waffen.png'});

  const reiter = await p.evaluate(() => [...document.querySelectorAll('.bagtab')].map(b => b.textContent));
  /* Währung */
  await p.click('.bagtab[data-t="geld"]');
  await p.waitForTimeout(400);
  const geld = await p.evaluate(() => [...document.querySelectorAll('.bagtab-tbl tbody tr')]
    .map(tr => tr.children[1].textContent + '=' + tr.children[2].textContent));
  await p.screenshot({path: 'test/beutel-2-waehrung.png'});
  /* Sammlung und Stand */
  await p.click('.bagtab[data-t="sammlung"]');
  await p.waitForTimeout(350);
  const samm = await p.evaluate(() => document.querySelectorAll('.bagtab-tbl tbody tr').length);
  await p.click('.bagtab[data-t="stand"]');
  await p.waitForTimeout(350);
  const stand = await p.evaluate(() => [...document.querySelectorAll('.bagtab-tbl tbody tr')]
    .map(tr => tr.children[1].textContent).join(', '));
  await p.screenshot({path: 'test/beutel-3-stand.png'});

  /* Waffe per Klick wechseln */
  await p.click('.bagtab[data-t="waffen"]');
  await p.waitForTimeout(350);
  const vor = await p.evaluate(() => __TB.Game.wp);
  await p.evaluate(() => {
    const tr = [...document.querySelectorAll('.bagtab-tbl tr.pick')][0];
    if (tr) tr.click()
  });
  await p.waitForTimeout(400);
  const nach = await p.evaluate(() => __TB.Game.wp);

  /* Q schließt */
  await p.keyboard.press('KeyQ');
  await p.waitForTimeout(400);
  const zu = await p.evaluate(() => !__TB.UI.modalOpen && !document.querySelector('.bagtab-tbl'));

  console.log('offen:', auf, '| Reiter:', reiter.join('/'));
  console.log('Währung:', geld.join(' | '));
  console.log('Sammlung Zeilen:', samm);
  console.log('Stand:', stand);
  console.log('Waffe', vor, '->', nach, '| Q schließt:', zu);
  console.log(errs.length ? errs : 'keine Fehler');
  await b.close()
})();
