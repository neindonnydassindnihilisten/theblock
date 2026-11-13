const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1100,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);
const url=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=560;const g=c.getContext('2d');g.fillStyle='#fbfaf3';g.fillRect(0,0,1000,560);
 const T=__TB,L=[...[0,1,2,3].map(t=>__figs.CREWFIG[t][0]),__figs.BOSSFIG[0],__figs.CIVFIG[0].fig,__figs.CIVFIG[7].fig,__figs.COPFIG[0],T.Style.look];
 L.forEach((f,i)=>{for(let v=0;v<3;v++){g.save();g.translate(60+i*104,190+v*180);g.scale(.95,.95);__figs.figBlit(g,f,v,0);g.restore()}});return c.toDataURL()});
require('fs').writeFileSync('test/fig.png',Buffer.from(url.split(',')[1],'base64'));console.log(errs.length?errs:'no errors');await b.close()})()
