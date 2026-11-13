/* KARTE – der neue Kern der Welt (V68, 11.11., Wunsch des Projektinhabers: „System von Grund auf neu, so komplex wie GTA 2
   und erweiterbar mit unseren Ideen").
   Vorbild ist das Kartenformat von GTA 2 (GBH Map Format 8.2): EINE Karte, in der alles steht, was die Welt weiß –
   und jedes Spielsystem fragt nur noch hier nach.

   Die Karte besteht aus SCHICHTEN. Jede Schicht ist ein kleines Modul mit einem Namen und einer Bau-Funktion:
       Karte.schicht('name', (K,L)=>daten, {nach:['andere']})
   Neue Ideen (Geruch, Lärm, Revier-Hitze, Wetterpfützen, Preise je Ecke …) kommen als neue Schicht dazu,
   ohne dass eine bestehende angefasst wird. Karte.bau(L) baut alle in Reihenfolge.

   Schichten wie in GTA 2:
     boden    je Feld die Bodenart: LUFT, STRASSE, GEHWEG, FELD            (GTA: slope_type Bits 0-1)
     sperre   je Feld: stoppt Leute/Autos (1), stoppt Kugeln (2)             (GTA: wall / bullet wall je Seite)
     pfeil    je Feld Fahrpfeile: grün = normaler Verkehr, rot = nur Eilige  (GTA: arrows)
     netz     Kreuzungen und Straßenstücke dazwischen                        (GTA: Junction List)
     zone     benannte Rechtecke: Viertel, Gang, Ampel, Bus, Bahnsteig,
              Neustart, Festnahme, Ort, Auslöser                             (GTA: Map Zones)
     licht    Lichter mit Ort, Farbe, Radius, Stärke, An/Aus/Zufall         (GTA: Lights)
     seite    je Hauswand: Bild, Wand, Kugelwand, flach                      (GTA: left/right/top/bottom je Block)
     ding     Dinge auf dem Boden                                            (GTA: Map Objects)
   Stand V68: Die Karte wird aus den bisherigen Daten errechnet (Level-Felder, Straßenlinien, Spuren, Häuser).
   Die alten Systeme laufen weiter; sie werden Stück für Stück auf die Karte umgestellt (Liste in CLAUDE.md). */
