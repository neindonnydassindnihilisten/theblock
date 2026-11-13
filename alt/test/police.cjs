/* Polizei rückt verzögert aus, Gangs verziehen sich */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(600);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(200);
const r=await p.evaluate(()=>{const G=__TB.Game,W=__TB.World;const cops=()=>W.peds.filter(q=>q.team===-2&&!q.dead&&(q.state==='cop'||q.target)).length+W.cars.filter(c=>c.type==='cop'&&c.ai==='chase').length;
 for(let i=0;i<120;i++)G.step(1/60);G.crime(40,G.player);const rows=[];
 for(let s=0;s<24;s++){for(let i=0;i<60;i++)G.step(1/60);rows.push([s+1,G.wanted,G.copsOut()?1:0,cops()])}
 /* zweiter Fall: sofort weit weg */
 G.heat=0;G.updWanted();for(const q of W.peds)if(q.team===-2)q.gone=true;W.cars=W.cars.filter(c=>c.type!=='cop');W.peds=W.peds.filter(q=>!q.gone||q===G.player);for(let i=0;i<60;i++)G.step(1/60);
 G.crime(20,G.player);const c0={x:G.player.x,y:G.player.y};G.player.x+=40;for(let i=0;i<60*12;i++)G.step(1/60);const esc={wanted:G.wanted,heat:Math.round(G.heat),out:G.copsOut()};
 /* Gang am Treffpunkt, Bulle kommt vorbei */
 const g=W.peds.filter(q=>q.team>=0&&q.team<3&&!q.dead&&!q.car);let flee=0;
 if(g.length){const cop={x:g[0].x+3,y:g[0].y,state:'cop',team:-2};W.copsActive=[cop]}
 return{rows,esc,gangs:g.length}});
console.log(r.rows.map(x=>x.join(',')).join(' | '));console.log('weg',r.esc);
console.log(errs.length?errs.join('\n'):'no errors');await b.close()})()
