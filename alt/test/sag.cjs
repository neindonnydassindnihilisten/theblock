const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
const url=await p.evaluate(()=>{const K=__figs.KIT,c=document.createElement('canvas');c.width=1350;c.height=720;const g=c.getContext('2d');g.fillStyle='#fbfaf3';g.fillRect(0,0,1350,720);
 const rows=[['pants_baggy','top_hoodie','',  '#3a5a8c','#d12f2b'],['pants_track','top_tee','jacket_puffer','#1f9d5a','#f4f1e8'],['pants_baggy','top_jersey','','#26262a','#00a6a6']];
 rows.forEach(([pa,tp,jk,pc,tc],r)=>[0,.5,1].forEach((sg,i)=>{const L=K.def();Object.assign(L,{pants:pa,top:tp,jacket:jk,sag:sg,hat:'',chain:''});L.c.pants=pc;L.c.top=tc;L.c.jacket='#ef8a17';
  const a=K.compose(L);g.drawImage(a,i*450,r*240)}));return c.toDataURL()});
require('fs').writeFileSync('test/sag.png',Buffer.from(url.split(',')[1],'base64'));console.log(errs.length?errs:'no errors');await b.close()})()