const Karte={
 LUFT:0,STRASSE:1,GEHWEG:2,FELD:3,BODEN:['Luft','Straße','Gehweg','Feld'],
 /* Pfeil-Bits wie GTA 2: grün links/rechts/hoch/runter, rot links/rechts/hoch/runter */
 GL:1,GR:2,GU:4,GD:8,RL:16,RR:32,RU:64,RD:128,
 /* Zonenarten (Nummern wie GTA 2, wo es sie dort gibt; ab 32 unsere eigenen) */
 Z:{ALLGEMEIN:0,VIERTEL:1,AMPEL:2,PFEILSTOPP:5,BAHNSTEIG:6,BUS:7,AUSLOESER:8,INFO:10,BAHN_EIN:11,BAHN_AUS:12,BAHN_HALT:13,GANG:14,ORT:15,NEUSTART:16,FESTNAHME:20},
 ZNAME:{0:'Allgemein',1:'Viertel',2:'Ampel',5:'Pfeilstopp',6:'Bahnsteig',7:'Bus',8:'Auslöser',10:'Info',13:'Bahnhalt',14:'Gang',15:'Ort',16:'Neustart',20:'Festnahme'},
 L:null,w:0,h:0,ver:0,_s:[],
 /* --- Schichten anmelden und bauen --- */
 schicht(k,bau,o){const i=this._s.findIndex(s=>s.k===k),s={k,bau,nach:(o&&o.nach)||[]};if(i>=0)this._s[i]=s;else this._s.push(s);return this},
 bau(L){this.L=L;this.w=L.w;this.h=L.h;this.ver++;this._aus=[];this._in=new Set();
  const fertig=new Set(),offen=this._s.slice();let n=0;
  while(offen.length&&n++<200){const s=offen.shift();if(s.nach.some(k=>!fertig.has(k)&&this._s.some(q=>q.k===k))){offen.push(s);continue}
   try{this[s.k]=s.bau(this,L)}catch(e){console.error('Karte: Schicht '+s.k,e);this[s.k]=null}fertig.add(s.k)}
  return this},
 /* --- Abfragen --- */
 i(x,y){return floor(y)*this.w+floor(x)},
 drin(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h},
 bodenBei(x,y){return this.boden&&this.drin(x,y)?this.boden[this.i(x,y)]:0},
 pfeilBei(x,y){return this.pfeil&&this.drin(x,y)?this.pfeil[this.i(x,y)]:0},
 sperrt(x,y){return !this.drin(x,y)||!!(this.sperre[this.i(x,y)]&1)},
 kugelSperrt(x,y){return !this.drin(x,y)||!!(this.sperre[this.i(x,y)]&2)},
 /* alles über ein Feld auf einmal – für Werkzeuge und zum Nachschauen */
 feld(x,y){if(!this.drin(x,y))return null;const i=this.i(x,y),p=this.pfeil[i];
  return{x:floor(x),y:floor(y),boden:this.boden[i],bodenName:this.BODEN[this.boden[i]],art:this.L.t[i],hoehe:this.L.ht[i],wand:!!(this.sperre[i]&1),kugelwand:!!(this.sperre[i]&2),
   gruen:p&15,rot:p>>4,zonen:this.zonenBei(x,y)}},
 /* Zonen an einem Punkt, kleinste zuerst (wie GTA 2: die kleinere Zone gewinnt) */
 zonenBei(x,y,typ){const o=[];if(!this.zone)return o;for(const z of this.zone)if((typ===undefined||z.typ===typ)&&x>=z.x&&y>=z.y&&x<z.x+z.w&&y<z.y+z.h)o.push(z);return o},
 zoneBei(x,y,typ){return this.zonenBei(x,y,typ)[0]||null},
 zonen(typ){return this.zone?this.zone.filter(z=>z.typ===typ):[]},
 /* nächste Zone einer Art (Neustart nach Tod, Wache nach Festnahme …) */
 naechste(x,y,typ){let b=null,bd=1e9;for(const z of this.zonen(typ)){const d=hypot(z.x+z.w/2-x,z.y+z.h/2-y);if(d<bd){bd=d;b=z}}return b},
 /* Ortsname wie in GTA 2: „Ort, Viertel" */
 ortsname(x,y){const o=this.zoneBei(x,y,this.Z.ORT),v=this.zoneBei(x,y,this.Z.VIERTEL);return[o&&o.name,v&&v.name].filter(Boolean).join(', ')},
 zoneDazu(typ,x,y,w,h,name,mehr){const z=Object.assign({typ,x,y,w,h,name:name||''},mehr||{});this.zone.push(z);this.zone.sort((a,b)=>a.w*a.h-b.w*b.h);return z},
 /* Auslöser: Fläche mit Namen; fn läuft, wenn der Spieler sie betritt (für Missionen und Ereignisse) */
 ausloeser(name,x,y,w,h,fn,o){const z=this.zoneDazu(this.Z.AUSLOESER,x,y,w,h,name,{fn,einmal:!!(o&&o.einmal)});return z},
 tick(p){if(!p||!this.zone)return;const jetzt=new Set();
  for(const z of this.zone){if(z.typ!==this.Z.AUSLOESER||z.aus)continue;if(p.x>=z.x&&p.y>=z.y&&p.x<z.x+z.w&&p.y<z.y+z.h){jetzt.add(z);
   if(!this._in.has(z)){if(z.einmal)z.aus=true;try{z.fn&&z.fn(z,p)}catch(e){console.error('Karte: Auslöser '+z.name,e)}}}}
  this._in=jetzt},
 /* Licht: wie hell brennt es gerade (0..1)? An-/Aus-Zeit mit Zufall wie in GTA 2, fest je Licht */
 lichtAn(l,t){if(!l.an)return 1;const z=l.zufall||0,per=l.an+l.aus+z;let u=(t*30+l.saat)%per;return u<l.an+z*.5?1:0},
 /* Lichter in der Nähe */
 lichterBei(x,y,r){const o=[];if(!this.licht)return o;for(const l of this.licht)if(abs(l.x-x)<r+l.r&&abs(l.y-y)<r+l.r)o.push(l);return o},
 /* Wände eines Hauses */
 seitenVon(haus){return this.seite?this.seite.filter(s=>s.haus===haus):[]},
 /* Kurzbericht */
 bericht(){const c=[0,0,0,0];for(const b of this.boden)c[b]++;let gp=0,rp=0;for(const p of this.pfeil){if(p&15)gp++;if(p>>4)rp++}
  const zz={};for(const z of this.zone){const n=this.ZNAME[z.typ]||z.typ;zz[n]=(zz[n]||0)+1}
  return{felder:this.w*this.h,boden:{luft:c[0],strasse:c[1],gehweg:c[2],feld:c[3]},pfeile:{gruen:gp,rot:rp},kreuzungen:this.netz.knoten.length,stuecke:this.netz.stueck.length,zonen:zz,lichter:this.licht.length,seiten:this.seite.length,dinge:this.ding.length,schichten:this._s.map(s=>s.k)}}};

