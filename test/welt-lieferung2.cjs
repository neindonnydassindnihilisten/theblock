// Bauzettel „Die Welt liest die ganze Karte“, Lieferung 2. F6: die Mauer am Werk sperrt (200 Proben quer zur Mauer), das Tor ist frei.
// F7: Sonderbauten und Stationen sind per Sprungpunkt und Name zu finden. Dazu Standbilder.  Aufruf aus einem Arbeitsordner: node …/test/welt-lieferung2.cjs [datei]
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const DATEI=process.argv[2]||path.join(__dirname,'../dist/der-block-welt.html'); const B=JSON.parse(fs.readFileSync(path.join(__dirname,'../art/karte2/block.json'),'utf8'));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const f=[];
 const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>f.push(e.message));p.on('console',m=>{if(m.type()==='error')f.push(m.text().slice(0,200))});
 await p.goto('file://'+DATEI+'?m=1');await p.waitForFunction('window.__fertig||window.__fehler',null,{timeout:90000}).catch(()=>f.push('timeout'));
 console.log('Ladefehler',await p.evaluate('window.__fehler||null'));
 const mp=B.werk.mauer.p.map(q=>[q[0]*3,q[1]*3]), tor=B.werk.mauer.tor;
 // F6: 200 Stellen gleichmäßig entlang der Mauer; je Stelle eine Linie von 2 m außen bis 2 m innen in Schritten von 10 cm
 const L=[];let ges=0;for(let i=1;i<mp.length;i++){const l=Math.hypot(mp[i][0]-mp[i-1][0],mp[i][1]-mp[i-1][1]);L.push(l);ges+=l}
 const st=[];for(let k=0;k<200;k++){let s=(k+.5)/200*ges,i=0;while(s>L[i]){s-=L[i];i++}const a=mp[i],c=mp[i+1],dx=(c[0]-a[0])/L[i],dz=(c[1]-a[1])/L[i];st.push([a[0]+dx*s,a[1]+dz*s,-dz,dx])}
 const r6=await p.evaluate(st=>{let durch=0;const bsp=[];for(const[x,z,nx,nz]of st){let zu=false;for(let o=-2;o<=2.001;o+=.1)if(!__frei(x+nx*o,z+nz*o,.38)){zu=true;break}if(!zu){durch++;bsp.push([+(x/3).toFixed(1),+(z/3).toFixed(1)])}}return{proben:st.length,durch,bsp:bsp.slice(0,5)}},st);
 const tx=tor.x*3,tz=tor.y*3;
 const rt=await p.evaluate(([tx,tz])=>{let zu=0,n=0;for(let q=-4;q<=4.001;q+=1)for(let o=-6;o<=6.001;o+=.25){n++;if(!__frei(tx+q,tz+o,.38))zu++}return{punkte:n,zu}},[tx,tz]);
 // Kartenrunde 3: Parks neben dem Grundstück sind offen – von der Straße (Gehweg) bis zur Mitte des Parks kein Hindernis
 const PK=B.orte.filter(o=>o.n==='Westpark'||o.n==='Ostpark').map(o=>{const xs=o.p.map(q=>q[0]),ys=o.p.map(q=>q[1]);return{n:o.n,x0:Math.min(...xs),x1:Math.max(...xs),y:(Math.min(...ys)+Math.max(...ys))/2}});
 const rp=await p.evaluate(PK=>PK.map(k=>{const vonW=k.n==='Westpark';const a=vonW?k.x0-2.5:k.x1+2.5,b=(k.x0+k.x1)/2;let zu=0,n=0;for(let x=Math.min(a,b);x<=Math.max(a,b);x+=.1){n++;if(!__frei(x*3,k.y*3,.38))zu++}return{n:k.n,proben:n,zu}}),PK);
 console.log('F6 Mauer',JSON.stringify(r6),'Tor',JSON.stringify(rt),'Parks offen',JSON.stringify(rp));
 // F7: Sprungpunkt und Name je Sonderbau und Station
 const soll=B.sonderbauten.map(s=>s.n).concat(B.bahn.bhf.map(s=>'Hochbahn '+s.n)).concat(['Fernbahnhof Ostkreuz','Rathaus']);
 const r7=await p.evaluate(soll=>{const o=D.orte,nm=D.namen,aus=[];for(const n of soll){const i=o.findIndex(q=>q.n===n||q.n.startsWith(n+' '));const name=nm.some(q=>q[0].startsWith(n));let frei=null;if(i>=0)frei=__frei(o[i].x,o[i].z,.38);if(!(name&&(i>=0?frei:true))||(i<0&&n!=='Fernbahnhof Ostkreuz'))aus.push([n,i,name,frei])}return{soll:soll.length,fehlt:aus,namen:nm.length,orte:o.length}},soll);
 console.log('F7',JSON.stringify(r7));
 // Körper stellen kein Fahrbahn-, Gehweg- oder Brückenfeld zu? (macht welt-felder-autolauf für alle Felder; hier nur die Zahl der neuen Körper)
 console.log('Körper',JSON.stringify(await p.evaluate(()=>{const z={};for(const h of D.haus){const a=D.arten[h.a];if(['mauer','pfeiler','bahnsteig','stationsdach','wartehaus','telefon'].includes(a))z[a]=(z[a]||0)+1}return z})));
 // Standbilder
 await p.addStyleTag({content:'#hilfe,#dev,#kopf,#ort{opacity:0}'});
 const bild=async(n,x,z,g,ne,namen)=>{await p.evaluate(([x,z,g,ne,namen])=>{__sicht(1);__sp.x=x;__sp.z=z;__sp.blick=g;__kam.gier=g;__kam.neig=ne;__steht(null);__namen(namen)},[x,z,g,ne,namen]);await p.waitForTimeout(1300);await p.screenshot({path:'l2_'+n+'.png'})};
 await bild('tor_aussen',tx,tz+30,0,.02,false);await bild('tor_innen',tx+8,tz-40,Math.PI,.02,false);await bild('mauer_ecke',229*3-14,292*3+10,.7,.05,false);
 const s0=B.bahn.bhf[1];const so=await p.evaluate(n=>{const o=D.orte.find(q=>q.n===n);return o},'Hochbahn '+s0.n);if(so)await bild('station',so.x,so.z,so.blick,.28,true);
 const h0=await p.evaluate(()=>{const h=D.haus.find(h=>D.arten[h.a]==='wartehaus');return h.p[0]});await bild('haltestelle',h0[0]+5,h0[1]+7,-.6,-.05,false);
 const t0=await p.evaluate(()=>{const h=D.haus.find(h=>D.arten[h.a]==='telefon');return h.p[0]});await bild('telefon',t0[0]+4,t0[1]+6,-.5,-.05,false);
 const ra=await p.evaluate(()=>D.orte.find(q=>q.n==='Rathaus'));if(ra)await bild('namen_rathaus',ra.x,ra.z,ra.blick,.2,true);
 await p.evaluate(()=>{__sicht(0);__kam.hoehe=260;__namen(true)});await p.waitForTimeout(1200);await p.screenshot({path:'l2_namen_oben.png'});
 console.log('Namen sichtbar von oben',await p.evaluate('window.__namenSichtbar'));
 const ok=r6.durch===0&&rt.zu===0&&r7.fehlt.length===0&&!f.length&&rp.every(k=>k.zu===0)&&(rp.length===0||rp.length===2);console.log('Fehler',JSON.stringify(f),ok?'BESTANDEN':'NICHT BESTANDEN');await b.close();process.exit(ok?0:1)})();
