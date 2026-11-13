/* Ego-Sicht: hinten im Taxi – Fahrer, Spiegel, Taxameter, Knie, Rauch-Minispiel (Schachtel, Feuerzeug, ziehen, aschen, ausdrücken) und Drehen */
const {chromium}=require('playwright');(async()=>{
const ph=process.argv[2]==='phone';
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(ph?{viewport:{width:844,height:390},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const pre=ph?'test/ego5p-':'test/ego5-';const shot=n=>p.screenshot({path:pre+n+'.png'});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(5000);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(1600);
await p.evaluate(()=>{const G=__TB.Game;G.money=5000;G.wanted=0;const h=document.querySelector('#hToast');if(h)h.style.display='none';const c=__figs.Jobs.curb(G.player,0,10);if(c){G.player.x=c.x;G.player.y=c.y}__figs.Taxi.hail()});
let ok=false;for(let i=0;i<40&&!ok;i++){await p.waitForTimeout(1000);ok=await p.evaluate(()=>{const R=__figs.Taxi.ride;return !!(R&&R.ph==='wait')})}
console.log('taxi wartet',ok);
console.log(await p.evaluate(()=>{const T=__figs.Taxi,R=T.ride;if(!R)return 'keine Fahrt';T.board(R.c);__TB.UI.closeModal();const G=__TB.Game,c=R.c;const v=Viertel.list().find(q=>Math.hypot(q.cx-c.x,q.cy-c.y)>80)||Viertel.list()[0];T.go(v.cx,v.cy,v.name||'Ziel');FP.toggle();return 'fährt nach '+(v.name||v.k)}));
await p.waitForTimeout(8000);await shot('fahrt');
await p.evaluate(()=>{FP.drv={s:'Lass mal ziehn.',t:3};FP.eyeT=2});await p.waitForTimeout(300);await shot('spiegel');
await p.evaluate(()=>{const G=__TB.Game;G.rolled=[{kind:'kippe',ware:null,q:.6,drags:2}];G.dreh=0;FP.ts=null});
const k=async(n=1)=>{for(let i=0;i<n;i++){await p.keyboard.press('KeyK');await p.waitForTimeout(220)}};
const st=()=>p.evaluate(()=>FP.ts?FP.ts.st:null);
const until=async(want,ms=8000)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await st()===want)return true;await p.waitForTimeout(80)}console.log('warte vergeblich auf',want,'ist',await st());return false};
await k(3);await shot('schachtel');
await k(1);await until('pack_b');await shot('schachtel_b');
await k(1);await until('licht');await k(2);await shot('feuerzeug');
await k(1);await until('licht_b');await p.waitForTimeout(150);await shot('feuerzeug_b');
await until('rauch');
await p.keyboard.down('KeyK');await p.waitForFunction(()=>FP.pull>.95,null,{timeout:8000});await p.waitForTimeout(400);await shot('ziehen');await p.keyboard.up('KeyK');await p.waitForTimeout(250);await shot('ausatmen');
await p.waitForTimeout(600);await k(1);await until('aschen');await shot('aschen');await until('rauch');
await p.keyboard.down('KeyK');await p.waitForFunction(()=>FP.pull>.95,null,{timeout:8000});await p.keyboard.up('KeyK');await until('aus');await p.waitForTimeout(300);await shot('ausdruecken');
await p.waitForFunction(()=>!FP.ts,null,{timeout:10000});
console.log('nach dem Rauchen',await p.evaluate(()=>JSON.stringify({ts:FP.ts&&FP.ts.st,rolled:__TB.Game.rolled.length})));
/* Drehen mit Ware = Joint */
console.log(await p.evaluate(()=>{const G=__TB.Game;G.rolled=[];G.dreh=2;const w=Object.keys(__figs.WARE)[0];G.ware[w]=2;return w}));
await k(2);await shot('dreh1');
await k(1);await until('dreh2');await k(1);await shot('dreh2');
await k(1);await until('dreh3');await k(2);await shot('dreh3');
await k(1);await until('dreh4');await shot('dreh4');
await k(1);await until('dreh5');await shot('dreh5');
await k(2);await until('licht');
console.log('gedreht',await p.evaluate(()=>JSON.stringify({st:FP.ts&&FP.ts.st,it:__TB.Game.rolled[0],dreh:__TB.Game.dreh})));
await p.evaluate(()=>{__TB.Game.clock=23});await p.waitForTimeout(2400);await shot('nacht');
console.log(errs.length?errs:'no errors');await b.close()})();
