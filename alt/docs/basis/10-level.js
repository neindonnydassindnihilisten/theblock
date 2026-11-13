/* Level: Kacheln, Stadtgenerator, Blöcke, Fahrspuren, Level-Codes */
const T={PAPER:0,ROAD:1,WALK:2,GRASS:3,WATER:4,BUILD:5,FENCE:6,TREE:7,HOF:8,BRIDGE:9,RAMPN:10,RAMPE:11,RAMPS:12,RAMPW:13,SAND:14};
const isRoadT=t=>t===T.ROAD||t===T.BRIDGE||(t>=T.RAMPN&&t<=T.RAMPW);
const isSolidT=t=>t===T.BUILD||t===T.TREE||t===T.FENCE;
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]]; /* N O S W */
class Level{
 constructor(w,h,name='Unbenannt'){this.w=w;this.h=h;this.name=name;
  this.t=new Uint8Array(w*h);this.ht=new Uint8Array(w*h);this.st=new Uint8Array(w*h);
  this.obj=[];this.own=[];this.spawn={x:w/2,y:h/2}}
 i(x,y){return y*this.w+x}
 inb(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h}
 get(x,y){return this.inb(x,y)?this.t[y*this.w+x]:T.BUILD}
 h_(x,y){return this.inb(x,y)?this.ht[y*this.w+x]:0}
 set(x,y,t,h=0,s=0){if(!this.inb(x,y))return;const i=y*this.w+x;this.t[i]=t;this.ht[i]=h;this.st[i]=s}
 rect(x0,y0,x1,y1,t,h=0,s=0){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)this.set(x,y,t,h,s)}
 solidAt(px,py){const x=floor(px),y=floor(py);if(!this.inb(x,y))return true;return isSolidT(this.t[y*this.w+x])}
 clone(){const L=new Level(this.w,this.h,this.name);L.t.set(this.t);L.ht.set(this.ht);L.st.set(this.st);
  L.obj=this.obj.map(o=>({...o}));L.own=this.own.map(o=>o.slice());L.spawn={...this.spawn};L.dz=this.dz?JSON.parse(JSON.stringify(this.dz)):null;if(this.stree)L.stree=new Set(this.stree);return L}
}
/* --- Stadtgenerator --- */
const PING_LIFE=9;   /* So lange bleibt eine Markierung stehen */
const DAYSECS=600,DAYRATE=24/DAYSECS;   /* Ein voller Tag dauert zehn echte Minuten */
/* Lichtstimmung nach Uhrzeit: n = Dunkelheit, w = warmer Einschlag fuer Morgen und Abend */
function dayPhase(h){
 let n;
 if(h<4.5||h>=21.5)n=1;
 else if(h<6.8)n=1-(h-4.5)/2.3;
 else if(h<18.5)n=0;
 else n=(h-18.5)/3;
 const bump=(c,wd)=>max(0,1-abs(h-c)/wd);
 const wm=bump(6.6,1.9),ab=bump(19.4,2.1);
 return{n:clamp(n,0,1)*.74,w:max(wm*.5,ab*.62),col:ab>wm?'#ff9a4a':'#ffb870'}}
