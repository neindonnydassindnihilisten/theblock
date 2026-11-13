/* Fenster schrumpft kurz auf null (Seitenbereich zu, Tab im Hintergrund): darf nicht abstürzen, Tag/Nacht, beide Sichten */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:640}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' | '+(e.stack||'').split('\n').slice(1,5).join(' / ')));
await p.goto('http://localhost:8777/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(800);
for(const ego of [false,true]){
 await p.evaluate(e=>{__TB.Game.clock=23;if(e&&!FP.on)FP.toggle()},ego);await p.waitForTimeout(1500);
 await p.evaluate(()=>{window.__iw=Object.getOwnPropertyDescriptor(window,'innerWidth');window.__ih=Object.getOwnPropertyDescriptor(window,'innerHeight');Object.defineProperty(window,'innerWidth',{get:()=>0,configurable:true});Object.defineProperty(window,'innerHeight',{get:()=>0,configurable:true});for(const c of document.querySelectorAll('canvas'))c.style.width=c.style.height='0px';dispatchEvent(new Event('resize'))});
 await p.waitForTimeout(2000);
 await p.evaluate(()=>{Object.defineProperty(window,'innerWidth',window.__iw);Object.defineProperty(window,'innerHeight',window.__ih);for(const c of document.querySelectorAll('canvas'))c.style.width=c.style.height='';dispatchEvent(new Event('resize'))});await p.waitForTimeout(800)}
console.log([...new Set(errs)].join('\n')||'no errors');await b.close()})();
