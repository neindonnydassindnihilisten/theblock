/* Darstellung: Boden, Figuren, aufgeklappte Papierhäuser mit Perspektive wie in GTA 1 und 2 */
/* Sperriges Zeug ist schon in Originalgroesse gezeichnet, der Kleinkram wird vergroessert */
/* Wie gross der Schatten eines Objekts ist. Flaches wie Gullys und Pfuetzen wirft keinen. */
const PSHAD={container:.5,brunnen:.58,sofa:.46,matratze:.4,feuertonne:.3,bench:.34,tonne:.26,kiosk:.3,
 haltestelle:.5,litfass:.3,imbiss:.5,tische:.34,beet:.36,statue:.34,basket:.3,reifen:.26,palette:.3,
 wagen:.28,bin:.2,mail:.2,hydrant:.16,parkuhr:.14,stromkasten:.2,poller:.12,kubel:.22,rad:.2,schild:.12,
 ampel:.16,parkschild:.12,saecke:.24,neon:0,bake:.2,hut:.16,lampion:0};
const PSC={brunnen:1,container:1,feuertonne:1,sofa:1,matratze:1,basket:1,litfass:1,haltestelle:1,statue:1,beet:1,reifen:1,palette:1,wagen:1,pfuetze:1,gully:1,imbiss:1,tische:1,lampion:1,ampel:2.1,bucht:1,parkschild:1.2};
const Render={WALLC:{6:'#8fa6b8',7:'#c49a78',8:'#f2dcc6',9:'#fbf4e6',10:'#cfccc3',11:'#9fbdd3'},cv:null,g:null,W:0,H:0,dpr:1,view:{cx:0,cy:0,zoom:60,hw:10,hh:8},pk:PK,flat:false,baseZoom:60,z:60,cx:0,cy:0,flips:[],frameN:0,items:[],
 init(){this.cv=$('#cv');this.g=this.cv.getContext('2d',{alpha:false});addEventListener('resize',()=>this.resize());this.resize()},
 resize(){const c=this.cv,d=min(devicePixelRatio||1,1.75),w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight;this.dpr=d;this.W=c.width=max(1,round(w*d));this.H=c.height=max(1,round(h*d));this.baseZoom=clamp(sqrt(w*h)/18,34,60)*d;this.minZoom=this.baseZoom*.46},
 onLevel(){this.flips=[]},
 snap(){const f=Game.focus();this.cx=f.x;this.cy=f.y;this.z=this.baseZoom;this.sync()},
 sync(){const v=this.view;v.cx=this.cx;v.cy=this.cy;v.zoom=this.z;v.hw=this.W/2/this.z;v.hh=this.H/2/this.z},
 prebake(){const v=this.view,C=World.chunks;for(let cy=floor((v.cy-v.hh)/CHUNK)-1;cy<=floor((v.cy+v.hh)/CHUNK)+1;cy++)for(let cx=floor((v.cx-v.hw)/CHUNK)-1;cx<=floor((v.cx+v.hw)/CHUNK)+1;cx++)if(cx>=0&&cy>=0&&cx*CHUNK<World.L.w&&cy*CHUNK<World.L.h)C.fetch(cx,cy,true)},
 toWorld(mx,my){const v=this.view,d=this.dpr;return{x:v.cx+(mx*d-this.W/2)/v.zoom,y:v.cy+(my*d-this.H/2)/v.zoom}},
 camera(dt){const f=Game.focus(),vx=f.vx||0,vy=f.vy||0,sp=hypot(vx,vy);
  const air=Game.car&&Game.car.z>.05?Game.car.z*1.7:0;
  const inCar=!!Game.car||Game.attract,tb=Game.car&&Game.car.turbo?.16:0,zt=inCar?this.baseZoom/(1+sp*.05+tb+air):this.baseZoom*1.04;
  this.z+=(max(this.minZoom,zt)-this.z)*min(1,dt*(zt<this.z?2.4:1.3));
  const la=inCar?.5:0;let tx=f.x+vx*la,ty=f.y+vy*la;
  if(!inCar&&Input.mouseAge<3&&!Game.attract){const m=this.toWorld(Input.mx,Input.my);tx=lerp(f.x,m.x,.16);ty=lerp(f.y,m.y,.16)}
  this.cx+=(tx-this.cx)*min(1,dt*(inCar?3.6:6));this.cy+=(ty-this.cy)*min(1,dt*(inCar?3.6:6));
  this.sync()},
 flip(b,o){this.flips.push({b,from:b.owner,to:o,t:0});const C=World.chunks,seen=new Set();for(const i of b.tiles){const x=i%World.L.w,y=(i/World.L.w)|0,k=C.k(floor(x/CHUNK),floor(y/CHUNK));if(!seen.has(k)){seen.add(k);const c=C.map.get(k);if(c)c.dirty=true}}if(Hud)Hud.mapDirty=true},
 ground(budget=2){
  const g=this.g,v=this.view,C=World.chunks,L=World.L,z=v.zoom,T0=World.t,sx=(Fx.sh&&!REDUCED)?sin(T0*61)*Fx.sh*16:0,sy=(Fx.sh&&!REDUCED)?cos(T0*53)*Fx.sh*16:0;
  this.ox=this.W/2-v.cx*z+sx;this.oy=this.H/2-v.cy*z+sy;C.frame++;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#39465a';g.fillRect(0,0,this.W,this.H);
  const ox=this.ox,oy=this.oy;
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(ox+10,oy+12,L.w*z,L.h*z);
  /* Spiralbindung */
  const c0=max(0,floor((v.cx-v.hw-1)/CHUNK)),c1=min(ceil(L.w/CHUNK)-1,floor((v.cx+v.hw+1)/CHUNK)),r0=max(0,floor((v.cy-v.hh-1)/CHUNK)),r1=min(ceil(L.h/CHUNK)-1,floor((v.cy+v.hh+1)/CHUNK));
  for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){
   const c=C.fetch(cx,cy,false);
   if(c.dirty&&budget>0){C.bake(c);c.dirty=false;budget--}
   const X0=round(ox+cx*CHUNK*z),Y0=round(oy+cy*CHUNK*z),X1=round(ox+(cx+1)*CHUNK*z),Y1=round(oy+(cy+1)*CHUNK*z);
   if(c.cv)g.drawImage(z<TS*.72?c.low:c.cv,X0,Y0,X1-X0+1,Y1-Y0+1);else{g.fillStyle=PAPER;g.fillRect(X0,Y0,X1-X0+1,Y1-Y0+1)}}
  for(let cy=max(0,r0-1);cy<=min(ceil(L.h/CHUNK)-1,r1+1)&&budget>0;cy++)for(let cx=max(0,c0-1);cx<=min(ceil(L.w/CHUNK)-1,c1+1)&&budget>0;cx++){const c=C.fetch(cx,cy,false);if(c.dirty){C.bake(c);c.dirty=false;budget--}}
  if(cover(L,z,ox,v))this.spiral(g,ox,oy,z,L)},
 spiral(g,ox,oy,z,L){g.setTransform(1,0,0,1,0,0);g.strokeStyle='#b9bec6';g.lineWidth=max(2,z*.09);g.lineCap='round';g.beginPath();
  for(let y=1;y<L.h;y+=2){const Y=oy+y*z;if(Y<-z||Y>this.H+z)continue;g.moveTo(ox+z*.35,Y);g.bezierCurveTo(ox-z*.2,Y-z*.5,ox-z*.9,Y-z*.4,ox-z*.9,Y);g.bezierCurveTo(ox-z*.9,Y+z*.4,ox-z*.2,Y+z*.4,ox+z*.35,Y+z*.12)}g.stroke();
  g.fillStyle='#39465a';g.beginPath();for(let y=1;y<L.h;y+=2){const Y=oy+y*z;if(Y<-z||Y>this.H+z)continue;g.moveTo(ox+z*.5,Y);g.arc(ox+z*.35,Y,z*.13,0,TAU)}g.fill()},
 world(){const v=this.view;this.g.setTransform(v.zoom,0,0,v.zoom,this.ox,this.oy)},
 scr(x,y){return[this.ox+x*this.view.zoom,this.oy+y*this.view.zoom]},
 buildings(){this.wallQ=[];
  const g=this.g,v=this.view,L=World.L,pk=this.flat?0:this.pk,z=v.zoom,M=pk?6:1;
  const x0=max(0,floor(v.cx-v.hw-M)),x1=min(L.w-1,ceil(v.cx+v.hw+M)),y0=max(0,floor(v.cy-v.hh-M)),y1=min(L.h-1,ceil(v.cy+v.hh+M));
  const it=this.items;it.length=0;
  const pm=L.kiez&&L.kiez.pm;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=L.t[y*L.w+x];if(pm&&t===T.BUILD&&pm[y*L.w+x])continue;if(t===T.BUILD||t===T.TREE){const dx=x+.5-v.cx,dy=y+.5-v.cy;it.push({x,y,t,d:dx*dx+dy*dy})}}
  if(!this.flat)for(const p of World.peds){if(p.dead||p.car||p.state==='knock'||!isOnScreen(p,2))continue;const dx=p.x-v.cx,dy=p.y-.15-v.cy;it.push({p,d:dx*dx+dy*dy})}
  it.sort((a,b)=>b.d-a.d);
  g.setTransform(1,0,0,1,0,0);g.lineCap='round';g.lineJoin='round';
  const ox=this.ox,oy=this.oy,vx=v.cx,vy=v.cy,W2=ox+vx*z,H2=oy+vy*z;
  const px=(x,zz)=>W2+(x-vx)*z*(1+zz*pk),py=(y,zz)=>H2+(y-vy)*z*(1+zz*pk);
  const B=World.blocks;
  /* Gemalte Kiez-Häuser liegen zwischen Autos und Leuten: Autos liegen flach auf der Straße und
     gehören hinter die Hauswand, Leute stehen davor und bleiben sichtbar (V56). */
  Kiezhaus.draw(g,px,py,z,pk,v);Werkbank.draw(g,px,py,z,v);g.setTransform(1,0,0,1,0,0);g.lineCap='round';g.lineJoin='round';
  for(const q of it){
   if(q.p){/* V58: wer hinter einem Haus steht, ist verdeckt; die eigene Figur scheint blass durch */
    const vd=Stadt3D.aktiv&&Stadt3D.verdeckt(q.p.x,q.p.y);if(vd&&q.p!==Game.player)continue;
    this.world();if(vd)g.globalAlpha=.4;this.ped(q.p,World.t);g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);g.lineCap='round';g.lineJoin='round';continue}
   const{x,y,t}=q,i=y*L.w+x;
   if(t===T.TREE){
    /* gezeichnete Bäume wie in der Ego-Sicht (art/baum), aufrecht wie Stadtmöbel und Leute; sonst die alte Krone */
    const TB=this.fasOK()&&FPFAS.img.baeume;if(TB&&FPFAS.ok(TB)){const cw=TB.width/4,ch=TB.height,v4=L.st[i]&3,hh=2.55*z,ww=hh*cw/ch*.92,X=px(x+.5,0),Y=py(y+.62,0);
     g.fillStyle='rgba(32,34,44,.2)';g.beginPath();g.ellipse(X+z*.12,Y,z*.62,z*.28,0,0,TAU);g.fill();
     g.drawImage(TB,v4*cw,0,cw,ch,X-ww/2,Y-hh,ww,hh);continue}
    const zz=1.35,s=z*1.55*(1+zz*pk),X=px(x+.5,zz),Y=py(y+.5,zz);
    g.fillStyle='rgba(32,34,44,.2)';g.beginPath();g.ellipse(px(x+.72,0),py(y+.78,0),z*.46,z*.26,0,0,TAU);g.fill();
    g.drawImage(treeSprite(L.st[i]&3),X-s/2,Y-s/2,s,s);continue}
   const h=max(1,L.ht[i]),st=L.st[i];
   /* Hausschatten: der Grundriss faellt versetzt auf den Boden, aber nur am Rand der Bebauung */
   if(pk&&(L.get(x+1,y)!==T.BUILD||L.get(x,y+1)!==T.BUILD)){
    const o=.1+h*.07;g.fillStyle='rgba(32,34,44,.16)';
    g.beginPath();g.moveTo(px(x+o,0),py(y+o,0));g.lineTo(px(x+1+o,0),py(y+o,0));
    g.lineTo(px(x+1+o,0),py(y+1+o,0));g.lineTo(px(x+o,0),py(y+1+o,0));g.closePath();g.fill()}
   const bid=B?B.of[i]:-1,b=bid>=0?B.list[bid]:null;let o=b&&b.claim?b.owner:NONE;
   if(b&&b.sweep!==undefined&&hypot(x-b.tag.x,y-b.tag.y)>b.sweep)o=b.sweepFrom;
   const nh=(a,c)=>L.get(x+a,y+c)===T.BUILD?max(1,L.h_(x+a,y+c)):0;
   const hL=nh(-1,0),hR=nh(1,0),hU=nh(0,-1),hD=nh(0,1);
   /* Wände zur Kamera */
   if(pk){
    if(vx<x&&hL<h)this.wall(px,py,x,y,x,y+1,hL,h,'#efeee7',st,z,-9,3,x,y);
    if(vx>x+1&&hR<h)this.wall(px,py,x+1,y,x+1,y+1,hR,h,'#d9d8d1',st,z,-9,1,x,y);
    if(vy<y&&hU<h)this.wall(px,py,x,y,x+1,y,hU,h,'#e6e5de',st,z,-9,0,x,y);
    if(vy>y+1&&hD<h)this.wall(px,py,x,y+1,x+1,y+1,hD,h,'#dcdbd4',st,z,o,2,x,y)}
   /* Dach */
   const rx=px(x,h),ry=py(y,h),rx2=px(x+1,h),ry2=py(y+1,h);
   const inner=hL===h&&hR===h&&hU===h&&hD===h;
   const hv=(x*7+y*13),v2=!inner?0:(st===11||st===9)?(hv%29===0?2:(hv%11)%6===3?3:(hv%11)%6===1?1:0):(hv%11)%6;   /* Hochhaus und Villa: Landeplatz und Dachfenster nur selten */
   if(!DACH.loaded)DACH.load();
   if(MALBODEN.roof(g,x,y,rx,ry,rx2,ry2,o)){}else if(!DACH.draw(g,x,y,rx,ry,rx2,ry2,o,st,v2))g.drawImage(roofTex(o,st,v2),rx-.5,ry-.5,rx2-rx+1,ry2-ry+1);
   g.strokeStyle=INK;g.lineWidth=max(1.4,z*.05);g.beginPath();
   if(hL!==h){g.moveTo(rx,ry);g.lineTo(rx,ry2)}if(hR!==h){g.moveTo(rx2,ry);g.lineTo(rx2,ry2)}if(hU!==h){g.moveTo(rx,ry);g.lineTo(rx2,ry)}if(hD!==h){g.moveTo(rx,ry2);g.lineTo(rx2,ry2)}g.stroke();
   if(z>30&&st<3){const q2=(rx2-rx)*.09;g.strokeStyle='rgba(38,38,42,.3)';g.lineWidth=max(1,z*.022);g.beginPath();
    if(hL<h){g.moveTo(rx+q2,ry);g.lineTo(rx+q2,ry2)}if(hR<h){g.moveTo(rx2-q2,ry);g.lineTo(rx2-q2,ry2)}if(hU<h){g.moveTo(rx,ry+q2);g.lineTo(rx2,ry+q2)}if(hD<h){g.moveTo(rx,ry2-q2);g.lineTo(rx2,ry2-q2)}g.stroke()}
  }
  if(!Stadt3D.aktiv)Hochbahn.draw(g,px,py,z,pk)},
 wall(px,py,x0,y0,x1,y1,zb,zt,col,st,z,o,dir,bx,by){
  const WALLC=Render.WALLC;
  const g=this.g;
  const a=[px(x0,zb),py(y0,zb)],b=[px(x1,zb),py(y1,zb)],c=[px(x1,zt),py(y1,zt)],d=[px(x0,zt),py(y0,zt)];
  const c2=WALLC[st]||col;
  g.fillStyle=c2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();
  const hpx=hypot(d[0]-a[0],d[1]-a[1]);
  /* Gezeichnete Fassaden wie in der Ego-Sicht: dasselbe Feld je Kachel und Stockwerk (FP.cellFor), aus demselben Atlas */
  if(dir!==undefined&&this.fasOK()&&hpx>3){const A=FPA.day,C=FPA.C,s12=st%12,cls=Viertel.cls(bx,by);
   /* wie in der Ego-Sicht: links (a) und rechts (b) von außen gesehen, Lauf- und Linienkoordinate */
   const L=dir===0?[x1,y1,x0,y0]:dir===1?[x1,y1,x0,y0]:[x0,y0,x1,y1],along=dir===0||dir===2?bx:by,line=dir===0?by:dir===2?by+1:dir===1?bx+1:bx;
   for(let f=zb;f<zt;f++){const ci=FP.cellFor(s12,f,along,line,dir,cls),sx=(ci%16)*C+1.5,sy=floor(ci/16)*C+1.5,cw=C-3;
    const tlx=px(L[0],f+1),tly=py(L[1],f+1),trx=px(L[2],f+1),try_=py(L[3],f+1),blx=px(L[0],f),bly=py(L[1],f);
    const T6=[(trx-tlx)/cw,(try_-tly)/cw,(blx-tlx)/cw,(bly-tly)/cw,tlx,tly];g.setTransform(...T6);g.drawImage(A,sx,sy,cw,cw,-.4,-.4,cw+.8,cw+.8);
    if(this.night>.1&&FPA.emit)this.wallQ.push([T6,sx,sy,cw])}
   g.setTransform(1,0,0,1,0,0);this.wallTags(px,py,x0,y0,x1,y1,zb,zt,st,z,o,hpx);
   g.strokeStyle=INK;g.lineWidth=max(1.2,z*.04);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(a[0],a[1]);g.lineTo(d[0],d[1]);g.moveTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.stroke();return}
  if(st>=8&&hpx>9&&z>26){const fl=zt-zb,X=(u,V)=>px(lerp(x0,x1,u),V),Y=(u,V)=>py(lerp(y0,y1,u),V),q=(u0,u1,v0,v1)=>{g.beginPath();g.moveTo(X(u0,v0),Y(u0,v0));g.lineTo(X(u1,v0),Y(u1,v0));g.lineTo(X(u1,v1),Y(u1,v1));g.lineTo(X(u0,v1),Y(u0,v1));g.closePath()};
   g.strokeStyle='rgba(38,38,42,.6)';g.lineWidth=max(1,z*.018);
   for(let f=0;f<fl;f++){const v0=zb+f,h3=(x0*7+y0*3+f*5)%7;
    if(st===11){g.fillStyle=f%2?'#6f9cc4':'#86b0d4';q(.02,.98,v0+.12,v0+.88);g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(X(.2,v0+.2),Y(.2,v0+.2));g.lineTo(X(.45,v0+.8),Y(.45,v0+.8));g.stroke();g.strokeStyle='rgba(38,38,42,.6)'}
    else if(st===10){for(let k=0;k<3;k++){g.fillStyle=(h3+k)%4===0?'#f6e6a6':'#a9c6dc';q(.1+k*.3,.28+k*.3,v0+.3,v0+.7);g.fill();g.stroke()}}
    else if(st===9){g.fillStyle='#bcd6ea';q(.15,.85,v0+.2,v0+.8);g.fill();g.stroke();g.beginPath();g.moveTo(X(.5,v0+.2),Y(.5,v0+.2));g.lineTo(X(.5,v0+.8),Y(.5,v0+.8));g.stroke()}
    else{for(let k=0;k<2;k++){g.fillStyle=f===0&&k===0?'#d6402b':'#ffd27a';q(.14+k*.42,.42+k*.42,v0+.3,v0+.72);g.fill();g.stroke()}}}}
  if(st<5&&hpx>9&&z>26){
   const fl=zt-zb,n=2;g.fillStyle=st>=3?'#f6e6a6':'#bcd6ea';g.strokeStyle='rgba(38,38,42,.6)';g.lineWidth=max(1,z*.018);
   for(let f=0;f<fl;f++)for(let k=0;k<n;k++){
    const u0=.14+k*.42,u1=u0+.28,v0=zb+f+.3,v1=zb+f+.72,X=(u,V)=>px(lerp(x0,x1,u),V),Y=(u,V)=>py(lerp(y0,y1,u),V);
    g.beginPath();g.moveTo(X(u0,v0),Y(u0,v0));g.lineTo(X(u1,v0),Y(u1,v0));g.lineTo(X(u1,v1),Y(u1,v1));g.lineTo(X(u0,v1),Y(u0,v1));g.closePath();g.fill();g.stroke()}}
  if(st===5&&hpx>9){g.strokeStyle='rgba(38,38,42,.35)';g.lineWidth=1;g.beginPath();for(let k=.1;k<1;k+=.2){g.moveTo(lerp(a[0],b[0],k),lerp(a[1],b[1],k));g.lineTo(lerp(d[0],c[0],k),lerp(d[1],c[1],k))}g.stroke()}
  /* Tags auf den Wänden, immer über zwei Kacheln */
  this.wallTags(px,py,x0,y0,x1,y1,zb,zt,st,z,o,hpx);
  g.strokeStyle=INK;g.lineWidth=max(1.2,z*.04);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(a[0],a[1]);g.lineTo(d[0],d[1]);g.moveTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.stroke()},
 /* Fassaden-Atlas für die Draufsicht: dieselben gezeichneten Felder wie in der Ego-Sicht, sobald die Bilder da sind */
 fasOK(){if(typeof FPFAS==='undefined'||typeof FPA==='undefined')return false;if(!FPFAS.loaded)FPFAS.load();if(!FPFAS.ready)return false;
  if(!FPA.day||!FPA.withImg){if(typeof FP!=='undefined'&&FP.ok&&FP.gl)FP.refreshAtlas();else{FPA.day=null;FPA.build()}}return!!(FPA.day&&FPA.withImg)},
 wallTags(px,py,x0,y0,x1,y1,zb,zt,st,z,o,hpx){const g=this.g;
  if((st<6||st===8||st===10)&&o!==-9&&zt-zb>=1&&hpx>14&&z>22){const along=x0!==x1?min(x0,x1):y0,w=x0!==x1?y0:x0,u=((along+w*5)%9+9)%9;
   if((u===2||u===3)&&FPSHOP.tagFree(x0!==x1,along,w,u)){const img=o===CREW?Tag.sprite():o>=0?Tag.crewSprite(o):Tag.streetSprite(((along>>1)+w)&7),sw=img.width/2,sx=u===2?0:sw,Z1=min(zt-.08,zb+1.5),Z0=zb+.1;
    const tl=[px(x0,Z1),py(y0,Z1)],tr=[px(x1,Z1),py(y1,Z1)],bl=[px(x0,Z0),py(y0,Z0)],H=img.height;
    g.setTransform((tr[0]-tl[0])/sw,(tr[1]-tl[1])/sw,(bl[0]-tl[0])/H,(bl[1]-tl[1])/H,tl[0],tl[1]);g.drawImage(img,sx,0,sw,H,0,0,sw,H);g.setTransform(1,0,0,1,0,0)}}},
 /* V72: mit 3D-Häusern stehen die Autos als Körper in der 3D-Schicht (Stadt3D.autos); hier nur ihr Schatten am Boden,
    so lang, wie das Auto hoch ist, in dieselbe Richtung wie die Hausschatten */
 car3dSchatten(c){const g=this.g,H=Stadt3D.hoeheAuto(c),o=(H+(c.z||0)*.7)*.34,sx=o*.75,sy=o;
  g.save();g.fillStyle=c.dead?'rgba(16,16,20,.4)':'rgba(22,24,36,.3)';g.beginPath();
  for(const k of[0,.34,.67,1]){g.save();g.translate(c.x+sx*k,c.y+sy*k);g.rotate(c.a);rrect(g,-c.d.len/2,-c.d.wid/2,c.d.len,c.d.wid,.12);g.restore()}
  g.fill('nonzero');g.restore()},
 car3dMark(c){const g=this.g;g.save();g.translate(c.x,c.y);g.rotate(c.a);g.strokeStyle=COPRED;g.lineWidth=.04;g.setLineDash([.12,.09]);g.beginPath();rrect(g,-c.d.len/2-.12,-c.d.wid/2-.12,c.d.len+.24,c.d.wid+.24,.14);g.stroke();g.setLineDash([]);g.restore()},
 car(c,fr){
  if(Stadt3D.auto3d(c)){this.car3dSchatten(c);return}
  const g=this.g,s=carSprite(c,fr),S=84,w=s.width/S,h=s.height/S,z=c.z;
  g.save();g.translate(c.x+.06+z*.35,c.y+.08+z*.45);g.rotate(c.a);g.fillStyle='rgba(30,32,40,.22)';g.beginPath();rrect(g,-c.d.len/2,-c.d.wid/2,c.d.len,c.d.wid,.1);g.fill();g.restore();
  g.save();g.translate(c.x,c.y);g.rotate(c.a);const sc=1+z*.28;g.scale(sc,sc);
  const pi=c.pitch||0,ro=c.roll||0,bo=c.bounce>0?sin(c.bounce*25)*.02:0;g.translate(pi*.035,ro*.035);g.transform(1-abs(pi)*.03+bo,0,ro*.1,1+bo,0,0);
  if(c.sunk&&c.remove!==undefined){g.globalAlpha=clamp(c.remove/2,0,1)}
  g.drawImage(s,-w/2,-h/2,w,h);
  /* Wer sitzt drin? Der Fahrer ist durch die Scheibe zu sehen */
  if(!c.dead&&(c.driver||c.pass.length)&&c.d.style!=='tank'&&c.d.style!=='truck'){
   const fx=c.d.style==='bus'?c.d.len*.34:c.d.len*.2,yy=c.d.wid*.17,head=(hx,hy,col)=>{g.fillStyle=col;g.strokeStyle=INK;g.lineWidth=.022;g.beginPath();g.arc(hx,hy,.065,0,TAU);g.fill();g.stroke()};
   const hc=q=>q.isPlayer?(GANGS[q.team]||GANGS[CREW]).color:q.fig.skin;
   if(c.d.style==='moped'){if(c.driver)head(0,0,hc(c.driver))}
   else{if(c.driver)head(fx,-yy,hc(c.driver));if(c.pass[0])head(fx,yy,hc(c.pass[0]));if(c.pass[1])head(fx-.3,0,hc(c.pass[1]))}}
  if(c.dead&&!c.sunk){g.fillStyle='rgba(22,22,26,.72)';g.beginPath();rrect(g,-c.d.len/2,-c.d.wid/2,c.d.len,c.d.wid,.1);g.fill()}
  else if(c.hp<c.maxhp*.55){hurtScribble(g,c.d.len*.8,c.d.wid*.8,RNG(c.type.length+(c.maxhp|0)))}
  /* freies Taxi: Dachschild leuchtet gelb */
  if(c.type==='taxi'&&!c.dead&&!c.pass.length&&c.driver&&!c.driver.isPlayer&&!c.mine){const N=Render.night||0;
   if(N>.15){g.globalAlpha=.25+N*.35;g.fillStyle='#ffe066';g.beginPath();g.arc(0,0,.2+N*.08,0,TAU);g.fill();g.globalAlpha=1}
   g.fillStyle='#ffd21f';g.strokeStyle=INK;g.lineWidth=.018;g.beginPath();rrect(g,-.075,-.11,.15,.22,.03);g.fill();g.stroke()}
  if(c.type==='cop'&&!c.dead&&c.ai==='chase'){const on=floor(World.t*7)%2,N=Render.night||0;
   for(const sgn of[-1,1]){const lit=(sgn<0)===!!on;
    g.fillStyle=lit?'#ff2a22':'#8d1512';g.beginPath();rrect(g,-.055,sgn<0?-.165:.015,.11,.15,.03);g.fill();
    if(lit){g.globalAlpha=.45+N*.4;g.fillStyle='#ff6a60';g.beginPath();g.arc(0,sgn*.09,.17+N*.1,0,TAU);g.fill();g.globalAlpha=1}}}
  if(c.mark||c.bomb){g.strokeStyle=COPRED;g.lineWidth=.03;g.setLineDash([.1,.08]);g.beginPath();rrect(g,-c.d.len/2-.1,-c.d.wid/2-.1,c.d.len+.2,c.d.wid+.2,.12);g.stroke();g.setLineDash([])}
  g.restore()},
 ped(p,t){
  const g=this.g,v=this.view;if(p.car)return;
  /* Schlagschatten auf dem Boden, Richtung fest wie bei tiefstehender Sonne */
  if(!p.dead&&p.state!=='knock'){const sc=(p.sz||1);
   g.save();g.fillStyle='rgba(32,34,44,.2)';g.beginPath();
   g.ellipse(p.x+.12*sc,p.y+.16*sc,.3*sc,.13*sc,0,0,TAU);g.fill();g.restore()}
  const L=p.fig||(p.fig=crewFig(p.team)),u=FU*(p.sz||1),im=!!(L.img&&FIGIMG[L.img]&&FIGIMG[L.img].ready),arm=im?()=>{}:figArm;
  g.save();g.translate(p.x,p.y);
  if(p.dead||p.state==='knock'){const dead=p.dead;if(dead)g.globalAlpha=clamp(1.2-(p.deadT-12)/2,0,1);
   g.rotate((p.a%1)+1.35);g.translate(-.3,0);g.scale(u*.92,u*.92);figBlit(g,L,0,0);g.setTransform(v.zoom,0,0,v.zoom,this.ox,this.oy);g.translate(p.x,p.y);
   if(dead){const k=clamp(p.deadT*5,0,1);g.strokeStyle=COPRED;g.lineWidth=.06;g.lineCap='round';g.beginPath();g.moveTo(-.46,-.28);g.lineTo(lerp(-.46,.46,k),lerp(-.28,.28,k));g.moveTo(-.46,.28);g.lineTo(lerp(-.46,.46,k),lerp(.28,-.28,k));g.stroke()}
   else{g.strokeStyle='#f2c53d';g.lineWidth=.03;g.beginPath();g.arc(.3,-.3,.14,t*6,t*6+1.4);g.stroke()}
   g.restore();return}
  g.fillStyle='rgba(30,32,40,.2)';g.beginPath();g.ellipse(0,.01,.25,.1,0,0,TAU);g.fill();
  if(p.bag){g.fillStyle='#a0643c';g.strokeStyle=INK;g.lineWidth=.02;g.fillRect(.16,-.42,.17,.14);g.strokeRect(.16,-.42,.17,.14)}
  if(p.type==='skater'){g.strokeStyle=INK;g.lineWidth=.05;g.lineCap='round';g.beginPath();g.moveTo(-.22,0);g.lineTo(.22,0);g.stroke()}
  if(p.dog){const d=p.dog;g.restore();g.save();g.translate(d.x||p.x,d.y||p.y);g.fillStyle='#a0643c';g.strokeStyle=INK;g.lineWidth=.02;g.beginPath();g.ellipse(0,-.1,.17,.08,0,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(.17,-.17,.06,0,TAU);g.fill();g.stroke();g.restore();
   g.strokeStyle=GRAPHITE;g.lineWidth=.014;g.beginPath();g.moveTo(p.x,p.y-.35);g.lineTo(d.x||p.x,(d.y||p.y)-.18);g.stroke();g.save();g.translate(p.x,p.y)}
  g.transform(1,0,clamp(-(p.x-v.cx)*this.pk*.3,-.14,.14),1,0,0);
  if(p.state==='dance'){const m=p.mv||0;
   if(m===0){g.translate(0,-.34);g.rotate(PI+sin(t*2)*.1);g.scale(cos(t*9)*u,u);g.translate(0,62);figBlit(g,L,0,0);g.restore();return}
   g.translate(sin(t*7)*.1,0);g.scale(sin(t*7)>0?u:-u,u);figBlit(g,L,2,1+(floor(t*7)&1));g.restore();return}
  const sn=sin(p.a),cs=cos(p.a),view=sn>.55?0:sn<-.55?1:2,flip=view===2&&cs<0,moved=p.walk!==p._w;p._w=p.walk;if(moved)p._mt=t;
  const walking=t-(p._mt||-9)<.12,step=floor(p.walk*.62)&1,pose=walking?1+step:0;
  if(walking)g.translate(0,-abs(sin(p.walk*.62*PI))*.022);
  g.scale(flip?-u:u,u);
  const isP=p===Game.player,spray=isP&&Game.spraying,wp=p.throwT>0?null:spray?'dose':isP?(Game.wp!=='faust'?Game.wp:null):(p.wp!=='faust'&&(p.isPlayer||p.state==='fight'||p.state==='cop')?p.wp:null);
  const dx=cs*(flip?-1:1),dy=sn*.74,sx=view===2?0:(dx>=0?23:-23),sy=-86,ang=atan2(dy,dx);
  const swing=walking?sin(p.walk*.62*PI)*11:0,gunBehind=view===1;
  const inWater=tileAt(p.x,p.y)===T.WATER;
  if(inWater){g.translate(0,46);g.save();g.beginPath();g.rect(-70,-190,140,144);g.clip();figBlit(g,L,view,0);g.restore();g.strokeStyle='#2a78d6';g.lineWidth=3;g.beginPath();g.ellipse(0,-46,38+sin(t*5)*5,10,0,0,TAU);g.stroke();g.restore();return}
  /* Passanten, die gerade etwas tun: sitzen, quatschen, rauchen */
  if(p.doing&&p.state==='wander'){const d=p.doing;
   if(d==='sit'){g.translate(0,10);g.scale(1,.8);figBlit(g,L,view,0);if(view!==1){arm(g,L,-23,-86,-20,-46);arm(g,L,23,-86,20,-46)}g.restore();return}
   if(d==='talk'){figBlit(g,L,view,0);if(view!==1){const k=p.gest>0?sin(t*6+p.x*5)*12:0;arm(g,L,23,-86,32,-66-k)}g.restore();return}
   if(d==='smoke'){figBlit(g,L,view,0);if(view!==1){const hx=view===2?14:12,hy=-114;arm(g,L,view===2?0:23,-86,hx,hy);g.fillStyle='#ff7a2a';g.beginPath();g.arc(hx+4,hy-2,2.8+sin(t*3)*.8,0,TAU);g.fill()}g.restore();return}}
  if(p.act){const ph=(t*3.4+p.x*3)%1,hit=ph<.45;
   if(p.act==='cower'){g.translate(0,2);g.scale(1,.66);figBlit(g,L,0,0);arm(g,L,-23,-86,-8,-122);arm(g,L,23,-86,8,-122);g.restore();return}
   if(p.act==='punch'){figBlit(g,L,2,hit?1:2);arm(g,L,0,-86,hit?38:12,-80);g.restore();return}
   if(p.act==='argue'){figBlit(g,L,view,0);arm(g,L,-23,-86,-34,-96-sin(t*7+p.x)*18);arm(g,L,23,-86,34,-96+sin(t*6+p.y)*18);g.restore();return}
   if(p.act==='hand'){figBlit(g,L,2,0);arm(g,L,0,-86,30,-68);g.restore();return}}
  const hands=(front)=>{
   if(view===2){if(front&&!wp)arm(g,L,0,-86,swing,-53);}
   else{const off=view===0?1:-1;if(!front){arm(g,L,-23,-86,-30,-53+swing*off)}else if(!wp||dx<0)arm(g,L,23,-86,30,-53-swing*off);if(wp&&dx<0&&!front)return}};
  const gun=()=>{if(!wp)return;const r=im?24:32,hx=sx+dx*r,hy=sy+dy*r+6+(im?10:0);arm(g,L,sx,sy,hx,hy);if(im){g.fillStyle=L.skin||'#b07a4a';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.arc(hx,hy,6.5,0,TAU);g.fill();g.stroke()}g.save();g.translate(hx,hy);g.rotate(ang);if(abs(ang)>PI/2)g.scale(1,-1);drawWeapon(g,wp);g.restore();
   if(p.flash>0){p.flash-=.016;g.fillStyle='#f2c53d';g.beginPath();g.arc(hx+dx*56,hy+dy*56,11,0,TAU);g.fill()}};
  if(p.state==='watch'&&(floor(t*3.2+p.x)&1)){arm(g,L,-23,-86,-6,-100);arm(g,L,23,-86,6,-100);figBlit(g,L,view,0);g.restore();return}
  hands(false);if(gunBehind)gun();
  figBlit(g,L,view,pose);
  hands(true);if(!gunBehind)gun();
  g.restore();
  if(p.boss){const w=.9;g.fillStyle='rgba(0,0,0,.2)';g.fillRect(p.x-w/2,p.y-1.2,w,.08);g.fillStyle=COPRED;g.fillRect(p.x-w/2,p.y-1.2,w*clamp(p.hp/p.maxhp,0,1),.08)}
  if(p.mark){const k=.34+sin(t*7)*.05;g.strokeStyle=COPRED;g.lineWidth=.035;g.setLineDash([.1,.08]);g.beginPath();g.ellipse(p.x,p.y,k,k*.5,0,0,TAU);g.stroke();g.setLineDash([])}
  if(p.isPlayer&&(p===Game.player?Game.shield>0:p.shield>Game.t)){g.strokeStyle='#e0b020';g.lineWidth=.05;g.beginPath();g.ellipse(p.x,p.y-.45,.42,.62,0,0,TAU);g.stroke()}},
 cyphers(t){const g=this.g;for(const c of Game.cyphers||[]){if(!c.active||!isOnScreen(c,2))continue;
   g.save();g.translate(c.x,c.y);g.fillStyle='#d9b98a';g.strokeStyle=INK;g.lineWidth=.03;g.rotate(.12);g.fillRect(-.72,-.46,1.44,.92);g.strokeRect(-.72,-.46,1.44,.92);g.strokeStyle='rgba(90,67,38,.5)';g.lineWidth=.02;g.beginPath();g.moveTo(-.72,0);g.lineTo(.72,0);g.stroke();g.restore();
   /* Ghettoblaster */
   g.save();g.translate(c.x+1.05,c.y+.72);g.fillStyle='#3a3b40';g.strokeStyle=INK;g.lineWidth=.025;g.fillRect(-.3,-.17,.6,.3);g.strokeRect(-.3,-.17,.6,.3);g.fillStyle='#d8d8d2';g.beginPath();g.arc(-.16,-.02,.085+sin(t*12)*.012,0,TAU);g.arc(.16,-.02,.085+sin(t*12)*.012,0,TAU);g.fill();g.stroke();
   g.fillStyle=INK;g.font='.3px sans-serif';g.strokeStyle=INK;g.lineWidth=.02;for(let i=0;i<2;i++){const k=(t*.8+i*.5)%1,x=sin(k*7)*.2+(i?.1:-.1),y=-.26-k*.6;g.globalAlpha=1-k;g.beginPath();g.arc(x,y,.04,0,TAU);g.fill();g.beginPath();g.moveTo(x+.04,y);g.lineTo(x+.04,y-.13);g.stroke()}g.restore()}},
 pickups(t){FUND.ok();
  const g=this.g,v=this.view;
  for(const k of Game.picksL){if(k.t>0||k.hid||abs(k.x-v.cx)>v.hw+1||abs(k.y-v.cy)>v.hh+1)continue;const bob=REDUCED?0:sin(t*3+k.x)*.04;
   const hf=k.p==='heft';
   /* gezeichnete Fundsachen (art/fund) und Waffen (art/weap): liegen frei auf dem Boden, mit Schatten; Ring nur in Reichweite */
   {const fk=hf?'platte':k.p==='cash'?'geld':k.p,wk=WEAPONS[k.p]&&k.p!=='faust'?k.p:(PICKS[k.p]&&PICKS[k.p].wp),wimg=wk&&typeof WEAPIMG!=='undefined'&&WEAPIMG[wk]&&WEAPIMG[wk].complete&&WEAPIMG[wk].naturalWidth;
    if((!wk&&FUND.has(fk))||wimg){if(k.ttl!==undefined&&k.ttl<6&&floor(t*6)&1)continue;
     const S=FUNDSIZE[fk]||.62,rot=(sin(k.x*3.1+k.y)*.35);
     g.save();g.fillStyle='rgba(32,34,44,.2)';g.beginPath();g.ellipse(k.x+.05,k.y+.12,S*.42,S*.2,0,0,TAU);g.fill();g.restore();
     g.save();g.translate(k.x,k.y+bob);g.rotate(rot);
     if(wimg){g.scale(.013,.013);drawWeapon(g,wk)}else FUND.fit(g,fk,0,0,S);
     g.restore();
     const f=Game.focus(),dd=hypot(f.x-k.x,f.y-k.y),sp=(sin(t*2.4+k.x*2)*.5+.5);
     if(hf||dd<6){g.globalAlpha=(.2+sp*.35)*(hf?1:clamp((6-dd)/3,0,1));
      g.strokeStyle=hf||k.p==='platte'||k.p==='roller'?'#e0b020':k.p==='cd'?'#8fe0ff':'#0b9b4c';g.lineWidth=.035;g.beginPath();g.arc(k.x,k.y,S*.6+sp*.12,0,TAU);g.stroke();g.globalAlpha=1}
     continue}}
   if(k.p==='tape'||k.p==='platte'||k.p==='cd'){/* Tontraeger liegen frei herum (Rückfall ohne Bilder) */
    g.save();g.translate(k.x,k.y+bob);g.rotate(k.p==='tape'?.4+sin(k.x*3)*.3:t*(k.p==='cd'?1.1:.7)+k.x);
    g.strokeStyle=INK;g.lineWidth=.026;
    if(k.p==='tape'){g.fillStyle='#e8e2cf';g.beginPath();rrect(g,-.17,-.11,.34,.22,.03);g.fill();g.stroke();
     g.fillStyle='#3a3b40';g.beginPath();rrect(g,-.1,-.05,.2,.1,.02);g.fill();
     g.fillStyle='#e8e2cf';for(const hx of[-.05,.05]){g.beginPath();g.arc(hx,0,.025,0,TAU);g.fill()}
     g.fillStyle='#e0b020';g.fillRect(-.15,-.09,.3,.03)}
    else{const cd=k.p==='cd';g.fillStyle=cd?'#dceaf6':'#26262a';g.beginPath();g.arc(0,0,.2,0,TAU);g.fill();g.stroke();
     g.strokeStyle=cd?'#9fc7e6':'#44454c';g.lineWidth=.014;
     for(let q2=1;q2<4;q2++){g.beginPath();g.arc(0,0,.05*q2,0,TAU);g.stroke()}
     g.fillStyle=cd?'#fdfbf1':'#e0b020';g.beginPath();g.arc(0,0,.06,0,TAU);g.fill();
     g.strokeStyle=INK;g.lineWidth=.02;g.stroke();
     if(cd){g.globalAlpha=.5;g.strokeStyle='#ff8fd0';g.lineWidth=.04;g.beginPath();g.arc(0,0,.14,.5,1.5);g.stroke();
      g.strokeStyle='#8fe0ff';g.beginPath();g.arc(0,0,.14,3.1,4.1);g.stroke();g.globalAlpha=1}}
    g.restore();
    const f2=Game.focus(),dd2=hypot(f2.x-k.x,f2.y-k.y),sp2=(sin(t*2.4+k.x*2)*.5+.5);
    if(dd2<6){g.globalAlpha=(.18+sp2*.3)*clamp((6-dd2)/3,0,1);
     g.strokeStyle=k.p==='cd'?'#8fe0ff':k.p==='platte'?'#e0b020':'#c9a227';g.lineWidth=.035;
     g.beginPath();g.arc(k.x,k.y,.32+sp2*.12,0,TAU);g.stroke();g.globalAlpha=1}
    continue}
   if(k.p==='flasche'||k.p==='gitarre'){/* Diese liegen frei auf dem Boden, ohne Kärtchen */
    g.save();g.translate(k.x,k.y+bob);g.rotate(.5+sin(k.x*3)*.4);
    if(k.p==='flasche'){g.fillStyle='#4f9b6a';g.strokeStyle=INK;g.lineWidth=.028;
     g.beginPath();rrect(g,-.16,-.07,.26,.14,.05);g.fill();g.stroke();
     g.beginPath();rrect(g,.09,-.035,.1,.07,.02);g.fill();g.stroke();
     g.fillStyle='#f6f3e6';g.fillRect(-.1,-.06,.07,.12);g.strokeRect(-.1,-.06,.07,.12);
     g.globalAlpha=.45;g.fillStyle='#d6f0e0';g.fillRect(-.14,-.05,.2,.03);g.globalAlpha=1}
    else{g.scale(.011,.011);drawWeapon(g,'gitarre')}
    g.restore();
    /* Der Ring leuchtet nur auf, was in Reichweite liegt */
    const f=Game.focus(),dd=hypot(f.x-k.x,f.y-k.y),sp=(sin(t*2.4+k.x*2)*.5+.5);
    if(dd<6){g.globalAlpha=(.2+sp*.35)*clamp((6-dd)/3,0,1);
     g.strokeStyle='#0b9b4c';g.lineWidth=.035;g.beginPath();g.arc(k.x,k.y,.3+sp*.12,0,TAU);g.stroke();g.globalAlpha=1}
    continue}
   g.save();g.translate(k.x,k.y+bob);g.rotate(-.1+sin(k.x*3)*.1);
   if(hf){g.fillStyle='#17181c';g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();g.arc(0,0,.25,0,TAU);g.fill();g.stroke();g.strokeStyle='#55575d';g.lineWidth=.015;g.beginPath();g.arc(0,0,.18,0,TAU);g.moveTo(.14,0);g.arc(0,0,.14,0,TAU);g.stroke();g.fillStyle=COPRED;g.beginPath();g.arc(0,0,.08,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,.018,0,TAU);g.fill()}
   else{g.fillStyle='#fffdf2';g.strokeStyle=INK;g.lineWidth=.03;g.fillRect(-.21,-.21,.42,.42);g.strokeRect(-.21,-.21,.42,.42)}
   g.restore();
   if(k.ttl!==undefined&&k.ttl<6&&floor(t*6)&1)continue;
   const wk=WEAPONS[k.p]&&k.p!=='faust'?k.p:(PICKS[k.p]&&PICKS[k.p].wp);
   if(!hf&&wk){g.save();g.translate(k.x-.16,k.y+bob);g.scale(.0095,.0095);drawWeapon(g,wk);g.restore()}
   else if(!hf){const[px,py]=this.scr(k.x,k.y+bob);g.setTransform(1,0,0,1,0,0);g.fillStyle=k.p==='rausch'?COPRED:INK;g.font=`${v.zoom*.3}px "Permanent Marker", sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(PICKS[k.p]?PICKS[k.p].sign:'?',px,py);this.world()}}},
 phones(t){
  const g=this.g;for(const ph of Game.phones){if(!isOnScreen(ph,1))continue;const col=['#1f9d5a','#e0b020',COPRED][ph.lvl],sh=ph.shake>0&&!REDUCED?sin(t*50)*.03:0;
   /* gezeichnetes Münztelefon (art/fund): Ring in Crewfarbe am Boden, Punkt = Schwierigkeit; klingelt es, hängt der Hörer runter.
      In der Ego-Sicht steht das Telefon als eigenes Bild (FP.props), hier nur der Ring */
   if(FUND.has('tel')){g.save();g.translate(ph.x,ph.y);
    g.globalAlpha=.85;g.strokeStyle=GANGS[ph.g].color;g.lineWidth=.07;g.setLineDash([.16,.1]);g.beginPath();g.ellipse(0,.22,.62,.34,0,0,TAU);g.stroke();g.setLineDash([]);
    g.fillStyle=col;g.strokeStyle=INK;g.lineWidth=.025;g.beginPath();g.arc(.5,.48,.09,0,TAU);g.fill();g.stroke();g.globalAlpha=1;
    if(ph.shake>0){g.strokeStyle=col;g.lineWidth=.03;for(let r=.5;r<.9;r+=.18){g.beginPath();g.ellipse(0,.22,r+((t*1.5)%.18),(r+((t*1.5)%.18))*.55,0,0,TAU);g.stroke()}}
    if(!this.flat){g.fillStyle='rgba(32,34,44,.2)';g.beginPath();g.ellipse(.08,.3,.3,.12,0,0,TAU);g.fill();FUND.up(g,ph.shake>0?'tel_ab':'tel',sh,.32,1.75)}
    g.restore();continue}
   g.save();g.translate(ph.x+sh,ph.y);
   g.fillStyle=GANGS[ph.g].color;g.strokeStyle=INK;g.lineWidth=.035;g.beginPath();rrect(g,-.28,-.28,.56,.56,.06);g.fill();g.stroke();
   g.fillStyle=col;g.beginPath();rrect(g,-.2,-.2,.4,.4,.05);g.fill();g.stroke();
   g.strokeStyle='#fff';g.lineWidth=.07;g.lineCap='round';g.beginPath();g.arc(.03,-.03,.14,.7,2.6);g.stroke();
   if(ph.shake>0){g.strokeStyle=col;g.lineWidth=.03;for(let r=.4;r<.8;r+=.18){g.beginPath();g.arc(0,0,r+((t*1.5)%.18),0,TAU);g.stroke()}}
   g.restore()}},
 shops(){
  /* Die Felder selbst liegen im Boden. Symbol und Name kommen hier drauf (nur Draufsicht), dazu ein Leuchten, wenn man drauf steht */
  const g=this.g,f=Game.focus(),t=World.t,ego=typeof FP!=='undefined'&&FP.active();for(const s of Game.shops){if(!isOnScreen(s,3))continue;const d=SHOPS[s.s]||SHOPS.waffen,h=SHOPFIELD/2;
   if(!ego&&World.L.kiez){ /* Kiez: Emaille-Schild auf einem Pfosten neben der Matte */
    const ax=s.ax||0,ay=s.ay||0,sx=s.x+ax*1.15+(ay?.75:0),sy=s.y+ay*1.15+(ax?.55:.42)+(ay<0?.4:0),H=1.15;g.save();g.fillStyle='rgba(32,34,44,.22)';g.beginPath();g.ellipse(sx+.1,sy+.03,.22,.1,0,0,TAU);g.fill();
    g.strokeStyle='#3a3a3e';g.lineWidth=.07;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy-H*.55);g.stroke();
    if(FUND.has('s_'+s.s))FUND.up(g,'s_'+s.s,sx,sy-H*.45,.62);else{g.fillStyle=d.col;g.fillRect(sx-.3,sy-H,.6,.6)}g.restore()}
   else if(!ego){const im=SHOPLABEL.get(s.s);if(FUND.has('s_'+s.s)){g.save();g.fillStyle='rgba(32,34,44,.22)';g.fillRect(s.x-.5,s.y-.36,1.08,1.08);g.restore();FUND.fit(g,'s_'+s.s,s.x-.04,s.y+.1,1.08)}
    if(im){const w=im.width/TS,hh=im.height/TS;g.drawImage(im,s.x-w/2,s.y-hh/2,w,hh)}}
   if(abs(f.x-s.x)<h&&abs(f.y-s.y)<h){g.save();g.strokeStyle=d.col;g.lineWidth=.07;g.setLineDash([.18,.12]);g.lineDashOffset=-t*.6;g.beginPath();g.rect(s.x-h-.12,s.y-h-.12,h*2+.24,h*2+.24);g.stroke();g.restore()}}},
 tags(t){
  const g=this.g;for(const b of World.blocks.list){if(!b.claim||!isOnScreen(b.tag,2))continue;const c=b.owner>=0?GANGS[b.owner].color:'#8a8a8a';
   g.save();g.translate(b.tag.x,b.tag.y);
   const spr=b.owner===CREW?Tag.sprite():b.owner>=0?Tag.crewSprite(b.owner):null;
   if(spr){const w=2.4,h=w*spr.height/spr.width;g.drawImage(spr,-w/2,-h/2,w,h)}
   else{g.strokeStyle=c;g.lineWidth=.05;g.setLineDash([.14,.1]);g.beginPath();g.arc(0,0,.5,0,TAU);g.stroke();g.setLineDash([]);g.fillStyle=c;g.beginPath();rrect(g,-.11,-.14,.22,.36,.04);g.fill();g.fillRect(-.05,-.24,.1,.1)}
   if(b.owner!==Game.myTeam&&Game.player&&hypot(b.tag.x-Game.focus().x,b.tag.y-Game.focus().y)<2.2){g.strokeStyle=GANGS[Game.myTeam].color;g.lineWidth=.04;g.setLineDash([.1,.08]);g.lineDashOffset=-t;g.beginPath();g.arc(0,0,.58,0,TAU);g.stroke();g.setLineDash([])}
   g.restore()}},
 shots(){
  const g=this.g;
  g.lineCap='round';for(const b of World.shots){if(b.flame)continue;if(b.rocket){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();g.moveTo(.3,0);g.lineTo(-.22,-.15);g.lineTo(-.1,0);g.lineTo(-.22,.15);g.closePath();g.fill();g.stroke();g.restore();continue}
   g.strokeStyle=b.col;g.lineWidth=.05;g.beginPath();g.moveTo(b.px,b.py-.38);g.lineTo(b.x,b.y-.38);g.stroke()}
  for(const b of World.thrown){if(b.k==='flasche'){const s=1+b.z*.25;
    g.fillStyle='rgba(30,32,40,.22)';g.beginPath();g.ellipse(b.x,b.y,.13,.06,0,0,TAU);g.fill();
    g.save();g.translate(b.x,b.y-b.z*.55);g.rotate(b.rot);g.scale(s,s);g.fillStyle='#4f9b6a';g.strokeStyle=INK;g.lineWidth=.028;
    g.beginPath();rrect(g,-.16,-.07,.26,.14,.05);g.fill();g.stroke();g.beginPath();rrect(g,.09,-.035,.1,.07,.02);g.fill();g.stroke();
    g.fillStyle='#f6f3e6';g.fillRect(-.1,-.06,.07,.12);g.strokeRect(-.1,-.06,.07,.12);g.globalAlpha=.45;g.fillStyle='#d6f0e0';g.fillRect(-.14,-.05,.2,.03);g.globalAlpha=1;g.restore();
    g.strokeStyle='rgba(38,38,42,.35)';g.lineWidth=.025;g.beginPath();g.moveTo(b.x-b.vx*.05,b.y-b.z*.55-b.vy*.05);g.lineTo(b.x-b.vx*.09,b.y-b.z*.55-b.vy*.09);g.stroke();continue}
   const s=1+b.z*.3;g.fillStyle=b.k==='tinte'?'#17224f':'#f4a7c4';g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();g.arc(b.x,b.y-b.z*.2,.11*s,0,TAU);g.fill();g.stroke()}},
 fx(){
  const g=this.g;
  const FX=FUND.has('fx_boom');
  for(const f of World.fx){const a=f.t/f.max;
   /* gezeichnete Effekte (art/fund): Explosion, Flamme, Rauch, Staub */
   if(FX&&(f.k==='ring'||f.k==='flame'||f.k==='smoke'||f.k==='puff')){const sd=(f.x*7.3+f.y*3.1)%TAU;
    if(f.k==='ring'){const k=1-a;g.globalAlpha=min(1,a*1.6);FUND.rot(g,'fx_boom',f.x,f.y,f.r*(.6+k*1.5)*2,sd)}
    else if(f.k==='flame'){g.globalAlpha=min(1,a*1.6);const r=f.s*(.4+a);FUND.up(g,'fx_flamme',f.x,f.y+r*.6,r*2.6)}
    else if(f.k==='smoke'){g.globalAlpha=a*.6;FUND.rot(g,'fx_rauch',f.x,f.y,f.s*(1.8-a)*2.4,sd)}
    else{g.globalAlpha=a*.7;FUND.rot(g,'fx_staub',f.x,f.y,f.s*(1.9-a)*2.4,sd)}
    continue}
   switch(f.k){
    case'puff':{g.globalAlpha=a*.7;g.fillStyle='#fdfdfa';g.strokeStyle='#9a9ca4';g.lineWidth=.02;const r=f.s*(1.9-a);g.beginPath();g.arc(f.x,f.y,r,0,TAU);g.fill();g.stroke();break}
    case'streak':g.globalAlpha=a*.55;g.strokeStyle=GRAPHITE;g.lineWidth=.022;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x-f.dx*f.l,f.y-f.dy*f.l);g.stroke();break;
    case'dot':g.fillStyle=f.c;g.globalAlpha=min(1,a*2);g.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s);break;
    case'smoke':{g.globalAlpha=a*.5;g.strokeStyle='#4a4b52';g.lineWidth=.035;g.fillStyle='rgba(240,240,236,.65)';const r=f.s*(1.8-a);g.beginPath();g.arc(f.x,f.y,r,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(f.x+r*.5,f.y-r*.3,r*.6,0,TAU);g.stroke();break}
    case'flame':{g.globalAlpha=min(1,a*1.6);g.fillStyle=a>.55?'#f2c53d':a>.3?'#ef8a17':'#d12f2b';const r=f.s*(.4+a);g.beginPath();g.moveTo(f.x,f.y-r*1.5);g.quadraticCurveTo(f.x+r*.9,f.y-r*.3,f.x+r*.7,f.y+r*.4);g.quadraticCurveTo(f.x,f.y+r*.9,f.x-r*.7,f.y+r*.4);g.quadraticCurveTo(f.x-r*.9,f.y-r*.3,f.x,f.y-r*1.5);g.fill();break}
    case'ring':{const k=1-a;g.globalAlpha=a;g.fillStyle='#fff6d6';g.strokeStyle=f.c;g.lineWidth=.14*a+.02;g.beginPath();const n=14,R=f.r*(.3+k*.9);for(let i=0;i<=n;i++){const an=i/n*TAU,rr=R*(i%2?.72:1);g[i?'lineTo':'moveTo'](f.x+cos(an)*rr,f.y+sin(an)*rr)}g.closePath();g.fill();g.stroke();break}
    case'bolt':{g.globalAlpha=a;g.strokeStyle='#2a78d6';g.lineWidth=.06;g.beginPath();f.pts.forEach((p,i)=>{if(!i){g.moveTo(p[0],p[1]);return}const q=f.pts[i-1];for(let k=1;k<=4;k++){const u=k/4;g.lineTo(lerp(q[0],p[0],u)+rnd(-.14,.14),lerp(q[1],p[1],u)+rnd(-.14,.14))}});g.stroke();break}
   }}
  g.globalAlpha=1},
 words(){
  const g=this.g,v=this.view;g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.textBaseline='middle';
  for(const w of World.words){const[px,py]=this.scr(w.x,w.y),a=w.t/w.max;
   if(w.pop){const s=(w.sz*v.zoom*.8)*(1+(1-a)*.25);g.save();g.translate(px,py);g.rotate(w.r);g.globalAlpha=min(1,a*2.4);g.font=`${s}px "Permanent Marker", sans-serif`;g.lineWidth=s*.2;g.strokeStyle='#fff';g.lineJoin='round';g.fillStyle=w.col==='#26262a'?COPRED:w.col;Kohle.fillText(g,w.s,0,0,true);g.restore()}
   else{g.globalAlpha=min(1,a*2);g.font=`${w.sz*v.zoom}px "Patrick Hand", sans-serif`;g.lineWidth=3;g.strokeStyle=PAPER;g.fillStyle=w.col;Kohle.fillText(g,w.s,px,py,true)}}
  g.globalAlpha=1;
  /* Sprechblasen */
  const fs=max(13,v.zoom*.3)|0;g.font=`${fs}px "Patrick Hand", sans-serif`;
  for(const b of World.says){const p=b.p,[px,py]=this.scr(p.x,p.y),w=g.measureText(b.s).width+fs*.8,h=fs*1.35,x=clamp(px-w/2,6,this.W-w-6),y=py-v.zoom*1.05-h;
   g.globalAlpha=min(1,b.t*3);g.fillStyle='#fffef8';g.strokeStyle=INK;g.lineWidth=1.5*this.dpr;g.beginPath();rrect(g,x,y,w,h,h*.4);g.fill();g.stroke();
   g.beginPath();g.moveTo(px-fs*.25,y+h-1);g.lineTo(px,y+h+fs*.4);g.lineTo(px+fs*.25,y+h-1);g.closePath();g.fill();g.fillStyle=INK;g.fillText(b.s,x+w/2,y+h/2+1)}
  g.globalAlpha=1},
 /* Liegt ein Bodenpunkt unter einem Dach oder hinter einer Wand? (Dächer sind mit der Höhe zur Kamera hin verschoben) */
 covered(x,y){if(this.flat)return false;const L=World.L,v=this.view,pk=this.pk;
  for(let h=1;h<=12;h++){const bx=floor(v.cx+(x-v.cx)/(1+h*pk)),by=floor(v.cy+(y-v.cy)/(1+h*pk));if(L.get(bx,by)===T.BUILD&&L.h_(bx,by)>=h)return true}return false},
 /* Neon-Leuchtreklame: Wand, an der das Schild haengt, und die sichtbare Stelle darauf */
 neonSpot(q){const a=round(cos(q.a-PI/2)),b=round(sin(q.a-PI/2)),tx=floor(q.x),ty=floor(q.y),L=World.L,v=this.view;
  if(L.get(tx+a,ty+b)!==T.BUILD)return null;const h=max(1,L.h_(tx+a,ty+b)),E={x:a?tx+.5+a*.5:q.x,y:b?ty+.5+b*.5:q.y};
  const vis=a===1?v.cx<E.x:a===-1?v.cx>E.x:b===1?v.cy<E.y:v.cy>E.y;if(!vis||this.flat)return null;
  const sh=min(h-.3,1.05);return{E,t:a?{x:0,y:1}:{x:1,y:0},sh,side:!!a,gx:E.x+(E.x-v.cx)*sh*this.pk,gy:E.y+(E.y-v.cy)*sh*this.pk}},
 /* Bildschirm-Achsen des Schilds an der Wand (u entlang, V eine Etage hoch) */
 neonXf(S){const v=this.view,z=v.zoom,pk=this.pk,vx=v.cx,vy=v.cy,W2=this.ox+vx*z,H2=this.oy+vy*z,sx=(x,zz)=>W2+(x-vx)*z*(1+zz*pk),sy=(y,zz)=>H2+(y-vy)*z*(1+zz*pk);const{E,t,sh}=S;
    const O={x:sx(E.x,sh),y:sy(E.y,sh)},U={x:sx(E.x+t.x,sh)-O.x,y:sy(E.y+t.y,sh)-O.y},V={x:sx(E.x,sh+1)-O.x,y:sy(E.y,sh+1)-O.y};
    if(hypot(U.x,U.y)<2)return null;
    /* Wand wirkt von oben sehr niedrig: Schild bekommt eine Mindesthöhe (steht etwas von der Wand ab) */
    {const lv=hypot(V.x,V.y),lu=hypot(U.x,U.y),need=lu*(NEON.ok()?.95:.6);if(lv<need){let dx=V.x,dy=V.y;if(lv<.5){dx=O.x-this.W/2;dy=O.y-this.H/2;const l=hypot(dx,dy)||1;dx/=l;dy/=l}else{dx/=lv;dy/=lv}V.x=dx*need;V.y=dy*need}}
    return{O,U,V}},
 neonWalls(){const P=World.props,v=this.view,g=this.g;if(!P)return;
  const z=v.zoom,pk=this.pk,vx=v.cx,vy=v.cy,W2=this.ox+vx*z,H2=this.oy+vy*z,sx=(x,zz)=>W2+(x-vx)*z*(1+zz*pk),sy=(y,zz)=>H2+(y-vy)*z*(1+zz*pk);
  const x0=floor(v.cx-v.hw-6)>>3,x1=floor(v.cx+v.hw+6)>>3,y0=floor(v.cy-v.hh-6)>>3,y1=floor(v.cy+v.hh+6)>>3;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const arr=P.cells.get(cy*512+cx);if(!arr)continue;
   for(const q of arr){if(q.dead||q.k!=='neon')continue;const S=this.neonSpot(q);if(!S)continue;const{E,t,sh}=S;
    const X=this.neonXf(S);if(!X)continue;const{O,U,V}=X;
    /* lokale Achsen: u entlang der Wand, v die Wand hinunter */
    g.setTransform(U.x,U.y,-V.x,-V.y,O.x,O.y);
    if(!NEON.loaded)NEON.load();
    if(NEON.ok()){NEON.draw(g,q,.8,false);continue}
    const fl=sin(World.t*9+q.s*31)>-.86?1:.35,col=['#ff2f78','#00e0ff','#ffd400','#7ad400'][floor(q.s*4)%4];
    g.fillStyle='#2a2b31';g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();rrect(g,-.3,-.15,.6,.3,.04);g.fill();g.stroke();
    g.strokeStyle='#55575d';g.lineWidth=.03;g.beginPath();g.moveTo(-.2,-.15);g.lineTo(-.2,-.24);g.moveTo(.2,-.15);g.lineTo(.2,-.24);g.stroke();
    g.globalAlpha=fl;g.strokeStyle=col;g.lineWidth=.045;g.lineCap='round';g.lineJoin='round';g.beginPath();
    if(q.s<.33){g.moveTo(-.2,.09);g.lineTo(-.2,-.07);g.lineTo(-.1,.04);g.lineTo(0,-.07);g.lineTo(0,.09);g.moveTo(.08,-.07);g.lineTo(.08,.09);g.moveTo(.08,.01);g.lineTo(.2,.01)}
    else if(q.s<.66){g.arc(-.12,.01,.08,0,TAU);g.moveTo(.06,.09);g.lineTo(.06,-.07);g.lineTo(.2,.09);g.lineTo(.2,-.07)}
    else{g.moveTo(-.2,.09);g.lineTo(-.13,-.07);g.lineTo(-.06,.09);g.moveTo(.02,.09);g.lineTo(.02,-.07);g.lineTo(.12,-.07);g.moveTo(.02,.01);g.lineTo(.1,.01);g.moveTo(.18,-.07);g.lineTo(.18,.09)}
    g.stroke();g.globalAlpha=1}}
  g.setTransform(1,0,0,1,0,0)},
 props(){
  const P=World.props,v=this.view,g=this.g;if(!P)return;if(typeof FPPROP!=='undefined'&&!FPPROP.loaded)FPPROP.load();
  const x0=floor(v.cx-v.hw-4)>>3,x1=floor(v.cx+v.hw+2)>>3,y0=floor(v.cy-v.hh-2)>>3,y1=floor(v.cy+v.hh+5)>>3;
  const box=(x,y,w,h,f)=>{g.fillStyle=f;g.beginPath();rrect(g,x,y,w,h,min(w,h)*.25);g.fill();g.stroke()};
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const arr=P.cells.get(cy*512+cx);if(!arr)continue;
   for(const q of arr){if(q.dead||q.k==='neon')continue;   /* Neon haengt an der Wand, siehe neonWalls */
    if(q.k==='lamp'&&Stadt3D.mast()){if(this.flat)continue;  /* V74: Mast in der 3D-Schicht; hier nur sein schmaler Schatten */
     const H=Stadt3D.LAT.h*.34,ca=q.a-PI/2;g.save();g.strokeStyle='rgba(22,24,36,.28)';g.lineWidth=.09;g.lineCap='round';g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+H*.75,q.y+H);g.lineTo(q.x+H*.75+cos(ca)*Stadt3D.LAT.arm,q.y+H+sin(ca)*Stadt3D.LAT.arm);g.stroke();g.restore();continue}
    if(typeof FPPROP!=='undefined'&&FPPROP.has(q.k)){if(this.flat)continue; /* Ego-Sicht: steht dort als eigenes Bild */
     /* Draufsicht: dieselbe Zeichnung aufrecht wie die Leute (gleicher Maßstab: Figur 1,13 Felder hier, 0,74 in der Ego-Sicht) */
     const m=MOEBEL_META[q.k],I=FPPROP.img,hh=FPPROP.H[q.k]*1.53,ww=hh*m[4],zz=(FPPROP.Z[q.k]||0)*1.53,kk=q.kick>0?sin(q.kick*52)*q.kick*.12:0;
     g.save();g.fillStyle='rgba(32,34,44,.2)';g.beginPath();g.ellipse(q.x+.06,q.y+.04,max(.14,ww*.42),max(.07,ww*.16),0,0,TAU);g.fill();g.restore();
     /* V58: mit 3D-Häusern steht das Ding als Karte in der 3D-Schicht (Stadt3D.lose), hier bleibt nur der Schatten */
     if(Stadt3D.aktiv)continue;
     g.drawImage(I,m[0]*I.width,m[1]*I.height,(m[2]-m[0])*I.width,(m[3]-m[1])*I.height,q.x-ww/2+kk,q.y-hh-zz+.08,ww,hh);continue}
    if(q.k==='lamp'){const dx=(q.x-v.cx)*this.pk*1.6,dy=(q.y-v.cy)*this.pk*1.6;g.strokeStyle='#55575d';g.lineWidth=.05;g.lineCap='round';g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x+dx,q.y+dy);g.stroke();g.fillStyle='#ffe9a8';g.strokeStyle=INK;g.lineWidth=.022;g.beginPath();g.arc(q.x+dx,q.y+dy,.1,0,TAU);g.fill();g.stroke();continue}
    g.strokeStyle=INK;g.lineWidth=.022;g.lineCap='round';g.lineJoin='round';
    /* Alles andere liegt flach auf dem Gehweg und dreht sich mit dem Zufallswinkel des Objekts */
    /* Schatten unter dem Objekt, Groesse passend zur Sorte */
    const kk=q.kick>0?sin(q.kick*52)*q.kick*.12:0;
    {const sh=PSHAD[q.k];if(sh){g.save();g.fillStyle='rgba(32,34,44,.17)';g.beginPath();
      g.ellipse(q.x+sh*.42,q.y+sh*.5,sh,sh*.62,0,0,TAU);g.fill();g.restore()}}
    g.save();g.translate(q.x+kk,q.y-abs(kk)*.5);g.rotate(q.a+kk*.6);
    const sc=PSC[q.k]||1.45;if(sc!==1){g.scale(sc,sc);g.lineWidth=.022/sc}
    switch(q.k){
     case'bin':{g.fillStyle='#7f98ad';g.beginPath();g.arc(0,0,.12,0,TAU);g.fill();g.stroke();
      g.lineWidth=.016;g.beginPath();g.arc(0,0,.075,0,TAU);g.stroke();break}
     case'hydrant':{g.fillStyle='#e81f18';g.beginPath();g.arc(0,0,.085,0,TAU);g.fill();g.stroke();
      g.lineWidth=.03;g.beginPath();g.moveTo(-.13,0);g.lineTo(-.075,0);g.moveTo(.075,0);g.lineTo(.13,0);g.stroke();break}
     case'mail':{box(-.13,-.1,.26,.2,'#f2c53d');g.lineWidth=.016;g.beginPath();g.moveTo(-.07,-.05);g.lineTo(.07,-.05);g.stroke();
      g.beginPath();g.moveTo(.13,-.06);g.lineTo(.2,-.06);g.lineTo(.2,-.12);g.stroke();break}
     case'bench':{g.fillStyle='#b8894f';g.beginPath();rrect(g,-.3,-.09,.6,.18,.04);g.fill();g.stroke();
      g.lineWidth=.014;g.beginPath();for(const yy of[-.03,.03]){g.moveTo(-.28,yy);g.lineTo(.28,yy)}g.stroke();
      g.lineWidth=.022;g.beginPath();for(const xx of[-.22,.22]){g.moveTo(xx,-.09);g.lineTo(xx,-.14)}g.stroke();
      if(q.sleep){/* Auf mancher Bank schlaeft einer unter einer Decke */
       g.fillStyle='#6d7b8c';g.beginPath();rrect(g,-.22,-.1,.36,.2,.07);g.fill();g.stroke();
       g.lineWidth=.012;g.beginPath();for(let k=-.16;k<.1;k+=.07){g.moveTo(k,-.09);g.lineTo(k+.03,.09)}g.stroke();
       g.fillStyle='#e8c49a';g.lineWidth=.02;g.beginPath();g.arc(.19,0,.062,0,TAU);g.fill();g.stroke();
       g.fillStyle='#3a3b40';g.beginPath();g.arc(.21,-.03,.04,PI*.8,PI*2.1);g.fill();
       const zz=(World.t*.6+q.s)%1;g.globalAlpha=clamp(1.6-zz*2,0,1);g.strokeStyle=INK;g.lineWidth=.016;
       g.save();g.rotate(-q.a);
       for(const[zx,zy,zs]of[[.12,-.2-zz*.22,.05],[.21,-.33-zz*.18,.035]]){
        g.beginPath();g.moveTo(zx-zs,zy-zs);g.lineTo(zx+zs,zy-zs);g.lineTo(zx-zs,zy+zs);g.lineTo(zx+zs,zy+zs);g.stroke()}
       g.restore();g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=.022}
      break}
     case'tonne':{g.fillStyle='#4f6b52';g.beginPath();rrect(g,-.15,-.11,.3,.22,.04);g.fill();g.stroke();
      g.lineWidth=.016;g.beginPath();g.moveTo(-.15,-.03);g.lineTo(.15,-.03);g.stroke();
      g.fillStyle='#3a3b40';for(const yy of[-.08,.08]){g.beginPath();g.arc(-.17,yy,.03,0,TAU);g.fill()}
      g.strokeStyle=INK;g.lineWidth=.014;g.fillStyle='#f6f3e6';
      for(let k=0;k<3;k++){const a=q.s*9+k*2.1,dx=cos(a)*.26,dy=sin(a)*.22;
       g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+.06,dy-.03);g.lineTo(dx+.04,dy+.04);g.closePath();g.fill();g.stroke()}
      g.lineWidth=.022;break}
     case'muell':{g.lineWidth=.013;
      for(let k=0;k<5;k++){const a=q.s*17+k*1.7,dx=cos(a)*.2*(.4+(k%3)*.3),dy=sin(a)*.18*(.4+(k%3)*.3);
       g.fillStyle=k%3===0?'#f6f3e6':k%3===1?'#cdd6cf':'#e2b27a';
       g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+.05,dy-.035);g.lineTo(dx+.055,dy+.02);g.lineTo(dx+.01,dy+.04);g.closePath();g.fill();g.stroke()}
      g.fillStyle='#d9c04a';g.beginPath();g.ellipse(.02,.08,.045,.02,q.s*3,0,TAU);g.fill();g.stroke();
      g.lineWidth=.022;break}
     case'container':{/* Fetter Mullcontainer, zerbeult und zugetaggt */
      g.fillStyle='#2f6b4f';g.beginPath();rrect(g,-.46,-.3,.92,.6,.05);g.fill();g.lineWidth=.03;g.stroke();
      g.fillStyle='#39825d';g.beginPath();rrect(g,-.42,-.26,.84,.3,.04);g.fill();g.lineWidth=.022;g.stroke();
      g.lineWidth=.018;g.beginPath();g.moveTo(0,-.26);g.lineTo(0,.04);g.stroke();
      g.fillStyle='#22222a';for(const[wx,wy]of[[-.34,.33],[.34,.33],[-.34,-.33],[.34,-.33]]){g.beginPath();g.arc(wx,wy,.055,0,TAU);g.fill()}
      g.strokeStyle=(Tag.col||'#8f2ee8');g.lineWidth=.035;g.globalAlpha=.8;g.beginPath();
      g.moveTo(-.3,.18);g.lineTo(-.16,.06);g.lineTo(-.08,.2);g.lineTo(.06,.05);g.lineTo(.12,.2);g.lineTo(.3,.07);g.stroke();
      g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=.022;
      if(q.s>.5){g.fillStyle='#f6f3e6';g.beginPath();g.moveTo(.1,-.3);g.lineTo(.22,-.42);g.lineTo(.3,-.28);g.closePath();g.fill();g.stroke()}
      break}
     case'feuertonne':{/* Tonne mit Feuer, abends die beste Heizung im Viertel */
      g.fillStyle='#6b4a2a';g.beginPath();g.arc(0,0,.24,0,TAU);g.fill();g.lineWidth=.028;g.stroke();
      g.lineWidth=.016;g.beginPath();g.arc(0,0,.16,0,TAU);g.stroke();
      const fl=sin(World.t*7+q.s*9)*.5+.5;
      g.fillStyle='#ff6a00';g.globalAlpha=.9;g.beginPath();
      for(let k=0;k<5;k++){const a=k/5*TAU+World.t*1.3,rr=.1+fl*.06;
       g.moveTo(0,0);g.quadraticCurveTo(cos(a)*rr*2,sin(a)*rr*2,cos(a+.5)*rr,sin(a+.5)*rr)}
      g.fill();g.fillStyle='#ffd34a';g.beginPath();g.arc(0,0,.07+fl*.03,0,TAU);g.fill();g.globalAlpha=1;
      break}
     case'sofa':{/* Sperrmuell: Sofa mit durchgesessener Mitte */
      g.fillStyle='#8a5f84';g.beginPath();rrect(g,-.42,-.26,.84,.52,.07);g.fill();g.lineWidth=.028;g.stroke();
      g.fillStyle='#7a5175';g.beginPath();rrect(g,-.36,-.2,.72,.2,.05);g.fill();g.lineWidth=.02;g.stroke();
      g.lineWidth=.016;g.beginPath();for(const xx of[-.12,.12]){g.moveTo(xx,.02);g.lineTo(xx,.24)}g.stroke();
      g.strokeStyle='#4a2f46';g.lineWidth=.014;g.beginPath();g.moveTo(.18,.08);g.lineTo(.3,.18);g.moveTo(.22,.18);g.lineTo(.3,.09);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'matratze':{g.fillStyle='#e8e2d2';g.beginPath();rrect(g,-.4,-.26,.8,.52,.06);g.fill();g.lineWidth=.026;g.stroke();
      g.lineWidth=.012;g.fillStyle='#b9b2a0';for(let a=-.26;a<.3;a+=.13)for(let b=-.16;b<.2;b+=.13){g.beginPath();g.arc(a,b,.018,0,TAU);g.fill()}
      g.strokeStyle='#a89b7c';g.lineWidth=.016;g.beginPath();g.moveTo(-.34,.16);g.lineTo(-.2,.24);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'reifen':{g.fillStyle='#2e2f34';for(let k=2;k>=0;k--){g.beginPath();g.arc(k*.03-.03,k*.03-.03,.2,0,TAU);g.fill();g.lineWidth=.022;g.stroke();
       g.fillStyle='#4a4b52';g.beginPath();g.arc(k*.03-.03,k*.03-.03,.085,0,TAU);g.fill();g.stroke();g.fillStyle='#2e2f34'}
      break}
     case'palette':{g.fillStyle='#c79a5c';g.beginPath();rrect(g,-.3,-.22,.6,.44,.02);g.fill();g.lineWidth=.022;g.stroke();
      g.lineWidth=.014;g.beginPath();for(let k=-.22;k<.26;k+=.11){g.moveTo(-.3,k);g.lineTo(.3,k)}g.stroke();break}
     case'wagen':{/* Einkaufswagen, halb im Gebuesch */
      g.fillStyle='#d8dde2';g.beginPath();rrect(g,-.22,-.16,.44,.32,.04);g.fill();g.lineWidth=.022;g.stroke();
      g.lineWidth=.013;g.beginPath();for(let k=-.16;k<.2;k+=.07){g.moveTo(-.22,k);g.lineTo(.22,k)}
      for(let k=-.18;k<.22;k+=.09){g.moveTo(k,-.16);g.lineTo(k,.16)}g.stroke();
      g.lineWidth=.022;g.beginPath();g.moveTo(.22,-.12);g.lineTo(.33,-.12);g.moveTo(.22,.12);g.lineTo(.33,.12);g.stroke();
      g.fillStyle='#22222a';for(const[wx,wy]of[[-.16,.18],[.16,.18],[-.16,-.18],[.16,-.18]]){g.beginPath();g.arc(wx,wy,.035,0,TAU);g.fill()}
      break}
     case'parkuhr':{g.strokeStyle='#8a8f98';g.lineWidth=.04;g.beginPath();g.moveTo(0,.06);g.lineTo(0,-.1);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.02;g.fillStyle='#55575d';g.beginPath();rrect(g,-.07,-.24,.14,.15,.03);g.fill();g.stroke();
      g.fillStyle='#d9e4a8';g.beginPath();rrect(g,-.045,-.21,.09,.07,.01);g.fill();g.stroke();break}
     case'stromkasten':{g.fillStyle='#9aa7a0';g.beginPath();rrect(g,-.14,-.11,.28,.22,.02);g.fill();g.lineWidth=.024;g.stroke();
      g.lineWidth=.014;g.beginPath();g.moveTo(0,-.11);g.lineTo(0,.11);g.stroke();
      g.strokeStyle='#e81f18';g.lineWidth=.018;g.beginPath();g.moveTo(-.06,-.06);g.lineTo(-.02,0);g.lineTo(-.07,0);g.lineTo(-.03,.06);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'litfass':{g.fillStyle='#d8d2c0';g.beginPath();g.arc(0,0,.26,0,TAU);g.fill();g.lineWidth=.03;g.stroke();
      for(let k=0;k<3;k++){const a=k/3*TAU+q.s*3;g.fillStyle=['#e81f18','#0f6ae0','#f2c53d'][k];g.globalAlpha=.85;
       g.beginPath();g.arc(0,0,.22,a,a+1.6);g.lineTo(0,0);g.closePath();g.fill()}
      g.globalAlpha=1;g.fillStyle='#55575d';g.beginPath();g.arc(0,0,.08,0,TAU);g.fill();g.stroke();break}
     case'haltestelle':{/* Wartehaeuschen mit Fahrplan */
      g.fillStyle='rgba(212,236,247,.75)';g.beginPath();rrect(g,-.5,-.22,1,.44,.04);g.fill();g.lineWidth=.03;g.stroke();
      g.lineWidth=.02;g.beginPath();for(const xx of[-.16,.16]){g.moveTo(xx,-.22);g.lineTo(xx,.22)}g.stroke();
      g.fillStyle='#b8894f';g.beginPath();rrect(g,-.44,.08,.86,.1,.03);g.fill();g.stroke();
      g.fillStyle='#fdfbf1';g.beginPath();rrect(g,.2,-.18,.24,.16,.02);g.fill();g.stroke();
      g.lineWidth=.012;g.beginPath();for(let k=-.14;k<-.02;k+=.035){g.moveTo(.23,k);g.lineTo(.41,k)}g.stroke();break}
     case'gully':{if(FUND.has('gully')){FUND.fit(g,'gully',0,0,.44);break}g.fillStyle='#6d6d70';g.beginPath();g.arc(0,0,.2,0,TAU);g.fill();g.lineWidth=.024;g.stroke();
      g.lineWidth=.016;g.beginPath();for(let k=-.12;k<.14;k+=.055){g.moveTo(-.14,k);g.lineTo(.14,k)}g.stroke();break}
     case'pfuetze':{g.fillStyle='rgba(90,140,190,.45)';g.beginPath();g.ellipse(0,0,.34,.2,q.s,0,TAU);g.fill();
      g.strokeStyle='rgba(40,70,110,.5)';g.lineWidth=.016;g.stroke();
      g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.012;g.beginPath();g.moveTo(-.14,-.06);g.lineTo(.02,-.09);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'scherben':{g.lineWidth=.012;
      for(let k=0;k<6;k++){const a=q.s*23+k*1.3,dx=cos(a)*.16,dy=sin(a)*.14;
       g.fillStyle=k%2?'rgba(140,190,160,.8)':'rgba(190,200,210,.8)';
       g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+.045,dy-.02);g.lineTo(dx+.02,dy+.035);g.closePath();g.fill();g.stroke()}
      g.lineWidth=.022;break}
     case'bake':{g.fillStyle='#fdfbf1';g.beginPath();rrect(g,-.26,-.07,.52,.14,.02);g.fill();g.lineWidth=.024;g.stroke();
      g.fillStyle='#e81f18';for(let k=0;k<3;k++)g.fillRect(-.24+k*.17,-.06,.08,.12);
      g.lineWidth=.02;g.beginPath();g.moveTo(-.2,.07);g.lineTo(-.24,.16);g.moveTo(.2,.07);g.lineTo(.24,.16);g.stroke();break}
     case'beet':{g.fillStyle='#6b4a2a';g.beginPath();rrect(g,-.34,-.24,.68,.48,.05);g.fill();g.lineWidth=.028;g.stroke();
      for(let k=0;k<9;k++){const bx=-.26+(k%3)*.26,by=-.16+floor(k/3)*.16;
       g.fillStyle=['#e81f18','#f2c53d','#e0559b'][k%3];g.beginPath();g.arc(bx,by,.045,0,TAU);g.fill();
       g.strokeStyle='#2f9112';g.lineWidth=.016;g.beginPath();g.moveTo(bx,by);g.lineTo(bx-.03,by+.08);g.stroke()}
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'basket':{/* Korb ohne Netz, der Platz ist trotzdem immer voll */
      g.strokeStyle='#8a8f98';g.lineWidth=.05;g.beginPath();g.moveTo(0,.25);g.lineTo(0,-.1);g.stroke();
      g.fillStyle='#fdfbf1';g.strokeStyle=INK;g.lineWidth=.026;g.beginPath();rrect(g,-.22,-.34,.44,.26,.02);g.fill();g.stroke();
      g.strokeStyle='#e81f18';g.lineWidth=.03;g.beginPath();g.arc(0,-.14,.12,0,PI);g.stroke();
      g.strokeStyle='#8a8f98';g.lineWidth=.012;g.beginPath();
      for(let k=-.1;k<=.1;k+=.05){g.moveTo(k,-.08);g.lineTo(k*.6,.02)}g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'statue':{g.fillStyle='#b9bec6';g.beginPath();rrect(g,-.26,-.18,.52,.36,.04);g.fill();g.lineWidth=.03;g.stroke();
      g.fillStyle='#cfd3cc';g.beginPath();g.ellipse(0,-.04,.11,.16,0,0,TAU);g.fill();g.lineWidth=.022;g.stroke();
      g.beginPath();g.arc(0,-.22,.08,0,TAU);g.fill();g.stroke();
      g.globalAlpha=.5;g.fillStyle='#f6f3e6';g.beginPath();g.arc(.05,-.26,.025,0,TAU);g.fill();g.globalAlpha=1;break}
     case'bucht':{/* Markierung einer Parkbucht auf der Fahrbahn */
      g.strokeStyle='#f6f3e6';g.lineWidth=.05;g.globalAlpha=.75;
      g.beginPath();g.moveTo(-.42,-.16);g.lineTo(-.42,.16);g.moveTo(.42,-.16);g.lineTo(.42,.16);g.stroke();
      g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=.022;break}
     case'parkschild':{g.strokeStyle='#8a8f98';g.lineWidth=.035;g.beginPath();g.moveTo(0,.1);g.lineTo(0,-.16);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.02;g.fillStyle='#0f6ae0';g.beginPath();rrect(g,-.1,-.34,.2,.2,.02);g.fill();g.stroke();
      g.fillStyle='#fdfbf1';g.font='.16px "Permanent Marker", cursive';g.textAlign='center';
      g.save();g.rotate(-q.a);g.fillText('P',0,-.18);g.restore();g.textAlign='left';break}
     case'ampel':{/* Ampel, schaltet im Takt der Weltzeit */
      g.strokeStyle='#55575d';g.lineWidth=.05;g.beginPath();g.moveTo(0,.2);g.lineTo(0,-.2);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;g.fillStyle='#3a3b40';g.beginPath();rrect(g,-.09,-.52,.18,.34,.03);g.fill();g.stroke();
      const ph=floor(World.t/6+q.s*3)%3;
      const cols=['#e81f18','#f2c53d','#0b9b4c'];
      for(let k=0;k<3;k++){g.fillStyle=ph===k?cols[k]:'#2a2b31';g.beginPath();g.arc(0,-.45+k*.1,.035,0,TAU);g.fill()}
      break}
     case'imbiss':{/* Imbissstand mit Markise, Woks und Schriftzug */
      g.fillStyle='#b8894f';g.beginPath();rrect(g,-.44,-.2,.88,.4,.04);g.fill();g.lineWidth=.03;g.stroke();
      g.fillStyle='#e81f18';g.beginPath();rrect(g,-.5,-.34,1,.16,.03);g.fill();g.lineWidth=.024;g.stroke();
      g.fillStyle='#fdfbf1';for(let k=0;k<5;k++)g.fillRect(-.48+k*.2,-.34,.1,.16);
      g.strokeRect(-.5,-.34,1,.16);
      g.fillStyle='#3a3b40';for(const cx of[-.22,.04]){g.beginPath();g.arc(cx,-.02,.1,0,TAU);g.fill();g.stroke()}
      g.strokeStyle='#d9d4c4';g.lineWidth=.014;g.globalAlpha=.7;
      for(const cx of[-.22,.04]){g.beginPath();g.moveTo(cx,-.12);g.quadraticCurveTo(cx+.04,-.2,cx-.02,-.26);g.stroke()}
      g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=.022;
      g.fillStyle='#f2c53d';g.beginPath();rrect(g,.2,-.14,.22,.26,.02);g.fill();g.stroke();
      g.strokeStyle='#e81f18';g.lineWidth=.016;g.beginPath();
      g.moveTo(.26,-.1);g.lineTo(.26,.06);g.moveTo(.33,-.1);g.lineTo(.33,.06);g.moveTo(.3,-.02);g.lineTo(.38,-.02);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.022;break}
     case'lampion':{/* Rote Lampions an einer Schnur */
      g.strokeStyle='#55575d';g.lineWidth=.02;g.beginPath();g.moveTo(-.5,-.3);g.lineTo(.5,-.24);g.stroke();
      for(let k=0;k<4;k++){const lx=-.36+k*.24,ly=-.29+k*.015+sin(World.t*1.3+k+q.s*5)*.012;
       g.fillStyle='#e81f18';g.beginPath();g.ellipse(lx,ly+.1,.07,.09,0,0,TAU);g.fill();g.lineWidth=.016;g.stroke();
       g.strokeStyle='#f2c53d';g.beginPath();g.moveTo(lx,ly+.19);g.lineTo(lx,ly+.24);g.stroke();g.strokeStyle=INK}
      g.lineWidth=.022;break}
     case'tische':{/* Tische vor dem Laden, mit Schirm */
      for(const[tx,ty]of[[-.22,0],[.22,.08]]){
       g.fillStyle='#fdfbf1';g.beginPath();g.arc(tx,ty,.14,0,TAU);g.fill();g.lineWidth=.022;g.stroke();
       g.fillStyle='#b8894f';for(const[sx,sy]of[[-.22,0],[.22,0]]){g.beginPath();g.arc(tx+sx,ty+sy,.07,0,TAU);g.fill();g.stroke()}}
      g.fillStyle='#0b9b4c';g.globalAlpha=.85;g.beginPath();
      for(let k=0;k<8;k++){const a=k/8*TAU,a2=(k+1)/8*TAU;g.moveTo(0,-.02);g.lineTo(cos(a)*.3,-.02+sin(a)*.3);g.lineTo(cos(a2)*.3,-.02+sin(a2)*.3)}
      g.fill();g.globalAlpha=1;g.lineWidth=.022;g.beginPath();g.arc(0,-.02,.3,0,TAU);g.stroke();
      g.fillStyle='#8a8f98';g.beginPath();g.arc(0,-.02,.03,0,TAU);g.fill();g.stroke();break}
     case'neon':{/* Leuchtreklame an der Hauswand */
      const fl=sin(World.t*9+q.s*31)>-.86?1:.35,col=['#ff2f78','#00e0ff','#ffd400','#7ad400'][floor(q.s*4)%4];
      g.save();g.rotate(PI/2);
      g.fillStyle='#2a2b31';g.beginPath();rrect(g,-.3,-.1,.6,.26,.03);g.fill();g.lineWidth=.024;g.stroke();
      g.globalAlpha=fl;g.strokeStyle=col;g.lineWidth=.05;g.lineCap='round';
      g.beginPath();
      if(q.s<.33){g.moveTo(-.2,.1);g.lineTo(-.2,-.04);g.lineTo(-.1,.06);g.lineTo(0,-.04);g.lineTo(0,.1);
       g.moveTo(.08,-.04);g.lineTo(.08,.1);g.moveTo(.08,.03);g.lineTo(.2,.03)}
      else if(q.s<.66){g.arc(-.12,.03,.08,0,TAU);g.moveTo(.06,.1);g.lineTo(.06,-.05);g.lineTo(.2,.1);g.lineTo(.2,-.05)}
      else{g.moveTo(-.2,.1);g.lineTo(-.13,-.05);g.lineTo(-.06,.1);g.moveTo(.02,.1);g.lineTo(.02,-.05);
       g.moveTo(.1,-.05);g.lineTo(.2,-.05);g.moveTo(.15,-.05);g.lineTo(.15,.1)}
      g.stroke();g.globalAlpha=1;g.restore();g.strokeStyle=INK;g.lineWidth=.022;break}
     case'brunnen':{/* Steinbecken mit kleiner Fontaene */
      g.fillStyle='#cfd3cc';g.beginPath();g.arc(0,0,.52,0,TAU);g.fill();g.lineWidth=.03;g.stroke();
      g.fillStyle='#6fc0ee';g.beginPath();g.arc(0,0,.38,0,TAU);g.fill();g.lineWidth=.022;g.stroke();
      g.globalAlpha=.5;g.strokeStyle='#0d63d8';g.lineWidth=.014;
      for(let k=1;k<4;k++){g.beginPath();g.arc(0,0,.1*k+sin(World.t*1.6+k)*.012,0,TAU);g.stroke()}
      g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=.022;
      g.fillStyle='#cfd3cc';g.beginPath();g.arc(0,0,.11,0,TAU);g.fill();g.stroke();
      const jt=.3+sin(World.t*3)*.045;
      g.strokeStyle='#8fd4f5';g.lineWidth=.05;g.lineCap='round';g.beginPath();g.moveTo(0,.02);g.lineTo(0,-jt);g.stroke();
      g.lineWidth=.028;g.globalAlpha=.85;
      for(let k=0;k<6;k++){const a=k/6*TAU+World.t*1.1,sp=.1+(k%2)*.05;
       g.beginPath();g.moveTo(0,-jt);g.quadraticCurveTo(cos(a)*.18,-jt-.1,cos(a)*(.26+sp),-jt*.35);g.stroke()}
      g.globalAlpha=1;g.lineWidth=.022;g.strokeStyle=INK;break}
     case'kubel':{box(-.15,-.15,.3,.3,'#a8865c');g.fillStyle='#2f9112';g.globalAlpha=.85;g.beginPath();
      for(let k=0;k<7;k++){const a=k/7*TAU;g.moveTo(0,0);g.lineTo(cos(a)*.11,sin(a)*.11)}g.strokeStyle='#2f9112';g.lineWidth=.03;g.stroke();
      g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=.022;break}
     case'rad':{g.lineWidth=.028;g.strokeStyle='#8a8f98';g.beginPath();
      for(const xx of[-.12,0,.12]){g.moveTo(xx,.1);g.lineTo(xx,-.06);g.arc(xx+.035,-.06,.035,PI,0)}g.stroke();
      g.strokeStyle=INK;g.lineWidth=.014;g.beginPath();g.moveTo(-.16,.1);g.lineTo(.2,.1);g.stroke();break}
     case'hut':{g.fillStyle='#ff6a00';g.beginPath();g.moveTo(0,-.16);g.lineTo(.12,.1);g.lineTo(-.12,.1);g.closePath();g.fill();g.stroke();
      g.fillStyle='#fdfbf1';g.beginPath();g.moveTo(-.055,-.02);g.lineTo(.055,-.02);g.lineTo(.08,.04);g.lineTo(-.08,.04);g.closePath();g.fill();g.stroke();break}
     case'kiosk':{box(-.14,-.12,.28,.24,'#0f6ae0');g.fillStyle='#dfe9f6';g.beginPath();rrect(g,-.09,-.08,.18,.1,.02);g.fill();g.stroke();
      g.lineWidth=.016;g.beginPath();g.moveTo(-.07,.06);g.lineTo(.07,.06);g.stroke();break}
     case'poller':{g.fillStyle='#3a3b40';g.beginPath();g.arc(0,0,.07,0,TAU);g.fill();g.stroke();
      g.strokeStyle='#f2c53d';g.lineWidth=.022;g.beginPath();g.arc(0,0,.042,0,TAU);g.stroke();break}
     case'saecke':{g.fillStyle='#3a3b40';for(const[bx,by,br]of[[-.08,.02,.11],[.07,-.03,.09],[.02,.09,.075]]){
       g.beginPath();g.arc(bx,by,br,0,TAU);g.fill();g.stroke()}
      g.lineWidth=.014;g.beginPath();g.moveTo(-.1,-.06);g.lineTo(-.06,-.1);g.moveTo(.09,-.11);g.lineTo(.12,-.07);g.stroke();break}
     case'schild':{g.fillStyle='#c9ccd2';g.beginPath();g.arc(0,0,.03,0,TAU);g.fill();g.stroke();
      g.lineWidth=.026;g.strokeStyle='#8a8f98';g.beginPath();g.moveTo(0,0);g.lineTo(0,-.2);g.stroke();
      g.strokeStyle=INK;g.lineWidth=.02;g.fillStyle='#fdfbf1';g.beginPath();rrect(g,-.14,-.3,.28,.12,.02);g.fill();g.stroke();
      g.lineWidth=.014;g.beginPath();g.moveTo(-.1,-.24);g.lineTo(.1,-.24);g.stroke();break}
    }
    g.restore()}}},
 markers(t){
  const q=M.target()||Game.hint();if(!q)return;
  const g=this.g,f=Game.focus(),d=hypot(q.x-f.x,q.y-f.y),a=atan2(q.y-f.y,q.x-f.x),v=this.view;
  if(isOnScreen(q,1)){g.save();g.translate(q.x,q.y);const r=.7+sin(t*5)*.08;g.strokeStyle=COPRED;g.lineWidth=.06;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.beginPath();g.arc(0,0,r*.55,0,TAU);g.stroke();g.restore()}
  if(d<2.5||this.flat)return; /* in der Ego-Sicht (Bodenschicht) nicht: dort gibt es einen eigenen Zielpfeil, am Boden wäre er nur ein heller Fleck */
  /* Zeigerpfeil wie früher */
  const off=(Game.car?1.3:.85);
  g.save();g.translate(f.x+cos(a)*off,f.y+sin(a)*off);g.rotate(a);g.fillStyle=COPRED;g.strokeStyle='#fff';g.lineWidth=.04;g.beginPath();g.moveTo(.34,0);g.lineTo(-.12,-.24);g.lineTo(-.03,0);g.lineTo(-.12,.24);g.closePath();g.fill();g.stroke();g.restore();void v},

 /* Ziellinie: Bleistiftstrich vom Avatar zum Cursor, wird mit der Entfernung laenger, duenner und unruhiger */
 aimLine(){
  const p=Game.player;if(!p||p.dead||Game.attract||Game.paused||Input.touch||Input.mouseAge>=3)return;
  const g=this.g,m=this.toWorld(Input.mx,Input.my),v=this.view;
  const o=Game.car?Game.car:p,ox=o.x,oy=o.y-(Game.car?0:.1);
  let dx=m.x-ox,dy=m.y-oy,d=hypot(dx,dy);if(d<.5)return;
  const ux=dx/d,uy=dy/d;
  /* Reichweite: Sprühdose 4, Faust kurz, Schusswaffen aus Geschwindigkeit mal Lebensdauer */
  const W=WEAPONS[Game.wp]||{},spray=Game.spraying;
  const R=spray?4:W.melee?(W.range||.8):W.thrown?(W.reach||8):W.bolt?9:(W.speed&&W.life)?W.speed*W.life:12;
  const col=spray?(Tag.col||GANGS[CREW].color):d>R?COPRED:GANGS[CREW].color;
  const reach=min(d,R),start=Game.car?1.1:.52;
  if(reach<=start)return;
  const far=clamp((d-2)/16,0,1);                     /* 0 = Cursor klebt am Avatar, 1 = weit weg */
  const lw=lerp(.085,.05,far),al=lerp(.8,1,far);
  let seed=RNG(1+floor(World.t*7)%97);               /* Kritzel-Unruhe, ein paar Mal pro Sekunde neu */
  const wob=lerp(.012,.05,far);
  g.save();g.lineCap='round';g.lineJoin='round';
  /* Der Strich wird zweimal gezogen: heller Untergrund, damit er auf jedem Boden steht, dann die Farbe */
  const path=()=>{g.beginPath();g.moveTo(ox+ux*start,oy+uy*start);
   const segs=max(2,min(9,round(reach*1.1)));
   for(let i=1;i<=segs;i++){const t=start+(reach-start)*i/segs,n=(seed()-.5)*wob*(i<segs?1:.3);
    g.lineTo(ox+ux*t-uy*n,oy+uy*t+ux*n)}};
  const dash=spray?[.12,.1]:[lerp(.5,.3,far),lerp(.1,.16,far)];
  g.setLineDash(dash);
  const s0=seed;g.globalAlpha=.75;g.strokeStyle='#fdfbf1';g.lineWidth=lw*2.5;seed=RNG(1+floor(World.t*7)%97);path();g.stroke();
  seed=RNG(1+floor(World.t*7)%97);g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=lw;path();g.stroke();
  g.lineWidth=lw*.4;g.strokeStyle=INK;g.globalAlpha=al*.5;seed=RNG(1+floor(World.t*7)%97);path();g.stroke();
  g.setLineDash([]);void s0;
  /* Jenseits der Reichweite nur noch ein verwehter Punktstrich */
  if(d>R+.2){g.globalAlpha=al*.3;g.lineWidth=lw*.8;g.setLineDash([.06,.26]);
   g.beginPath();g.moveTo(ox+ux*R,oy+uy*R);g.lineTo(m.x,m.y);g.stroke();g.setLineDash([])}
  /* Fadenkreuz: oeffnet sich mit Streuung und Entfernung */
  const sp=spray?.06:(W.spread||.03),rad=clamp(.12+sp*reach*.9,.12,.9),blink=(Input.mdown||Input.tfire)?1+sin(World.t*30)*.08:1;
  g.globalAlpha=.8;g.strokeStyle='#fdfbf1';g.lineWidth=lerp(.1,.075,far);
  const cross=()=>{g.beginPath();
  for(let k=0;k<4;k++){const a0=k*TAU/4+.33,a1=a0+.72,rr=rad*blink*(1+(seed()-.5)*.06);
   g.moveTo(m.x+cos(a0)*rr,m.y+sin(a0)*rr);
   for(let j=1;j<=3;j++){const a=a0+(a1-a0)*j/3;g.lineTo(m.x+cos(a)*rr*(1+(seed()-.5)*.05),m.y+sin(a)*rr*(1+(seed()-.5)*.05))}}
  g.moveTo(m.x-rad*.42,m.y);g.lineTo(m.x+rad*.42,m.y);g.moveTo(m.x,m.y-rad*.42);g.lineTo(m.x,m.y+rad*.42)};
  cross();g.stroke();
  g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=lerp(.055,.04,far);cross();g.stroke();
  g.globalAlpha=1;g.restore();void v},

 /* Licht: erst die Dunkelheit ueber die Szene, dann leuchten die Laternen hindurch */
 glowTex(col){this._gl=this._gl||{};if(this._gl[col])return this._gl[col];
  const S=128,c=mk(S,S),g=c.getContext('2d'),gr=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);
  gr.addColorStop(0,col);gr.addColorStop(.42,col.replace('rgb(','rgba(').replace(')',',.45)'));gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,S,S);return this._gl[col]=c},
 nightPass(){
  if(this.flat)return;
  const ph=dayPhase(Game.clock);this.night=ph.n;
  const g=this.g;
  if(ph.n<=.01&&ph.w<=.01)return;
  g.setTransform(1,0,0,1,0,0);
  if(ph.w>.01){g.globalCompositeOperation='multiply';g.globalAlpha=ph.w*.55;g.fillStyle=ph.col;g.fillRect(0,0,this.W,this.H)}
  if(ph.n>.01){g.globalCompositeOperation='multiply';g.globalAlpha=ph.n;g.fillStyle='#2b3a72';g.fillRect(0,0,this.W,this.H)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  if(ph.n<.12)return;
  Stadt3D.nacht(g,ph.n);
  /* Laternenschein, dazu ein warmer Fleck an den Ladenfeldern */
  const P=World.props,v=this.view,tex=this.glowTex('rgb(255,214,140)');
  this.world();g.globalCompositeOperation='lighter';g.globalAlpha=clamp(ph.n*1.05,0,.82);
  if(P){const x0=floor(v.cx-v.hw-3)>>3,x1=floor(v.cx+v.hw+3)>>3,y0=floor(v.cy-v.hh-3)>>3,y1=floor(v.cy+v.hh+3)>>3;
   for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const arr=P.cells.get(cy*512+cx);if(!arr)continue;
    for(const q of arr){if(q.dead)continue;
     if(q.k==='neon'){const S=this.neonSpot(q);if(!S)continue;const col=NEON.ok()?NEON.col(q):['rgb(255,47,120)','rgb(0,224,255)','rgb(255,212,0)','rgb(122,212,0)'][floor(q.s*4)%4];
      const fl=sin(World.t*9+q.s*31)>-.86?1:.4,R=1.25;g.globalAlpha=clamp(ph.n*.85,0,.75)*fl;g.drawImage(this.glowTex(col),S.gx-R,S.gy-R,R*2,R*2);
      if(NEON.ok()&&NEON.glow){const X=this.neonXf(S);if(X){g.save();g.setTransform(X.U.x,X.U.y,-X.V.x,-X.V.y,X.O.x,X.O.y);g.globalAlpha=clamp(ph.n*1.2,0,1)*fl;NEON.draw(g,q,.8,true);g.restore()}}continue}
     if((q.k==='feuertonne'||q.k==='imbiss'||q.k==='lampion')&&this.covered(q.x,q.y))continue;
     if(q.k==='feuertonne'){const R=1.5+sin(World.t*7+q.s*9)*.12;g.globalAlpha=clamp(ph.n*.9,0,.8);
      g.drawImage(this.glowTex('rgb(255,150,60)'),q.x-R,q.y-R,R*2,R*2);continue}
     if(q.k==='imbiss'||q.k==='lampion'){const R=q.k==='imbiss'?1.3:.95;g.globalAlpha=clamp(ph.n*.7,0,.6);
      g.drawImage(this.glowTex('rgb(255,190,110)'),q.x-R,q.y-R,R*2,R*2);continue}
     if(q.k!=='lamp')continue;
     /* V74: Mast – Lichtpfütze unter der Leuchte, Schein am Kopf dort, wo die 3D-Schicht ihn hinzeichnet (Maßstab D/(D−Höhe)) */
     if(Stadt3D.mast()&&Stadt3D.aktiv){const[hx,hy,hz]=Stadt3D.lampKopf(q),R=2.1,fl=1+sin(World.t*2+q.a)*.025,D=Stadt3D.hoehe(),m=D/max(1,D-hz),sx=v.cx+(hx-v.cx)*m,sy=v.cy+(hy-v.cy)*m;
      g.globalAlpha=clamp(ph.n*.95,0,.75);g.drawImage(tex,hx-R*fl,hy-R*fl,R*2*fl,R*2*fl);
      g.globalAlpha=clamp(ph.n*.9,0,.7);const r2=.55;g.drawImage(tex,sx-r2,sy-r2,r2*2,r2*2);continue}
     /* gezeichnete Laterne steht aufrecht: Lichtpfütze rund um den Fuß (etwas zur Straße hin), dazu ein Schein am Kopf */
     if(typeof FPPROP!=='undefined'&&FPPROP.has('lamp')){const ca=q.a-PI/2,R=2.1,hh=FPPROP.H.lamp*1.53,fl=1+sin(World.t*2+q.a)*.025;
      g.globalAlpha=clamp(ph.n*.95,0,.75);g.drawImage(tex,q.x+cos(ca)*.55-R*fl,q.y+sin(ca)*.55-R*fl,R*2*fl,R*2*fl);
      g.globalAlpha=clamp(ph.n*.9,0,.7);const r2=.62;g.drawImage(tex,q.x-r2,q.y-hh+.22-r2,r2*2,r2*2);continue}
     const dx=(q.x-v.cx)*this.pk*1.6,dy=(q.y-v.cy)*this.pk*1.6,hx=q.x+dx,hy=q.y+dy;
     const fl=1+sin(World.t*2+q.a)*.025;
     g.globalAlpha=clamp(ph.n*1.05,0,.82);
     /* Kegel vom Kopf der Laterne schraeg auf die Strasse */
     const ca=q.a-PI/2,len=3.3*fl,spread=1.25;
     const gr=g.createLinearGradient(hx,hy,hx+cos(ca)*len,hy+sin(ca)*len);
     gr.addColorStop(0,'rgba(255,226,160,.85)');gr.addColorStop(.55,'rgba(255,218,140,.3)');gr.addColorStop(1,'rgba(255,210,130,0)');
     g.fillStyle=gr;g.beginPath();g.moveTo(hx,hy);
     g.lineTo(hx+cos(ca-spread/2)*len,hy+sin(ca-spread/2)*len);
     g.lineTo(hx+cos(ca)*len*1.12,hy+sin(ca)*len*1.12);
     g.lineTo(hx+cos(ca+spread/2)*len,hy+sin(ca+spread/2)*len);
     g.closePath();g.fill();
     /* Lichtpfuetze direkt unter der Lampe */
     const R=1.5*fl;g.drawImage(tex,hx-R,hy-R,R*2,R*2);
     const R2=2.2;g.globalAlpha=clamp(ph.n*.5,0,.45);
     g.drawImage(tex,hx+cos(ca)*len*.5-R2,hy+sin(ca)*len*.5-R2*.7,R2*2,R2*1.4)}}}
  /* Erleuchtete Fenster: dieselben wie in der Ego-Sicht (Leuchtbild der gezeichneten Nachtfassaden über die Wände gelegt) */
  if(FPA.emit&&this.wallQ&&this.wallQ.length){g.globalAlpha=clamp(ph.n*1.15,0,1);const E=FPA.emit;
   for(const[T6,sx,sy,cw]of this.wallQ){g.setTransform(...T6);g.drawImage(E,sx,sy,cw,cw,-.4,-.4,cw+.8,cw+.8)}g.setTransform(1,0,0,1,0,0);this.world()}
  if(World.L&&World.L.kiez&&typeof Kiezhaus!=='undefined'){this.world();Kiezhaus.nacht(g,v,ph.n)}
  else{const L=World.L,w=this.glowTex('rgb(255,214,150)');
   const x0=max(0,floor(v.cx-v.hw)-1),x1=min(L.w-1,ceil(v.cx+v.hw)+1),y0=max(0,floor(v.cy-v.hh)-1),y1=min(L.h-1,ceil(v.cy+v.hh)+1);
   g.globalAlpha=clamp(ph.n*.5,0,.42);
   /* Licht sitzt an den sichtbaren Hauswänden auf halber Höhe, nicht auf dem Dach */
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    if(L.get(x,y)!==T.BUILD)continue;const ht=max(1,L.h_(x,y));
    for(const[a,b]of DIRS){if(L.get(x+a,y+b)===T.BUILD)continue;
     const ex=a?x+.5+a*.5:x+.5,ey=b?y+.5+b*.5:y+.5;if(a===1?!(v.cx>ex):a===-1?!(v.cx<ex):b===1?!(v.cy>ey):!(v.cy<ey))continue;
     const h=((x*73856093^y*19349663)>>>0)+(a+2)*7+(b+2)*131;if((h%100)>26)continue;      /* nur ein Teil der Fenster */
     if(((h>>7)%7)<2&&(floor(World.t*.2)+h)%5===0)continue;           /* ab und zu geht eins aus */
     const sh=ht*.5,gx=ex+(ex-v.cx)*sh*this.pk,gy=ey+(ey-v.cy)*sh*this.pk,R=.6;g.drawImage(w,gx-R,gy-R,R*2,R*2)}}}
  /* Scheinwerfer der fahrenden Autos */
  const beam=this.glowTex('rgb(255,240,200)');
  for(const c of World.cars){if(c.dead||c.sunk||!isOnScreen(c,4))continue;if(hypot(c.vx,c.vy)<.4&&!c.driver)continue;
   const R=1.7,fx=c.x+cos(c.a)*(c.d.len*.6+.7),fy=c.y+sin(c.a)*(c.d.len*.6+.7);
   g.globalAlpha=clamp(ph.n*.75,0,.6);g.drawImage(beam,fx-R,fy-R,R*2,R*2)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1},

 /* Markierungen: Ring in der Welt, sonst ein Pfeil am Rand des Sichtfelds */
 pings(){
  const P=Game.pings;if(!P||!P.length)return;
  const g=this.g,v=this.view,pulse=(World.t*1.6)%1;
  for(const q of P){
   if(abs(q.x-v.cx)>=v.hw-.4||abs(q.y-v.cy)>=v.hh-.4)continue;
   const col=(GANGS[q.team]||GANGS[CREW]).color;
   g.save();g.translate(q.x,q.y);g.globalAlpha=clamp(q.t/2,0,1);
   g.strokeStyle='#fdfbf1';g.lineWidth=.1;g.beginPath();g.arc(0,0,.35+pulse*.75,0,TAU);g.stroke();
   g.strokeStyle=col;g.lineWidth=.055;g.beginPath();g.arc(0,0,.35+pulse*.75,0,TAU);g.stroke();
   g.strokeStyle='#fdfbf1';g.lineWidth=.1;g.beginPath();g.moveTo(0,-.62);g.lineTo(0,-.14);g.moveTo(-.2,-.34);g.lineTo(0,-.14);g.lineTo(.2,-.34);g.stroke();
   g.strokeStyle=col;g.lineWidth=.045;g.beginPath();g.moveTo(0,-.62);g.lineTo(0,-.14);g.moveTo(-.2,-.34);g.lineTo(0,-.14);g.lineTo(.2,-.34);g.stroke();
   g.globalAlpha=1;g.restore()}
  /* Pfeile am Bildrand fuer alles, was gerade nicht zu sehen ist */
  g.setTransform(1,0,0,1,0,0);
  const cx=this.W/2,cy=this.H/2,m=max(34,this.W*.04),hw=cx-m,hh=cy-m;
  for(const q of P){
   if(abs(q.x-v.cx)<v.hw-.4&&abs(q.y-v.cy)<v.hh-.4)continue;
   const dx=(q.x-v.cx)*v.zoom,dy=(q.y-v.cy)*v.zoom;
   const k=min(hw/max(abs(dx),1e-6),hh/max(abs(dy),1e-6));
   const X=cx+dx*k,Y=cy+dy*k,a=atan2(dy,dx),col=(GANGS[q.team]||GANGS[CREW]).color;
   g.save();g.translate(X,Y);g.rotate(a);
   g.globalAlpha=clamp(q.t/2,0,1)*(.65+(1-pulse)*.35);
   g.fillStyle=col;g.strokeStyle='#fdfbf1';g.lineWidth=max(3,this.dpr*2.6);
   g.beginPath();g.moveTo(m*.6,0);g.lineTo(-m*.26,-m*.4);g.lineTo(-m*.06,0);g.lineTo(-m*.26,m*.4);g.closePath();g.fill();g.stroke();
   g.restore();g.globalAlpha=1}
  this.world()},

 frame(dt){
  if(FP.active()){this.camera(dt);FP.frame(dt);return}
  const g=this.g,t=World.t,fr=REDUCED?0:floor(t*6)%3;this.frameN++;
  for(let i=this.flips.length-1;i>=0;i--){const f=this.flips[i];f.t+=dt;const b=f.b;b.sweep=f.t*20;b.sweepFrom=f.from;if(b.sweep>60){delete b.sweep;this.flips.splice(i,1)}}
  this.camera(dt);this.ground(3);this.world();
  this.tags(t);Rennen.draw(this.g,t);this.props();this.cyphers(t);this.shops();this.phones(t);this.pickups(t);Street.draw(this.g,t);{const c=this.g.canvas,z=this.view.zoom;Ampel.draw(this.g,(c.width/2-this.ox)/z,(c.height/2-this.oy)/z,c.width/z/2,c.height/z/2)}if(Karte.sicht){const c=this.g.canvas,z=this.view.zoom;Karte.zeig(this.g,(c.width/2-this.ox)/z,(c.height/2-this.oy)/z,c.width/z/2+1,c.height/z/2+1);{const X=(c.width/2-this.ox)/z,Y=(c.height/2-this.oy)/z,rx=c.width/z/2,ry=c.height/z/2;Verkehr.zeig(this.g,X-rx,Y-ry,X+rx,Y+ry)}}
  /* Tote zuerst, Autos, Lebende */
  for(const p of World.peds)if(p.dead&&isOnScreen(p,1))this.ped(p,t);
  for(const c of World.cars)if(!c.sunk&&c.z<.04&&isOnScreen(c,3))this.car(c,fr);
  for(const p of World.peds)if(p.state==='knock'&&!p.dead&&isOnScreen(p,1))this.ped(p,t);
  this.fx0();
  this.buildings();this.neonWalls();this.world();this.shots();
  for(const c of World.cars){if(!isOnScreen(c,3))continue;if(Stadt3D.auto3d(c)){if(c.mark||c.bomb)this.car3dMark(c)}else if(c.z>=.04)this.car(c,fr)}
  this.fx();Street.drawTop(this.g,t);Heist.draw(this.g,t);Rennen.drawTop(this.g,t);this.markers(t);this.nightPass();this.world();this.aimLine();this.pings();this.world();
  if(Rennen.on)Rennen.hud(this.g,this.W,this.H);
  this.words();if(Net.on)Net.drawNames(g);
  if(Game.hurtFlash>0){g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(209,47,43,${Game.hurtFlash*.5})`;g.fillRect(0,0,this.W,this.H)}},
 fx0(){}
};
function cover(L,z,ox,v){return v.cx-v.hw<2}
Game.hint=function(){
 if(this.attract||M.cur||!this.player)return null;
 if(Jobs.job)return Jobs.target();
 if(this.war&&this.war.phase==='tag')return this.war.b.tag;
 if(this.raid)return{x:this.raid.b.tag.x,y:this.raid.b.tag.y};
 if(this.way){if(dist(this.way,this.focus())<3.5){this.way=null;return null}return this.way}
 if((this.stats.m||0)>0)return null;
 let b=null,bd=1e9;const f=this.focus();for(const ph of this.phones){if(ph.lvl)continue;const d=dist(ph,f);if(d<bd){bd=d;b=ph}}return b};
