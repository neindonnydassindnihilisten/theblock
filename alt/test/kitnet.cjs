const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const F=__figs,L=__TB.Style.look;L.kit=F.KIT.def();L.kit.hair='hair_afro';L.kit.c.hair='#d12f2b';L.kit.draw='data:image/png;base64,xx';F.KIT.apply(L);
 const out=F.myLook(),s=JSON.stringify(out);const lk=F.cleanLook(JSON.parse(s),'Gast');
 const bad=F.cleanLook({kit:{hair:'<script>',skin:'zz',c:{hair:'red'},draw:'evil'}},'X');
 return{size:s.length,hasDraw:'draw' in out.kit&&out.kit.draw,img:lk.img,ready:!!(lk.img&&__figs.KIT&&lk.kit),badKit:bad.kit}});
console.log(r,errs.length?errs:'no errors');await b.close()})()
