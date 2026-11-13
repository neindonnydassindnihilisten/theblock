/* Zuschau-Bild prüfen: öffnet dist/verkehr-zuschauen.html, setzt den Spieler an drei Orte, rechnet ein paar Minuten, macht Bilder, meldet Fehler. */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900},deviceScaleFactor:2});const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
await p.goto('file:///home/claude/theblock/dist/verkehr-zuschauen.html');await p.waitForTimeout(1500);
for(const [n,x,y,h,z] of [['meile-22uhr',430,515,22,10],['hafen-12uhr',470,600,12,10],['platte-18uhr',312,127,18,10]]){
 await p.evaluate(([x,y,h,z])=>{__V.setze(x,y,h,z);__V.laufe(1800);},[x,y,h,z]);await p.waitForTimeout(1200);
 await p.screenshot({path:`test/zuschauen-${n}.png`});const t=await p.evaluate(()=>document.getElementById('seite').innerText.replace(/\n+/g,' | '));console.log(n,t.slice(0,600));}
console.log(err.length?'FEHLER: '+err.slice(0,5).join(' / '):'keine Fehler');await b.close()})();
