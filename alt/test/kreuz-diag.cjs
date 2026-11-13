/* Eine Kreuzung genau ansehen: welche Autos stehen dort lange, und was sehen sie? Aufruf: SEITE=… AT='300,120' ORT='318,127' SEK=150 node test/kreuz-diag.cjs */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});
await p.goto('file:///home/claude/theblock/alt/dist/'+(process.env.SEITE||'test.html'));await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const [x,y]=(process.env.AT||'300,120').split(',').map(Number),[ox,oy]=(process.env.ORT||'318,127').split(',').map(Number);
const r=await p.evaluate(([x,y,ox,oy,SEK])=>{const G=__TB.Game,W=__TB.World,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.god=true;__TB.Render.snap();G.paused=true;for(let i=0;i<SEK*60;i++)G.step(1/60);
 const out=[];for(const c of W.cars){const k=c.vk;if(!k||Math.hypot(c.x-ox,c.y-oy)>16)continue;const E=k.E,h=k.hind,vo=k.rail?Verkehr.vorne(c,k):null;
  out.push({x:+c.x.toFixed(1),y:+c.y.toFixed(1),a:+c.a.toFixed(2),v:+k.v.toFixed(2),warte:+k.warte.toFixed(0),rail:k.rail,spur:!!E.spur,E:E.id,s:+k.s.toFixed(1),len:+E.len.toFixed(1),rest:+(E.len-k.s).toFixed(1),off:+k.off.toFixed(2),offZ:+k.offZ.toFixed(2),
   frei:k.frei===k.plan,plan:k.plan?k.plan.id+k.plan.dreh+' zu '+(k.plan.zu&&k.plan.zu.id)+' autos im ziel '+(k.plan.zu&&k.plan.zu.cars?k.plan.zu.cars.length:'?'):null,licht:E.spur?Verkehr.licht(E):null,
   vorne:vo?+vo[0].toFixed(1):null,hind:h?{gap:+h.gap.toFixed(1),lat:+h.lat.toFixed(2),sp:+h.sp.toFixed(1),was:h.h.p?'mensch '+h.h.p.state:(h.h.c.parked?'geparkt':h.h.c.ai||'leer'),x:+h.h.x.toFixed(1),y:+h.h.y.toFixed(1)}:null,grund:k.rail?Verkehr.grund(c,k):'-'})}
 G.paused=false;return out.sort((a,b)=>b.warte-a.warte).slice(0,12)},[x,y,ox,oy,+(process.env.SEK||150)]);
for(const l of r)console.log(JSON.stringify(l));await b.close()})();