const CITY_SIZE=400;
function genCuts(n,R){const a=[];let p=2,i=0;for(;;){const w=(i%3===1)?6:4;a.push([p,w]);p+=w+19+floor(R()*7);i++;if(p+w+16>=n-3){a.push([n-6,4]);break}}return a}
function genCity(seed=7,name='Beton City'){
 const R=RNG(seed),W=CITY_SIZE,H=CITY_SIZE,L=new Level(W,H,name);
 L.rect(0,0,W-1,H-1,T.WALK);
 const xs=genCuts(W,R),ys=genCuts(H,R);
 const cols=xs.length-1,rows=ys.length-1,riverRow=clamp(round(rows*.64),2,rows-2);
 /* Viertel: jede Zelle gehoert zum naechsten Viertelkern (CITY_DIST in 15-viertel.js).
    Ein festes Rauschen macht die Grenzen krumm, der Fluss trennt Nord und Sued. */
 const rv=(riverRow+.5)/rows,hn=(a,b,c)=>{const q=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return q-floor(q)};
 const cellD=[];
 for(let iy=0;iy<rows;iy++){const row=[];for(let ix=0;ix<cols;ix++){const nx=(ix+.5)/cols,ny=(iy+.5)/rows;let bi=-1,bd=1e9;
   if(iy!==riverRow)CITY_DIST.forEach((q,i)=>{if((q.y<rv)!==(ny<rv))return;const d=hypot(nx-q.x,ny-q.y)*q.w+(hn(ix,iy,i)-.5)*.13;if(d<bd){bd=d;bi=i}});
   row.push(bi)}cellD.push(row)}
 const DOF=(ix,iy)=>{const v=cellD[iy]&&cellD[iy][ix];return v>=0?VK[CITY_DIST[v].k]:null};
 /* Stadtpark ueber zwei mal zwei Bloecke (Lage vorab, dort bleiben die Kreuzungen gerade) */
 const px=floor(cols/2)-1,py=max(1,floor(riverRow*.42));
 /* Versetzte Kreuzungen: in alten Vierteln knickt jede Querstrasse ein Stueck ab */
 const off=[];for(let ix=0;ix<=cols;ix++)off.push(new Array(rows).fill(0));
 for(let iy=0;iy<rows;iy++)for(let ix=1;ix<cols;ix++){
  if(iy===riverRow||(ix>=px&&ix<=px+2&&iy>=py&&iy<=py+1))continue;
  const A=DOF(ix-1,iy),B=DOF(ix,iy),j=max(A&&A.jog||0,B&&B.jog||0);if(!j)continue;
  /* Jeder Block bleibt mindestens 12 Felder breit */
  const lo=max(-j,xs[ix-1][0]+off[ix-1][iy]+xs[ix-1][1]+12-xs[ix][0]),hi=min(j,xs[ix+1][0]-12-xs[ix][1]-xs[ix][0]);
  if(hi>=lo)off[ix][iy]=lo+floor(R()*(hi-lo+1))}
 const VX=(ix,iy)=>xs[ix][0]+off[ix][iy];
 /* Auch waagerecht versetzt: zwischen zwei Laengsstrassen springt die Querstrasse ein Stueck hoch oder runter (nur wo die Laengsstrassen dort gerade sind) */
 const offY=[];for(let ix=0;ix<cols;ix++)offY.push(new Array(rows+1).fill(0));
 for(let iy=1;iy<rows;iy++)for(let ix=0;ix<cols;ix++){
  if(iy===riverRow||iy===riverRow+1||(ix>=px-1&&ix<=px+2&&iy>=py&&iy<=py+2))continue;
  if(off[ix][iy-1]!==off[ix][iy]||off[ix+1][iy-1]!==off[ix+1][iy])continue;
  const A=DOF(ix,iy-1),B=DOF(ix,iy),j=max(A&&A.jog||0,B&&B.jog||0);if(!j||R()<.3)continue;
  const lo=max(-j,ys[iy-1][0]+offY[ix][iy-1]+ys[iy-1][1]+12-ys[iy][0]),hi=min(j,ys[iy+1][0]-12-ys[iy][1]-ys[iy][0]);
  if(hi>=lo)offY[ix][iy]=lo+floor(R()*(hi-lo+1))}
 const HY=(ix,b)=>ys[b][0]+(ix>=0&&ix<cols?offY[ix][b]:0);
 for(let ix=0;ix<=cols;ix++)for(let iy=0;iy<rows;iy++)L.rect(VX(ix,iy),min(HY(ix-1,iy),HY(ix,iy)),VX(ix,iy)+xs[ix][1]-1,max(HY(ix-1,iy+1),HY(ix,iy+1))+ys[iy+1][1]-1,T.ROAD);
 for(let b=0;b<=rows;b++)for(let c=0;c<cols;c++){const rA=clamp(b-1,0,rows-1),rB=clamp(b,0,rows-1);
  const x0=c===0?2:min(VX(c,rA),VX(c,rB)),x1=c===cols-1?W-3:max(VX(c+1,rA),VX(c+1,rB))+xs[c+1][1]-1;L.rect(x0,HY(c,b),x1,HY(c,b)+ys[b][1]-1,T.ROAD)}
 /* Fluss */
 const ry0=ys[riverRow][0]+ys[riverRow][1],ry1=ys[riverRow+1][0]-1;
 for(let y=ry0;y<=ry1;y++)for(let x=0;x<W;x++){let onV=false;for(let ix=0;ix<=cols;ix++){const a=VX(ix,riverRow);if(x>=a&&x<a+xs[ix][1]){onV=true;break}}L.set(x,y,onV&&(x<W-6)?T.BRIDGE:T.WATER)}
 /* Ufer: der Fluss schlaengelt sich, an beiden Raendern Wiese mit Sandstreifen und ein paar Baeumen */
 for(let x=0;x<W;x++){if(L.get(x,ry0)===T.BRIDGE||L.get(x,ry1)===T.BRIDGE)continue;
  const top=clamp(round(1.7+1.5*sin(x*.043+1.3)+.9*sin(x*.117+.4)),0,4),bot=clamp(round(1.7+1.5*sin(x*.039+4.1)+.9*sin(x*.109+2.2)),0,4);
  for(let k=0;k<top;k++)L.set(x,ry0+k,k===top-1?T.SAND:T.GRASS);
  for(let k=0;k<bot;k++)L.set(x,ry1-k,k===bot-1?T.SAND:T.GRASS);
  if(top>=3&&x%11===3&&R()<.6)L.set(x,ry0,T.TREE,1,floor(R()*4));
  if(bot>=3&&x%13===7&&R()<.6)L.set(x,ry1,T.TREE,1,floor(R()*4))}
 const cellR=(ix,iy)=>({x0:VX(ix,iy)+xs[ix][1],x1:VX(ix+1,iy)-1,y0:HY(ix,iy)+ys[iy][1],y1:HY(ix,iy+1)-1,ix,iy});
 let CUR=null;const sty=()=>CUR&&CUR.st?P(CUR.st):floor(R()*3);
 const pickI=(a,b)=>a+floor(R()*(b-a+1));
 const P=a=>a[floor(R()*a.length)];
 const addObj=o=>L.obj.push(o);
 const spot=(r,test,tries=120)=>{for(let k=0;k<tries;k++){const x=pickI(r.x0,r.x1),y=pickI(r.y0,r.y1);if(test(x,y))return{x,y}}return null};
 const nextToBuild=(x,y)=>DIRS.some(([a,b])=>L.get(x+a,y+b)===T.BUILD);
 const freeWalk=(x,y)=>{const t=L.get(x,y);return(t===T.WALK||t===T.HOF)&&!L.obj.some(o=>o.x===x&&o.y===y)};
 const house=(x0,y0,x1,y1,h,s)=>L.rect(x0,y0,x1,y1,T.BUILD,h,s);
 const trees=(r,n,t=T.GRASS)=>{for(let k=0;k<n;k++){const p=spot(r,(x,y)=>L.get(x,y)===t);if(p)L.set(p.x,p.y,T.TREE,1,floor(R()*4))}};
 const round2=(cx,cy,rad,t)=>{for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++)if(x*x+y*y<rad*rad+1)L.set(cx+x,cy+y,t)};
 function split(x0,y0,x1,y1,hmin,hmax,st,big=11){
  const w=x1-x0+1,h=y1-y0+1;
  if(w>big||h>big||(w>7&&h>7&&R()<.3)){const g=R()<.45?3:2;
   if(w>=h&&w>=9){const c=x0+3+floor(R()*(w-6-g));L.rect(c,y0,c+g-1,y1,T.WALK);split(x0,y0,c-1,y1,hmin,hmax,st,big);split(c+g,y0,x1,y1,hmin,hmax,st,big);return}
   if(h>=9){const c=y0+3+floor(R()*(h-6-g));L.rect(x0,c,x1,c+g-1,T.WALK);split(x0,y0,x1,c-1,hmin,hmax,st,big);split(x0,c+g,x1,y1,hmin,hmax,st,big);return}}
  if(w<2||h<2)return;
  if(w>=6&&h>=6&&R()<(big<11?.08:.22)){L.rect(x0,y0,x1,y1,T.GRASS);trees({x0,y0,x1,y1},2+floor(w*h/10));return}
  house(x0,y0,x1,y1,hmin+floor(R()*(hmax-hmin+1)),st)}
 const FILL={
  city(r,hi=4){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);split(r.x0+2,r.y0+2,r.x1-2,r.y1-2,2,hi,sty())},
  /* Dicht bebaut: viele kleine Haeuser, enge Durchgaenge */
  dense(r,hi=4){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);split(r.x0+2,r.y0+2,r.x1-2,r.y1-2,2,hi,sty(),7)},
  court(r,hi=3){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const st=sty(),h=2+floor(R()*(hi-1)),x0=r.x0+2,y0=r.y0+2,x1=r.x1-2,y1=r.y1-2,th=4;
   house(x0,y0,x1,y0+th,h,st);house(x0,y1-th,x1,y1,h,st);house(x0,y0,x0+th,y1,h,st);house(x1-th,y0,x1,y1,h,st);
   const mx=(x0+x1)>>1,my=(y0+y1)>>1;L.rect(mx-1,y0,mx+1,y1,T.WALK);L.rect(x0,my-1,x1,my+1,T.WALK);
   L.rect(x0+th+1,y0+th+1,x1-th-1,y1-th-1,T.GRASS);L.rect(mx-1,y0,mx+1,y1,T.WALK);L.rect(x0,my-1,x1,my+1,T.WALK);trees({x0:x0+th+1,y0:y0+th+1,x1:x1-th-1,y1:y1-th-1},8)},
  suburb(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.GRASS);
   const c=(r.x0+r.x1)>>1;L.rect(c,r.y0+1,c+2,r.y1-1,T.WALK);
   for(let y=r.y0+3;y<r.y1-3;y+=7)for(const sx of[r.x0+3,c+5]){const w=3+floor(R()*2);if(sx+w<r.x1-1)house(sx,y,sx+w,y+3,1,3+floor(R()*2))}
   trees(r,20)},
  park(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.GRASS);
   const cx=(r.x0+r.x1)>>1,cy=(r.y0+r.y1)>>1,w=r.x1-r.x0,h=r.y1-r.y0;
   round2(cx+floor(w*.2),cy+floor(h*.2),floor(min(w,h)*.2),T.WATER);
   L.rect(cx-1,r.y0+1,cx,r.y1-1,T.WALK);L.rect(r.x0+1,cy-1,r.x1-1,cy,T.WALK);
   trees(r,floor(w*h/14))},
  plaza(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const cx=(r.x0+r.x1)>>1,cy=(r.y0+r.y1)>>1;
   for(let y=r.y0+2;y<r.y1-1;y+=5)for(let x=r.x0+2;x<r.x1-1;x+=5)if(hypot(x-cx,y-cy)>5)L.set(x,y,T.TREE,1,floor(R()*4));
   round2(cx,cy,3,T.GRASS);round2(cx,cy,2,T.WATER);
   for(let k=0;k<7;k++){const p=spot(r,(x,y)=>L.get(x,y)===T.WALK&&hypot(x-cx,y-cy)>4);if(p)L.set(p.x,p.y,T.FENCE)}},
  sport(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);L.rect(r.x0+3,r.y0+3,r.x1-3,r.y1-3,T.GRASS);L.rect(r.x0+5,r.y0+5,r.x1-5,r.y1-5,T.WALK);L.rect(r.x0+6,r.y0+6,r.x1-6,r.y1-6,T.GRASS);trees(r,6)},
  docks(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.HOF);
   const n=2+floor(R()*2);for(let k=0;k<n;k++){const w=4+floor(R()*5),h=4+floor(R()*4),x=pickI(r.x0+3,max(r.x0+3,r.x1-w-3)),y=pickI(r.y0+3,max(r.y0+3,r.y1-h-3));house(x,y,x+w,y+h,1+floor(R()*2),5)}
   for(let k=0;k<12;k++){const p=spot(r,(x,y)=>L.get(x,y)===T.HOF);if(p)L.set(p.x,p.y,T.BUILD,1,6+floor(R()*2))}
   for(let k=0;k<12;k++){const p=spot(r,(x,y)=>L.get(x,y)===T.HOF);if(p)L.set(p.x,p.y,T.FENCE)}},
  /* Blockrandbebauung: Haeuser aussen, Hinterhof innen, Durchfahrt zur Strasse */
  hof(r,hi=4){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);
   const x0=r.x0+2,y0=r.y0+2,x1=r.x1-2,y1=r.y1-2,th=2+floor(R()*2),st=sty(),h=2+floor(R()*(hi-1));
   if(x1-x0<2*th+3||y1-y0<2*th+3){FILL.city(r,hi);return}
   house(x0,y0,x1,y0+th,h,st);house(x0,y1-th,x1,y1,h,st);
   house(x0,y0+th+1,x0+th,y1-th-1,h,st);house(x1-th,y0+th+1,x1,y1-th-1,h,st);
   L.rect(x0+th+1,y0+th+1,x1-th-1,y1-th-1,T.HOF);
   const mx=pickI(x0+th+2,max(x0+th+2,x1-th-2));L.rect(mx,y0,mx+1,y0+th,T.HOF);   /* Toreinfahrt */
   if(R()<.5){const my=pickI(y0+th+2,max(y0+th+2,y1-th-2));L.rect(x1-th,my,x1,my+1,T.HOF)}
   L.zones.push({k:'hof',x0:x0+th+1,y0:y0+th+1,x1:x1-th-1,y1:y1-th-1})},
  /* Imbissmeile: enge Gasse mit Staenden auf beiden Seiten */
  asia(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);
   const x0=r.x0+2,y0=r.y0+2,x1=r.x1-2,y1=r.y1-2,st=sty(),my=(y0+y1)>>1;
   house(x0,y0,x1,my-3,2+floor(R()*3),st);house(x0,my+3,x1,y1,2+floor(R()*3),st);
   L.rect(x0,my-2,x1,my+2,T.WALK);
   L.zones.push({k:'asia',x0,y0:my-2,x1,y1:my+2});
   for(let k=0;k<4;k++){const p=spot({x0,y0:my-2,x1,y1:my+2},(x,y)=>L.get(x,y)===T.WALK&&!L.obj.some(o=>o.x===x&&o.y===y));
    if(p&&k===0&&(L._kl=(L._kl||0)+1)<=6)addObj({k:'shop',x:p.x,y:p.y,s:'klinik'})}},
  lot(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.HOF);
   L.zones.push({k:'park',x0:r.x0+1,y0:r.y0+1,x1:r.x1-1,y1:r.y1-1});
   house(r.x0+3,r.y0+3,r.x0+8,r.y0+8,2,4);
   for(let y=r.y0+11;y<r.y1-2;y+=3)for(let x=r.x0+3;x<r.x1-2;x+=3)if(R()<.42)addObj({k:'car',x,y,c:P(['kritz','klammer','limo','van','sport','taxi']),a:0})},
  /* Hochhaeuser mit Vorplatz */
  tower(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const w=r.x1-r.x0+1,h=r.y1-r.y0+1,hi=CUR&&CUR.hi?CUR.hi:[4,6];
   const n=w>=28?2:1,gw=floor((w-4-(n-1)*4)/n);
   for(let k=0;k<n;k++){const x0=r.x0+2+k*(gw+4),tw=clamp(gw-2,4,12),th=clamp(h-8,4,12),ox=x0+floor((gw-tw)/2),oy=r.y0+3+floor(R()*max(1,h-th-5));
    house(ox,oy,ox+tw-1,oy+th-1,max(4,hi[0])+floor(R()*(hi[1]-max(4,hi[0])+1)),R()<.75?11:sty())}
   for(let y=r.y0+2;y<r.y1-1;y+=4)for(let x=r.x0+2;x<r.x1-1;x+=4)if(L.get(x,y)===T.WALK&&!nextToBuild(x,y)&&R()<.45)L.set(x,y,T.TREE,1,floor(R()*4))},
  /* Villen: Grundstuecke mit Zaun, Garten, Pool und Einfahrt */
  villa(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const w=r.x1-r.x0+1,n=w>=36?3:w>=23?2:1,pw=floor((w-2)/n);
   if(r.y1-r.y0<11||pw<9){FILL.suburb(r);return}
   for(let k=0;k<n;k++){const x0=r.x0+1+k*pw,x1=k===n-1?r.x1-1:x0+pw-1,y0=r.y0+1,y1=r.y1-1,gx=(x0+x1)>>1;
    L.rect(x0,y0,x1,y1,T.GRASS);
    for(let x=x0;x<=x1;x++){if(abs(x-gx)>1)L.set(x,y1,(x-x0)%3?T.FENCE:T.TREE,1,floor(R()*4));L.set(x,y0,(x-x0)%3?T.FENCE:T.TREE,1,floor(R()*4))}
    for(let y=y0+1;y<y1;y++){L.set(x0,y,(y-y0)%3?T.FENCE:T.TREE,1,floor(R()*4));L.set(x1,y,(y-y0)%3?T.FENCE:T.TREE,1,floor(R()*4))}
    const hw=clamp(floor((x1-x0)*.55),5,11),hh=clamp(floor((y1-y0)*.38),4,8),hx=x0+2+floor(R()*max(1,x1-x0-3-hw)),hy=y0+2;
    house(hx,hy,hx+hw-1,hy+hh-1,1+floor(R()*2),9);
    if(R()<.6&&hy+hh+2<y1-4)house(hx,hy+hh,hx+floor(hw/2),hy+hh+1,1,9);
    L.rect(gx-1,hy+hh,gx,y1,T.WALK);
    const qx=gx+2,qy=hy+hh+2;if(qx+4<x1&&qy+3<y1-1){L.rect(qx-1,qy-1,qx+4,qy+3,T.WALK);L.rect(qx,qy,qx+3,qy+2,T.WATER)}
    else{const qx2=x0+2;if(qx2+4<gx-2&&qy+3<y1-1){L.rect(qx2-1,qy-1,qx2+4,qy+3,T.WALK);L.rect(qx2,qy,qx2+3,qy+2,T.WATER)}}
    trees({x0:x0+1,y0:y0+1,x1:x1-1,y1:y1-1},3);
    if(R()<.7)addObj({k:'car',x:gx-1,y:y1-3,c:P(['sport','limo','sport']),a:0})}},
  /* Plattenbau: lange Riegel mit Durchgang, Wiese, Parkplatz */
  platte(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const w=r.x1-r.x0+1,h=r.y1-r.y0+1,hi=CUR&&CUR.hi?CUR.hi:[5,6];
   if(w<13||h<13){FILL.dense(r,hi[1]);return}
   L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.GRASS);
   const along=w>=h,len=along?w:h,dep=along?h:w,n=dep>=21?2:1;
   for(let k=0;k<n;k++){const o=n===1?floor((dep-3)/2):3+k*(dep-9);const gap=floor(len/2)+floor(R()*5)-2;
    const seg=(a0,a1)=>{const hh=hi[0]+floor(R()*(hi[1]-hi[0]+1));if(along)house(r.x0+a0,r.y0+o,r.x0+a1,r.y0+o+2,hh,10);else house(r.x0+o,r.y0+a0,r.x0+o+2,r.y0+a1,hh,10)};
    seg(3,gap-2);seg(gap+2,len-4)}
   if(along)L.rect(r.x0+3,r.y1-3,r.x1-3,r.y1-2,T.HOF);else L.rect(r.x1-3,r.y0+3,r.x1-2,r.y1-3,T.HOF);
   trees(r,4+floor(w*h/90))},
  /* Fabrik: Halle, Schornstein, Zaun, Container auf dem Hof */
  works(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const w=r.x1-r.x0+1,h=r.y1-r.y0+1;
   if(w<13||h<13){FILL.lot(r);return}
   L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.HOF);
   const hw=max(6,floor(w*.5)),hh=max(5,floor(h*.42)),x=r.x0+3+floor(R()*max(1,w-hw-6)),y=r.y0+3;
   house(x,y,min(r.x1-3,x+hw),min(r.y1-5,y+hh),2,5);
   const cx=min(r.x1-3,x+hw+2);if(L.get(cx,y)===T.HOF)L.set(cx,y,T.BUILD,7,10);
   const mx=(r.x0+r.x1)>>1;for(let xx=r.x0+1;xx<=r.x1-1;xx++)if(abs(xx-mx)>2){if(L.get(xx,r.y0+1)===T.HOF)L.set(xx,r.y0+1,T.FENCE);if(L.get(xx,r.y1-1)===T.HOF)L.set(xx,r.y1-1,T.FENCE)}
   for(let k=0;k<10;k++){const p=spot({x0:r.x0+2,y0:r.y0+2,x1:r.x1-2,y1:r.y1-2},(x,y)=>L.get(x,y)===T.HOF&&!nextToBuild(x,y));if(p)L.set(p.x,p.y,T.BUILD,1,6+floor(R()*2))}
   L.zones.push({k:'hof',x0:r.x0+2,y0:r.y0+2,x1:r.x1-2,y1:r.y1-2})},
  beach(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.SAND);L.rect(r.x0,r.y0,r.x1,r.y0+1,T.WALK);L.rect(r.x0,r.y0,r.x0+1,r.y1,T.WALK);
   for(let k=0;k<9;k++){const p=spot(r,(x,y)=>L.get(x,y)===T.SAND);if(p)L.set(p.x,p.y,T.TREE,1,floor(R()*4))}}
 };
 L.zones=[];
 const blocks=[],merged=new Set();
 const parkR={x0:cellR(px,py).x0,x1:cellR(px+1,py).x1,y0:cellR(px,py).y0,y1:cellR(px,py+1).y1,g:NONE,kind:'park'};
 merged.add(px+','+py);merged.add(px+1+','+py);merged.add(px+','+(py+1));merged.add(px+1+','+(py+1));
 FILL.park(parkR);blocks.push(parkR);L.own.push([parkR.x0,parkR.y0,NONE]);
 /* Grosse Grundstuecke: in reichen und Industrie-Vierteln werden zwei Bloecke einer, die Querstrasse endet dann an einer Einmuendung */
 const wide=new Set(),tall=new Set(),skip=new Set(),free=k=>!merged.has(k)&&!skip.has(k)&&!wide.has(k)&&!tall.has(k);
 for(let iy=0;iy<rows;iy++)for(let ix=0;ix<cols;ix++){if(iy===riverRow)continue;const k=ix+','+iy,D=DOF(ix,iy);
  if(!D||!D.merge||!free(k))continue;
  if(ix<cols-1&&free(ix+1+','+iy)&&D===DOF(ix+1,iy)&&offY[ix][iy]===offY[ix+1][iy]&&offY[ix][iy+1]===offY[ix+1][iy+1]&&R()<D.merge){wide.add(k);skip.add(ix+1+','+iy);continue}
  /* auch nach unten, wenn beide Zellen gleich breit sind (keine versetzte Kreuzung) */
  if(iy+1<rows&&iy+1!==riverRow&&free(ix+','+(iy+1))&&D===DOF(ix,iy+1)&&off[ix][iy]===off[ix][iy+1]&&off[ix+1][iy]===off[ix+1][iy+1]&&R()<D.merge*.7){tall.add(k);skip.add(ix+','+(iy+1))}}
 const small=['asia','court','hof','villa','platte','tower','sport','park','docks','works','suburb'];
 const fillAs=(r,kind,D)=>{CUR=D;const w=r.x1-r.x0+1,h=r.y1-r.y0+1;if((w<13||h<13)&&small.includes(kind))kind=w<6||h<6?'plaza':'dense';
  r.kind=kind;const hi=D&&D.hi?D.hi[1]:3;if(kind==='city'||kind==='court'||kind==='hof'||kind==='dense')FILL[kind](r,hi);else FILL[kind](r)};
 for(let iy=0;iy<rows;iy++)for(let ix=0;ix<cols;ix++){
  const key=ix+','+iy;if(iy===riverRow||merged.has(key)||skip.has(key))continue;
  const r=cellR(ix,iy);if(wide.has(key))r.x1=cellR(ix+1,iy).x1;if(tall.has(key))r.y1=cellR(ix,iy+1).y1;
  const di=cellD[iy][ix],D=di>=0?VK[CITY_DIST[di].k]:VK.altstadt;
  const nx=(ix+.5)/cols;let g=NONE,kind=P(D.fills);
  if(D.gang!==undefined){g=R()<(D.gp||.88)?D.gang:NONE;if(g===NONE)kind=P(['plaza','sport','park'])}
  if(iy===riverRow+1&&nx>.62&&D===VK.industrie&&R()<.75)kind='beach';
  r.g=g;r.d=di;
  /* Nebenstrasse: dichte Viertel bekommen schmale Strassen quer durch grosse Bloecke */
  const w=r.x1-r.x0+1,h=r.y1-r.y0+1;
  if(D.gasse&&kind!=='beach'&&(w>=21||h>=21)&&R()<D.gasse){
   const parts=[];
   if(w>=h){const c=r.x0+floor(w/2)-1+floor(R()*5)-2;L.rect(c,r.y0,c+2,r.y1,T.ROAD);parts.push({...r,x1:c-1},{...r,x0:c+3})}
   else{const c=r.y0+floor(h/2)-1+floor(R()*5)-2;L.rect(r.x0,c,r.x1,c+2,T.ROAD);parts.push({...r,y1:c-1},{...r,y0:c+3})}
   for(const q of parts){fillAs(q,P(D.fills),D);blocks.push(q);L.own.push([q.x0,q.y0,g])}
   continue}
  fillAs(r,kind,D);blocks.push(r);
  L.own.push([r.x0,r.y0,g])}
 CUR=null;
 L.dz={list:CITY_DIST.map(q=>q.n?{k:q.k,n:q.n}:{k:q.k}),xs:xs.map(a=>a[0]),ys:ys.map(a=>a[0]),c:cellD,o:off,oy:offY};
 /* Baeche quer durch Gruenflaechen, mit Schanzen auf beiden Seiten.
    Sie liegen bewusst abseits der Fahrbahnen, damit die Verkehrs-KI nicht hineinfaehrt. */
 {const cand=blocks.filter(b=>['park','suburb','sport','plaza'].includes(b.kind)&&b.x1-b.x0>14&&b.y1-b.y0>14);
  let made=0;
  for(const b of cand.sort(()=>R()-.5)){
   if(made>=4)break;
   const horiz=R()<.5,wide=1+(R()<.45?1:0);
   const cx=(b.x0+b.x1)>>1,cy=(b.y0+b.y1)>>1;
   let ok=true;
   const line=[];
   if(horiz){for(let x=b.x0+2;x<=b.x1-2;x++)for(let w=0;w<=wide;w++)line.push([x,cy+w])}
   else{for(let y=b.y0+2;y<=b.y1-2;y++)for(let w=0;w<=wide;w++)line.push([cx+w,y])}
   for(const[x,y]of line){const t=L.get(x,y);if(t===T.BUILD||isRoadT(t)||t===T.WATER){ok=false;break}}
   if(!ok)continue;
   for(const[x,y]of line)L.set(x,y,T.WATER);
   /* Anlauf und Schanze beidseits: zwei Felder Gras, dann die Rampe direkt am Ufer */
   if(horiz){
    for(let x=b.x0+3;x<=b.x1-3;x+=6){
     if(L.get(x,cy-3)===T.BUILD||L.get(x,cy+wide+3)===T.BUILD)continue;
     for(let k=1;k<=2;k++){if(L.get(x,cy-k)!==T.WATER)L.set(x,cy-k,k===1?T.RAMPS:T.GRASS);
      if(L.get(x,cy+wide+k)!==T.WATER)L.set(x,cy+wide+k,k===1?T.RAMPN:T.GRASS)}}}
   else{
    for(let y=b.y0+3;y<=b.y1-3;y+=6){
     if(L.get(cx-3,y)===T.BUILD||L.get(cx+wide+3,y)===T.BUILD)continue;
     for(let k=1;k<=2;k++){if(L.get(cx-k,y)!==T.WATER)L.set(cx-k,y,k===1?T.RAMPE:T.GRASS);
      if(L.get(cx+wide+k,y)!==T.WATER)L.set(cx+wide+k,y,k===1?T.RAMPW:T.GRASS)}}}
   made++}}
 /* Startblock mitten im Niemandsland */
 const neutral=blocks.filter(b=>b.g===NONE&&b.kind!=='park'&&b.iy<riverRow);
 /* Start im einfachen Teil der Stadt, moeglichst mittig: man faengt unten an */
 const plain=neutral.filter(b=>b.d>=0&&VK[CITY_DIST[b.d].k].cls<=1&&b.kind!=='plaza'&&b.kind!=='dense'),hs=plain.length?plain:neutral;
 const home=hs.slice().sort((a,b)=>hypot(a.x0-W/2,a.y0-H*.4)-hypot(b.x0-W/2,b.y0-H*.4))[0]||blocks[0];
 /* Startpunkt mit Platz drumherum (in jede Richtung ein paar Schritte frei) */
 {const open=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-3;a<=3;a++){const t=L.get(x+a,y+b);if(t!==T.WALK&&t!==T.HOF&&t!==T.GRASS)return false}return true};
  const p=spot(home,(x,y)=>L.get(x,y)===T.WALK&&open(x,y),600)||spot({x0:home.x0-8,y0:home.y0-8,x1:home.x1+8,y1:home.y1+8},(x,y)=>L.get(x,y)===T.WALK&&open(x,y),900)||spot(home,(x,y)=>L.get(x,y)===T.WALK&&!nextToBuild(x,y),300)||{x:home.x0,y:home.y0};L.spawn={x:p.x+.5,y:p.y+.5}}
 addObj({k:'car',x:home.x0+1,y:home.y0,c:'kritz',a:0});
 /* Telefone: pro Gang grün, gelb, rot */
 for(const g of[KULI,FILZ,LEUCHT]){const own=blocks.filter(b=>b.g===g).sort(()=>R()-.5);
  for(let lvl=0;lvl<3;lvl++){const b=own[lvl%own.length];const p=spot(b,(x,y)=>freeWalk(x,y)&&L.get(x,y)===T.WALK,300);if(p)addObj({k:'phone',x:p.x,y:p.y,g,lvl})}}
 /* Läden */
 const shopKinds=[];for(let i=0;i<6;i++)shopKinds.push('waffen','lack','presse','kopier','klinik','wache','waffen','lack','bombe');
 /* Kioske: zehn Stueck, moeglichst weit auseinander, jeder mit seiner eigenen Zeitung */
 {const done=[];
  for(const minD of[64,40,22,0]){
   for(const b of blocks.slice().sort(()=>R()-.5)){
    if(done.length>=10)break;
    if(done.some(q=>hypot(q.x-b.x0,q.y-b.y0)<minD))continue;
    const p=spot(b,(x,y)=>freeWalk(x,y)&&L.get(x,y)===T.WALK&&nextToBuild(x,y),500)||spot(b,freeWalk,300);
    if(!p)continue;
    addObj({k:'shop',x:p.x,y:p.y,s:'bude',n:done.length});done.push({x:b.x0,y:b.y0})}
   if(done.length>=10)break}}
 /* Bushaltestellen fuer die Schnellreise */
 {const done=[];
  for(const minD of[58,34,0]){
   for(const b of blocks.slice().sort(()=>R()-.5)){
    if(done.length>=12)break;
    if(done.some(q=>hypot(q.x-b.x0,q.y-b.y0)<minD))continue;
    const p=spot(b,(x,y)=>freeWalk(x,y)&&L.get(x,y)===T.WALK&&DIRS.some(([a,c])=>isRoadT(L.get(x+a,y+c))),500);
    if(!p)continue;
    addObj({k:'bus',x:p.x,y:p.y});done.push({x:b.x0,y:b.y0})}
   if(done.length>=12)break}}
 const shuffled=blocks.slice().sort(()=>R()-.5);
 shopKinds.forEach((s,i)=>{const b=i===0?home:shuffled[i%shuffled.length];const p=spot(b,freeWalk,400);if(p)addObj({k:'shop',x:p.x,y:p.y,s})});
 /* Autohaendler: einer in der Innenstadt, einer im Hafen (eigener Zufall, der Rest der Stadt bleibt gleich) */
 {const R2=RNG(seed*31+7);for(const k of['city','hafen']){const bs=blocks.filter(b=>b.d>=0&&CITY_DIST[b.d]&&CITY_DIST[b.d].k===k&&!['park','beach','villa'].includes(b.kind));if(!bs.length)continue;
  const mx=bs.reduce((a,b)=>a+(b.x0+b.x1)/2,0)/bs.length,my=bs.reduce((a,b)=>a+(b.y0+b.y1)/2,0)/bs.length;bs.sort((a,b)=>hypot((a.x0+a.x1)/2-mx,(a.y0+a.y1)/2-my)-hypot((b.x0+b.x1)/2-mx,(b.y0+b.y1)/2-my));
  let done=false;for(const b of bs.slice(0,6)){for(let t=0;t<300&&!done;t++){const x=b.x0+floor(R2()*(b.x1-b.x0+1)),y=b.y0+floor(R2()*(b.y1-b.y0+1));
    if(L.get(x,y)!==T.WALK||!freeWalk(x,y)||!DIRS.some(([u,v])=>isRoadT(L.get(x+u,y+v))))continue;if(L.obj.some(o=>o.k==='shop'&&hypot(o.x-x,o.y-y)<6))continue;addObj({k:'shop',x,y,s:'autos'});done=true}if(done)break}}}
 /* Fundstücke */
 const picks=['heal','heal','armor','mp','dose','flinte','granate','tinte','flamme','rakete','geld','dose','geld','zettel','rausch','rausch','kombi','leben','zucker','roller','blitz'];
 for(let i=0;i<340;i++){const b=blocks[floor(R()*blocks.length)];const p=spot(b,(x,y)=>{const t=L.get(x,y);return(t===T.WALK||t===T.HOF||t===T.GRASS||t===T.SAND)&&!L.obj.some(o=>o.x===x&&o.y===y)},24);if(p)addObj({k:'pick',x:p.x,y:p.y,p:picks[i%picks.length]})}
 /* Geheime Hefte */
 for(let i=0;i<60;i++){const b=blocks[floor(R()*blocks.length)];const p=spot(b,(x,y)=>{const t=L.get(x,y);return(t===T.WALK||t===T.GRASS)&&DIRS.filter(([a,c])=>isSolidT(L.get(x+a,y+c))).length>=2&&!L.obj.some(o=>o.x===x&&o.y===y)},200);if(p)addObj({k:'heft',x:p.x,y:p.y})}
 /* Straßenbäume (vom Kollegen, V18): kleine Grünflächen im Gehweg, versetzt zu den Laternen.
    Eigener Zufall, damit der Rest der Stadt und alte Spielstände gleich bleiben; L.stree merkt sie sich. */
 {const RT=RNG(seed*53+11);L.stree=new Set();
  for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
   if(L.get(x,y)!==T.WALK)continue;
   const sd=DIRS.find(([a,b])=>isRoadT(L.get(x+a,y+b)));if(!sd)continue;
   const[a,b]=sd;
   /* nur wo der Gehweg mindestens zwei Felder breit ist, damit der Weg frei bleibt */
   if(L.get(x-a,y-b)!==T.WALK)continue;
   const along=a?y:x,side=(a+b)>0?0:1;
   if(along%16!==side*8+4)continue;          /* genau zwischen zwei Laternen */
   if(L.obj.some(o=>o.x===x&&o.y===y))continue;
   if(RT()<.35)continue;
   L.set(x,y,T.TREE,1,floor(RT()*4));L.stree.add(L.i(x,y))}}
 /* Lagerhallen: Tore erst ganz zum Schluss und mit eigenem Zufall, damit sich nichts anderes verschiebt */
 {const rh=RNG(seed*97+31),gesehen=new Uint8Array(L.w*L.h);
  for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
   const i=L.i(x,y);
   if(gesehen[i]||L.get(x,y)!==T.BUILD||L.st[i]!==5)continue;
   /* zusammenhängende Hallenfläche einsammeln */
   let x0=x,x1=x,y0=y,y1=y,n=0;const stapel=[[x,y]];gesehen[i]=1;
   while(stapel.length){const[a,b2]=stapel.pop();n++;
    if(a<x0)x0=a;if(a>x1)x1=a;if(b2<y0)y0=b2;if(b2>y1)y1=b2;
    for(const[dx,dy]of DIRS){const u=a+dx,v=b2+dy,j=L.i(u,v);
     if(!L.inb(u,v)||gesehen[j]||L.get(u,v)!==T.BUILD||L.st[j]!==5)continue;
     gesehen[j]=1;stapel.push([u,v])}}
   if(n<24)continue;                       /* nur die großen Hallen */
   const mx=(x0+x1)>>1;
   /* Tor auf ein freies Feld unter der Südwand; belegte Felder (Kiosk, Telefon) auslassen */
   let gesetzt=false;
   for(let ty=y1+1;ty<=min(L.h-2,y1+3)&&!gesetzt;ty++)
    for(const tx of[mx,mx-1,mx+1,mx-2,mx+2]){const t=L.get(tx,ty);
     if(t!==T.HOF&&t!==T.WALK)continue;
     if(L.obj.some(o=>abs(o.x-tx)<2&&abs(o.y-ty)<2))continue;
     addObj({k:'halle',x:tx,y:ty,w:x1-x0+1,h:y1-y0+1});gesetzt=true;break}
   void rh}}
 /* Schanzen: über den Fluss und auf zwei langen Straßen */
 for(const q of[1,4,7]){if(!xs[q+1])continue;const x=xs[q][0]+xs[q][1]+8;L.set(x,ry0-1,T.RAMPS);L.set(x+1,ry0-1,T.RAMPS);L.set(x,ry0-2,T.ROAD);L.set(x+1,ry0-2,T.ROAD)}
 for(const q of[2,5,8]){if(!ys[q]||q===riverRow||q===riverRow+1)continue;const x=xs[1][0]+xs[1][1]+9;L.set(x,HY(1,q)+1,T.RAMPE);L.set(x,HY(1,q)+2,T.RAMPE)}
 return L}
