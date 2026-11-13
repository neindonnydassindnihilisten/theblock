/* Zwei Fenster: Gastgeber und Gast über den nachgebauten Room-Dienst */
const {chromium}=require('playwright');const fs=require('fs');
const MOCK=fs.readFileSync(__dirname+'/mockroom.js','utf8');
const URL='http://127.0.0.1:8765/test.html';
const SHOT=process.argv.includes('--shots');
(async()=>{
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:700}});await ctx.addInitScript(MOCK);
const errs=[];
const open=async(tag)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(tag+' '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(tag+' console '+m.text())});
 await p.goto(URL);await p.waitForTimeout(700);await p.evaluate(()=>{__TB.Style.hasProfile=true});return p};
const A=await open('HOST'),B=await open('GAST');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,msg)=>{console.log((c?'ok   ':'FAIL ')+msg);if(!c)errs.push('FAIL '+msg)};
/* Gastgeber eröffnet */
await A.click('#bMulti');await A.waitForSelector('#mpName');await A.fill('#mpName','Hosti');await A.click('#mpCrews button[data-t="3"]');
await A.click('#modal button:has-text("Runde eröffnen")');await wait(800);
ok(await A.evaluate(()=>__Net.host&&__TB.UI.mode==='play'),'Gastgeber spielt');
/* Gast sieht die Runde und tritt bei */
await B.click('#bMulti');await B.waitForSelector('#mpName');await B.fill('#mpName','Gasti');await B.click('#mpCrews button[data-t="3"]');
await B.waitForSelector('#mpList button[data-c]',{timeout:5000});await B.click('#mpList button[data-c]');
await B.waitForFunction(()=>__TB.UI.mode==='play'&&__Net.client,null,{timeout:15000});await wait(1500);
const s1=await B.evaluate(()=>({peds:__TB.World.peds.length,cars:__TB.World.cars.length,others:__Net.others.size,slot:__Net.mySlot,tp:__Net.tp,me:[__TB.Game.player.x,__TB.Game.player.y]}));
const h1=await A.evaluate(()=>({remotes:__Net.remotes.length,rp:__Net.remotes[0]&&[__Net.remotes[0].x,__Net.remotes[0].y,__Net.remotes[0].tp],max:__mockStats.max}));
console.log('gast',s1,'host',h1);
ok(h1.remotes===1,'Gastgeber kennt den Gast');ok(s1.others===1,'Gast sieht den Gastgeber');ok(s1.peds>5&&s1.cars>2,'Gast sieht Passanten und Autos');ok(s1.slot===1,'Gast hat Platz 1');
ok(Math.hypot(s1.me[0]-h1.rp[0],s1.me[1]-h1.rp[1])<1.5,'Startpunkt gleich');
/* Gast läuft */
await B.evaluate(()=>{__TB.Input.keys.KeyD=true});await wait(1200);await B.evaluate(()=>{__TB.Input.keys.KeyD=false});await wait(500);
const mv=await B.evaluate(()=>[__TB.Game.player.x,__TB.Game.player.y]);const hm=await A.evaluate(()=>[__Net.remotes[0].x,__Net.remotes[0].y]);
ok(Math.hypot(mv[0]-hm[0],mv[1]-hm[1])<.3&&Math.abs(mv[0]-s1.me[0])>1,'Bewegung kommt beim Gastgeber an '+JSON.stringify([mv,hm]));
/* Zusammen ins Auto: Gastgeber fährt, Gast schießt */
const car=await A.evaluate(()=>{const G=__TB.Game,W=__TB.World,rp=__Net.remotes[0];const c=W.cars.filter(c=>!c.dead&&c.d.style!=='bus'&&c.d.style!=='moped').sort((a,b)=>Math.hypot(a.x-rp.x,a.y-rp.y)-Math.hypot(b.x-rp.x,b.y-rp.y))[0];
 c.vx=c.vy=0;G.player.x=c.x+.4;G.player.y=c.y;G.enterCar(c);for(let i=0;i<40;i++)G.step(1/60);return{id:c.id,x:c.x,y:c.y,seat:G.seat,drv:c.driver===G.player}});
