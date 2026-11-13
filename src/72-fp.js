/* Ego-Sicht (Taste O): die Stadt aus Augenhöhe wie im alten Doom. Wände sind gemalte Fassaden, der Boden bleibt die Karte von oben */
/* Maße in Kacheln. Ein Stockwerk ist FP_FLOOR hoch, die Augen sitzen auf FP_EYE.
   Sichtweite (V50): Häuser und Bäume bis FP_FAR, gebackener Boden, Leute, Autos und Stadtmöbel bis FP_FOG1 (nah),
   dahinter liegt die ferne Bodenkarte (FP.far). Nebel von FP_FOG0 bis FP_FAR. Am Handy kürzer (FP_FARS). */
const FP_SMALL=typeof innerWidth!=='undefined'&&min(innerWidth,innerHeight)<700,FP_FAR=FP_SMALL?64:96;
const FP_FLOOR=.95,FP_EYE=.56,FP_FOG0=FP_SMALL?16:22,FP_FOG1=40,FP_VIEW=30,FP_OVR=24,FP_OVN=1024,FP_PED=.74;

/* ---------- Fassaden: ein Atlas mit 128-px-Feldern, je Hausstil 4 Erdgeschosse, 4 Obergeschosse, 1 Dachkante ---------- */
/* Farben und Motive sind ein erster Vorschlag und lassen sich je Stil hier ändern */
/* Gezeichnete Fassaden (art/fassade/out): je Hausstil ein Blatt 4 Felder x 2 Etagen, roh und eklig (_e).
   FPFAS_MAP sagt je Atlasfeld k (0-3 Erdgeschoss, 4-7 obere Etagen), woher es kommt: [Blatt r/e, Zeile, Spalte] */
const FPFAS_ST=['altbau_ocker','altbau_rot','altbau_mint','fachwerk','altbau_bogen','halle','container_blau','container_rost','china','villa','platte','glas'];
const FPFAS_DEF=[['r',1,0],['r',1,1],['r',1,2],['e',1,3],['r',0,0],['r',0,1],['r',0,2],['e',0,1]];
const FPFAS_MAP={6:[['r',0,0],['r',0,2],['r',1,1],['r',1,2]],7:[['r',0,1],['r',0,3],['r',1,0],['r',1,1]],
 9:[['r',1,3],['r',1,1],['r',1,0],['r',1,2],['r',0,0],['r',0,2],['r',0,1],['r',0,3]],
 10:[['r',1,1],['r',1,2],['r',1,0],['e',1,0],['r',0,0],['r',0,1],['r',0,2],['e',0,1]],
 11:[['r',1,0],['r',1,1],['r',1,2],['r',1,3],['r',0,0],['r',0,2],['r',0,1],['r',0,3]]};
const FPFAS={img:{},ready:false,
 load(){if(this.loaded||typeof FPFAS_SRC==='undefined')return;this.loaded=true;
  /* dazu die gezeichneten Ladenfronten (art/laden/out/front_*), sie kommen als eigene Felder in den Atlas */
  const src=Object.assign({},FPFAS_SRC);if(typeof LADEN_SRC!=='undefined')for(const k in LADEN_SRC)if(k.startsWith('front_'))src[k]=LADEN_SRC[k];
  const ks=Object.keys(src);let n=ks.length;if(!n)return;
  for(const k of ks){const i=new Image();i.onload=i.onerror=()=>{if(--n===0){this.ready=true;if(FP.ok)FP.refreshAtlas()}};imgLoad(i,src[k]);this.img[k]=i}},
 ok(i){return!!(i&&i.complete&&i.width)},
 /* gezeichnete Nachtfassung (<blatt>_n, fal: dasselbe Blatt nachts, ein Teil der Fenster warm erleuchtet) */
 /* Baukasten-Probe (V58): neue Fassaden mit Bild A als einziger Vorlage (tools/baukasten.py) statt der alten Blätter.
    Schalter FPFAS.probe (Werkbank F8). Ohne eigene Nachtfassung rechnet der Atlas die Nacht aus dem Tagbild. */
 probe:false,TAUSCH:{altbau_ocker:'kiez_ocker',altbau_rot:'kiez_backstein'},
 nm(s){const n=FPFAS_ST[s];return this.probe&&this.TAUSCH[n]&&this.ok(this.img[this.TAUSCH[n]])?this.TAUSCH[n]:n},
 srcN(s,k){const n=this.nm(s),m=(FPFAS_MAP[s]||FPFAS_DEF)[k];if(!m)return null;const R=this.img[n+'_n'],E=this.img[n+'_e_n'];if(!this.ok(R))return null;
  if(m[0]==='e'){if(this.ok(E))return[E,m[1],m[2]];if(!this.ok(this.img[n+'_e']))return[R,m[1],3];return null}return[R,m[1],m[2]]},
 src(s,k){const n=this.nm(s),R=this.img[n],E=this.img[n+'_e'];if(!this.ok(R))return null;const m=(FPFAS_MAP[s]||FPFAS_DEF)[k];if(!m)return null;
  if(m[0]==='e'){if(this.ok(E))return[E,m[1],m[2]];return[R,m[1],3]}return[R,m[1],m[2]]},
 /* Nacht: alles dunkel und bläulich, in beleuchteten Feldern glüht das Glas warm (dunkle Stellen im Fenster), Rahmen bleiben dunkel */
 night(gd,gn,x,y,C,s,k,r){const id=gd.getImageData(x,y,C,C),d=id.data,n=C*C;const hist=new Uint32Array(64);
  for(let i=0;i<n;i+=3){const p=i*4;hist[(d[p]+d[p+1]+d[p+2])/12|0]++}let acc=0,wall=0;for(let b=0;b<64;b++){acc+=hist[b];if(acc>n/3*.55){wall=b*4+2;break}}
  const shop=k===0&&s!==10&&s!==11,ind=s===5||s===6||s===7,p=ind?(s===5?.25:0):s===11?.75:shop?.85:(k===1||(s===9&&k===1))?.15:.4,lit=r()<p,glas=s===11,warm=[235,(165+r()*30)|0,(80+r()*35)|0];
  const m0=C*.05,m1=C*.95,thr=wall*.66,M=new Uint8Array(n);
  if(lit)for(let yy=0;yy<C;yy++)for(let xx=0;xx<C;xx++){const p4=(yy*C+xx)*4,R=d[p4],G=d[p4+1],B=d[p4+2],L=(R+G+B)/3;
   M[yy*C+xx]=xx>m0&&xx<m1&&yy>m0&&yy<C*(k<4?.98:.94)&&(glas?(B>R+18&&L<235):(L<thr&&L>14))?1:0}
  /* nur dichte Glasflächen leuchten, dünne Striche (Stuck, Umrisse) nicht: Dichte im Fenster per Summentabelle */
  const S=new Uint32Array((C+1)*(C+1)),rr=max(3,C/36|0);if(lit)for(let yy=0;yy<C;yy++){let row=0;for(let xx=0;xx<C;xx++){row+=M[yy*C+xx];S[(yy+1)*(C+1)+xx+1]=S[yy*(C+1)+xx+1]+row}}
  const dens=(xx,yy)=>{const x0=max(0,xx-rr),y0=max(0,yy-rr),x1=min(C,xx+rr+1),y1=min(C,yy+rr+1);return(S[y1*(C+1)+x1]-S[y0*(C+1)+x1]-S[y1*(C+1)+x0]+S[y0*(C+1)+x0])/((x1-x0)*(y1-y0))};
  for(let yy=0;yy<C;yy++)for(let xx=0;xx<C;xx++){const p4=(yy*C+xx)*4,R=d[p4],G=d[p4+1],B=d[p4+2],L=(R+G+B)/3;
   const g=lit&&dens(xx,yy)>.5;
   if(g){const f=.42+.5*min(1,L/max(1,thr));d[p4]=warm[0]*f;d[p4+1]=warm[1]*f;d[p4+2]=warm[2]*f}
   else{d[p4]=R*.3+10;d[p4+1]=G*.32+12;d[p4+2]=B*.42+22}}
  gn.putImageData(id,x,y)}
};
/* Läden als Gebäude: welche Hauswand gehört zu welchem Laden (die nächste Wand in gerader Linie vom Ladenfeld, höchstens 3 Felder) */
const LADEN_K=['bude','waffen','lack','presse','kopier','klinik','wache','bombe','autos','tuner','baumarkt'];
const FPSHOP={L:null,n:-1,map:new Map(),
 key(d,along,line){return(d*8192+line)*8192+along},
 build(){const L=World.L,sh=Game.shops||[];this.L=L;this.n=sh.length;this.map.clear();if(!L)return;
  for(const s of sh){const j=LADEN_K.indexOf(s.s);if(j<0)continue;const tx=floor(s.x),ty=floor(s.y);let best=null;
   for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]])for(let r=1;r<=3;r++){const t=L.get(tx+dx*r,ty+dy*r);if(t!==T.BUILD)continue;if(!best||r<best.r)best={r,bx:tx+dx*r,by:ty+dy*r,dx,dy};break}
   if(!best)continue;const{bx,by,dx,dy}=best,d=dy===1?0:dx===-1?1:dy===-1?2:3;
   const along=d===0||d===2?bx:by,line=d===0?by:d===2?by+1:d===1?bx+1:bx,k=this.key(d,along,line);if(!this.map.has(k))this.map.set(k,j)}},
 /* liegt an dieser Wandlinie (waagerecht/senkrecht) eine Ladenfront? Für Tags, die zwei Felder breit sind */
 onLine(hz,along,line){return hz?this.at(0,along,line)>=0||this.at(2,along,line)>=0:this.at(1,along,line)>=0||this.at(3,along,line)>=0},
 tagFree(hz,along,line,u){const o=u===2?1:-1;return!this.onLine(hz,along,line)&&!this.onLine(hz,along+o,line)},
 at(d,along,line){if(this.L!==World.L||this.n!==(Game.shops||[]).length)this.build();const j=this.map.get(this.key(d,along,line));return j===undefined?-1:j}};