/* ---------- Schicht: Boden ---------- */
Karte.schicht('boden',(K,L)=>{const B=new Uint8Array(L.w*L.h);
 for(let i=0;i<B.length;i++){const t=L.t[i];
  B[i]=(t===T.ROAD||t===T.BRIDGE||(t>=T.RAMPN&&t<=T.RAMPW))?K.STRASSE:(t===T.WALK||t===T.HOF)?K.GEHWEG:(t===T.GRASS||t===T.SAND||t===T.PAPER)?K.FELD:K.LUFT}
 return B});

/* ---------- Schicht: Sperre (Wand / Kugelwand) ----------
   Haus und Baum stoppen alles. Zaun stoppt Leute und Autos, aber keine Kugeln. Wasser stoppt niemanden (man ertrinkt). */
Karte.schicht('sperre',(K,L)=>{const S=new Uint8Array(L.w*L.h);
 for(let i=0;i<S.length;i++){const t=L.t[i];S[i]=t===T.BUILD||t===T.TREE?3:t===T.FENCE?1:0}
 return S});

/* ---------- Schicht: Netz (Kreuzungen und Straßenstücke) ---------- */
Karte.schicht('netz',(K,L)=>{const N={knoten:[],stueck:[]},V=L.kiez&&L.kiez.vec;if(!V||!V.edges)return N;
 const M=new Map(),key=q=>round(q[0]*2)+','+round(q[1]*2);
 const kn=q=>{const k=key(q);let o=M.get(k);if(!o){o={id:N.knoten.length,x:q[0],y:q[1],w:0,arme:[]};M.set(k,o);N.knoten.push(o)}return o};
 V.edges.forEach((e,i)=>{const a=kn(e.p[0]),b=kn(e.p[e.p.length-1]);let len=0;for(let j=1;j<e.p.length;j++)len+=hypot(e.p[j][0]-e.p[j-1][0],e.p[j][1]-e.p[j-1][1]);
  const s={id:i,a:a.id,b:b.id,w:e.w,sw:e.sw||0,p:e.p,len};N.stueck.push(s);a.arme.push(i);b.arme.push(i);a.w=max(a.w,e.w);b.w=max(b.w,e.w)});
 for(const k of N.knoten){k.n=k.arme.length;k.art=k.n>=4?'kreuzung':k.n===3?'einmuendung':k.n===2?'knick':'ende';k.ampel=false;
  k.breit=k.arme.filter(i=>N.stueck[i].w>=4.5).length;k.rang=(k.w>=6?10:0)+k.n*2+k.breit}
 /* Ampeln nur an den wichtigen Kreuzungen (Hauptstraße oder mehrere breite Arme), und wie in GTA 2 nie dicht beieinander */
 const kand=N.knoten.filter(k=>k.n>=3&&K.drin(k.x,k.y)&&(k.w>=6?k.breit>=3||k.n>=4:k.n>=4&&k.breit>=3)).sort((a,b)=>b.rang-a.rang),gesetzt=[];
 for(const k of kand){if(gesetzt.some(q=>hypot(q.x-k.x,q.y-k.y)<24))continue;k.ampel=true;gesetzt.push(k)}
 /* V82: Sagt die Karte selbst, wie jeder Knoten geregelt ist (netz.regeln_gelten, ab Karte 2), dann gilt die Karte – das Spiel rät nicht mehr.
    Vorher setzte das Spiel auf Karte 2 an 88 Knoten eine Ampel, auch an Wohnstraßen-Kreuzungen. Grünzeit je Achse kommt ebenfalls aus der Karte. */
 const MN=L.kiez&&L.kiez.netz;if(MN&&MN.regeln_gelten&&MN.knoten)for(const k of N.knoten){let m=null,bd=1.2;for(const q of MN.knoten){const d=hypot(q.x-k.x,q.y-k.y);if(d<bd){bd=d;m=q}}
  k.ampel=!!(m&&m.regel==='ampel');k.regel=m?m.regel:null;if(m&&m.gruen)k.gruen=m.gruen}
 return N});

