const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CON '+m.text())});
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2500);
await p.screenshot({path:'test/s1-title.png'});
console.log(errs.slice(0,10).join('\n')||'no errors');
await b.close();
})()