const FPA={C:128,AW:2048,AH:1024,day:null,night:null,
 col:['#e9b77a','#e58e7a','#8fc2b3','#f3ead2','#d9b98a','#9aa7b0','#4f7fae','#c0603a','#f2dcc6','#fbf4e6','#cfccc3','#9fbdd3'],
 FENCE:108,SHOP:110,
 idx(s,k){return s*9+k},
 uv(i){const C=this.C,x=(i%16)*C,y=floor(i/16)*C;return[(x+1.5)/this.AW,(y+1.5)/this.AH,(x+C-1.5)/this.AW,(y+C-1.5)/this.AH]},
 build(){if(this.day)return;this.withImg=FPFAS.ready;
  /* große Bildschirme: doppelte Auflösung für die gezeichneten Fassaden */
  const big=FPFAS.ready&&min(innerWidth,innerHeight)>=700;this.C=big?256:128;this.AW=this.C*16;this.AH=this.C*8;const C=this.C,sc=C/128;
  this.day=mk(this.AW,this.AH);this.night=mk(this.AW,this.AH);
  const gd=this.day.getContext('2d',{willReadFrequently:true}),gn=this.night.getContext('2d');
  for(let s=0;s<12;s++)for(let k=0;k<9;k++){const i=this.idx(s,k),x=(i%16)*C,y=floor(i/16)*C,src=k<8&&FPFAS.src(s,k),r=RNG(s*977+k*131+7);
   if(src){const[im,row,col]=src,cw=im.width/4,ch=im.height/2;gd.drawImage(im,col*cw,row*ch,cw,ch,x,y,C,C);
    gd.save();gd.translate(x,y);gd.scale(sc,sc);FPD.g=gd;FPD.karo(.13);gd.restore();
    const sn=FPFAS.srcN(s,k);if(sn){const[im2,row2,col2]=sn,cw2=im2.width/4,ch2=im2.height/2;gn.drawImage(im2,col2*cw2,row2*ch2,cw2,ch2,x,y,C,C);gn.save();gn.translate(x,y);gn.scale(sc,sc);FPD.g=gn;FPD.karo(.06);gn.restore()}
    else FPFAS.night(gd,gn,x,y,C,s,k,r);continue}
   for(const night of[false,true]){const g=night?gn:gd;g.save();g.translate(x,y);g.scale(sc,sc);g.beginPath();g.rect(0,0,128,128);g.clip();
    FPD.cell(g,s,k,night,RNG(s*977+k*131+7));g.restore()}}
  for(const night of[false,true]){const g=night?gn:gd,i=this.FENCE,x=(i%16)*C,y=floor(i/16)*C;g.save();g.translate(x,y);g.scale(sc,sc);FPD.fence(g,night,RNG(55));g.restore()}
  /* Ladenfronten: je Laden ein Feld (Erdgeschoss), Nacht gezeichnet (front_<laden>_n) oder errechnet */
  this.shopOK=false;if(this.withImg)LADEN_K.forEach((k,j)=>{const im=FPFAS.img['front_'+k];if(!FPFAS.ok(im))return;const i=this.SHOP+j,x=(i%16)*C,y=floor(i/16)*C;
   gd.drawImage(im,0,0,im.width,im.height,x,y,C,C);gd.save();gd.translate(x,y);gd.scale(sc,sc);FPD.g=gd;FPD.karo(.1);gd.restore();this.shopOK=true;
   const n=FPFAS.img['front_'+k+'_n'];if(FPFAS.ok(n)){gn.drawImage(n,0,0,n.width,n.height,x,y,C,C);gn.save();gn.translate(x,y);gn.scale(sc,sc);FPD.g=gn;FPD.karo(.05);gn.restore()}
   else FPFAS.night(gd,gn,x,y,C,0,0,RNG(j*31+5))});
  /* Leuchtbild für die Draufsicht: nur was nachts heller ist als die abgedunkelte Tagfassung (erleuchtete Fenster, Lampions) */
  if(this.withImg){try{const W=this.AW,H=this.AH,dd=gd.getImageData(0,0,W,H).data,nd=gn.getImageData(0,0,W,H),n=nd.data;
   for(let i=0;i<n.length;i+=4){const r=n[i]-dd[i]*.5,g2=n[i+1]-dd[i+1]*.5,b=n[i+2]-dd[i+2]*.55,m=max(r,g2,b);
    if(m<36){n[i]=n[i+1]=n[i+2]=0}else{const k=min(1,(m-36)/44);n[i]=max(0,r)*k*1.3;n[i+1]=max(0,g2)*k*1.3;n[i+2]=max(0,b)*k*1.3}n[i+3]=255}
   this.emit=mk(W,H);this.emit.getContext('2d').putImageData(nd,0,0)}catch(e){this.emit=null}}}
};
/* Zeichnen der Felder: Buntstift-Schraffur, wackelige Tusche, Karos wie auf dem Block */
const FPD={g:null,r:null,wins:[],night:false,
 cell(g,s,k,night,r){this.g=g;this.r=r;this.wins=[];this.night=night;
  const base=FPA.col[s];
  if(k===8){this.cornice(s,base);if(night)this.dark(.62);return}
  const ground=k<4,v=k%4;
  switch(s){
   case 3:this.fachwerk(base,ground,v);break;
   case 5:this.halle(base,ground,v);break;
   case 6:case 7:this.container(base,ground,v);break;
   case 8:this.china(base,ground,v);break;
   case 9:this.villa(base,ground,v);break;
   case 10:this.platte(base,ground,v);break;
   case 11:this.glas(base,ground,v);break;
   default:this.altbau(s,base,ground,v)}
  if(night)this.lights(s)},
 /* Putz mit zwei Lagen Schraffur, Papierkorn und den Karos */
 wall(col,{gap=6,ang=-.9,a=.32}={}){const g=this.g,r=this.r;g.fillStyle=col;g.fillRect(0,0,128,128);
  hatch(g,0,0,128,128,shade(col,.78),r,{gap,ang,alpha:a,lw:1.7,jit:1.6});
  hatch(g,0,0,128,128,shade(col,.9),r,{gap:gap*1.9,ang:ang+1.35,alpha:a*.55,lw:1.3,jit:2});
  for(let i=0;i<70;i++){g.fillStyle=r()<.5?'rgba(90,80,60,.07)':'rgba(255,255,255,.35)';g.fillRect(r()*128,r()*128,1+r()*2,1+r()*2)}},
 karo(a=.16){const g=this.g;g.strokeStyle=GRID;g.globalAlpha=a;g.lineWidth=1.4;g.beginPath();for(const q of[.7,64.5]){g.moveTo(q,0);g.lineTo(q,128);g.moveTo(0,q);g.lineTo(128,q)}g.stroke();g.globalAlpha=1},
 ink(lw=2.4,col=INK){const g=this.g;g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round'},
 line(x0,y0,x1,y1,lw=2.2,col=INK,amp=1.2){const g=this.g;this.ink(lw,col);g.beginPath();wline(g,x0,y0,x1,y1,this.r,amp);g.stroke()},
 box(x,y,w,h,col,{hat=.35,lw=2.2,ang=-.8,gap=5}={}){const g=this.g,r=this.r;g.fillStyle=col;g.fillRect(x,y,w,h);if(hat)hatch(g,x,y,w,h,shade(col,.7),r,{gap,ang,alpha:hat,lw:1.4,jit:1.2});
  if(lw){this.ink(lw);g.beginPath();wpoly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],r,1);g.stroke()}},
 /* Fenster: Glas mit Schraffur und Lichtstreif, Rahmen, Sprosse, Fensterbank */
 win(x,y,w,h,{glass='#a9cde6',arch=false,cross=true,sill=true,frame=INK,shop=false,lw=2.3}={}){const g=this.g,r=this.r;
  const path=()=>{g.beginPath();if(arch){const rr=w/2;g.moveTo(x,y+h);g.lineTo(x,y+rr);g.arc(x+rr,y+rr,rr,PI,0);g.lineTo(x+w,y+h);g.closePath()}else g.rect(x,y,w,h)};
  g.fillStyle='rgba(40,40,52,.2)';g.fillRect(x-3,y-3,w+6,h+6);
  g.fillStyle=glass;path();g.fill();g.save();path();g.clip();hatch(g,x,y,w,h,shade(glass,.66),r,{gap:5,ang:-.75,alpha:.5,lw:1.5,jit:1.3});
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=3;g.beginPath();g.moveTo(x+w*.15,y+h*.75);g.lineTo(x+w*.55,y+h*.12);g.stroke();g.restore();
  this.ink(lw,frame);path();g.stroke();
  if(cross){this.ink(1.7,frame);g.beginPath();g.moveTo(x+w/2,y+(arch?w*.2:0));g.lineTo(x+w/2,y+h);g.moveTo(x,y+h*.42);g.lineTo(x+w,y+h*.42);g.stroke()}
  if(sill){this.box(x-5,y+h,w+10,5,'#e9e4d6',{hat:0,lw:1.6})}
  this.wins.push({x,y,w,h,arch,shop})},
 /* Bunte Throw-ups ohne Buchstaben: dicke Blasen mit Umriss */
 bubbles(x,y,w,h,n=3){const g=this.g,r=this.r,C=['#e81f18','#ffd21f','#0f6ae0','#0b9b4c','#ff8400','#8f2ee8','#ff5fa2','#21c7c7'],c1=C[floor(r()*C.length)],c2=C[floor(r()*C.length)];
  const blobs=[];for(let i=0;i<n;i++)blobs.push([x+w*(i+.5)/n+(r()-.5)*8,y+h*.5+(r()-.5)*h*.3,h*.32+r()*h*.16]);
  this.ink(7);for(const b of blobs){g.beginPath();g.arc(b[0],b[1],b[2],0,TAU);g.stroke()}
  g.fillStyle=c1;for(const b of blobs){g.beginPath();g.arc(b[0],b[1],b[2],0,TAU);g.fill()}
  g.save();g.beginPath();for(const b of blobs){g.moveTo(b[0]+b[2],b[1]);g.arc(b[0],b[1],b[2],0,TAU)}g.clip();hatch(g,x-10,y-10,w+20,h+20,c2,r,{gap:4,ang:.6,alpha:.55,lw:2,jit:1});g.restore();
  g.fillStyle='#fff';for(const b of blobs){g.beginPath();g.arc(b[0]-b[2]*.35,b[1]-b[2]*.35,b[2]*.18,0,TAU);g.fill()}},
 tagScribble(x,y,col){const g=this.g,r=this.r;this.ink(2.6,col);g.beginPath();let px=x,py=y;g.moveTo(px,py);for(let i=0;i<7;i++){px+=4+r()*6;py=y+(r()-.5)*12;g.quadraticCurveTo(px-3,py-9*(i%2?1:-1),px,py)}g.stroke()},
 cracks(){const g=this.g,r=this.r;this.ink(1.2,'rgba(40,40,46,.55)');g.beginPath();for(let k=0;k<2;k++){let x=r()*128,y=r()*128;g.moveTo(x,y);for(let i=0;i<5;i++){x+=(r()-.5)*22;y+=6+r()*12;g.lineTo(x,y)}}g.stroke()},
 plinth(col,y0=108){this.box(-2,y0,132,130-y0,shade(col,.72),{hat:.45,lw:0,ang:.7,gap:4});this.line(0,y0,128,y0,2)},
 awning(y,h,c1,c2){const g=this.g;for(let i=0;i<8;i++){g.fillStyle=i%2?c1:c2;g.beginPath();g.moveTo(i*16,y);g.lineTo(i*16+16,y);g.lineTo(i*16+16,y+h);g.quadraticCurveTo(i*16+8,y+h+6,i*16,y+h);g.closePath();g.fill()}
  hatch(g,0,y,128,h+5,'rgba(30,30,40,.6)',this.r,{gap:6,ang:-.6,alpha:.25,lw:1.3});this.line(0,y,128,y,2.4);
  this.ink(2);g.beginPath();for(let i=0;i<8;i++){g.moveTo(i*16+16,y+h);g.quadraticCurveTo(i*16+8,y+h+6,i*16,y+h)}g.stroke()},
 shopWindow(x,y,w,h){const g=this.g,r=this.r;this.win(x,y,w,h,{glass:'#cfe4ef',cross:false,sill:false,shop:true,lw:3});
  /* Ware im Fenster: ein paar Kritzel */
  const C=['#e81f18','#ffd21f','#0f6ae0','#0b9b4c','#ff8400'];for(let i=0;i<5;i++){const bx=x+8+r()*(w-24),by=y+h-10-r()*h*.5,s=6+r()*8;g.fillStyle=C[floor(r()*C.length)];g.fillRect(bx,by,s,s*1.2);this.ink(1.4);g.strokeRect(bx,by,s,s*1.2)}
  this.line(x,y+h-6,x+w,y+h-6,1.6)},
 door(x,y,w,h,col,{arch=false,glass=true}={}){const g=this.g,r=this.r;g.fillStyle='rgba(40,40,52,.25)';g.fillRect(x-4,y-4,w+8,h+4);
  const path=()=>{g.beginPath();if(arch){const rr=w/2;g.moveTo(x,y+h);g.lineTo(x,y+rr);g.arc(x+rr,y+rr,rr,PI,0);g.lineTo(x+w,y+h)}else{g.moveTo(x,y+h);g.lineTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h)}};
  g.fillStyle=col;path();g.fill();g.save();path();g.clip();hatch(g,x,y,w,h,shade(col,.62),r,{gap:4.5,ang:1.2,alpha:.5,lw:1.5});g.restore();
  this.ink(2.4);path();g.stroke();
  if(glass){this.win(x+w*.2,y+(arch?w*.35:h*.12),w*.6,h*.3,{cross:false,sill:false,lw:1.6})}
  this.ink(1.6);g.beginPath();g.rect(x+w*.18,y+h*.52,w*.64,h*.36);g.stroke();
  g.fillStyle='#e0b020';g.beginPath();g.arc(x+w*.8,y+h*.5,2.6,0,TAU);g.fill()},
 /* --- Altbau / Mietshaus (Stile 0, 1, 2 und Sandstein 4) --- */
 altbau(s,col,ground,v){const g=this.g,r=this.r,arch=s===4,trim=shade(col,1.12);
  this.wall(col);this.karo();
  if(ground){
   if(v===0){this.awning(30,16,pick2(r,['#e81f18','#0b9b4c','#0f6ae0','#ff8400']),'#fdfbf1');this.shopWindow(10,54,108,52);this.plinth(col,110)}
   else if(v===1){this.door(40,44,48,84,pick2(r,['#7a4a2a','#2f5f8f','#2f6f3f','#8a2a2a']),{arch});this.box(32,120,64,8,'#bdb7a8',{hat:.3,lw:1.6})}
   else if(v===2){this.plinth(col,98);this.win(40,26,48,58,{arch})}
   else{this.box(6,36,116,92,'#9aa0a6',{hat:.25,lw:2.4,ang:0,gap:6});this.ink(1.4,'rgba(30,30,36,.6)');g.beginPath();for(let y=44;y<128;y+=8){g.moveTo(8,y);g.lineTo(120,y)}g.stroke();this.bubbles(14,52,100,58,3)}
   return}
  /* Fries über dem Fenster, dann das Fenster selbst */
  this.box(-2,4,132,8,trim,{hat:.2,lw:1.4});
  if(v===2){this.win(40,20,48,82,{arch});this.ink(2.4);g.beginPath();this.box(16,84,96,6,'#bdb7a8',{hat:.2,lw:2});for(let x=20;x<=108;x+=8){g.moveTo(x,90);g.lineTo(x,116)}g.moveTo(16,116);g.lineTo(112,116);this.ink(2.2);g.stroke();return}
  this.win(40,24,48,68,{arch});
  if(!arch){this.ink(2);g.beginPath();g.moveTo(34,22);g.lineTo(64,14);g.lineTo(94,22);g.stroke()}
  if(v===1){g.fillStyle='#6b4a2a';g.fillRect(36,97,56,9);for(let i=0;i<9;i++){g.fillStyle=r()<.6?'#3f8f3a':'#e81f18';g.beginPath();g.arc(38+i*6.5,96-r()*4,3.5+r()*2,0,TAU);g.fill()}this.ink(1.6);g.strokeRect(36,97,56,9)}
  if(v===3){this.cracks();const w=this.wins[this.wins.length-1];this.box(w.x+2,w.y+w.h*.3,w.w-4,w.h*.5,'#b98a52',{hat:.4,lw:2,ang:0,gap:5});this.line(w.x+4,w.y+w.h*.32,w.x+w.w-4,w.y+w.h*.78,2);this.tagScribble(10,112,pick2(r,['#e81f18','#0f6ae0','#21c7c7']))}},
 /* --- Fachwerk der Altstadt (Stil 3) --- */
 fachwerk(col,ground,v){const g=this.g,r=this.r,beam='#6e4a2c';this.wall(col,{a:.22});this.karo(.12);
  const bm=(x0,y0,x1,y1)=>{this.ink(9,beam);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();this.ink(1.2,'rgba(30,20,10,.5)');g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
  bm(2,0,2,128);bm(126,0,126,128);bm(0,6,128,6);bm(0,122,128,122);
  if(ground){
   if(v===0){this.shopWindow(16,44,96,56);this.box(18,22,92,16,'#2f5f3f',{hat:.3,lw:2})}
   else if(v===1){this.door(42,40,44,82,'#7a4a2a',{arch:true})}
   else if(v===2){this.win(40,34,48,52,{frame:beam})}
   else{bm(2,20,60,122);this.win(70,36,40,48,{frame:beam});this.tagScribble(14,104,'#e81f18')}
   return}
  if(v===1||v===3){bm(6,10,42,118);bm(122,10,86,118)}
  this.win(42,30,44,56,{frame:beam});
  if(v!==2){this.box(26,30,14,56,'#3f7f4f',{hat:.35,lw:1.8,ang:0,gap:4});this.box(88,30,14,56,'#3f7f4f',{hat:.35,lw:1.8,ang:0,gap:4})}
  if(v===3)this.cracks()},
 /* --- Wellblechhalle am Hafen und im Industriegebiet (Stil 5) --- */
 ribs(col,x0=0,x1=128,y0=0,y1=128){const g=this.g;g.fillStyle=col;g.fillRect(x0,y0,x1-x0,y1-y0);hatch(g,x0,y0,x1-x0,y1-y0,shade(col,.75),this.r,{gap:7,ang:-.9,alpha:.25,lw:1.5});
  for(let x=x0+4;x<x1;x+=8){g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke();g.strokeStyle='rgba(30,30,40,.42)';g.lineWidth=1.4;g.beginPath();g.moveTo(x+3,y0);g.lineTo(x+3,y1);g.stroke()}},
 rust(){const g=this.g,r=this.r;for(let i=0;i<4;i++){const x=r()*120,y=r()*60;g.fillStyle='rgba(170,90,40,.35)';g.beginPath();g.ellipse(x,y,5+r()*6,14+r()*30,0,0,TAU);g.fill()}},
 halle(col,ground,v){const g=this.g,r=this.r;this.ribs(col);this.karo(.1);
  if(ground){
   if(v===0){this.box(10,30,108,98,'#c8ccd0',{hat:.2,lw:2.6,ang:0});this.ink(1.5,'rgba(30,30,36,.55)');g.beginPath();for(let y=38;y<128;y+=7){g.moveTo(12,y);g.lineTo(116,y)}g.stroke();this.box(10,22,108,9,'#e8b020',{hat:.3,lw:2});this.ink(4,INK);g.beginPath();for(let x=14;x<118;x+=14){g.moveTo(x,22);g.lineTo(x+7,31)}g.stroke()}
   else if(v===1){this.door(46,52,36,76,'#5a6a7a',{glass:false})}
   else if(v===2){this.rust()}
   else{this.rust();this.bubbles(10,58,108,54,3)}
   return}
  if(v===0){this.box(-2,10,132,26,'#a9c2d4',{hat:.4,lw:2.2});this.ink(1.8);g.beginPath();for(let x=16;x<128;x+=24){g.moveTo(x,10);g.lineTo(x,36)}g.stroke();this.wins.push({x:0,y:10,w:128,h:26})}
  else if(v===2){this.box(44,40,40,30,'#7d868e',{hat:0,lw:2});this.ink(1.6);g.beginPath();for(let y=46;y<70;y+=5){g.moveTo(46,y);g.lineTo(82,y)}g.stroke()}
  else if(v===3){this.rust();this.tagScribble(16,90,'#ff8400')}},
 /* --- Container (Stile 6 und 7) --- */
 container(col,ground,v){const g=this.g;this.ribs(col);this.box(-2,-2,132,10,shade(col,.7),{hat:0,lw:2});this.box(-2,120,132,10,shade(col,.7),{hat:0,lw:2});
  if(v===1||v===3){this.ink(3);g.beginPath();for(const x of[30,52,76,98]){g.moveTo(x,10);g.lineTo(x,120)}g.stroke();this.ink(2);g.beginPath();g.moveTo(64,10);g.lineTo(64,120);g.stroke()}
  if(v===2)this.rust();if(v===3)this.tagScribble(20,70,'#ffd21f')},
 /* --- Chinatown (Stil 8): helle Wände, rote Rahmen, Lampions --- */
 lantern(x,y){const g=this.g;this.line(x,0,x,y-10,1.4);g.fillStyle='#e8352a';g.beginPath();g.ellipse(x,y,10,13,0,0,TAU);g.fill();hatch(g,x-10,y-13,20,26,'#9b1c14',this.r,{gap:3,ang:0,alpha:.5,lw:1.2});this.ink(1.8);g.beginPath();g.ellipse(x,y,10,13,0,0,TAU);g.stroke();
  g.fillStyle='#ffd21f';g.fillRect(x-5,y-15,10,3);g.fillRect(x-5,y+12,10,3);this.wins.push({x:x-8,y:y-10,w:16,h:20,lamp:true})},
 china(col,ground,v){const g=this.g,r=this.r,red='#c8352a';this.wall(col);this.karo();
  if(ground){
   if(v===0){g.fillStyle='#2f8a5a';g.beginPath();g.moveTo(-4,40);g.quadraticCurveTo(64,30,132,40);g.lineTo(132,26);g.quadraticCurveTo(64,16,-4,26);g.closePath();g.fill();hatch(g,0,16,128,26,'#1d5a3a',r,{gap:4,ang:0,alpha:.6,lw:1.6});this.line(-4,40,132,40,2.4);
    this.box(30,4,68,16,red,{hat:.3,lw:2});this.ink(2,'#ffd21f');g.beginPath();for(let i=0;i<3;i++){g.moveTo(40+i*18,8);g.lineTo(46+i*18,16);g.moveTo(46+i*18,8);g.lineTo(40+i*18,16)}g.stroke();
    this.shopWindow(12,50,104,56);this.plinth(col,112)}
   else if(v===1){this.door(42,44,44,84,red,{glass:false});this.box(36,36,56,8,'#ffd21f',{hat:.2,lw:1.6})}
   else if(v===2){this.win(36,30,56,52,{frame:red});this.lantern(100,48)}
   else{this.box(6,40,116,88,'#8f969c',{hat:.25,lw:2.4,ang:0});this.ink(1.4,'rgba(30,30,36,.6)');g.beginPath();for(let y=48;y<128;y+=8){g.moveTo(8,y);g.lineTo(120,y)}g.stroke();this.bubbles(16,60,96,50,2)}
   return}
  this.box(-2,2,132,7,red,{hat:.2,lw:1.6});
  this.win(36,22,56,62,{frame:red});this.ink(1.4,red);g.beginPath();for(let x=50;x<92;x+=14){g.moveTo(x,22);g.lineTo(x,84)}for(let y=36;y<84;y+=14){g.moveTo(36,y);g.lineTo(92,y)}g.stroke();
  if(v===1)this.lantern(18,52);
  if(v===2){this.ink(2.4,red);g.beginPath();g.moveTo(20,96);g.lineTo(108,96);for(let x=24;x<108;x+=10){g.moveTo(x,96);g.lineTo(x,118)}g.moveTo(20,118);g.lineTo(108,118);g.stroke()}
  if(v===3){this.box(78,92,34,22,'#d8d8d0',{hat:.3,lw:2});this.ink(1.4);g.beginPath();for(let x=82;x<110;x+=4){g.moveTo(x,95);g.lineTo(x,111)}g.stroke();this.cracks()}},
 /* --- Villa (Stil 9): hell, große Fenster, grüne Läden --- */
 villa(col,ground,v){const g=this.g;this.wall(col,{a:.18});this.karo(.12);const sh='#5a8a5a';
  if(ground){
   if(v===1){this.box(20,30,10,98,'#f4f0e6',{hat:.2,lw:2});this.box(98,30,10,98,'#f4f0e6',{hat:.2,lw:2});this.door(40,46,48,82,'#f4f0e6',{arch:true})}
   else if(v===2){this.box(12,40,104,88,'#e4e0d4',{hat:.3,lw:2.4,ang:0});this.ink(1.4,'rgba(30,30,36,.5)');g.beginPath();for(let y=50;y<128;y+=11){g.moveTo(14,y);g.lineTo(114,y)}g.stroke()}
   else{this.win(24,30,80,70,{cross:true});this.plinth(col,114)}
   return}
  this.box(-2,4,132,6,'#ffffff',{hat:.1,lw:1.4});
  this.win(36,22,56,72);this.box(18,22,16,72,sh,{hat:.35,lw:1.8,ang:0,gap:4});this.box(94,22,16,72,sh,{hat:.35,lw:1.8,ang:0,gap:4});
  if(v===1||v===2){this.ink(2.4);g.beginPath();g.moveTo(14,104);g.lineTo(114,104);for(let x=18;x<114;x+=7){g.moveTo(x,104);g.lineTo(x,124)}g.moveTo(14,124);g.lineTo(114,124);g.stroke()}},
 /* --- Plattenbau (Stil 10): Betonplatten mit Fugen, bunte Loggien, Schüsseln --- */
 platte(col,ground,v){const g=this.g,r=this.r;this.wall(col,{gap:7,a:.26});this.karo(.12);
  this.ink(2,'rgba(40,40,46,.6)');g.beginPath();g.moveTo(1,0);g.lineTo(1,128);g.moveTo(0,1);g.lineTo(128,1);g.moveTo(0,127);g.lineTo(128,127);g.stroke();
  if(ground){
   if(v===0){this.box(-2,30,132,10,'#8a8f96',{hat:.2,lw:2});this.door(44,46,40,82,'#5a7a9a');this.box(92,62,22,30,'#c9c3b2',{hat:.3,lw:1.8})}
   else if(v===1){this.win(36,40,56,30,{cross:true})}
   else if(v===2){this.win(36,40,56,30);this.tagScribble(12,104,'#0f6ae0');this.tagScribble(64,112,'#e81f18')}
   else{this.bubbles(6,46,116,60,3);this.cracks()}
   return}
  if(v===1){const lc=pick2(r,['#e8a33d','#6aa7d9','#d9635c','#7fc29b','#c47fd6']);this.win(34,18,60,46);this.box(10,70,108,44,lc,{hat:.45,lw:2.4,ang:-.4})}
  else{this.win(34,34,60,40);
   if(v===2){g.fillStyle='#e6e6e0';g.beginPath();g.ellipse(104,86,13,16,-.4,0,TAU);g.fill();this.ink(2);g.stroke();this.line(104,86,96,100,1.6)}
   if(v===3){this.cracks();g.fillStyle='rgba(60,60,60,.22)';g.fillRect(40,78,8,40);this.tagScribble(16,108,'#8f2ee8')}}},
 /* --- Glashochhaus (Stil 11) --- */
 glas(col,ground,v){const g=this.g,r=this.r,gl=v%2?'#86b0d4':'#7fa8cc';
  g.fillStyle=gl;g.fillRect(0,0,128,128);hatch(g,0,0,128,128,shade(gl,.72),r,{gap:5,ang:-.7,alpha:.45,lw:1.5});
  g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=5;g.beginPath();g.moveTo(10+r()*30,128);g.lineTo(70+r()*30,0);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(40+r()*30,128);g.lineTo(100+r()*20,0);g.stroke();
  if(ground){this.box(-2,-2,132,14,'#8b99a6',{hat:.2,lw:2});this.ink(3,'#3c4652');g.beginPath();g.moveTo(1,12);g.lineTo(1,128);g.moveTo(64,12);g.lineTo(64,128);g.moveTo(127,12);g.lineTo(127,128);g.stroke();
   if(v===1){this.ink(3,'#3c4652');g.beginPath();g.moveTo(40,128);g.lineTo(40,50);g.lineTo(88,50);g.lineTo(88,128);g.stroke();this.ink(2,'#e0b020');g.beginPath();g.moveTo(58,90);g.lineTo(58,104);g.moveTo(70,90);g.lineTo(70,104);g.stroke()}
   this.wins.push({x:0,y:12,w:128,h:116,shop:true});return}
  this.box(-2,96,132,32,'#56636f',{hat:.35,lw:2,ang:0,gap:4});
  this.ink(3,'#3c4652');g.beginPath();g.moveTo(1,0);g.lineTo(1,128);g.moveTo(64,0);g.lineTo(64,96);g.moveTo(127,0);g.lineTo(127,128);g.stroke();
  this.wins.push({x:2,y:0,w:61,h:96,office:true});this.wins.push({x:65,y:0,w:61,h:96,office:true})},
 /* --- Dachkante: dunkles Gesims mit Tusche --- */
 cornice(s,col){const g=this.g,c=s===11?'#56636f':s===5||s===6||s===7?shade(col,.7):s===10?'#a9a59a':shade(col,.82);
  this.box(-2,-2,132,132,c,{hat:.45,lw:0,ang:0,gap:5});this.line(0,10,128,10,3);this.line(0,118,128,118,3);
  if(s<5||s===8||s===9){this.ink(1.8);g.beginPath();for(let x=4;x<128;x+=12){g.rect(x,90,6,12)}g.stroke()}
  if(s===8){g.fillStyle='#c8352a';g.fillRect(0,40,128,24);hatch(g,0,40,128,24,'#7a1a12',this.r,{gap:4,ang:0,alpha:.5,lw:1.3})}},
 fence(g,night,r){this.g=g;this.r=r;this.ink(3,'#6b6f76');g.beginPath();g.moveTo(3,0);g.lineTo(3,128);g.moveTo(125,0);g.lineTo(125,128);g.moveTo(0,6);g.lineTo(128,6);g.stroke();
  this.ink(1.4,'#8a8f96');g.beginPath();for(let k=-128;k<128;k+=14){g.moveTo(k,128);g.lineTo(k+128,0);g.moveTo(k,0);g.lineTo(k+128,128)}g.stroke();
  if(night){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(16,20,44,.6)';g.fillRect(0,0,128,128);g.globalCompositeOperation='source-over'}},
 dark(a){const g=this.g;g.fillStyle=`rgba(16,20,44,${a})`;g.fillRect(-2,-2,132,132)},
 /* Nachts: Wand dunkel, ein Teil der Fenster leuchtet warm, Läden und Büros heller */
 lights(s){const g=this.g,r=this.r;this.dark(.7);
  for(const w of this.wins){const on=w.shop||w.lamp?true:w.office?r()<.7:r()<.42;if(!on){g.fillStyle='rgba(120,140,200,.12)';g.fillRect(w.x+2,w.y+2,w.w-4,w.h*.4);continue}
   const c=w.lamp?'#ff5a3a':w.office?(r()<.5?'#dfefff':'#fff1c4'):w.shop?'#fff2b8':'#ffd27a';
   g.save();g.beginPath();if(w.arch){const rr=w.w/2;g.moveTo(w.x,w.y+w.h);g.lineTo(w.x,w.y+rr);g.arc(w.x+rr,w.y+rr,rr,PI,0);g.lineTo(w.x+w.w,w.y+w.h);g.closePath()}else g.rect(w.x,w.y,w.w,w.h);
   g.fillStyle=c;g.fill();g.clip();hatch(g,w.x,w.y,w.w,w.h,w.lamp?'#c8352a':'#ffb84a',r,{gap:5,ang:-.8,alpha:.45,lw:1.6});
   if(w.office){this.ink(1.4,'rgba(60,70,90,.5)');g.beginPath();for(let x=w.x+10;x<w.x+w.w;x+=15){g.moveTo(x,w.y);g.lineTo(x,w.y+w.h)}g.stroke()}
   else if(!w.lamp&&r()<.5){g.fillStyle='rgba(40,30,40,.55)';g.beginPath();g.arc(w.x+w.w*(.3+r()*.4),w.y+w.h*.75,w.w*.16,PI,0);g.fill()}
   g.restore();this.ink(w.shop?3:2,INK);g.beginPath();if(!w.arch)g.rect(w.x,w.y,w.w,w.h);g.stroke()}
  if(s===11){this.ink(3,'#141a26');g.beginPath();g.moveTo(1,0);g.lineTo(1,128);g.moveTo(127,0);g.lineTo(127,128);g.stroke()}}
};
function pick2(r,a){return a[floor(r()*a.length)]}

/* ---------- Bäume von der Seite, Partikel, weiße Fläche: ein kleiner Atlas ---------- */
/* Gezeichnete Stadtmöbel (art/moebel, fal, Buntstift wie die Bäume): ein Atlas, MOEBEL_META je Art [u0,v0,u1,v1,Breite/Höhe].
   In der Ego-Sicht stehen sie als aufgestellte Bilder; Höhe je Art in Feldern (eine Figur ist 0,74 hoch, ein Feld etwa 2,4 m). */
const FPPROP={img:null,loaded:false,
 H:{lamp:1.85,ampel:1.3,litfass:1.2,schild:1.0,feuertonne:.55,statue:1.05,basket:1.35,matratze:.78,parkuhr:.57,kiosk:1.05,imbiss:.95,mail:.57,hydrant:.33,haltestelle:1.05,
  stromkasten:.57,tonne:.53,reifen:.42,bin:.45,lampion:.42,rad:.43,saecke:.35,poller:.37,brunnen:.55,kubel:.42,container:.62,bench:.36,bake:.42,sofa:.38,wagen:.42,palette:.25,muell:.45,tische:.38},
 /* hängt an der Wand: über dem Boden */
 Z:{lampion:.62},
 load(){if(this.loaded||typeof MOEBEL_SRC==='undefined'||!MOEBEL_SRC.moebel)return;this.loaded=true;const i=new Image();imgLoad(i,MOEBEL_SRC.moebel);this.img=i},
 ok(){return!!(this.img&&this.img.complete&&this.img.width)},
 has(k){return this.ok()&&typeof MOEBEL_META!=='undefined'&&!!MOEBEL_META[k]&&!!this.H[k]}};
const FPM={cv:null,
 tree(i){return[i*128/512,0,(i+1)*128/512,256/512]},
 blob:[2/512,258/512,62/512,318/512],white:[82/512,274/512,86/512,278/512],smoke:[130/512,258/512,190/512,318/512],flame:[194/512,258/512,254/512,318/512],
 build(){if(this.cv)return this.cv;const B=FPFAS.img.baeume,big=FPFAS.ok(B),c=mk(big?1024:512,big?1024:512),g=c.getContext('2d');if(big)g.scale(2,2);
  const greens=['#57a33b','#3f8f3a','#7bb04a','#2f7d4f'];
  /* gezeichnete Bäume (art/baum): Zelle 128x256, waagerecht gestaucht, weil das Billboard breiter ist (1,55 x 2,2) */
  if(big)for(let i=0;i<4;i++){const cw=B.width/4,ch=B.height,dh=256,dw=cw*(dh/ch)*(128/256)/(1.55/2.2);g.drawImage(B,i*cw,0,cw,ch,i*128+(128-dw)/2,0,dw,dh)}
  else for(let i=0;i<4;i++){const r=RNG(300+i*17);g.save();g.translate(i*128,0);
   /* Stamm */
   g.fillStyle='#7a5432';g.beginPath();g.moveTo(56,256);g.lineTo(60,140);g.lineTo(68,140);g.lineTo(73,256);g.closePath();g.fill();hatch(g,54,140,22,116,'#4a321c',r,{gap:4,ang:1.3,alpha:.6,lw:1.4});
   g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();g.moveTo(56,256);g.lineTo(60,140);g.moveTo(73,256);g.lineTo(68,140);g.stroke();
   /* Krone aus Kreisen: erst der dicke Umriss, dann Grün darüber */
   const bl=[];const n=6+floor(r()*3);for(let k=0;k<n;k++){const a=k/n*TAU,rad=26+r()*16;bl.push([64+cos(a)*30*(.6+r()*.5),92+sin(a)*36*(.6+r()*.5),rad])}bl.push([64,90,38]);
   g.strokeStyle=INK;g.lineWidth=6;for(const b of bl){g.beginPath();g.arc(b[0],b[1],b[2],0,TAU);g.stroke()}
   g.fillStyle=greens[i];for(const b of bl){g.beginPath();g.arc(b[0],b[1],b[2],0,TAU);g.fill()}
   g.save();g.beginPath();for(const b of bl){g.moveTo(b[0]+b[2],b[1]);g.arc(b[0],b[1],b[2],0,TAU)}g.clip();hatch(g,0,20,128,150,shade(greens[i],.6),r,{gap:5,ang:-.8,alpha:.55,lw:1.8,jit:2});hatch(g,0,20,128,150,shade(greens[i],1.3),r,{gap:9,ang:.5,alpha:.3,lw:1.6});g.restore();
   g.restore()}
  /* weicher Fleck, Rauch, Flamme */
  const r=RNG(9);g.save();g.translate(32,288);for(let k=0;k<6;k++){g.fillStyle=`rgba(255,255,255,${.25})`;g.beginPath();g.arc((r()-.5)*10,(r()-.5)*10,16+r()*10,0,TAU);g.fill()}g.restore();
  g.fillStyle='#fff';g.fillRect(80,272,8,8);
  g.save();g.translate(160,288);g.fillStyle='rgba(235,235,235,.95)';g.strokeStyle='rgba(60,60,70,.8)';g.lineWidth=2;for(let k=0;k<5;k++){g.beginPath();g.arc((r()-.5)*22,(r()-.5)*18,10+r()*7,0,TAU);g.fill();g.stroke()}g.restore();
  g.save();g.translate(224,288);g.fillStyle='#ff8400';g.beginPath();for(let k=0;k<12;k++){const a=k/12*TAU,rr=k%2?13:27;g.lineTo(cos(a)*rr,sin(a)*rr)}g.closePath();g.fill();g.fillStyle='#ffd21f';g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.restore();
  return this.cv=c}
};

/* ---------- Autos als bemalte Papierkisten: Seiten, Front und Heck gemalt, oben das Bild von oben ---------- */
/* bh: Oberkante Karosserie, ch: Dach, eye: Augenhöhe am Steuer, tall: nur eine hohe Kiste */
function fpCarDim(st){switch(st){
 case'sport':return{bh:.2,ch:.36,eye:.31};case'small':return{bh:.22,ch:.4,eye:.34};
 case'van':case'eis':case'sani':return{bh:.56,ch:.56,eye:.44,tall:true};
 case'bus':case'truck':return{bh:.8,ch:.8,eye:.6,tall:true};
 case'tank':return{bh:.32,ch:.5,eye:.46};case'moped':return{bh:.3,ch:.3,eye:.56,moped:true};
 default:return{bh:.24,ch:.42,eye:.36}}}
const FPCAR={cache:new Map(),
 tex(c){const key=c.type+'|'+c.color+'|'+(c.pat||'')+'|'+(c.rim||'');let cv=this.cache.get(key);if(cv)return cv;
  if(this.cache.size>60)this.cache.delete(this.cache.keys().next().value);
  cv=mk(512,256);const g=cv.getContext('2d'),r=RNG(key.length*131+7),d=c.d,D=fpCarDim(d.style),col=c.color||'#9aa0a6';
  const paint=(x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);hatch(g,x,y,w,h,shade(col,.68),r,{gap:5,ang:-.8,alpha:.45,lw:1.6,jit:1.3})};
  const glass=(x,y,w,h)=>{g.fillStyle='#8fb4cc';g.fillRect(x,y,w,h);hatch(g,x,y,w,h,'#4f6f86',r,{gap:4,ang:-.7,alpha:.5,lw:1.3});g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;g.beginPath();g.moveTo(x+w*.2,y+h*.9);g.lineTo(x+w*.45,y+h*.1);g.stroke();g.strokeStyle=INK;g.lineWidth=2.2;g.strokeRect(x,y,w,h)};
  const wheel=(x,y,rad)=>{g.fillStyle='#26262a';g.beginPath();g.arc(x,y,rad,0,TAU);g.fill();g.fillStyle=c.rim==='gold'?'#e0b020':c.rim==='chrom'?'#e8eef2':'#9aa0a6';g.beginPath();g.arc(x,y,rad*.45,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(x,y,rad,0,TAU);g.stroke()};
  const outline=(x,y,w,h)=>{g.strokeStyle=INK;g.lineWidth=2.6;g.lineJoin='round';g.beginPath();wpoly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],r,1);g.stroke()};
  if(D.tall){
   /* Seite: Aufbau ganz, Fensterband oben, Räder unten */
   paint(4,4,248,104);g.fillStyle='rgba(30,30,40,.5)';g.fillRect(4,96,248,12);
   glass(150,14,92,36);if(d.style!=='truck')glass(60,14,82,36);else{g.fillStyle=shade(col,.85);g.fillRect(8,10,130,80);g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(8,10,130,80)}
   if(d.style==='eis'){g.fillStyle='#ff9ac2';g.fillRect(20,60,100,22);g.strokeStyle=INK;g.strokeRect(20,60,100,22)}
   if(d.style==='sani'){g.fillStyle='#e81f18';g.fillRect(90,58,40,12);g.fillRect(104,44,12,40)}
   outline(4,4,248,104);wheel(48,112,15);wheel(204,112,15);
   /* Front und Heck */
   paint(4,132,120,120);glass(14,140,100,52);g.fillStyle='#ffe066';g.fillRect(12,214,22,14);g.fillRect(94,214,22,14);g.fillStyle='#26262a';g.fillRect(4,236,120,16);outline(4,132,120,120);
   paint(132,132,120,120);g.fillStyle='#d12f2b';g.fillRect(140,214,20,14);g.fillRect(224,214,20,14);g.fillStyle='#26262a';g.fillRect(132,236,120,16);g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(192,140);g.lineTo(192,232);g.stroke();outline(132,132,120,120)}
  else{
   /* Seite unten: Karosserie mit Radläufen, oben: Kabine mit Fenstern zwischen u .18 und .74 */
   paint(4,70,248,42);g.fillStyle='rgba(30,30,40,.45)';g.fillRect(4,104,248,8);
   g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.moveTo(10,80);g.lineTo(246,80);g.stroke();
   outline(4,70,248,42);
   if(!D.moped){wheel(46,112,16);wheel(200,112,16)}else{wheel(40,112,15);wheel(216,112,15)}
   paint(44,6,148,58);glass(56,14,58,40);glass(124,14,58,40);outline(44,6,148,58);
   /* Front */
   paint(4,132,120,56);g.fillStyle='#ffe066';g.fillRect(12,146,22,14);g.fillRect(94,146,22,14);g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(12,146,22,14);g.strokeRect(94,146,22,14);
   g.fillStyle='#3a3b40';g.fillRect(42,148,44,12);g.fillStyle='#26262a';g.fillRect(4,172,120,16);outline(4,132,120,56);
   /* Heck */
   paint(132,132,120,56);g.fillStyle='#d12f2b';g.fillRect(140,146,20,12);g.fillRect(224,146,20,12);g.fillStyle='#f4f1e8';g.fillRect(176,150,32,10);g.fillStyle='#26262a';g.fillRect(132,172,120,16);outline(132,132,120,56);
   /* Scheiben vorn und hinten */
   paint(4,196,120,56);glass(12,202,104,44);paint(132,196,120,56);glass(140,204,104,40)}
  /* Oben: das gleiche Bild wie in der Draufsicht */
  const s=carSprite(c,0),sw=s.width,sh=s.height;g.drawImage(s,10,10,sw-20,sh-20,256,0,256,128);
  this.cache.set(key,cv);return cv}
};