/* ---------- Schicht: Pfeile ----------
   Grün: aus dem Spurennetz des Verkehrs – in jedes Feld, durch das eine Spur läuft, kommt die Fahrtrichtung.
   Rot: Schleichwege nur für Eilige (Polizei, Verfolger, Missionsautos): die Parkwege, in beide Richtungen. */
Karte.schicht('pfeil',(K,L)=>{const P=new Uint8Array(L.w*L.h);
 const setz=(x,y,dx,dy,rot)=>{if(!K.drin(x,y))return;let b=abs(dx)>=abs(dy)?(dx<0?K.GL:K.GR):(dy<0?K.GU:K.GD);P[K.i(x,y)]|=rot?b<<4:b};
 const linie=(ax,ay,bx,by,rot,beide)=>{const d=hypot(bx-ax,by-ay),n=max(1,ceil(d*2));for(let j=0;j<=n;j++){const u=j/n,x=ax+(bx-ax)*u,y=ay+(by-ay)*u;
  if(rot&&K.boden[K.i(x,y)]===K.LUFT)continue;setz(x,y,bx-ax,by-ay,rot);if(beide)setz(x,y,ax-bx,ay-by,rot)}};
 const W=typeof World!=='undefined'&&World.lanes;
 if(W&&W.map)for(const n of W.map.values()){const p=n.p||n;for(const e of n.nx||[]){const m=W.map.get(e.to);if(!m)continue;const q=m.p||m;if(hypot(q.x-p.x,q.y-p.y)<12)linie(p.x,p.y,q.x,q.y,false)}}
 const V=L.kiez&&L.kiez.vec;if(V&&V.wege)for(const w of V.wege)for(let j=1;j<w.length;j++)linie(w[j-1][0],w[j-1][1],w[j][0],w[j][1],true,true);
 return P},{nach:['boden']});

/* ---------- Schicht: Zonen ---------- */
Karte.schicht('zone',(K,L)=>{const Z=[],add=(typ,x,y,w,h,name,mehr)=>Z.push(Object.assign({typ,x,y,w,h,name:name||''},mehr||{}));
 /* Viertel: Rahmen um alle Felder eines Viertels (genaue Zugehörigkeit bleibt je Feld in L.dist) */
 if(L.dist&&L.dz&&L.dz.list){const bb=L.dz.list.map(()=>[1e9,1e9,-1,-1]);
  for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const v=L.dist[y*L.w+x];if(v===255||!bb[v])continue;const b=bb[v];if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x>b[2])b[2]=x;if(y>b[3])b[3]=y}
  bb.forEach((b,v)=>{if(b[2]<0)return;const d=L.dz.list[v],def=typeof VK!=='undefined'&&VK[d.k];add(K.Z.VIERTEL,b[0],b[1],b[2]-b[0]+1,b[3]-b[1]+1,d.n||(def&&def.name)||d.k,{viertel:v,k:d.k,genau:(x,y)=>L.dist[floor(y)*L.w+floor(x)]===v})})}
 /* Gang: je Block mit Besitzer der Rahmen des Blocks */
 const BL=typeof World!=='undefined'&&World.blocks;
 if(BL)for(const b of BL.list||BL){if(b.owner===undefined||b.owner===null||b.owner<0||!b.tiles)continue;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const c of b.tiles){const x=c%L.w,y=(c/L.w)|0;if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}
  add(K.Z.GANG,x0,y0,x1-x0+1,y1-y0+1,(GANGS[b.owner]&&GANGS[b.owner].name)||'Gang',{gang:b.owner,block:b})}
 /* Ampel: große Kreuzungen */
 for(const k of K.netz.knoten)if(k.ampel){const r=k.w/2+1;add(K.Z.AMPEL,k.x-r,k.y-r,r*2,r*2,'Ampel '+k.id,{knoten:k.id})}
 /* Dinge aus der Karte: Bus, Läden (Ort), Klinik (Neustart), Wache (Festnahme) */
 for(const o of L.obj||[]){
  if(o.k==='bus')add(K.Z.BUS,o.x-1,o.y-1,3,3,o.n||o.name||'Haltestelle',{ding:o});
  if(o.k==='shop'){const d=typeof SHOPS!=='undefined'&&SHOPS[o.s];add(K.Z.ORT,o.x-2,o.y-2,5,5,(d&&d.name)||o.s,{laden:o.s,ding:o});
   if(o.s==='klinik')add(K.Z.NEUSTART,o.x,o.y,1,1,'Klinik',{ding:o});
   if(o.s==='wache')add(K.Z.FESTNAHME,o.x,o.y,1,1,'Wache',{ding:o})}}
 if(L.spawn)add(K.Z.NEUSTART,floor(L.spawn.x),floor(L.spawn.y),1,1,'Start');
 /* Hochbahn: Bahnsteige und Haltepunkte */
 const R=L.kiez&&L.kiez.rail;if(R&&R.bhf)R.bhf.forEach((b,i)=>{add(K.Z.BAHNSTEIG,b[0]-4,b[1]-3,8,6,'KIEZ'+i,{linie:'KIEZ'});add(K.Z.BAHN_HALT,b[0]-.5,b[1]-.5,1,1,'KIEZ'+i,{linie:'KIEZ'})});
 /* Der Block: Bahnhöfe der Hochbahn (Bahnsteig, Bremspunkt, Haltepunkt, Beschleunigungspunkt wie in GTA 2) und benannte Orte */
 const BN=L.kiez&&L.kiez.bahn;if(BN)BN.bhf.forEach((b,i)=>{const n='BLOCK'+i;add(K.Z.BAHNSTEIG,b.x-5,b.y-5,10,10,b.n,{linie:'BLOCK',nr:i});add(K.Z.BAHN_HALT,b.x-.5,b.y-.5,1,1,n+'st',{linie:'BLOCK',nr:i});
  add(K.Z.BAHN_EIN,b.x-b.tx*14-.5,b.y-b.ty*14-.5,1,1,n+'en',{linie:'BLOCK',nr:i});add(K.Z.BAHN_AUS,b.x+b.tx*14-.5,b.y+b.ty*14-.5,1,1,n+'ex',{linie:'BLOCK',nr:i})});
 for(const o of(L.kiez&&L.kiez.orte)||[]){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of o.p){a=min(a,q[0]);b=min(b,q[1]);c=max(c,q[0]);d=max(d,q[1])}add(K.Z.ORT,a,b,c-a,d-b,o.n,{platz:true})}
 Z.sort((a,b)=>a.w*a.h-b.w*b.h);return Z},{nach:['netz']});

