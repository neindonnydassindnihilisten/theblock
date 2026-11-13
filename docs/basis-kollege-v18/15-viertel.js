/* Viertel: Stadtteile mit eigener Bebauung und Schicht (arm bis reich) */
/* Namen sind Arbeitstitel und warten auf die Tabelle des Projektinhabers. */
const SCHICHT=['arm','einfach','wohlhabend','reich'];
const CITY_V=3;   /* Stadtversion im Spielstand: alte Stände (ohne Viertel) passen nicht mehr zu den Blöcken */
/* Je Schicht: Kaufpreis, Miete (arm bringt im Verhältnis mehr), Wiederverkauf (reich verliert weniger), Block-Einnahmen, Polizei (Ausrückzeit, Streifen), Ware (Preis, Ablehnung), Beute */
const KLASSE=[
 {preis:.5,miete:.68,verkauf:.5,einn:40,copT:1.5,streife:.02,ware:.7,nein:.15,beute:.6,civ:6},
 {preis:.85,miete:.95,verkauf:.6,einn:60,copT:1.15,streife:.04,ware:.95,nein:.22,beute:.9,civ:10},
 {preis:1.5,miete:1.4,verkauf:.7,einn:85,copT:.85,streife:.08,ware:1.25,nein:.3,beute:1.4,civ:16},
 {preis:2.6,miete:2.2,verkauf:.8,einn:120,copT:.6,streife:.12,ware:1.7,nein:.4,beute:2.2,civ:28}];
/* Viertel-Arten
   fills: Bebauung je Block, st: Hausstile, hi: Stockwerke, jog: versetzte Kreuzungen, gasse: Chance auf eine Nebenstraße,
   merge: Chance, zwei Blöcke zusammenzulegen, cars/civ: wer unterwegs ist, pave: Gehweg-Look */
const VK={
 china:{name:'Chinatown',cls:1,col:'#d6402b',fills:['asia','asia','dense','hof'],st:[8],hi:[2,4],jog:5,gasse:.6,
  cars:{moped:4,van:3,kritz:2,taxi:2,klammer:1},civ:{oma:2,anzug:1,jogger:1,bboy:1,flygirl:1,hund:1,skater:1},pave:'china'},
 altstadt:{name:'Altstadt',cls:1,col:'#b0703a',fills:['hof','hof','dense','court','plaza'],st:[3,4],hi:[2,4],jog:7,gasse:.5,merge:.12,
  cars:{kritz:3,klammer:3,taxi:2,van:1,moped:2},civ:{oma:3,jogger:1,bboy:1,flygirl:1,hund:2,anzug:1},pave:'alt'},
 kiez:{name:'Kiez',cls:1,col:'#c42bd6',fills:['hof','asia','dense','plaza','lot'],st:[0,1,2],hi:[2,4],jog:5,gasse:.4,
  cars:{kritz:3,klammer:2,taxi:3,moped:3,van:1},civ:{bboy:3,flygirl:3,skater:2,hund:1,jogger:1},pave:'kiez'},
 city:{name:'Innenstadt',cls:2,col:'#2a78d6',fills:['tower','tower','plaza','city'],st:[11,11,0],hi:[4,7],merge:.3,
  cars:{limo:3,taxi:4,sport:2,kritz:2,bus:1,van:1},civ:{anzug:5,jogger:1,flygirl:1,oma:1,skater:1},pave:'city'},
 villen:{name:'Villenviertel',cls:3,col:'#3f9d4a',fills:['villa','villa','villa','park'],st:[9],hi:[1,2],merge:.45,
  cars:{sport:4,limo:4,kritz:1},civ:{anzug:3,oma:3,jogger:4,hund:2},pave:'villa'},
 uptown:{name:'Uptown',cls:2,col:'#2f6fb0',gang:0,gp:.64,fills:['city','hof','court','tower','plaza'],st:[0,1,2],hi:[3,5],
  cars:{limo:2,sport:2,kritz:2,taxi:2,klammer:1},civ:{anzug:2,flygirl:2,bboy:2,jogger:1,oma:1}},
 yard:{name:'Yard',cls:1,col:'#2f9112',gang:1,fills:['suburb','suburb','court','sport','park','hof'],st:[3,4,0],hi:[2,3],
  cars:{kritz:3,klammer:3,van:2,moped:1,taxi:1},civ:{bboy:2,flygirl:2,hund:2,skater:2,oma:1,jogger:1}},
 hafen:{name:'Hafen',cls:0,col:'#d9773f',gang:2,gp:.97,fills:['docks','docks','lot','hof','works'],st:[5,0],hi:[2,3],merge:.1,
  cars:{truck:4,van:3,kritz:2,klammer:2},civ:{hund:2,bboy:1,skater:1,jogger:1,oma:1},pave:'hafen'},
 platte:{name:'Plattenbau',cls:0,col:'#7d8796',fills:['platte','platte','platte','lot','sport'],st:[10],hi:[5,6],
  cars:{kritz:4,klammer:4,moped:3,van:1},civ:{hund:3,bboy:2,flygirl:2,skater:2,oma:2},pave:'platte'},
 industrie:{name:'Industriegebiet',cls:0,col:'#8a6a42',fills:['works','works','docks','lot'],st:[5],hi:[2,3],merge:.4,
  cars:{truck:5,van:3,kritz:1},civ:{hund:1,jogger:1,bboy:1},pave:'hafen'}};
