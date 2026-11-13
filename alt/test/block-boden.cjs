/* Der Block: ganzer Boden, wie das Spiel ihn backt, verkleinert in ein Bild (test/block-boden.png). R="x0,y0,n" für einen Ausschnitt, S=Pixel je Feld. */
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(4000);
const [x0,y0,n]=(process.env.R||'0,0,512').split(',').map(Number),S=+(process.env.S||6);
const url=await p.evaluate(([x0,y0,n,S])=>{const TS=__TS,W=__TB.World,B=32,big=document.createElement('canvas');big.width=big.height=n*S;const G=big.getContext('2d');
 const c=document.createElement('canvas');c.width=c.height=B*TS;const g=c.getContext('2d');
 for(let y=y0;y<y0+n;y+=B)for(let x=x0;x<x0+n;x+=B){g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);Kiezboden.bake(g,W,x,y,B);G.drawImage(c,(x-x0)*S,(y-y0)*S,B*S,B*S)}
 const H=W.L.kiez.haus;G.fillStyle='rgba(120,84,62,.85)';G.strokeStyle='#201a16';G.lineWidth=1;for(const h of H){G.beginPath();h.p.forEach((q,i)=>{const X=(q[0]-x0)*S,Y=(q[1]-y0)*S;i?G.lineTo(X,Y):G.moveTo(X,Y)});G.closePath();G.fill();G.stroke()}
 return big.toDataURL('image/png')},[x0,y0,n,S]);
fs.writeFileSync(process.env.OUT||'test/block-boden.png',Buffer.from(url.split(',')[1],'base64'));console.log(errs.length?errs.slice(0,4):'ok');await b.close()})();
