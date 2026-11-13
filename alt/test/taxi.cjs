/* Taxi: winken, kommt an, einsteigen, Ziel wählen, Fahrt, bezahlen */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{__TB.Game.money=5000;__TB.Hud.dirty=true});
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
await p.keyboard.press('KeyJ');await p.waitForTimeout(200);
const r0=await p.evaluate(()=>{const R=__figs.Taxi.ride;return R&&{ph:R.ph,d:Math.round(Math.hypot(R.c.x-__TB.Game.player.x,R.c.y-__TB.Game.player.y))}});console.log('gewinkt',r0);
let ph='';for(let k=0;k<60&&ph!=='wait';k++){await step(60);ph=await p.evaluate(()=>__figs.Taxi.ride&&__figs.Taxi.ride.ph);}
const r1=await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;return R&&{ph:R.ph,t:Math.round(R.t),d:+Math.hypot(R.c.x-P.x,R.c.y-P.y).toFixed(1),prompt:document.querySelector('#hPrompt')?.innerText}});console.log('angekommen',r1);
// zum Taxi gehen falls weiter weg
await p.evaluate(()=>{const R=__figs.Taxi.ride,P=__TB.Game.player;if(R&&Math.hypot(R.c.x-P.x,R.c.y-P.y)>2.5){P.x=R.c.x-Math.sin(R.c.a)*1.3;P.y=R.c.y+Math.cos(R.c.a)*1.3}});await step(5);
await p.waitForTimeout(500);await p.screenshot({path:'test/taxi1-wartet.png'});
await p.keyboard.press('KeyE');await p.waitForTimeout(500);await p.screenshot({path:'test/taxi2-ziel.png'});
const opts=await p.evaluate(()=>[...document.querySelectorAll('.shoprow[data-i]')].map(b=>b.innerText.replace(/\n/g,' | ')));console.log('Ziele',opts.length,opts.slice(0,6));
// ein Viertel wählen, das nicht zu weit ist
const pickI=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.shoprow[data-i]')];const i=rows.findIndex(b=>/Altstadt|Chinatown|Innenstadt/.test(b.innerText));return i<0?0:i});
await p.click(`.shoprow[data-i="${pickI}"]`);await p.waitForTimeout(300);
const m0=await p.evaluate(()=>__TB.Game.money);
let done=false,t=0;for(;t<120&&!done;t++){await step(60);done=await p.evaluate(()=>!__figs.Taxi.ride);if(t===8){await p.waitForTimeout(200);await p.screenshot({path:'test/taxi3-fahrt.png'})}if(t%10===0)console.log(JSON.stringify(await p.evaluate(()=>{const R=__figs.Taxi.ride;if(!R)return 'fertig';const c=R.c,T=c.taxi;return {ph:R.ph,ai:c.ai,x:+c.x.toFixed(1),y:+c.y.toFixed(1),dg:T&&+Math.hypot(T.goal.x-c.x,T.goal.y-c.y).toFixed(1),sp:+Math.hypot(c.vx,c.vy).toFixed(1),path:c.path.length,Dn:T&&T.D&&c.node?Math.round(T.D.get((c.node.y*__TB.World.L.w+c.node.x)*4+c.node.d)??-1):null,stop:T&&T.stop,block:c.block,rev:c.rev}})))}
const r2=await p.evaluate(()=>({car:!!__TB.Game.car,money:__TB.Game.money,where:(Viertel.at(__TB.Game.player.x,__TB.Game.player.y)||{}).name}));console.log('Fahrt',t,'s',r2,'bezahlt',m0-r2.money);
await p.waitForTimeout(300);await p.screenshot({path:'test/taxi4-da.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
