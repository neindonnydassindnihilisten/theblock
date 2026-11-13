/* Buslinie (V56): an der Haltestelle warten, Bus kommt, einsteigen, mitfahren, an der nächsten Haltestelle aussteigen */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const st=await p.evaluate(()=>{const G=__TB.Game;G.money=500;G.clock=13;Bus.start();const s=G.busStops[0];G.player.x=s.x;G.player.y=s.y+.3;__TB.Render.snap();return{stops:G.busStops.length,buses:Bus.list.length,order:Bus.order.map(o=>[o.x|0,o.y|0]),stop:[s.x,s.y],prompt:G.promptText()}});
console.log('start',JSON.stringify(st));
await p.keyboard.press('KeyE');await p.keyboard.down('ShiftLeft');await p.waitForTimeout(400);console.log('wait',await p.evaluate(()=>!!Bus.wait),await p.evaluate(()=>document.querySelector('#hTaxi').textContent));
await p.screenshot({path:'test/bus-1-warten.png'});
/* warten bis der Bus hält und einsteigt (bis 180 s Spielzeit, mit Vorspulen) */
let ok=false;for(let i=0;i<120;i++){await p.waitForTimeout(500);const r=await p.evaluate(()=>({ride:!!Bus.ride,car:__TB.Game.car&&__TB.Game.car.type,d:Bus.list.length?Math.round(Math.hypot(Bus.list[0].x-__TB.Game.player.x,Bus.list[0].y-__TB.Game.player.y)):-1,stop:Bus.list.length&&Bus.list[0].taxi&&Bus.list[0].taxi.stop,i:Bus.list.length&&Bus.list[0].bus.i}));if(i%10===0)console.log(i,JSON.stringify(r));if(r.ride){ok=true;break}}
await p.keyboard.up('ShiftLeft');console.log('eingestiegen',ok,'Kohle',await p.evaluate(()=>__TB.Game.money));await p.waitForTimeout(800);await p.screenshot({path:'test/bus-2-drin.png'});
/* Halt wünschen */
await p.waitForTimeout(2500);await p.keyboard.press('KeyE');await p.waitForTimeout(300);console.log('off',await p.evaluate(()=>Bus.ride&&Bus.ride.off));await p.keyboard.down('ShiftLeft');
let out=false;for(let i=0;i<120;i++){await p.waitForTimeout(500);const r=await p.evaluate(()=>({ride:!!Bus.ride,car:!!__TB.Game.car,hud:document.querySelector('#hTaxi').textContent}));if(i%10===0)console.log(i,JSON.stringify(r));if(!r.ride&&!r.car){out=true;break}}
await p.keyboard.up('ShiftLeft');console.log('ausgestiegen',out,await p.evaluate(()=>{const G=__TB.Game,P=G.player;const s=G.busStops.reduce((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)<Math.hypot(b.x-P.x,b.y-P.y)?a:b);return 'nächste Haltestelle '+Math.round(Math.hypot(s.x-P.x,s.y-P.y))+' m'}));
await p.screenshot({path:'test/bus-3-raus.png'});
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
