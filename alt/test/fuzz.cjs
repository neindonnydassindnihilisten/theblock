/* Zufalls-Durchlauf: wild drücken, schießen, fahren, Läden öffnen, beide Sichten, Tag und Nacht. Meldet jeden Fehler.
   Aufruf: node test/fuzz.cjs [Runden] [Seed] */
const {chromium}=require('playwright');(async()=>{
const RUNDEN=+process.argv[2]||6,SEED=+process.argv[3]||1,START=+process.argv[4]||0;
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+' | '+(e.stack||'').split('\n').slice(1,4).join(' / ')));
p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load|fonts/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(600);
let s=SEED;const R=()=>(s=(s*16807)%2147483647)/2147483647;
const KEYS=['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyQ','KeyC','KeyY','KeyJ','KeyK','KeyN','KeyV','KeyB','KeyM','KeyT','KeyR','KeyG','KeyX','KeyZ','KeyP','KeyH','KeyL','KeyU','KeyI','Space','ShiftLeft','Digit1','Digit2','Digit3','Tab','Escape','Enter'];
const log=[];
for(let r=START;r<RUNDEN;r++){
 const night=r%2===1,ego=r%3===2;
 await p.evaluate(([night,ego,r])=>{const G=__TB.Game;G.clock=night?23.5:12;G.money=50000;G.shield=1e9;
  for(const k of ['pistole','mp','flinte','gitarre','tinte','granate','baseball','kalasch','rakete'])G.inv[k]=(G.inv[k]||0)+30;
  if(ego&&!window.FP?.on)window.FP?.toggle?.();if(!ego&&window.FP?.on)window.FP.toggle();
  /* an einen zufälligen Ort springen */
  const sh=G.shops[(r*7)%G.shops.length];if(sh&&G.player){G.player.x=sh.x+1.5;G.player.y=sh.y+1.5}},[night,ego,r]);
 for(let i=0;i<160;i++){
  const k=KEYS[Math.floor(R()*KEYS.length)];
  if(k==='Escape'||k==='Enter'){await p.keyboard.press(k)}else{await p.keyboard.down(k);await p.evaluate(n=>{for(let j=0;j<n;j++)__TB.Game.step(1/60)},2+Math.floor(R()*20));await p.keyboard.up(k)}
  if(R()<.15)await p.mouse.click(200+R()*880,120+R()*520);
  if(R()<.04)await p.evaluate(()=>{const G=__TB.Game;if(!G.player)return;const c=__TB.World.cars.find(c=>!c.dead&&Math.hypot(c.x-G.player.x,c.y-G.player.y)<30);if(c&&!G.car&&G.player){G.player.x=c.x+.8;G.player.y=c.y;G.enterCar&&G.enterCar(c)}});
  if(R()<.03)await p.evaluate(()=>{const G=__TB.Game,sh=G.shops[Math.floor(Math.random()*G.shops.length)];if(sh&&G.player){if(G.car)G.exitCar&&G.exitCar();G.player.x=sh.x;G.player.y=sh.y;__TB.UI.shop(sh)}});
  if(R()<.03){await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.keyboard.press('Escape')}
  if(errs.length>40)break;
  if(i%40===0)console.error(' r',r,'i',i,k,await p.evaluate(()=>Math.round(performance.memory?performance.memory.usedJSHeapSize/1e6:0)+'MB'));
 }
 const st=await p.evaluate(()=>{const G=__TB.Game;return{money:G.money,hp:G.player&&Math.round(G.player.hp),car:G.car&&G.car.type,wanted:G.wanted,ego:!!window.FP?.on,modal:__TB.UI.modalOpen,mode:__TB.UI.mode,nan:G.player?[G.player.x,G.player.y,G.money]:[0].some(v=>!isFinite(v))}});
 log.push(r+' '+JSON.stringify(st));console.error('Runde',r,JSON.stringify(st),'Fehler bisher',errs.length);
 await p.screenshot({path:`test/fuzz-${r}.png`});
}
console.log(log.join('\n'));
const uniq=[...new Set(errs)];console.log(uniq.length?uniq.join('\n'):'no errors');
await b.close()})();
