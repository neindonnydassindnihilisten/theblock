const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type()==='error') f.push('C:'+m.text()) });
  const U='file:///home/claude/theblock/dist/der-block-rohbau.html';
  const shot=async(q,n,wait=1500)=>{await p.goto(U+q); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:60000}); await p.waitForTimeout(wait); await p.screenshot({path:n+'.png'}); return await p.evaluate('JSON.stringify(window.__stand)')};
  console.log(await shot('?m=1','rb_start_schulter'));
  console.log(await shot('?m=0&h=120','rb_start_oben'));
  console.log(await shot('?m=2','rb_start_brust'));
  console.log(await shot('?m=0&h=2400&x=1152&z=1152','rb_ganz'));
  console.log('Fehler',JSON.stringify(f)); await b.close();
})();
