/* Bestandsaufnahme: alles, was noch im alten Look gemalt wird, nebeneinander (Bilder test/alt-*.png) */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.screenshot({path:'test/alt-titel.png'});
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__TB.Game.step(1/60)},n);
/* 1) Fundsachen in einer Reihe auf freiem Platz */
await p.evaluate(()=>{const G=__TB.Game,P=G.player;G.clock=13;const ks=Object.keys(window.PICKS||{}).concat(['heft']);
 const x0=Math.floor(P.x)-6,y0=Math.floor(P.y)-2;G.picksL=G.picksL.filter(k=>Math.hypot(k.x-P.x,k.y-P.y)>14);
 ks.forEach((k,i)=>G.picksL.push({x:x0+(i%9)*1.3+.5,y:y0+Math.floor(i/9)*1.3+.5,p:k,t:0}));__TB.Render.z=__TB.Render.baseZoom*1.6});
await step(5);await p.waitForTimeout(300);await p.screenshot({path:'test/alt-funde.png'});
/* 2) Telefon, Versteck, Immobilie, Heist-Schild: an die nächsten springen */
for(const [n,f] of [['telefon',()=>{const G=__TB.Game;const q=G.phones[0];G.player.x=q.x+1;G.player.y=q.y+1}],
  ['immo',()=>{const S=__figs.Street,G=__TB.Game;const e=S.estates[0];G.player.x=e.x+1;G.player.y=e.y+1}],
  ['versteck',()=>{const S=__figs.Street,G=__TB.Game;const e=S.secrets[0];G.player.x=e.x+.6;G.player.y=e.y+.6}],
  ['baeume',()=>{const L=__TB.World.L,G=__TB.Game;for(let i=0;i<L.t.length;i+=97){if(L.t[i]===7){const x=i%L.w,y=Math.floor(i/L.w);let n=0;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(L.get(x+a,y+c)===7)n++;if(n>6){G.player.x=x+.5;G.player.y=y+3.5;return}}}}]]){
 await p.evaluate(f);await step(3);await p.waitForTimeout(400);await p.screenshot({path:`test/alt-${n}.png`})}
await p.evaluate(()=>{__TB.Render.z=__TB.Render.baseZoom});
/* 3) Oberflächen */
await p.evaluate(()=>__TB.UI.toggleMap());await p.waitForTimeout(500);await p.screenshot({path:'test/alt-karte.png'});await p.evaluate(()=>__TB.UI.toggleMap());await p.waitForTimeout(200);
await p.keyboard.press('KeyQ');await step(2);await p.waitForTimeout(300);await p.screenshot({path:'test/alt-beutel.png'});await p.keyboard.press('KeyQ');await step(2);
await p.keyboard.press('Escape');await p.waitForTimeout(300);await p.screenshot({path:'test/alt-pause.png'});await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.evaluate(()=>{const G=__TB.Game;const q=G.phones[0];G.player.x=q.x;G.player.y=q.y});await step(2);await p.keyboard.press('KeyE');await step(2);await p.waitForTimeout(400);await p.screenshot({path:'test/alt-anruf.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(200);await p.evaluate(()=>{try{__TB.UI.closeModal()}catch(e){}});
await p.evaluate(()=>{__TB.Game.lose=800;__figs.Lose&&__figs.Lose.ask&&__figs.Lose.ask()});await p.waitForTimeout(300);await p.screenshot({path:'test/alt-buendeln.png'});
await p.evaluate(()=>{try{__TB.UI.closeModal()}catch(e){}});
await p.evaluate(()=>{const G=__TB.Game;G.wanted=3;G.heat=90;G.updWanted&&G.updWanted();G.player.hp=60;__TB.Hud.dirty=true});await step(5);await p.waitForTimeout(300);await p.screenshot({path:'test/alt-hud.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
