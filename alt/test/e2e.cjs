const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(600);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(200);await p.keyboard.press('Enter');await p.waitForTimeout(200);
await p.evaluate(()=>{const G=__TB.Game;G.money=9000;const ph=G.phones.find(k=>k.lvl===0);G.player.x=ph.x+.6;G.player.y=ph.y;});
await p.waitForTimeout(300);
await p.keyboard.press('e');await p.waitForTimeout(300);await p.screenshot({path:'test/s17-phone.png'});
console.log('modal',await p.evaluate(()=>__TB.UI.modalOpen));
await p.keyboard.press('Enter');await p.waitForTimeout(200);
const info=await p.evaluate(()=>{const M=__TB.M,m=M.cur;return m&&{t:m.title,n:m.steps.length,say:m.steps[m.i].say,rw:m.reward}});console.log(info);
// Bot: teleportiert zum Ziel, bis fertig (nur für Lauf-/Kurier-artige)
for(let i=0;i<40;i++){const s=await p.evaluate(()=>{const T=__TB,G=T.Game,M=T.M;if(!M.cur)return{done:true,money:G.money,resp:G.respect,done2:G.phones.map(q=>q.done)};const q=M.target();const f=G.car||G.player;if(q){f.x=q.x+.2;f.y=q.y+.2;if(G.car){G.car.vx=G.car.vy=0}}
  G.player.hp=100;
  const m=M.cur,st=m.steps[m.i];
  /* Auto nötig? */
  if(/Auto|markierten|Lieferwagen|Finde/.test(st.say)&&!G.car){const c=q&&q.kind==='car'?q:T.World.cars.find(k=>!k.dead);if(c){G.player.x=c.x;G.player.y=c.y;G.enterCar(c);G.player.car=c}}
  if(/Zerstöre|Streiche|Erledige/.test(st.say)){for(const e of m.ents){if(e.kind==='ped'&&!e.car){e.hp=-1;e.dead=true}if(e.kind==='car'){e.hp=0;e.burn=.01}}}
  return{i:m.i,say:st.say,timer:m.timer}});if(s.done){console.log(s);break}await p.waitForTimeout(350)}
await p.waitForTimeout(300);await p.screenshot({path:'test/s18-done.png'});
await p.evaluate(()=>{const G=__TB.Game;if(G.car)G.exitCar();const s=G.shops.find(k=>k.s==='waffen');G.player.x=s.x;G.player.y=s.y;G.money=9000});await p.waitForTimeout(200);
await p.keyboard.press('e');await p.waitForTimeout(300);await p.screenshot({path:'test/s19-shop.png'});
await p.click('.shoprow[data-k="mp"]');await p.waitForTimeout(200);
console.log(await p.evaluate(()=>{const G=__TB.Game;return{m:G.money,wp:G.wp,inv:G.inv}}));
await p.keyboard.press('Escape');await p.waitForTimeout(150);
// Save/Load
const save=await p.evaluate(async()=>{const T=__TB,G=T.Game;G.autosave();const s=await T.Store.loadGame('betoncity2');return{money:s.money,own:s.own.length,inv:s.inv}});console.log(save);
console.log(errs.join('\n')||'no errors');await b.close()})()
