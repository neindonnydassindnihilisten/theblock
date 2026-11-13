const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(600);
const where=process.argv[2]||'';
const out=await p.evaluate((where)=>{const T=__TB,G=T.Game,W=T.World;const rows=[];
 if(where&&window.Viertel){const v=Viertel.list().find(d=>d.k===where);if(v){const f=G.player||G.cam;f.x=v.cx;f.y=v.cy;for(const c of W.cars.slice())if(c.ai==='traffic'){c.remove=0}}}
 const track=new Map();
 for(let s=0;s<30;s++){for(let i=0;i<180;i++)G.step(1/60);
  let n=0,mov=0,stuck=0,off=0,flipped=0;
  for(const c of W.cars){if(c.ai!=='traffic')continue;n++;const sp=Math.hypot(c.vx,c.vy);if(sp>1)mov++;
   const t=W.L.get(Math.floor(c.x),Math.floor(c.y));if(!(t===1||t>=9))off++;
   const o=track.get(c)||{x:c.x,y:c.y,t:0};if(Math.hypot(c.x-o.x,c.y-o.y)<1)o.t+=3;else{o.x=c.x;o.y=c.y;o.t=0}track.set(c,o);if(o.t>=15)stuck++}
  let civ=0,onroad=0;for(const q of W.peds){if(q.dead||q.car||q.team!==-1)continue;civ++;const t=W.L.get(Math.floor(q.x),Math.floor(q.y));if(t===1)onroad++}
  rows.push([n,mov,stuck,off,civ,onroad])}
 const f=G.focus(),va=window.Viertel&&Viertel.at(f.x,f.y);rows.at=va?va.name:"-";return {rows,at:rows.at}},where);
console.log('traffic, moving, stuck15s, offroad, civ, civOnRoad',out.at);console.log(out.rows.filter((r,i)=>i%5===4).map(r=>r.join(' ')).join('\n'));
console.log(errs.join('\n')||'no errors');await b.close()})()
