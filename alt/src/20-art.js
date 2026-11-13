/* Zeichenstil: wackelige Tusche, Buntstift-Schraffur, alles einmal vorgezeichnet und gecacht */
const TS=64,CHUNK=8,PK=.062;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w)||1);c.height=max(1,ceil(h)||1);return c};
function wline(g,x0,y0,x1,y1,r,amp=1.1){
 const n=max(1,ceil(hypot(x1-x0,y1-y0)/16)),nx=-(y1-y0),ny=x1-x0,l=hypot(nx,ny)||1;
 g.moveTo(x0+(r()-.5)*amp,y0+(r()-.5)*amp);
 for(let i=1;i<=n;i++){const t=i/n,o=i===n?0:(r()-.5)*amp*1.5;g.lineTo(lerp(x0,x1,t)+nx/l*o,lerp(y0,y1,t)+ny/l*o)}}
function wpoly(g,pts,r,amp=1,close=true){for(let i=0;i<pts.length-(close?0:1);i++){const a=pts[i],b=pts[(i+1)%pts.length];wline(g,a[0],a[1],b[0],b[1],r,amp)}}
function hatch(g,x,y,w,h,col,r,{gap=7,ang=-.8,alpha=.5,lw=1.6,jit=2}={}){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=alpha;g.lineCap='round';
 const cx=x+w/2,cy=y+h/2,L=hypot(w,h),c=cos(ang),s=sin(ang);g.beginPath();
 for(let o=-L/2;o<L/2;o+=gap*(.7+r()*.6)){
  const ax=cx-s*o-c*L/2+(r()-.5)*jit*3,ay=cy+c*o-s*L/2+(r()-.5)*jit*3,bx=cx-s*o+c*L/2+(r()-.5)*jit*3,by=cy+c*o+s*L/2+(r()-.5)*jit*3;
  g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2+(r()-.5)*jit*2,(ay+by)/2+(r()-.5)*jit*2,bx,by)}
 g.stroke();g.restore()}
/* Papierfasern: einmal gemalt, auf jeden Bodenabschnitt gelegt */
let _grain=null;
function paperGrain(){if(_grain)return _grain;const c=mk(CHUNK*TS,CHUNK*TS),g=c.getContext('2d'),r=RNG(77);
 for(let i=0;i<900;i++){g.fillStyle=r()<.5?'rgba(120,110,90,.05)':'rgba(255,255,255,.5)';g.fillRect(r()*c.width,r()*c.height,1+r()*2,1+r()*2)}
 g.strokeStyle='rgba(130,120,100,.06)';g.lineWidth=1;g.beginPath();for(let i=0;i<120;i++){const x=r()*c.width,y=r()*c.height,a=r()*TAU,l=4+r()*10;g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l)}g.stroke();return _grain=c}
function rrect(g,x,y,w,h,rad){g.moveTo(x+rad,y);g.arcTo(x+w,y,x+w,y+h,rad);g.arcTo(x+w,y+h,x,y+h,rad);g.arcTo(x,y+h,x,y,rad);g.arcTo(x,y,x+w,y,rad);g.closePath()}
function ownerTint(o){return o>=0?GANGS[o].tint:'#edeade'}
function ownerCol(o){return o>=0?GANGS[o].color:GRAPHITE}

/* Musterkacheln fürs Revier */
const ownerHatch=[];
function ownerPattern(o){if(ownerHatch[o])return ownerHatch[o];const c=mk(64,64),g=c.getContext('2d'),r=RNG(11+o);
 g.strokeStyle=GANGS[o].color;g.globalAlpha=.2;g.lineWidth=2.4;g.lineCap='round';g.beginPath();
 for(let k=-64;k<128;k+=11){g.moveTo(k,64);g.lineTo(k+64,0)}g.stroke();void r;return ownerHatch[o]=c}

/* Boden pro 8×8 Kacheln */
class Chunks{
 /* Spuren liegen im Datensatz, Leinwände sind knapp und werden wiederverwendet.
    Was im letzten Bild gebraucht wurde, wird nie freigegeben. */
 constructor(world){this.W=world;this.map=new Map();this.live=[];this.pool=[];this.frame=0}
 k(cx,cy){return cy*4096+cx}
 clear(){for(const c of this.live){this.pool.push([c.cv,c.low]);c.cv=c.low=null}this.live=[];this.map.clear()}
 dirtyTile(x,y){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=this.map.get(this.k(floor((x+a)/CHUNK),floor((y+b)/CHUNK)));if(c)c.dirty=true}}
 dirtyAll(){for(const c of this.map.values())c.dirty=true}
 limit(){return min(innerWidth,innerHeight)<700?72:150}
 fetch(cx,cy,force){
  let c=this.map.get(this.k(cx,cy));
  if(!c){c={cv:null,low:null,marks:[],dirty:true,used:0,cx,cy};this.map.set(this.k(cx,cy),c)}
  c.used=this.frame;
  if(c.dirty&&force){this.bake(c);c.dirty=false}
  return c}
 canvas(c){if(c.cv)return;
  if(this.live.length>=this.limit()){let o=null,oi=-1;this.live.forEach((q,i)=>{if(q!==c&&q.used<this.frame-1&&(!o||q.used<o.used)){o=q;oi=i}});
   if(o){this.pool.push([o.cv,o.low]);o.cv=o.low=null;o.dirty=true;this.live.splice(oi,1)}}
  const p=this.pool.pop()||[mk(CHUNK*TS,CHUNK*TS),mk(CHUNK*TS/2,CHUNK*TS/2)];c.cv=p[0];c.low=p[1];this.live.push(c)}
 bake(c){
  this.canvas(c);
  const g=c.cv.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=PAPER;g.fillRect(0,0,c.cv.width,c.cv.height);g.drawImage(paperGrain(),0,0);
  const X0=c.cx*CHUNK,Y0=c.cy*CHUNK;
  const kz=this.W.L.kiez&&this.W.L.kiez.vec,mal=[];
  if(kz){Kiezboden.bake(g,this.W,X0,Y0,CHUNK);for(let y=0;y<CHUNK;y++)for(let x=0;x<CHUNK;x++){const t=this.W.L.get(X0+x,Y0+y);mal.push(isRoadT(t)||t===T.WALK||t===T.WATER||Kiezmal.at(X0+x,Y0+y))}}
  else for(let y=0;y<CHUNK;y++)for(let x=0;x<CHUNK;x++){const m=!!MALBODEN.at(X0+x,Y0+y);mal.push(m);if(!m)baseTile(g,this.W,X0+x,Y0+y,x*TS,y*TS)}
  if(!kz)MALBODEN.draw(g,X0,Y0,CHUNK);
  /* Karos: über allem Buntstift, unter der Tusche */
  const bOK=BODEN.ok('asphalt');g.strokeStyle=bOK?KARO_HELL:GRID;g.lineWidth=bOK?1.3:1.6;g.globalAlpha=bOK?.26:.75;g.beginPath();  /* auf gezeichnetem Boden hell und dünn (V55, wie Vorschau 2), das Karo schimmert nur durch */
  for(let k=0;k<=CHUNK*2;k++){g.moveTo(k*32+.5,0);g.lineTo(k*32+.5,CHUNK*TS);g.moveTo(0,k*32+.5);g.lineTo(CHUNK*TS,k*32+.5)}g.stroke();g.globalAlpha=1;
  for(let y=0;y<CHUNK;y++)for(let x=0;x<CHUNK;x++)if(!mal[y*CHUNK+x])MUELL.tile(g,this.W.L,X0+x,Y0+y,x*TS,y*TS);
  for(let y=0;y<CHUNK;y++)for(let x=0;x<CHUNK;x++)if(!mal[y*CHUNK+x]||this.W.L.get(X0+x,Y0+y)===T.FENCE)inkTile(g,this.W,X0+x,Y0+y,x*TS,y*TS);
  /* Läden sind aufs Papier gezeichnete Felder */
  for(const o of this.W.L.obj)if(o.k==='shop'&&o.x>=X0-3&&o.x<X0+CHUNK+3&&o.y>=Y0-3&&o.y<Y0+CHUNK+3){if(this.W.L.kiez)shopMatte(g,(o.x+.5+(o.ax||0)*.3-X0)*TS,(o.y+.5+(o.ay||0)*.3-Y0)*TS,o.s,RNG(o.x*977+o.y*131));else shopField(g,(o.x+.5-X0)*TS,(o.y+.5-Y0)*TS,o.s,RNG(o.x*977+o.y*131),'base')}
  g.lineCap='round';
  for(const m of c.marks)drawMark(g,m,c);
  const l=c.low.getContext('2d');l.imageSmoothingQuality='high';l.clearRect(0,0,c.low.width,c.low.height);l.drawImage(c.cv,0,0,c.low.width,c.low.height)}
 mark(x,y,m){if(Net.host&&m.k!=='skid'&&m.k!=='spray')Net.evMark(x,y,m);const cx=floor(x/CHUNK),cy=floor(y/CHUNK);let c=this.map.get(this.k(cx,cy));if(!c){c={cv:null,low:null,marks:[],dirty:true,used:0,cx,cy};this.map.set(this.k(cx,cy),c)}m.x=x;m.y=y;c.marks.push(m);if(c.marks.length>260)c.marks.splice(0,60);
  if(c.cv&&!c.dirty){const g=c.cv.getContext('2d');g.lineCap='round';drawMark(g,m,c);const l=c.low.getContext('2d');l.setTransform(.5,0,0,.5,0,0);l.lineCap='round';drawMark(l,m,c);l.setTransform(1,0,0,1,0,0)}}
}
function drawMark(g,m,c){
 const ox=c.cx*CHUNK,oy=c.cy*CHUNK,px=(m.x-ox)*TS,py=(m.y-oy)*TS;
 g.save();
 /* gezeichnete Spuren (art/fund): Tinte in Spielerfarbe, Ruß, Scherben, Schutt */
 if(FUND.has('fx_tinte')&&(m.k==='ink'||m.k==='scorch'||m.k==='glass'||m.k==='rub')){const r=RNG(m.s||1),a=r()*TAU;
  if(m.k==='ink'){g.globalAlpha=.82;FUND.rot(g,'fx_tinte',px,py,(m.r||14)*4.2,a,FUND.tint('fx_tinte',m.c||'#1c2a55'))}
  else if(m.k==='scorch'){g.globalAlpha=.85;FUND.rot(g,'fx_russ',px,py,(m.r||40)*2.3,a)}
  else if(m.k==='glass'){FUND.rot(g,'fx_glas',px,py,48,a)}
  else{g.strokeStyle=PAPER;g.lineCap='round';g.lineWidth=11;g.beginPath();for(let i=0;i<16;i++){const b=r()*TAU,d=r()*(m.r||38);g.lineTo(px+cos(b)*d,py+sin(b)*d)}g.stroke();FUND.rot(g,'fx_schutt',px,py,(m.r||38)*1.7,a)}
  g.restore();return}
 if(m.k==='skid'){g.strokeStyle='#3a3b40';g.globalAlpha=m.a||.3;g.lineWidth=5;g.beginPath();g.moveTo(px,py);g.lineTo((m.x2-ox)*TS,(m.y2-oy)*TS);g.stroke()}
 else if(m.k==='ink'){const r=RNG(m.s||1);g.fillStyle=m.c||'#1c2a55';g.globalAlpha=.75;g.beginPath();
  for(let i=0;i<7;i++){const a=r()*TAU,d=r()*(m.r||12);g.moveTo(px+cos(a)*d,py+sin(a)*d);g.arc(px+cos(a)*d,py+sin(a)*d,2+r()*(m.r||12)*.5,0,TAU)}g.fill()}
 else if(m.k==='scorch'){const r=RNG(m.s||1);g.strokeStyle='#2c2c30';g.lineCap='round';g.globalAlpha=.6;g.lineWidth=3;g.beginPath();
  for(let i=0;i<46;i++){const a=r()*TAU,d=r()*(m.r||40);g.moveTo(px+cos(a)*d*.2,py+sin(a)*d*.2);g.lineTo(px+cos(a)*d,py+sin(a)*d)}g.stroke()}
 else if(m.k==='spray'){g.strokeStyle=m.c;g.lineCap='round';g.lineWidth=15;g.globalAlpha=.86;g.beginPath();g.moveTo(px,py);g.lineTo((m.x2-ox)*TS,(m.y2-oy)*TS);g.stroke();const r=RNG(m.s||1);g.fillStyle=m.c;for(let i=0;i<8;i++){const a=r()*TAU,d=9+r()*14;g.fillRect(px+cos(a)*d,py+sin(a)*d,2,2)}if(r()<.1)g.fillRect(px-1.5,py,3,14+r()*26)}
 else if(m.k==='glass'){const r=RNG(m.s||1);g.strokeStyle='#26262a';g.lineWidth=1.2;g.globalAlpha=.85;
  for(let i=0;i<9;i++){const a=r()*TAU,d=4+r()*20,s=2.5+r()*4.5,b=r()*TAU;g.fillStyle=r()<.7?'#6fae84':'#d6f0e0';g.beginPath();g.moveTo(px+cos(a)*d+cos(b)*s,py+sin(a)*d+sin(b)*s);g.lineTo(px+cos(a)*d+cos(b+2.2)*s*.7,py+sin(a)*d+sin(b+2.2)*s*.7);g.lineTo(px+cos(a)*d+cos(b+4)*s*.5,py+sin(a)*d+sin(b+4)*s*.5);g.closePath();g.fill();g.stroke()}}
 else if(m.k==='rub'){const r=RNG(m.s||1);g.strokeStyle=PAPER;g.lineCap='round';g.lineWidth=11;g.beginPath();
  for(let i=0;i<16;i++){const a=r()*TAU,d=r()*(m.r||38);g.lineTo(px+cos(a)*d,py+sin(a)*d)}g.stroke()}
 g.restore()}
