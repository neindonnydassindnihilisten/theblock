/* Kiez von Hand (V56): Karte aus art/kiez/kiez.json (tools/kiez.py), Fahrspuren entlang der Straßenlinien, Hochbahn */
function genKiez(D0){
 const D=D0||KIEZ_DATA,L=new Level(D.w,D.h,D.name||'Kiez');
 const un=(r,a)=>{let i=0;for(let k=0;k<r.length;k+=2){a.fill(r[k],i,i+r[k+1]);i+=r[k+1]}};
 un(D.t,L.t);un(D.ht,L.ht);un(D.st,L.st);
 /* Sammelobjekte aus (V57, Entscheidung des Projektinhabers): die 60 Fundsachen und die 14 seltenen Platten
    liegen nicht mehr herum. Läden, Telefone und Haltestellen bleiben – das ist Spiel, keine Deko.
    Wieder anschalten: 'pick' bzw. 'heft' aus RAUS nehmen. */
 const RAUS={pick:1, heft:1};
 L.obj=D.obj.filter(o=>!RAUS[o.k]).map(o=>({...o}));L.spawn={x:D.spawn[0]+.5,y:D.spawn[1]+.5};L.own=(D.own||[]).map(o=>o.slice());
 L.stree=new Set(D.stree);
 /* Bäume raus (V57, Wunsch des Projektinhabers: „die Bäume sind noch da, die müssen auch weg").
    Ein Baum ist ein eigenes Feld, das vorher Gehweg, Hof oder Wiese war. Statt ihn nur nicht zu zeichnen
    (dann stünde man weiter an einer unsichtbaren Wand), bekommt das Feld seinen Untergrund zurück:
    Straßenbäume standen im Gehweg, alle anderen nehmen den häufigsten Untergrund ringsum.
    Wieder anschalten: BAEUME auf true. */
 const BAEUME=false;
 if(!BAEUME){let n=0;
  for(let i=0;i<L.t.length;i++){if(L.t[i]!==T.TREE)continue;n++;L.ht[i]=0;
   if(L.stree.has(i)){L.t[i]=T.WALK;continue}
   const x=i%L.w,y=(i/L.w)|0,z={};
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const q=x+a,r=y+b;
    if(q<0||r<0||q>=L.w||r>=L.h)continue;const u=L.t[r*L.w+q];
    if(u===T.HOF||u===T.GRASS||u===T.WALK||u===T.SAND)z[u]=(z[u]||0)+1}
   let bst=T.GRASS,bc=-1;for(const k in z)if(z[k]>bc){bc=z[k];bst=+k}
   L.t[i]=bst}
  L.stree=new Set();if(n)L.baeumeWeg=n}
 L.dz=D.viertel?{list:D.viertel.list.map(v=>({k:v.k,n:v.n,art:v.art})),xs:D.viertel.xs,ys:D.viertel.ys,c:D.viertel.c,o:D.viertel.xs.map(()=>D.viertel.ys.map(()=>0))}:{list:[{k:'kiez'}],xs:[0,D.w],ys:[0,D.h],c:[[0]]};
 L.kiez={lanes:D.lanes,rail:D.rail,vec:D.vec,haus:D.haus||[],pm:new Uint8Array(D.w*D.h),bahn:D.bahn||null,wasser:D.wasser||null,orte:D.orte||null,netz:D.netz||null,gebaeude:D.gebaeude||null,ecken:D.ecken||null,massstab:D.massstab||0};if(D.pm)un(D.pm,L.kiez.pm);
 for(const h of L.kiez.haus){let a=1e9,b=1e9,c=-1e9,d=-1e9,sx=0,sy=0;for(const q of h.p){a=min(a,q[0]);b=min(b,q[1]);c=max(c,q[0]);d=max(d,q[1]);sx+=q[0];sy+=q[1]}h.bb=[a,b,c,d];h.c=[sx/h.p.length,sy/h.p.length]}
 Fest.bau(L);
 return L}

/* Was gezeichnet wird, ist auch fest (10.11., Entscheidung des Projektinhabers nach „B ist der richtige Weg"):
   Vorher gab es zwei Wahrheiten – die Haus-Polygone fürs Zeichnen und ihre Rasterung in Kästchen für die
   Kollision. Die wichen um 12,7 % der Hausfläche voneinander ab: 760 Felder gezeichnet aber begehbar
   (man lief ins Haus), 645 Felder fest aber nicht gezeichnet (unsichtbare Wand). Weil 97 % der Eckpunkte
   auf Kommazahlen liegen, kann keine Rasterung das je treffen. Deshalb entscheidet jetzt das Polygon.
   Die Kästchen bleiben für alles Grobe (Wegfindung, Bodenart, Ego-Sicht) – nur nicht mehr für „ist das fest".
   Index: je Feld die Häuser, die es berühren; eine Abfrage prüft so ein bis drei Polygone statt 262. */
const Fest={L:null,gr:null,w:0,h:0,
 bau(L){this.L=L;this.w=L.w;this.h=L.h;const g=this.gr=new Array(L.w*L.h);
  L.kiez.haus.forEach((hs,i)=>{const b=hs.bb,x0=max(0,floor(b[0])),y0=max(0,floor(b[1])),x1=min(L.w-1,floor(b[2])),y1=min(L.h-1,floor(b[3]));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=y*L.w+x;(g[k]||(g[k]=[])).push(i)}})},
 /* Häuser, die das Feld um (x,y) berühren – mit Spielraum r in Feldern */
 nah(x,y,r){const g=this.gr;if(!g)return null;const x0=max(0,floor(x-r)),y0=max(0,floor(y-r)),x1=min(this.w-1,floor(x+r)),y1=min(this.h-1,floor(y+r));
  if(x0===x1&&y0===y1)return g[y0*this.w+x0]||null;
  let out=null;for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){const L2=g[b*this.w+a];if(!L2)continue;if(!out)out=[];for(const i of L2)if(out.indexOf(i)<0)out.push(i)}
  return out},
 inPoly(x,y,P){let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];
   if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins},
 /* liegt der Punkt in einem Haus? */
 drin(x,y){const N=this.nah(x,y,0);if(!N)return false;const H=this.L.kiez.haus;
  for(const i of N)if(this.inPoly(x,y,H[i].p))return true;return false},
 /* nächster Punkt auf dem Rand des Vielecks: [Abstand, Richtung x, Richtung y] (Richtung zeigt vom Rand weg) */
 kante(x,y,P){let bd=1e9,bx=0,by=0;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],ex=b[0]-a[0],ey=b[1]-a[1],l2=ex*ex+ey*ey||1e-9;
   let t=((x-a[0])*ex+(y-a[1])*ey)/l2;t=t<0?0:t>1?1:t;
   const qx=a[0]+ex*t,qy=a[1]+ey*t,dx=x-qx,dy=y-qy,d=hypot(dx,dy);
   if(d<bd){bd=d;const l=d||1e-9;bx=dx/l;by=dy/l}}
  return[bd,bx,by]},
 /* Für Autos: steckt der Punkt in einem Haus? Dann Normale nach außen und Eindringtiefe – dieselbe Form,
    die collideTiles bisher von der Kästchen-Kante bekam, nur jetzt von der echten Hauskante. */
 stoss(x,y){const N=this.nah(x,y,0);if(!N)return null;const H=this.L.kiez.haus;
  let bd=-1,bnx=0,bny=0;
  for(const i of N){const P=H[i].p;if(!this.inPoly(x,y,P))continue;const[d,nx,ny]=this.kante(x,y,P);
   if(d>bd){bd=d;bnx=-nx;bny=-ny}}                       /* tiefste Durchdringung gewinnt */
  return bd<0?null:{d:bd,nx:bnx,ny:bny}},
 /* Kreis (x,y,r) aus allen Häusern herausschieben: gibt [dx,dy] oder null */
 raus(x,y,r){const N=this.nah(x,y,r);if(!N)return null;const H=this.L.kiez.haus;
  /* Je Haus einen Fluchtweg sammeln. Nicht aufaddieren: bei zwei überlappenden Häusern heben sich
     entgegengesetzte Schübe sonst auf und der Punkt pendelt (gemessen 10.11.). Stattdessen den Weg
     nehmen, der aus ALLEN Häusern herausführt; gibt es keinen, den kürzesten. */
  const W=[];
  for(const i of N){const P=H[i].p,drin=this.inPoly(x,y,P),[d,nx,ny]=this.kante(x,y,P);
   if(drin)W.push([-nx*(d+r+.004),-ny*(d+r+.004),d+r]);
   else if(d<r)W.push([nx*(r-d+.004),ny*(r-d+.004),r-d])}
  if(!W.length)return null;
  W.sort((a,b)=>a[2]-b[2]);
  for(const w of W){let frei=true;
   for(const i of N)if(this.inPoly(x+w[0],y+w[1],H[i].p)){frei=false;break}
   if(frei)return[w[0],w[1]]}
  return[W[W.length-1][0],W[W.length-1][1]]}};
/* Fahrspuren aus den Straßenlinien: Knoten wie bei computeLanes ({x,y,d,nx,p}), dazu a = genauer Winkel */
function kiezLanes(L){
 const N=new Map(),R=L.kiez.lanes,key=q=>(q[1]*L.w+q[0])*4+q[2];
 for(const q of R)N.set(key(q),{x:q[0],y:q[1],d:q[2],a:q[3],p:{x:q[4],y:q[5]},nx:q[6].map(j=>({to:key(R[j]),via:[]}))});
 return{map:N,keys:[...N.keys()]}}
