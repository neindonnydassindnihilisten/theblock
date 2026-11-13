/* Stadt aus der Nähe: versetzte Kreuzungen in Altstadt/Kiez und Flussufer (herausgezoomt) */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
const shot=async(k,name,dy)=>{await p.evaluate(([k,dy])=>{const v=Viertel.list().find(d=>d.k===k),G=__TB.Game,P=G.player;P.x=v.cx;P.y=v.cy+(dy||0);G.heat=0;G.updWanted();__TB.Render.baseZoom=22;__TB.Render.snap()},[k,dy]);
 await p.waitForTimeout(1200);await p.screenshot({path:`test/stadt-${name}.png`})};
await shot('altstadt','altstadt');await shot('kiez','kiez');
// Fluss: Mitte zwischen Altstadt und Hafen
await p.evaluate(()=>{const L=__TB.World.L,P=__TB.Game.player;const x=Math.floor(Viertel.list().find(d=>d.k==='hafen').cx);for(let y=150;y<390;y++){let n=0;for(let k=0;k<30;k++)if(L.get(x+k,y)===4)n++;if(n>=24){P.x=x+.5;P.y=y+5;break}}__TB.Render.baseZoom=22;__TB.Render.snap()});await p.waitForTimeout(1200);await p.screenshot({path:'test/stadt-fluss.png'});
console.log(errs.length?errs:'no errors');await b.close()})();
