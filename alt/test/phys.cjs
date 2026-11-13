const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(600);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(200);await p.keyboard.press('Enter');await p.waitForTimeout(200);
const r=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World,I=T.Input;const out={};
 const L=W.L;
 const put=(type,x,y,a)=>{const c=__spawn(type,x,y,a);G.player.car=c;G.car=c;c.driver=G.player;c.keep=true;return c};
 window.__spawn=(t,x,y,a)=>{const c={};return null};
 return 1});
// Wand-Test: Sport mit Vollgas gegen ein Haus
const res=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World,L=W.L,out={};
 // Haus finden mit Straße davor (von Westen kommend)
 let hit=null;for(let y=10;y<L.h-10&&!hit;y++)for(let x=20;x<L.w-10&&!hit;x++){let ok=L.get(x,y)===T.T?.BUILD;if(L.get(x,y)===5&&L.get(x-1,y)!==5){let run=0;for(let k=1;k<18;k++){const t=L.get(x-k,y);if(t===1||t===2)run++;else break}if(run>=16)hit={x,y}}}
 out.hit=hit;return out});
console.log(res);
const run=await p.evaluate(async(h)=>{const T=__TB,G=T.Game,W=T.World;
 const near=W.cars[0];G.player.x=h.x-14;G.player.y=h.y+.5;
 near.type='sport';near.d=T.CARS.sport;near.x=h.x-15;near.y=h.y+.5;near.a=0;near.vx=near.vy=0;near.hp=near.maxhp=90;near.driver&&(near.driver.gone=true);near.driver=null;near.ai=null;near.path=[];
 G.enterCar(near);T.Input.keys.KeyW=true;let mx=0,log=[];for(let i=0;i<260;i++){G.step(1/60);mx=Math.max(mx,near.x);if(i%40==0)log.push([+near.x.toFixed(1),+Math.hypot(near.vx,near.vy).toFixed(1),near.hp|0])}T.Input.keys.KeyW=false;
 return {bx:h.x,maxX:mx,end:near.x,hp:near.hp,dead:near.dead,log}},res.hit);
console.log(run);
// Schanze über den Fluss
const jump=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World,L=W.L;G.car&&G.exitCar();let r=null;for(let y=0;y<L.h&&!r;y++)for(let x=0;x<L.w;x++)if(L.get(x,y)===12&&L.get(x,y+1)===4){r={x,y};break}
 if(!r){for(let y=0;y<L.h&&!r;y++)for(let x=0;x<L.w;x++)if(L.get(x,y)===12){r={x,y,mid:true};break}}
 const c=W.cars.find(k=>!k.dead&&k.type!=='bus');c.driver&&(c.driver.gone=true);c.driver=null;c.ai=null;c.path=[];c.type='sport';c.d=T.CARS.sport;c.hp=c.maxhp=90;c.x=r.x+.8;c.y=r.y-8;c.a=Math.PI/2;c.vx=0;c.vy=14;
 G.player.x=c.x;G.player.y=c.y;G.enterCar(c);T.Input.keys.KeyW=true;let maxZ=0,ly=0;for(let i=0;i<220;i++){G.step(1/60);maxZ=Math.max(maxZ,c.z);if(c.sunk)break}T.Input.keys.KeyW=false;
 return{r,maxZ:+maxZ.toFixed(2),y:+c.y.toFixed(1),sunk:!!c.sunk,hp:c.hp|0,tile:L.get(Math.floor(c.x),Math.floor(c.y))}});
console.log(jump);
// Szene: Explosionen
await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World;if(G.car)G.exitCar();const px=G.player.x,py=G.player.y;G.heat=40;G.updWanted();G.player.hp=100;G.shield=999;
 G.inv.mp=100;G.wp='mp';
 for(const c of W.cars.slice(0,6)){if(c===G.car)continue;c.x=px+Math.random()*10-5;c.y=py+Math.random()*8-4;c.lastHitBy=G.player;}
 W.cars.slice(0,2).forEach(c=>{c.hp=0;c.burn=.05});W.cars[3]&&(W.cars[3].hp=-1);
});
await p.waitForTimeout(450);
await p.screenshot({path:'test/s16-boom.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
