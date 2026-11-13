/* Verkehr genau ansehen: Spiel ohne Bild schnell rechnen (Game.step), alle 0,25 s jedes Auto prüfen.
   Zählt: auf Gehweg/Wiese, Zusammenstöße, Schaden, Stillstand ohne Rot, falsche Richtung, Sprünge, Auftauchen/Verschwinden im Bild. */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file:///home/claude/theblock/alt/dist/'+(process.env.SEITE||'test.html'));await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const orte=(process.env.AT||'292,200;470,180;110,330;340,410').split(';').map(s=>s.split(',').map(Number)),SEK=+(process.env.SEK||60);
for(const[x,y]of orte){
 const r=await p.evaluate(([x,y,SEK])=>{const G=__TB.Game,W=__TB.World,L=W.L,T=__TB.T,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.god=true;__TB.Render.snap();G.paused=true;
  const st=(n)=>{for(let i=0;i<n;i++)G.step(1/60)};st(120);
  const S={proben:0,gehweg:0,gehwegAutos:new Set(),stoss:0,stossPaare:new Set(),schaden:0,steht:0,stehtAutos:new Set(),falsch:0,falschAutos:new Set(),sprung:0,auf:0,weg:0,beispiele:[]};
  const lanes=W.lanes&&W.lanes.map?[...W.lanes.map.values()]:[];const grid=new Map();for(const n of lanes){const k=(n.p.x>>2)+','+(n.p.y>>2);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(n)}
  const near=(x,y)=>{let b=null,bd=9;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const g=grid.get(((x>>2)+a)+','+((y>>2)+c));if(!g)continue;for(const n of g){const d=Math.hypot(n.p.x-x,n.p.y-y);if(d<bd){bd=d;b=n}}}return b};
  const last=new Map(),still=new Map(),hp=new Map();let prev=new Set(W.cars);
  const inView=c=>Math.abs(c.x-P.x)<22&&Math.abs(c.y-P.y)<17;
  for(let t=0;t<SEK*4;t++){st(15);
   const now=new Set(W.cars);for(const c of now)if(!prev.has(c)&&inView(c))S.auf++;for(const c of prev)if(!now.has(c)&&inView(c))S.weg++;prev=now;
   const cs=W.cars.filter(c=>c.driver&&!c.driver.isPlayer&&!c.dead&&!c.parked);
   for(const c of cs){S.proben++;const tt=L.get(Math.floor(c.x),Math.floor(c.y));
    if(tt!==T.ROAD&&tt!==T.BRIDGE){S.gehweg++;S.gehwegAutos.add(c);if(S.beispiele.length<12)S.beispiele.push(['gehweg',c.x|0,c.y|0,c.ai,tt])}
    const l=last.get(c);if(l&&Math.hypot(c.x-l[0],c.y-l[1])>4){S.sprung++;if(S.beispiele.length<12)S.beispiele.push(['sprung',c.x|0,c.y|0])}last.set(c,[c.x,c.y]);
    const sp=Math.hypot(c.vx,c.vy),rot=c.vk?(c.vk.E&&c.vk.E.spur&&c.vk.frei!==c.vk.plan):(c.ai==='traffic'&&Ampel.halt(c)>=0);
    if(sp<.3&&!rot){still.set(c,(still.get(c)||0)+.25);if(still.get(c)===8){S.steht++;S.stehtAutos.add(c);if(S.beispiele.length<12)S.beispiele.push(['steht',c.x|0,c.y|0,c.ai,c.path?c.path.length:-1])}}else still.set(c,0);
    const n=near(c.x,c.y);if(n&&n.a!==undefined&&sp>1){const d=Math.abs(((Math.atan2(c.vy,c.vx)-n.a+Math.PI*3)%(Math.PI*2))-Math.PI);if(d>2.2){S.falsch++;S.falschAutos.add(c)}}
    const h=hp.get(c);if(h!==undefined&&c.hp<h-.5)S.schaden++;hp.set(c,c.hp)}
   for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const a=cs[i],bb=cs[j],d=Math.hypot(a.x-bb.x,a.y-bb.y);if(d<(a.d.wid+bb.d.wid)*.45){S.stoss++;S.stossPaare.add(a);if(S.beispiele.length<12&&S.stoss<4)S.beispiele.push(['stoss',a.x|0,a.y|0,a.ai,bb.ai])}}}
  G.paused=false;
  return{autos:W.cars.length,fahrende:W.cars.filter(c=>c.driver&&!c.parked).length,proben:S.proben,
   gehweg_anteil:+(S.gehweg/S.proben*100).toFixed(1),gehweg_autos:S.gehwegAutos.size,zusammenstoesse:S.stoss,autos_mit_stoss:S.stossPaare.size,schaden:S.schaden,
   stehen_8s_ohne_rot:S.steht,falsche_richtung_proben:S.falsch,falsch_autos:S.falschAutos.size,spruenge:S.sprung,im_bild_aufgetaucht:S.auf,neu:window.Verkehr&&Verkehr.ok?{spuren:Verkehr.S.length,verbinder:Verkehr.V.length,...Verkehr.stat,auf_schiene:W.cars.filter(c=>c.vk&&c.vk.rail).length,daneben:W.cars.filter(c=>c.vk&&!c.vk.rail).length,tempo:+(W.cars.filter(c=>c.vk&&c.vk.rail).reduce((a,c)=>a+c.vk.v,0)/Math.max(1,W.cars.filter(c=>c.vk&&c.vk.rail).length)).toFixed(1)}:null,im_bild_verschwunden:S.weg,bsp:S.beispiele}},[x,y,SEK]);
 console.log(x,y,JSON.stringify(r));
 await p.waitForTimeout(3500);await p.screenshot({path:`test/vdiag-${process.env.SEITE?'k2-':''}${x}-${y}.png`})}
console.log(errs.length?errs.slice(0,6):'no errors');await b.close()})();