/* Kerne der Beton City (relativ zur Karte, w: je größer, desto kleiner das Viertel) */
const CITY_DIST=[
 {k:'villen',x:.5,y:.06,w:1.1},{k:'uptown',x:.18,y:.22,w:1.12},{k:'yard',x:.82,y:.22,w:1.08},{k:'city',x:.5,y:.36,w:.8},
 {k:'china',x:.06,y:.5,w:1.2},{k:'altstadt',x:.32,y:.53,w:1.05},{k:'kiez',x:.66,y:.53,w:1.05},{k:'platte',x:.94,y:.5,w:1.2},
 {k:'platte',x:.1,y:.87,w:1,n:'Plattenbau Süd'},{k:'hafen',x:.42,y:.86,w:.78},{k:'industrie',x:.82,y:.86,w:1}];
const Viertel={
 /* Tile -> Viertel; die Karte L.dz kommt aus dem Stadtgenerator oder dem Level-Code */
 build(L){const z=L.dz;L.dist=null;if(!z||!Array.isArray(z.list)||!z.list.length)return;
  const m=new Uint8Array(L.w*L.h).fill(255),xs=z.xs,ys=z.ys,rows=ys.length-1,cols=xs.length-1;
  const cy=y=>{let i=0;while(i<rows-1&&y>=ys[i+1])i++;return i},O=z.o;
  /* Spaltengrenzen je Zeile, mit den versetzten Kreuzungen (z.o) */
  const OY=z.oy;
  for(let y=0;y<L.h;y++){const r0=cy(y),bx=k=>xs[k]+(O&&O[k]&&O[k][r0]|0);let i=0;
   for(let x=0;x<L.w;x++){while(i<cols-1&&x>=bx(i+1))i++;let r=r0;
    /* waagerecht versetzte Querstrassen (z.oy) */
    if(OY&&OY[i]){if(r<rows-1&&y>=ys[r+1]+(OY[i][r+1]|0))r++;else if(r>0&&y<ys[r]+(OY[i][r]|0))r--}
    const v=(z.c[r]||[])[i];m[y*L.w+x]=v===undefined||v<0?255:v}}
  L.dist=m;
  /* Mittelpunkt je Viertel für Beschriftungen */
  const sx=new Float64Array(z.list.length),sy=new Float64Array(z.list.length),n=new Float64Array(z.list.length);
  for(let y=0;y<L.h;y+=4)for(let x=0;x<L.w;x+=4){const v=m[y*L.w+x];if(v<255&&L.t[y*L.w+x]!==T.WATER){sx[v]+=x;sy[v]+=y;n[v]++}}
  z.list.forEach((d,i)=>{d.cx=n[i]?sx[i]/n[i]:0;d.cy=n[i]?sy[i]/n[i]:0})},
 /* Viertel an einer Stelle: {i,k,name,cls,def} oder null (Level ohne Viertel) */
 at(x,y){const L=World.L;if(!L||!L.dist)return null;x=floor(x);y=floor(y);if(!L.inb(x,y))return null;const v=L.dist[y*L.w+x];if(v===255)return null;return this.info(v)},
 info(v){const L=World.L,d=L.dz.list[v];if(!d)return null;const def=VK[d.k];if(!def)return null;return{i:v,k:d.k,name:d.n||def.name,cls:def.cls,def,cx:d.cx,cy:d.cy}},
 list(){const L=World.L;return L&&L.dz&&L.dist?L.dz.list.map((d,i)=>this.info(i)).filter(Boolean):[]},
 cls(x,y){const v=this.at(x,y);return v?v.cls:1},
 k(x,y){return KLASSE[this.cls(x,y)]},
 /* gewichtete Auswahl aus {name:gewicht} */
 pickW(o,r=random){const ks=Object.keys(o);let s=0;for(const k of ks)s+=o[k];let q=r()*s;for(const k of ks){q-=o[k];if(q<=0)return k}return ks[0]},
 clean(z){if(!z||!Array.isArray(z.list)||!Array.isArray(z.xs)||!Array.isArray(z.ys)||!Array.isArray(z.c))return null;
  const list=z.list.slice(0,40).filter(d=>d&&VK[d.k]).map(d=>({k:d.k,n:typeof d.n==='string'?d.n.slice(0,30):undefined}));
  if(list.length!==z.list.length)return null;
  return{list,xs:z.xs.map(v=>v|0),ys:z.ys.map(v=>v|0),c:z.c.map(r=>Array.isArray(r)?r.map(v=>v|0):[]),o:Array.isArray(z.o)?z.o.map(r=>Array.isArray(r)?r.map(v=>clamp(v|0,-9,9)):[]):null,oy:Array.isArray(z.oy)?z.oy.map(r=>Array.isArray(r)?r.map(v=>clamp(v|0,-9,9)):[]):undefined}}
};
