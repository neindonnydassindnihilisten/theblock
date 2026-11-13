/* Lagerhalle: betreten, laufen, springen, Beute, Tresor, raus, Sperren */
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

  const anzahl = await p.evaluate(() => window.Indoor.halls.length);

  /* Sperre prüfen: mit Fahndung geht nichts */
  const gesperrt = await p.evaluate(() => {
    const T = __TB; T.Game.wanted = 2;
    const h = window.Indoor.halls[0];
    const ok = window.Indoor.enter(h);
    T.Game.wanted = 0;
    return {rein: ok === true, grund: window.Indoor.warum()}
  });

  /* Vor das Tor stellen und hinein */
  await p.evaluate(() => {
    const T = __TB, P = T.Game.player;
    const h = window.Indoor.halls.slice().sort((a, b) =>
      Math.hypot(a.door.x - P.x, a.door.y - P.y) - Math.hypot(b.door.x - P.x, b.door.y - P.y))[0];
    P.x = h.door.x; P.y = h.door.y
  });
  await p.waitForTimeout(400);
  /* Falls noch ein Fenster offen ist (Auftrag, Hinweis), erst schließen */
  for (let i = 0; i < 3; i++) {
    if (!await p.evaluate(() => __TB.UI.modalOpen)) break;
    await p.keyboard.press('Escape'); await p.waitForTimeout(250)
  }
  const hinweis = await p.evaluate(() => __TB.Game.promptText());
  await p.keyboard.press('e');
  await p.waitForTimeout(800);
  const drin = await p.evaluate(() => ({
    on: window.Indoor.on, wachen: window.Indoor.lvl.guards.length,
    beute: window.Indoor.lvl.loot.length, tresor: window.Indoor.lvl.safe.wert
  }));
  await p.screenshot({path: 'test/halle-1-innen.png'});

  /* Laufen und springen */
  const x0 = await p.evaluate(() => window.Indoor.p.x);
  await p.keyboard.down('d'); await p.waitForTimeout(600);
  await p.keyboard.press('Space'); await p.waitForTimeout(400);
  const flug = await p.evaluate(() => window.Indoor.p.y > 0.2);
  await p.waitForTimeout(500); await p.keyboard.up('d');
  const x1 = await p.evaluate(() => window.Indoor.p.x);

  /* Beute einsammeln: Spieler auf ein Fundstück setzen */
  const sammeln = await p.evaluate(async () => {
    const I = window.Indoor, T = __TB;
    const vor = JSON.stringify(T.TT.get());
    const o = I.lvl.loot.find(q => !q.got && q.k !== 'flasche');
    if (!o) return {vor, nach: vor, nichts: true};
    I.p.x = o.x; I.p.y = o.y - .7;
    await new Promise(r => setTimeout(r, 300));
    return {vor, nach: JSON.stringify(T.TT.get())}
  });
  await p.waitForTimeout(300);

  /* Tresor knacken */
  await p.evaluate(() => {const I = window.Indoor; I.p.x = I.lvl.safe.x; I.p.y = I.lvl.safe.y});
  await p.waitForTimeout(250);
  const loseVor = await p.evaluate(() => __TB.Game.lose || 0);
  await p.keyboard.press('f');
  await p.waitForTimeout(400);
  const tresor = await p.evaluate(() => ({lose: __TB.Game.lose || 0, ruf: __TB.Game.ruf, offen: window.Indoor.lvl.safe.open}));
  await p.screenshot({path: 'test/halle-2-tresor.png'});

  /* Raus */
  await p.evaluate(() => {window.Indoor.p.x = 1.1});
  await p.waitForTimeout(250);
  await p.keyboard.press('e');
  await p.waitForTimeout(700);
  const raus = await p.evaluate(() => ({
    on: window.Indoor.on, x: Math.round(__TB.Game.player.x), y: Math.round(__TB.Game.player.y),
    wp: __TB.Game.wp, lose: __TB.Game.lose || 0, geld: __TB.Game.money
  }));

  /* Speichern danach */
  const gespeichert = await p.evaluate(() => {
    try {const s = __TB.Game.snapshotSave(); return {money: s.money, lose: s.lose, tt: JSON.stringify(s.tt)}}
    catch (e) {return 'FAIL ' + e.message}
  });

  console.log('Hallen:', anzahl, '| Sperre mit Fahndung:', JSON.stringify(gesperrt));
  console.log('Hinweis am Tor:', hinweis);
  console.log('drin:', JSON.stringify(drin));
  console.log('gelaufen:', (x1 - x0).toFixed(1), 'Felder | gesprungen:', flug);
  console.log('Sammelzeug', sammeln.vor, '->', sammeln.nach);
  console.log('Tresor:', JSON.stringify(tresor), '(lose vorher', loseVor + ')');
  console.log('raus:', JSON.stringify(raus));
  console.log('Spielstand:', JSON.stringify(gespeichert));
  console.log(errs.length ? errs : 'keine Fehler');
  await b.close()
})();