/* --- Blöcke: alles, was von Straßen und Wasser eingeschlossen ist --- */
/* Zehn Blaetter, in jedem Bezirk ein anderes */
const ZEITUNGEN=['Betonblatt','Der Dosenbote','Hofpost','Nachtkurier','Gleis-Anzeiger','Hafenecho','Stadtteilblatt','Der Aufschrei','Wandzeitung','Abendkanne'];
const BLOCK_NAMES=['Betonhof','Boom-Bap-Allee','Fatcap-Gasse','Kassettenhof','Hinterhof 7','Eastside','Gleis 9','Yard 99','Hall of Fame','Plattenbau','Breakerplatz','Cypher-Eck','Kopfdreh-Platz','Windmill-Ecke','Freeze-Straße','Bombing-Ecke','Throw-Up-Allee','Silverstrecke','Nachtlinie','Tunnel 3','Pappkarton','Basskeller','Ghettoblaster-Eck','Skinny-Cap-Weg','Klackerstraße','Whole-Car-Gasse','Bahnhof Süd','Südkurve','Am Wasserturm','Laternenparkplatz','Kiosk-Eck','Dönerplatz','Tapedeck','Vinylhof','Schallplattenweg','Hochbahn','Unterführung','Blockparty','Kettenkarussell','Mikrofonplatz','Westside','Neonmeile','Skatepark','Haltestelle 12','Dosenkeller','Stadtrand','Mitternacht','Zwei-Turntables','Rohbau','Letzte Runde'];
function computeBlocks(L){
 const bo=new Int16Array(L.w*L.h).fill(-1),bl=[],st=[];
 const passable=i=>{const t=L.t[i];return !isRoadT(t)&&t!==T.WATER};
 for(let i=0;i<bo.length;i++){
  if(bo[i]!==-1||!passable(i))continue;
  const id=bl.length,b={id,tiles:[],x0:1e9,y0:1e9,x1:-1,y1:-1,sx:0,sy:0};
  bo[i]=id;st.push(i);
  while(st.length){const c=st.pop(),x=c%L.w,y=(c/L.w)|0;b.tiles.push(c);b.sx+=x;b.sy+=y;
   b.x0=min(b.x0,x);b.y0=min(b.y0,y);b.x1=max(b.x1,x);b.y1=max(b.y1,y);
   for(const[a,d]of DIRS){const nx=x+a,ny=y+d;if(!L.inb(nx,ny))continue;const n=ny*L.w+nx;if(bo[n]===-1&&passable(n)){bo[n]=id;st.push(n)}}}
  bl.push(b)}
 let nameI=0;
 const out=[];
 for(const b of bl){
  const area=b.tiles.length,box=(b.x1-b.x0+1)*(b.y1-b.y0+1);
  b.claim=area>=24&&area/box>.3;
  b.cx=b.sx/area+.5;b.cy=b.sy/area+.5;b.owner=NONE;
  if(b.claim){
   {const n=nameI++,r=floor(n/BLOCK_NAMES.length);b.name=BLOCK_NAMES[n%BLOCK_NAMES.length]+(r?' '+(r+1):'')}
   let best=null,bd=1e9;
   for(const i of b.tiles){const x=i%L.w,y=(i/L.w)|0;if(L.t[i]!==T.WALK&&L.t[i]!==T.HOF)continue;
    const nb=DIRS.some(([a,c])=>L.get(x+a,y+c)===T.BUILD),d=hypot(x-b.cx,y-b.cy)+(nb?0:4);
    if(d<bd){bd=d;best={x:x+.5,y:y+.5}}}
   b.tag=best||{x:b.cx,y:b.cy}}
  out.push(b)}
 for(const[x,y,g]of L.own){if(!L.inb(x,y))continue;const id=bo[L.i(x,y)];if(id>=0&&out[id].claim)out[id].owner=g}
 return{list:out,of:bo}}
