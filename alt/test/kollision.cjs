/* Zeigt, wo der Boden fest ist: rote Lasur über alle Haus-Felder, dazu der Spieler.
   ZOOM=28 AT="168,50" node test/kollision.cjs  -> test/kollision.png */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1400,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);
await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const at=(process.env.AT||'168,50').split(',').map(Number),z=+(process.env.ZOOM||28);
await p.evaluate(([x,y,z])=>{const G=__TB.Game,R=__TB.Render;if(window.Kiezmal)Kiezmal.flach=false;
 G.player.x=x;G.player.y=y;G.player.vx=G.player.vy=0;R.baseZoom=z;R.snap()},[at[0],at[1],z]);
await p.waitForTimeout(+(process.env.WAIT||4000));
await p.evaluate(()=>{const R=__TB.Render,W=__TB.World,T=__TB.T,cv=document.querySelector('#cv');
 const alt=R.frame.bind(R);
 R.frame=function(...a){alt(...a);const L=W.L,g=cv.getContext('2d'),TS=R.z,cx=R.cx,cy=R.cy;
  g.save();g.globalAlpha=.4;
  const n=Math.ceil(cv.width/TS/2)+2,m=Math.ceil(cv.height/TS/2)+2;
  for(let y=Math.floor(cy)-m;y<cy+m;y++)for(let x=Math.floor(cx)-n;x<cx+n;x++){
   const t=L.get(x,y);if(t!==T.BUILD&&t!==T.FENCE)continue;
   g.fillStyle=t===T.BUILD?'#ff0030':'#ffaa00';
   g.fillRect((x-cx)*TS+cv.width/2,(y-cy)*TS+cv.height/2,TS+.5,TS+.5)}
  g.restore()}});
await p.waitForTimeout(700);
await p.screenshot({path:'test/kollision.png'});
console.log(errs.length?errs.slice(0,3):'no errors');await b.close()})();
