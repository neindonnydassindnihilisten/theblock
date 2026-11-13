/* Stadt und Viertel: Übersichtskarte, Viertel-Statistik, Ansichten je Viertel */
const {chromium}=require('playwright');const tag=process.argv[2]||'';(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(600);
// Übersicht: Kartenbild groß
const png=await p.evaluate(()=>{const im=__TB.UI.mapImage(),c=document.createElement('canvas');c.width=im.width*2;c.height=im.height*2;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);
 if(window.Viertel&&__TB.World.L.dz){g.font='bold 22px sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#fff';g.fillStyle='#111';for(const d of Viertel.list()){g.strokeText(d.name,d.cx*2,d.cy*2);g.fillText(d.name,d.cx*2,d.cy*2)}}
 return c.toDataURL()});require('fs').writeFileSync(`test/city-map${tag}.png`,Buffer.from(png.split(',')[1],'base64'));
const st=await p.evaluate(()=>{const B=__TB.World.blocks.list.filter(b=>b.claim);const own=[0,0,0,0,0];for(const b of B)own[b.owner+1]++;const r={blocks:B.length,own};
 if(window.Viertel&&__TB.World.L.dz){r.v={};for(const b of B){const d=Viertel.at(b.cx,b.cy);if(!d)continue;const k=d.name;r.v[k]=r.v[k]||{n:0,g:[0,0,0,0,0],cls:d.cls};r.v[k].n++;r.v[k].g[b.owner+1]++}}
 return r});console.log(JSON.stringify(st));
// große Karte öffnen und ganz herauszoomen
await p.keyboard.press('KeyM');await p.waitForTimeout(400);await p.evaluate(()=>{const M=__TB.UI&&window.MapView;});await p.mouse.move(600,380);for(let i=0;i<8;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(60)}await p.waitForTimeout(300);await p.screenshot({path:`test/city-karte${tag}.png`});await p.keyboard.press('Escape');
// Viertel betreten: Schild
await p.evaluate(()=>{const G=__TB.Game,P=G.player,v=Viertel.list().find(d=>d.k==='china');P.x=v.cx;P.y=v.cy});await p.waitForTimeout(700);await p.screenshot({path:`test/city-schild${tag}.png`});
console.log('Schild',await p.evaluate(()=>document.getElementById('hDist').innerText.replace(/\n/g,' / ')));
console.log(errs.length?errs:'no errors');await b.close()})();
