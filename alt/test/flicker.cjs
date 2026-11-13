const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(600);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(200);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World,C=W.chunks,R=T.Render;
 // Überall Spuren hinterlassen, wie nach längerem Herumfahren
 const n=Math.ceil(W.L.w/8);let marked=0;
 for(let cy=0;cy<n;cy++)for(let cx=0;cx<n;cx++){if((cx+cy)%2===0&&marked<400){C.fetch(cx,cy,false);C.mark(cx*8+1,cy*8+1,{k:'ink',r:8,s:1});marked++}}
 // Spielerposition fest, Bild mehrfach zeichnen, leere Kacheln zählen
 const orig=C.bake.bind(C);let bakes=0;C.bake=(c)=>{bakes++;return orig(c)};
 const rows=[];for(let f=0;f<120;f++){bakes=0;R.frame(1/60);let blank=0;const v=R.view;for(let cy=Math.floor((v.cy-v.hh)/8);cy<=Math.floor((v.cy+v.hh)/8);cy++)for(let cx=Math.floor((v.cx-v.hw)/8);cx<=Math.floor((v.cx+v.hw)/8);cx++){const c=C.map.get(C.k(cx,cy));if(!c||!c.cv)blank++}if(f%30===29)rows.push({f,bakes,blank,size:C.map.size})}
 C.bake=orig;return{marked,rows}});
console.log(JSON.stringify(r));console.log(errs.join('\n')||'no errors');await b.close()})()
