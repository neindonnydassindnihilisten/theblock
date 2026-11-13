/* Fundorte (V51): auf Gehweg und Straße nur Pfand; Rest offen an abgelegenen Orten oder versteckt in Sperrmüll/Tonnen.
   Prüft die Verteilung, Durchwühlen mit E, Treten, leeres Ding; Bilder test/fundort-*.png */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
const st=await p.evaluate(()=>{const G=__TB.Game,L=__TB.World.L,T=__TB.T,tn=Object.fromEntries(Object.entries(T).map(([k,v])=>[v,k]));
 const pub=[],by={};
 for(const k of G.picksL){if(k.p==='heft'||k.t>1e8)continue;const t=L.get(Math.floor(k.x),Math.floor(k.y));const o=by[k.p]||(by[k.p]={n:0,drin:0,boden:{},in:{}});o.n++;
  if(k.hid){o.drin++;o.in[k.hid.k]=(o.in[k.hid.k]||0)+1;continue}
  o.boden[tn[t]]=(o.boden[tn[t]]||0)+1;if(k.p!=='flasche'&&[1,2,9,10,11,12,13].includes(t))pub.push(k.p+'@'+tn[t])}
 const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+' '+v).join(', ');
 return{stat:__TB.Street.fundStat,pub,lines:Object.entries(by).map(([k,o])=>`${k} (${o.n}): drin ${o.drin} [${top(o.in)}] | offen ${top(o.boden)}`)}});
console.log('Stat',JSON.stringify(st.stat));console.log('offen im Straßenraum (ohne Pfand):',st.pub.length,st.pub.slice(0,8).join(' '));console.log(st.lines.join('\n'));
/* Durchwühlen: Ding mit Kassette drin suchen, davor stellen, E */
const r1=await p.evaluate(()=>{const G=__TB.Game,S=__TB.Street,P=G.player;const k=G.picksL.find(k=>k.hid&&k.p==='tape'&&k.hid.k==='muell');const q=k.hid;
 P.x=q.x;P.y=q.y+.8;G.clock=13;G.wanted=0;G.heat=0;__TB.Render.z=__TB.Render.baseZoom*1.8;__TB.Render.snap&&__TB.Render.snap();
 window.__q=q;const tt=JSON.stringify(__TB.TT.get());return{prompt:G.promptText(),drin:G.picksL.filter(x=>x.hid===q).map(x=>x.p),tt}});
await step(3);await p.waitForTimeout(500);await p.screenshot({path:'test/fundort-1-vorher.png'});
await p.keyboard.press('KeyE');await step(4);await p.waitForTimeout(400);await p.screenshot({path:'test/fundort-2-raus.png'});
await step(40);
const r2=await p.evaluate(()=>{const G=__TB.Game,q=window.__q;return{prompt:G.promptText(),tt:JSON.stringify(__TB.TT.get()),offen:G.picksL.filter(x=>x.hid===q&&x.t<=0).length}});
await p.keyboard.press('KeyE');await step(2);
const r3=await p.evaluate(()=>document.body.innerText.match(/Nix drin|Nur Müll|Leer\./)?.[0]||'-');
console.log('Wühlen: vorher',JSON.stringify(r1),'nachher',JSON.stringify(r2),'zweites Mal',r3);
/* offen abgelegen: eine Waffe im Hof zeigen */
for(const [n,f] of [['3-waffe',k=>!k.hid&&['mp','flinte','granate','rakete','blitz','ammo'].includes(k.p)],['4-kassette-hof',k=>!k.hid&&k.p==='tape']]){
 await p.evaluate(src=>{const f=eval(src),G=__TB.Game,P=G.player;const k=G.picksL.filter(f)[3];P.x=k.x+.01;P.y=k.y+2.2;__TB.Render.snap&&__TB.Render.snap()},f.toString());
 await step(3);await p.waitForTimeout(500);await p.screenshot({path:`test/fundort-${n}.png`})}
console.log(errs.length?errs:'no errors');await b.close()})();
