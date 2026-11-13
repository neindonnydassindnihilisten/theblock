const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const f=[];
  const p = await b.newPage({viewport:{width:960,height:600}}); p.on('pageerror',e=>f.push(e.message)); await p.goto('file:///home/claude/theblock/dist/der-block-welt.html?m=1'); await p.waitForFunction('window.__fertig'); await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{const o={};const k=__karren[0];__sp.x=k.x+Math.cos(k.b)*1.8;__sp.z=k.z+Math.sin(k.b)*1.8;__steht(null);__einAus();o.drin=!!__auto();
    const a=[k.x,k.z];__taste.KeyW=1;__schritt(1/60,600);o.nach10s={m:+Math.hypot(k.x-a[0],k.z-a[1]).toFixed(1),v:+k.v.toFixed(1),stoss:k.stoss||0,typ:__typ(k.x,k.z)};
    // Runde: 60 s mit Lenkwechseln, zählt Stöße
    let st=0,weg=0;for(let i=0;i<3600;i++){__taste.KeyD=(i%600<140)?1:0;__taste.KeyA=(i%600>300&&i%600<420)?1:0;const x=k.x,z=k.z;k.stoss=0;__schritt(1/60,1);if(k.stoss)st++;weg+=Math.hypot(k.x-x,k.z-z)}
    o.runde={weg_m:Math.round(weg),stoesse:st,v:+k.v.toFixed(1)};__taste.KeyW=0;__taste.KeyD=0;__taste.KeyA=0;__taste.Space=1;__schritt(1/60,400);__taste.Space=0;o.steht=+k.v.toFixed(2);__einAus();o.draussen=!__auto();o.frei=__frei(__sp.x,__sp.z,.38);
    // Verkehr: 3 Minuten rechnen, Zähler
    const vk=__vk();o.autos0=vk.sim.autos.length;__schritt(.05,3600);o.autos1=vk.sim.autos.length;let mov=0;for(const c of vk.sim.autos)if(c.v>.3)mov++;o.fahrend=mov;o.leute=__leute.length;o.leuteGehend=__leute.filter(q=>q.geht).length;
    // Passanten stehen nie im Haus
    o.leuteImHaus=__leute.filter(q=>__blockiert(q.x,q.z,.2)).length;return JSON.stringify(o)});
  console.log(r,'Fehler',JSON.stringify(f)); await b.close(); })();