/* ---------- Schicht: Lichter ---------- */
Karte.schicht('licht',(K,L)=>{const O=[],hash=(x,y)=>((Math.imul(floor(x*7)+13,73856093)^Math.imul(floor(y*7)+7,19349663))>>>0);
 const add=(x,y,z,r,farbe,staerke,mehr)=>{const l=Object.assign({x,y,z,r:min(8,r),farbe,staerke,an:0,aus:0,zufall:0,saat:hash(x,y)%997},mehr||{});O.push(l);return l};
 const P=typeof World!=='undefined'&&World.props;
 if(P&&P.all)for(const q of P.all){
  if(q.k==='lamp'){const h=hash(q.x,q.y)%100;add(q.x,q.y,2.1,5,'#ffd9a0',200,h<7?{an:40,aus:6,zufall:60,art:'laterne',kaputt:true}:{art:'laterne'})}
  else if(q.k==='ampel')add(q.x,q.y,1.6,1.6,'#ff5040',120,{art:'ampel'})}
 for(const o of L.obj||[]){if(o.k==='shop'){const d=typeof SHOPS!=='undefined'&&SHOPS[o.s],h=hash(o.x,o.y)%100;add(o.x+.5,o.y+.5,1.4,3.5,(d&&d.col)||'#ffe0a0',170,h<25?{an:90,aus:4,zufall:40,art:'laden'}:{art:'laden'})}
  else if(o.k==='phone')add(o.x+.5,o.y+.5,1.5,1.8,'#bfe0ff',90,{art:'telefon'})}
 return O});

/* ---------- Schicht: Seiten (jede Hauswand einzeln) ----------
   wand: stoppt Leute und Autos · kugel: stoppt Kugeln · flach: dünne Fläche, von beiden Seiten sichtbar (Zaun, Gitter, Plakatwand)
   bild: Name des Teils aus dem Baukasten (null = der Baukasten wählt selbst) · flip: gespiegelt */
Karte.schicht('seite',(K,L)=>{const O=[],H=L.kiez&&L.kiez.haus;if(!H)return O;
 H.forEach((h,id)=>{const p=h.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];
  O.push({haus:id,i,ax:a[0],ay:a[1],bx:b[0],by:b[1],len:hypot(b[0]-a[0],b[1]-a[1]),stock:h.h,bild:null,flip:false,wand:true,kugel:true,flach:false,brand:!!(h.w&&h.w[i])})}});
 return O});

