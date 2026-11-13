const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:960,height:600}}); p.on('pageerror',e=>f.push(e.message)); await p.goto('file:///home/claude/theblock/dist/der-block-rohbau.html?m=1'); await p.waitForFunction('window.__fertig');
  console.log(await p.evaluate(()=>{const o={};
    // oben: quer über die Brücke, wie weit kommt man
    __steht(31.3);let z=90;for(;z<130&&__gang(450,z+.2,.38);z+=.2);o.oben_bis_z=+z.toFixed(1);z=90;for(;z>50&&__gang(450,z-.2,.38);z-=.2);o.oben_bis_z2=+z.toFixed(1);
    // unten: quer unter der Brücke durch, Höhe bleibt unten
    let st=__boden(450,120);__steht(st);let mx=0,ok=true;for(z=120;z>60;z-=.2){if(!__gang(450,z,.38)){ok=false;break}st=__boden(450,z,st);__steht(st);mx=Math.max(mx,st)}o.unten_durch=ok;o.unten_max_hoehe=+mx.toFixed(1);
    // längs über die ganze Ringbrücke von West nach Ost: keine Stufe über 0,3 m
    st=__boden(3,90);__steht(st);let stufe=0,xx=3;for(;xx<700;xx+=.2){if(!__gang(xx,90,.38))break;const n=__boden(xx,90,st);stufe=Math.max(stufe,Math.abs(n-st));st=n;__steht(st)}o.laengs_bis_x=+xx.toFixed(1);o.groesste_stufe=+stufe.toFixed(2);__steht(null);return JSON.stringify(o)}));
  console.log('Fehler',JSON.stringify(f)); await b.close(); })();
