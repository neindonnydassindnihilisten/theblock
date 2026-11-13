/* Ego-Sicht: Hände mit allen Schusswaffen, gezeichnetes Auto von außen und von innen */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{FP.toggle();const G=__TB.Game,L=__TB.World.L,T=__figs.T,v=Viertel.list().find(q=>q.k==='kiez');let best=null,bd=1e9;for(let y=Math.floor(v.cy)-40;y<v.cy+40;y++)for(let x=Math.floor(v.cx)-40;x<v.cx+40;x++){if(L.get(x,y)!==T.WALK)continue;let n=0;for(let a=-3;a<=3;a++)if(L.get(x+a,y)===T.BUILD)n++;if(!n)continue;const d=Math.hypot(x-v.cx,y-v.cy);if(d<bd){bd=d;best={x,y}}}G.player.x=best.x+.5;G.player.y=best.y+.5;G.clock=14;
 let ba=0,bl=0;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;let l=0;while(l<40&&L.get(Math.floor(G.player.x+Math.cos(a)*l),Math.floor(G.player.y+Math.sin(a)*l))!==T.BUILD)l+=.5;if(l>bl){bl=l;ba=a}}FP.yaw=ba;
 const h=document.querySelector('#hToast');if(h)h.style.display='none'});
await p.waitForTimeout(2500);
const ws=['pistole','revolver','mp','kalasch','sniper','flinte','abgesaegt','rakete','flamme','blitz'];
for(const w of ws){await p.evaluate(w=>{const G=__TB.Game;G.wp=w;FP.hwp=w;FP.hswap=0;FP.kick=0},w);await p.waitForTimeout(350);await p.screenshot({path:`test/ego3-${w}.png`})}
/* Mündungsfeuer */
await p.evaluate(()=>{__TB.Game.wp='kalasch';FP.kick=1;FP.lastCd=99});await p.waitForTimeout(30);await p.screenshot({path:'test/ego3-feuer.png'});
/* Auto: Kiste in Türkis und in Rot vor den Spieler stellen */
console.log(await p.evaluate(()=>{const G=__TB.Game,W=__TB.World,P=G.player;const ks=W.cars.filter(c=>c.type==='kritz'&&!c.dead).slice(0,2);if(ks.length<2)return 'zu wenig';
 const fx=Math.cos(FP.yaw),fy=Math.sin(FP.yaw);ks[0].x=P.x+fx*2.4-fy*.5;ks[0].y=P.y+fy*2.4+fx*.5;ks[0].a=FP.yaw+2.2;ks[0].vx=ks[0].vy=0;ks[0].ai='park';ks[0].color='#2fb3a8';
 ks[1].x=P.x+fx*4.6-fy*-1.3;ks[1].y=P.y+fy*4.6+fx*-1.3;ks[1].a=FP.yaw+.6;ks[1].vx=ks[1].vy=0;ks[1].ai='park';ks[1].color='#d6402b';
 for(const k of ks){if(k.driver){k.driver.car=null;k.driver=null}}
 G.wp='faust';return 'ok'}));
await p.waitForTimeout(800);await p.screenshot({path:'test/ego3-auto.png'});
await p.evaluate(()=>{const G=__TB.Game,c=__TB.World.cars.find(c=>c.type==='kritz'&&c.color==='#d6402b');G.player.x=c.x;G.player.y=c.y;G.enterCar(c)});await p.waitForTimeout(900);await p.screenshot({path:'test/ego3-cockpit.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