/* ---------- Schicht: Dinge ---------- */
Karte.schicht('ding',(K,L)=>(L.obj||[]).map(o=>({art:o.k,x:o.x+.5,y:o.y+.5,dreh:0,quelle:o})));

/* ---------- Kartenansicht zum Prüfen: ?karte in der Adresse oder Karte.sicht=true ----------
   Zeigt über dem Spiel: Bodenart (Farbe), Pfeile (grün/rot), Zonen (Rahmen mit Namen), Lichter (Kreise), Kreuzungen. */
Karte.sicht=/[?&]karte/.test(location.search);
Karte.FARBE=['rgba(0,0,0,.34)','rgba(60,90,255,.3)','rgba(255,210,60,.3)','rgba(60,200,90,.3)'];
Karte.ZFARBE={1:'#ffffff',2:'#ff3b30',6:'#b06cff',7:'#ffb400',8:'#00e5ff',13:'#b06cff',14:'#ff2f78',15:'#35d0ff',16:'#39e75f',20:'#ff8a00'};
Karte.zeig=function(g,cx,cy,rx,ry){if(!this.sicht||!this.boden)return;const K=this,x0=max(0,floor(cx-rx)),x1=min(K.w-1,ceil(cx+rx)),y0=max(0,floor(cy-ry)),y1=min(K.h-1,ceil(cy+ry));
 g.save();
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*K.w+x;g.fillStyle=K.FARBE[K.boden[i]];g.fillRect(x,y,1.02,1.02);
  if(K.sperre[i]===1){g.fillStyle='rgba(255,120,0,.5)';g.fillRect(x+.3,y+.3,.4,.4)}}
 const pf=(x,y,dx,dy,c)=>{const mx=x+.5,my=y+.5,l=.3;g.strokeStyle=g.fillStyle=c;g.lineWidth=.07;g.beginPath();g.moveTo(mx-dx*l,my-dy*l);g.lineTo(mx+dx*l,my+dy*l);g.stroke();
  g.beginPath();g.moveTo(mx+dx*(l+.14),my+dy*(l+.14));g.lineTo(mx+dx*l-dy*.14,my+dy*l+dx*.14);g.lineTo(mx+dx*l+dy*.14,my+dy*l-dx*.14);g.fill()};
 const R=[[K.GL,-1,0],[K.GR,1,0],[K.GU,0,-1],[K.GD,0,1]];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const p=K.pfeil[y*K.w+x];if(!p)continue;for(const[b,dx,dy]of R){if(p&b)pf(x,y,dx,dy,'#19e04a');if(p&(b<<4))pf(x,y,dx,dy,'#ff3b30')}}
 for(const s of K.netz.stueck){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.08;g.setLineDash([.4,.3]);g.beginPath();s.p.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}g.setLineDash([]);
 for(const k of K.netz.knoten){if(k.x<x0-2||k.x>x1+2||k.y<y0-2||k.y>y1+2)continue;g.fillStyle=k.ampel?'#ff3b30':'#fff';g.strokeStyle='#000';g.lineWidth=.06;g.beginPath();g.arc(k.x,k.y,.32,0,TAU);g.fill();g.stroke()}
 for(const l of K.licht){if(l.x<x0-8||l.x>x1+8||l.y<y0-8||l.y>y1+8)continue;const an=K.lichtAn(l,World.t);g.strokeStyle=l.farbe;g.globalAlpha=an?.9:.25;g.lineWidth=.06;g.beginPath();g.arc(l.x,l.y,l.r*.5,0,TAU);g.stroke();
  g.fillStyle=l.farbe;g.beginPath();g.arc(l.x,l.y,l.an?.22:.14,0,TAU);g.fill()}g.globalAlpha=1;
 g.font='bold 22px sans-serif';g.textBaseline='top';
 for(const z of K.zone){if(z.typ===K.Z.VIERTEL||z.x>x1||z.y>y1||z.x+z.w<x0||z.y+z.h<y0)continue;const c=K.ZFARBE[z.typ]||'#fff';g.strokeStyle=c;g.lineWidth=.09;g.strokeRect(z.x,z.y,z.w,z.h);
  const t=(K.ZNAME[z.typ]||'')+(z.name&&z.name!==K.ZNAME[z.typ]?': '+z.name:'');g.save();g.translate(z.x+.12,z.y+.1);g.scale(.025,.025);g.lineWidth=5;g.strokeStyle='#000';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore()}
 g.restore()};