/* ---------- Gezeichnete Autos (fal, Holzstift): Seite, Front, Heck, oben, umgefärbt auf die Lackfarbe ---------- */
const FPCAR_TYPE={kritz:'kiste',klammer:'klammer',limo:'limo',sport:'sport',van:'van',taxi:'taxi',bus:'bus',truck:'truck',moped:'moped',eis:'eis',sani:'sani',cop:'cop',panzer:'panzer',kuli:'kuli',filz:'filz',leucht:'leucht',crew:'crew'};   /* Fahrzeugart -> Blatt in art/fpcar; was fehlt, bleibt eine gemalte Kiste */
/* Blätter mit fester Bemalung (Taxi, Bus, Sani, Streife …) werden nicht umgefärbt */
/* Räder in der Seitenansicht je Blatt: [Mitte x, Mitte y, Radius] als Anteil von Breite bzw. Höhe (von Hand abgelesen) */
const FPCAR_WHEELS={bus:[[0.29,0.873,0.135],[0.75,0.873,0.135]],cop:[[0.245,0.84,0.183],[0.79,0.84,0.183]],crew:[[0.255,0.796,0.201],[0.81,0.796,0.201]],eis:[[0.245,0.873,0.095],[0.82,0.873,0.095]],filz:[[0.23,0.799,0.202],[0.81,0.799,0.202]],kiste:[[0.245,0.795,0.181],[0.815,0.795,0.181]],klammer:[[0.19,0.864,0.194],[0.82,0.864,0.194]],kuli:[[0.215,0.785,0.201],[0.795,0.785,0.201]],leucht:[[0.225,0.824,0.201],[0.85,0.824,0.201]],limo:[[0.22,0.84,0.194],[0.815,0.84,0.194]],panzer:[[0.19,0.783,0.181],[0.71,0.783,0.181]],sani:[[0.25,0.834,0.151],[0.775,0.834,0.151]],sport:[[0.2,0.715,0.252],[0.78,0.715,0.252]],taxi:[[0.24,0.808,0.167],[0.815,0.808,0.167]],truck:[[0.225,0.843,0.12],[0.4,0.843,0.12],[0.825,0.843,0.12]],van:[[0.25,0.843,0.131],[0.82,0.843,0.131]]};
const FPCAR_NOREC=new Set(['taxi','bus','eis','sani','cop','panzer']);
/* Front- und Heckdeckel so weit innen (Anteil der Länge); weiter innen stehen die Seitenwände über wie offene Türen */
const FPI=.012;
/* höchstes Dach je Blatt (Anteil der Bildhöhe), wo etwas Großes auf dem Dach steht (Eistüte), sonst biegt sich die Dachhaut hoch */
const FPPROF_MAX={eis:.71};
/* Aufbauten über dem Dach (Dachträger, Eistüte): als Karte in der Wagenmitte aus dem Seitenbild über dem Profil */
const FPTOPCARD=new Set(['van','eis']);
const FPSHEET={img:{},cache:new Map(),soft:true,
 load(){if(typeof FPCAR_SRC==='undefined')return;for(const k in FPCAR_SRC){const i=new Image();imgLoad(i,FPCAR_SRC[k]);this.img[k]=i}},
 get(c){const n=FPCAR_TYPE[c.type],M=n&&typeof FPCAR_META!=='undefined'&&FPCAR_META[n];if(!M)return null;
  const parts=['side','front','rear','top'].map(k=>this.img[n+'_'+k]);if(parts.some(i=>!i||!i.complete||!i.width))return null;
  const key=n+'|'+(c.color||'')+'|'+(c.pat||'')+'|'+(c.rim||'');let e=this.cache.get(key);if(e)return e;if(this.cache.size>40)this.cache.delete(this.cache.keys().next().value);
  /* alles auf ein Blatt packen: Seite oben, darunter Front und Heck, unten das Dach */
  const pad=4,W=512,[S,F,R,Tp]=parts,sc=min(1,(W-2*pad)/S.width,(W-3*pad)/(F.width+R.width),(W-2*pad)/Tp.width);
  const pl=[[S,pad,pad],[F,pad,0],[R,0,0],[Tp,pad,0]];const sh=ceil(S.height*sc),fh=ceil(max(F.height,R.height)*sc);
  pl[1][2]=pad*2+sh;pl[2][1]=pad*2+ceil(F.width*sc);pl[2][2]=pad*2+sh;pl[3][2]=pad*3+sh+fh;const H=ceil(pad*4+sh+fh+Tp.height*sc);
  const cv=mk(W,H),g=cv.getContext('2d'),uv={};
  ['side','front','rear','top'].forEach((k,i)=>{const[im,x,y]=pl[i],w=im.width*sc,h=im.height*sc;g.drawImage(im,x,y,w,h);uv[k]=[x/W,y/H,(x+w)/W,(y+h)/H]});
  /* Lack umfärben: Pixel im Farbton des Originals bekommen die Wagenfarbe, Helligkeit bleibt; Lichter weich gedeckelt und etwas weniger satt, damit die Buntstift-Schattierung sichtbar bleibt */
  let mask=null;
  if(c.color&&!FPCAR_NOREC.has(n)){const t=hex3(c.color),p=M.paint.map(v=>v/255),hv=rgbHsv(p[0],p[1],p[2]),th=rgbHsv(t[0],t[1],t[2]),d=g.getImageData(0,0,W,H),a=d.data;
   if(c.pat||METAL.includes(c.color))mask=new ImageData(W,H);
   for(let i=0;i<a.length;i+=4){if(a[i+3]<20)continue;const r=a[i]/255,gg=a[i+1]/255,b=a[i+2]/255,q=rgbHsv(r,gg,b);let dh=abs(q[0]-hv[0]);if(dh>.5)dh=1-dh;
    if(dh<.075&&q[1]>.16){const k=q[2]/max(.05,hv[2]),sm=clamp(q[1]/max(.05,hv[1]),0,1.3);let v=min(th[2],.9)*k;if(v>.78)v=.78+(v-.78)/(1+(v-.78)*5);if(!this.soft)v=th[2]*k;const o=hsvRgb(th[0],this.soft?clamp(th[1]*sm*.84,0,.92):clamp(th[1]*sm,0,1),clamp(v,0,1));a[i]=o[0]*255;a[i+1]=o[1]*255;a[i+2]=o[2]*255;if(mask)mask.data[i+3]=255}}
   g.putImageData(d,0,0)}
  /* Muster und Metall-Glanz aus der Tauschbörse: nur auf dem Lack (Maske), Felgen auf die Räder der Seitenansicht */
  if(mask)this.paintPat(g,W,H,uv,mask,c);
  if(c.rim)this.rims(g,W,H,uv.side,c.rim,n);
  e={cv,uv,M,prof:this.profile(n,S),capF:this.bodyW(n+'_front',F),capR:this.bodyW(n+'_rear',R),extT:this.ext(n+'_top',Tp,48,false),extF:this.ext(n+'_front',F,32,true),extR:this.ext(n+'_rear',R,32,true)};this.cache.set(key,e);return e},
 paintPat(g,W,H,uv,mask,c){const P=mk(W,H),q=P.getContext('2d'),R=k=>{const u=uv[k];return[u[0]*W,u[1]*H,(u[2]-u[0])*W,(u[3]-u[1])*H]};
  const flames=(x,y,w,h,dir)=>{for(const[cc,k]of[['#ff6a00',1],['#ffd400',.62]]){q.fillStyle=cc;q.beginPath();const fx=dir>0?x+w:x;q.moveTo(fx,y);for(let j=0;j<=6;j++){const yy=y+j/6*h,len=w*(.22+(j%2?.08:.3)*k);q.lineTo(fx-dir*len,yy-h/12);q.quadraticCurveTo(fx-dir*len*.45,yy,fx-dir*len*.7,yy+h/12)}q.lineTo(fx,y+h);q.closePath();q.fill()}};
  const checker=(x,y,w,h,n)=>{const s=h/n;for(let i=0;i*s<w;i++)for(let j=0;j<n;j++){q.fillStyle=(i+j)%2?INK:'#fff';q.fillRect(x+i*s,y+j*s,s+.5,s+.5)}};
  const[tx,ty,tw,th]=R('top'),[sx,sy,sw,sh]=R('side');
  if(c.pat==='streifen'){q.fillStyle='rgba(255,255,255,.92)';q.fillRect(tx,ty+th*.36,tw,th*.09);q.fillRect(tx,ty+th*.55,tw,th*.09);q.fillRect(sx,sy+sh*.52,sw,sh*.05);q.fillRect(sx,sy+sh*.6,sw,sh*.025);
   for(const k of['front','rear']){const[x,y,w,h]=R(k);q.fillRect(x+w*.36,y,w*.09,h);q.fillRect(x+w*.55,y,w*.09,h)}}
  if(c.pat==='karo'){checker(tx,ty+th*.4,tw,th*.2,2);checker(sx,sy+sh*.5,sw,sh*.12,2)}
  if(c.pat==='flammen'){flames(tx,ty,tw,th,1);flames(sx,sy+sh*.38,sw,sh*.5,1)}
  if(METAL.includes(c.color)){q.strokeStyle='rgba(255,255,255,.75)';for(const[x,y,w,h]of[R('top'),R('side')]){q.lineWidth=h*.12;q.beginPath();q.moveTo(x+w*.2,y+h);q.lineTo(x+w*.45,y);q.stroke();q.lineWidth=h*.05;q.beginPath();q.moveTo(x+w*.34,y+h);q.lineTo(x+w*.59,y);q.stroke()}}
  const M=mk(W,H);M.getContext('2d').putImageData(mask,0,0);q.globalCompositeOperation='destination-in';q.drawImage(M,0,0);g.globalAlpha=.88;g.drawImage(P,0,0);g.globalAlpha=1},
 /* Felgen: in der unteren Hälfte der Seitenansicht die zwei dunklen Reifen suchen, Mitte in Felgenfarbe */
 rims(g,W,H,u,col,n){const L=FPCAR_WHEELS[n];if(!L)return;const x0=u[0]*W,y0=u[1]*H,w=(u[2]-u[0])*W,h=(u[3]-u[1])*H;
  for(const[cx,cy,rr]of L){const r=rr*h;g.save();g.translate(x0+cx*w,y0+cy*h);g.fillStyle=col;g.globalAlpha=.9;g.beginPath();g.arc(0,0,r*.58,0,TAU);g.fill();g.globalAlpha=1;
   g.strokeStyle=INK;g.lineWidth=max(1,r*.07);g.beginPath();g.arc(0,0,r*.58,0,TAU);for(let k=0;k<5;k++){const a=k/5*TAU;g.moveTo(cos(a)*r*.13,sin(a)*r*.13);g.lineTo(cos(a)*r*.54,sin(a)*r*.54)}g.stroke();
   g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(-r*.2,-r*.22,r*.13,0,TAU);g.fill();g.restore()}},
 /* Höhenprofil aus dem Umriss der Seitenansicht: je Spalte die oberste dichte Kante (0 = Boden, 1 = Dach), hinten -> vorn */
 prof:{},
 /* Breite der Karosserie in Front- bzw. Heckbild (ohne Spiegel, Leitern): Median der Ränder zwischen 35 % und 75 % Höhe, als Anteil der Bildbreite */
 bodyW(k,I){if(this.bw[k])return this.bw[k];const w=96,h=64,cv=mk(w,h),g=cv.getContext('2d');g.drawImage(I,0,0,w,h);const a=g.getImageData(0,0,w,h).data,los=[],his=[];
  for(let y=floor(h*.35);y<floor(h*.75);y++){let lo=-1,hi=-1,cnt=0;for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>140){if(lo<0)lo=x;hi=x;cnt++}if(cnt>w*.4){los.push(lo);his.push(hi)}}
  const med=q=>q.sort((p,r)=>p-r)[q.length>>1];return this.bw[k]=los.length?[clamp(med(los)/w,0,.2),clamp((med(his)+1)/w,.8,1)]:[0,1]},
 bw:{},
 /* Umriss eines Bildes in Bändern (etwas nach innen, damit am Rand die dunkle Kontur liegt und nicht der blasse Saum): rows=true -> je Zeilenband die waagrechte Ausdehnung, sonst je Spaltenband die senkrechte; als Anteile, Lücken von den Nachbarn */
 ext(k,I,K,rows){const key=k+'|'+K+'|'+rows;if(this.ex[key])return this.ex[key];const w=128,h=96,cv=mk(w,h),g=cv.getContext('2d');g.drawImage(I,0,0,w,h);const a=g.getImageData(0,0,w,h).data,A=(x,y)=>a[(y*w+x)*4+3]>140,out=[];
  const L=rows?h:w,M=rows?w:h;for(let j=0;j<K;j++){const q0=floor(j/K*L),q1=max(q0+1,floor((j+1)/K*L)),los=[],his=[];
   for(let q=q0;q<q1;q++){let lo=-1,hi=-1;for(let m=0;m<M;m++){const x=rows?m:q,y=rows?q:m;if(A(x,y)){if(lo<0)lo=m;hi=m}}if(lo>=0&&hi-lo>M*.15){los.push(lo);his.push(hi+1)}}
   out.push(los.length?[los.sort((p,r)=>p-r)[los.length>>1]/M+.014,his.sort((p,r)=>p-r)[his.length>>1]/M-.014]:null)}
  for(let j=0;j<K;j++)if(!out[j]){let d=1;while(d<K&&!out[j-d]&&!out[j+d])d++;out[j]=out[j-d]||out[j+d]||[0,1]}
  /* Median über drei Bänder: Spiegel und Antennen sollen den Umriss nicht ausbeulen */
  const sm=out.map((e,j)=>{const n2=[out[j-1],e,out[j+1]].filter(Boolean);const lo=n2.map(q=>q[0]).sort((p,r)=>p-r),hi=n2.map(q=>q[1]).sort((p,r)=>p-r);return[lo[lo.length>>1],hi[hi.length>>1]]});
  return this.ex[key]=sm},
 ex:{},
 extAt(E,t){if(!E)return[0,1];const K=E.length,f=clamp(t*K-.5,0,K-1),j=floor(f),k=min(K-1,j+1),r=f-j;return[E[j][0]+(E[k][0]-E[j][0])*r,E[j][1]+(E[k][1]-E[j][1])*r]},
 profile(n,S){if(this.prof[n])return this.prof[n];const N=48,w=192,h=64,cv=mk(w,h),g=cv.getContext('2d');g.drawImage(S,0,0,w,h);const a=g.getImageData(0,0,w,h).data,out=[],A=(x,y)=>a[(y*w+x)*4+3]>140;
  /* wo die Karosserie wirklich endet: Median der Ränder zwischen 30 % und 65 % Höhe (Spiegel, Stoßstangen, Leitern ragen weiter raus) */
  const los=[],his=[];for(let y=floor(h*.3);y<floor(h*.65);y++){let lo=-1,hi=-1,cnt=0;for(let x=0;x<w;x++)if(A(x,y)){if(lo<0)lo=x;hi=x;cnt++}if(cnt>w*.5){los.push(lo);his.push(hi)}}
  const med=q=>q.sort((p,r)=>p-r)[q.length>>1],re=los.length?clamp(med(los)/w+.008,0,.12):FPI,fe=his.length?clamp((med(his)+1)/w-.008,.88,1):1-FPI;
  /* Höhenprofil entlang der Karosserie: oberste Stelle mit 8 von 64 Pixeln Fläche darunter und 7 Pixeln Breite,
     dünne Teile (Spiegel, Dachträger, Antenne) zählen so nicht als Dach; Oberkante knapp unter dem Umriss, damit kein Spalt bleibt */
  for(let i=0;i<N;i++){const x0=floor((re+(fe-re)*i/(N-1))*(w-1));let best=h;for(let dx=-1;dx<=1;dx++){const x=clamp(x0+dx,0,w-1);for(let y=0;y<h-8;y++){let ok=true;for(let k=0;k<8&&ok;k++)for(let j=-3;j<=3&&ok;j++)if(!A(clamp(x+j,0,w-1),y+k))ok=false;if(ok){best=min(best,y);break}}}out.push(clamp(1-(best+1.3)/h,.05,1))}
  const sm=out.map((v,i)=>{const n2=[out[i-1],v,out[i+1]].filter(q=>q!==undefined).sort((p,q)=>p-q);return n2[floor(n2.length/2)]});
  /* Enden: abgerundete Ecken nicht als niedriges Heck/Front lesen, sonst ist der Deckel zu klein */
  const r0=max(sm[0],sm[1],sm[2]),f0=max(sm[N-1],sm[N-2],sm[N-3]);sm[0]=sm[1]=r0;sm[N-1]=sm[N-2]=f0;if(FPPROF_MAX[n])for(let i=0;i<N;i++)sm[i]=min(sm[i],FPPROF_MAX[n]);sm.re=re;sm.fe=fe;return this.prof[n]=sm}
};
/* Draufsicht: gibt es ein gezeichnetes Blatt, kommt das Auto aus der Draufsicht des Blatts (umgefärbt), sonst wie bisher gemalt */
const carSpriteOld=carSprite;
carSprite=function(c,frame){const sh=FPCAR_TYPE[c.type]&&FPSHEET.get(c);if(!sh)return carSpriteOld(c,frame);
 const key='fp|'+c.type+'|'+c.color+'|'+(c.pat||'')+'|'+(c.rim||'');let s=carTex.get(key);if(s)return s;const d=c.d,S=84,pad=10,w=d.len*S,h=d.wid*S,cv=mk(w+pad*2,h+pad*2),g=cv.getContext('2d'),T=sh.uv.top,W=sh.cv.width,H=sh.cv.height;
 g.drawImage(sh.cv,T[0]*W,T[1]*H,(T[2]-T[0])*W,(T[3]-T[1])*H,pad-w*.02,pad-h*.08,w*1.04,h*1.16);carTex.set(key,cv);return cv};
function rgbHsv(r,g,b){const mx=max(r,g,b),mn=min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h/=6;if(h<0)h+=1}return[h,mx?d/mx:0,mx]}
function hsvRgb(h,s,v){const i=floor(h*6),f=h*6-i,p=v*(1-s),q=v*(1-f*s),t=v*(1-(1-f)*s);switch(((i%6)+6)%6){case 0:return[v,t,p];case 1:return[q,v,p];case 2:return[p,v,t];case 3:return[p,q,v];case 4:return[t,p,v];default:return[v,p,q]}}