/* --- Fahrspuren: rechts bleibt immer der Bordstein --- */
function computeLanes(L){
 const N=new Map(),road=(x,y)=>L.inb(x,y)&&isRoadT(L.t[L.i(x,y)]);
 const right=d=>(d+1)&3,left=d=>(d+3)&3;
 const valid=(x,y,d)=>{if(!road(x,y))return false;const[a,b]=DIRS[right(d)];return !road(x+a,y+b)};
 const key=(x,y,d)=>(y*L.w+x)*4+d;
 const off=(x,y,d)=>{const r=right(d),[a,b]=DIRS[r];const c=(road(x-a*3,y-b*3)&&road(x-a*2,y-b*2)&&road(x-a,y-b))?.42:0;return{x:x+.5-a*c,y:y+.5-b*c}};
 for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++)for(let d=0;d<4;d++){
  if(!valid(x,y,d))continue;
  const[a,b]=DIRS[d],nx=[];
  const fx=x+a,fy=y+b;
  if(!road(fx,fy)){
   const l=left(d);if(valid(x,y,l))nx.push({to:key(x,y,l),via:[]});
   else{const o=(d+2)&3;if(valid(x,y,o))nx.push({to:key(x,y,o),via:[]})}
  }else if(valid(fx,fy,d)){nx.push({to:key(fx,fy,d),via:[]})}
  else{
   /* Kreuzung: geradeaus */
   for(let k=2;k<=12;k++){const px=x+a*k,py=y+b*k;if(!road(px,py))break;if(valid(px,py,d)){nx.push({to:key(px,py,d),via:[]});break}}
   /* rechts */
   const r=right(d),[ra,rb]=DIRS[r];
   for(let k=1;k<=4;k++){const px=fx+ra*k,py=fy+rb*k;if(!road(px,py))break;if(valid(px,py,r)){nx.push({to:key(px,py,r),via:[off(fx,fy,d)]});break}}
   /* links */
   const l=left(d),[la,lb]=DIRS[l];
   outer:for(let m=1;m<=12;m++){const mx=x+a*m,my=y+b*m;if(!road(mx,my))break;
    for(let k=1;k<=10;k++){const px=mx+la*k,py=my+lb*k;if(!road(px,py))break;if(valid(px,py,l)&&!road(px+a,py+b)){nx.push({to:key(px,py,l),via:[{x:mx+.5,y:my+.5}]});break outer}}}
  }
  if(nx.length)N.set(key(x,y,d),{x,y,d,nx,p:off(x,y,d)})}
 const keys=[...N.keys()];
 return{map:N,keys}}
