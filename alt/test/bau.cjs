/* Probeblock der neuen Bauweise: ZOOM=26 AT="138,80" [ARG="?alt"] [OUT=test/bau.png] node test/bau.cjs */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1400,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html'+(process.env.ARG||''));await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);
await p.keyboard.press('Enter');await p.waitForTimeout(1500);
const at=(process.env.AT||'138,80').split(',').map(Number),z=+(process.env.ZOOM||26);
await p.evaluate(v=>{window.process_KOL=v},!!process.env.KOL);
await p.evaluate(([x,y,z,h])=>{const G=__TB.Game,R=__TB.Render;if(window.Kiezmal)Kiezmal.flach=false;if(process_KOL&&window.Werkbank)Werkbank.kol=true;if(h!==undefined)G.clock=h;
 G.player.x=x;G.player.y=y;G.player.vx=G.player.vy=0;R.baseZoom=z;R.snap()},[at[0],at[1],z,process.env.UHR?+process.env.UHR:undefined]);
await p.waitForTimeout(+(process.env.WAIT||5000));
await p.screenshot({path:process.env.OUT||'test/bau.png'});
console.log(errs.length?errs.slice(0,3):'no errors');await b.close()})();