/* ---------- Hände in der Ego-Sicht (fal, Holzstift, übertrieben realistisch) ---------- */
/* Je Waffe ein Bild mit Masken für Haut und Ärmel. Haut wird auf den eigenen Hautton, der Ärmel auf die Jackenfarbe gefärbt.
   Gibt es <name>_eklig, wird es mit der Verwahrlosung (Drogen, Rauchen) darübergeblendet. */
const FPH_HAND=[195,171,156];
const FPH_FIRE=new Set(['pistole','revolver','mp','kalasch','sniper','flinte','abgesaegt','rakete','flamme','blitz']);
/* echte Laufmündung je Waffe (Anteil am Bild, von Hand abgelesen); der höchste Punkt war oft Kimme oder Zielfernrohr */
const FPH_MUZ={pistole:[.37,.18],revolver:[.36,.17],mp:[.40,.18],kalasch:[.355,.16],sniper:[.37,.24],flinte:[.33,.195],abgesaegt:[.38,.23],rakete:[.33,.20],flamme:[.40,.17],blitz:[.38,.21]};
/* Höhe der Hand am Bildschirm (Anteil) für alles, was keine Schusswaffe ist */
/* Sprüche des Taxifahrers, wenn man hinten raucht (Platzhalter des Projektinhabers, bitte ergänzen) */
const TAXI_RAUCH=['Lass mal ziehn.'];
const FPH_EMBER={kippe:[.297,.467],kippe_b:[.28,.587],joint:[.309,.389],joint_b:[.25,.265]};
const FPH_SIZE={line:.68,pille:.64,pappe:.64,folie:.66,kruste:.64,dreh2_schoki:.6,dreh3_kippe:.58,dreh5_kippe:.58,knie:.42,schachtel:.62,feuerzeug:.66,aschen:.6,ausdruecken:.6,dreh1:.6,dreh2:.6,dreh3:.58,dreh4:.66,dreh5:.58,faust:.6,messer:.66,schlagring:.6,machete:.72,baseball:.8,flasche:.7,tinte:.72,granate:.62,dose:.66,kippe:.62,joint:.62,gitarre:.82};
const FPH_SKIN={m1:'#b89279',m2:'#e4c7bc',m3:'#aa885b',m4:'#5f4235'};
const FPH={img:{},cache:new Map(),dreck:0,
 load(){if(this.loaded||typeof FPH_SRC==='undefined')return;this.loaded=true;for(const k in FPH_SRC){const i=new Image();imgLoad(i,FPH_SRC[k]);this.img[k]=i}
  try{this.dreck=+(localStorage.getItem('tb_dreck')||0)||0}catch(e){}},
 has(k){const i=this.img[k];return!!(i&&i.complete&&i.width&&FPH_META[k])},
 colors(){const p=Game.player,L=typeof Style!=='undefined'&&Style.look,K=L&&L.kit;
  let skin=K&&FPH_SKIN[K.skin]||(p&&p.fig&&p.fig.skin)||'#b89279',sl=K&&(K.jacket?(K.c&&K.c.jacket)||'#8a8f98':K.top?(K.c&&K.c.top)||'#8a8f98':null)||(p&&p.fig&&p.fig.topCol)||Theme.color();return[skin,sl]},
 /* fertiges Bild für eine Waffe in den eigenen Farben */
 get(k,skin,sl){const ek=/_eklig$/.test(k),bk=k.replace(/_eklig$/,''),d=!ek&&this.dreck>.02&&this.has(k+'_eklig')?round(clamp(this.dreck*1.2,0,1)*10)/10:0;
  const key=k+'|'+skin+'|'+sl+'|'+d;let c=this.cache.get(key);if(c)return c;if(this.cache.size>24)this.cache.delete(this.cache.keys().next().value);
  const b=this.img[k],w=b.width,h=b.height;c=mk(w,h);const g=c.getContext('2d');g.drawImage(b,0,0);
  /* eklige Fassung: gleiche Lage, darum die Masken des Originals; wird je nach Verwahrlosung darübergeblendet */
  const tint=(mask,col)=>{const m=this.img[mask.replace(k,bk)];if(!m||!m.width)return;const t=mk(w,h),q=t.getContext('2d');q.drawImage(b,0,0);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-in';q.drawImage(m,0,0);g.drawImage(t,0,0)};
  const s=hex3(skin),f=s.map((v,i)=>clamp(v*255/FPH_HAND[i],0,1)),fc='rgb('+f.map(v=>round(v*255)).join(',')+')';
  if(f.some(v=>v<.97))tint(k+'_skin',fc);tint(k+'_sleeve',sl);
  if(d>0){g.globalAlpha=d;g.drawImage(this.get(k+'_eklig',skin,sl),0,0,w,h);g.globalAlpha=1}
  {const m=this.img[k+'_sleeve'];if(m&&m.width){const e=mk(w,1),q=e.getContext('2d');q.drawImage(c,0,h-2,w,1,0,0,w,1);q.globalCompositeOperation='destination-in';q.drawImage(m,0,h-2,w,1,0,0,w,1);const sm=mk(max(1,w>>4),1),z=sm.getContext('2d');z.imageSmoothingEnabled=true;z.drawImage(e,0,0,sm.width,1);q.globalCompositeOperation='copy';q.imageSmoothingEnabled=true;q.drawImage(sm,0,0,w,1);const id=q.getImageData(0,0,w,1),dd=id.data;for(let i=0;i<w;i++){const a=dd[i*4+3];if(a>70){const f=255/a;dd[i*4]=min(255,dd[i*4]*f);dd[i*4+1]=min(255,dd[i*4+1]*f);dd[i*4+2]=min(255,dd[i*4+2]*f);dd[i*4+3]=255}else dd[i*4+3]=0}q.putImageData(id,0,0);c.sleeveEdge=e}}
  this.cache.set(key,c);return c},
 /* Verwahrlosung: Drogen und Rauchen lassen die Hand langsam eklig werden, sie erholt sich ganz langsam */
 tick(dt){const before=this.dreck;if(Game.kippe>0)this.dreck+=dt*.0012;this.dreck=clamp(this.dreck-dt*.00002,0,1);
  if(abs(this.dreck-(this.saved||0))>.01){this.saved=this.dreck;try{localStorage.setItem('tb_dreck',this.dreck.toFixed(3))}catch(e){}}void before}
};

/* ---------- Kleine Matrizen und ein Puffer für Dreiecke ---------- */
function fpPersp(fy,a,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function fpMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
class FPB{constructor(n=4096){this.a=new Float32Array(n*9);this.n=0}
 clear(){this.n=0;return this}
 v(x,y,z,u,w,c){if((this.n+1)*9>this.a.length){const b=new Float32Array(this.a.length*2);b.set(this.a);this.a=b}const a=this.a,i=this.n*9;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=u;a[i+4]=w;a[i+5]=c[0];a[i+6]=c[1];a[i+7]=c[2];a[i+8]=c[3];this.n++}
 /* p0..p3 als unten links, unten rechts, oben rechts, oben links; n: Außenseite (dreht die Reihenfolge, falls nötig) */
 quad4(p,t,c,n){let flip=false;if(n){const ax=p[1][0]-p[0][0],ay=p[1][1]-p[0][1],az=p[1][2]-p[0][2],bx=p[2][0]-p[0][0],by=p[2][1]-p[0][1],bz=p[2][2]-p[0][2];
   flip=(ay*bz-az*by)*n[0]+(az*bx-ax*bz)*n[1]+(ax*by-ay*bx)*n[2]<0}
  const o=flip?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const k of o)this.v(p[k][0],p[k][1],p[k][2],t[k][0],t[k][1],c)}
 quad(p0,p1,p2,p3,uv,c,n){const[u0,v0,u1,v1]=uv;this.quad4([p0,p1,p2,p3],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],c,n)}}
const FPSH=[[.78,.78,.8,1],[.9,.9,.9,1],[1,1,1,1],[.85,.85,.86,1]];   /* Licht je Wandrichtung N, O, S, W */
const FPTPL=['dpsp','sssd','pdpp','sspd','dpdp','ssss','pspd'];       /* Erdgeschoss je 4 Felder: Laden, Tür, Fenster */
const FPW=[1,1,1,1],FPDARK=[.32,.3,.34,1];

/* Hülle eines gezeichneten Autos (V41, seit V72 für Ego-Sicht UND Draufsicht): baut die Flächen in B.
   P(u,v,h) = Punkt im Zielraum (u nach vorn, v nach rechts, h nach oben, Wagenmitte = 0), N(u,v,h) = Richtung im Zielraum,
   so kann jede Kamera ihre eigene Achsenfolge haben. Setzt D.bh/D.ch (Höhe Karosserie/Dach) für Lichter. */
function fpCarHuelle(c,sh,B,P,Nd,col,D){const len=c.d.len,wid=c.d.wid*(D.moped?.55:1);
    const M=sh.M,U=sh.uv,H=len*M.aspect,l2=len/2,w2=wid/2,pr=sh.prof,N=pr.length;
    /* Geschlossene Hülle (V41): Seitenwände als Streifen genau bis zur Profilhöhe, darüber die Haut mit der Draufsicht, vorn und hinten Deckel.
       Die Bilder passen sich der Hülle an: Draufsicht je Stelle und Front/Heck je Zeile so gestreckt, dass ihr Umriss die volle Breite füllt.
       So stoßen alle Teile aneinander, nirgends schaut man durch das Auto. */
    D.bh=pr[N-1]*H;D.ch=H;const nR=Nd(0,1,0),nL=Nd(0,-1,0),nF=Nd(1,0,0),nB=Nd(-1,0,0);
    const Sd=U.side,Fr=U.front,Re=U.rear,Tp=U.top,tm=M.tmap||[[0,0],[1,1]],tmf=k=>{for(let j=1;j<tm.length;j++)if(k<=tm[j][0]||j===tm.length-1){const[a0,b0]=tm[j-1],[a1,b1]=tm[j];return b0+(k-a0)/max(.001,a1-a0)*(b1-b0)}return k},tu=k=>Tp[0]+tmf(k)*(Tp[2]-Tp[0]);
    /* tmap (aus fpcar.py): Draufsicht stückweise so verschoben, dass Front- und Heckscheibe dort liegen, wo das Seitenprofil steigt */
    const sf=f=>pr.re+(pr.fe-pr.re)*f,sx=k=>Sd[0]+k*(Sd[2]-Sd[0]),sv=q=>Sd[1]+(1-q)*(Sd[3]-Sd[1]),tE=sh.extT,tv=q=>Tp[1]+q*(Tp[3]-Tp[1]);
    if(D.moped){/* Moped: kein Kasten, sondern Seitenbild als Karte in der Mitte (beidseitig) und das Frontbild quer dazu */
     B.quad(P(-l2,0,0),P(l2,0,0),P(l2,0,H),P(-l2,0,H),Sd,col,nR);B.quad(P(l2,0,0),P(-l2,0,0),P(-l2,0,H),P(l2,0,H),[Sd[2],Sd[1],Sd[0],Sd[3]],col,nL);
     const fw=H*(Fr[2]-Fr[0])/max(.001,Fr[3]-Fr[1])*(sh.cv.width/sh.cv.height)/2,ux=l2*.35;
     B.quad(P(ux,fw,0),P(ux,-fw,0),P(ux,-fw,H),P(ux,fw,H),Fr,col,nF);B.quad(P(ux,-fw,0),P(ux,fw,0),P(ux,fw,H),P(ux,-fw,H),Re,col,nB)}
    else for(let i=0;i<N-1;i++){const f0=i/(N-1),f1=(i+1)/(N-1),s0=sf(f0),s1=sf(f1),u0=-l2+s0*len,u1=-l2+s1*len,h0=pr[i]*H,h1=pr[i+1]*H,sl=(h1-h0)/max(.001,u1-u0),nn=Nd(-sl,0,1);
     /* Seitenwände rechts und links (links gespiegelt, Front bleibt vorn) */
     B.quad4([P(u0,w2,0),P(u1,w2,0),P(u1,w2,h1),P(u0,w2,h0)],[[sx(s0),Sd[3]],[sx(s1),Sd[3]],[sx(s1),sv(pr[i+1])],[sx(s0),sv(pr[i])]],col,nR);
     B.quad4([P(u1,-w2,0),P(u0,-w2,0),P(u0,-w2,h0),P(u1,-w2,h1)],[[sx(s1),Sd[3]],[sx(s0),Sd[3]],[sx(s0),sv(pr[i])],[sx(s1),sv(pr[i+1])]],col,nL);
     if(FPTOPCARD.has(FPCAR_TYPE[c.type])){B.quad4([P(u0,0,h0),P(u1,0,h1),P(u1,0,H),P(u0,0,H)],[[sx(s0),sv(pr[i])],[sx(s1),sv(pr[i+1])],[sx(s1),Sd[1]],[sx(s0),Sd[1]]],col,nR);
      B.quad4([P(u1,0,h1),P(u0,0,h0),P(u0,0,H),P(u1,0,H)],[[sx(s1),sv(pr[i+1])],[sx(s0),sv(pr[i])],[sx(s0),Sd[1]],[sx(s1),Sd[1]]],col,nL)}
     /* Haut: Draufsicht an dieser Stelle auf die volle Breite gestreckt */
     const t0=tmf(s0),t1=tmf(s1),e0=FPSHEET.extAt(tE,t0),e1=FPSHEET.extAt(tE,t1);
     B.quad4([P(u0,-w2,h0),P(u0,w2,h0),P(u1,w2,h1),P(u1,-w2,h1)],[[tu(s0),tv(e0[0])],[tu(s0),tv(e0[1])],[tu(s1),tv(e1[1])],[tu(s1),tv(e1[0])]],col,nn)}
    /* Deckel vorn und hinten: in Bändern, jede Zeile des Bildes auf die volle Breite (abgerundete Ecken schließen an Seite und Haut an) */
    const cap=(I,E,cB,u,h,front)=>{const K=10,hF=h/H,ix=k=>I[0]+k*(I[2]-I[0]),iy=q=>I[1]+q*(I[3]-I[1]);
     for(let j=0;j<K;j++){const ya=1-hF+hF*j/K,yb=1-hF+hF*(j+1)/K,ht=h*(1-j/K),hb=h*(1-(j+1)/K),ea=FPSHEET.extAt(E,ya),eb=FPSHEET.extAt(E,yb),
       la=max(ea[0],cB[0]),ra=min(ea[1],cB[1]),lb=max(eb[0],cB[0]),rb=min(eb[1],cB[1]),s=front?1:-1;
      B.quad4([P(u,s*w2,hb),P(u,-s*w2,hb),P(u,-s*w2,ht),P(u,s*w2,ht)],[[ix(lb),iy(yb)],[ix(rb),iy(yb)],[ix(ra),iy(ya)],[ix(la),iy(ya)]],col,front?nF:nB)}};
    if(!D.moped){cap(Fr,sh.extF,sh.capF||[0,1],-l2+pr.fe*len,pr[N-1]*H,true);cap(Re,sh.extR,sh.capR||[0,1],-l2+pr.re*len,pr[0]*H,false)}
}

