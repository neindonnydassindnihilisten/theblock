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
 /* Im Kiez entscheidet das Haus-Polygon, nicht das Kästchen (siehe Fest in 12-kiez.js). Bäume und Zäune
    sind echte Einzelfelder und bleiben Kästchen. */
 solidAt(px,py){const x=floor(px),y=floor(py);if(!this.inb(x,y))return true;const t=this.t[y*this.w+x];
  if(this.kiez)return t===T.TREE||t===T.FENCE||Fest.drin(px,py);
  return isSolidT(t)}
 clone(){const L=new Level(this.w,this.h,this.name);L.t.set(this.t);L.ht.set(this.ht);L.st.set(this.st);
  L.obj=this.obj.map(o=>({...o}));L.own=this.own.map(o=>o.slice());L.spawn={...this.spawn};L.dz=this.dz?JSON.parse(JSON.stringify(this.dz)):null;if(this.stree)L.stree=new Set(this.stree);if(this.kiez)L.kiez=this.kiez;return L}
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
/* Die alte Stadt (Beton City, genCity) ist beim Strip-down am 10.11. entfallen (Entscheidung des
   Projektinhabers: nur noch ein Bezirk). Der Code liegt in docs/alte-stadt.js, falls er je gebraucht wird. */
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
