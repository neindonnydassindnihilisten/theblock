/* Passanten: Tempo, was sie tun (sitzen, quatschen, rauchen, gucken), keine Polonaise-Schlangen */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{__TB.Game.clock=12});
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const tally={},conga=[];let spSum=0,spN=0;
for(let k=0;k<40;k++){
 const pos=await p.evaluate(()=>{const W=__TB.World,o={};for(const q of W.peds)if(!q.dead&&!q.car&&q.team===-1&&q.state==='wander')o[q.id]=[q.x,q.y];return o});
 await step(60);
 const r=await p.evaluate(pos=>{const W=__TB.World,P=__TB.Game.player,t={},sp=[];let cg=0;
  for(const q of W.peds){if(q.dead||q.car||q.team!==-1)continue;if(Math.hypot(q.x-P.x,q.y-P.y)>22)continue;if(q.state==='conga')cg++;
   if(q.state==='wander'){const k=q.doing||'laufen';t[k]=(t[k]||0)+1;const o=pos[q.id];if(o&&!q.doing)sp.push(Math.hypot(q.x-o[0],q.y-o[1]))}}
  return {t,sp,cg}},pos);
 for(const k in r.t)tally[k]=(tally[k]||0)+r.t[k];for(const v of r.sp){spSum+=v;spN++}conga.push(r.cg);
 if(k%10===9)await p.evaluate(()=>{const P=__TB.Game.player;P.x+=30})}
const tot=Object.values(tally).reduce((a,b)=>a+b,0);
console.log('Anteile',Object.fromEntries(Object.entries(tally).map(([k,v])=>[k,Math.round(v/tot*100)+'%'])));
console.log('Tempo laufender Passanten (Felder/s, Schnitt):',(spSum/spN).toFixed(2),' Spieler geht 3,7');
console.log('Polonaise-Leute im Bild (max):',Math.max(...conga));
/* Bild: eine Szene mit Bank, Gespräch, Kippe */
await p.evaluate(()=>{const W=__TB.World,G=__TB.Game,P=G.player,Pr=W.props;let bench=null,bd=1e9;for(const q of Pr.all){if(q.k==='bench'&&!q.sleep&&!q.dead){const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<bd){bd=d;bench=q}}}
 P.x=bench.x+1.8;P.y=bench.y+1.4;window.__bench=bench});
await step(300);
await p.evaluate(()=>{const W=__TB.World,P=__TB.Game.player,b=window.__bench,civ=W.peds.filter(q=>!q.dead&&!q.car&&q.team===-1&&q.state==='wander'&&q.type!=='jogger'&&q.type!=='skater').sort((a,c)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(c.x-P.x,c.y-P.y));
 const [s,a,c,d]=civ;window.__f=[s,a,c,d].filter(Boolean);if(s){s.mood=s.mood||'normal';s.lo=0;s.doing='sit';s.bench=b;b.busy=s;b.busyT=W.t;s.dT=30;s.x=b.x;s.y=b.y}
 if(a&&c){for(const[q,dx]of[[a,-1.2],[c,-.4]]){q.x=P.x+dx-2;q.y=P.y-1.6;q.mood='normal';q.lo=0}a.doing=c.doing='talk';a.mate=c;c.mate=a;a.dT=c.dT=30;a.sayT=.1;c.sayT=2;}
 if(d){d.x=P.x+2.2;d.y=P.y-.6;d.mood='normal';d.lo=0;d.doing='smoke';d.dT=30;d.puff=.2;d.a=Math.PI/2}});
console.log('Szene',await p.evaluate(()=>{const W=__TB.World,P=__TB.Game.player;return {b:[window.__bench.x,window.__bench.y],P:[P.x,P.y],civ:W.peds.filter(q=>!q.dead&&!q.car&&q.team===-1&&Math.hypot(q.x-P.x,q.y-P.y)<20).length,doing:W.peds.filter(q=>q.doing).length}}));
for(let i=0;i<5;i++){await step(10);console.log(await p.evaluate(()=>{const W=__TB.World;return W.peds.filter(q=>q.doing).length+' '+W.peds.length+' '+window.__f.map(q=>(W.peds.includes(q)?'':'WEG ')+q.state+'/'+q.doing+'/'+Math.round(Math.hypot(q.x-__TB.Game.player.x,q.y-__TB.Game.player.y))).join(' ')}))}
await p.waitForTimeout(300);await p.screenshot({path:'test/npc1-bank.png'});
const st=await p.evaluate(()=>{const W=__TB.World;return W.peds.filter(q=>q.doing).map(q=>q.doing).join(',')});console.log('im Bild:',st);
console.log(errs.length?errs:'no errors');await b.close()})();