/* ---------- Die Ego-Sicht ---------- */
const FP={on:false,ok:null,yaw:0,pitch:0,look:0,lookT:9,fn:0,shown:false,kick:0,lastCd:0,eye:[0,0,0],mvp:null,W:1,H:1,dpr:1,
 meshes:new Map(),gtex:new Map(),texOf:new WeakMap(),texL:[],
 active(){return this.on&&this.ok&&UI.mode==='play'&&Game.running&&!Indoor.on&&!Game.attract&&!!World.L},
 pre(){if(this.shown&&!this.active())this.vis(false);if(Input.hit&&Input.hit.KeyK)this.kHit=true},
 vis(b){if(this.shown===b||!this.cv)return;this.shown=b;this.cv.hidden=!b;this.ui.hidden=!b;if(!b&&document.pointerLockElement)try{document.exitPointerLock()}catch(e){}},
 toggle(){FPH.load();FPFAS.load();FPPROP.load();if(!this.init()){Hud.toast('Die Ego-Sicht braucht WebGL, das kann dieser Browser nicht.');return}
  this.on=!this.on;
  if(this.on){const f=Game.car||Game.player;this.yaw=f?(Game.car?Game.car.a:Game.player.a||0):0;this.pitch=0;this.look=0;
   Hud.toast(Input.touch?'Ego-Sicht · rechts wischen zum Umschauen':'Ego-Sicht · Klick fängt die Maus · O schaltet zurück')}
  else{this.vis(false);Render.snap()}
  const b=$('#tEgo');if(b)b.setAttribute('aria-pressed',this.on)},
 move(mx,my){if(!Input.stick.on)mx=(Input.down('KeyD')?1:0)-(Input.down('KeyA')?1:0);
  const a=this.yaw,f=-my,c=cos(a),s=sin(a);return[c*f-s*mx,s*f+c*mx]},
 turn(d){if(Game.car){this.look=clamp(this.look+d,-1.7,1.7);this.lookT=0}else this.yaw+=d},
 reset(){if(!this.gl)return;for(const m of this.meshes.values())this.gl.deleteBuffer(m.buf);this.meshes.clear();for(const e of this.gtex.values())this.gl.deleteTexture(e.t);this.gtex.clear()},

 /* --- WebGL einrichten --- */
 init(){if(this.ok!==null)return this.ok;this.ok=false;
  const cv=document.createElement('canvas');cv.id='fpcv';cv.hidden=true;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  const ui=document.createElement('canvas');ui.id='fpui';ui.hidden=true;ui.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  const base=$('#cv');base.after(cv);cv.after(ui);this.cv=cv;this.ui=ui;this.uc=ui.getContext('2d');
  let gl=null;try{gl=cv.getContext('webgl2',{antialias:true,alpha:false,premultipliedAlpha:true});this.gl2=!!gl;if(!gl)gl=cv.getContext('webgl',{antialias:true,alpha:false})||cv.getContext('experimental-webgl')}catch(e){gl=null}
  if(!gl)return false;this.gl=gl;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const prog=(vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
  try{
   this.pm=prog(`attribute vec3 aP;attribute vec2 aT;attribute vec4 aC;uniform mat4 uM;uniform vec4 uX;uniform vec3 uE;varying vec2 vT;varying vec4 vC;varying float vD;
void main(){vec3 p=aP;p.xz=p.xz*uX.z+uX.xy;vT=aT;vC=aC;vD=length(p.xz-uE.xz);gl_Position=uM*vec4(p,1.);}`,
`precision mediump float;uniform sampler2D uA,uB;uniform float uMix,uAT;uniform vec3 uDk,uF,uW;uniform vec2 uR;varying vec2 vT;varying vec4 vC;varying float vD;
void main(){vec4 c=texture2D(uA,vT);if(uMix>0.){c=mix(c,texture2D(uB,vT),uMix);}else{c.rgb*=uDk;}c.rgb*=vC.rgb*uW;c*=vC.a;if(c.a<uAT)discard;
float f=clamp((vD-uR.x)/(uR.y-uR.x),0.,1.);f=pow(f,1.6);c.rgb=mix(c.rgb,uF*c.a,f);gl_FragColor=c;}`);
   this.ps=prog(`attribute vec2 aP;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,.9999,1.);}`,
`precision mediump float;uniform vec3 uFw,uRt,uUp,uTop,uHor,uGrid;uniform vec2 uTan;uniform float uStar,uN,uW,uSky;uniform sampler2D uS0,uS1,uS2;varying vec2 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(uFw+uRt*vP.x*uTan.x+uUp*vP.y*uTan.y);float el=asin(clamp(d.y,-1.,1.));float az=atan(d.z,d.x);
vec3 c=mix(uHor,uTop,smoothstep(0.,.7,el));
if(uSky>.5){vec2 uv=vec2(az*.3183099,clamp(1.-el/.95,.004,.996));c=mix(mix(texture2D(uS0,uv).rgb,texture2D(uS2,uv).rgb,uN),texture2D(uS1,uv).rgb,uW);}
float gx=az*7.6394,gy=el*7.6394;
float lx=abs(fract(gx)-.5),ly=abs(fract(gy)-.5);float ln=max(smoothstep(.465,.5,lx),smoothstep(.465,.5,ly))*smoothstep(-.02,.06,el)*(1.-smoothstep(.9,1.3,el));
c=mix(c,uGrid,ln*(.5-uSky*.22));vec2 q=vec2(gx,gy)*9.;vec2 sp=floor(q);float s=step(.985,h(sp))*smoothstep(.16,.04,length(fract(q)-.5))*uStar*(1.-uSky*.6)*smoothstep(.05,.3,el);c=mix(c,vec3(1.,.97,.85),s);
gl_FragColor=vec4(c,1.);}`)}catch(e){console.warn('Ego-Sicht:',e);return false}
  const U=n=>gl.getUniformLocation(this.pm,n);this.u={M:U('uM'),X:U('uX'),E:U('uE'),A:U('uA'),B:U('uB'),Mix:U('uMix'),AT:U('uAT'),Dk:U('uDk'),F:U('uF'),R:U('uR'),W:U('uW')};
  const S=n=>gl.getUniformLocation(this.ps,n);this.us={N:S('uN'),Wd:S('uW'),Sky:S('uSky'),S0:S('uS0'),S1:S('uS1'),S2:S('uS2'),Fw:S('uFw'),Rt:S('uRt'),Up:S('uUp'),Top:S('uTop'),Hor:S('uHor'),Grid:S('uGrid'),Tan:S('uTan'),Star:S('uStar')};
  this.aP=gl.getAttribLocation(this.pm,'aP');this.aT=gl.getAttribLocation(this.pm,'aT');this.aC=gl.getAttribLocation(this.pm,'aC');this.sP=gl.getAttribLocation(this.ps,'aP');
  this.aniso=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');this.anisoMax=this.aniso?min(8,gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;
  this.dyn=gl.createBuffer();this.skyB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.skyB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  /* Bodenkachel: ein Quadrat 0..1, wird je Abschnitt verschoben und skaliert */
  const q=new FPB(8);q.quad([0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,0,1,1],FPW,null);
  /* quad legt v0 oben an; für den Boden soll v der Richtung z folgen */
  const a=q.a;for(let i=0;i<6;i++)a[i*9+4]=a[i*9+2];this.gq=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.gq);gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,54),gl.STATIC_DRAW);
  FPA.build();FPM.build();
  this.tA=this.mkTex(FPA.day,true);this.tN=this.mkTex(FPA.night,true);this.tM=this.mkTex(FPM.cv,true);
  const pc=mk(8,8),pg=pc.getContext('2d');pg.fillStyle=PAPER;pg.fillRect(0,0,8,8);this.tP=this.mkTex(pc,false);
  this.oc=mk(FP_OVN,FP_OVN).getContext('2d');this.tO=gl.createTexture();
  this.B=new FPB(8192);
  this.ok=true;return true},
 refreshAtlas(){if(!this.gl)return;FPA.day=null;FPA.build();this.upload(this.tA,FPA.day,true);this.upload(this.tN,FPA.night,true);FPM.cv=null;FPM.build();this.upload(this.tM,FPM.cv,true);this.meshes&&this.meshes.clear&&(()=>{for(const m of this.meshes.values())if(m.buf)this.gl.deleteBuffer(m.buf);this.meshes.clear()})()},
 mkTex(src,mip){const gl=this.gl,t=gl.createTexture();this.upload(t,src,mip);return t},
 upload(t,src,mip){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  const pot=this.gl2||(!(src.width&(src.width-1))&&!(src.height&(src.height-1)));
  if(mip&&pot){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(this.aniso)gl.texParameterf(gl.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,this.anisoMax)}
  else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)},
 /* Leinwand -> Textur, gemerkt an der Leinwand selbst; was lange nicht gebraucht wird, fliegt raus */
 /* Gezeichneter Rundum-Himmel (art/boden: Tag, Abend, Nacht), ohne Mipmaps und waagerecht wiederholt (keine Naht hinten) */
 skyTex(){if(this.skyT)return this.skyT;if(typeof BODEN_SRC==='undefined'||!BODEN_SRC.himmel_tag)return null;
  if(!this.skyI){this.skyI=['himmel_tag','himmel_abend','himmel_nacht'].map(k=>{const i=new Image();imgLoad(i,BODEN_SRC[k]);return i})}
  if(!this.skyI.every(i=>i.complete&&i.naturalWidth))return null;const gl=this.gl;
  this.skyT=this.skyI.map(i=>{const t=gl.createTexture();this.upload(t,i,false);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);return t});return this.skyT},
 texFor(cv,ver=0){let e=this.texOf.get(cv);if(!e){e={t:this.gl.createTexture(),ver:-1,cv};this.texOf.set(cv,e);this.texL.push(e)}
  if(e.ver!==ver){this.upload(e.t,cv,true);e.ver=ver}e.used=this.fn;return e.t},
 gcTex(){if(this.fn%120)return;const keep=[];for(const e of this.texL){if(this.fn-e.used>900){this.gl.deleteTexture(e.t);this.texOf.delete(e.cv)}else keep.push(e)}this.texL=keep},
 size(){const d=min(devicePixelRatio||1,min(innerWidth,innerHeight)<700?1.25:1.5),w=this.cv.clientWidth||innerWidth,h=this.cv.clientHeight||innerHeight,W=max(1,round(w*d)),H=max(1,round(h*d));
  if(this.cv.width!==W||this.cv.height!==H){this.cv.width=this.ui.width=W;this.cv.height=this.ui.height=H}this.W=W;this.H=H;this.dpr=d},

 /* --- Zeichenzustand --- */
 bindV(buf){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(this.aP);gl.enableVertexAttribArray(this.aT);gl.enableVertexAttribArray(this.aC);
  gl.vertexAttribPointer(this.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(this.aT,2,gl.FLOAT,false,36,12);gl.vertexAttribPointer(this.aC,4,gl.FLOAT,false,36,20)},
 mode({blend=false,at=.5,mix=0,dk=null,cull=false,dw=true,xf=null,off=0}={}){const gl=this.gl,u=this.u;
  if(blend){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}else gl.disable(gl.BLEND);
  if(cull)gl.enable(gl.CULL_FACE);else gl.disable(gl.CULL_FACE);gl.depthMask(dw);
  if(off){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-off,-off*4)}else gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.uniform1f(u.AT,at);gl.uniform1f(u.Mix,mix);const k=dk||this.dk;gl.uniform3f(u.Dk,k[0],k[1],k[2]);const x=xf||[0,0,1,0];gl.uniform4f(u.X,x[0],x[1],x[2],x[3])},
 drawB(B,tex,tex2){if(!B.n)return;const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.dyn);gl.bufferData(gl.ARRAY_BUFFER,B.a.subarray(0,B.n*9),gl.STREAM_DRAW);this.bindV(this.dyn);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex2||tex);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.drawArrays(gl.TRIANGLES,0,B.n)},

 /* --- Ein Bild --- */
 frame(dt){
  if(!this.ok)return;const gl=this.gl,L=World.L,C=World.chunks,t=World.t;this.fn++;this.vis(true);this.size();this.gcTex();
  Input.mouseAge=99;
  if(document.pointerLockElement&&(Game.paused||UI.modalOpen||(typeof Wheel!=='undefined'&&Wheel.on)))try{document.exitPointerLock()}catch(e){}
  const p=Game.player,c=Game.car,f=Game.focus();
  if(!c&&!Game.paused&&!UI.modalOpen){const tr=(Input.down('ArrowRight')?1:0)-(Input.down('ArrowLeft')?1:0);this.yaw+=tr*2.6*dt}
  let ex,ey,ez;
  if(c){this.lookT+=dt;if(this.lookT>2.5)this.look*=Math.pow(.12,dt);this.yaw=c.a+this.look;const D=fpCarDim(c.d.style),side=Game.seat==='pass'?.2:-.2,shM=FPCAR_TYPE[c.type]&&typeof FPCAR_META!=='undefined'&&FPCAR_META[FPCAR_TYPE[c.type]];if(shM)D.eye=min(D.eye,c.d.len*shM.aspect*.86);
   ex=c.x+cos(c.a)*c.d.len*.04-sin(c.a)*c.d.wid*side;ey=c.y+sin(c.a)*c.d.len*.04+cos(c.a)*c.d.wid*side;ez=D.eye+(c.z||0)*.7}
  else if(p){ex=p.x;ey=p.y;const wk=REDUCED?0:abs(sin((p.walk||0)*.62*PI))*.018;ez=FP_EYE*(p.sz||1)+wk-(tileAt(p.x,p.y)===T.WATER?.24:0)
   /* in der Hochbahn: Blick aus dem Wagen, oben auf der Trasse */
   if(typeof Bahn!=='undefined'&&Bahn.gast&&typeof Stadt3D!=='undefined')ez=Stadt3D.HB+.95}
  else{ex=f.x;ey=f.y;ez=FP_EYE}
  this.eye=[ex,ez,ey];
  const v=Render.view;v.hw=v.hh=FP_VIEW;
  /* Licht: Nacht, Abendrot */
  const ph=dayPhase(Game.clock),N=clamp(ph.n/.74,0,1);Render.night=ph.n;this.N=N;
  const wc=hex3(ph.col),W=ph.w;this.wt=[lerp(1,wc[0]*1.05,W*.35),lerp(1,wc[1]*1.05,W*.35),lerp(1,wc[2]*1.05,W*.35)];
  this.dk=[lerp(1,.3,N),lerp(1,.34,N),lerp(1,.52,N)];
  const sky=this.skyTex(),Wd=clamp(W,0,1)*.85*(1-N*.6);
  const top=mix3(mix3([.87,.92,.97],[.08,.1,.2],N),wc,W*.25),grid=mix3([.56,.74,.9],[.22,.28,.45],N);
  /* Horizont = Nebelfarbe: mit gezeichnetem Himmel dessen unterste Reihe (gemessen in tools/boden.py) */
  const hor=sky?mix3(mix3([.93,.945,.925],[.38,.37,.455],N),[.976,.663,.47],Wd):mix3(mix3([.99,.98,.94],[.15,.19,.31],N),wc,W*.55);
  /* Kamera */
  const W_=this.W,H_=this.H,asp=W_/H_,fy=clamp(2*Math.atan(Math.tan(50*PI/180)/asp),60*PI/180,95*PI/180),pt=c?this.pitch*.4:this.pitch;
  const cp=cos(pt),fw=[cp*cos(this.yaw),sin(pt),cp*sin(this.yaw)];let rt=[-fw[2],0,fw[0]];const rl=hypot(rt[0],rt[2])||1;rt=[rt[0]/rl,0,rt[2]/rl];
  const up=[rt[1]*fw[2]-rt[2]*fw[1],rt[2]*fw[0]-rt[0]*fw[2],rt[0]*fw[1]-rt[1]*fw[0]],e=this.eye,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const V=new Float32Array([rt[0],up[0],-fw[0],0,rt[1],up[1],-fw[1],0,rt[2],up[2],-fw[2],0,-dot(rt,e),-dot(up,e),dot(fw,e),1]);
  this.mvp=fpMul(fpPersp(fy,asp,.04,FP_FAR+30),V);this.halfX=Math.atan(Math.tan(fy/2)*asp);this.rt=rt;
  gl.viewport(0,0,W_,H_);gl.clearColor(hor[0],hor[1],hor[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  /* Himmel: das Papier des Blocks mit seinen Karos */
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.useProgram(this.ps);const s=this.us;
  gl.uniform3f(s.Fw,fw[0],fw[1],fw[2]);gl.uniform3f(s.Rt,rt[0],rt[1],rt[2]);gl.uniform3f(s.Up,up[0],up[1],up[2]);gl.uniform2f(s.Tan,Math.tan(fy/2)*asp,Math.tan(fy/2));
  gl.uniform3f(s.Top,...top);gl.uniform3f(s.Hor,...hor);gl.uniform3f(s.Grid,...grid);gl.uniform1f(s.Star,N);
  gl.uniform1f(s.Sky,sky?1:0);gl.uniform1f(s.N,N);gl.uniform1f(s.Wd,Wd);
  if(sky){for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE2+i);gl.bindTexture(gl.TEXTURE_2D,sky[i])}gl.uniform1i(s.S0,2);gl.uniform1i(s.S1,3);gl.uniform1i(s.S2,4);gl.activeTexture(gl.TEXTURE0)}
  gl.disableVertexAttribArray(this.aT);gl.disableVertexAttribArray(this.aC);gl.bindBuffer(gl.ARRAY_BUFFER,this.skyB);gl.enableVertexAttribArray(this.sP);gl.vertexAttribPointer(this.sP,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
  /* Welt */
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(this.pm);const u=this.u;
  gl.uniformMatrix4fv(u.M,false,this.mvp);gl.uniform3f(u.E,ex,ez,ey);gl.uniform3f(u.F,...hor);gl.uniform2f(u.R,FP_FOG0,FP_FAR);gl.uniform3f(u.W,...this.wt);gl.uniform1i(u.A,0);gl.uniform1i(u.B,1);
  /* Sichtbare Abschnitte, nahe zuerst */
  const R=ceil((FP_FAR+6)/CHUNK),ccx=floor(ex/CHUNK),ccy=floor(ey/CHUNK),vis=[];
  for(let cy=ccy-R;cy<=ccy+R;cy++)for(let cx=ccx-R;cx<=ccx+R;cx++){if(cx<0||cy<0||cx*CHUNK>=L.w||cy*CHUNK>=L.h)continue;
   const mx=(cx+.5)*CHUNK-ex,my=(cy+.5)*CHUNK-ey,d=hypot(mx,my);if(d>FP_FAR+6)continue;
   if(d>7&&abs(angDiff(this.yaw,atan2(my,mx)))>this.halfX+Math.atan2(6.5,d)+.06)continue;vis.push({cx,cy,d})}
  vis.sort((a,b)=>a.d-b.d);this.visC=vis;
  /* Boden: die gebackenen Bodenabschnitte der Draufsicht */
  C.frame++;let bake=3;this.upl=4;this.mb=5;
  this.mode({at:0});this.bindV(this.gq);gl.activeTexture(gl.TEXTURE0);
  /* ferne Bodenkarte der ganzen Stadt unter allem, ohne Tiefe: der nahe Boden malt sich drüber */
  const far=this.far(vis);if(far){this.mode({at:0,dw:false,xf:[0,0,far.S,0]});gl.bindTexture(gl.TEXTURE_2D,far.t);gl.drawArrays(gl.TRIANGLES,0,6);this.mode({at:0})}
  for(const q of vis){if(q.d>FP_FOG1+6)continue;const ch=C.fetch(q.cx,q.cy,false);if(ch.dirty&&bake>0){C.bake(ch);ch.dirty=false;bake--}
   gl.bindTexture(gl.TEXTURE_2D,this.groundTex(ch,q.d>22));gl.uniform4f(u.X,q.cx*CHUNK,q.cy*CHUNK,CHUNK,0);gl.drawArrays(gl.TRIANGLES,0,6)}
  this.gcGround();
  /* Was auf der Straße liegt: Läden, Telefone, Fundstücke, Markierungen, gezeichnet wie oben auf den Boden */
  this.overlay(t,ex,ey);
  /* Häuser. Im Kiez dieselben Körper wie in der Draufsicht (Stadt3D): eine Stadt, zwei Kameras */
  {const s3=!!(L.kiez&&typeof Stadt3D!=='undefined'&&Stadt3D.bereit()&&Stadt3D.geo);if(s3!==this.s3on){this.s3on=s3;for(const m of this.meshes.values())if(m.buf)gl.deleteBuffer(m.buf);this.meshes.clear()}
   if(s3){gl.useProgram(this.pm);this.stadt(N)}}
  this.mode({mix:N*.92,cull:true,at:.5});gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.tN);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tA);
  const ms=[];for(const q of vis){const m=this.mesh(q.cx,q.cy);if(m){ms.push(m);if(m.n){this.bindV(m.buf);gl.drawArrays(gl.TRIANGLES,0,m.n)}}}
  this.gcMesh();
  /* Tags an den Wänden */
  this.mode({blend:true,at:.02,dw:false,off:2});this.tags(ms);
  /* Autos */
  this.cars(ex,ey,t);
  /* Bewegliches aus der gemeinsamen Stadt (Züge, Ampelmasten): dieselben Kästen wie in der Draufsicht, Höhe als zweite Achse */
  if(this.s3on){const BW=Stadt3D.beweg(ex,ey,FP_FAR,true),wu=(FPM.white[0]+FPM.white[2])/2,wv=(FPM.white[1]+FPM.white[3])/2,
    um=Q=>{const B=this.B.clear(),a=Q.a;for(let i=0;i<Q.n;i++){const o=i*9;B.v(a[o],a[o+2],a[o+1],wu,wv,[a[o+5],a[o+6],a[o+7],a[o+8]])}return B};
   if(BW.koerper.n){this.mode({at:.01});this.drawB(um(BW.koerper),this.tM)}
   if(BW.licht.n){this.mode({at:.01,dk:[1,1,1]});this.drawB(um(BW.licht),this.tM)}}
  /* Bäume, Leute, Effekte */
  this.mode({at:.5});this.trees(ms,ex,ey);this.props(ex,ey);this.peds(ex,ey,t);
  this.lights(ex,ey,t);this.neonLights();
  this.mode({blend:true,at:.01,dw:false});this.fx(ex,ey,t);
  this.ui2d(t,dt)},
 /* Ferne Bodenkarte (V50): ganze Stadt in einem Bild, erst Farbe je Kachel (Mittel der Bodenbilder),
    dann werden gebackene Abschnitte verkleinert hineingemalt, sobald es sie gibt. Hochgeladen höchstens alle 1,5 s. */
 far(vis){const L=World.L;if(!L)return null;let F=this.fg;
  const bOK=typeof BODEN!=='undefined'&&BODEN.loaded&&Object.keys(BODEN.n).every(k=>!BODEN_SRC[k]||BODEN.ok(k));
  if(!F||F.L!==L||(bOK&&!F.b)){const S=max(L.w,L.h),P=1024,cv=F&&F.cv||document.createElement('canvas');cv.width=cv.height=P;const g=cv.getContext('2d');
   const col=this.farCols(bOK),id=new ImageData(L.w,L.h),d=id.data;
   for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const t=L.t[y*L.w+x];let c=col[t]||col[0];const bk=bodenKey(L,x,y,t);if(bk&&col[bk])c=col[bk];const o=(y*L.w+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}
   const tmp=document.createElement('canvas');tmp.width=L.w;tmp.height=L.h;tmp.getContext('2d').putImageData(id,0,0);
   g.fillStyle=PAPER;g.fillRect(0,0,P,P);g.imageSmoothingEnabled=true;g.drawImage(tmp,0,0,L.w*P/S,L.h*P/S);
   F=this.fg={L,cv,g,S,sc:P/S,b:bOK,ver:new Map(),dirty:true,at:-1e9,t:F&&F.t||this.gl.createTexture()}}
  for(const q of vis){if(q.d>FP_FOG1+6)continue;const ch=World.chunks.map.get(q.cy*4096+q.cx);if(!ch||!ch.low||!ch.ver||ch.dirty)continue;const k=q.cy*4096+q.cx;if(F.ver.get(k)===ch.ver)continue;
   F.ver.set(k,ch.ver);const z=CHUNK*F.sc;F.g.drawImage(ch.low,q.cx*z,q.cy*z,z,z);F.dirty=true}
  const now=performance.now();if(F.dirty&&now-F.at>1500){F.at=now;F.dirty=false;this.upload(F.t,F.cv,true)}
  return F.at>0?F:null},
 farCols(bOK){const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],pap=hx(PAPER);
  const mean=(k,a,fb)=>{if(!bOK||!BODEN.ok(k))return hx(fb);const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.fillStyle=PAPER;g.fillRect(0,0,8,8);g.globalAlpha=a;g.drawImage(BODEN.img[k],0,0,8,8);
   const d=g.getImageData(0,0,8,8).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]}return[r/64|0,gg/64|0,b/64|0]};
  const road=mean('asphalt',.94,'#b9b8b2'),walk=mean('platten',.95,'#d6cfc2'),gras=mean('rasen',1,'#bcd9a8'),hof=mean('hof',.85,'#d9d6cc');
  const c={0:pap,[T.ROAD]:road,[T.RAMPN]:road,[T.RAMPE]:road,[T.RAMPS]:road,[T.RAMPW]:road,[T.WALK]:walk,[T.GRASS]:gras,[T.TREE]:gras,[T.FENCE]:gras,
   [T.WATER]:mean('wasser',1,'#8fc3dd'),[T.SAND]:mean('sand',.9,'#efd9a6'),[T.HOF]:hof,[T.BUILD]:hof,[T.BRIDGE]:hx('#d9cdb6')};
  for(const k in BODEN.n)if(!c[k])c[k]=mean(k,.95,k.startsWith('asphalt')?'#b9b8b2':k.startsWith('rasen')?'#bcd9a8':'#d6cfc2');return c},
 groundTex(c,far){const k=c.cy*4096+c.cx;let e=this.gtex.get(k);
  if(!c.cv||!c.ver)return e?e.t:this.tP;
  const want=far?1:0;
  if(!e||e.ver!==c.ver||(e.low!==want&&!(want===1&&e.low===0))){if(this.upl<=0)return e?e.t:this.tP;this.upl--;
   if(!e){e={t:this.gl.createTexture()};this.gtex.set(k,e)}this.upload(e.t,far?c.low:c.cv,true);e.ver=c.ver;e.low=want}
  e.used=this.fn;return e.t},
 gcGround(){const cap=min(innerWidth,innerHeight)<700?70:130;if(this.gtex.size<=cap)return;const a=[...this.gtex.entries()].filter(([k,e])=>this.fn-(e.used||0)>2).sort((x,y)=>(x[1].used||0)-(y[1].used||0));
  for(let i=0;i<a.length&&this.gtex.size>cap;i++){this.gl.deleteTexture(a[i][1].t);this.gtex.delete(a[i][0])}},
 gcMesh(){if(this.meshes.size<=640)return;const a=[...this.meshes.entries()].sort((x,y)=>x[1].used-y[1].used);for(let i=0;i<a.length&&this.meshes.size>540;i++){if(a[i][1].buf)this.gl.deleteBuffer(a[i][1].buf);this.meshes.delete(a[i][0])}},

 /* --- Kiez: die Körper der Draufsicht (Stadt3D.geo) aus Augenhöhe (V65, 11.11.) ---
    Stadt3D rechnet (x, y, Höhe) mit Stockwerk Stadt3D.F; hier ist die Höhe die zweite Achse und ein Stockwerk FP_FLOOR
    hoch (damit Leute und Autos zu den Türen passen). Je Texturgruppe ein Puffer; neu, sobald Stadt3D neu baut.
    Wände aus dem Baukasten 2 nehmen hier die feine Fassung (atlas), nachts abgedunkelt mit erleuchteten Ladenfronten. */
 stadt(N){const S=Stadt3D,gl=this.gl,zs=1;   /* Höhen genau wie in der Draufsicht (Wunsch des Projektinhabers 11.11.): Stockwerk = Stadt3D.F */
  if(this.s3v!==S.ver){if(this.s3)for(const k in this.s3)gl.deleteBuffer(this.s3[k].buf);this.s3={};this.s3v=S.ver;
   const auf=(k,a,n)=>{const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);this.s3[k]={buf,n}};
   for(const k in S.geo){const b=S.geo[k];if(!b.n)continue;const a=new Float32Array(b.a.subarray(0,b.n*9));for(let i=0;i<b.n;i++){const o=i*9,y=a[o+1];a[o+1]=a[o+2]*zs;a[o+2]=y}auf(k,a,b.n)}
   /* Hochbahn: das gemalte Band auf seiner Höhe, von unten zu sehen */
   const r=World.L.kiez.rail,IM=typeof Hochbahn!=='undefined'?Hochbahn.img():{};
   if(r&&IM.strip&&IM.strip.complete&&IM.strip.naturalWidth){const[ax,ay]=r.a,[bx,by]=r.b,len=hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,nx=-uy,ny=ux,z=S.HB*zs,B=new FPB(256),c=[.62,.62,.64,1];
    const hh=6.4,o0=-.335*hh,Lf=hh*IM.strip.naturalWidth/IM.strip.naturalHeight,p=(s,o)=>[ax+ux*s+nx*o,z,ay+uy*s+ny*o];
    for(let s0=-2;s0<len;s0+=Lf)B.quad4([p(s0,o0),p(s0+Lf,o0),p(s0+Lf,o0+hh),p(s0,o0+hh)],[[0,0],[1,0],[1,1],[0,1]],c,null);
    auf('hb',new Float32Array(B.a.subarray(0,B.n*9)),B.n);this.s3hb=IM.strip}
   else if(IM.strip&&!IM.strip.complete)this.s3v=-1}   /* Band noch nicht geladen: beim nächsten Bild noch einmal */
  /* Texturen */
  if(!this.s3w){const w=mk(4,4),g=w.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,4,4);this.s3w=w}
  if(typeof BK2!=='undefined'&&BK2.ok){if(!BK2.fein&&BK2_SRC.atlas){BK2.fein=new Image();imgLoad(BK2.fein,BK2_SRC.atlas)}
   const f=BK2.fein&&BK2.fein.complete&&BK2.fein.naturalWidth?BK2.fein:BK2.img;
   if(this.s3bT!==f||this.s3bE!==BK2.emit){this.s3bT=f;this.s3bE=BK2.emit;const w=f.naturalWidth,h=f.naturalHeight,n=this.s3bN||(this.s3bN=mk(w,h)),g=n.getContext('2d');
    g.globalCompositeOperation='source-over';g.drawImage(f,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle='rgb(70,78,120)';g.fillRect(0,0,w,h);
    if(BK2.emit){g.globalCompositeOperation='lighter';g.drawImage(BK2.emit,0,0,w,h)}g.globalCompositeOperation='source-over';this.s3bV=(this.s3bV||0)+1}}
  const rep=(k,img)=>{if(!img||!img.naturalWidth)return null;const M=this.s3t||(this.s3t={});let e=M[k];if(!e||e.src!==img){if(e)gl.deleteTexture(e.t);const t=gl.createTexture();this.upload(t,img,true);
    const pot=this.gl2||(!(img.naturalWidth&(img.naturalWidth-1))&&!(img.naturalHeight&(img.naturalHeight-1)));if(pot){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)}e=M[k]={t,src:img}}return e.t};
  for(const k in this.s3){const G=this.s3[k];let t=null,t2=null;
   if(k==='atlas'){this.mode({mix:N*.92,at:.5});t=this.tA;t2=this.tN}
   else if(k==='bk2'&&this.s3bT){this.mode({mix:N*.92,at:.5});t=this.texFor(this.s3bT);t2=this.texFor(this.s3bN,this.s3bV)}
   else if(k==='hb'){this.mode({at:.4});t=this.texFor(this.s3hb)}
   else if(k.startsWith('dach_')){this.mode({at:.5});t=rep(k,DACH.img[k.slice(5)])}
   else this.mode({at:.5});
   if(!t)t=this.texFor(this.s3w);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t2||t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);this.bindV(G.buf);gl.drawArrays(gl.TRIANGLES,0,G.n)}},
 /* --- Häuser eines Abschnitts als Wände, dazu Bäume und Stellen für Tags --- */
 cellFor(st,f,along,line,d,cls,i){if(f===0&&FPA.shopOK){const j=FPSHOP.at(d,along,line);if(j>=0)return FPA.SHOP+j}const off=(line*7)&3,seg=floor((along+off)/4),pos=((along+off)%4+4)%4,hs=(hsh(seg*3+d,line*5+st)+1)/2,ht=(hsh(along*7+d,line*13+f*3)+1)/2,worn=[.45,.2,.05,0][cls]||0;
  if(st===6||st===7)return FPA.idx(st,floor(ht*3.99));
  if(f===0){const ch=FPTPL[floor(hs*FPTPL.length)%FPTPL.length][pos];let v=ch==='s'?0:ch==='d'?1:2;
   if(st===10)v=ch==='d'?0:1;if(st===11)v=ch==='d'?1:0;if(st===9)v=ch==='d'?1:ch==='p'&&hs>.8?2:0;
   if(ht<worn&&st!==9&&st!==11)v=3;return FPA.idx(st,v)}
  let v=floor((hsh(seg*5+(along&1),line+st*31)+1)/2*2.99);if(st===11)v=(along+f)&1;if(st===9)v=hs>.6?1:0;
  if(ht<worn*.6&&st!==9&&st!==11)v=3;return FPA.idx(st,4+v)},
 mesh(cx,cy){const k=cy*4096+cx;let m=this.meshes.get(k);if(m){m.used=this.fn;return m}if(this.mb<=0)return null;this.mb--;
  const L=World.L,B=new FPB(1024),tags=[],trees=[],F=FP_FLOOR,X0=cx*CHUNK,Y0=cy*CHUNK;
  const hgt=(x,y)=>L.inb(x,y)&&L.t[y*L.w+x]===T.BUILD?max(1,L.ht[y*L.w+x]):0;
  for(let y=Y0;y<min(L.h,Y0+CHUNK);y++)for(let x=X0;x<min(L.w,X0+CHUNK);x++){const i=y*L.w+x,tt=L.t[i];
   if(tt===T.TREE){trees.push(x+.5,y+.5,L.st[i]&3,L.stree&&L.stree.has(i)?.74:1);continue}
   if(tt===T.FENCE){this.fenceQ(B,L,x,y);continue}
   if(tt!==T.BUILD||this.s3on)continue;
   const h=max(1,L.ht[i]),st=L.st[i]%12,cls=Viertel.cls(x,y);
   for(let d=0;d<4;d++){const nh=hgt(x+DIRS[d][0],y+DIRS[d][1]);if(nh>=h)continue;let a,b,n;
    if(d===0){a=[x+1,y];b=[x,y];n=[0,0,-1]}else if(d===1){a=[x+1,y+1];b=[x+1,y];n=[1,0,0]}else if(d===2){a=[x,y+1];b=[x+1,y+1];n=[0,0,1]}else{a=[x,y];b=[x,y+1];n=[-1,0,0]}
    const sh=FPSH[d],along=d===0||d===2?x:y,line=d===0?y:d===2?y+1:d===1?x+1:x;
    for(let fl=nh;fl<h;fl++){const uv=FPA.uv(this.cellFor(st,fl,along,line,d,cls,i)),y0=fl*F,y1=(fl+1)*F;B.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],uv,sh,n)}
    const o=.04,ox=n[0]*o,oz=n[2]*o,c0=h*F-.08,c1=h*F+.05,uv=FPA.uv(FPA.idx(st,8));
    B.quad([a[0]+ox,c0,a[1]+oz],[b[0]+ox,c0,b[1]+oz],[b[0]+ox,c1,b[1]+oz],[a[0]+ox,c1,a[1]+oz],uv,sh,n);
    if(nh===0&&(st<6||st===8||st===10)){const u2=((along+line*5)%9+9)%9;if((u2===2||u2===3)&&FPSHOP.tagFree(d===0||d===2,along,line,u2))tags.push({i,a,b,n,along,w:line,half:(d===0||d===1)?(u2===3?0:1):(u2===2?0:1),h})}}}
  const gl=this.gl;m={buf:null,n:B.n,tags,trees,used:this.fn};
  if(B.n){m.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,B.a.subarray(0,B.n*9),gl.STATIC_DRAW)}
  this.meshes.set(k,m);return m},
 fenceQ(B,L,x,y){const isF=(a,b)=>L.get(a,b)===T.FENCE,h=.5,uv=FPA.uv(FPA.FENCE);const ew=isF(x-1,y)||isF(x+1,y),ns=isF(x,y-1)||isF(x,y+1);
  const add=(p,q)=>{B.quad([p[0],0,p[1]],[q[0],0,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],uv,FPW,null);B.quad([q[0],0,q[1]],[p[0],0,p[1]],[p[0],h,p[1]],[q[0],h,q[1]],uv,FPW,null)};
  if(ew||!ns)add([x,y+.5],[x+1,y+.5]);if(ns||!ew)add([x+.5,y],[x+.5,y+1])},
 /* Tags: wer den Block hat, dessen Tag steht an der Wand (wie in der Draufsicht) */
 tags(ms){const Bk=World.blocks,groups=new Map(),F=FP_FLOOR;
  for(const m of ms)for(const q of m.tags){const bid=Bk?Bk.of[q.i]:-1,b=bid>=0?Bk.list[bid]:null,o=b&&b.claim?b.owner:NONE;
   let img;try{img=o===CREW?Tag.sprite():o>=0?Tag.crewSprite(o):Tag.streetSprite(((q.along>>1)+q.w)&7)}catch(e){continue}if(!img||!img.width)continue;
   let B=groups.get(img);if(!B){B=new FPB(64);groups.set(img,B)}
   const y0=.1*F,y1=min(q.h-.08,1.5)*F,ox=q.n[0]*.012,oz=q.n[2]*.012,u0=q.half*.5;
   B.quad([q.a[0]+ox,y0,q.a[1]+oz],[q.b[0]+ox,y0,q.b[1]+oz],[q.b[0]+ox,y1,q.b[1]+oz],[q.a[0]+ox,y1,q.a[1]+oz],[u0,0,u0+.5,1],FPW,null)}
  for(const[img,B]of groups)this.drawB(B,this.texFor(img))},
 inView(x,y,ex,ey,r=1,lim=FP_FOG1+2){const dx=x-ex,dy=y-ey,d=hypot(dx,dy);if(d>lim)return false;return d<r+1.5||abs(angDiff(this.yaw,atan2(dy,dx)))<this.halfX+Math.atan2(r,d)+.05},
 bill(B,x,y,z,w,h,uv,c){const r=this.rt,hx=r[0]*w/2,hz=r[2]*w/2;B.quad([x-hx,z,y-hz],[x+hx,z,y+hz],[x+hx,z+h,y+hz],[x-hx,z+h,y-hz],uv,c,null)},
 trees(ms,ex,ey){const B=this.B.clear();for(const m of ms){const a=m.trees;for(let i=0;i<a.length;i+=4){const x=a[i],y=a[i+1],s=a[i+3];if(!this.inView(x,y,ex,ey,1.2,FP_FAR))continue;
   this.bill(B,x,y,0,1.55*s,2.2*s,FPM.tree(a[i+2]),FPW)}}this.drawB(B,this.tM)},
 /* Stadtmöbel: aufgestellte Bilder aus dem Möbel-Atlas; nachts ein warmer Schein am Laternenkopf */
 props(ex,ey){const P=World.props;if(!P||!FPPROP.ok()||typeof MOEBEL_META==='undefined')return;this.nbF=0;if(this.NB)this.NB.clear();if(this.NG)this.NG.clear();this.neonHeads=[];const B=this.B.clear(),R=ceil((FP_FOG1+2)/8),cx=floor(ex)>>3,cy=floor(ey)>>3,N=this.N||0,heads=this.lampHeads=[];
  for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const arr=P.cells.get((cy+dy)*512+(cx+dx));if(!arr)continue;
   for(const q of arr){if(q.dead)continue;if(q.k==='neon'){this.neon(q,ex,ey);continue}if(q.k==='lamp'&&this.s3on&&Stadt3D.mast()){if(N>.3&&this.inView(q.x,q.y,ex,ey,.8)){const k=Stadt3D.lampKopf(q);heads.push([k[0],k[2],k[1]])}continue}
    const m=MOEBEL_META[q.k],h=FPPROP.H[q.k];if(!m||!h)continue;if(!this.inView(q.x,q.y,ex,ey,.8))continue;
    const z=FPPROP.Z[q.k]||0,w=h*m[4];this.bill(B,q.x,q.y,z,w,h,[m[0],m[1],m[2],m[3]],FPW);
    if(q.k==='lamp'&&N>.3)heads.push([q.x,h-.2,q.y])}}
  if(B.n)this.drawB(B,this.texFor(FPPROP.img));
  /* Münztelefone als aufrechte Bilder (art/fund) */
  if(FUND.has('tel')){const FB=this.FB||(this.FB=new FPB(96));FB.clear();for(const ph of Game.phones){if(!this.inView(ph.x,ph.y,ex,ey,.8))continue;const k=ph.shake>0?'tel_ab':'tel',m=FUND_META[k],h=1.15;this.bill(FB,ph.x,ph.y+.32,0,h*m[4],h,[m[0],m[1],m[2],m[3]],FPW)}
   const put=(k,x,y,h)=>{if(!FUND_META[k]||!this.inView(x,y,ex,ey,.8))return;const m=FUND_META[k];this.bill(FB,x,y,0,h*m[4],h,[m[0],m[1],m[2],m[3]],FPW)};
   for(const e of Street.estates||[])put('verkauf',e.x,e.y+.04,.82);
   const P=Game.player;for(const q of Street.secrets||[])if(!q.found&&(q.hint||P&&hypot(q.x-P.x,q.y-P.y)<3.5))put('versteck',q.x,q.y+.18,.33);
   if(FB.n)this.drawB(FB,this.texFor(FUND.img))}
  const NB=this.NB;if(NB&&NB.n&&NEON.img)this.drawB(NB,this.texFor(NEON.img))},
 /* Leuchtreklame flach an der Hauswand, über der Tür; nachts dazu die Röhren mit Schein (ohne Nachtdunkel, siehe neonLights) */
 neon(q,ex,ey){if(!NEON.loaded)NEON.load();if(!NEON.ok())return;const L=World.L,a=round(cos(q.a-PI/2)),b=round(sin(q.a-PI/2)),tx=floor(q.x),ty=floor(q.y);
  if(L.get(tx+a,ty+b)!==T.BUILD)return;const fl_=max(1,L.h_(tx+a,ty+b)),E={x:a?tx+.5+a*.5:q.x,y:b?ty+.5+b*.5:q.y};
  if(!this.inView(E.x,E.y,ex,ey,.8))return;
  /* nur von der Straßenseite */
  if(a===1?ex>E.x:a===-1?ex<E.x:b===1?ey>E.y:ey<E.y)return;
  const NB=this.NB||(this.NB=new FPB(64)),NG=this.NG||(this.NG=new FPB(64));if(!this.nbF){this.nbF=1}
  const m=NEON.meta(q);if(!m)return;const A=NEON.img,cw=(m[2]-m[0])*A.width,ch=(m[3]-m[1])*A.height,iw=(m[6]-m[4])*cw,ih=(m[7]-m[5])*ch;
  const w=.8,h=w*ih/iw,yc=min(1.28,fl_*FP_FLOOR-.3),tx_=a?0:1,ty_=a?1:0,sg=(b===1||a===-1)?-1:1,o=.03,nx=E.x-a*o,ny=E.y-b*o;
  const P=(u,v)=>[nx+tx_*u*sg,yc+v,ny+ty_*u*sg];
  const iu0=m[0]+(m[2]-m[0])*m[4],iu1=m[0]+(m[2]-m[0])*m[6],iv0=m[1]+(m[3]-m[1])*m[5],iv1=m[1]+(m[3]-m[1])*m[7];
  NB.quad(P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2),[iu0,iv0,iu1,iv1],FPW,null);
  const N=this.N||0;if(N<.12)return;const fl=NEON.fl(q),k=N*fl,c=[k,k,k,k],sw=w/(m[6]-m[4]),shh=h/(m[7]-m[5]),gx0=-w/2-m[4]*sw,gy1=h/2+m[5]*shh,P2=(u,v)=>[nx-a*.01+tx_*u*sg,yc+v,ny-b*.01+ty_*u*sg];
  NG.quad(P2(gx0,gy1-shh),P2(gx0+sw,gy1-shh),P2(gx0+sw,gy1),P2(gx0,gy1),[m[0],m[1],m[2],m[3]],c,null);
  this.neonHeads.push([E.x-a*.4,yc,E.y-b*.4,m[8],m[9],m[10],k])},
 neonLights(){const NG=this.NG;if(!NG||!NG.n||!NEON.glow)return;this.mode({blend:true,at:.003,dk:[1,1,1],dw:false});this.drawB(NG,this.texFor(NEON.glow))},
 /* Leute: aufgestellte Papierfiguren, je nach Blickwinkel vorn, hinten oder Seite */
 peds(ex,ey,t){const groups=new Map(),cw=FW*FS,ch=FH*FS,rt=this.rt;
  for(const p of World.peds){if(p.car||(p===Game.player&&!Game.car))continue;if(!this.inView(p.x,p.y,ex,ey,.6))continue;
   const L=p.fig||(p.fig=crewFig(p.team)),a=figAtlas(L);let B=groups.get(a);if(!B){B=new FPB(64);groups.set(a,B)}
   const AW=a.width,AH=a.height,s=(p.sz||1)*FP_PED,H=s,Wd=s*FW/FH,base=-s*(FH-FBASE)/FH;
   if(p.dead||p.state==='knock'){const al=p.dead?clamp(1.2-((p.deadT||0)-12)/2,0,1):1;if(al<.5)continue;
    /* liegt flach auf der Straße */
    const fa=p.a||0,fx=cos(fa+1.35),fy=sin(fa+1.35),sx=-fy,sy=fx,y=.012,hl=H*.5,hw=Wd*.5;
    const uv=[0,0,cw/AW,ch/AH],P=(u,w)=>[p.x+fx*u+sx*w,y,p.y+fy*u+sy*w];
    B.quad4([P(-hl,-hw),P(-hl,hw),P(hl,hw),P(hl,-hw)],[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]],FPW,null);continue}
   const dx=ex-p.x,dy=ey-p.y,dl=hypot(dx,dy)||1,fc=cos(p.a||0),fs=sin(p.a||0),dt_=(fc*dx+fs*dy)/dl;
   let view=dt_>.72?0:dt_<-.72?1:2;const flip=view===2&&(fc*rt[0]+fs*rt[2])<0;
   if(p.state==='dance')view=(floor(t*3+p.x)&1)?2:0;
   const moved=p.walk!==p._fpw;p._fpw=p.walk;if(moved)p._fpt=t;const walking=t-(p._fpt||-9)<.15,pose=walking?1+(floor((p.walk||0)*.62)&1):0;
   let u0=pose*cw/AW,u1=(pose+1)*cw/AW;if(flip){const q=u0;u0=u1;u1=q}
   const sink=tileAt(p.x,p.y)===T.WATER?-H*.42:0,bob=walking?abs(sin((p.walk||0)*.62*PI))*.02:0;
   this.bill(B,p.x,p.y,base+sink+bob,Wd,H,[u0,view*ch/AH,u1,(view+1)*ch/AH],FPW)}
  for(const[a,B]of groups)this.drawB(B,this.texFor(a))},
 /* Autos */
 cars(ex,ey,t){const gl=this.gl,glow=this.glowB||(this.glowB=new FPB(256));glow.clear();
  for(const c of World.cars){if(c.sunk&&c.remove===undefined)continue;if(!this.inView(c.x,c.y,ex,ey,c.d.len))continue;
   /* eigenes Auto am Steuer (und im Taxi hinten) nicht von außen zeichnen: das Armaturenbrett bzw. die Rückbank steht davor */
   if(c===Game.car&&(Game.seat!=='pass'||c.type==='taxi'))continue;
   const sh=FPSHEET.get(c),B=this.B.clear(),D=fpCarDim(c.d.style),col=c.dead?FPDARK:FPW,z=(c.z||0)*.7-(c.sunk?.3:0);
   const a=c.a,fx=cos(a),fy=sin(a),rx=-fy,ry=fx,len=c.d.len,wid=c.d.wid*(D.moped?.55:1);
   if(sh){const P=(u,v,h)=>[c.x+fx*u+rx*v,z+h,c.y+fy*u+ry*v],N=(u,v,h)=>[fx*u+rx*v,h,fy*u+ry*v];fpCarHuelle(c,sh,B,P,N,col,D);
    gl.disable(gl.CULL_FACE);this.mode({cull:true,at:.5});this.drawB(B,this.texFor(sh.cv))}
   else{const cv=FPCAR.tex(c);
   const box=(cOff,l,w,y0,y1,uvS,uvF,uvB,uvT)=>{const ox=c.x+fx*cOff,oy=c.y+fy*cOff,P=(u,v,h)=>[ox+fx*u+rx*v,z+h,oy+fy*u+ry*v],l2=l/2,w2=w/2;
    const BLb=P(-l2,w2,y0),BRb=P(l2,w2,y0),BRt=P(l2,w2,y1),BLt=P(-l2,w2,y1),FLb=P(l2,-w2,y0),BkLb=P(-l2,-w2,y0),FLt=P(l2,-w2,y1),BkLt=P(-l2,-w2,y1);
    const nR=[rx,0,ry],nL=[-rx,0,-ry],nF=[fx,0,fy],nB=[-fx,0,-fy];
    /* rechte Seite: hinten links, vorn rechts; linke Seite gespiegelt */
    B.quad(BLb,BRb,BRt,BLt,uvS,col,nR);B.quad(FLb,BkLb,BkLt,FLt,[uvS[2],uvS[1],uvS[0],uvS[3]],col,nL);
    if(uvF)B.quad(BRb,FLb,FLt,BRt,uvF,col,nF);if(uvB)B.quad(BkLb,BLb,BLt,BkLt,uvB,col,nB);
    if(uvT)B.quad4([BkLt,BLt,BRt,FLt],[[uvT[0],uvT[1]],[uvT[0],uvT[3]],[uvT[2],uvT[3]],[uvT[2],uvT[1]]],col,[0,1,0])};
   const S=v=>[v[0]/512,v[1]/256,v[2]/512,v[3]/256];
   if(D.tall)box(0,len,wid,0,D.bh,S([4,4,252,120]),S([4,132,124,252]),S([132,132,252,252]),S([256,0,512,128]));
   else{box(0,len,wid,0,D.bh,S([4,58,252,120]),S([4,132,124,188]),S([132,132,252,188]),S([256,0,512,128]));
    if(!D.moped)box(-len*.04,len*.56,wid*.86,D.bh,D.ch,S([44,6,192,64]),S([4,196,124,252]),S([132,196,252,252]),S([256+256*.18,128*.07,256+256*.74,128*.93]))}
   gl.disable(gl.CULL_FACE);this.mode({cull:true,at:.5});this.drawB(B,this.texFor(cv))}
   if(c.dead)continue;
   /* Licht: Scheinwerfer, Rücklichter, Taxischild, Blaulicht */
   const yL=z+D.bh*(D.tall?.12:.45),yH=yL+.05,fr=len/2+.006,lp=(u,v,col)=>{const ox=c.x+fx*u+rx*v,oy=c.y+fy*u+ry*v,s=.045;glow.quad([ox-rx*s,yL,oy-ry*s],[ox+rx*s,yL,oy+ry*s],[ox+rx*s,yH,oy+ry*s],[ox-rx*s,yH,oy-ry*s],FPM.white,col,null)};
   if(this.N>.2){lp(fr,-wid*.33,[1,.92,.55,1]);lp(fr,wid*.33,[1,.92,.55,1]);lp(-fr,-wid*.34,[1,.2,.15,1]);lp(-fr,wid*.34,[1,.2,.15,1])}
   const roof=z+D.ch+.005;
   if(c.type==='taxi'&&!c.pass.length&&c.driver&&!c.driver.isPlayer&&!c.mine){const s=.06;glow.quad([c.x-rx*s,roof,c.y-ry*s],[c.x+rx*s,roof,c.y+ry*s],[c.x+rx*s,roof+.06,c.y+ry*s],[c.x-rx*s,roof+.06,c.y-ry*s],FPM.white,[1,.85,.15,1],null);
    glow.quad([c.x-fx*s,roof,c.y-fy*s],[c.x+fx*s,roof,c.y+fy*s],[c.x+fx*s,roof+.06,c.y+fy*s],[c.x-fx*s,roof+.06,c.y-fy*s],FPM.white,[1,.85,.15,1],null)}
   if(c.type==='cop'&&c.ai==='chase'){const on=floor(t*7)%2;for(const sg of[-1,1]){const lit=(sg<0)===!!on,ox=c.x+rx*sg*.07,oy=c.y+ry*sg*.07,s=.05,cl=lit?[1,.16,.12,1]:[.45,.08,.06,1];
    glow.quad([ox-fx*s,roof,oy-fy*s],[ox+fx*s,roof,oy+fy*s],[ox+fx*s,roof+.05,oy+fy*s],[ox-fx*s,roof+.05,oy-fy*s],FPM.white,cl,null);glow.quad([ox-rx*s,roof,oy-ry*s],[ox+rx*s,roof,oy+ry*s],[ox+rx*s,roof+.05,oy+ry*s],[ox-rx*s,roof+.05,oy-ry*s],FPM.white,cl,null)}}}
  gl.disable(gl.CULL_FACE)},
 lights(){if(!this.glowB||!this.glowB.n)return;this.mode({at:.01,dk:[1,1,1]});this.drawB(this.glowB,this.tM)},
 /* Funken, Rauch, Flammen, Schüsse, geworfene Flaschen */
 fx(ex,ey,t){const B=this.B.clear();
  for(const f of World.fx){if(!this.inView(f.x,f.y,ex,ey,.5)||hypot(f.x-ex,f.y-ey)<.9)continue;const k=f.t/f.max;
   if(f.k==='flame'){const s=(f.s||.2)*2.2;this.bill(B,f.x,f.y,.05+(1-k)*.5,s,s,FPM.flame,[1,1,1,clamp(k*1.6,0,1)])}
   else if(f.k==='smoke'){const s=(f.s||.3)*2.6*(1.4-k*.4);this.bill(B,f.x,f.y,.1+(1-k)*.8,s,s,FPM.smoke,[.85,.85,.86,k*.8])}
   else if(f.k==='puff'){const s=(f.s||.2)*2;this.bill(B,f.x,f.y,.02,s,s*.7,FPM.smoke,[1,1,1,k*.6])}
   else if(f.k==='dot'){const s=(f.s||.06)*2.2,c=hex3(f.c||INK);this.bill(B,f.x,f.y,.12+(1-k)*.2,s,s,FPM.blob,[c[0],c[1],c[2],k])}}
  const line=(x0,y0,x1,y1,h,w,c)=>{const dx=x1-x0,dy=y1-y0,l=hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;B.quad([x0-nx,h,y0-ny],[x1-nx,h,y1-ny],[x1+nx,h,y1+ny],[x0+nx,h,y0+ny],FPM.white,c,null);B.quad([x0,h-w,y0],[x1,h-w,y1],[x1,h+w,y1],[x0,h+w,y0],FPM.white,c,null)};
  for(const b of World.shots){if(b.flame)continue;if(!this.inView(b.x,b.y,ex,ey,2))continue;if(b.rocket){this.bill(B,b.x,b.y,.32,.18,.18,FPM.flame,FPW);continue}const c=hex3(b.col||'#22222a');line(b.px,b.py,b.x,b.y,.36,.012,[c[0],c[1],c[2],1])}
  for(const b of World.thrown||[]){if(!this.inView(b.x,b.y,ex,ey,1))continue;this.bill(B,b.x,b.y,.25+(b.z||0)*.5,.08,.16,FPM.white,[.31,.61,.42,1])}
  this.drawB(B,this.tM)},

 /* --- Draufsicht-Schicht für den Boden: alles Flache aus Render, rund um die Kamera --- */
 overlay(t,ex,ey){const R=Render,N=FP_OVN,S=N/(FP_OVR*2),small=min(innerWidth,innerHeight)<700;
  if(!this.ovFresh||this.fn%(small?3:2)===0){const ocx=floor(ex),ocy=floor(ey),g=this.oc;
   const sv={g:R.g,view:R.view,ox:R.ox,oy:R.oy,W:R.W,H:R.H,flat:R.flat};
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,N,N);
   R.g=g;R.view={cx:ocx,cy:ocy,zoom:S,hw:FP_OVR,hh:FP_OVR};R.ox=N/2-ocx*S;R.oy=N/2-ocy*S;R.W=R.H=N;R.flat=true;
   const run=f=>{try{f()}catch(e){if(!this.warned){this.warned=1;console.warn('Ego-Sicht Boden:',e)}}};
   run(()=>{R.world();R.tags(t)});run(()=>{R.world();Rennen.draw(g,t)});run(()=>{R.world();R.props()});run(()=>{R.world();R.cyphers(t)});run(()=>{R.world();R.shops()});
   run(()=>{R.world();R.phones(t)});run(()=>{R.world();R.pickups(t)});run(()=>{R.world();Street.draw(g,t)});
   run(()=>{R.world();g.fillStyle='rgba(30,32,40,.24)';for(const p of World.peds){if(p.car||p.dead||abs(p.x-ocx)>FP_OVR||abs(p.y-ocy)>FP_OVR)continue;g.beginPath();g.ellipse(p.x+.04,p.y+.05,.2,.1,0,0,TAU);g.fill()}
    for(const c of World.cars){if(c.sunk||abs(c.x-ocx)>FP_OVR||abs(c.y-ocy)>FP_OVR)continue;g.save();g.translate(c.x+.05,c.y+.06);g.rotate(c.a);g.beginPath();rrect(g,-c.d.len/2,-c.d.wid/2,c.d.len,c.d.wid,.1);g.fill();
     /* dunkler Kontaktschatten direkt unter der Karosserie, damit das gezeichnete Auto auf dem Boden steht */
     g.translate(-.05,-.06);g.fillStyle='rgba(20,20,26,.32)';g.beginPath();rrect(g,-c.d.len*.46,-c.d.wid*.44,c.d.len*.92,c.d.wid*.88,.12);g.fill();g.fillStyle='rgba(30,32,40,.24)';g.restore()}});
   run(()=>{R.world();Street.drawTop(g,t)});run(()=>{R.world();Heist.draw(g,t)});run(()=>{R.world();Rennen.drawTop(g,t)});run(()=>{R.world();R.markers(t)});run(()=>{R.world();R.pings()});
   R.g=sv.g;R.view=sv.view;R.ox=sv.ox;R.oy=sv.oy;R.W=sv.W;R.H=sv.H;R.flat=sv.flat;
   this.upload(this.tO,this.oc.canvas,true);this.ovAt=[ocx,ocy];this.ovFresh=true}
  const[ox,oy]=this.ovAt,gl=this.gl;this.mode({blend:true,at:.01,dw:false,off:1,xf:[ox-FP_OVR,oy-FP_OVR,FP_OVR*2,0]});
  this.bindV(this.gq);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tO);gl.drawArrays(gl.TRIANGLES,0,6)},

 /* --- Bildschirm: Fadenkreuz, Waffe in der Hand, Zielpfeil, Sprüche --- */
 proj(x,h,y){const m=this.mvp,cx=m[0]*x+m[4]*h+m[8]*y+m[12],cy=m[1]*x+m[5]*h+m[9]*y+m[13],w=m[3]*x+m[7]*h+m[11]*y+m[15];if(w<.05)return null;return[(cx/w*.5+.5)*this.W,(.5-cy/w*.5)*this.H,w]},
 ui2d(t,dt){const g=this.uc,W=this.W,H=this.H,d=this.dpr,p=Game.player,c=Game.car,S=min(W,H);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  /* Laternenschein nachts: weicher Lichthof um den Laternenkopf (wird mit der Entfernung kleiner und blasser) */
  if(this.lampHeads&&this.lampHeads.length){const N=this.N||0;g.save();g.globalCompositeOperation='lighter';
   for(const[x,h,y]of this.lampHeads){const q=this.proj(x,h,y);if(!q||q[2]>FP_FOG1)continue;const r=H*.22/q[2],a=N*.55*clamp(1-q[2]/FP_FOG1,0,1);if(r<2||a<.02)continue;
    const gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);gr.addColorStop(0,`rgba(255,226,160,${a})`);gr.addColorStop(.35,`rgba(255,190,110,${a*.45})`);gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(q[0]-r,q[1]-r,r*2,r*2)}
   g.restore()}
  /* Neonschein: farbiger Hof vor dem Schild */
  if(this.neonHeads&&this.neonHeads.length){g.save();g.globalCompositeOperation='lighter';
   for(const[x,h,y,r_,g_,b_,k]of this.neonHeads){const q=this.proj(x,h,y);if(!q||q[2]>FP_FOG1)continue;const r=H*.3/q[2],a=k*.4*clamp(1-q[2]/FP_FOG1,0,1);if(r<2||a<.02)continue;
    const gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);gr.addColorStop(0,`rgba(${r_},${g_},${b_},${a})`);gr.addColorStop(.4,`rgba(${r_},${g_},${b_},${a*.35})`);gr.addColorStop(1,`rgba(${r_},${g_},${b_},0)`);g.fillStyle=gr;g.fillRect(q[0]-r,q[1]-r,r*2,r*2)}
   g.restore()}
  /* Sprüche und Sprechblasen über den Köpfen */
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const w of World.words){const q=this.proj(w.x,w.pop?.75:.9,w.y);if(!q||q[2]>28)continue;const a=w.t/w.max,s=clamp(w.sz*H*.42/q[2],10*d,90*d);
   g.save();g.translate(q[0],q[1]);g.rotate(w.r||0);g.globalAlpha=min(1,a*2.2);g.font=`${s}px ${w.pop?'"Permanent Marker"':'"Patrick Hand"'}, sans-serif`;g.lineWidth=s*.18;g.strokeStyle=w.pop?'#fff':PAPER;g.fillStyle=w.pop&&w.col==='#26262a'?COPRED:w.col;
   try{Kohle.fillText(g,w.s,0,0,true)}catch(e){g.strokeText(w.s,0,0);g.fillText(w.s,0,0)}g.restore()}
  g.globalAlpha=1;
  for(const b of World.says){const pp=b.p,q=this.proj(pp.x,.86*(pp.sz||1)*FP_PED/.74,pp.y);if(!q||q[2]>22)continue;const fs=round(clamp(H*.3/q[2],11*d,22*d));g.font=`${fs}px "Patrick Hand", sans-serif`;
   const w=g.measureText(b.s).width+fs*.8,h=fs*1.35,x=clamp(q[0]-w/2,6,W-w-6),y=q[1]-h-fs*.5;g.globalAlpha=min(1,b.t*3);g.fillStyle='#fffef8';g.strokeStyle=INK;g.lineWidth=1.5*d;
   g.beginPath();rrect(g,x,y,w,h,h*.4);g.fill();g.stroke();g.beginPath();g.moveTo(q[0]-fs*.25,y+h-1);g.lineTo(q[0],y+h+fs*.4);g.lineTo(q[0]+fs*.25,y+h-1);g.closePath();g.fill();g.fillStyle=INK;g.fillText(b.s,x+w/2,y+h/2+1)}
  g.globalAlpha=1;
  /* Ziel: Pfeil über dem Ziel, sonst am Rand */
  const tg=M.target()||Game.hint();
  if(tg){const f=Game.focus(),dd=hypot(tg.x-f.x,tg.y-f.y);if(dd>1.6){const q=this.proj(tg.x,1.25+sin(t*4)*.06,tg.y),ang=angDiff(this.yaw,atan2(tg.y-this.eye[2],tg.x-this.eye[0]));
    const s=clamp(S*.05,14*d,40*d);
    if(q&&abs(ang)<this.halfX*.95&&q[1]>s&&q[1]<H-s){this.arrow(g,q[0],q[1],PI/2,s*clamp(8/q[2],.6,1.4))}
    else{const ex=W/2+sin(ang)*W*.42,ey=H/2-cos(ang)*H*.36;this.arrow(g,ex,ey,ang-PI/2,s)}}}
  /* Fadenkreuz */
  if(p&&!p.dead){const cx=W/2,cy=H/2,r=6*d;g.lineCap='round';for(const[lw,col]of[[4*d,'rgba(255,255,255,.8)'],[2*d,INK]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(cx-r*2,cy);g.lineTo(cx-r*.7,cy);g.moveTo(cx+r*.7,cy);g.lineTo(cx+r*2,cy);g.moveTo(cx,cy-r*2);g.lineTo(cx,cy-r*.7);g.moveTo(cx,cy+r*.7);g.lineTo(cx,cy+r*2);g.stroke()}}
  if(p&&!c&&!p.dead)this.lit(g,W,H,l=>this.hand(l,W,H,t,dt));else if(p&&c&&!p.dead&&Game.seat!=='pass')this.cockpit(g,W,H,t,dt,c);
  else if(p&&c&&!p.dead&&c.type==='taxi'&&FPH.has('ruecksitz'))this.backseat(g,W,H,t,dt,c);
  if(!(c&&Game.seat==='pass'))this.ts=null;if(!Game.paused)FPH.tick(dt);
  if(Rennen.on)try{Rennen.hud(g,W,H)}catch(e){}
  if(Game.hurtFlash>0){g.fillStyle=`rgba(209,47,43,${Game.hurtFlash*.5})`;g.fillRect(0,0,W,H)}},
 arrow(g,x,y,a,s){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=COPRED;g.strokeStyle='#fff';g.lineWidth=s*.12;g.lineJoin='round';g.beginPath();g.moveTo(s*.7,0);g.lineTo(-s*.3,-s*.55);g.lineTo(-s*.08,0);g.lineTo(-s*.3,s*.55);g.closePath();g.stroke();g.fill();g.strokeStyle=INK;g.lineWidth=s*.05;g.stroke();g.restore()},
 /* Waffe in der rechten Hand wie im alten Doom, mit Rückstoß und Mündungsfeuer */
 hand(g,W,H,t,dt){const p=Game.player,S=min(W,H),Sm=Street;
  if(p.cd>this.lastCd+.001){this.kick=1;this.act=.32}this.lastCd=p.cd||0;if(this.kickHold)this.kick=this.kickHold;else this.kick=max(0,this.kick-dt*5);this.act=max(0,(this.act||0)-dt);
  /* Gitarre: jeder Ton schlägt kurz an */
  if(typeof Busk!=='undefined'){if(Busk.i!==this.bI){if(this.bI!==undefined&&Busk.on)this.strum=.16;this.bI=Busk.i}}this.strum=max(0,(this.strum||0)-dt);
  /* Rauchen: K halten zieht (Hand zum Mund), danach kurz ausatmen */
  if(Sm.holding){const it=Game.rolled[0];this.smk=it&&it.kind==='joint'?'joint':'kippe';this.pull=min(1,(this.pull||0)+dt*3)}
  else{if(this.pull>.3)this.puff=1.5;this.pull=max(0,(this.pull||0)-dt*4)}this.puff=max(0,(this.puff||0)-dt);
  const smoking=(this.pull>0||this.puff>0)&&this.smk&&FPH.has(this.smk);
  if(Game.spraying)this.sprT=.3;this.sprT=max(0,(this.sprT||0)-dt);
  const kimg=Street.konsumImg&&Street.konsumImg();
  const wp0=kimg&&FPH.has(kimg)?'#'+kimg:smoking?'~'+this.smk:this.sprT>0?'dose':Busk&&Busk.on?'gitarre':Game.wp||'faust';
  /* Waffenwechsel: alte Waffe runter, neue hoch */
  if(wp0!==this.hwp){const ab=wp0[0]==='#'&&this.hwp&&this.hwp[0]==='#';this.hprev=this.hwp;this.hwp=wp0;this.hswap=this.hprev===undefined||ab?0:.3}
  if(this.hswap>0)this.hswap=max(0,this.hswap-dt);
  const out=this.hswap>.15,wp=out?this.hprev:wp0,drop=this.hswap>0?(out?(.3-this.hswap)/.15:this.hswap/.15):0;
  if(wp&&wp[0]==='#'){this.konsumDraw(g,W,H,t,wp.slice(1),drop);return}
  if(wp&&wp[0]==='~'){this.smokeImg(g,W,H,t,wp.slice(1),drop);return}
  if(wp&&FPH.has(wp)){this.handImg(g,W,H,t,wp,drop);return}
  g.save();g.translate(0,drop*S*.5);this.handOld(g,W,H,t,dt,wp==='faust'?null:wp);g.restore()},
 /* nachts dunkler: in eine eigene Ebene zeichnen, abdunkeln, dann aufs Bild */
 lit(g,W,H,fn){const n=dayPhase(Game.clock).n;if(n<.05||W<1||H<1){fn(g);return}if(!this.lc||this.lc.width!==W||this.lc.height!==H)this.lc=mk(W,H);const l=this.lc.getContext('2d');l.setTransform(1,0,0,1,0,0);l.clearRect(0,0,W,H);fn(l);
  l.globalCompositeOperation='source-atop';l.fillStyle=`rgba(14,18,40,${(n*.55).toFixed(3)})`;l.fillRect(0,0,W,H);l.globalCompositeOperation='source-over';g.drawImage(this.lc,0,0)},
 /* Bild zeichnen und den Ärmel bis an den Bildrand verlängern, falls das Bild nicht bis an den Rand reicht */
 drawExt(g,img,x,y,w,h,W,H){g.drawImage(img,0,0,img.width,img.height,x,y,w,h);const e=img.sleeveEdge;if(!e)return;const iw=e.width,f=w/iw;
  g.drawImage(e,0,0,iw,1,x,y+h-f,w,max(W,H))},
 /* Lage der Hand: Schusswaffen mit der Mündung knapp unter dem Fadenkreuz, alles andere unten mittig */
 handBox(k,W,H){const M=FPH_META[k],r=M.w/M.h;
  /* Schusswaffen: Laufmündung knapp unter und rechts vom Fadenkreuz, der Lauf zeigt also aufs Ziel */
  if(FPH_FIRE.has(k)){const[mx,my]=FPH_MUZ[k]||[M.mx,M.my],S=min(W,H),ty=H*.5+S*.04,ih=min((H*1.14-ty)/(1-my),W*1.3/r,H*1.2),iw=ih*r;return[W/2+S*.012-mx*iw,ty-my*ih,iw,ih]}
  const sz=FPH_SIZE[k.replace(/_b$/,'')]||.66,ih=min(H*sz,W*1.25/r),iw=ih*r;return[W/2-iw*.5,H-ih,iw,ih]},
 handImg(g,W,H,t,k,drop){const p=Game.player,S=min(W,H),fire=FPH_FIRE.has(k),kk=this.kick;
  /* zweites Bild für Schlag, Wurf und Anschlag */
  const thrown=/^(flasche|tinte|granate)$/.test(k),act=fire?false:k==='gitarre'?this.strum>0:(this.act>0||(thrown&&p.throwT>0));
  const kb=act&&FPH.has(k+'_b')?k+'_b':k,M=FPH_META[kb],[skin,sl]=FPH.colors(),img=FPH.get(kb,skin,sl);
  const walking=t-(p._fpt||-9)<.15,ph=(p.walk||0)*.62*PI,bx=walking&&!REDUCED?sin(ph)*S*.014:sin(t*1.3)*S*.003,by=walking&&!REDUCED?abs(cos(ph))*S*.02:sin(t*2.1)*S*.004;
  let[x0,y0,iw,ih]=this.handBox(kb,W,H);x0+=bx;y0+=by+(fire?kk*S*.045:0)+drop*ih*.9;const sc=fire?1+kk*.03:1+kk*.08;
  g.save();g.translate(x0+iw*.5,y0+ih);g.rotate(fire?-kk*.035:0);g.scale(sc,sc);g.translate(-iw*.5,-ih);
  this.drawExt(g,img,0,0,iw,ih,W,H);
  
  /* Sprühnebel aus der Düse */
  if(k==='dose'&&this.sprT>.2){const nx=M.mx*iw,ny=M.my*ih,col=Tag.col||COPRED;g.fillStyle=col;
   const a0=-PI/2-.18;
   for(let i=0;i<70;i++){const u=random(),a=a0+(random()-.5)*(.25+u*.5),r=S*(.01+u*.24);g.globalAlpha=(.75*(1-u)+.08)*(.5+random()*.5);g.beginPath();g.arc(nx+cos(a)*r,ny+sin(a)*r,S*(.017*(1-u)+.003),0,TAU);g.fill()}g.globalAlpha=1}
  /* Mündungsfeuer an der Spitze der Waffe */
  if(kk>.45&&fire){const MZ=FPH_MUZ[k]||[M.mx,M.my],mx=MZ[0]*iw,my=MZ[1]*ih,R=S*.075*kk;
   /* Leuchtspur von der Mündung Richtung Fadenkreuz (nicht bei Flamme, Blitz, Rakete) */
   if(kk>.7&&!/^(flamme|blitz|rakete)$/.test(k)){const ix=(W/2-(x0+iw*.5))/sc+iw*.5,iy=(H/2-(y0+ih))/sc+ih,f=.55+random()*.3;g.strokeStyle='rgba(255,236,170,.85)';g.lineWidth=S*.004;g.lineCap='round';g.beginPath();g.moveTo(mx+(ix-mx)*.15,my+(iy-my)*.15);g.lineTo(mx+(ix-mx)*f,my+(iy-my)*f);g.stroke()}
   if(k==='blitz'){g.strokeStyle='#8fe3ff';g.lineWidth=S*.006;g.shadowColor='#4fc3ff';g.shadowBlur=S*.03;for(let i=0;i<4;i++){g.beginPath();let x=mx,y=my;g.moveTo(x,y);for(let j=0;j<5;j++){x+=(random()-.5)*R*.9;y-=R*.25;g.lineTo(x,y)}g.stroke()}g.shadowBlur=0}
   else if(k==='flamme'){const gr=g.createRadialGradient(mx,my-R*.6,0,mx,my-R*.6,R*2.2);gr.addColorStop(0,'rgba(255,240,150,.95)');gr.addColorStop(.4,'rgba(255,140,30,.8)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(mx,my-R*.8,R*1.2,R*2.2,0,0,TAU);g.fill()}
   else{const gr=g.createRadialGradient(mx,my,0,mx,my,R*2);gr.addColorStop(0,'rgba(255,250,200,.95)');gr.addColorStop(.35,'rgba(255,190,60,.75)');gr.addColorStop(1,'rgba(255,120,0,0)');g.fillStyle=gr;g.beginPath();g.arc(mx,my,R*2,0,TAU);g.fill();
    g.fillStyle='#fff6c8';g.strokeStyle='#ff8400';g.lineWidth=S*.004;g.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU+t*7,rr=i%2?R*.35:R*(.8+random()*.5);g.lineTo(mx+cos(a)*rr,my+sin(a)*rr*.8)}g.closePath();g.fill();g.stroke()}}
  g.restore()},
 /* Kippe oder Joint: beim Ziehen geht die Hand hoch zum Mund (Glut wird hell), danach Rauch ausatmen */
 /* Stoff nehmen (Street.konsum): Handbild A, dann B; leicht nach unten zum Mund */
 konsumDraw(g,W,H,t,k,drop){const[skin,sl]=FPH.colors(),S=min(W,H),K=Street.konsum,ph=K?clamp(K.t/K.dur,0,1):0;let[x0,y0,iw,ih]=this.handBox(k,W,H);
  /* zweite Hälfte: näher ran (zum Gesicht), bei der Line kräftiger */
  const z=ph>.5?1+(k==='line'?.35:.08)*min(1,(ph-.5)*3):1;if(z>1){const cx=x0+iw/2,by=y0+ih;iw*=z;ih*=z;x0=cx-iw/2;y0=by-ih*.92}
  y0+=drop*ih*.6+(ph>.5?(ph-.5)*S*.06:0)+(REDUCED?0:sin(t*5)*S*.003);this.drawExt(g,FPH.get(k,skin,sl),x0,y0,iw,ih,W,H)},
 startDreh(ware){if(this.ts)return;this.ts={st:'dreh1',n:0,t:0,ware:ware||null}},
 smokeImg(g,W,H,t,k,drop){const S=min(W,H),pl=this.pull||0,pf=this.puff||0,kb=pl<.2&&pf>0&&FPH.has(k+'_b')?k+'_b':k,M=FPH_META[kb],[skin,sl]=FPH.colors(),img=FPH.get(kb,skin,sl);
  let[x0,y0,iw,ih]=this.handBox(kb,W,H);const e=pl*pl*(3-2*pl);
  x0+=(W/2-(x0+M.mx*iw))*e*.55;y0+=H*.06*(1-e)+drop*ih*.9+sin(t*1.7)*S*.004;const sc=1+e*.4;
  g.save();g.translate(x0+iw*.5,y0+ih);g.scale(sc,sc);g.translate(-iw*.5,-ih);this.drawExt(g,img,0,0,iw,ih,W,H);
  
  if(pl>0){const ch=Street.charge||0,em=FPH_EMBER[kb]||[M.mx,M.my],gx=em[0]*iw,gy=em[1]*ih,gr=g.createRadialGradient(gx,gy,0,gx,gy,S*(.02+ch*.04));gr.addColorStop(0,'rgba(255,230,140,'+(.5+ch*.5)+')');gr.addColorStop(.4,'rgba(255,90,20,'+(.35+ch*.4)+')');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.beginPath();g.arc(gx,gy,S*(.02+ch*.04),0,TAU);g.fill()}
  g.restore();
  /* Ausatmen: graue Wolke aus der Bildmitte */
  if(pf>0){const u=1-pf/1.5;for(let i=0;i<9;i++){const a=i*2.39,r=S*(.05+u*.35)*(0.4+(i%3)*.3),x=W/2+cos(a)*r*1.3,y=H*.62-u*H*.25+sin(a)*r*.5;
   g.globalAlpha=.35*(1-u)*(k==='joint'?1.2:1);g.fillStyle=k==='joint'?'#d8dcc8':'#e4e4e0';g.beginPath();g.arc(x,y,S*(.06+u*.14),0,TAU);g.fill()}g.globalAlpha=1}},
 /* Am Steuer: Armaturenbrett mit Tacho, Drehzahl und Radio, Lenkrad mit Händen, Schalthand, Finger am Radio */
 cockpit(g,W,H,t,dt,c){if(!FPH.has('dash')||!FPH.has('lenkrad'))return;const S=min(W,H),[skin,sl]=FPH.colors();
  if(c.gear!==this.cGear){if(this.cGear!==undefined)this.shT=.7;this.cGear=c.gear}this.shT=max(0,(this.shT||0)-dt);
  if(Snd.station!==this.cSt){if(this.cSt!==undefined)this.tipT=.8;this.cSt=Snd.station}this.tipT=max(0,(this.tipT||0)-dt);
  const sp=hypot(c.vx||0,c.vy||0),gt=(GEARS[c.gear]||GEARS[1]).top,top=c.d.top||9;
  this.speedN=lerp(this.speedN||0,clamp(sp/(top*1.15),0,1),min(1,dt*6));
  this.rpmN=lerp(this.rpmN||0,clamp(.12+sp/(top*gt)*.78+(c.thr>0?.08:0)+sin(t*31)*.006,0,1),min(1,dt*5));
  const bump=sin(t*13)*S*.002*min(1,sp/3);
  /* Innenraum: ganzes gezeichnetes Auto von innen (Scheiben frei), sonst nur das Armaturenbrett auf dunklem Grund */
  /* Umschauen im Auto (V81): Der Innenraum gehört zum Auto, nicht zum Blick. Schaut man zur Seite, wandert er mit dem
     Winkel aus dem Bild, statt mit dem Kopf mitzudrehen (sonst sieht es aus, als drehe sich das ganze Auto). */
  const pan=-(W/2)*Math.tan(clamp(this.look||0,-1.25,1.25))/Math.tan(this.halfX||.7);this.cPan=pan;
  const inn=FPH.has('innen'),night=dayPhase(Game.clock).n;let K;
  if(inn){const M=FPH_META.innen,ar=M.h/M.w,ih=max(W*1.362*ar,H*1.38),iw=ih/ar,x0=W/2-.392*iw+pan,y0=H*.6-.455*ih+bump;
   K={P:(fx,fy)=>[x0+fx*iw,y0+fy*ih],w:iw,gauges:[[.3564,.570],[.4271,.570]],gr:.0273,radio:[.5286,.530,.6146,.548],gear:[.392,.612],tip:[.57,.539],shift:[.62,.80],wheelY:.97,wheelS:.95,
    bg:g=>{/* neben dem gezeichneten Innenraum: Türverkleidung, Säule und Dachkante, damit beim Blick zur Seite kein Loch entsteht */
     const L=x0+iw*.05,R=x0+iw*.95,seite=(xa,xb,sx)=>{if(xb<=xa)return;g.save();g.beginPath();g.rect(xa,0,xb-xa,H);g.clip();
       g.fillStyle='#3b3833';g.fillRect(xa,H*.57+bump,xb-xa,H);hatch(g,xa,H*.57,xb-xa,H*.43,'#24211e',RNG(11),{gap:S*.014,ang:-.6,alpha:.4,lw:S*.002});
       g.fillStyle='#2b2926';g.fillRect(xa,0,xb-xa,H*.075);g.fillRect(sx-W*.035,0,W*.07,H);
       g.strokeStyle=INK;g.lineWidth=S*.004;g.beginPath();g.moveTo(xa,H*.57+bump);g.lineTo(xb,H*.57+bump);g.moveTo(xa,H*.075);g.lineTo(xb,H*.075);g.stroke();g.restore()};
     if(L>0)seite(0,min(W,L),L-W*.75);if(R<W)seite(max(0,R),W,R+W*.75);
     g.drawImage(FPH.get('innen',skin,sl),x0,y0,iw,ih)}}}
  else{const dw=min(W*1.0,H*1.05),dh=dw*FPH_META.dash.h/FPH_META.dash.w,dy=H*.6-.4*dh+bump,dx=W/2-.30*dw+pan;
   K={P:(fx,fy)=>[dx+fx*dw,dy+fy*dh],w:dw,gauges:[[.241,.644],[.368,.644]],gr:.049,radio:[.547,.571,.697,.603],gear:[.304,.75],tip:[.62,.59],shift:[.66,.95],wheelY:.93,wheelS:.92,
    bg:g=>{g.save();g.fillStyle='#4b4945';g.beginPath();g.moveTo(0,dy+dh*.5);g.quadraticCurveTo(W/2,dy+dh*.43,W,dy+dh*.5);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
     g.clip();hatch(g,0,dy,W,H-dy,'#2e2c2a',RNG(7),{gap:S*.012,ang:-.7,alpha:.35,lw:S*.002});g.restore();
     g.strokeStyle=INK;g.lineWidth=S*.004;g.beginPath();g.moveTo(0,dy+dh*.5);g.quadraticCurveTo(W/2,dy+dh*.43,W,dy+dh*.5);g.stroke();g.drawImage(FPH.get('dash',skin,sl),dx,dy,dw,dh)}}}
  this.lit(g,W,H,K.bg);
  /* Zeiger: alte gemalte Zeiger abdecken, neue drüber */
  const gauge=(f,v)=>{const[x,y]=K.P(f[0],f[1]),r=K.w*K.gr;g.fillStyle='rgba(222,220,212,.9)';g.beginPath();g.arc(x,y,r*.7,0,TAU);g.fill();
   const a=PI*.75+v*PI*1.5;g.lineCap='round';if(night>.3){g.shadowColor='#ff7a1a';g.shadowBlur=r*.4}g.strokeStyle='#d12f2b';g.lineWidth=r*.09;g.beginPath();g.moveTo(x-cos(a)*r*.15,y-sin(a)*r*.15);g.lineTo(x+cos(a)*r*.82,y+sin(a)*r*.82);g.stroke();g.shadowBlur=0;
   g.fillStyle=INK;g.beginPath();g.arc(x,y,r*.12,0,TAU);g.fill()};
  gauge(K.gauges[0],this.speedN);gauge(K.gauges[1],this.rpmN);
  /* Ganganzeige und Radio */
  g.textAlign='center';g.textBaseline='middle';
  {const[x,y]=K.P(K.gear[0],K.gear[1]),fs=K.w*.016;g.font=`${fs}px "Permanent Marker", sans-serif`;g.fillStyle=night>.3?'#ffb43a':'#2a2a2a';g.fillText(c.gear==='R'?'R':String(c.gear||1),x,y)}
  {const[x0,y0]=K.P(K.radio[0],K.radio[1]),[x1,y1]=K.P(K.radio[2],K.radio[3]),st=STATIONS[Snd.station],txt=st?st.name.toUpperCase():'AUS',fs=(y1-y0)*.72;
   g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();g.fillStyle='#14110c';g.fillRect(x0,y0,x1-x0,y1-y0);g.font=`${fs}px "Patrick Hand", monospace`;g.fillStyle=st?'#ffb43a':'#6a5a40';
   if(st){g.shadowColor='#ff8a1a';g.shadowBlur=fs*.6}const tw=g.measureText(txt).width;let tx=(x0+x1)/2;if(tw>x1-x0-fs*.4){const L=tw+fs*2;tx=x1+tw/2-((t*fs*2.2)%L)}g.fillText(txt,tx,(y0+y1)/2+fs*.05);g.restore()}
  this.lit(g,W,H,g=>{
  /* Finger drückt aufs Radio */
  if(this.tipT>0&&FPH.has('tippen')){const M=FPH_META.tippen,ih=H*.55,iw=ih*M.w/M.h,u=this.tipT/.8,ins=u>.75?(1-u)/.25:u<.25?u/.25:1,press=u<.6&&u>.4?S*.01:0;
   const[tx,ty]=K.P(K.tip[0],K.tip[1]),x0=tx-M.mx*iw,y0=ty-M.my*ih+press+(1-ins)*H*.5;this.drawExt(g,FPH.get('tippen',skin,sl),x0,y0,iw,ih,W,H)}
  /* Lenkrad dreht mit der Lenkung */
  this.wa=lerp(this.wa||0,clamp((c.steer||0)*.55,-.6,.6),min(1,dt*10));
  {const s=min(H*K.wheelS,W*.8),cx=W/2+pan,cy=H*K.wheelY+bump*1.5;g.save();g.translate(cx,cy);g.rotate(this.wa);g.translate(-s*.5,-s*.48);const wk=this.shT>0&&FPH.has('lenkrad1')?'lenkrad1':'lenkrad';this.drawExt(g,FPH.get(wk,skin,sl),0,0,s,s,W*2,H*2);g.restore()}
  /* Schalthand beim Gangwechsel */
  if(this.shT>0&&FPH.has('schalt')){const M=FPH_META.schalt,s=H*.6,u=this.shT/.7,ins=u>.8?(1-u)/.2:u<.3?u/.3:1,jig=u<.8&&u>.3?sin(u*40)*S*.006:0;
   const[kx,ky]=K.P(K.shift[0],K.shift[1]),x0=kx-M.mx*s+jig,y0=min(ky,H*.76)-M.my*s+(1-ins)*s*.8;this.drawExt(g,FPH.get('schalt',skin,sl),x0,y0,s,s,W,H)}})},
 /* Hinten im Taxi: Fahrer von hinten, Augen im Spiegel, Taxameter, eigene Knie; Rauch-Minispiel ohne Timing */
 backseat(g,W,H,t,dt,c){const S=min(W,H),[skin,sl]=FPH.colors(),M=FPH_META.ruecksitz,ar=M.h/M.w,p=Game.player;
  const sp=hypot(c.vx||0,c.vy||0),bump=sin(t*11)*S*.0025*min(1,sp/3),ih=max(H*1.375,W*ar),iw=ih/ar,x0=W/2-.5*iw,y0=H*.55-.40*ih+bump,P=(fx,fy)=>[x0+fx*iw,y0+fy*ih];
  /* Fahrer schaut ab und zu in den Spiegel, beim Reden sowieso */
  this.eyeT=max(0,(this.eyeT||0)-dt);this.eyeN=(this.eyeN===undefined?6:this.eyeN)-dt;if(this.eyeN<0){this.eyeT=1.3;this.eyeN=6+random()*8}
  if(this.drv){this.drv.t-=dt;if(this.drv.t<=0)this.drv=null}
  this.tsmoke(dt,p);
  /* Waffe nur zeigen, wenn gerade geschossen wird (sonst Hände auf den Knien) */
  if((p.cd||0)>(this.bCd||0)+.001)this.gunT=1.6;this.bCd=p.cd||0;this.gunT=max(0,(this.gunT||0)-dt);
  this.lit(g,W,H,g=>{g.drawImage(FPH.get('ruecksitz',skin,sl),x0,y0,iw,ih);
   if((this.eyeT>0||this.drv)&&FPH.has('ruecksitz_b')){const b=FPH.get('ruecksitz_b',skin,sl),bw=b.width,bh=b.height,u0=.40,v0=.16,u1=.56,v1=.27;g.drawImage(b,u0*bw,v0*bh,(u1-u0)*bw,(v1-v0)*bh,x0+u0*iw,y0+v0*ih,(u1-u0)*iw,(v1-v0)*ih)}});
  /* Taxameter: läuft mit der gefahrenen Strecke mit */
  {const R=Taxi.ride;let v=0;if(R&&R.fare&&R.to&&R.from){const tot=max(1,hypot(R.to.x-R.from.x,R.to.y-R.from.y)),left=hypot(R.to.x-c.x,R.to.y-c.y);v=round(R.fare*clamp(1-left/tot,0,1))}
   const[a0,b0]=P(.498,.382),[a1,b1]=P(.570,.417),fs=(b1-b0)*.8;g.save();g.fillStyle='#1c1608';g.fillRect(a0,b0,a1-a0,b1-b0);g.font=`${fs}px "Patrick Hand", monospace`;g.textAlign='right';g.textBaseline='middle';
   g.fillStyle='#ff6a2a';g.shadowColor='#ff4a10';g.shadowBlur=fs*.5;g.fillText(v+',00',a1-fs*.25,(b0+b1)/2+fs*.05);g.restore()}
  /* unten: Hände */
  this.lit(g,W,H,g=>{const T=this.ts;
   const ki=Street.konsumImg&&Street.konsumImg();if(ki&&FPH.has(ki))this.konsumDraw(g,W,H,t,ki,0);
   else if(T)this.tsDraw(g,W,H,t,T);
   else if(this.gunT>0&&FPH.has(Game.wp))this.hand(g,W,H,t,dt);
   else if(FPH.has('knie')){const K=FPH_META.knie,kh=min(H*.42,W*.9*K.h/K.w),kw=kh*K.w/K.h;this.drawExt(g,FPH.get('knie',skin,sl),W/2-kw/2,H-kh+bump*2,kw,kh,W,H)}});
  /* Sprechblase des Fahrers am Spiegel */
  if(this.drv){const[mx,my]=P(.56,.19),fs=round(clamp(H*.035,12,28));g.font=`${fs}px "Patrick Hand", sans-serif`;const tw=g.measureText(this.drv.s).width+fs*.9,h=fs*1.4,x=min(mx,W-tw-8),y=my-h/2;
   g.globalAlpha=min(1,this.drv.t*3);g.fillStyle='#fffef8';g.strokeStyle=INK;g.lineWidth=1.5*this.dpr;g.beginPath();rrect(g,x,y,tw,h,h*.4);g.fill();g.stroke();g.beginPath();g.moveTo(x+2,y+h*.4);g.lineTo(x-fs*.5,y+h*.55);g.lineTo(x+2,y+h*.7);g.fill();
   g.fillStyle=INK;g.textAlign='left';g.textBaseline='middle';g.fillText(this.drv.s,x+fs*.45,y+h/2+1);g.globalAlpha=1}
  /* Hinweis, was gerade geht */
  {const T=this.ts,hint=!T?(Game.rolled.length||Game.dreh>0?'K: eine rauchen':''):T.st==='pack'?'K: Schachtel klopfen':T.st==='pack_b'?'K: Kippe rausziehen':T.st==='dreh1'?'K: Tabak drauf':T.st==='dreh2'?(T.ware==='schoki'?'K: Schoki drüber bröseln':'K: MJ drüber'):T.st==='dreh3'?'K: rollen':T.st==='dreh4'?'K: ablecken':T.st==='dreh5'?(T.ware?'K: zudrehen':'K: fertig'):T.st==='licht'?'K: Feuerzeug':T.st==='rauch'?'K halten: ziehen · kurz tippen: aschen':'';
   if(hint&&!Input.touch){const fs=round(clamp(H*.026,11,18));g.font=`${fs}px "Patrick Hand", sans-serif`;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(hint).width+fs;g.fillStyle='rgba(20,18,16,.6)';g.fillRect(W/2-tw/2,H*.06,tw,fs*1.5);g.fillStyle='#fffef8';g.fillText(hint,W/2,H*.06+fs*.78)}}},
 /* Ablauf: Schachtel klopfen (Kiosk-Kippen) oder drehen (Drehzeug), anzünden, ziehen und aschen, ausdrücken */
 tsmoke(dt,p){const I=Input,kd=I.down('KeyK')||I.tsmoke,hit=this.kHit,press=hit||(kd&&!this.kPrev);this.kHit=false;this.kPrev=kd;let T=this.ts;
  if(T){T.t=max(0,T.t-dt);T.b=max(0,(T.b||0)-dt)}
  if(!T){if(!press||UI.modalOpen||Game.paused)return;
   if(Game.rolled.length){const it=Game.rolled[0];T=this.ts={st:it.kind==='joint'||it.selbst?'licht':'pack',n:0,t:0}}
   else if(Game.dreh>0){T=this.ts={st:'dreh1',n:0,t:0,ware:null}}   /* K mit Drehzeug = Kippe; Joint über die Stoff-Auswahl (I) */
   else{Game.say('Nix zu rauchen. Am Kiosk gibt es Tabak und Kippen.');return}
   return}
  const next=(st,n)=>{T.st=st;T.n=0;T.t=n||0};
  const step=(need,to)=>{if(!press)return;T.n++;T.b=.18;Snd.play('pick',.25);if(T.n>=need)next(to)};
  switch(T.st){
   case'pack':step(3,'pack_b');break;
   case'pack_b':if(press)next('licht');break;
   case'dreh1':step(2,T.ware?'dreh2':'dreh3');break;
   case'dreh2':step(2,'dreh3');break;
   case'dreh3':step(3,'dreh4');break;
   case'dreh4':step(1,'dreh5');break;
   case'dreh5':if(press){T.n++;T.b=.18;if(T.n>=(T.ware?2:1)){Game.dreh--;const w=T.ware;if(w){Game.ware[w]--;if(!Game.ware[w])delete Game.ware[w]}Game.rolled.unshift({kind:w?'joint':'kippe',ware:w,q:.7,drags:5,selbst:true});Hud.dirty=true;Snd.play('mission',.4);next('licht')}}break;
   case'licht':if(press){T.n++;T.b=.2;Snd.play('rattle',.25);if(T.n>=3)next('licht_b',.8)}break;
   case'licht_b':if(T.t<=0){next('rauch');this.pull=0;this.puff=0}break;
   case'rauch':{if(press&&!T.hold)T.hold=1e-4;if(kd){T.hold=(T.hold||0)+dt;if(T.hold>.18){this.pull=min(1,(this.pull||0)+dt*3);Street.charge=min(1,(Street.charge||0)+dt/1.6);
      if(!T.said&&T.hold>.5){T.said=true;this.drv={s:pick(TAXI_RAUCH),t:2.6}}}}
     else if(T.hold>0){if(T.hold<=.18){next('aschen',.7)}else if(T.hold>.18){const it=Game.rolled[0];Street.exhale(p,Street.charge||0,true);Street.charge=0;this.puff=1.5;if(Game.rolled[0]!==it)next('aus',1.4)}T.hold=0}
     if(!kd)this.pull=max(0,(this.pull||0)-dt*4);
     this.smk=(Game.rolled[0]&&Game.rolled[0].kind==='joint')?'joint':'kippe';break}
   case'aschen':if(T.t<=0)next('rauch');break;
   case'aus':if(T.t<=0)this.ts=null;break}
  this.puff=max(0,(this.puff||0)-dt)},
 tsDraw(g,W,H,t,T){const S=min(W,H),[skin,sl]=FPH.colors();
  if(T.st==='rauch'){this.smokeImg(g,W,H,t,this.smk||'kippe',0);return}
  const jt=!!T.ware,k={pack:'schachtel',pack_b:'schachtel_b',dreh1:'dreh1',dreh2:T.ware==='schoki'&&FPH.has('dreh2_schoki')?'dreh2_schoki':'dreh2',dreh3:jt||!FPH.has('dreh3_kippe')?'dreh3':'dreh3_kippe',dreh4:'dreh4',dreh5:jt||!FPH.has('dreh5_kippe')?'dreh5':'dreh5_kippe',licht:'feuerzeug',licht_b:'feuerzeug_b',aschen:'aschen',aus:'ausdruecken'}[T.st];
  if(!k||!FPH.has(k))return;const M=FPH_META[k];let[x0,y0,iw,ih]=this.handBox(k,W,H);const b=T.b||0;
  /* kleine Bewegung je Schritt: klopfen, rollen wackeln, Ausdrücken drückt runter */
  let dx=0,dy=0,rot=0;if(T.st==='pack')dy=-b*S*.12;else if(T.st==='dreh3')dx=sin(t*18)*S*.006+(b?S*.01:0);else if(T.st==='dreh1'||T.st==='dreh2')dy=b*S*.03;else if(T.st==='dreh5')rot=b*.04;else if(T.st==='aus')dy=sin(min(1,(1.4-T.t)*2)*PI)*S*.02;else if(T.st==='aschen')rot=-sin((.7-T.t)*14)*.02;
  g.save();g.translate(x0+iw/2+dx,y0+ih+dy);g.rotate(rot);g.translate(-iw/2,-ih);this.drawExt(g,FPH.get(k,skin,sl),0,0,iw,ih,W,H);
  /* Funken beim Feuerzeug */
  if(T.st==='licht'&&b>0){g.fillStyle='#ffcf4a';for(let i=0;i<10;i++){const a=random()*TAU,r=random()*S*.04;g.globalAlpha=b*4;g.beginPath();g.arc(M.mx*iw+cos(a)*r,ih*.3+sin(a)*r,S*.004,0,TAU);g.fill()}g.globalAlpha=1}
  if(T.st==='licht_b'){const fx=iw*.49,fy=ih*.3,R=S*(.05+.01*sin(t*30)),gr=g.createRadialGradient(fx,fy,0,fx,fy,R*2.5);gr.addColorStop(0,'rgba(255,200,90,.45)');gr.addColorStop(1,'rgba(255,140,30,0)');g.fillStyle=gr;g.beginPath();g.arc(fx,fy,R*2.5,0,TAU);g.fill()}
  g.restore()},
 handOld(g,W,H,t,dt,wp){const p=Game.player,S=min(W,H);
  const walking=t-(p._fpt||-9)<.15,ph=(p.walk||0)*.62*PI,bx=walking&&!REDUCED?sin(ph)*S*.012:0,by=walking&&!REDUCED?abs(cos(ph))*S*.016:0,k=this.kick;
  const skin=(p.fig&&p.fig.skin)||'#c98a5a',sleeve=(p.fig&&p.fig.topCol)||Theme.color();
  const gx=W*.64+bx,gy=H*.9+by+k*S*.03,aim=atan2(H*.56-gy,W*.5-gx);
  const sl=()=>{g.lineCap='round';g.strokeStyle=INK;g.lineWidth=S*.13;g.beginPath();g.moveTo(gx+S*.02,gy+S*.03);g.lineTo(W*.8,H+S*.1);g.stroke();g.strokeStyle=sleeve;g.lineWidth=S*.11;g.stroke()};
  const fist=(x,y,r)=>{g.fillStyle=skin;g.strokeStyle=INK;g.lineWidth=r*.16;g.beginPath();g.ellipse(x,y,r,r*.82,0,0,TAU);g.fill();g.save();g.clip();hatch(g,x-r,y-r,2*r,2*r,shade(skin,.7),RNG(3),{gap:r*.22,ang:-.8,alpha:.4,lw:r*.06});g.restore();g.beginPath();g.ellipse(x,y,r,r*.82,0,0,TAU);g.stroke();
   g.lineWidth=r*.1;g.beginPath();for(let i=0;i<3;i++){g.moveTo(x-r*.5+i*r*.42,y-r*.6);g.lineTo(x-r*.4+i*r*.42,y-r*.1)}g.stroke()};
  if(!wp||wp==='faust'){const pr=k>0?k:0;sl();fist(gx-pr*S*.08,gy-S*.06-pr*S*.18,S*.07);g.save();g.translate(W-gx,0);g.restore();
   g.lineCap='round';g.strokeStyle=INK;g.lineWidth=S*.13;g.beginPath();g.moveTo(W*.36-S*.02,H*.9+S*.03);g.lineTo(W*.2,H+S*.1);g.stroke();g.strokeStyle=sleeve;g.lineWidth=S*.11;g.stroke();fist(W*.36,H*.9-S*.06+by,S*.07);return}
  if(wp==='dose'){sl();const cx=gx-S*.02,cy=gy-S*.12;g.fillStyle='#d8dde2';g.strokeStyle=INK;g.lineWidth=S*.008;g.beginPath();rrect(g,cx-S*.045,cy-S*.12,S*.09,S*.2,S*.02);g.fill();g.stroke();
   g.fillStyle=Tag.col||COPRED;g.fillRect(cx-S*.045,cy-S*.06,S*.09,S*.07);g.strokeRect(cx-S*.045,cy-S*.06,S*.09,S*.07);g.fillStyle=Tag.col||COPRED;g.beginPath();g.ellipse(cx,cy-S*.13,S*.03,S*.02,0,0,TAU);g.fill();g.stroke();
   fist(cx+S*.01,cy+S*.06,S*.06);if(Game.spraying){g.fillStyle=Tag.col||COPRED;for(let i=0;i<14;i++){const a=-PI/2-.5+random()*.6-.3,r=S*(.05+random()*.25);g.globalAlpha=.5*random();g.beginPath();g.arc(cx+cos(a)*r*.6-S*.05,cy-S*.15+sin(a)*r,S*.006+random()*S*.01,0,TAU);g.fill()}g.globalAlpha=1}return}
  sl();g.save();g.translate(gx-cos(aim)*k*S*.05,gy-sin(aim)*k*S*.05);g.rotate(aim+k*.12);if(cos(aim)<0)g.scale(1,-1);
  const sc=S*.0095;g.scale(sc,sc);try{drawWeapon(g,wp)}catch(e){}
  const Lw=WEAPLEN[wp];if(k>.55&&Lw&&!/baseball|messer|machete|schlagring/.test(wp)){const mx=Lw[0]*(1-Lw[1])+4,my=-3;g.fillStyle='#ffd21f';g.strokeStyle='#ff8400';g.lineWidth=2;g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU,r=i%2?5:14*k;g.lineTo(mx+cos(a)*r,my+sin(a)*r)}g.closePath();g.fill();g.stroke()}
  g.restore();fist(gx,gy+S*.005,S*.048)}
};
function hex3(h){if(!h||h[0]!=='#')return[.5,.5,.5];if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1,7),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
function mix3(a,b,k){return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)]}

