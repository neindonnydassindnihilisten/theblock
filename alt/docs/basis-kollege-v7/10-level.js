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
  L.obj=this.obj.map(o=>({...o}));L.own=this.own.map(o=>o.slice());L.spawn={...this.spawn};return L}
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
 for(const[p,w]of xs)L.rect(p,2,p+w-1,H-3,T.ROAD);
 for(const[p,w]of ys)L.rect(2,p,W-3,p+w-1,T.ROAD);
 /* Fluss */
 const ry0=ys[riverRow][0]+ys[riverRow][1],ry1=ys[riverRow+1][0]-1;
 for(let y=ry0;y<=ry1;y++)for(let x=0;x<W;x++){const onV=xs.some(([p,w])=>x>=p&&x<p+w);L.set(x,y,onV&&(x<W-6)?T.BRIDGE:T.WATER)}
 const pickI=(a,b)=>a+floor(R()*(b-a+1));
 const P=a=>a[floor(R()*a.length)];
 const addObj=o=>L.obj.push(o);
 const spot=(r,test,tries=120)=>{for(let k=0;k<tries;k++){const x=pickI(r.x0,r.x1),y=pickI(r.y0,r.y1);if(test(x,y))return{x,y}}return null};
 const nextToBuild=(x,y)=>DIRS.some(([a,b])=>L.get(x+a,y+b)===T.BUILD);
 const freeWalk=(x,y)=>{const t=L.get(x,y);return(t===T.WALK||t===T.HOF)&&!L.obj.some(o=>o.x===x&&o.y===y)};
 const house=(x0,y0,x1,y1,h,s)=>L.rect(x0,y0,x1,y1,T.BUILD,h,s);
 const trees=(r,n,t=T.GRASS)=>{for(let k=0;k<n;k++){const p=spot(r,(x,y)=>L.get(x,y)===t);if(p)L.set(p.x,p.y,T.TREE,1,floor(R()*4))}};
 const round2=(cx,cy,rad,t)=>{for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++)if(x*x+y*y<rad*rad+1)L.set(cx+x,cy+y,t)};
 function split(x0,y0,x1,y1,hmin,hmax,st){
  const w=x1-x0+1,h=y1-y0+1,big=11;
  if(w>big||h>big||(w>7&&h>7&&R()<.3)){const g=R()<.45?3:2;
   if(w>=h&&w>=9){const c=x0+3+floor(R()*(w-6-g));L.rect(c,y0,c+g-1,y1,T.WALK);split(x0,y0,c-1,y1,hmin,hmax,st);split(c+g,y0,x1,y1,hmin,hmax,st);return}
   if(h>=9){const c=y0+3+floor(R()*(h-6-g));L.rect(x0,c,x1,c+g-1,T.WALK);split(x0,y0,x1,c-1,hmin,hmax,st);split(x0,c+g,x1,y1,hmin,hmax,st);return}}
  if(w<2||h<2)return;
  if(w>=6&&h>=6&&R()<.22){L.rect(x0,y0,x1,y1,T.GRASS);trees({x0,y0,x1,y1},2+floor(w*h/10));return}
  house(x0,y0,x1,y1,hmin+floor(R()*(hmax-hmin+1)),st)}
 const FILL={
  city(r,hi=4){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);split(r.x0+2,r.y0+2,r.x1-2,r.y1-2,2,hi,floor(R()*3))},
  court(r,hi=3){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);const st=floor(R()*3),h=2+floor(R()*(hi-1)),x0=r.x0+2,y0=r.y0+2,x1=r.x1-2,y1=r.y1-2,th=4;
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
   const x0=r.x0+2,y0=r.y0+2,x1=r.x1-2,y1=r.y1-2,th=2+floor(R()*2),st=floor(R()*3),h=2+floor(R()*(hi-1));
   if(x1-x0<2*th+3||y1-y0<2*th+3){FILL.city(r,hi);return}
   house(x0,y0,x1,y0+th,h,st);house(x0,y1-th,x1,y1,h,st);
   house(x0,y0+th+1,x0+th,y1-th-1,h,st);house(x1-th,y0+th+1,x1,y1-th-1,h,st);
   L.rect(x0+th+1,y0+th+1,x1-th-1,y1-th-1,T.HOF);
   const mx=pickI(x0+th+2,max(x0+th+2,x1-th-2));L.rect(mx,y0,mx+1,y0+th,T.HOF);   /* Toreinfahrt */
   if(R()<.5){const my=pickI(y0+th+2,max(y0+th+2,y1-th-2));L.rect(x1-th,my,x1,my+1,T.HOF)}
   L.zones.push({k:'hof',x0:x0+th+1,y0:y0+th+1,x1:x1-th-1,y1:y1-th-1})},
  /* Imbissmeile: enge Gasse mit Staenden auf beiden Seiten */
  asia(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);
   const x0=r.x0+2,y0=r.y0+2,x1=r.x1-2,y1=r.y1-2,st=floor(R()*3),my=(y0+y1)>>1;
   house(x0,y0,x1,my-3,2+floor(R()*3),st);house(x0,my+3,x1,y1,2+floor(R()*3),st);
   L.rect(x0,my-2,x1,my+2,T.WALK);
   L.zones.push({k:'asia',x0,y0:my-2,x1,y1:my+2});
   for(let k=0;k<4;k++){const p=spot({x0,y0:my-2,x1,y1:my+2},(x,y)=>L.get(x,y)===T.WALK&&!L.obj.some(o=>o.x===x&&o.y===y));
    if(p&&k===0)addObj({k:'shop',x:p.x,y:p.y,s:'klinik'})}},
  lot(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.WALK);L.rect(r.x0+1,r.y0+1,r.x1-1,r.y1-1,T.HOF);
   L.zones.push({k:'park',x0:r.x0+1,y0:r.y0+1,x1:r.x1-1,y1:r.y1-1});
   house(r.x0+3,r.y0+3,r.x0+8,r.y0+8,2,4);
   for(let y=r.y0+11;y<r.y1-2;y+=3)for(let x=r.x0+3;x<r.x1-2;x+=3)if(R()<.42)addObj({k:'car',x,y,c:P(['kritz','klammer','limo','van','sport','taxi']),a:0})},
  beach(r){L.rect(r.x0,r.y0,r.x1,r.y1,T.SAND);L.rect(r.x0,r.y0,r.x1,r.y0+1,T.WALK);L.rect(r.x0,r.y0,r.x0+1,r.y1,T.WALK);
   for(let k=0;k<9;k++){const p=spot(r,(x,y)=>L.get(x,y)===T.SAND);if(p)L.set(p.x,p.y,T.TREE,1,floor(R()*4))}}
 };
 L.zones=[];
 const blocks=[],merged=new Set();
 /* Stadtpark über zwei mal zwei Blöcke, die Straßen dazwischen fallen weg */
 const px=floor(cols/2)-1,py=max(1,floor(riverRow*.42));
 const parkR={x0:xs[px][0]+xs[px][1],x1:xs[px+2][0]-1,y0:ys[py][0]+ys[py][1],y1:ys[py+2][0]-1,g:NONE,kind:'park'};
 merged.add(px+','+py);merged.add(px+1+','+py);merged.add(px+','+(py+1));merged.add(px+1+','+(py+1));
 FILL.park(parkR);blocks.push(parkR);L.own.push([parkR.x0,parkR.y0,NONE]);
 for(let iy=0;iy<rows;iy++)for(let ix=0;ix<cols;ix++){
  if(iy===riverRow||merged.has(ix+','+iy))continue;
  const r={x0:xs[ix][0]+xs[ix][1],x1:xs[ix+1][0]-1,y0:ys[iy][0]+ys[iy][1],y1:ys[iy+1][0]-1,ix,iy};
  const nx=(ix+.5)/cols,ny=(iy+.5)/rows;let g=NONE,kind;
  if(hypot(nx-.27,ny-.3)<.17){g=R()<.9?KULI:NONE;kind=g===NONE?'plaza':P(['city','hof','court','plaza','lot','asia'])}
  else if(hypot(nx-.73,ny-.3)<.17){g=R()<.86?FILZ:NONE;kind=g===NONE?'sport':P(['suburb','suburb','park','court','city','hof'])}
  else if(iy>riverRow&&hypot(nx-.42,ny-.84)<.17){g=LEUCHT;kind=R()<.62?'docks':(R()<.5?'hof':'lot')}
  else if(iy===riverRow+1&&nx>.62)kind='beach';
  else if(iy===0||iy===rows-1||ix===0||ix===cols-1)kind=P(['suburb','suburb','park','sport','lot']);
  else kind=P(['plaza','court','suburb','city','city','hof','hof','asia','sport','lot']);
  r.g=g;r.kind=kind;blocks.push(r);
  if(kind==='city')FILL.city(r,g===KULI?5:3);else if(kind==='court')FILL.court(r,g===KULI?5:3);else if(kind==='hof')FILL.hof(r,g===KULI?5:3);else FILL[kind](r);
  L.own.push([r.x0,r.y0,g])}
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
 const home=neutral.slice().sort((a,b)=>hypot(a.x0-W/2,a.y0-H*.4)-hypot(b.x0-W/2,b.y0-H*.4))[0]||blocks[0];
 {const p=spot(home,(x,y)=>L.get(x,y)===T.WALK&&!nextToBuild(x,y),300)||{x:home.x0,y:home.y0};L.spawn={x:p.x+.5,y:p.y+.5}}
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
 /* Fundstücke */
 const picks=['heal','heal','armor','mp','dose','flinte','granate','tinte','flamme','rakete','geld','dose','geld','zettel','rausch','rausch','kombi','leben','zucker','roller','blitz'];
 for(let i=0;i<340;i++){const b=blocks[floor(R()*blocks.length)];const p=spot(b,(x,y)=>{const t=L.get(x,y);return(t===T.WALK||t===T.HOF||t===T.GRASS||t===T.SAND)&&!L.obj.some(o=>o.x===x&&o.y===y)},24);if(p)addObj({k:'pick',x:p.x,y:p.y,p:picks[i%picks.length]})}
 /* Geheime Hefte */
 for(let i=0;i<60;i++){const b=blocks[floor(R()*blocks.length)];const p=spot(b,(x,y)=>{const t=L.get(x,y);return(t===T.WALK||t===T.GRASS)&&DIRS.filter(([a,c])=>isSolidT(L.get(x+a,y+c))).length>=2&&!L.obj.some(o=>o.x===x&&o.y===y)},200);if(p)addObj({k:'heft',x:p.x,y:p.y})}
 /* Schanzen: über den Fluss und auf zwei langen Straßen */
 for(const q of[1,4,7]){if(!xs[q+1])continue;const x=xs[q][0]+xs[q][1]+8;L.set(x,ry0-1,T.RAMPS);L.set(x+1,ry0-1,T.RAMPS);L.set(x,ry0-2,T.ROAD);L.set(x+1,ry0-2,T.ROAD)}
 for(const q of[2,5,8]){if(!ys[q]||q===riverRow||q===riverRow+1)continue;const x=xs[1][0]+xs[1][1]+9;L.set(x,ys[q][0]+1,T.RAMPE);L.set(x,ys[q][0]+2,T.RAMPE)}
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
 const meta={n:L.name,w:L.w,h:L.h,s:[L.spawn.x,L.spawn.y],o:L.obj,g:L.own};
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
 return L}
