/* Ego-Sicht (V30): Taste O, Häuser je Viertel, Nacht, Auto, Laufen, Schießen */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const vp=process.argv[2]==='phone'?{width:390,height:780}:{width:1280,height:760};
const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
await p.keyboard.press('KeyO');await p.waitForTimeout(400);
console.log(await p.evaluate(()=>({ok:FP.ok,on:FP.on,active:FP.active(),gl2:FP.gl2})));
const shot=async(name,ms=1500)=>{await p.waitForTimeout(ms);await p.screenshot({path:'test/ego-'+name+'.png'})};
await shot('1-start',2500);
/* je Viertel: an eine Straße mit Häusern stellen und die Straße entlang schauen */
const go=async(k,clock=13)=>p.evaluate(([k,clock])=>{const G=__TB.Game,L=__TB.World.L,P=G.player,T=__figs.T;
 const v=Viertel.list().find(q=>q.k===k);if(!v)return 'kein '+k;
 /* nächstes Straßenfeld beim Mittelpunkt, an dem ein Haus in der Nähe steht */
 let best=null,bd=1e9;for(let y=Math.floor(v.cy)-40;y<v.cy+40;y++)for(let x=Math.floor(v.cx)-40;x<v.cx+40;x++){if(L.get(x,y)!==T.WALK)continue;let n=0;for(let a=-3;a<=3;a++)if(L.get(x+a,y)===T.BUILD||L.get(x,y+a)===T.BUILD)n++;if(!n)continue;const d=Math.hypot(x-v.cx,y-v.cy);if(d<bd){bd=d;best={x,y}}}
 if(!best)return 'keine stelle';P.x=best.x+.5;P.y=best.y+.5;G.clock=clock;
 /* in Richtung des längsten freien Blicks schauen */
 let ba=0,bl=0;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;let l=0;while(l<40&&L.get(Math.floor(P.x+Math.cos(a)*l),Math.floor(P.y+Math.sin(a)*l))!==T.BUILD)l+=.5;if(l>bl){bl=l;ba=a}}
 FP.yaw=ba;FP.pitch=0;return k+' '+best.x+','+best.y+' blick '+bl},[k,clock]);
for(const k of ['kiez','altstadt','china','city','villen','platte','hafen']){console.log(await go(k));await step(30);await shot('2-'+k)}
console.log(await go('kiez',23.5));await step(30);await shot('3-nacht',2500);
/* Auto */
await p.evaluate(()=>{const G=__TB.Game;G.clock=13;const c=__TB.World.cars.filter(c=>!c.dead&&!c.driver).sort((a,b)=>Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(b.x-G.player.x,b.y-G.player.y))[0]||__TB.World.cars[0];if(c){G.player.x=c.x;G.player.y=c.y;G.enterCar&&G.enterCar(c)}});
await step(10);await p.keyboard.down('KeyW');await p.waitForTimeout(1800);await p.keyboard.up('KeyW');await shot('4-auto',300);
console.log(await p.evaluate(()=>({car:!!__TB.Game.car})));
await p.evaluate(()=>{const G=__TB.Game;if(G.car&&G.exitCar)G.exitCar()});
/* laufen und schießen */
await p.evaluate(()=>{const G=__TB.Game;G.wp='pistole';G.ammo&&(G.ammo.pistole=99)});
await p.keyboard.down('KeyW');await p.waitForTimeout(700);await p.keyboard.up('KeyW');await p.keyboard.down('Space');await p.waitForTimeout(150);await shot('5-schuss',0);await p.keyboard.up('Space');
/* zurück */
await p.keyboard.press('KeyO');await shot('6-zurueck',600);console.log(await p.evaluate(()=>({on:FP.on,shown:FP.shown})));
console.log(errs.length?errs.slice(0,8):'no errors');await b.close()})();
