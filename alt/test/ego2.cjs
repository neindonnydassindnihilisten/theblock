/* Ego-Sicht: Blick aus einer normalen Limousine, Mündungsfeuer, Handy */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const phone=process.argv[2]==='phone',vp=phone?{width:390,height:780}:{width:1280,height:760};
const p=await b.newPage({viewport:vp,hasTouch:phone});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
await p.evaluate(()=>FP.toggle());await p.waitForTimeout(600);
const pre=phone?'ego-phone':'ego';
/* Kiste (Limousine) neben den Spieler zaubern und einsteigen */
console.log(await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;let c=W.cars.find(c=>!c.dead&&c.type==='kritz'&&Math.hypot(c.x-P.x,c.y-P.y)<60);
 if(!c)return 'keine kiste';P.x=c.x;P.y=c.y;G.enterCar(c);return c.type+' '+!!G.car}));
await step(5);await p.keyboard.down('KeyW');await p.waitForTimeout(1500);await p.keyboard.up('KeyW');await p.waitForTimeout(800);await p.screenshot({path:`test/${pre}-7-cockpit.png`});
await p.evaluate(()=>{const G=__TB.Game;if(G.car)G.exitCar();G.wp='kalasch';if(G.ammo)G.ammo.kalasch=99});await step(10);
/* Mündungsfeuer: direkt nach dem Schuss */
await p.evaluate(()=>{const G=__TB.Game;G.player.cd=0});await p.keyboard.down('Space');await p.waitForTimeout(90);await p.screenshot({path:`test/${pre}-8-feuer.png`});await p.keyboard.up('Space');
console.log(errs.length?errs:'no errors');await b.close()})();
