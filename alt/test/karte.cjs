/* Karte (neuer Kern): Bericht + Kartenansicht. AT="x,y;x,y" ZOOM=.. */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
console.log(JSON.stringify(await p.evaluate(()=>Karte.bericht())));
console.log(JSON.stringify(await p.evaluate(()=>{const P=__TB.Game.player,f=Karte.feld(P.x,P.y);let hit=0;Karte.ausloeser('test',Math.floor(P.x)-1,Math.floor(P.y)-1,3,3,()=>hit++,{einmal:true});Karte.tick(P);Karte.tick(P);
 return{feld:{...f,zonen:f.zonen.map(z=>Karte.ZNAME[z.typ]+':'+z.name)},ort:Karte.ortsname(P.x,P.y),ausloeser:hit,neustart:Karte.naechste(P.x,P.y,Karte.Z.NEUSTART).name,wache:(Karte.naechste(P.x,P.y,Karte.Z.FESTNAHME)||{}).name}})));
const Z=+(process.env.ZOOM||30),spots=(process.env.AT||'120,66').split(';').map(s=>s.split(',').map(Number));let i=0;
for(const[x,y]of spots){await p.evaluate(([x,y,Z])=>{Karte.sicht=true;const G=__TB.Game,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.clock=13;__TB.Render.baseZoom=Z;__TB.Render.minZoom=Z*.9;__TB.Render.snap()},[x,y,Z]);await p.waitForTimeout(2500);await p.screenshot({path:`test/karte-neu-${++i}.png`})}
console.log(errs.length?errs.slice(0,5):'no errors');await b.close()})();
