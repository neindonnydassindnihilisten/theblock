/* Verdeckung (V56): Leute stehen vor der Wand und bleiben ganz sichtbar, Autos liegen flach
   und verschwinden halb hinter der Hauswand. Sucht dafür eine Südwand mit Gehweg und Straße davor. */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1100,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1200);
const spot=await p.evaluate(()=>{const L=__TB.World.L,T=__TB.T,G=__TB.Game;
 for(let y=20;y<170;y++)for(let x=20;x<170;x++){
  if(L.get(x,y)!==T.BUILD)continue;
  if(L.get(x,y+1)!==T.WALK||L.get(x,y+2)!==T.WALK)continue;
  if(L.get(x,y+3)!==T.ROAD&&L.get(x,y+4)!==T.ROAD)continue;
  if(L.get(x-1,y)!==T.BUILD||L.get(x+1,y)!==T.BUILD)continue;
  return[x,y]}
 return null});
if(!spot){console.log('keine passende Wand gefunden');await b.close();return}
console.log('Wand bei',spot.join(','));
await p.evaluate(([x,y])=>{const G=__TB.Game,W=__TB.World,T=__TB.T,L=W.L;
 G.clock=13;G.wanted=0;
 /* Spieler direkt vor die Wand */
 G.player.x=x+.5;G.player.y=y+1.35;G.player.a=-Math.PI/2;G.player.vx=G.player.vy=0;
 /* zwei Passanten daneben, einer weiter vorn */
 for(const[dx,dy] of [[-1.6,1.3],[1.6,2.0]]){const q=__TB.makePed(x+.5+dx,y+dy,-1,{});q.id=9000+Math.round(dx*10);q.state='wander';W.peds.push(q)}
 /* Auto an den Bordstein, längs zur Straße */
 let ry=y+3;while(L.get(x,ry)!==T.ROAD&&ry<y+6)ry++;
 const c=__TB.spawnCar('kritz',x+.5,ry+.2,0);c.keep=true;c.parked=true;c.ai=null;
 __TB.Render.baseZoom=70;__TB.Render.minZoom=60;__TB.Render.snap();__TB.World.chunks.dirtyAll()},spot);
await p.waitForTimeout(6000);await p.screenshot({path:'test/verdeckung.png'});
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
