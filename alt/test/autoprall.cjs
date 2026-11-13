/* Autos gegen Hauskanten: fahren sie hinein, zittern sie, bleiben sie hängen? */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:900,height:700}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);
await p.keyboard.press('Enter');await p.waitForTimeout(1500);
/* 60-mal: Auto vor ein Haus setzen, mit Tempo dagegen fahren, zusehen */
const r=await p.evaluate(()=>{const W=__TB.World,H=W.L.kiez.haus,mk=__TB.makeCar;
 let drin=0,zittern=0,n=0,steck=0;
 for(let k=0;k<60;k++){const h=H[(k*37)%H.length];
  const a=Math.random()*Math.PI*2,r0=Math.max(h.bb[2]-h.bb[0],h.bb[3]-h.bb[1])/2+4;
  const x=h.c[0]+Math.cos(a)*r0,y=h.c[1]+Math.sin(a)*r0;
  if(Fest.drin(x,y))continue;
  const c=mk('kritz',x,y,Math.atan2(h.c[1]-y,h.c[0]-x));if(!c)continue;
  c.vx=Math.cos(c.a)*11;c.vy=Math.sin(c.a)*11;W.cars.push(c);
  const spur=[];
  for(let i=0;i<150;i++){window.stepCarExport(c,1/60);spur.push([c.x,c.y])}
  n++;
  if(Fest.drin(c.x,c.y))drin++;
  /* Zittern: springt die Lage in aufeinanderfolgenden Bildern hin und her? */
  let z=0;for(let i=4;i<spur.length;i++){const d1=Math.hypot(spur[i][0]-spur[i-1][0],spur[i][1]-spur[i-1][1]);if(d1>.6)z++}
  if(z>3)zittern++;
  const weg=Math.hypot(spur[spur.length-1][0]-spur[0][0],spur[spur.length-1][1]-spur[0][1]);
  if(weg<.4)steck++;
  const i2=W.cars.indexOf(c);if(i2>=0)W.cars.splice(i2,1)}
 return{versuche:n,imHaus:drin,zittern,klebenGeblieben:steck}});
console.log(JSON.stringify(r));
console.log(errs.length?'FEHLER '+errs.slice(0,3).join(' | '):'no errors');await b.close()})();