console.log('auto',car);ok(car.drv,'Gastgeber sitzt am Steuer');
await wait(400);
await B.evaluate(c=>{const G=__TB.Game;G.player.x=c.x;G.player.y=c.y+.9},car);await wait(500);
await B.evaluate(id=>__Net.act('e',id),car.id);await wait(900);
const sit=await B.evaluate(()=>({seat:__TB.Game.seat,car:__TB.Game.car&&__TB.Game.car.id}));const hs=await A.evaluate(()=>({pass:__TB.Game.car.pass.map(q=>q.name),seat:__Net.remotes[0].seat}));
console.log('mitfahren',sit,hs);ok(sit.seat==='pass'&&sit.car===car.id&&hs.seat==='pass','Gast fährt mit');
await A.evaluate(()=>{__TB.Input.keys.KeyW=true});await wait(1500);
const drv=await B.evaluate(()=>({car:[__TB.Game.car.x,__TB.Game.car.y],me:[__TB.Game.player.x,__TB.Game.player.y]}));const hc=await A.evaluate(()=>[__TB.Game.car.x,__TB.Game.car.y]);
ok(Math.hypot(drv.car[0]-hc[0],drv.car[1]-hc[1])<3&&Math.hypot(hc[0]-car.x,hc[1]-car.y)>2,'Beifahrer sieht das Auto fahren '+JSON.stringify([drv.car,hc]));
await A.evaluate(()=>{__TB.Input.keys.KeyW=false});
if(SHOT){await A.screenshot({path:__dirname+'/mp1-host-drives.png'});await B.screenshot({path:__dirname+'/mp2-guest-rides.png'})}
const shots0=await A.evaluate(()=>{window.__sc=0;const fw=__TB.World.shots;return fw.length});
await B.evaluate(()=>{__TB.Input.keys.ControlLeft=true});await wait(700);
const shotsHost=await A.evaluate(()=>__TB.World.shots.filter(s=>s.owner&&s.owner.remote).length+__TB.World.shots.length);await B.evaluate(()=>{__TB.Input.keys.ControlLeft=false});
const ammo=await A.evaluate(()=>__Net.remotes[0].inv.pistole);
ok(ammo<24,'Gast schießt aus dem Auto (Munition beim Gastgeber '+ammo+')');
/* Gast steigt aus und fährt selbst */
await B.evaluate(()=>__TB.Game.exitCar());await wait(800);
ok(await A.evaluate(()=>!__Net.remotes[0].car),'Gast ist ausgestiegen');
await A.evaluate(()=>{__TB.Game.exitCar()});
const own=await B.evaluate(()=>{const W=__TB.World,p=__TB.Game.player;const c=W.cars.filter(c=>!c.dead&&!c.driver&&c.d.style!=='bus').sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||W.cars.filter(c=>!c.dead).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];p.x=c.x;p.y=c.y+.8;__Net.act('e',c.id);return c.id});
await wait(1000);
const g2=await B.evaluate(()=>({seat:__TB.Game.seat,id:__TB.Game.car&&__TB.Game.car.id}));console.log('selbst fahren',g2,own);ok(g2.seat==='drive','Gast sitzt am Steuer');
const st=await A.evaluate(id=>{const c=__TB.World.cars.find(c=>c.id===id);return c&&[c.x,c.y,c.rdrv]},g2.id);
await B.evaluate(()=>{__TB.Input.keys.KeyW=true});await wait(1600);await B.evaluate(()=>{__TB.Input.keys.KeyW=false});await wait(400);
const g3=await B.evaluate(()=>[__TB.Game.car.x,__TB.Game.car.y]);const h3=await A.evaluate(id=>{const c=__TB.World.cars.find(c=>c.id===id);return c&&[c.x,c.y,c.rdrv]},g2.id);
console.log('fahrt',st,g3,h3);ok(h3&&h3[2]&&Math.hypot(g3[0]-h3[0],g3[1]-h3[1])<1&&Math.hypot(h3[0]-st[0],h3[1]-st[1])>2,'Gast fährt, Gastgeber sieht es');
if(SHOT){await A.screenshot({path:__dirname+'/mp3-host-sees.png'});await B.screenshot({path:__dirname+'/mp4-guest-drives.png'})}
await B.evaluate(()=>__TB.Game.exitCar());await wait(700);
/* Block erobern */
const tagged=await B.evaluate(()=>{const W=__TB.World,G=__TB.Game,p=G.player;const b=W.blocks.list.filter(b=>b.claim&&b.owner===-1&&b.tag).sort((a,c)=>Math.hypot(a.tag.x-p.x,a.tag.y-p.y)-Math.hypot(c.tag.x-p.x,c.tag.y-p.y))[0];p.x=b.tag.x;p.y=b.tag.y+.3;__Net.act('t',W.blocks.list.indexOf(b));return W.blocks.list.indexOf(b)});
await wait(1200);
const own2=await A.evaluate(i=>__TB.World.blocks.list[i].owner,tagged),own3=await B.evaluate(i=>__TB.World.blocks.list[i].owner,tagged);
ok(own2===3&&own3===3,'Gast erobert einen Block, beide sehen es');
/* Revierkampf, vom Gast gestartet */
const war=await B.evaluate(()=>{const W=__TB.World,G=__TB.Game,p=G.player;const b=W.blocks.list.filter(b=>b.claim&&b.owner===0&&b.tag).sort((a,c)=>Math.hypot(a.tag.x-p.x,a.tag.y-p.y)-Math.hypot(c.tag.x-p.x,c.tag.y-p.y))[0];p.x=b.tag.x;p.y=b.tag.y+.3;__Net.act('w',W.blocks.list.indexOf(b));return W.blocks.list.indexOf(b)});
await wait(4500);
const w1=await A.evaluate(()=>{const w=__TB.Game.war,rp=__Net.remotes[0];return w?{by:w.by===rp,foes:w.foes.length,tg:w.foes.filter(f=>f.target===rp).length,hp:rp.hp,wave:w.wave}:null});
const w2=await B.evaluate(()=>__TB.Game.war&&{phase:__TB.Game.war.phase,foes:__TB.Game.war.foes.length,hud:document.querySelector('#hWar').textContent});
console.log('krieg',w1,w2);ok(w1&&w1.by&&w1.foes>0&&w1.tg>0,'Revierkampf läuft für den Gast');ok(w2&&w2.foes>0,'Gast sieht den Revierkampf');
if(SHOT){await B.screenshot({path:__dirname+'/mp6-guest-war.png'})}
await A.evaluate(()=>{const G=__TB.Game,rp=__Net.remotes[0];rp.shield=1e9;for(let k=0;k<12&&G.war&&G.war.phase==='fight';k++){for(const f of G.war.foes.slice())f.hp=0,__TB.World.peds.includes(f)&&(f.dead=true);G.war.foes=[];for(let i=0;i<200;i++)G.step(1/60)}rp.shield=0});
await wait(600);
await B.evaluate(i=>__Net.act('t',i),war);await wait(1000);
ok(await A.evaluate(i=>__TB.World.blocks.list[i].owner===3&&!__TB.Game.war,war),'Gast holt sich den Kings-Block');
/* Gegeneinander: Gast wechselt die Crew */
await B.evaluate(()=>__TB.UI.title());await wait(1500);
ok(await A.evaluate(()=>__Net.remotes.length===0),'Gast ist raus');
await B.click('#bMulti');await B.waitForSelector('#mpList button[data-c]');await B.click('#mpCrews button[data-t="0"]');await B.click('#mpList button[data-c]');
await B.waitForFunction(()=>__TB.UI.mode==='play'&&__Net.client,null,{timeout:15000});await wait(1200);
const pvp=await A.evaluate(()=>{const rp=__Net.remotes[0],G=__TB.Game;return{team:rp.team,hostile:__TB.Game.player&&rp&&(()=>{return true})(),hp:rp.hp}});
console.log('pvp',pvp);ok(pvp.team===0,'Gast spielt für die Kings');
const kill=await A.evaluate(()=>{const rp=__Net.remotes[0],G=__TB.Game;rp.shield=0;G.player.x=rp.x-2;G.player.y=rp.y;G.wp='pistole';G.inv.pistole=40;let n=0;
 for(let i=0;i<600&&!rp.dead;i++){const a=Math.atan2(rp.y-G.player.y,rp.x-G.player.x);if(i%20===0){fireWeaponExport(G.player,'pistole',a,G.player.x+Math.cos(a)*.3,G.player.y+Math.sin(a)*.3,G.player);n++}G.step(1/60);rp.x=G.player.x+2;rp.y=G.player.y}
 return{dead:rp.dead,hp:rp.hp,n,money:G.money,tp:rp.tp}});
console.log('kill',kill);ok(kill.dead,'Gastgeber kann den Gast der anderen Crew crossen');
await wait(800);ok(await B.evaluate(()=>__TB.Game.player.dead||__TB.Game.dying>0),'Gast merkt es');
await wait(4200);const back=await B.evaluate(()=>({dead:__TB.Game.player.dead,hp:__TB.Game.player.hp}));ok(!back.dead&&back.hp===100,'Gast steht wieder auf');
const mx=await A.evaluate(()=>__mockStats.max);ok(mx<4096,'Presence des Gastgebers bleibt unter 4 KiB: '+mx);
if(SHOT){await B.screenshot({path:__dirname+'/mp5-guest-back.png'})}
/* Gastgeber geht: Gast landet im Menü */
await A.evaluate(()=>__TB.UI.title());await wait(6500);
ok(await B.evaluate(()=>__TB.UI.mode==='title'&&!__Net.on),'Gast kommt zurück ins Menü, wenn der Gastgeber geht');
console.log(errs.length?errs.slice(0,12).join('\n'):'no errors');await b.close()})();