/* Gezeichneter Boden (art/boden, tools/boden.py): je Material ein nahtloses Bild, das N Kacheln breit ist.
   Jede Kachel nimmt ihren Ausschnitt nach Weltlage, so laufen Fugen und Muster über die Kacheln weiter. */
const BODEN={img:{},loaded:false,n:{asphalt:4,asphalt_reich:4,asphalt_einfach:4,asphalt_arm:4,platten:2,kiez:2,klinker:3,kopf:3,granit:2,sandstein:3,kaputt:2,hafen:2,rasen:4,rasen_arm:4,hof:4,wasser:6,sand:10},
 load(){if(this.loaded||typeof BODEN_SRC==='undefined')return;this.loaded=true;let left=0;
  if(BODEN_SRC.muell){const i=new Image();i.onload=()=>{if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(i,BODEN_SRC.muell);this.img.muell=i}
  for(const k in this.n){if(!BODEN_SRC[k])continue;left++;const i=new Image();i.onload=()=>{if(--left===0&&typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(i,BODEN_SRC[k]);this.img[k]=i}},
 ok(k){const i=this.img[k];return!!(i&&i.complete&&i.naturalWidth)},
 /* Kachel x,y mit Material k an px,py malen; true wenn gemalt */
 tile(g,k,x,y,px,py,a=1){if(!this.loaded)this.load();if(!this.ok(k))return false;const I=this.img[k],N=this.n[k],s=I.width/N,ux=((x%N)+N)%N,uy=((y%N)+N)%N;
  g.globalAlpha=a;g.drawImage(I,ux*s,uy*s,s,s,px,py,TS+.5,TS+.5);g.globalAlpha=1;return true}};
/* V56 Test-Viertel: Boden am Stück gemalt (art/malboden, tools/malboden.py). Jedes Stück deckt 16×16 Felder ab (Name <viertel>_<x>_<y>),
   das Bild ist 18 Felder groß (1 Feld Rand ringsum, weich überblendet). Gemalte Felder bekommen keine Kacheln, Bordsteine und Markierungen aus dem Code. */
/* Trampelpfade aus dem Rauschmuster nur in der alten Stadt; in Der Block gibt es Wege nur dort, wo die Karte sie hat (V70) */
const pfadL=(L,x,y)=>!(L&&L.kiez&&L.kiez.bahn)&&isPath(x,y);
const MALBODEN={S:16,img:{},list:null,
 init(){if(this.list)return this.list;this.list=[];if(typeof MALBODEN_SRC==='undefined')return this.list;
  for(const k in MALBODEN_SRC){const m=k.match(/_(\d+)_(\d+)(_o)?$/);if(!m)continue;const q={k,x:+m[1],y:+m[2],i:new Image(),dach:!m[3]};q.i.onload=()=>{if(typeof World!=='undefined'&&World.chunks)World.chunks.dirtyAll()};imgLoad(q.i,MALBODEN_SRC[k]);this.list.push(q)}
  this.list.sort((a,b)=>a.y-b.y||a.x-b.x);return this.list},
 ok(q){return q.i.complete&&q.i.naturalWidth>0},
 at(x,y){for(const q of this.init())if(x>=q.x&&x<q.x+this.S&&y>=q.y&&y<q.y+this.S&&this.ok(q))return q;return null},
 /* Dach von oben aus dem gemalten Stück (V56): das Feld x,y des Bildes auf die Dachfläche, dazu die Crew-Lasur wie bei DACH */
 roof(g,x,y,rx,ry,rx2,ry2,o){const q=this.at(x,y);if(!q||!q.dach)return false;const I=q.i,c=I.width/(this.S+2);
  g.drawImage(I,(x-q.x+1)*c,(y-q.y+1)*c,c,c,rx-.5,ry-.5,rx2-rx+1,ry2-ry+1);
  if(o>=0){g.globalAlpha=.3;g.fillStyle=GANGS[o].color;g.fillRect(rx,ry,rx2-rx,ry2-ry);g.globalAlpha=1}return true},
 /* Stücke, die den Abschnitt (X0,Y0, n Felder) berühren, in fester Reihenfolge malen */
 draw(g,X0,Y0,n){for(const q of this.init()){if(!this.ok(q))continue;if(q.x-1>=X0+n||q.x+this.S+1<=X0||q.y-1>=Y0+n||q.y+this.S+1<=Y0)continue;
  g.drawImage(q.i,(q.x-1-X0)*TS,(q.y-1-Y0)*TS,(this.S+2)*TS,(this.S+2)*TS)}}};
const GEHWEG={china:'klinker',alt:'kopf',city:'granit',villa:'sandstein',platte:'kaputt',hafen:'hafen',kiez:'kiez'};
/* V55: Boden je Viertel und Schicht – Asphalt nach Schicht (arm … reich), Rasen in armen/einfachen Vierteln zertrampelt */
const ASPHALT=['asphalt_arm','asphalt_einfach','asphalt','asphalt_reich'];
function vkOf(L,x,y){if(!L.dist)return null;const v=L.dist[y*L.w+x];if(v===255)return null;const d=L.dz.list[v];return d&&VK[d.k]||null}
function bodenKey(L,x,y,t){const v=vkOf(L,x,y),cls=v?v.cls:1,ok=(k,fb)=>BODEN.loaded&&!BODEN.ok(k)&&BODEN.ok(fb)?fb:k;
 if(isRoadT(t))return ok(ASPHALT[cls]||'asphalt','asphalt');
 if(t===T.WALK)return ok(GEHWEG[v&&v.pave]||'platten','platten');
 if(t===T.GRASS||t===T.TREE)return ok(cls<=1?'rasen_arm':'rasen','rasen');
 if(t===T.HOF)return 'hof';return null}
/* V57, Entscheidung des Projektinhabers: Boden-Deko aus, damit die Karte sauber ist und neu gestaltet werden kann.
   Beides sind nur Schalter - der Code bleibt stehen, wieder anschalten heißt hier true setzen. */
const STRASSENMUELL=false, KRITZEL=false;
/* V55: Straßenmüll (art/boden/src/muell.webp, tools/muell.py), Menge je Schicht; Kiez mit Flyern und Kippen, Hafen mit Öl und Dosen */
const MUELL={dicht:[.2,.1,.03,0],
 wahl:{std:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,15],kiez:[1,1,3,3,5,5,9,10,6,0,4],hafen:[14,14,6,13,8,15,5,2],china:[0,2,4,7,10,11,5,12],villa:[12],city:[4,10,5]},
 tile(g,L,x,y,px,py){const I=BODEN.img.muell;if(!I||!I.complete||!I.naturalWidth)return;const t=L.get(x,y),v=vkOf(L,x,y),cls=v?v.cls:1;
  if(!STRASSENMUELL)return;                                   /* V57: Flyer, Kippen und Fetzen aus (siehe oben) */
  let d=this.dicht[cls]||0;if(v&&v.pave==='kiez')d+=.08;if(isRoadT(t))d*=.4;else if(t===T.GRASS)d*=.5;else if(t!==T.WALK&&t!==T.HOF&&t!==T.SAND)return;if(!d)return;
  const r=RNG(x*92821+y*68917+7);if(r()>d)return;const W=this.wahl[v&&v.pave]||this.wahl.std,n=1+(r()<d?1:0);
  for(let k=0;k<n;k++){const i=W[floor(r()*W.length)],s=TS*(i===14?.55+r()*.3:.26+r()*.22),a=r()*TAU,cx=px+TS*(.2+r()*.6),cy=py+TS*(.2+r()*.6);
   g.save();g.translate(cx,cy);g.rotate(a);g.globalAlpha=.9;g.drawImage(I,(i%4)*I.width/4,floor(i/4)*I.height/4,I.width/4,I.height/4,-s/2,-s/2,s,s);g.restore()}}};
function baseTile(g,W,x,y,px,py){
 const L=W.L,t=L.get(x,y),r=RNG(x*7919+y*104729+t);
 /* gezeichnete Flächen; Bordsteine, Einfahrten, Wege und Markierungen kommen weiter unten bzw. in inkTile dazu */
 const B=(k,a)=>BODEN.tile(g,k,x,y,px,py,a);
 switch(t){
  case T.ROAD:case T.RAMPN:case T.RAMPE:case T.RAMPS:case T.RAMPW:if(B(bodenKey(L,x,y,t),.96)||B('asphalt',.94))break;
  case T.ROAD:case T.RAMPN:case T.RAMPE:case T.RAMPS:case T.RAMPW:
   g.fillStyle='rgba(120,120,116,.16)';g.fillRect(px,py,TS,TS);hatch(g,px,py,TS,TS,'#55565b',r,{gap:7,ang:-.9+r()*.2,alpha:.24,lw:1.5,jit:2.4});if(r()<.5)hatch(g,px,py,TS,TS,'#55565b',r,{gap:13,ang:.75,alpha:.1,lw:1.3});break;
  case T.BRIDGE:g.fillStyle='#d9cdb6';g.fillRect(px,py,TS,TS);
   g.strokeStyle='#8a6a42';g.globalAlpha=.5;g.lineWidth=2;g.beginPath();for(let k=0;k<TS;k+=11){g.moveTo(px,py+k+r()*2);g.lineTo(px+TS,py+k+r()*2)}g.stroke();g.globalAlpha=1;break;
  case T.WALK:{
   /* Gehweg: gezeichnete Platten je Viertel, sonst grau-brauner Belag; Bordkante zur Fahrbahn und Rinne davor */
   if(B(bodenKey(L,x,y,t),.96)){}else{
   g.fillStyle='rgba(128,114,98,.3)';g.fillRect(px,py,TS,TS);
   if(r()<.5){g.globalAlpha=.1;g.fillStyle='#6b5d4e';g.fillRect(px,py,TS,TS);g.globalAlpha=1}
   g.globalAlpha=.55;g.strokeStyle='#8c8274';g.lineWidth=1.5;g.beginPath();
   for(let k=0;k<=TS;k+=16){g.moveTo(px+k+.5,py);g.lineTo(px+k+.5,py+TS);g.moveTo(px,py+k+.5);g.lineTo(px+TS,py+k+.5)}
   g.stroke();g.globalAlpha=1;
   pave(g,L,x,y,px,py,r)}
   for(const[a,b]of DIRS){if(!isRoadT(L.get(x+a,y+b)))continue;
    const ex=px+TS/2+a*TS/2,ey=py+TS/2+b*TS/2;
    g.strokeStyle='#8e8b80';g.lineWidth=4;g.globalAlpha=.75;g.beginPath();
    wline(g,ex-b*TS/2,ey-a*TS/2,ex+b*TS/2,ey+a*TS/2,r,2);g.stroke();
    g.strokeStyle='#cfcabb';g.lineWidth=2;g.globalAlpha=.6;g.beginPath();
    wline(g,ex-b*TS/2-a*5,ey-a*TS/2-b*5,ex+b*TS/2-a*5,ey+a*TS/2-b*5,r,2);g.stroke();g.globalAlpha=1}
   break}
  case T.SAND:if(B('sand',.9))break;g.fillStyle='rgba(242,206,120,.32)';g.fillRect(px,py,TS,TS);hatch(g,px,py,TS,TS,'#e8a223',r,{gap:10,ang:.5,alpha:.28,lw:1.6});g.fillStyle='#c9a55e';for(let k=0;k<16;k++)g.fillRect(px+r()*TS,py+r()*TS,2.4,2.4);break;
  case T.HOF:if(!B('hof',.85))hatch(g,px,py,TS,TS,'#77776f',r,{gap:12,ang:.7,alpha:.16,lw:1.4});
   /* Einfahrt: wo der Hof an die Strasse stoesst, ist der Bordstein abgesenkt */
   for(const[a,b]of DIRS){if(!isRoadT(L.get(x+a,y+b))&&L.get(x+a,y+b)!==T.WALK)continue;
    if(!isRoadT(L.get(x+a*2,y+b*2))&&L.get(x+a,y+b)!==T.ROAD)continue;
    const ex=px+TS/2+a*TS/2,ey=py+TS/2+b*TS/2;
    g.globalAlpha=.5;g.fillStyle='#c6c2b4';
    g.fillRect(min(ex,ex-b*TS/2)-(a?6:0),min(ey,ey-a*TS/2)-(b?6:0),a?12:TS,b?12:TS);
    g.globalAlpha=.55;g.strokeStyle='#8e8b80';g.lineWidth=2;g.beginPath();
    for(let k=-TS/2+8;k<TS/2;k+=12){g.moveTo(ex+(a?0:k),ey+(b?0:k));g.lineTo(ex+(a?-a*9:k),ey+(b?-b*9:k))}
    g.stroke();g.globalAlpha=1}
   /* Parkflaeche: aufgemalte Stellplaetze im Hof */
   if(((x*5+y*7)%9)<4){g.globalAlpha=.45;g.strokeStyle='#f1ede0';g.lineWidth=3;g.beginPath();
    g.moveTo(px+6,py+8);g.lineTo(px+6,py+TS-8);g.moveTo(px+TS-6,py+8);g.lineTo(px+TS-6,py+TS-8);g.stroke();g.globalAlpha=1}
   break;
  case T.GRASS:if(BODEN.ok('rasen')){B(BODEN.ok(bodenKey(L,x,y,t))?bodenKey(L,x,y,t):'rasen',.92);if(paveOf(L,x,y)==='villa'&&!pfadL(L,x,y)){g.fillStyle=(x+y)%2?'rgba(170,240,120,.16)':'rgba(40,120,30,.1)';g.fillRect(px,py,TS,TS);break}if(!pfadL(L,x,y))break}else{g.fillStyle='rgba(126,214,80,.34)';g.fillRect(px,py,TS,TS)}
   if(paveOf(L,x,y)==='villa'&&!pfadL(L,x,y)){g.fillStyle=(x+y)%2?'rgba(150,230,100,.3)':'rgba(90,190,60,.18)';g.fillRect(px,py,TS,TS);hatch(g,px,py,TS,TS,'#2f9112',r,{gap:6,ang:-1.57,alpha:.22,lw:1.4,jit:1});break}
   if(pfadL(L,x,y)){const jx=(r()-.5)*7,jy=(r()-.5)*7;
    /* Parkweg: gezeichneter Sand im ausgefransten Fleck, sonst beige */
    if(BODEN.ok('sand')){const I=BODEN.img.sand,k=TS*BODEN.n.sand/I.width,pt=g.createPattern(I,'repeat');pt.setTransform(new DOMMatrix([k,0,0,k,px-x*TS,py-y*TS]));
     g.save();g.fillStyle=pt;g.globalAlpha=.95;g.beginPath();g.ellipse(px+TS/2+jx,py+TS/2+jy,TS*.66,TS*.6,r()*PI,0,TAU);g.fill();g.restore();
     g.globalAlpha=.35;g.strokeStyle='#8a7448';g.lineWidth=1.4;g.beginPath();g.ellipse(px+TS/2+jx,py+TS/2+jy,TS*.66,TS*.6,0,0,TAU);g.stroke();g.globalAlpha=1;break}
    g.fillStyle='#e2cb98';g.beginPath();g.ellipse(px+TS/2+jx,py+TS/2+jy,TS*.63,TS*.56,r()*PI,0,TAU);g.fill();
    g.globalAlpha=.5;g.strokeStyle='#b39a63';g.lineWidth=1.6;g.stroke();g.globalAlpha=1;
    g.fillStyle='#b39a63';for(let k=0;k<7;k++)g.fillRect(px+8+r()*(TS-16),py+8+r()*(TS-16),2,2);
    break}hatch(g,px,py,TS,TS,'#2f9112',r,{gap:9,ang:-1+r()*.5,alpha:.36,lw:2,jit:3});if(r()<.35){g.strokeStyle='#2f9112';g.globalAlpha=.55;g.lineWidth=1.6;g.beginPath();const a=px+8+r()*40,b=py+14+r()*40;g.moveTo(a,b);g.lineTo(a+3,b-9);g.moveTo(a+5,b);g.lineTo(a+9,b-7);g.moveTo(a+10,b);g.lineTo(a+11,b-10);g.stroke();g.globalAlpha=1}break;
  case T.WATER:if(B('wasser',.95))break;g.fillStyle='rgba(62,164,248,.42)';g.fillRect(px,py,TS,TS);hatch(g,px,py,TS,TS,'#0d63d8',r,{gap:8,ang:.12,alpha:.36,lw:2.2,jit:2});break;
  case T.BUILD:g.fillStyle='#55575d';g.fillRect(px,py,TS,TS);break;
  case T.TREE:if(B(BODEN.ok(bodenKey(L,x,y,t))?bodenKey(L,x,y,t):'rasen',.92))break;g.fillStyle='rgba(126,214,80,.34)';g.fillRect(px,py,TS,TS);hatch(g,px,py,TS,TS,'#2f9112',r,{gap:9,alpha:.32,lw:2});break;
  case T.FENCE:break;
  default:break}
 /* Revier-Schraffur */
 if(t===T.WALK||t===T.HOF||t===T.GRASS||t===T.PAPER||t===T.TREE||t===T.FENCE||t===T.SAND){
  const id=W.blocks?W.blocks.of[L.i(x,y)]:-1,b=id>=0?W.blocks.list[id]:null;
  if(b&&b.claim&&b.owner>=0)g.drawImage(ownerPattern(b.owner),px,py)}
}
/* Gehweg-Look je Viertel (VK.pave) */
function paveOf(L,x,y){if(!L.dist)return null;const v=L.dist[y*L.w+x];if(v===255)return null;const d=L.dz.list[v];return d&&VK[d.k]?VK[d.k].pave||null:null}
function pave(g,L,x,y,px,py,r){const k=paveOf(L,x,y);if(!k)return;
 switch(k){
  case'china':g.fillStyle='rgba(214,64,43,.08)';g.fillRect(px,py,TS,TS);g.strokeStyle='rgba(160,40,30,.22)';g.lineWidth=1.2;g.beginPath();for(let k2=8;k2<TS;k2+=16){g.moveTo(px+k2,py+2);g.lineTo(px+k2,py+TS-2)}g.stroke();break;
  case'alt':g.fillStyle='rgba(176,112,58,.07)';g.fillRect(px,py,TS,TS);g.strokeStyle='rgba(120,90,60,.28)';g.lineWidth=1.1;g.beginPath();
   for(let yy=5;yy<TS;yy+=10)for(let xx=(yy%20?5:10);xx<TS;xx+=10){g.moveTo(px+xx+3.6,py+yy);g.arc(px+xx,py+yy,3.6,0,TAU)}g.stroke();break;
  case'kiez':if(r()<.08){g.fillStyle=['#ff2f78','#00b3a7','#ffb400'][floor(r()*3)];g.globalAlpha=.35;g.beginPath();g.arc(px+r()*TS,py+r()*TS,3+r()*4,0,TAU);g.fill();g.globalAlpha=1}break;
  case'city':g.fillStyle='rgba(150,175,210,.12)';g.fillRect(px,py,TS,TS);g.strokeStyle='rgba(90,110,140,.25)';g.lineWidth=1.2;g.strokeRect(px+2,py+2,TS-4,TS-4);break;
  case'villa':g.fillStyle='rgba(245,230,195,.35)';g.fillRect(px,py,TS,TS);break;
  case'platte':g.fillStyle='rgba(110,110,100,.07)';g.fillRect(px,py,TS,TS);if(r()<.35){g.strokeStyle='rgba(60,60,60,.35)';g.lineWidth=1.3;g.beginPath();let a=px+r()*TS,b=py+r()*TS;g.moveTo(a,b);for(let k2=0;k2<4;k2++){a+=(r()-.5)*18;b+=(r()-.5)*18;g.lineTo(a,b)}g.stroke()}break;
  case'hafen':g.fillStyle='rgba(110,96,70,.08)';g.fillRect(px,py,TS,TS);if(r()<.12){g.fillStyle='rgba(30,30,40,.16)';g.beginPath();g.ellipse(px+TS/2+(r()-.5)*20,py+TS/2+(r()-.5)*20,7+r()*8,4+r()*5,r()*PI,0,TAU);g.fill()}break}}
function inkTile(g,W,x,y,px,py){
 const L=W.L,t=L.get(x,y),r=RNG((x+1)*31337^(y+1)*8191);
 const road=isRoadT(t);
 const nb=(a,b)=>L.get(x+a,y+b);
 g.lineCap='round';
 if(road){
  /* Bordstein */
  g.strokeStyle=INK;g.lineWidth=3.2;g.beginPath();
  const edge=(a,b,fn)=>{const n=nb(a,b);if(!isRoadT(n)&&n!==T.WATER&&L.inb(x+a,y+b))fn()};
  edge(0,-1,()=>wline(g,px,py,px+TS,py,r));edge(0,1,()=>wline(g,px,py+TS,px+TS,py+TS,r));
  edge(-1,0,()=>wline(g,px,py,px,py+TS,r));edge(1,0,()=>wline(g,px+TS,py,px+TS,py+TS,r));g.stroke();
  /* Vorzeichnung mit dem Bleistift, leicht daneben */
  g.strokeStyle=GRAPHITE;g.lineWidth=1.3;g.globalAlpha=.55;g.beginPath();
  edge(0,-1,()=>wline(g,px-3,py+3,px+TS+3,py+2,r,2.4));edge(0,1,()=>wline(g,px-3,py+TS-3,px+TS+3,py+TS-2,r,2.4));
  edge(-1,0,()=>wline(g,px+3,py-3,px+2,py+TS+3,r,2.4));edge(1,0,()=>wline(g,px+TS-3,py-3,px+TS-2,py+TS+3,r,2.4));g.stroke();g.globalAlpha=1;
  /* Kreuzung: eigener, hellerer Belag mit Rahmen, damit sie sich klar abhebt */
  const roadN=(a,b)=>isRoadT(nb(a,b));
  if(t===T.ROAD&&roadN(-1,0)&&roadN(1,0)&&roadN(0,-1)&&roadN(0,1)){
   const diag=roadN(-1,-1)+roadN(1,-1)+roadN(-1,1)+roadN(1,1);
   if(diag>=3){
    /* auf gezeichnetem Asphalt kein heller Belag (V55): sonst wurde die Mitte breiter Straßen hell */
    if(!BODEN.ok('asphalt')){g.fillStyle='rgba(206,198,178,.42)';g.fillRect(px,py,TS,TS);
    hatch(g,px,py,TS,TS,'#8a8375',r,{gap:9,ang:.45,alpha:.12,lw:1.3})}
    /* Ecken der Kreuzungsfläche markieren */
    g.strokeStyle='#e8c24a';g.lineWidth=3;g.globalAlpha=.75;g.beginPath();
    for(const[a,b]of DIRS)if(!isRoadT(nb(a,b))){}
    for(const[cx2,cy2]of[[0,0],[1,0],[0,1],[1,1]]){
     if(isRoadT(nb(cx2?1:-1,0))&&isRoadT(nb(0,cy2?1:-1))&&!isRoadT(nb(cx2?1:-1,cy2?1:-1))){
      const ex=px+cx2*TS,ey=py+cy2*TS,sx2=cx2?-1:1,sy2=cy2?-1:1;
      g.moveTo(ex+sx2*4,ey+sy2*18);g.lineTo(ex+sx2*4,ey+sy2*4);g.lineTo(ex+sx2*18,ey+sy2*4)}}
    g.stroke();g.globalAlpha=1}}
  /* Mittellinie, Zebrastreifen */
  const run=(a,b)=>{let n=0;for(let k=1;k<=9;k++){if(isRoadT(nb(a*k,b*k)))n++;else break}return n};
  const l=run(-1,0),rr=run(1,0),u=run(0,-1),d=run(0,1),wx=l+rr+1,wy=u+d+1;
  g.strokeStyle='#fff';g.lineWidth=5;
  const vert=wx<=6&&wy>=8,horz=wy<=6&&wx>=8;
  if(t===T.ROAD&&vert){const c=(wx%2===0&&l===(wx/2-1))?px+TS:(wx%2===1&&l===(wx-1)/2?px+TS/2:0);
   if(c){const bo=BODEN.ok('asphalt');g.strokeStyle=bo?'rgba(236,232,220,.85)':INK;g.lineWidth=bo?4:2.4;g.setLineDash([]);g.beginPath();if((y%2)===0)wline(g,c,py+6,c,py+TS-6,r,.8);g.stroke()}
   if(wx>0){const cross=(k)=>{let w=1,q=x;while(isRoadT(L.get(q-1,y+k))&&w<9){q--;w++}q=x;while(isRoadT(L.get(q+1,y+k))&&w<9){q++;w++}return w>6};
    if(cross(-1)||cross(1)){const top=cross(-1);zebra(g,px,top?py+4:py+TS-22,TS,18,true,r)}}}
  if(t===T.ROAD&&horz){const c=(wy%2===0&&u===(wy/2-1))?py+TS:(wy%2===1&&u===(wy-1)/2?py+TS/2:0);
   if(c){const bo=BODEN.ok('asphalt');g.strokeStyle=bo?'rgba(236,232,220,.85)':INK;g.lineWidth=bo?4:2.4;g.beginPath();if((x%2)===0)wline(g,px+6,c,px+TS-6,c,r,.8);g.stroke()}
   const cross=(k)=>{let w=1,q=y;while(isRoadT(L.get(x+k,q-1))&&w<9){q--;w++}q=y;while(isRoadT(L.get(x+k,q+1))&&w<9){q++;w++}return w>6};
   if(cross(-1)||cross(1)){const left=cross(-1);zebra(g,left?px+4:px+TS-22,py,18,TS,false,r)}}
  if(t>=T.RAMPN&&t<=T.RAMPW){const dir=t-T.RAMPN,[a,b]=DIRS[dir];
   g.fillStyle='#f4c14b';g.fillRect(px+3,py+3,TS-6,TS-6);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(px+3,py+3,TS-6,TS-6);
   g.save();g.translate(px+TS/2,py+TS/2);g.rotate(atan2(b,a));g.lineWidth=4;g.beginPath();for(let k=-14;k<=14;k+=14){g.moveTo(k-5,-13);g.lineTo(k+6,0);g.lineTo(k-5,13)}g.stroke();g.restore()}
 }
 if(t===T.BRIDGE){g.strokeStyle='#5a4326';g.lineWidth=4;g.beginPath();
  if(nb(-1,0)===T.WATER)wline(g,px+1,py,px+1,py+TS,r);if(nb(1,0)===T.WATER)wline(g,px+TS-1,py,px+TS-1,py+TS,r);g.stroke()}
 if(t===T.WATER){g.strokeStyle='#1d5ca8';g.lineWidth=3;g.beginPath();
  const w=(a,b)=>{const n=nb(a,b);return n!==T.WATER&&n!==T.BRIDGE&&L.inb(x+a,y+b)};
  if(w(0,-1))wline(g,px,py,px+TS,py,r,1.8);if(w(0,1))wline(g,px,py+TS,px+TS,py+TS,r,1.8);if(w(-1,0))wline(g,px,py,px,py+TS,r,1.8);if(w(1,0))wline(g,px+TS,py,px+TS,py+TS,r,1.8);g.stroke();
  if(r()<.4){g.lineWidth=2;g.strokeStyle='#2a78d6';g.globalAlpha=.6;g.beginPath();const a=px+10+r()*24,b=py+12+r()*36;g.moveTo(a,b);g.quadraticCurveTo(a+8,b-7,a+16,b);g.quadraticCurveTo(a+24,b+7,a+32,b);g.stroke();g.globalAlpha=1}}
 if(t===T.WALK){
  g.strokeStyle='#b9b8ae';g.lineWidth=1.4;g.globalAlpha=.7;g.beginPath();const s=r();if(s<.25)wline(g,px+TS/2,py,px+TS/2,py+TS,r,.6);else if(s<.5)wline(g,px,py+TS/2,px+TS,py+TS/2,r,.6);g.stroke();g.globalAlpha=1;
  /* V57: keine Kreidezeichen mehr auf Gehweg, Hof und Papier (Entscheidung des Projektinhabers „alles unnoetige weg").
     Die Funktion doodle() bleibt, sie wird nur nicht mehr gerufen. Wieder anschalten: KRITZEL auf true. */
  if(KRITZEL){const pv=paveOf(L,x,y);if(r()<(pv==='platte'||pv==='kiez'?.02:pv==='villa'||pv==='city'?.002:.008))doodle(g,px,py,r)}}
 if(KRITZEL&&t===T.HOF&&r()<.015)doodle(g,px,py,r);
 /* Tags gibt es nur noch an Hauswänden, nicht mehr frei auf dem Boden (siehe Render.wall) */
 if(KRITZEL&&t===T.PAPER&&r()<.006)doodle(g,px,py,r);
 if(t===T.FENCE){g.strokeStyle='#7a5a34';g.lineWidth=5;g.beginPath();
  const con=(a,b)=>nb(a,b)===T.FENCE;let any=false;
  if(con(1,0)){wline(g,px+TS/2,py+TS/2,px+TS,py+TS/2,r);any=true}if(con(-1,0)){wline(g,px,py+TS/2,px+TS/2,py+TS/2,r);any=true}
  if(con(0,1)){wline(g,px+TS/2,py+TS/2,px+TS/2,py+TS,r);any=true}if(con(0,-1)){wline(g,px+TS/2,py,px+TS/2,py+TS/2,r);any=true}g.stroke();
  /* Kiste, wenn einzeln */
  /* einzeln (nur noch in selbst gebauten Leveln): kleiner Poller statt Kiste (V55) */
  if(!any){g.fillStyle='#3a3a3e';g.beginPath();g.arc(px+TS/2,py+TS/2,7,0,TAU);g.fill();g.strokeStyle='#18181b';g.lineWidth=2;g.stroke()}}
 if(t===T.TREE&&(nb(1,0)===T.WALK||nb(-1,0)===T.WALK||nb(0,1)===T.WALK||nb(0,-1)===T.WALK)){
  /* Baumscheibe im Gehweg: Erde, Gras und eine Einfassung aus Stein */
  g.fillStyle='rgba(128,114,98,.3)';g.fillRect(px,py,TS,TS);
  g.fillStyle='#6b5a3e';g.beginPath();rrect(g,px+5,py+5,TS-10,TS-10,6);g.fill();
  g.fillStyle='rgba(126,214,80,.5)';g.beginPath();rrect(g,px+8,py+8,TS-16,TS-16,5);g.fill();
  hatch(g,px+8,py+8,TS-16,TS-16,'#2f9112',r,{gap:7,ang:-1.1,alpha:.4,lw:1.8});
  g.strokeStyle='#8c8274';g.lineWidth=3;g.beginPath();rrect(g,px+5,py+5,TS-10,TS-10,6);g.stroke()}
 if(t===T.TREE){g.fillStyle='#7a5a34';g.beginPath();g.arc(px+TS/2,py+TS/2,8,0,TAU);g.fill();
  g.strokeStyle='rgba(30,50,20,.25)';g.lineWidth=2;g.beginPath();for(let k=0;k<12;k++){const a=r()*TAU;g.moveTo(px+TS/2+cos(a)*8,py+TS/2+sin(a)*8);g.lineTo(px+TS/2+cos(a)*26+8,py+TS/2+sin(a)*26+8)}g.stroke()}
 /* Schatten der Häuser */
 if(t!==T.BUILD&&(nb(-1,0)===T.BUILD||nb(0,-1)===T.BUILD)&&!road){
  g.strokeStyle='#444';g.lineWidth=1.6;g.globalAlpha=.28;g.beginPath();
  if(nb(-1,0)===T.BUILD)for(let k=2;k<TS;k+=7){g.moveTo(px,py+k);g.lineTo(px+15,py+k-10)}
  if(nb(0,-1)===T.BUILD)for(let k=2;k<TS;k+=7){g.moveTo(px+k,py);g.lineTo(px+k-10,py+15)}
  g.stroke();g.globalAlpha=1}
}
function zebra(g,x,y,w,h,alongX,r){g.fillStyle='#fdfdfb';g.strokeStyle='#8d9199';g.lineWidth=1;
 if(alongX)for(let k=6;k<w-8;k+=15){g.fillRect(x+k,y,8,h);g.strokeRect(x+k,y,8,h)}
 else for(let k=6;k<h-8;k+=15){g.fillRect(x,y+k,w,8);g.strokeRect(x,y+k,w,8)}void r}
const DOODLES=['YO!','WORD','FETT','1994','PEACE','BOOM BAP','RESPEKT','KEEP IT REAL','ONE LOVE','HIP HOP LEBT','OLD SCHOOL','CHECK IT','4 REAL','KRASS','JAM'],STREET_TAGS=['KEMO','RAZE','SOKE','DAWG','ZERO','PHAT','OZON','BEAT'];
function doodle(g,px,py,r){const k=.42+r()*.58;g.save();g.translate(px+TS/2,py+TS/2);g.rotate(-.14+r()*.28);g.strokeStyle=GRAPHITE;g.fillStyle=GRAPHITE;g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';g.globalAlpha=.55;
 /* Nur noch kleine Zeichen, keine Schriftzüge: Worte gehören an die Hauswand */
 if(k<.58){/* Krone */g.beginPath();g.moveTo(-20,14);g.lineTo(-24,-12);g.lineTo(-10,2);g.lineTo(0,-16);g.lineTo(10,2);g.lineTo(24,-12);g.lineTo(20,14);g.closePath();g.stroke()}
 else if(k<.74){/* Boombox */g.strokeRect(-24,-11,48,24);g.beginPath();g.arc(-13,1,7,0,TAU);g.moveTo(20,1);g.arc(13,1,7,0,TAU);g.moveTo(-6,-5);g.lineTo(6,-5);g.moveTo(-16,-11);g.lineTo(-11,-19);g.lineTo(11,-19);g.lineTo(16,-11);g.stroke()}
 else if(k<.88){/* Stern */g.beginPath();for(let i=0;i<=10;i++){const a=-PI/2+i*PI/5,R=i%2?7:17;g[i?'lineTo':'moveTo'](cos(a)*R,sin(a)*R)}g.stroke()}
 else{/* Pfeil im Wildstyle */g.lineWidth=3.4;g.beginPath();g.moveTo(-24,8);g.quadraticCurveTo(-4,-20,20,-2);g.moveTo(8,-12);g.lineTo(21,-1);g.lineTo(6,6);g.stroke()}
 g.restore()}
/* Strassentags am Boden */
function groundTag(g,px,py,r){const col=['#d12f2b','#2f6fb0','#3a3b40','#8a3fd1','#d9773f'][floor(r()*5)],s=STREET_TAGS[floor(r()*STREET_TAGS.length)];
 g.save();g.translate(px+TS*.5,py+TS*.5);g.rotate(-.2+r()*.3);g.font='30px "Permanent Marker", cursive';g.textAlign='center';g.textBaseline='middle';g.globalAlpha=.68;g.lineWidth=6;g.strokeStyle='#fff';g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(-36,17);g.quadraticCurveTo(0,26,40,12);g.stroke();g.restore()}

/* Dachkacheln */
const roofCache=new Map();
function roofTex(owner,style,v){
 const key=(owner+1)*1000+style*10+v;let c=roofCache.get(key);if(c)return c;
 c=mk(TS,TS);const g=c.getContext('2d'),r=RNG(key*97+3);
 const con=style===6||style===7;
 if(con){const cc=style===6?'#c9d6e0':'#e6d3c3';g.fillStyle=cc;g.fillRect(0,0,TS,TS);g.strokeStyle='rgba(30,40,60,.4)';g.lineWidth=2;g.beginPath();for(let k=6;k<TS;k+=7){g.moveTo(k,4);g.lineTo(k,TS-4)}g.stroke();roofCache.set(key,c);return c}
 if(style>=8){roofStyle(g,style,v,r);if(owner>=0){g.globalAlpha=.3;g.fillStyle=GANGS[owner].color;g.fillRect(0,0,TS,TS);g.globalAlpha=1;
   if(v===5){const sp=owner===CREW?Tag.sprite():Tag.crewSprite(owner),w=58,h=w*sp.height/sp.width;g.drawImage(sp,3,32-h/2,w,h)}}
  roofCache.set(key,c);return c}
 g.fillStyle=ownerTint(owner);g.fillRect(0,0,TS,TS);
 const col=owner>=0?GANGS[owner].dark:'#6d6d70';
 if(style===3||style===4){/* Ziegel */
  g.strokeStyle=col;g.globalAlpha=.42;g.lineWidth=1.8;g.beginPath();
  for(let y=6;y<TS+8;y+=12)for(let x=(y%24?0:8);x<TS+8;x+=16){g.moveTo(x-8,y);g.arc(x,y,8,PI,0,true)}g.stroke();g.globalAlpha=1}
 else if(style===5){g.strokeStyle=col;g.globalAlpha=.3;g.lineWidth=2.2;g.beginPath();for(let k=5;k<TS;k+=9){g.moveTo(k,0);g.lineTo(k,TS)}g.stroke();g.globalAlpha=1}
 else{hatch(g,0,0,TS,TS,col,r,{gap:10,ang:-.75,alpha:.16,lw:1.6})}
 if(style<3){
  g.strokeStyle=INK;g.lineWidth=2.4;
  if(v===1){g.fillStyle='#fff';g.fillRect(16,16,32,32);g.strokeRect(16,16,32,32);g.beginPath();g.moveTo(16,32);g.lineTo(48,32);g.moveTo(32,16);g.lineTo(32,48);g.stroke()}
  if(v===2){g.fillStyle='#dcdcd4';g.beginPath();g.arc(32,32,15,0,TAU);g.fill();g.stroke();g.beginPath();for(let a=0;a<3.2;a+=.8){g.moveTo(32-cos(a)*13,32-sin(a)*13);g.lineTo(32+cos(a)*13,32+sin(a)*13)}g.lineWidth=1.8;g.stroke()}
  if(v===3){g.fillStyle='#e7e6df';g.fillRect(12,20,40,24);g.strokeRect(12,20,40,24);g.beginPath();for(let k=18;k<52;k+=6){g.moveTo(k,24);g.lineTo(k,40)}g.lineWidth=1.5;g.stroke()}
  if(v===4){g.lineWidth=5;g.strokeStyle='#6d6d70';g.beginPath();g.moveTo(0,20);g.lineTo(38,20);g.lineTo(38,64);g.stroke()}
  if(v===5&&owner>=0){const sp=owner===CREW?Tag.sprite():Tag.crewSprite(owner),w=58,h=w*sp.height/sp.width;g.drawImage(sp,3,32-h/2,w,h)}
 }
 roofCache.set(key,c);return c}
/* Gezeichnete Dächer (art/dach): je Hausstil ein Material als Muster, das über die Kacheln weiterläuft,
   dazu gezeichnete Aufbauten (Luke, Kamin, Klima ...), Bandenfarbe als Lasur und das Tag. Solange die Bilder fehlen: roofTex */
const DACH={mat:['ziegel','ziegel','ziegel','alt','schiefer','blech','container','container','china','villa','flach','hoch'],
 /* Anteil des Blatts je Kachel (kleiner = feineres Muster) */
 S:{ziegel:.3,alt:.28,schiefer:.3,blech:.4,container:.25,china:.3,villa:.28,flach:.5,hoch:.5},
 /* Aufbau je Stil und Variante v (1-4), Größe in Kacheln */
 F:{0:{1:'luke',2:'kamin',3:'klima',4:'luefter'},3:{1:'kamin',2:'luke'},4:{1:'kamin',2:'schuessel',3:'luke'},5:{1:'luefter',2:'klima',3:'luke',4:'luefter'},
  6:{2:'tuer'},7:{2:'tuer'},8:{2:'kamin'},9:{2:'luke',3:'kamin'},10:{1:'klima',2:'schuessel',3:'luefter',4:'tuer'},11:{1:'klima',2:'heli',3:'tank'}},
 SZ:{luke:.5,kamin:.32,klima:.42,schuessel:.4,luefter:.4,tank:.62,tuer:.34,heli:.9},
 P:96,img:{},pat:{},loaded:false,
 load(){if(this.loaded||typeof DACH_SRC==='undefined')return;this.loaded=true;
  for(const k in DACH_SRC){const i=new Image();i.onload=()=>{this.img[k]=i;if(k==='aufbauten')this.shade()};imgLoad(i,DACH_SRC[k])}},
 /* Schattenbild der Aufbauten (dunkle Silhouette) */
 shade(){const I=this.img.aufbauten,c=mk(I.width,I.height),g=c.getContext('2d');g.drawImage(I,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1b1d26';g.fillRect(0,0,c.width,c.height);this.sh=c},
 pattern(g,m){let p=this.pat[m];if(p)return p;const I=this.img[m];if(!I)return null;
  const N=round(this.P/this.S[m]),c=mk(N,N),q=c.getContext('2d');q.imageSmoothingQuality='high';
  /* in Stufen verkleinern, sonst flimmern die feinen Striche */
  let src=I,w=I.width;while(w/2>N){const t=mk(w/2,w/2),tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(src,0,0,w/2,w/2);src=t;w/=2}
  q.drawImage(src,0,0,N,N);return this.pat[m]=g.createPattern(c,'repeat')},
 draw(g,x,y,rx,ry,rx2,ry2,o,st,v){const s=st%12,m=this.mat[s],p=this.pattern(g,m);if(!p)return false;
  const P=this.P,a=(rx2-rx)/P,d=(ry2-ry)/P,ox=s===7?P*1.5:0;
  g.setTransform(a,0,0,d,rx-(x*P+ox)*a,ry-y*P*d);g.fillStyle=p;g.fillRect(x*P+ox-.6/a,y*P-.6/d,P+1.2/a,P+1.2/d);
  g.setTransform(rx2-rx,0,0,ry2-ry,rx,ry);
  if(o>=0){g.globalAlpha=.36;g.fillStyle=GANGS[o].color;g.fillRect(-.01,-.01,1.02,1.02);g.globalAlpha=1}
  const f=(this.F[s]||this.F[0])[v],A=this.img.aufbauten,M=typeof DACH_META!=='undefined'?DACH_META:null;
  if(f&&A&&M&&M[f]){const u=M[f],h=((x*73856093)^(y*19349663))>>>0,S=this.SZ[f],asp=u[4],W=asp>=1?S:S*asp,H=asp>=1?S/asp:S,
    cx=.5+((h&7)/7-.5)*(1-W)*.6,cy=.5+(((h>>3)&7)/7-.5)*(1-H)*.6,rot=f==='heli'?0:((h>>6)&3)*PI/2,
    sx=u[0]*A.width,sy=u[1]*A.height,sw=(u[2]-u[0])*A.width,sht=(u[3]-u[1])*A.height;
   g.save();g.translate(cx,cy);g.rotate(rot);
   if(this.sh&&f!=='heli'&&f!=='tuer'){g.globalAlpha=.32;g.drawImage(this.sh,sx,sy,sw,sht,-W/2+.05,-H/2+.07,W,H);g.globalAlpha=1}
   g.drawImage(A,sx,sy,sw,sht,-W/2,-H/2,W,H);g.restore()}
  if(v===5&&o>=0){const sp=o===CREW?Tag.sprite():Tag.crewSprite(o),w=.9,hh=w*sp.height/sp.width;g.drawImage(sp,.05,.5-hh/2,w,hh)}
  g.setTransform(1,0,0,1,0,0);return true}};
/* Gezeichnete Leuchtreklame (art/neon): 8 Schilder, Tag und Nacht (nur Röhren mit Schein). Welches Schild: q.s */
/* Größe der Fundsachen am Boden (Felder) */
const FUNDSIZE={heal:.6,armor:.68,geld:.55,ammo:.55,dose:.6,zettel:.55,leben:.5,zucker:.45,roller:.55,rausch:.5,tape:.5,platte:.62,cd:.55,flasche:.6};
/* Gezeichnete Fundsachen, Telefone, Schilder, Ladenschilder (art/fund, tools/funde.py); FUND_META: [u0,v0,u1,v1,Breite/Höhe] */
const FUND={img:null,loaded:false,
 load(){if(this.loaded||typeof FUND_SRC==='undefined'||!FUND_SRC.fund)return;this.loaded=true;const i=new Image();i.onload=()=>{this.css();SHOPLABEL.c={};if(typeof Hud!=='undefined')Hud.dirty=true;if(typeof UI!=='undefined'&&UI.mode==='title')UI.drawWall()};imgLoad(i,FUND_SRC.fund);this.img=i},
 /* Symbole für die Anzeigen: je Ding ein kleines Bild als CSS-Variable --ic-<name> (template.html nutzt sie, solange sie fehlen gilt das alte CSS) */
 css(){if(typeof FUND_META==='undefined')return;const R=document.documentElement;
  for(const k of ['flasche','geld','h_handy','h_herz','h_schuh','h_sirene','h_dose','h_nitro','h_schluessel','h_krone','armor']){if(!FUND_META[k])continue;
   const[sx,sy,sw,sh]=this.src(k),S=k==='h_handy'?220:96,sc=S/max(sw,sh),c=mk(max(1,round(sw*sc)),max(1,round(sh*sc)));c.getContext('2d').drawImage(this.img,sx,sy,sw,sh,0,0,c.width,c.height);
   try{R.style.setProperty('--ic-'+k,`url(${c.toDataURL('image/webp',.9)})`)}catch(e){}}
  R.classList.add('fundOK')},
 ok(){if(!this.loaded)this.load();const i=this.img;return!!(i&&i.complete&&i.naturalWidth)},
 has(k){return typeof FUND_META!=='undefined'&&!!FUND_META[k]&&this.ok()},
 src(k){const m=FUND_META[k],I=this.img;return[m[0]*I.width,m[1]*I.height,(m[2]-m[0])*I.width,(m[3]-m[1])*I.height]},
 /* in ein Quadrat der Kantenlänge s, Mitte bei x,y */
 fit(g,k,x,y,s){const ar=FUND_META[k][4],w=ar>=1?s:s*ar,h=ar>=1?s/ar:s,[sx,sy,sw,sh]=this.src(k);g.drawImage(this.img,sx,sy,sw,sh,x-w/2,y-h/2,w,h)},
 /* aufrecht, Fußpunkt x,y, Höhe h */
 up(g,k,x,y,h){const w=h*FUND_META[k][4],[sx,sy,sw,sh]=this.src(k);g.drawImage(this.img,sx,sy,sw,sh,x-w/2,y-h,w,h)},
 /* einfarbige Fassung (Tintenspritzer in Spielerfarbe), zwischengespeichert */
 tc:{},tint(k,col){const key=k+col;if(this.tc[key])return this.tc[key];const[sx,sy,sw,sh]=this.src(k),c=mk(sw,sh),g=c.getContext('2d');g.drawImage(this.img,sx,sy,sw,sh,0,0,sw,sh);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,sw,sh);return this.tc[key]=c},
 /* gedreht in ein Quadrat s, Mitte x,y, Winkel a */
 rot(g,k,x,y,s,a,im){g.save();g.translate(x,y);g.rotate(a);if(im){const ar=im.width/im.height,w=ar>=1?s:s*ar,h=ar>=1?s/ar:s;g.drawImage(im,-w/2,-h/2,w,h)}else this.fit(g,k,0,0,s);g.restore()}};
const NEON={img:null,glow:null,loaded:false,keys:null,
 load(){if(this.loaded||typeof NEON_SRC==='undefined'||!NEON_SRC.neon)return;this.loaded=true;this.keys=Object.keys(NEON_META);
  const a=new Image();a.onload=()=>{this.img=a};imgLoad(a,NEON_SRC.neon);const b=new Image();b.onload=()=>{this.glow=b};imgLoad(b,NEON_SRC.neon_glow)},
 ok(){return!!(this.img&&this.keys&&this.keys.length)},
 meta(q){const k=this.keys[floor(q.s*this.keys.length)%this.keys.length];return NEON_META[k]},
 /* Flackern: manchmal kurz aus */
 fl(q){return sin(World.t*9+q.s*31)>-.86?1:.35},
 /* Schild in ein lokales Feld zeichnen: Mitte (0,0), Breite w (Höhe aus dem Bild); glow: nur den Nachtschein */
 draw(g,q,w,glow){const m=this.meta(q),I=glow?this.glow:this.img;if(!I||!m)return;const W=I.width,H=I.height,cw=(m[2]-m[0])*W,ch=(m[3]-m[1])*H,iw=(m[6]-m[4])*cw,ih=(m[7]-m[5])*ch,h=w*ih/iw;
  if(!glow)g.drawImage(I,m[0]*W+m[4]*cw,m[1]*H+m[5]*ch,iw,ih,-w/2,-h/2,w,h);
  else{const k=w/iw,X=-w/2-m[4]*cw*k,Y=-h/2-m[5]*ch*k;g.drawImage(I,m[0]*W,m[1]*H,cw,ch,X,Y,cw*k,ch*k)}},
 col(q){const m=this.meta(q);return m?`rgb(${m[8]},${m[9]},${m[10]})`:'rgb(255,47,120)'}};
/* Daecher der Viertel: 8 Chinatown, 9 Villa, 10 Plattenbau, 11 Glas-Hochhaus */
function roofStyle(g,st,v,r){
 if(st===8){g.fillStyle='#ef8a72';g.fillRect(0,0,TS,TS);g.strokeStyle='#9c2a1e';g.globalAlpha=.55;g.lineWidth=2;g.beginPath();
  for(let y=6;y<TS+8;y+=10)for(let x=(y%20?0:8);x<TS+8;x+=16){g.moveTo(x-8,y);g.quadraticCurveTo(x,y-7,x+8,y)}g.stroke();g.globalAlpha=1;
  if(v===1||v===3){g.strokeStyle='#e3b23c';g.lineWidth=4;g.beginPath();g.moveTo(0,32);g.lineTo(TS,32);g.stroke()}
  if(v===2){g.fillStyle='#d6402b';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(32,32,9,0,TAU);g.fill();g.stroke();g.fillStyle='#e3b23c';g.fillRect(29,22,6,4);g.fillRect(29,38,6,4)}}
 else if(st===9){g.fillStyle='#eea47c';g.fillRect(0,0,TS,TS);g.strokeStyle='#a5532e';g.globalAlpha=.5;g.lineWidth=1.8;g.beginPath();
  for(let y=6;y<TS+8;y+=12)for(let x=(y%24?0:8);x<TS+8;x+=16){g.moveTo(x-8,y);g.arc(x,y,8,PI,0,true)}g.stroke();g.globalAlpha=1;
  if(v===2){g.fillStyle='#bcd6ea';g.strokeStyle=INK;g.lineWidth=2;g.fillRect(18,18,28,20);g.strokeRect(18,18,28,20)}
  if(v===3){g.fillStyle='#c9c6bd';g.strokeStyle=INK;g.lineWidth=2;g.fillRect(40,8,12,16);g.strokeRect(40,8,12,16)}}
 else if(st===10){g.fillStyle='#d3d0c6';g.fillRect(0,0,TS,TS);g.strokeStyle='rgba(70,70,70,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(0,32);g.lineTo(TS,32);g.moveTo(32,0);g.lineTo(32,TS);g.stroke();
  hatch(g,0,0,TS,TS,'#6d6d70',r,{gap:12,ang:.7,alpha:.12,lw:1.4});
  if(v===1||v===4){g.fillStyle='#9a9a9e';g.strokeStyle=INK;g.lineWidth=2;g.fillRect(14,14,14,12);g.strokeRect(14,14,14,12)}
  if(v===2){g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(20,44);g.lineTo(44,44);g.moveTo(32,44);g.lineTo(32,18);g.moveTo(22,22);g.lineTo(42,22);g.stroke()}}
 else{g.fillStyle='#d7e4ee';g.fillRect(0,0,TS,TS);g.strokeStyle='rgba(40,70,110,.35)';g.lineWidth=1.6;g.strokeRect(5,5,TS-10,TS-10);
  if(v===2){g.strokeStyle=INK;g.fillStyle='#f2f0e8';g.lineWidth=2.5;g.beginPath();g.arc(32,32,17,0,TAU);g.fill();g.stroke();g.font='bold 20px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText('H',32,33)}
  if(v===3||v===1){g.fillStyle='#a9b4bc';g.strokeStyle=INK;g.lineWidth=2;for(const[a,b]of[[12,12],[38,14],[14,38]]){g.fillRect(a,b,14,12);g.strokeRect(a,b,14,12)}}}}
/* Baumkronen */
const treeTex=[];
function treeSprite(v){if(treeTex[v])return treeTex[v];const S=120,c=mk(S,S),g=c.getContext('2d'),r=RNG(v*17+5);
 const cols=['#4c9c3a','#3f8a33','#62ad45','#357a2e'];g.lineCap='round';
 for(let i=0;i<7;i++){const a=r()*TAU,d=8+r()*26,x=S/2+cos(a)*d,y=S/2+sin(a)*d,rr=18+r()*12;g.fillStyle='rgba(216,239,198,.92)';g.beginPath();g.arc(x,y,rr,0,TAU);g.fill()}
 g.strokeStyle=cols[v%4];g.lineWidth=4;g.globalAlpha=.85;g.beginPath();
 let px=S/2,py=S/2;g.moveTo(px,py);for(let i=0;i<70;i++){const a=r()*TAU,d=r()*46;g.lineTo(S/2+cos(a)*d,S/2+sin(a)*d)}g.stroke();
 g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();
 for(let a=0;a<TAU;a+=.5){const R=42+r()*8;const b=a+.5,R2=42+r()*8;g.moveTo(S/2+cos(a)*R,S/2+sin(a)*R);g.quadraticCurveTo(S/2+cos(a+.25)*(R+13),S/2+sin(a+.25)*(R+13),S/2+cos(b)*R2,S/2+sin(b)*R2)}g.stroke();
 return treeTex[v]=c}

/* Autos */
const CARPAL=['#ffb400','#00b3a7','#ff2f78','#b4581a','#4d7fa8','#dde4ea','#2d3340','#ff6a00','#3b53e8','#7ad400','#c42bd6','#00a0e8'];
const carTex=new Map();
function carSprite(c,frame){
 const key=c.type+'|'+c.color+'|'+(c.pat||'')+'|'+(c.rim||'')+'|'+frame;let s=carTex.get(key);if(s)return s;
 const d=c.d,S=84,pad=10,w=d.len*S,h=d.wid*S,cv=mk(w+pad*2,h+pad*2),g=cv.getContext('2d'),r=RNG(frame*7+3+c.type.length*91);
 g.translate(pad,pad);g.lineCap='round';g.lineJoin='round';
 const body=(rad=14,x=0,y=0,W=w,H=h)=>{g.beginPath();rrect(g,x,y,W,H,rad)};
 /* Reifen */
 g.fillStyle=INK;for(const[x,y]of[[w*.14,-3],[w*.62,-3],[w*.14,h-5],[w*.62,h-5]])if(d.style!=='moped'&&d.style!=='tank')g.fillRect(x,y,w*.2,8);
 if(c.rim&&d.style!=='moped'&&d.style!=='tank'){g.fillStyle=c.rim;for(const[x,y]of[[w*.14,-3],[w*.62,-3],[w*.14,h-5],[w*.62,h-5]])g.fillRect(x+w*.06,y+2,w*.08,4)}
 const col=c.color,sty=d.style;
 const scrib=(x,y,W,H,cc=col,al=.78)=>hatch(g,x,y,W,H,cc,r,{gap:4.5,ang:-.35,alpha:al,lw:4,jit:1.2});
 const glass=(pts)=>{g.fillStyle='#d4ecf7';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fill();g.stroke()};
 if(sty==='moped'){
  g.fillStyle=INK;g.fillRect(2,h/2-3,w-4,6);g.fillStyle=col;body(9,w*.2,h*.1,w*.56,h*.8);g.fill();g.strokeStyle=INK;g.lineWidth=2.6;g.stroke();
  g.lineWidth=4;g.beginPath();g.moveTo(w*.8,0);g.lineTo(w*.8,h);g.stroke()}
 else if(sty==='tank'){
  g.fillStyle='#55575d';g.fillRect(0,-4,w,14);g.fillRect(0,h-10,w,14);
  g.fillStyle='#b9423d';body(10,4,8,w-8,h-16);g.fill();g.strokeStyle=INK;g.lineWidth=3.5;g.stroke();
  scrib(4,8,w-8,h-16,'#6b1d1a',.5);
  g.strokeStyle=INK;g.lineWidth=2;g.beginPath();for(let k=6;k<w;k+=10){g.moveTo(k,-3);g.lineTo(k,9);g.moveTo(k,h-9);g.lineTo(k,h+3)}g.stroke()}
 else{
  g.fillStyle=sty==='cop'?'#fff':col;g.globalAlpha=sty==='cop'?1:.35;body(sty==='bus'||sty==='truck'||sty==='van'?8:15);g.fill();g.globalAlpha=1;
  if(sty!=='cop')scrib(0,0,w,h);   /* Streifenwagen bleibt weiss, das Blau kommt als Partie */
  /* Muster und Metall-Lack aus der Tauschboerse */
  if(sty!=='cop'&&c.pat==='streifen'){g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,h*.36,w,h*.09);g.fillRect(0,h*.55,w,h*.09)}
  if(sty!=='cop'&&c.pat==='karo'){g.save();body(sty==='bus'||sty==='truck'||sty==='van'?8:15);g.clip();const q=h/6;for(let i=0;i*q<w;i++)for(let j=0;j<2;j++)if((i+j)%2){g.fillStyle=INK;g.fillRect(i*q,h*.42+j*q-q,q,q)}else{g.fillStyle='#fff';g.fillRect(i*q,h*.42+j*q-q,q,q)}g.restore()}
  if(sty!=='cop'&&c.pat==='flammen'){g.save();body(sty==='bus'||sty==='truck'||sty==='van'?8:15);g.clip();for(const[cc,k]of[['#ff6a00',1],['#ffd400',.62]]){g.fillStyle=cc;g.beginPath();g.moveTo(w,0);for(let j=0;j<=6;j++){const y=j/6*h,len=w*(.25+(j%2?.08:.32)*k);g.lineTo(w-len,y-h/12);g.quadraticCurveTo(w-len*.45,y,w-len*.7,y+h/12)}g.lineTo(w,h);g.closePath();g.fill()}g.restore()}
  if(sty!=='cop'&&METAL.includes(col)){g.save();body(sty==='bus'||sty==='truck'||sty==='van'?8:15);g.clip();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=h*.12;g.beginPath();g.moveTo(w*.2,h+4);g.lineTo(w*.45,-4);g.stroke();g.lineWidth=h*.05;g.beginPath();g.moveTo(w*.34,h+4);g.lineTo(w*.59,-4);g.stroke();g.restore()}
  g.strokeStyle=INK;g.lineWidth=3.2;body(sty==='bus'||sty==='truck'||sty==='van'?8:15);g.stroke();
  /* Lichter */
  g.fillStyle='#ffe47a';g.fillRect(w-7,4,6,9);g.fillRect(w-7,h-13,6,9);g.fillStyle='#d12f2b';g.fillRect(1,4,5,9);g.fillRect(1,h-13,5,9);
  const fw=w*.66,rw=w*.26,hh=h*.14;
  if(sty==='bus'){
   glass([[w-8,6],[w-2,6],[w-2,h-6],[w-8,h-6]].map((p,i)=>[p[0]-8,p[1]]));
   g.fillStyle='#d4ecf7';g.strokeStyle=INK;g.lineWidth=2;for(let k=12;k<w-30;k+=24){g.fillRect(k,4,18,9);g.strokeRect(k,4,18,9);g.fillRect(k,h-13,18,9);g.strokeRect(k,h-13,18,9)}
   g.font='17px "Permanent Marker", cursive';g.fillStyle=INK;g.textAlign='center';g.fillText('LINIE 9',w/2-6,h/2+6)}
  else if(sty==='truck'){
   g.fillStyle='#fff';g.fillRect(4,3,w*.68,h-6);g.strokeRect(4,3,w*.68,h-6);scrib(4,3,w*.68,h-6,'#8a8a82',.4);
   glass([[w*.8,6],[w*.9,10],[w*.9,h-10],[w*.8,h-6]]);
   g.font='15px "Permanent Marker", cursive';g.fillStyle=INK;g.textAlign='center';g.fillText('BETON',w*.37,h/2+6)}
  else if(sty==='van'){
   glass([[w*.72,7],[w*.86,12],[w*.86,h-12],[w*.72,h-7]]);g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(8,h/2);g.lineTo(w*.66,h/2);g.moveTo(w*.3,5);g.lineTo(w*.3,h-5);g.stroke()}
  else{
   glass([[fw,hh+1],[fw+w*.13,hh+6],[fw+w*.13,h-hh-6],[fw,h-hh-1]]);
   glass([[rw,hh+2],[rw-w*.1,hh+7],[rw-w*.1,h-hh-7],[rw,h-hh-2]]);
   g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(rw,hh);g.lineTo(fw,hh);g.moveTo(rw,h-hh);g.lineTo(fw,h-hh);g.stroke();
   if(sty==='sport'){g.fillStyle='#fff';g.fillRect(0,h/2-6,w*.26,12);g.fillRect(w*.8,h/2-6,w*.2,12)}
   if(sty==='limo'){g.beginPath();g.moveTo(w*.46,hh);g.lineTo(w*.46,h-hh);g.stroke()}
   if(sty==='taxi'){g.fillStyle=INK;for(let k=0;k<7;k++)g.fillRect(w*.2+k*12,h/2-(k%2?8:0),8,8);g.fillStyle='#fff';g.fillRect(w*.42,h/2-10,w*.16,20);g.strokeRect(w*.42,h/2-10,w*.16,20)}
   if(sty==='cop'){
    /* Klassisch blau-weiss: blaue Hauben vorn und hinten, blaues Band laengs der Flanken */
    const BL='#0f4fd0';
    g.save();g.beginPath();rrect(g,0,0,w,h,15);g.clip();
    g.fillStyle=BL;g.fillRect(0,0,w*.2,h);g.fillRect(w*.82,0,w*.18,h);
    scrib(0,0,w*.2,h,'#0b3a9c',.45);scrib(w*.82,0,w*.18,h,'#0b3a9c',.45);
    g.fillStyle=BL;g.fillRect(w*.2,0,w*.62,h*.2);g.fillRect(w*.2,h*.8,w*.62,h*.2);
    scrib(w*.2,0,w*.62,h*.2,'#0b3a9c',.4);scrib(w*.2,h*.8,w*.62,h*.2,'#0b3a9c',.4);
    g.restore();
    g.strokeStyle=INK;g.lineWidth=2;g.beginPath();
    g.moveTo(w*.2,0);g.lineTo(w*.2,h);g.moveTo(w*.82,0);g.lineTo(w*.82,h);
    g.moveTo(w*.2,h*.2);g.lineTo(w*.82,h*.2);g.moveTo(w*.2,h*.8);g.lineTo(w*.82,h*.8);g.stroke();
    g.fillStyle='#fff';g.font='10px "Permanent Marker", cursive';g.textAlign='center';
    g.fillText('POLIZEI',w*.5,h*.145);g.save();g.translate(w*.5,h*.945);g.rotate(PI);g.fillText('POLIZEI',0,0);g.restore();
    g.textAlign='left';
    /* Leuchtenbrücke auf dem Dach */
    g.fillStyle='#e6e8ec';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();rrect(g,w*.42,h*.5-15,11,30,3);g.fill();g.stroke();
    g.fillStyle='#e81f18';g.fillRect(w*.425,h*.5-14,10,11);g.fillRect(w*.425,h*.5+3,10,11);
    g.strokeRect(w*.425,h*.5-14,10,11);g.strokeRect(w*.425,h*.5+3,10,11)}
   if(sty==='gang'){g.strokeStyle=d.gangDark||INK;g.lineWidth=4;g.beginPath();wline(g,4,h/2,w-6,h/2,r,3);g.stroke()}
   if(sty==='sani'){g.fillStyle='#fff';g.fillRect(w*.3,hh+2,w*.3,h-2*hh-4);g.fillStyle=COPRED;g.fillRect(w*.42,h/2-13,10,26);g.fillRect(w*.45-13+5,h/2-5,26,10)}
   if(sty==='eis'){g.fillStyle='#f6cf9a';g.beginPath();g.moveTo(w*.42,h/2+13);g.lineTo(w*.52,h/2-13);g.lineTo(w*.3,h/2-13);g.closePath();g.fill();g.stroke();g.fillStyle='#fff0f6';g.beginPath();g.arc(w*.41,h/2-13,13,0,TAU);g.fill();g.stroke()}
  }
 }
 carTex.set(key,cv);return cv}
function hurtScribble(g,w,h,r){g.strokeStyle='rgba(20,20,24,.55)';g.lineWidth=.03;g.beginPath();for(let i=0;i<5;i++){g.moveTo((r()-.5)*w,(r()-.5)*h);g.lineTo((r()-.5)*w,(r()-.5)*h)}g.stroke()}

/* Ladenfeld: Bleistiftrahmen, Buntstift-Schraffur, Kritzel-Symbol und Schrift */
const SHOPFIELD=2.3;
/* Symbol und Name eines Ladenfelds als fertiges Bild (je Ladenart einmal) */
const SHOPLABEL={c:{},get(k){const nm=FUND.has('s_'+k);k=nm?k+'|n':k;if(this.c[k]!==undefined)return this.c[k];const S=Math.ceil(TS*SHOPFIELD)+24,cv=document.createElement('canvas');cv.width=S*2;cv.height=S;
 const g=cv.getContext('2d');const kk=k.split('|')[0];shopField(g,S,S/2,kk,RNG(kk.length*977+31),nm?'name':'label');return this.c[k]=SHOPS[kk]?cv:null}};
try{document.fonts&&document.fonts.addEventListener('loadingdone',()=>{SHOPLABEL.c={}})}catch(e){}
/* Ladenfeld: part 'base' (Fläche, Schraffur, Rahmen) liegt im gebackenen Boden und gilt für beide Sichten;
   part 'label' (Symbol, Name, Hinweis) malt nur die Draufsicht obendrauf (Render.shops), in der Ego-Sicht steht dafür die Ladenfront */
/* Kiez (Look A, V56): statt des gezeichneten Feldes eine abgetretene Fußmatte mit dem Ladennamen; das Emaille-Schild steht daneben aufrecht (Render.shops) */
function shopMatte(g,cx,cy,k,r){const d=SHOPS[k];if(!d)return;const w=TS*1.5,h=TS*.9;g.save();g.translate(cx,cy+TS*.1);g.rotate((r()-.5)*.14);
 g.fillStyle='rgba(20,18,16,.28)';g.beginPath();rrect(g,-w/2+2,-h/2+3,w,h,4);g.fill();
 g.fillStyle='#4a3f36';g.beginPath();rrect(g,-w/2,-h/2,w,h,3);g.fill();
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.2;g.beginPath();for(let i=1;i<6;i++){const y=-h/2+h*i/6;g.moveTo(-w/2+3,y);g.lineTo(w/2-3,y)}g.stroke();
 g.globalAlpha=.22;g.fillStyle='#000';for(let i=0;i<14;i++){g.beginPath();g.arc((r()-.5)*w,(r()-.5)*h,1+r()*2.5,0,TAU);g.fill()}g.globalAlpha=1;
 g.font=`bold ${h*.5|0}px "Permanent Marker", sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(236,226,208,.86)';g.fillText(d.name.toUpperCase(),0,1,w-8);g.restore()}
function shopField(g,cx,cy,k,r,part){const d=SHOPS[k];if(!d)return;const S=TS*SHOPFIELD,x=cx-S/2,y=cy-S/2;
 g.save();g.lineCap='round';g.lineJoin='round';
 if(part!=='label'){
 g.globalAlpha=.13;g.fillStyle=d.col;g.fillRect(x+4,y+4,S-8,S-8);g.globalAlpha=1;
 hatch(g,x+6,y+6,S-12,S-12,d.col,r,{gap:8,ang:-.75,alpha:.3,lw:2.2,jit:2.5});
 /* Rahmen: Tusche plus versetzte Bleistiftlinie mit Überstand */
 g.strokeStyle=GRAPHITE;g.lineWidth=1.6;g.globalAlpha=.6;g.beginPath();
 wline(g,x-9,y+3,x+S+8,y-1,r,2.6);wline(g,x+S-2,y-9,x+S+2,y+S+8,r,2.6);wline(g,x+S+9,y+S-3,x-8,y+S+1,r,2.6);wline(g,x+3,y+S+9,x-1,y-8,r,2.6);g.stroke();g.globalAlpha=1;
 g.strokeStyle=INK;g.lineWidth=3.4;g.beginPath();wpoly(g,[[x,y],[x+S,y],[x+S,y+S],[x,y+S]],r,1.6);g.stroke();
 if(part==='base'){g.restore();return}}
 /* Symbol (part 'name': nur Name und Hinweis, das Symbol kommt dann als gezeichnetes Schild aus art/fund) */
 if(part!=='name'){g.save();g.translate(cx,cy+6);g.scale(3.3,3.3);g.lineWidth=1.25;g.strokeStyle=INK;g.fillStyle=d.col;
 const P=(pts)=>{g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]+(r()-.5)*.5,q[1]+(r()-.5)*.5));g.closePath();g.fill();g.stroke()};
 switch(k){
  case'bude':P([[-8,-6],[8,-6],[8,-3],[-8,-3]]);P([[-6,-3],[6,-3],[6,7],[-6,7]]);
   g.fillStyle='#fff';g.beginPath();g.rect(-4.4,-1,8.8,5.6);g.fill();g.stroke();
   g.beginPath();g.moveTo(-3.4,.6);g.lineTo(3.4,.6);g.moveTo(-3.4,2.2);g.lineTo(3.4,2.2);g.moveTo(-3.4,3.6);g.lineTo(1,3.6);g.stroke();break;
  case'waffen':P([[-8,-4],[7,-4],[7,0],[-2,0],[-3,6],[-7.5,6],[-6,0],[-8,0]]);g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(0,3,-3,3);g.stroke();break;
  case'lack':P([[-3.5,-3],[3.5,-3],[3.5,7],[-3.5,7]]);P([[-1.5,-6],[1.5,-6],[1.5,-3],[-1.5,-3]]);g.beginPath();for(const[a,b]of[[5.5,-6],[7,-3.5],[7.5,-7]]){g.moveTo(a+.6,b);g.arc(a,b,.6,0,TAU)}g.fill();break;
  case'presse':P([[-7,-8],[7,-8],[7,-5],[-7,-5]]);P([[-1.2,-5],[1.2,-5],[1.2,-1],[-1.2,-1]]);P([[-7.5,3],[7.5,3],[7.5,7],[-7.5,7]]);P([[-4,-1],[4,-1],[0,2.6]]);break;
  case'kopier':P([[-8,-5],[8,-5],[8,5],[-8,5]]);g.fillStyle='#fff';g.beginPath();g.arc(-3.2,-.6,1.8,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(3.2,-.6,1.8,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(-4,5);g.lineTo(-3,2.6);g.lineTo(3,2.6);g.lineTo(4,5);g.stroke();break;
  case'klinik':P([[-2.2,-7.5],[2.2,-7.5],[2.2,-2.2],[7.5,-2.2],[7.5,2.2],[2.2,2.2],[2.2,7.5],[-2.2,7.5],[-2.2,2.2],[-7.5,2.2],[-7.5,-2.2],[-2.2,-2.2]]);break;
  case'wache':P([[0,-8],[7,-5],[6,2.5],[0,8],[-6,2.5],[-7,-5]]);g.fillStyle='#fff';g.beginPath();g.arc(0,-.5,2.4,0,TAU);g.fill();g.stroke();break;
  case'autos':P([[-8,2.5],[-7,-1.5],[-3.5,-2],[-1.8,-5.5],[4,-5.5],[5.6,-2],[8,-1],[8,2.5]]);g.fillStyle='#fff';g.beginPath();g.arc(-4,3,2.2,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(4.3,3,2.2,0,TAU);g.fill();g.stroke();break;
  case'bombe':g.beginPath();g.arc(-1,1.6,5.4,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(2.6,-2.6);g.quadraticCurveTo(5,-6,7,-5);g.stroke();g.fillStyle='#f2c53d';g.beginPath();g.arc(7.4,-5.4,1.3,0,TAU);g.fill();break}
 g.restore()}
 /* Beschriftung */
 g.textAlign='center';g.textBaseline='middle';g.font='31px "Permanent Marker", sans-serif';g.lineWidth=5;g.strokeStyle=PAPER;g.strokeText(d.name,cx,y+25);g.fillStyle=d.col;g.fillText(d.name,cx,y+25);
 g.font='22px Caveat, "Patrick Hand", sans-serif';g.fillStyle=INK;g.globalAlpha=.85;g.fillText(d.hint,cx,y+S-18);
 g.restore()}
