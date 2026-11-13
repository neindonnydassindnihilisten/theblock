/* Ego-Sicht Paket 1: Nahkampf, Würfe, Sprühen, Rauchen, Gitarre, Cockpit mit Tacho, Radio, Schalthand */
const {chromium}=require('playwright');(async()=>{
const ph=process.argv[2]==='phone';
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(ph?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const pre=ph?'test/ego4p-':'test/ego4-';
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{FP.toggle();const G=__TB.Game,L=__TB.World.L,T=__figs.T,v=Viertel.list().find(q=>q.k==='kiez');let best=null,bd=1e9;for(let y=Math.floor(v.cy)-40;y<v.cy+40;y++)for(let x=Math.floor(v.cx)-40;x<v.cx+40;x++){if(L.get(x,y)!==T.WALK)continue;let n=0;for(let a=-3;a<=3;a++)if(L.get(x+a,y)===T.BUILD)n++;if(!n)continue;const d=Math.hypot(x-v.cx,y-v.cy);if(d<bd){bd=d;best={x,y}}}G.player.x=best.x+.5;G.player.y=best.y+.5;G.clock=14;
 let ba=0,bl=0;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;let l=0;while(l<40&&L.get(Math.floor(G.player.x+Math.cos(a)*l),Math.floor(G.player.y+Math.sin(a)*l))!==T.BUILD)l+=.5;if(l>bl){bl=l;ba=a}}FP.yaw=ba;
 const h=document.querySelector('#hToast');if(h)h.style.display='none'});
await p.waitForTimeout(2000);
const shot=async n=>p.screenshot({path:pre+n+'.png'});
const set=async(w,act)=>{await p.evaluate(([w,act])=>{const G=__TB.Game;G.wp=w;FP.hwp=w;FP.hswap=0;FP.kick=act?1:0;FP.act=act?9:0;FP.lastCd=99},[w,act]);await p.waitForTimeout(act?40:300)};
for(const w of ['faust','messer','schlagring','machete','baseball','flasche','tinte','granate']){await set(w,false);await shot(w);await set(w,true);await shot(w+'_b')}
await p.evaluate(()=>{FP.act=0;FP.kick=0});
/* Sprühen */
await p.evaluate(()=>{__TB.Game.paint=100});await p.keyboard.down('KeyX');await p.waitForTimeout(500);await shot('dose');await p.keyboard.up('KeyX');await p.waitForTimeout(400);
/* Rauchen: ziehen, dann ausatmen */
await p.evaluate(()=>{const G=__TB.Game;G.rolled.unshift({kind:'kippe',ware:null,q:.6,drags:4});});await p.keyboard.down('KeyK');await p.waitForTimeout(900);await shot('kippe-ziehen');
await p.keyboard.up('KeyK');await p.waitForTimeout(350);await shot('kippe-ausatmen');await p.waitForTimeout(1500);
await p.evaluate(()=>{const G=__TB.Game;G.rolled.unshift({kind:'joint',ware:null,q:.6,drags:4})});await p.keyboard.down('KeyK');await p.waitForTimeout(900);await shot('joint-ziehen');
await p.keyboard.up('KeyK');await p.waitForTimeout(1700);
/* Gitarre */
const gs=await p.evaluate(()=>{const G=__TB.Game;G.wp='gitarre';return !!window.FPH_ok||true});await p.waitForTimeout(350);await shot('gitarre');
await p.evaluate(()=>{FP.strum=.5});await p.waitForTimeout(30);await shot('gitarre_b');
/* Auto: Kiste, Cockpit */
console.log(await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;G.wp='faust';const c=W.cars.find(c=>!c.dead&&c.d.style==='sedan')||W.cars.find(c=>!c.dead);if(!c)return 'kein auto';if(c.driver){c.driver.car=null;c.driver=null}c.x=P.x;c.y=P.y;c.a=FP.yaw;c.vx=c.vy=0;G.enterCar(c);return c.type}));
await p.waitForTimeout(900);await shot('cockpit');
await p.evaluate(()=>{const c=__TB.Game.car;c.vx=Math.cos(c.a)*7;c.vy=Math.sin(c.a)*7;c.steer=.8;});await p.keyboard.press('Digit2');await p.keyboard.press('KeyB');await p.waitForTimeout(260);await shot('cockpit-fahrt');
await p.evaluate(()=>{const c=__TB.Game.car;c.steer=-.8;__TB.Game.clock=23});await p.waitForTimeout(900);await shot('cockpit-nacht');
const drv=await p.evaluate(()=>{const e=document.querySelector('#hDrive');return e?e.hidden:'none'});console.log('hDrive hidden:',drv);
console.log(errs.length?errs:'no errors');await b.close()})();
