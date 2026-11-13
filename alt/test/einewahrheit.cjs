/* Eine Wahrheit: Was gezeichnet wird, muss auch fest sein – und nichts sonst.
   Prüft 50.000 Punkte: Haus-Polygon (Zeichnung) gegen L.solidAt (Kollision). */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:900,height:700}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);
await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const L=__TB.World.L,T=__TB.T;let n=0,gezeichnetNichtFest=0,festNichtGezeichnet=0,baum=0;
 for(let i=0;i<50000;i++){const x=1+Math.random()*(L.w-2),y=1+Math.random()*(L.h-2);
  const t=L.get(Math.floor(x),Math.floor(y));if(t===T.TREE||t===T.FENCE){baum++;continue}
  n++;const gez=Fest.drin(x,y),fest=L.solidAt(x,y);
  if(gez&&!fest)gezeichnetNichtFest++;if(fest&&!gez)festNichtGezeichnet++}
 return{geprueft:n,baumZaun:baum,gezeichnetNichtFest,festNichtGezeichnet}});
console.log(JSON.stringify(r));
/* Zweite Probe: läuft der Spieler aus einem Haus heraus, wenn man ihn hineinsetzt? */
const esc=await p.evaluate(()=>{const G=__TB.Game,L=__TB.World.L,H=L.kiez.haus;let drin=0,n=0;
 for(let k=0;k<120;k++){const h=H[Math.floor(Math.random()*H.length)];
  G.player.x=h.c[0];G.player.y=h.c[1];G.player.vx=G.player.vy=0;
  for(let i=0;i<40;i++)G.step(1/60);
  n++;if(Fest.drin(G.player.x,G.player.y))drin++}
 return{versuche:n,steckenGeblieben:drin}});
console.log('aus dem Haus geschoben:',JSON.stringify(esc));
console.log(errs.length?'FEHLER '+errs.slice(0,3).join(' | '):'no errors');await b.close()})();