/* --- Level-Code --- */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function b64enc(bytes){let s='';for(let i=0;i<bytes.length;i+=3){const a=bytes[i],b=bytes[i+1],c=bytes[i+2],n=a<<16|(b||0)<<8|(c||0);s+=B64[n>>18&63]+B64[n>>12&63]+(i+1<bytes.length?B64[n>>6&63]:'')+(i+2<bytes.length?B64[n&63]:'')}return s}
function b64dec(s){const out=[];let n=0,bits=0;for(const ch of s){const v=B64.indexOf(ch);if(v<0)throw new Error('Zeichen');n=n<<6|v;bits+=6;if(bits>=8){bits-=8;out.push(n>>bits&255);n&=(1<<bits)-1}}return out}
function encodeLevel(L){
 const by=[];const w=L.w*L.h;
 let i=0;
 const val=k=>L.t[k]<<3|L.ht[k]&7;
 while(i<w){const v=val(i),s=L.st[i];let r=1;while(i+r<w&&val(i+r)===v&&L.st[i+r]===s&&r<250)r++;by.push(v,s,r);i+=r}
 const meta={n:L.name,w:L.w,h:L.h,s:[L.spawn.x,L.spawn.y],o:L.obj,g:L.own};if(L.dz)meta.z=L.dz;
 const m=new TextEncoder().encode(JSON.stringify(meta));
 return 'BLOCK1.'+b64enc(m)+'.'+b64enc(by)}
