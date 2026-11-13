const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:960,height:600}}); p.on('pageerror',e=>f.push(e.message)); await p.goto('file:///home/claude/theblock/dist/der-block-rohbau.html?m=1'); await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:30000}); console.log('Ladefehler',await p.evaluate('window.__fehler||null'));
  await p.addStyleTag({content:'#hilfe,#dev{display:none}'});
  const S=[['nord',990,720,3.14,.12],['nordwest',940,725,2.4,.12],['sued',990,850,0,.12],['west',925,790,1.57,.12],['ost',1060,790,-1.57,.12],['altbau',375*3,532*3,0,.1],['einfach',250*3,330*3,0,.1],['hafen',352*3,640*3,0,.1]];
  for(const [n,x0,z0,g,ng] of S){ await p.evaluate(([x0,z0,g,ng])=>{let x=x0,z=z0;for(let r=0;r<60&&!__frei(x,z,.4);r++){x+=2*Math.cos(r);z+=2*Math.sin(r)}__sp.x=x;__sp.z=z;__steht(null);__sp.blick=__kam.gier=g;__sicht(1);__kam.neig=ng},[x0,z0,g,ng]); await p.waitForTimeout(600); await p.screenshot({path:`kh_${n}.png`}) }
  await p.evaluate(()=>{__sicht(0);__kam.hoehe=150;__sp.x=990;__sp.z=775}); await p.waitForTimeout(600); await p.screenshot({path:'kh_oben.png'});
  console.log('Fehler',JSON.stringify(f)); await b.close(); })();
