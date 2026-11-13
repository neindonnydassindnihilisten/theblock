/* Straßenrennen: nur nachts, Strecke entsteht neu, Fans und Absperrungen, Sieg und Niederlage */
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

  const tags = await p.evaluate(() => ({treffs: window.Rennen.treffs.length, nachts: window.Rennen.nacht(), grund: window.Rennen.warum()}));

  /* Nacht, Geld, Wagen am Treffpunkt */
  const bereit = await p.evaluate(() => {
    const T = __TB, R = window.Rennen;
    T.Game.clock = 23; T.Game.money = 9000;
    const t = R.treffs[0];
    const c = T.__spawnCar ? null : null;
    /* Wagen herzaubern und einsteigen */
    window.Dev.spawn('sport');
    const car = T.World.cars[T.World.cars.length - 1];
    car.x = t.x; car.y = t.y;
    T.Game.player.x = t.x; T.Game.player.y = t.y;
    T.Game.enterCar(car);
    return {imAuto: !!T.Game.car, grund: R.warum()}
  });
  await p.waitForTimeout(400);
  const hinweis = await p.evaluate(() => __TB.Game.promptText());

  /* Mit E im Auto muss das Rennen starten (und nicht das Aussteigen) */
  await p.keyboard.press('KeyE');
  await p.waitForTimeout(600);
  const perTaste = await p.evaluate(() => ({imAuto: !!__TB.Game.car, laeuft: window.Rennen.on}));
  if (perTaste.laeuft) await p.evaluate(() => window.Rennen.ende(false, 'Testabbruch'));
  await p.waitForTimeout(400);
  await p.evaluate(() => {__TB.UI.closeModal(); __TB.Game.money = 9000;
    const t = window.Rennen.treffs[0], c = __TB.Game.car; if (c) {c.x = t.x; c.y = t.y}});
  await p.waitForTimeout(300);

  /* Rennen starten */
  const start = await p.evaluate(() => {
    const R = window.Rennen;
    const ok = R.start(R.treffs[0]);
    return {ok, tore: R.cps.length, laenge: R.kurs ? Math.round(R.kurs.laenge) : 0,
      fans: R.fans.length, sperren: R.sperren.length, gegner: R.gegner.length,
      geld: __TB.Game.money, phase: R.phase}
  });
  await p.waitForTimeout(1200);
  await p.screenshot({path: 'test/rennen-1-start.png'});
  await p.waitForTimeout(3600);   /* Countdown abwarten */
  const nachCount = await p.evaluate(() => ({phase: window.Rennen.phase, autos: __TB.World.cars.length,
    normaleLeute: __TB.World.peds.filter(q => !q.fan && !q.isPlayer).length}));

  /* Zweites Rennen muss eine andere Strecke sein */
  const kurs1 = await p.evaluate(() => JSON.stringify(window.Rennen.cps.slice(0, 3)));

  /* Durchs Ziel: Spieler über alle Tore setzen */
  const sieg = await p.evaluate(async () => {
    const R = window.Rennen, c = __TB.Game.car;
    for (let i = 0; i < R.cps.length + 2 && R.on; i++) {
      const z = R.cps[R.idx]; if (!z) break;
      c.x = z.x; c.y = z.y; c.vx = c.vy = 0;
      await new Promise(r => setTimeout(r, 90))
    }
    return {on: R.on, geld: __TB.Game.money, ruf: __TB.Game.ruf}
  });
  await p.waitForTimeout(600);
  await p.screenshot({path: 'test/rennen-2-ziel.png'});
  const nachher = await p.evaluate(() => ({
    on: window.Rennen.on, fans: __TB.World.peds.filter(q => q.fan).length,
    leute: __TB.World.peds.length, modal: __TB.UI.modalOpen
  }));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);

  /* Zweiter Lauf: andere Strecke */
  const kurs2 = await p.evaluate(() => {
    const R = window.Rennen;
    __TB.Game.money = 9000;
    const t = R.treffs[1] || R.treffs[0];
    const c = __TB.Game.car; c.x = t.x; c.y = t.y;
    R.start(t);
    return JSON.stringify(R.cps.slice(0, 3))
  });
  await p.waitForTimeout(4400);   /* Countdown abwarten */
  /* Verlieren: Gegner ins Ziel setzen */
  const verlust = await p.evaluate(async () => {
    const R = window.Rennen, geldVor = __TB.Game.money;
    for (const g of R.gegner) g.rIdx = R.cps.length;
    R.idx = R.cps.length - 1;
    const z = R.cps[R.idx]; __TB.Game.car.x = z.x; __TB.Game.car.y = z.y;
    await new Promise(r => setTimeout(r, 600));
    return {on: R.on, geldVor, geld: __TB.Game.money}
  });

  console.log('Treffpunkte:', JSON.stringify(tags));
  console.log('bereit:', JSON.stringify(bereit), '| Hinweis:', hinweis);
  console.log('mit E im Auto:', JSON.stringify(perTaste));
  console.log('Start:', JSON.stringify(start));
  console.log('nach Countdown:', JSON.stringify(nachCount));
  console.log('Sieg:', JSON.stringify(sieg), '| danach:', JSON.stringify(nachher));
  console.log('andere Strecke:', kurs1 !== kurs2);
  console.log('Niederlage:', JSON.stringify(verlust));
  console.log(errs.length ? errs : 'keine Fehler');
  await b.close()
})();