function decodeLevel(code){
 const p=String(code).trim().replace(/\s+/g,'').split('.');
 if(p.length!==3||p[0]!=='BLOCK1')throw new Error('Das ist kein Level-Code.');
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(b64dec(p[1]))));
 if(!(meta.w>=16&&meta.h>=16&&meta.w<=512&&meta.h<=512))throw new Error('Die Levelgröße stimmt nicht.');
 const L=new Level(meta.w,meta.h,String(meta.n||'Unbenannt').slice(0,40));
 const by=b64dec(p[2]);let i=0;
 for(let k=0;k+2<by.length&&i<L.t.length;k+=3){const v=by[k],s=by[k+1],r=by[k+2];for(let j=0;j<r&&i<L.t.length;j++,i++){L.t[i]=min(v>>3,T.SAND);L.ht[i]=v&7;L.st[i]=s}}
 L.obj=Array.isArray(meta.o)?meta.o.filter(o=>o&&typeof o.k==='string'&&Number.isFinite(o.x)&&Number.isFinite(o.y)):[];
 L.own=Array.isArray(meta.g)?meta.g:[];
 if(Array.isArray(meta.s))L.spawn={x:+meta.s[0]||8,y:+meta.s[1]||8};
 L.dz=Viertel.clean(meta.z);
 return L}