/* Hochbahn: läuft als Brücke über alles hinweg. Abstand eines Punktes zur Trasse und Lage längs */
const Hochbahn={_im:null,
 img(){if(this._im)return this._im;const o=this._im={};if(typeof KIEZMAL_SRC==='undefined')return o;for(const k of['strip','bhf']){const u=KIEZMAL_SRC['hb_'+k];if(!u)continue;o[k]=new Image();imgLoad(o[k],u)}return o},
 get(){const L=World.L;return L&&L.kiez&&L.kiez.rail||null},
 /* alle geraden Stücke der Trasse: im Kiez eines, in Der Block die Strecke in Stücken (V68) */
 liste(L){const K=L&&L.kiez;if(!K)return[];if(K.rail)return[K.rail];const B=K.bahn;if(!B)return[];if(B._st)return B._st;const o=B._st=[];
  for(let i=1;i<B.p.length;i++){const a=B.p[i-1],b=B.p[i];if(hypot(b[0]-a[0],b[1]-a[1])<.5)continue;o.push({a,b,w:B.w,h:B.h,bhf:[]})}return o},
 /* Abstand eines Punktes zur Trasse (für „stehe ich drunter") */
 abstand(L,x,y){let d=1e9;for(const r of this.liste(L)){const[ax,ay]=r.a,[bx,by]=r.b,dx=bx-ax,dy=by-ay,u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);d=min(d,hypot(x-ax-dx*u,y-ay-dy*u))}return d},
 /* von oben: Trasse in Höhe h, mit Schatten am Boden; gezeichnet nach Leuten und Autos */
 draw(g,px,py,z,pk){for(const r of this.liste(World.L))this.draw1(g,px,py,z,pk,r)},
 draw1(g,px,py,z,pk,r){const[ax,ay]=r.a,[bx,by]=r.b,len=hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,nx=-uy,ny=ux,w=r.w/2;
  const P=(s,o,h)=>[px(ax+ux*s+nx*o,h),py(ay+uy*s+ny*o,h)];
  const pl=typeof Game!=='undefined'&&Game.player,pd=pl?abs((pl.x-ax)*nx+(pl.y-ay)*ny):99;g.save();if(pd<w+2.2)g.globalAlpha=pd<w+.8?.3:.3+.7*(pd-w-.8)/1.4;
  /* Schatten */
  g.fillStyle='rgba(20,22,30,.28)';g.beginPath();let q=P(0,-w,0);g.moveTo(q[0]+z*.35,q[1]+z*.35);q=P(len,-w,0);g.lineTo(q[0]+z*.35,q[1]+z*.35);q=P(len,w,0);g.lineTo(q[0]+z*.35,q[1]+z*.35);q=P(0,w,0);g.lineTo(q[0]+z*.35,q[1]+z*.35);g.closePath();g.fill();
  /* Stützen */
  g.fillStyle='#2b2f36';for(let s=4;s<len;s+=9)for(const o of[-w+.5,w-.5]){const a=P(s,o,0),b=P(s,o,r.h);g.strokeStyle='#2b2f36';g.lineWidth=max(2,z*.22);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  /* Trasse: als gemaltes Band (art/hochbahn, Stufe 2 des Nachtplans), sonst aus dem Code */
  const h=r.h,IM=this.img();
  if(IM.strip&&IM.strip.complete&&IM.strip.naturalWidth){const hh=6.4,o0=-.335*hh,Lf=hh*IM.strip.naturalWidth/IM.strip.naturalHeight;
   {const B=this.band=new Path2D();for(const[s,o]of[[-2,o0],[len+2,o0],[len+2,o0+hh],[-2,o0+hh]]){const q=P(s,o,h);B.lineTo(q[0],q[1])}B.closePath()}
   const M=(s,o)=>{const O=P(s,o,h),A=P(s+1,o,h),B=P(s,o+1,h);g.setTransform(A[0]-O[0],A[1]-O[1],B[0]-O[0],B[1]-O[1],O[0],O[1])};
   for(let s=-2;s<len;s+=Lf){M(s,o0);g.drawImage(IM.strip,0,0,Lf+.05,hh)}
   if(IM.bhf&&IM.bhf.complete&&IM.bhf.naturalWidth)for(const[s0x,s1x]of r.bhf||[]){const s0=(s0x-ax)/ux,s1=(s1x-ax)/ux,Lb=(s1-s0)/.7,hb=Lb*IM.bhf.naturalHeight/IM.bhf.naturalWidth;M((s0+s1)/2-Lb/2,.3-hb/2);g.drawImage(IM.bhf,0,0,Lb,hb)}
   g.setTransform(1,0,0,1,0,0);g.restore();return}
  g.fillStyle='#3a3e46';g.beginPath();q=P(0,-w,h);g.moveTo(q[0],q[1]);q=P(len,-w,h);g.lineTo(q[0],q[1]);q=P(len,w,h);g.lineTo(q[0],q[1]);q=P(0,w,h);g.lineTo(q[0],q[1]);g.closePath();g.fill();
  g.strokeStyle='#1c1e24';g.lineWidth=max(1.5,z*.1);for(const o of[-w,w]){const a=P(0,o,h),b=P(len,o,h);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  /* Schwellen und Schienen (zwei Gleise) */
  g.strokeStyle='rgba(90,70,50,.8)';g.lineWidth=max(1,z*.12);g.beginPath();for(let s=0;s<len;s+=.8)for(const c of[-.49*w,.49*w]){const a=P(s,c-.38*w,h),b=P(s,c+.38*w,h);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
  g.strokeStyle='#b9bec6';g.lineWidth=max(1,z*.06);g.beginPath();for(const o of[-.74*w,-.24*w,.24*w,.74*w]){const a=P(0,o,h),b=P(len,o,h);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
  /* Bahnsteige mit Dach */
  for(const[s0x,s1x]of r.bhf||[]){const s0=(s0x-ax)/ux,s1=(s1x-ax)/ux;g.fillStyle='#8d8a6a';g.strokeStyle='#1c1e24';g.lineWidth=max(1.5,z*.08);
   for(const side of[-1,1]){g.beginPath();q=P(s0,side*(w+.2),h+.5);g.moveTo(q[0],q[1]);q=P(s1,side*(w+.2),h+.5);g.lineTo(q[0],q[1]);q=P(s1,side*(w+1.9),h+.5);g.lineTo(q[0],q[1]);q=P(s0,side*(w+1.9),h+.5);g.lineTo(q[0],q[1]);g.closePath();g.fill();g.stroke()}}g.restore()}};

/* Straßen-Baukasten (V67, 11.11., Wunsch des Projektinhabers: „erst bauen, zeichnen kommt später"; Vorbild GTA 2:
   der Boden besteht aus wenigen festen Teilen, die überall wieder vorkommen).
   Das Spiel legt Teile entlang der Straßenlinien (KIEZ_DATA.vec.edges): vor Kreuzungen Zebrastreifen, Haltelinie und
   Bremsspuren, auf der Strecke Flicken, Risse, Ölflecken, Kanaldeckel, am Bordstein Gullys. Welche Teile wo liegen,
   wird je Straße einmal fest gewürfelt (gleich für alle, gleich in beiden Sichten – der Boden wird einmal gebacken).
   Die Teile sind vorerst PLATZHALTER aus dem Code (Strasse.T). Später: je Teil ein gezeichnetes Bild in
   Strasse.bild[name] (Bild liegt mittig, x = Fahrtrichtung, 1 Feld = TS Pixel) – dann nimmt mal() das Bild.
   Aus mit ?glatt in der Adresse. */
const Strasse={an:!/[?&]glatt/.test(location.search),bild:{},
 laenge(P){let l=0;for(let i=1;i<P.length;i++)l+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l},
 /* Punkt und Richtung bei Weglänge s */
 lage(P,s){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===P.length-1){const u=l>0?clamp(s/l,0,1):0;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,atan2(b[1]-a[1],b[0]-a[0])]}s-=l}return[P[0][0],P[0][1],0]},
 /* Knoten: wie viele Straßen treffen sich, wie breit ist die breiteste */
 knoten(V){if(V._kn)return V._kn;const M=V._kn=new Map(),k=q=>round(q[0]*2)+','+round(q[1]*2);
  for(const e of V.edges)for(const q of[e.p[0],e.p[e.p.length-1]]){const o=M.get(k(q))||{n:0,w:0};o.n++;o.w=max(o.w,e.w);M.set(k(q),o)}M.key=k;return M},
 /* Teile einer Straße: [{k,x,y,a,..}] */
 liste(V,e,idx){if(e._t)return e._t;const out=e._t=[],P=Kiezboden.rund(e.p,7),L=this.laenge(P),w=e.w,KN=this.knoten(V);let sd=(Math.imul(idx+11,2654435761)^0x9e3779b9)>>>0;
  const r=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/4294967296;
  const add=(k,s,o,ex)=>{const q=this.lage(P,s),nx=-sin(q[2]),ny=cos(q[2]);out.push(Object.assign({k,x:q[0]+nx*o,y:q[1]+ny*o,a:q[2],w,z:(r()*1e9)|0},ex||{}))};
  const enden=[[KN.get(KN.key(e.p[0])),1],[KN.get(KN.key(e.p[e.p.length-1])),-1]];let s0=1.5,s1=L-1.5;
  enden.forEach(([kn,dir],i)=>{if(!kn||kn.n<3)return;const K=kn.w/2+(e.sw||2)*.35,S=u=>dir>0?u:L-u;if(L<K*2+7)return;
   if(dir>0)s0=K+4;else s1=L-K-4;
   const zeb=w>=4&&r()<.6;if(zeb)add('zebra',S(K+.9),0);
   const h=K+(zeb?2.0:.7),seite=-dir*w/4;if(w>=3.5)add('halt',S(h),seite,{hw:w/2-.18});
   if(r()<.7){const l=2.4+r()*3.2;add('brems',S(h+.3+l/2),seite+(r()-.5)*.35,{l,flip:dir>0})}
   if(r()<.3){const l=2+r()*2.5;add('brems',S(h+1.2+l/2),seite+(r()-.5)*.6,{l,flip:dir>0})}});
  if(s1-s0>3){const lane=()=>(r()<.5?-1:1)*w*(.12+r()*.2),step=(d,f)=>{for(let s=s0+r()*d;s<s1;s+=d*(.6+r()*.8))f(s)};
   step(11,s=>add('flicken',s,lane(),{l:.9+r()*1.6,b:.6+r()*.7,hell:r()<.35}));
   step(7,s=>add('riss',s,(r()-.5)*w*.7,{l:.9+r()*1.8,a2:(r()-.5)*1.6}));
   step(13,s=>add('oel',s,(r()<.5?-1:1)*w/4+(r()-.5)*.3,{r:.25+r()*.35}));
   step(26,s=>add('deckel',s,(r()<.5?-1:1)*w*.18));
   step(34,s=>{const l=2.5+r()*4;add('brems',s,lane(),{l,flip:r()<.5,bog:(r()-.5)*.5})});
   if(w>=3)step(15,s=>{add('gully',s,w/2-.2);add('gully',s+r()*2,-(w/2-.2))})}
  return out},
 /* Platzhalter: in Feldern gezeichnet, x = längs der Straße, Mitte im Ursprung */
 T:{zebra(g,q){g.fillStyle='rgba(236,232,220,.82)';for(let y=-q.w/2+.22;y<q.w/2-.4;y+=.56)g.fillRect(-.62,y,1.24,.3)},
  halt(g,q){g.fillStyle='rgba(236,232,220,.8)';g.fillRect(-.09,-q.hw/2,.18,q.hw)},
  brems(g,q,r){const l=q.l,x0=q.flip?-l/2:l/2,x1=-x0,gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(12,12,16,0)');gr.addColorStop(.3,'rgba(10,10,14,.5)');gr.addColorStop(1,'rgba(10,10,14,.72)');
   g.strokeStyle=gr;g.lineCap='round';const b=q.bog||0,sp=.3+r()*.06;for(const o of[-sp,sp]){g.lineWidth=.15+r()*.05;g.beginPath();g.moveTo(x0,o);g.quadraticCurveTo(0,o+b,x1,o+b*1.6+(r()-.5)*.08);g.stroke()}},
  flicken(g,q,r){const l=q.l/2,b=q.b/2,j=()=>(r()-.5)*.14,P=[[-l+j(),-b+j()],[l+j(),-b+j()],[l+j(),b+j()],[-l+j(),b+j()]];g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();
   g.fillStyle=q.hell?'rgba(170,170,172,.13)':'rgba(14,14,18,.26)';g.fill();g.strokeStyle='rgba(8,8,10,.5)';g.lineWidth=.045;g.lineJoin='round';g.stroke()},
  riss(g,q,r){g.rotate(q.a2);g.strokeStyle='rgba(6,6,8,.62)';g.lineWidth=.035;g.lineCap='round';g.lineJoin='round';const n=5+floor(r()*4);g.beginPath();let x=-q.l/2,y=0;g.moveTo(x,y);
   for(let i=1;i<=n;i++){x=-q.l/2+q.l*i/n;y+=(r()-.5)*.22;g.lineTo(x,y);if(r()<.3){g.lineTo(x+(r()-.3)*.25,y+(r()<.5?-1:1)*(.12+r()*.2));g.moveTo(x,y)}}g.stroke()},
  oel(g,q,r){g.scale(1.5+r()*.6,1);const gr=g.createRadialGradient(0,0,0,0,0,q.r);gr.addColorStop(0,'rgba(8,8,12,.42)');gr.addColorStop(.6,'rgba(8,8,12,.2)');gr.addColorStop(1,'rgba(8,8,12,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,q.r,0,TAU);g.fill()},
  deckel(g,q){g.fillStyle='#3c3c40';g.strokeStyle='#17171a';g.lineWidth=.05;g.beginPath();g.arc(0,0,.3,0,TAU);g.fill();g.stroke();g.lineWidth=.03;g.beginPath();g.arc(0,0,.2,0,TAU);for(const a of[0,PI/2]){g.moveTo(cos(a)*-.2,sin(a)*-.2);g.lineTo(cos(a)*.2,sin(a)*.2)}g.stroke()},
  gully(g,q){g.fillStyle='#2b2b2f';g.strokeStyle='#141416';g.lineWidth=.035;g.fillRect(-.27,-.13,.54,.26);g.strokeRect(-.27,-.13,.54,.26);g.strokeStyle='rgba(120,120,124,.7)';g.beginPath();for(let x=-.18;x<=.19;x+=.09){g.moveTo(x,-.1);g.lineTo(x,.1)}g.stroke()}},
 mal(g,V,X0,Y0,n){if(!this.an)return;const m=4;
  V.edges.forEach((e,idx)=>{if(!Kiezboden.near(e.p,X0,Y0,n,e.w/2+2))return;
   for(const q of this.liste(V,e,idx)){if(q.x<X0-m||q.x>X0+n+m||q.y<Y0-m||q.y>Y0+n+m)continue;
    g.save();g.translate((q.x-X0)*TS,(q.y-Y0)*TS);g.rotate(q.a);const im=this.bild[q.k];
    if(im&&im.complete&&im.naturalWidth){g.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2)}
    else{g.scale(TS,TS);let sd=q.z>>>0;this.T[q.k](g,q,()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/4294967296)}
    g.restore()}})}};

/* Boden des Kiez aus Linien und Flächen statt aus Feldern (Wunsch des Projektinhabers: „die Straßen müssen doch gar nicht aus den Kästchen gebaut werden“):
   Straßen sind echte Kurven und Schrägen mit Bordstein und Mittellinie; die Felder darunter zählen nur noch für die Spielregeln. */
const Kiezboden={
 pat(g,k,X0,Y0){const I=BODEN.img[k];if(!BODEN.ok(k))return null;const N=BODEN.n[k],s=TS*N/I.width,p=g.createPattern(I,'repeat');p.setTransform(new DOMMatrix([s,0,0,s,-X0*TS,-Y0*TS]));return p},
 path(g,pts,X0,Y0,close){g.beginPath();pts.forEach((q,i)=>{const x=(q[0]-X0)*TS,y=(q[1]-Y0)*TS;i?g.lineTo(x,y):g.moveTo(x,y)});if(close)g.closePath()},
 /* berührt die Linie (mit Rand r) den Abschnitt? */
 near(pts,X0,Y0,n,r){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of pts){a=min(a,q[0]);b=min(b,q[1]);c=max(c,q[0]);d=max(d,q[1])}return c+r>=X0&&a-r<=X0+n&&d+r>=Y0&&b-r<=Y0+n},
 bake(g,W,X0,Y0,n){const L=W.L,V=L.kiez.vec;if(!BODEN.loaded)BODEN.load();
  /* Grund: je Feld Hof, Wiese oder Gehwegplatten (Straße, Wasser und Gehweg kommen als Linien darüber) */
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const t=L.get(X0+x,Y0+y);
   if(t===T.HOF||t===T.GRASS||t===T.TREE||t===T.SAND)baseTile(g,W,X0+x,Y0+y,x*TS,y*TS);
   else if(!BODEN.tile(g,'platten',X0+x,Y0+y,x*TS,y*TS,1)){g.fillStyle='#c9c6bc';g.fillRect(x*TS,y*TS,TS,TS)}}
  g.save();g.lineJoin='round';g.lineCap='round';
  const fill=(poly,k,fb)=>{if(!this.near(poly,X0,Y0,n,1))return;this.path(g,poly,X0,Y0,true);g.fillStyle=this.pat(g,k,X0,Y0)||fb;g.fill()};
  fill(V.ufer,'rasen','#7fa35a');fill(V.uferplatz,'platten','#c9c6bc');fill(V.markt,'granit','#b9b8b1');fill(V.bolz,'platten','#c9c6bc');fill(V.park,'rasen','#7fa35a');
  for(const B of V.hand||[]){if(B.f)fill(B.f,'hof','#b9b2a2');for(const q of B.hof)fill(q,'hof','#b9b2a2');for(const q of B.garten)fill(q,'rasen','#7fa35a')}
  /* unter der Hochbahn: dunkler, festgetretener Streifen (glatte Kanten statt Kästchen-Treppe) */
  for(const R of Hochbahn.liste(L)){const rp=[R.a,R.b];if(this.near(rp,X0,Y0,n,R.w)){this.path(g,rp,X0,Y0);g.lineCap='butt';g.strokeStyle=this.pat(g,'hof',X0,Y0)||'#8d877a';g.lineWidth=(R.w+2.2)*TS;g.stroke();g.strokeStyle='rgba(20,22,30,.3)';g.stroke();g.lineCap='round'}}
  /* Parkwege */
  for(const w of V.wege){if(!this.near(w,X0,Y0,n,2))continue;this.path(g,this.rund(w,4),X0,Y0);g.strokeStyle='#cdbb92';g.lineWidth=TS*1.1;g.stroke();g.strokeStyle='rgba(90,70,40,.35)';g.lineWidth=2;g.stroke()}
  /* Bolzplatz: grauer Belag mit weißen Linien, Mittelkreis, zwei Zonen */
  if(this.near(V.feld,X0,Y0,n,1)){const F=V.feld,P=q=>[(q[0]-X0)*TS,(q[1]-Y0)*TS],m=(a,b,u=.5)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
   this.path(g,F,X0,Y0,true);g.fillStyle=this.pat(g,'asphalt_reich',X0,Y0)||'#6d6f72';g.fill();g.fillStyle='rgba(150,120,95,.28)';g.fill();g.strokeStyle='rgba(240,236,226,.85)';g.lineWidth=3;g.stroke();
   const c=m(m(F[0],F[1]),m(F[3],F[2]));let q=P(c);g.beginPath();g.arc(q[0],q[1],TS*1.6,0,TAU);g.stroke();
   this.path(g,[m(F[0],F[3]),m(F[1],F[2])],X0,Y0);g.stroke();
   for(const[a,b]of[[F[0],F[1]],[F[3],F[2]]]){const e=m(a,b),r=hypot(b[0]-a[0],b[1]-a[1])*.3*TS;q=P(e);const an=atan2(c[1]-e[1],c[0]-e[0]);g.beginPath();g.arc(q[0],q[1],r,an-PI/2,an+PI/2);g.stroke();
    g.fillStyle='#b5462f';g.beginPath();g.arc(q[0]+cos(an)*TS*.5,q[1]+sin(an)*TS*.5,TS*.22,0,TAU);g.fill()}}
  /* Kanal: Ufermauer, Wasser */
  if(this.near(V.canal,X0,Y0,n,V.cw)){this.path(g,this.rund(V.canal,10),X0,Y0);g.lineCap='butt';g.strokeStyle='#7a4a3a';g.lineWidth=(V.cw+1.1)*TS;g.stroke();g.strokeStyle='#3a2a24';g.lineWidth=(V.cw+.25)*TS;g.stroke();
   g.strokeStyle=this.pat(g,'wasser',X0,Y0)||'#3f6f8f';g.lineWidth=V.cw*TS;g.stroke();g.lineCap='round'}
  /* Gewässer von Der Block (V68): Fluss, Kanal (Linien mit Breite) und Becken (Flächen), mit Ufermauer */
  for(const w of L.kiez.wasser||[]){const pw=this.pat(g,'wasser',X0,Y0)||'#3f6f8f';
   if(w.p){if(!this.near(w.p,X0,Y0,n,w.w))continue;this.path(g,w.p,X0,Y0);g.lineCap='butt';g.strokeStyle='#7a4a3a';g.lineWidth=(w.w+1.1)*TS;g.stroke();g.strokeStyle='#3a2a24';g.lineWidth=(w.w+.25)*TS;g.stroke();g.strokeStyle=pw;g.lineWidth=w.w*TS;g.stroke();g.lineCap='round'}
   else if(w.f&&this.near(w.f,X0,Y0,n,1)){this.path(g,w.f,X0,Y0,true);g.strokeStyle='#3a2a24';g.lineWidth=.6*TS;g.stroke();g.fillStyle=pw;g.fill()}}
  /* Straßen: erst alle Gehwege, dann alle Bordsteine, dann der Asphalt, dann die Linien – so laufen Kreuzungen sauber ineinander */
  const E=V.edges.filter(e=>this.near(e.p,X0,Y0,n,e.w/2+e.sw+1)).map(e=>({w:e.w,sw:e.sw,p:this.rund(e.p,7)}));
  const pw=this.pat(g,'platten',X0,Y0)||'#c9c6bc',pa=this.pat(g,'asphalt_einfach',X0,Y0)||this.pat(g,'asphalt',X0,Y0)||'#4a4a4e';
  /* Gehweg als klares Band: dunkle Hinterkante zu Haus und Hof (V67), dann die Platten */
  if(Strasse.an)for(const e of E){this.path(g,e.p,X0,Y0);g.strokeStyle='rgba(38,36,32,.6)';g.lineWidth=(e.w+2*e.sw)*TS+5;g.stroke()}
  for(const e of E){this.path(g,e.p,X0,Y0);g.strokeStyle=pw;g.lineWidth=(e.w+2*e.sw)*TS;g.stroke()}
  for(const e of E){this.path(g,e.p,X0,Y0);g.strokeStyle='#2a2a2e';g.lineWidth=e.w*TS+13;g.stroke();g.strokeStyle='#a9a69c';g.lineWidth=e.w*TS+8;g.stroke()}
  for(const e of E){this.path(g,e.p,X0,Y0);g.strokeStyle=pa;g.lineWidth=e.w*TS;g.stroke()}
  g.lineCap='butt';
  /* Markierung: nur die Mittellinie, auf Gassen keine; vor Kreuzungen hört sie auf (sonst laufen Striche kreuz und quer) */
  for(const e of E){if(e.w<3.5)continue;const q=this.kurz(e.p,e.w*.5+2.6);if(!q)continue;this.path(g,q,X0,Y0);g.strokeStyle='rgba(236,232,220,.8)';g.lineWidth=e.w>=6?5:4;g.setLineDash(e.w>=6?[TS*1.1,TS*.9]:[TS*.7,TS*.9]);g.stroke()}
  g.setLineDash([]);Strasse.mal(g,V,X0,Y0,n);g.restore();
  Kiezmal.ground(g,X0,Y0,n)},
 /* Ecken einer Linie mit Radius r abrunden (einmal je Linie gemerkt) */
 rund(pts,r){if(pts._r)return pts._r;const out=[pts[0]];for(let i=1;i<pts.length-1;i++){const A=pts[i-1],B=pts[i],C=pts[i+1],la=hypot(A[0]-B[0],A[1]-B[1]),lc=hypot(C[0]-B[0],C[1]-B[1]);if(la<.01||lc<.01){out.push(B);continue}
   const ua=[(A[0]-B[0])/la,(A[1]-B[1])/la],uc=[(C[0]-B[0])/lc,(C[1]-B[1])/lc],th=Math.acos(clamp(-(ua[0]*uc[0]+ua[1]*uc[1]),-1,1)),d=min(r*Math.tan(th/2),la*.48,lc*.48);if(d<.15){out.push(B);continue}
   const P=[B[0]+ua[0]*d,B[1]+ua[1]*d],Q=[B[0]+uc[0]*d,B[1]+uc[1]*d];for(let k=0;k<=8;k++){const t=k/8,u=1-t;out.push([u*u*P[0]+2*u*t*B[0]+t*t*Q[0],u*u*P[1]+2*u*t*B[1]+t*t*Q[1]])}}
  out.push(pts[pts.length-1]);return pts._r=out},
 /* Linie an beiden Enden um d kürzen (null, wenn nichts bleibt) */
 kurz(pts,d){let L=0;const S=[];for(let i=1;i<pts.length;i++){const l=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);S.push(l);L+=l}if(L<2*d+1.5)return null;
  const at=s=>{let i=0;while(i<S.length-1&&s>S[i]){s-=S[i];i++}const u=s/(S[i]||1);return[pts[i][0]+(pts[i+1][0]-pts[i][0])*u,pts[i][1]+(pts[i+1][1]-pts[i][1])*u]};
  const out=[at(d)];let c=0;for(let i=1;i<pts.length-1;i++){c+=S[i-1];if(c>d&&c<L-d)out.push(pts[i])}out.push(at(L-d));return out},
 offset(pts,o){const out=[];for(let i=0;i<pts.length;i++){const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;out.push([pts[i][0]-(b[1]-a[1])/l*o,pts[i][1]+(b[0]-a[0])/l*o])}return out}};

