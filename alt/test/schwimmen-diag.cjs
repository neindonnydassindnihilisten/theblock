/* „Schwimmen" der NPC-Autos messen: wie oft weichen fahrende Autos seitlich aus, wovor, und wie oft wechselt die Richtung?
   Aufruf: AT='292,205' SEK=90 node test/schwimmen-diag.cjs   (SEITE=test-karte2.html für Karte 2) */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:1000}});
await p.goto('file:///home/claude/theblock/alt/dist/'+(process.env.SEITE||'test.html'));await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(1500);
for(const[x,y]of (process.env.AT||'292,205').split(';').map(s=>s.split(',').map(Number))){
 const r=await p.evaluate(([x,y,SEK])=>{const G=__TB.Game,W=__TB.World,P=G.player;P.x=x+.5;P.y=y+.5;G.wanted=0;G.god=true;__TB.Render.snap();G.paused=true;
  const S={proben:0,versetzt:0,wechsel:0,autosek:0,wovor:{},maxoff:0,drehmax:0},last=new Map();
  for(let t=0;t<SEK*20;t++){G.step(1/60);G.step(1/60);G.step(1/60);
   for(const c of W.cars){const k=c.vk;if(!k||!k.rail||k.v<1||!c.driver||c.driver.isPlayer)continue;S.proben++;S.autosek+=.05;
    if(Math.abs(k.off)>.15)S.versetzt++;S.maxoff=Math.max(S.maxoff,Math.abs(k.off));
    const l=last.get(c);const ziel=Math.sign(Math.round(k.offZ*10));
    if(l!==undefined&&ziel!==l){S.wechsel++;if(ziel!==0){const h=k.hind&&k.hind.h;const w=!h?'nichts':h.p?'fussgaenger':h.c===G.car?'spielerauto':h.c&&h.c.parked?'geparkt':h.c&&!h.c.driver?'leeres auto':h.c&&h.c.vk&&h.c.vk.rail?'auto auf spur':h.c?'auto frei':'sonst';S.wovor[w]=(S.wovor[w]||0)+1}}
    last.set(c,ziel)}}
  G.paused=false;return{anteil_versetzt:+(S.versetzt/S.proben*100).toFixed(1),zielwechsel_je_autominute:+(S.wechsel/(S.autosek/60)).toFixed(2),groesster_versatz:+S.maxoff.toFixed(2),wovor:S.wovor,autosekunden:S.autosek|0}},[x,y,+(process.env.SEK||90)]);
 console.log(x,y,JSON.stringify(r))}
await b.close()})();
