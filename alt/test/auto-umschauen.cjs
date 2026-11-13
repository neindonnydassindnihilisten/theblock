/* Ego-Sicht im Auto: Blick nach links, geradeaus, rechts. Der Innenraum muss mit dem Auto stehen bleiben; das Auto darf nicht mitdrehen. */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;G.god=true;G.wanted=0;let c=W.cars.find(c=>!c.driver||!c.driver.isPlayer);if(!c)return 'kein Auto';
 if(c.driver){const d=c.driver;c.driver=null;d.car=null}G.car=c;c.driver=P;P.car=c;G.seat='drive';P.x=c.x;P.y=c.y;c.vx=c.vy=0;if(!FP.on)FP.toggle();return {a:c.a,typ:c.type}});
console.log(JSON.stringify(r));await p.waitForTimeout(5000);
const out=[];for(const[n,l]of[['links',-.9],['mitte',0],['rechts',.9]]){const a=await p.evaluate(l=>{const c=__TB.Game.car;const a0=c.a;FP.look=l;FP.lookT=0;return a0},l);await p.waitForTimeout(700);const a1=await p.evaluate(()=>__TB.Game.car.a);out.push(n+': Autowinkel '+a.toFixed(3)+' -> '+a1.toFixed(3));await p.screenshot({path:'test/auto-umschauen-'+n+'.png'})}
console.log(out.join(' | '));if(errs.length)console.log('Fehler',errs.slice(0,3));await b.close()})();