/* Häuser von Hand: echte Flächen statt Kästchen. Von oben gezeichnet: Schatten, Wände zur Kamera (Fassaden aus dem Atlas), Dach mit First.
   Die Kästchen darunter (T.BUILD, L.kiez.pm) zählen nur für Spielregeln und Ego-Sicht. */
/* Geerntete Materialien aus den gemalten Stücken (tools/kiezernte.py): Dächer, Hof, Gehweg, Wiese, Fassadenbänder.
   Derselbe Strich wie die Bilder, aber als Kachel auf der Geometrie des Plans. */
const Ernte={img:{},meta:typeof KIEZERNTE_META!=='undefined'?KIEZERNTE_META:{},loaded:false,pat:{},
 load(){if(this.loaded||typeof KIEZERNTE_SRC==='undefined')return;this.loaded=true;
  for(const k in KIEZERNTE_SRC){const i=new Image();i.onload=()=>{this.img[k]=i;this.boden(k);if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(i,KIEZERNTE_SRC[k])}},
 ok(k){const i=this.img[k];return!!(i&&i.complete&&i.naturalWidth)},
 /* Boden im Kiez: Hof, Gehweg (platten), Wiese (rasen) aus der Ernte, sobald geladen (nur im Kiez-Level) */
 BODEN_MAP:{hof2:'hof',gehweg2:'platten',wiese0:'rasen'},
 boden(k){const z=this.BODEN_MAP[k];if(!z||!BAU.rect)return;if(typeof World==='undefined'||!World.L||!World.L.kiez)return;
  BODEN.img[z]=this.img[k];BODEN.n[z]=max(1,round(this.meta[k].felder))},
 /* alle Varianten einer Art, in fester Reihenfolge */
 arten(art){return Object.keys(this.meta).filter(k=>this.meta[k].art===art&&this.ok(k)).sort()},
 wahl(art,id){const L=this.arten(art);return L.length?L[(id*2654435761>>>0)%L.length]:null},
 pattern(g,k){let p=this.pat[k];if(p)return p;const I=this.img[k];if(!I)return null;return this.pat[k]=g.createPattern(I,'repeat')}};
/* Neue Bauweise (10.11., mit dem Projektinhaber abgestimmt): Das Haus bleibt in seiner Grundfläche.
   Dach und sichtbare Südwand teilen sich das Polygon: das Dach ist die um h*kw nach Norden geschobene Grundfläche
   (auf die Grundfläche beschnitten), der freie Streifen an den Südkanten ist die Wand. Nichts hängt über Gehweg oder Hof,
   Kollision = Grundfläche. Materialien aus art/dach (Dächer) und art/kiezfas (Fassaden); die gemalten Stücke gelten im
   Rechteck nicht. Erst ein Probeblock (Marktblock), mit ?alt wieder aus. */
/* Gemalte Häuser (tools/kiezhausplan.py): je Haus ein Bild auf seiner Grundfläche, Weiß und alles außerhalb durchsichtig.
   Liegt eins vor, wird es über das berechnete Haus gelegt; sonst bleibt das berechnete. */
const Gemalt={img:{},meta:typeof KIEZHAUS_META!=='undefined'?KIEZHAUS_META:{},loaded:false,
 load(){if(this.loaded||typeof KIEZHAUS_SRC==='undefined')return;this.loaded=true;
  for(const k in KIEZHAUS_SRC){const i=new Image();i.onload=()=>{this.img[k]=i;if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(i,KIEZHAUS_SRC[k])}},
 get(h){if(!this.loaded)this.load();const k='h_'+h.k,i=this.img[k];return i&&i.complete&&i.naturalWidth&&this.meta[k]?{i,m:this.meta[k]}:null}};
const BAU={kw:.4,rect:/[?&]alt/.test(location.search)?null:[0,0,192,192],
 /* Höhe des Wandbands in Feldern: 0,4 je Stockwerk, höchstens 35 % der Haustiefe (wie band() in tools/kiezhausplan.py) */
 band(h){return min(h.h*this.kw,.35*(h.bb[3]-h.bb[1]))},
 in(x,y){const r=this.rect;return !!r&&x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]},
 haus(h){return this.in(h.c[0],h.c[1])},
 /* alles außer dem Rechteck als Clip (für gemalten Boden und gemalte Häuser) */
 clipAus(g,X0,Y0,n,s,ox,oy){const r=this.rect;if(!r)return false;const c=new Path2D();c.rect(-1e6,-1e6,2e6,2e6);c.rect(ox+(r[0]-X0)*s,oy+(r[1]-Y0)*s,(r[2]-r[0])*s,(r[3]-r[1])*s);g.save();g.clip(c,'evenodd');return true}};
const Kiezhaus={MAT:{rot:'ziegel',braun:'alt',grau:'schiefer',gelb:'alt',flach:'flach',karo:'hoch'},ST:{rot:1,braun:0,grau:2,gelb:0,flach:5,karo:0},
 TON:{rot:null,braun:'rgba(70,45,30,.18)',grau:null,gelb:'rgba(236,214,160,.42)',flach:null,karo:'rgba(230,200,90,.35)'},
 /* V58: Blick wie GTA 2 – die Häuser kommen als echte Körper aus Stadt3D (71-stadt3d.js). Die alte Zeichnung
    darunter bleibt als Rückfall stehen (ohne WebGL, solange die Fassaden laden, oder mit ?flachblick). */
 draw(g,px,py,z,pk,v){this.xr=[];Stadt3D.aktiv=false;if(pk&&Stadt3D.zeichne(g,px,py,v))return;this.drawH(g,px,py,z,pk,v);if(!Kiezmal.aus)Kiezmal.ueber(g,px,py,z,v)},
 /* Nachts: warme Fenster auf den mitgemalten Südwänden (Welt-Koordinaten, wird aus Render.nightPass mit 'lighter' gerufen) */
 /* ABGESCHALTET (10.11.): Das Raster entlang der Plan-Kanten trifft die gemalten Fenster nicht (Lichter auf Dach und Boden).
    Kommt erst wieder, wenn es echte Fensterlagen gibt (markiert oder als gemalte Nachtfassung). Schalter: Kiezhaus.fensterAn */
 nacht(g,v,n){if(!this.fensterAn)return;const L=World.L,H=L.kiez&&L.kiez.haus;if(!H)return;const KW=Kiezmal.KW,m=4;g.fillStyle='rgb(255,200,110)';
  /* nichts durch die Hochbahn leuchten lassen */
  const HB=typeof Hochbahn!=='undefined'&&Hochbahn.band;g.save();if(HB){const cl=new Path2D();cl.rect(-1e5,-1e5,2e5,2e5);cl.addPath(HB);const T=g.getTransform();g.setTransform(1,0,0,1,0,0);g.clip(cl,'evenodd');g.setTransform(T)}
  for(let i=0;i<H.length;i++){const h=H[i];if(h.bb[2]<v.cx-v.hw-m||h.bb[0]>v.cx+v.hw+m||h.bb[3]<v.cy-v.hh-m||h.bb[1]>v.cy+v.hh+m)continue;
   const KM=Kiezmal.cover(h);if(!KM||!KM.length||!KM.some(q=>q.w))continue;const P=h.p,st=max(1,round(h.h||1));
   for(let j=0;j<P.length;j++){const A=P[j],B=P[(j+1)%P.length];let nx=-(B[1]-A[1]),ny=B[0]-A[0];const l=hypot(nx,ny)||1;nx/=l;ny/=l;if((((A[0]+B[0])/2-h.c[0])*nx+((A[1]+B[1])/2-h.c[1])*ny)<0){nx=-nx;ny=-ny}if(ny<.6)continue;
    const cnt=floor(l/1.1);for(let k=0;k<st;k++)for(let w=0;w<cnt;w++){const r=abs(sin(i*12.9898+j*78.233+k*37.7+w*3.1)*43758.5453)%1;if(r<.5)continue;
     const t=(w+.5)/cnt,x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t-KW*(k+.5)-.02;g.globalAlpha=n*.5*(.6+.4*r);g.fillRect(x-.16,y-.09,.32,.17);g.globalAlpha=n*.18;g.fillRect(x-.3,y-.2,.6,.4)}}}g.restore()},
 /* Das eigene Auto fährt unter einen gemalten Dachüberstand (nur noch an zwei Stellen möglich):
    halb durchscheinend obendrauf, damit man sich nicht verliert. Zu Fuß braucht es das nicht mehr,
    weil Leute nach den Häusern gezeichnet werden. */
 /* nicht mehr gerufen, seit die Verdeckung aus der Maske kommt */
 xray(g,px,py){if(!this.xr.length||typeof Game==='undefined')return;const c=Game.car;if(!c)return;
  g.setTransform(1,0,0,1,0,0);const X=px(c.x,0),Y=py(c.y,0);if(!this.xr.some(cl=>g.isPointInPath(cl,X,Y)))return;
  g.save();g.globalAlpha=.5;Render.world();Render.car(c,0);g.restore();g.setTransform(1,0,0,1,0,0)},
 /* Neue Bauweise: ein Haus in seiner Grundfläche (siehe BAU). Material aus der Ernte, Form aus dem Plan. */
 ERNTE:{rot:'ziegel',braun:'alt',grau:'schiefer',gelb:'gelb',flach:'flach',karo:'flach'},
 neu(g,px,py,z,h,id){if(!Ernte.loaded)Ernte.load();const P=h.p,n=P.length,d=BAU.band(h),X=x=>px(x,0),Y=y=>py(y,0);
  const grund=new Path2D();P.forEach((q,i)=>{i?grund.lineTo(X(q[0]),Y(q[1])):grund.moveTo(X(q[0]),Y(q[1]))});grund.closePath();
  g.save();g.clip(grund);
  /* --- Wand: an jeder Südkante der Streifen zwischen Kante und der um d nach Norden geschobenen Kante --- */
  g.fillStyle=Render.WALLC[this.ST[h.d]||0]||'#e2dfd4';g.fill(grund);
  const wk=Ernte.wahl('wand',id),WI=wk&&Ernte.img[wk],WM=wk&&Ernte.meta[wk];
  for(let i=0;i<n;i++){let a=P[i],b=P[(i+1)%n];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=hypot(nx,ny)||1;nx/=l;ny/=l;
   if(((a[0]+b[0])/2-h.c[0])*nx+((a[1]+b[1])/2-h.c[1])*ny<0){nx=-nx;ny=-ny}
   if(ny<=.2)continue;
   if(b[0]<a[0]){const t=a;a=b;b=t}
   const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy),ux=dx/len,uy=dy/len;
   const band=new Path2D();band.moveTo(X(a[0]),Y(a[1]));band.lineTo(X(b[0]),Y(b[1]));band.lineTo(X(b[0]),Y(b[1]-d));band.lineTo(X(a[0]),Y(a[1]-d));band.closePath();
   if(WI){g.save();g.clip(band);const w=WI.naturalWidth,hh=WI.naturalHeight,seg=WM.felder*d/WM.hoehe;   /* Bildbreite in Feldern bei Bandhöhe d */
    for(let k=0,o=0;o<len;k++,o+=seg){const ox=a[0]+ux*o,oy=a[1]+uy*o,ex=ox+ux*seg,ey=oy+uy*seg;
     const tlx=X(ox),tly=Y(oy-d),trx=X(ex),try_=Y(ey-d),blx=X(ox),bly=Y(oy);
     g.setTransform((trx-tlx)/w,(try_-tly)/w,(blx-tlx)/hh,(bly-tly)/hh,tlx,tly);g.drawImage(WI,0,0)}
    g.setTransform(1,0,0,1,0,0);g.restore()}
   /* Schatten unter der Traufe */
   const gr=g.createLinearGradient(0,Y(a[1]-d),0,Y(a[1]-d*.5));gr.addColorStop(0,'rgba(20,18,24,.42)');gr.addColorStop(1,'rgba(20,18,24,0)');
   g.fillStyle=gr;g.fill(band)}
  /* --- Dach: Grundfläche um d nach Norden, auf die Grundfläche beschnitten --- */
  const dach=new Path2D();P.forEach((q,i)=>{i?dach.lineTo(X(q[0]),Y(q[1]-d)):dach.moveTo(X(q[0]),Y(q[1]-d))});dach.closePath();
  const cx=X(h.c[0]),cy=Y(h.c[1]-d),mk2=Ernte.wahl(this.ERNTE[h.d]||'ziegel',id),pat=mk2&&Ernte.pattern(g,mk2);
  if(pat){const I=Ernte.img[mk2];pat.setTransform(new DOMMatrix().translateSelf(cx,cy).rotateSelf(h.a*180/PI).scaleSelf(z*Ernte.meta[mk2].felder/I.width));g.fillStyle=pat}
  else g.fillStyle=h.d==='rot'?'#b5553c':h.d==='grau'?'#6f7176':'#a08a6a';
  g.fill(dach);
  g.save();g.clip(dach);
  const flach=h.d==='flach'||h.d==='karo'||h.r;
  if(flach){ /* Attika: innen umlaufend eine Stufe, Schatten an Süd- und Ostkante */
   g.strokeStyle='rgba(30,28,30,.45)';g.lineWidth=max(1,z*.06);g.stroke(dach);
   g.fillStyle='rgba(0,0,0,.08)';g.fill(dach)}
  else{ /* Satteldach mit First längs, Walm nur an freien Enden (Nachbar niedriger als das Haus) */
   const ux=cos(h.a),uy=sin(h.a),vx=-uy,vy=ux;
   let L0=1e9,L1=-1e9,W0=1e9,W1=-1e9;for(const q of P){const u=(q[0]-h.c[0])*ux+(q[1]-h.c[1])*uy,v=(q[0]-h.c[0])*vx+(q[1]-h.c[1])*vy;L0=min(L0,u);L1=max(L1,u);W0=min(W0,v);W1=max(W1,v)}
   const Wd=W1-W0,hw=Wd/2;
   /* freie Enden: Kante, die quer zur Firstrichtung liegt und keinen gleich hohen Nachbarn hat */
   let hip0=hw,hip1=hw;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ex=b[0]-a[0],ey=b[1]-a[1],el=hypot(ex,ey)||1;if(abs((ex*ux+ey*uy)/el)>.5)continue;
    const mu=((a[0]+b[0])/2-h.c[0])*ux+((a[1]+b[1])/2-h.c[1])*uy;if((h.w[i]||0)>=h.h){if(mu<0)hip0=0;else hip1=0}}
   const r0=L0+hip0,r1=L1-hip1,cm=(W0+W1)/2,S=(u,v)=>[cx+(ux*u+vx*v)*z,cy+(uy*u+vy*v)*z];
   const face=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach((q,i)=>{const [X2,Y2]=S(q[0],q[1]);i?g.lineTo(X2,Y2):g.moveTo(X2,Y2)});g.closePath();g.fill()};
   const E=Wd*4;
   /* Licht von oben links: die Fläche, deren Normale nach oben/links zeigt, ist heller */
   const nS=[-uy*0+vx,vy],lichtS=(vx*-.6+vy*-.8),lichtN=-lichtS;        /* Normale der "v+"-Seite ist (vx,vy) */
   const tone=l=>l>0?`rgba(255,250,235,${(.06+l*.1).toFixed(3)})`:`rgba(10,12,20,${(.08-l*.16).toFixed(3)})`;
   face([[r0,cm],[r1,cm],[r1+E,cm+E],[r0-E,cm+E]],tone(lichtS));
   face([[r0,cm],[r1,cm],[r1+E,cm-E],[r0-E,cm-E]],tone(lichtN));
   const lichtW=(ux*.6+uy*.8),lichtE=-lichtW;
   if(hip0)face([[r0,cm],[r0-E,cm-E],[r0-E,cm+E]],tone(lichtW));
   if(hip1)face([[r1,cm],[r1+E,cm-E],[r1+E,cm+E]],tone(lichtE));
   /* Linien: First und Grate */
   g.strokeStyle='rgba(40,30,28,.6)';g.lineWidth=max(1,z*.045);g.beginPath();let q=S(r0,cm);g.moveTo(q[0],q[1]);q=S(r1,cm);g.lineTo(q[0],q[1]);
   if(hip0){q=S(r0,cm);g.moveTo(q[0],q[1]);q=S(L0,W0);g.lineTo(q[0],q[1]);q=S(r0,cm);g.moveTo(q[0],q[1]);q=S(L0,W1);g.lineTo(q[0],q[1])}
   if(hip1){q=S(r1,cm);g.moveTo(q[0],q[1]);q=S(L1,W0);g.lineTo(q[0],q[1]);q=S(r1,cm);g.moveTo(q[0],q[1]);q=S(L1,W1);g.lineTo(q[0],q[1])}
   g.stroke();
   /* Traufe: dunkler Saum innen am Dachrand */
   g.strokeStyle='rgba(20,16,20,.22)';g.lineWidth=max(1.5,z*.16);g.stroke(dach)}
  /* Aufbauten wie bisher */
  const A=DACH.img.aufbauten,M=typeof DACH_META!=='undefined'?DACH_META:null;
  if(A&&M&&!h.r&&z>18){const ux=cos(h.a),uy=sin(h.a),hs=((id*73856093)^(P.length*19349663))>>>0,len=hypot(h.bb[2]-h.bb[0],h.bb[3]-h.bb[1]),cnt=min(3,max(1,round(len/3))),fl=h.d==='flach'||h.d==='karo';
   const set=fl?['luefter','klima','tuer']:['kamin','luke','kamin','schuessel'];
   for(let k=0;k<cnt;k++){const f=set[(hs>>(k*3))%set.length],u=M[f];if(!u)continue;const al=((k+.5)/cnt-.5)*len*.6,of=(((hs>>(k*2+5))&3)/3-.5)*(fl?1.4:.9)+(fl?0:.3),S2=(DACH.SZ[f]||.4)*1.1*z,asp=u[4],W=asp>=1?S2:S2*asp,Hh=asp>=1?S2/asp:S2;
    const Xq=cx+(ux*al-uy*of)*z,Yq=cy+(uy*al+ux*of)*z,sx=u[0]*A.width,sy=u[1]*A.height,sw=(u[2]-u[0])*A.width,sh=(u[3]-u[1])*A.height;
    g.save();g.translate(Xq,Yq);g.rotate(h.a);if(DACH.sh){g.globalAlpha=.32;g.drawImage(DACH.sh,sx,sy,sw,sh,-W/2+z*.06,-Hh/2+z*.08,W,Hh);g.globalAlpha=1}g.drawImage(A,sx,sy,sw,sh,-W/2,-Hh/2,W,Hh);g.restore()}}
  g.restore();
  g.strokeStyle='rgba(30,26,26,.5)';g.lineWidth=max(1,z*.03);g.stroke(dach);
  const GM=Gemalt.get(h);
  if(GM){const s=z/GM.m.pxf;g.drawImage(GM.i,X(GM.m.ox),Y(GM.m.oy),GM.i.naturalWidth*s,GM.i.naturalHeight*s)}
  g.restore();if(!GM){g.strokeStyle='rgba(30,26,26,.4)';g.lineWidth=max(1,z*.025);g.stroke(grund)}},
 drawH(g,px,py,z,pk,v){const L=World.L,H=L.kiez&&L.kiez.haus;if(!H||!H.length)return;
  const m=8,vis=H.filter(h=>h.bb[2]>v.cx-v.hw-m&&h.bb[0]<v.cx+v.hw+m&&h.bb[3]>v.cy-v.hh-m&&h.bb[1]<v.cy+v.hh+m);if(!vis.length)return;
  for(const h of vis)h._d=(h.c[0]-v.cx)**2+(h.c[1]-v.cy)**2;
  vis.sort((a,b)=>a.h-b.h||b._d-a._d);
  g.setTransform(1,0,0,1,0,0);g.lineJoin='round';g.lineCap='round';
  /* Schatten */
  if(pk){g.fillStyle='rgba(32,34,44,.2)';for(const h of vis){const cv=Kiezmal.cover(h);if(cv&&cv.length&&cv.some(q=>q.w))continue;const fl=Kiezmal.flach&&cv,o=fl?.18+h.h*.2:.12+h.h*.08;if(fl)g.fillStyle='rgba(28,30,40,.32)';else g.fillStyle='rgba(32,34,44,.2)';g.beginPath();h.p.forEach((q,i)=>{const X=px(q[0]+o,0),Y=py(q[1]+o,0);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fill()}}
  if(!DACH.loaded)DACH.load();
  const fas=Render.fasOK(),night=Render.night>.1&&typeof FPA!=='undefined'&&FPA.emit;
  for(let hi=0;hi<vis.length;hi++){const h=vis[hi],P=h.p,n=P.length,st=this.ST[h.d]||0,id=H.indexOf(h),KM=Kiezmal.cover(h);
   /* Look A, Wände mitgemalt: Dach und Vorderwand stecken schon im Boden; hier nur dieselbe Stelle noch einmal über Leute und Autos legen */
   /* Gemalte Häuser macht Kiezmal.ueber in einem Rutsch (Maske aus dem Bild statt Plan-Polygon:
      der Plan ist größer und versetzt und schmierte das Dach über die Straße). */
   if(KM&&KM.length&&KM.some(q=>q.w))continue;
   if(BAU.haus(h)){if(pk)this.neu(g,px,py,z,h,id);continue}
   const flat=!!(KM&&KM.length&&Kiezmal.flach);const wk=KM&&KM.length?Kiezmal.wk:1,PX=(x,q)=>px(x,q*wk),PY=(y,q)=>py(y,q*wk);
   /* Wände */
   if(pk&&!flat)for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],nb=h.w[i];if(nb>=h.h)continue;
    const dx=b[0]-a[0],dy=b[1]-a[1];if((v.cx-a[0])*dy-(v.cy-a[1])*dx<=0)continue;      /* Außenseite zeigt zur Bildmitte? */
    const A0=[PX(a[0],nb),PY(a[1],nb)],B0=[PX(b[0],nb),PY(b[1],nb)],B1=[PX(b[0],h.h),PY(b[1],h.h)],A1=[PX(a[0],h.h),PY(a[1],h.h)];
    g.fillStyle=Render.WALLC[st]||'#e2dfd4';g.beginPath();g.moveTo(A0[0],A0[1]);g.lineTo(B0[0],B0[1]);g.lineTo(B1[0],B1[1]);g.lineTo(A1[0],A1[1]);g.closePath();g.fill();
    const KF=KM&&KM.length&&KiezFas.pick(id);
    if(KF){const cw=KF.width/4,ch=KF.height/2,len=hypot(dx,dy),seg=max(1,round(len));
     for(let s=0;s<seg;s++){const u0=s/seg,u1=(s+1)/seg,lx=b[0]-dx*u0,ly=b[1]-dy*u0,rx=b[0]-dx*u1,ry=b[1]-dy*u1;
      for(let f=nb;f<h.h;f++){const r=(id*7+i*5+s*3+f)%11,col=f===0?(r===0?0:r===1?1:2+((s+id)&1)):(s+id+i+f)%4;
       const tlx=PX(lx,f+1),tly=PY(ly,f+1),trx=PX(rx,f+1),try_=PY(ry,f+1),blx=PX(lx,f),bly=PY(ly,f);
       g.setTransform(trx-tlx,try_-tly,blx-tlx,bly-tly,tlx,tly);g.drawImage(KF,col*cw+2,(f===0?ch:0)+2,cw-4,ch-4,-.02,-.02,1.04,1.04)}}
     g.setTransform(1,0,0,1,0,0)}
    else if(fas){const AT=FPA.day,C=FPA.C,cw=C-3,len=hypot(dx,dy),seg=max(1,round(len)),cls=Viertel.cls(a[0]|0,a[1]|0);
     for(let s=0;s<seg;s++){const u0=s/seg,u1=(s+1)/seg,lx=b[0]-dx*u0,ly=b[1]-dy*u0,rx=b[0]-dx*u1,ry=b[1]-dy*u1;
      for(let f=nb;f<h.h;f++){const ci=FP.cellFor(st,f,id*11+i*5+s,id*3+i,i&3,cls),sx=(ci%16)*C+1.5,sy=floor(ci/16)*C+1.5;
       const tlx=PX(lx,f+1),tly=PY(ly,f+1),trx=PX(rx,f+1),try_=PY(ry,f+1),blx=PX(lx,f),bly=PY(ly,f);
       const T6=[(trx-tlx)/cw,(try_-tly)/cw,(blx-tlx)/cw,(bly-tly)/cw,tlx,tly];g.setTransform(...T6);g.drawImage(AT,sx,sy,cw,cw,-.4,-.4,cw+.8,cw+.8);
       if(night)Render.wallQ.push([T6,sx,sy,cw])}}
     g.setTransform(1,0,0,1,0,0)}
    g.strokeStyle=INK;g.lineWidth=max(1.2,z*.04);g.beginPath();g.moveTo(A0[0],A0[1]);g.lineTo(B0[0],B0[1]);g.moveTo(A0[0],A0[1]);g.lineTo(A1[0],A1[1]);g.moveTo(B0[0],B0[1]);g.lineTo(B1[0],B1[1]);g.stroke()}
   /* Dach */
   const hh=flat?0:h.h,s=z*(1+hh*wk*pk),path=new Path2D();P.forEach((q,i)=>{const X=PX(q[0],hh),Y=PY(q[1],hh);i?path.lineTo(X,Y):path.moveTo(X,Y)});path.closePath();
   const cx=PX(h.c[0],hh),cy=PY(h.c[1],hh),pat=DACH.pattern(g,this.MAT[h.d]);
   if(pat){pat.setTransform(new DOMMatrix().translateSelf(cx,cy).rotateSelf(h.a*180/PI).scaleSelf(s/DACH.P));g.fillStyle=pat}else g.fillStyle=h.d==='rot'?'#b5553c':h.d==='grau'?'#6f7176':'#a08a6a';
   g.fill(path);
   /* Look A: Dach aus dem gemalten Stück, auf Dachhöhe verschoben */
   if(KM&&KM.length){const N2=Kiezmal.N+2;g.save();g.clip(path);for(const q of KM){g.setTransform(s,0,0,s,PX(0,hh),PY(0,hh));g.drawImage(q.i,q.x-1,q.y-1,N2,N2)}g.restore();g.setTransform(1,0,0,1,0,0);
    g.strokeStyle=INK;g.lineWidth=max(1.5,z*.055);g.stroke(path);continue}
   if(this.TON[h.d]){g.fillStyle=this.TON[h.d];g.fill(path)}
   g.save();g.clip(path);const ux=cos(h.a),uy=sin(h.a),R=40*s;
   if(h.r){const gr=g.createRadialGradient(cx,cy,0,cx,cy,s*1.3);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=gr;g.fill(path)}
   else if(h.d==='flach'||h.d==='karo'){g.strokeStyle='rgba(30,30,34,.35)';g.lineWidth=max(1,s*.12);g.stroke(path)}       /* Attika */
   else{let nx=-uy,ny=ux;if(nx+ny<0){nx=-nx;ny=-ny}                                             /* Schattenseite des Satteldachs: weg vom Licht (oben links) */
    g.fillStyle='rgba(18,20,30,.2)';g.beginPath();g.moveTo(cx-ux*R,cy-uy*R);g.lineTo(cx+ux*R,cy+uy*R);g.lineTo(cx+ux*R+nx*R,cy+uy*R+ny*R);g.lineTo(cx-ux*R+nx*R,cy-uy*R+ny*R);g.closePath();g.fill();
    g.fillStyle='rgba(255,250,235,.07)';g.beginPath();g.moveTo(cx-ux*R,cy-uy*R);g.lineTo(cx+ux*R,cy+uy*R);g.lineTo(cx+ux*R-nx*R,cy+uy*R-ny*R);g.lineTo(cx-ux*R-nx*R,cy-uy*R-ny*R);g.closePath();g.fill();
    g.strokeStyle='rgba(28,24,24,.75)';g.lineWidth=max(1.2,s*.05);g.beginPath();g.moveTo(cx-ux*R,cy-uy*R);g.lineTo(cx+ux*R,cy+uy*R);g.stroke()}
   /* Aufbauten: Kamine, Luken, Lüfter – fest je Haus */
   const A=DACH.img.aufbauten,M=typeof DACH_META!=='undefined'?DACH_META:null;
   if(A&&M&&!h.r&&z>18){const hs=((id*73856093)^(P.length*19349663))>>>0,len=hypot(h.bb[2]-h.bb[0],h.bb[3]-h.bb[1]),cnt=min(4,max(1,round(len/2.4))),flat=h.d==='flach'||h.d==='karo';
    const set=flat?['luefter','klima','tuer']:['kamin','luke','kamin','schuessel'];
    for(let k=0;k<cnt;k++){const f=set[(hs>>(k*3))%set.length],u=M[f];if(!u)continue;const al=((k+.5)/cnt-.5)*len*.62,of=(((hs>>(k*2+5))&3)/3-.5)*(flat?1.6:1.1)+(flat?0:.25),S=(DACH.SZ[f]||.4)*1.15*s,asp=u[4],W=asp>=1?S:S*asp,Hh=asp>=1?S/asp:S;
     const X=cx+(ux*al-uy*of)*s,Y=cy+(uy*al+ux*of)*s,sx=u[0]*A.width,sy=u[1]*A.height,sw=(u[2]-u[0])*A.width,sh=(u[3]-u[1])*A.height;
     g.save();g.translate(X,Y);g.rotate(h.a);if(DACH.sh){g.globalAlpha=.32;g.drawImage(DACH.sh,sx,sy,sw,sh,-W/2+s*.06,-Hh/2+s*.08,W,Hh);g.globalAlpha=1}g.drawImage(A,sx,sy,sw,sh,-W/2,-Hh/2,W,Hh);g.restore()}}
   g.restore();
   g.strokeStyle=INK;g.lineWidth=max(1.5,z*.055);g.stroke(path)}}};