/* --- Anschluss ans Spiel: Taste O, Knopf am Handy, Maus und Finger zum Umschauen --- */
(function fpSetup(){
 /* neue Bodenversion bei jedem Neuzeichnen eines Abschnitts, neue Häuser bei neuem Level */
 const ob=Chunks.prototype.bake;Chunks.prototype.bake=function(c){ob.call(this,c);c.ver=(c.ver||0)+1};
 const ol=Render.onLevel;Render.onLevel=function(){ol.call(this);FP.reset()};
 /* Autos braucht auch die Draufsicht; Hände und Fassaden erst, wenn die Ego-Sicht das erste Mal an geht */
 FPSHEET.load();
 const ot=Street.take;Street.take=function(...a){FPH.dreck=min(1,FPH.dreck+.04);return ot.apply(this,a)};
 addEventListener('keydown',e=>{if(e.code!=='KeyO'||e.repeat||(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)))return;if(UI.mode!=='play'||UI.modalOpen||Indoor.on||Busk.on)return;FP.toggle()});
 addEventListener('mousemove',e=>{if(!FP.active()||(typeof Wheel!=='undefined'&&Wheel.on)||UI.modalOpen)return;const s=.0026;FP.turn((e.movementX||0)*s);FP.pitch=clamp(FP.pitch-(e.movementY||0)*s*.6,-.42,.32);e.stopImmediatePropagation()},true);
 const cv=$('#cv');
 cv.addEventListener('mousedown',e=>{if(!FP.active()||e.button!==0||document.pointerLockElement===cv)return;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(err){}},true);
 let tid=null,tx=0,ty=0;
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!FP.active()||tid!==null)return;tid=e.pointerId;tx=e.clientX;ty=e.clientY});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==tid)return;FP.turn((e.clientX-tx)*.0065);FP.pitch=clamp(FP.pitch-(e.clientY-ty)*.004,-.42,.32);tx=e.clientX;ty=e.clientY});
 const end=e=>{if(e.pointerId===tid)tid=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 const bx=$('#tBtns');if(bx){const b=document.createElement('button');b.className='tb small';b.id='tEgo';b.textContent='Ego';b.setAttribute('aria-pressed','false');b.onclick=()=>FP.toggle();bx.appendChild(b)}
})();
