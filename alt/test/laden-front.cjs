/* Läden als Gebäude: jede Ladenfront von oben und aus der Ego-Sicht (Tag, auf Wunsch Nacht: UHR=23; AT=x,y bzw. AT=x,y;x,y nimmt genau diese Läden) */
const {chromium}=require('playwright');const AT=process.env.AT?process.env.AT.split(';'):null,ks=AT||(process.argv[2]||'bude,waffen,lack,presse,kopier,klinik,wache,bombe,autos').split(','),UHR=+(process.env.UHR||13),tag=process.env.UHR?'-n':'';(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2000);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
const n=await p.evaluate(()=>{FPSHOP.build();return [FPSHOP.map.size,__TB.Game.shops.length]});console.log('Fronten',n[0],'von',n[1],'Läden');
for(const k of ks){
 const ok=await p.evaluate(([k,UHR])=>{const G=__TB.Game,L=__TB.World.L,T=__TB.T;for(const s of G.shops.filter(s=>k.includes(',')?Math.floor(s.x)+','+Math.floor(s.y)===k:s.s===k)){const tx=Math.floor(s.x),ty=Math.floor(s.y);
   for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]])for(let r=1;r<=3;r++){if(L.get(tx+dx*r,ty+dy*r)!==T.BUILD)continue;
    const bx=tx+dx*r,by=ty+dy*r,d=dy===1?0:dx===-1?1:dy===-1?2:3,along=d===0||d===2?bx:by,line=d===0?by:d===2?by+1:d===1?bx+1:bx;if(FPSHOP.at(d,along,line)<0)break;const wx=tx+.5+dx*(r-.5),wy=ty+.5+dy*(r-.5);
    const P=G.player;P.x=wx-dx*2.7;P.y=wy-dy*2.7;G.clock=UHR;G.wanted=0;G.heat=0;window.__d=[dx,dy];return true}}return false},[k,UHR]);
 if(!ok){console.log('keine Wand',k);continue}
 await p.waitForTimeout(1000);await p.screenshot({path:`test/front-${k.replace(',','_')}${tag}-oben.png`});
 await p.evaluate(()=>{FP.toggle();__TB.Game.paused=true;const[dx,dy]=window.__d;FP.yaw=Math.atan2(dy,dx);FP.pitch=.1;const u=document.getElementById('fpui');if(u)u.style.visibility='hidden'});
 await p.waitForTimeout(2500);await p.screenshot({path:`test/front-${k.replace(',','_')}${tag}-ego.png`});
 await p.evaluate(()=>{__TB.Game.paused=false;FP.toggle()});await p.waitForTimeout(300)}
console.log(errs.length?errs:'no errors');await b.close()})();