/* Look A (V56): gemalte Stücke (art/kiezmal/out/k_X_Y.webp, je N×N Felder + 1 Feld weicher Rand) liegen über dem Linien-Boden;
   die Dächer der Häuser kommen aus demselben Bild, auf Dachhöhe verschoben (Wände bleiben die Fassaden). */
/* Look A: ruhige, normale Fassaden je Haus (art/kiezfas), nur auf gemalten Stücken */
const KiezFas={list:null,
 init(){if(this.list)return this.list;this.list=[];if(typeof KIEZFAS_SRC==='undefined')return this.list;
  for(const k of Object.keys(KIEZFAS_SRC).sort()){const i=new Image();imgLoad(i,KIEZFAS_SRC[k]);this.list.push(i)}return this.list},
 pick(id){const L=this.init().filter(i=>i.complete&&i.naturalWidth>0);return L.length?L[(id*2654435761>>>0)%L.length]:null}};
const Kiezmal={aus:false,N:28,KW:.4,list:null,wk:.4,flach:/[?&]flach/.test(location.search),
 /* gemalte Stücke gehören zum alten Kiez-Raster – in Der Block (Karte mit Hochbahn-Strecke) gibt es keine (V70) */
 init(){{const L=typeof World!=='undefined'&&World.L;if(L&&L.kiez&&L.kiez.bahn)return[]}if(this.list)return this.list;this.list=[];if(typeof KIEZMAL_SRC==='undefined')return this.list;
  for(const k in KIEZMAL_SRC){const m=k.match(/k_(\d+)_(\d+)(_w)?$/);if(!m)continue;if(!m[3]&&(k+'_w') in KIEZMAL_SRC)continue;const q={x:+m[1],y:+m[2],w:!!m[3],i:new Image()};
   q.i.onload=()=>{if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(q.i,KIEZMAL_SRC[k]);this.list.push(q)}
  return this.list},
 ok(q){return q.i.complete&&q.i.naturalWidth>0},
 /* Maske je Stück (Alpha = Haus), aus tools/kiezmaske.py */
 maske(q){if(q.mk!==undefined)return q.mk;const u=typeof KIEZMASKE_SRC!=='undefined'&&KIEZMASKE_SRC['k_'+q.x+'_'+q.y];
  if(!u)return q.mk=null;const i=new Image();i.onload=()=>{q.hb=undefined;q.bb=undefined;if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(i,u);return q.mk=i},
 /* das gemalte Stück, nur dort, wo die Maske Haus sagt – das liegt über den Autos */
 hausBild(q){if(q.hb!==undefined)return q.hb;const M=this.maske(q);
  if(!M||!M.complete||!M.naturalWidth)return null;
  const w=q.i.naturalWidth,h=q.i.naturalHeight,c=mk(w,h),g2=c.getContext('2d');
  g2.drawImage(q.i,0,0,w,h);g2.globalCompositeOperation='destination-in';g2.drawImage(M,0,0,w,h);
  return q.hb=c},
 /* Häuser der gemalten Stücke über Autos legen (nach den Autos, vor den Leuten) */
 ueber(g,px,py,z,v){const N=this.N,m=2;g.setTransform(1,0,0,1,0,0);const cl=BAU.clipAus(g,0,0,0,z,px(0,0),py(0,0));
  for(const q of this.init()){if(!q.w||!this.ok(q))continue;
   if(q.x+N+1<v.cx-v.hw-m||q.x-1>v.cx+v.hw+m||q.y+N+1<v.cy-v.hh-m||q.y-1>v.cy+v.hh+m)continue;
   const b=this.hausBild(q);if(!b)continue;
   g.setTransform(z,0,0,z,px(0,0),py(0,0));g.drawImage(b,q.x-1,q.y-1,N+2,N+2)}
  g.setTransform(1,0,0,1,0,0);if(cl)g.restore()},
 /* liegt das Feld im deckenden Teil eines gemalten Stücks? (dort kein Müll, keine Tusche aus dem Code) */
 at(x,y){if(BAU.in(x,y))return false;const N=this.N;for(const q of this.init())if(x>=q.x&&x<q.x+N&&y>=q.y&&y<q.y+N)return true;return false},
 /* nur der gemalte Boden eines Stücks: die gemalten Häuser (Maske, etwas aufgeweitet) sind herausgeschnitten.
    Für die 3D-Stadt (11.11., Wunsch des Projektinhabers: Straßen wie in der gemalten Fassung, mit Bremsspuren,
    Rissen, Gehwegen, Bäumen) – die Häuser stehen als Körper darüber, wo das gemalte Haus war, scheint der
    Linien-Boden durch. */
 /* Maske aus tools/kiezmal_boden.py: Grundriss, nach dem gemalt wurde, mit Dach-Versatz, aufgeweitet (weiß = Haus) */
 bodenMaske(q){if(q.bm!==undefined)return q.bm;const u=typeof KIEZBM_SRC!=='undefined'&&KIEZBM_SRC['k_'+q.x+'_'+q.y];
  if(!u)return q.bm=null;const i=new Image();i.onload=()=>{q.bb=undefined;if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(i,u);return q.bm=i},
 bodenBild(q){if(q.bb!==undefined)return q.bb;const M=this.bodenMaske(q);
  if(!M||!M.complete||!M.naturalWidth)return null;
  const w=q.i.naturalWidth,h=q.i.naturalHeight,c=mk(w,h),g2=c.getContext('2d'),m=mk(w,h),gm=m.getContext('2d');
  /* weiße Maske in Alpha umwandeln: Helligkeit -> Deckkraft */
  gm.drawImage(M,0,0,w,h);const d=gm.getImageData(0,0,w,h),a=d.data;for(let k=0;k<a.length;k+=4){a[k+3]=a[k];a[k]=a[k+1]=a[k+2]=0}gm.putImageData(d,0,0);
  g2.drawImage(q.i,0,0,w,h);g2.globalCompositeOperation='destination-out';g2.drawImage(m,0,0);
  return q.bb=c},
 boden3d:false,   /* V64-Versuch (gemalter Boden unter der 3D-Stadt), auf Wunsch des Projektinhabers wieder aus: wirkte verglitcht */
 ground(g,X0,Y0,n){if(this.aus)return;const N=this.N,d3=this.boden3d&&typeof Stadt3D!=='undefined'&&Stadt3D.an,cl=d3?false:BAU.clipAus(g,X0,Y0,n,TS,0,0);for(const q of this.init()){if(!this.ok(q))continue;
  if(q.x+N+1<=X0||q.x-1>=X0+n||q.y+N+1<=Y0||q.y-1>=Y0+n)continue;
  const im=d3?this.bodenBild(q):q.i;if(!im)continue;
  g.drawImage(im,(q.x-1-X0)*TS,(q.y-1-Y0)*TS,(N+2)*TS,(N+2)*TS)}if(cl)g.restore()},
 /* liegt das Haus ganz auf gemalten Stücken? dann die Stücke, die es berühren */
 cover(h){if(BAU.haus(h))return null;const N=this.N,L=this.init();if(!L.length)return null;const b=h.bb,inn=(x,y)=>L.some(q=>this.ok(q)&&x>=q.x-.5&&x<=q.x+N+.5&&y>=q.y-.5&&y<=q.y+N+.5);
  if(!inn(b[0],b[1])||!inn(b[2],b[1])||!inn(b[0],b[3])||!inn(b[2],b[3]))return null;
  return L.filter(q=>this.ok(q)&&!(q.x+N+1<=b[0]||q.x-1>=b[2]||q.y+N+1<=b[1]||q.y-1>=b[3]))}};
