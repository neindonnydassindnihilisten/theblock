const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message));
  const U='file:///home/claude/theblock/dist/der-block-rohbau.html';
  await p.goto(U); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:60000});
  await p.addStyleTag({content:'#hilfe,#dev{display:none}'});
  console.log('im Haus frei?', await p.evaluate(()=>{const h=[990,786];return [__frei(330*3,262*3,.38), __blockiert(330*3,262*3,0), __typ(330*3,262*3)]}));
  for(let o=0;o<9;o++){ for(const m of [0,1,2]){ await p.evaluate(([o,m])=>{__sprung(o);__sicht(m);__kam.hoehe=m===0?110:48;__kam.neig=-.05},[o,m]); await p.waitForTimeout(700); await p.screenshot({path:`rbv_${o}_${m}.png`}) } }
  console.log('Fehler',JSON.stringify(f)); await b.close();
})();
