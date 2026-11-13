/* Papierfiguren: stehen aufgeklappt auf dem Blatt, Kleidung und Style sind sichtbar */
const FW=108,FH=180,FBASE=172,FS=.8,FU=.88/134;
const SKINS=['#f7dfc5','#efc6a0','#d6a074','#ae7649','#7d4d2e','#5a3622'];
const FCOLS=['#d12f2b','#ef8a17','#f2c53d','#1f9d5a','#2a78d6','#8a3fd1','#e0559b','#26262a','#f4f1e8','#7fd3e0','#8a8f98','#6a4a2a'];
const HAIRS=[['capback','Cap verkehrt'],['cap','Cap'],['bucket','Fischerhut'],['beanie','Mütze'],['afro','Afro'],['flat','Flat-Top'],['braids','Zöpfe'],['fade','Fade'],['bald','Glatze']];
const TOPS=[['track','Trainingsjacke'],['hoodie','Hoodie'],['puffer','Daunenjacke'],['tee','Shirt'],['jersey','Trikot']];
const LEGSL=[['baggy','Baggy Jeans'],['track','Trainingshose'],['shorts','Shorts']];
function shade(hex,k){const n=parseInt(hex.slice(1),16),c=v=>clamp(round(v*k),0,255);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>c(v).toString(16).padStart(2,'0')).join('')}
function looksFrom(o){return Object.assign({skin:SKINS[1],hair:'capback',hairCol:'#2a2019',hatCol:'#26262a',top:'track',topCol:'#8a3fd1',topCol2:'#f4f1e8',legs:'baggy',legCol:'#3a5a8c',shoeCol:'#f4f1e8',chain:false,shades:false,back:'',num:'',capTxt:''},o)}
const figCache=new Map();
function figKey(L){if(L.img&&FIGIMG[L.img])return 'img|'+L.img+'|'+(FIGIMG[L.img].ready?1:0);return [L.skin,L.hair,L.hairCol,L.hatCol,L.top,L.topCol,L.topCol2,L.legs,L.legCol,L.shoeCol,+!!L.chain,+!!L.shades,L.back==='tag'?'t'+Tag.ver:L.back,L.num,L.capTxt||''].join('|')}
/* Generierte Figuren: ein Bild mit drei Zellen (vorn, hinten, Seite) */
const FIGIMG={},FIGCELL=[150,240];
function loadFigImgs(){for(const k in FIGIMG_SRC){const im=new Image(),e={img:im,ready:false};FIGIMG[k]=e;im.onload=()=>{e.ready=true;for(const q of[...figCache.keys()])if(q.startsWith('img|'+k+'|'))figCache.delete(q);
  /* Titelbild neu malen, sobald die gezeichneten Bosse da sind (sonst stehen dort die alten Code-Figuren) */
  if(k.startsWith('npc_boss')&&typeof UI!=='undefined'&&UI.mode==='title'){clearTimeout(loadFigImgs.t);loadFigImgs.t=setTimeout(()=>UI.drawWall(),60)}};imgLoad(im,FIGIMG_SRC[k])}}
function figImgCell(g,I,v,p){const[cw,ch]=FIGCELL,s=170/ch;g.save();if(p){g.translate(0,-2);g.rotate(p===1?-.05:.05)}g.drawImage(I.img,v*cw,0,cw,ch,-cw*s/2,-ch*s,cw*s,ch*s);g.restore()}
function figAtlas(L){const k=figKey(L);let a=figCache.get(k);if(a)return a;
 if(figCache.size>64)figCache.delete(figCache.keys().next().value);
 a=mk(FW*FS*3,FH*FS*3);const g=a.getContext('2d');
 const I=L.img&&FIGIMG[L.img];if(I&&I.ready){for(let v=0;v<3;v++)for(let p=0;p<3;p++){g.save();g.scale(FS,FS);g.translate(FW*(p+.5),FH*v+FBASE);figImgCell(g,I,v,p);g.restore()}figCache.set(k,a);return a}
 for(let v=0;v<3;v++)for(let p=0;p<3;p++){g.save();g.scale(FS,FS);g.translate(FW*(p+.5),FH*v+FBASE);figDraw(g,L,v,p,RNG(v*7+p+3));g.restore()}
 figCache.set(k,a);return a}
function figBlit(g,L,view,pose){const a=figAtlas(L),cw=FW*FS,ch=FH*FS;g.drawImage(a,pose*cw,view*ch,cw,ch,-FW/2,-FBASE,FW,FH)}
/* view: 0 vorn, 1 hinten, 2 Seite · pose: 0 Stand, 1 und 2 Schritt */
function figDraw(g,L,view,pose,r){
 g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=2.8;
 const side=view===2,st=pose===1?1:pose===2?-1:0;
 const fillShape=(path,col,hat=.3)=>{g.fillStyle=col;path();g.fill();if(hat){g.save();path();g.clip();hatch(g,-60,-150,120,160,shade(col,.62),r,{gap:7,ang:-.9,alpha:hat,lw:2.2,jit:1.5});g.restore()}path();g.stroke()};
 const poly=(pts)=>()=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath()};
 const shoe=(x,y,dir)=>{const w=side?30:24;fillShape(()=>{g.beginPath();rrect(g,x-(side?w*.4:w/2),y-13,w,13,6)},L.shoeCol,0);g.strokeStyle=shade(L.topCol,.9);g.lineWidth=2.4;g.beginPath();g.moveTo(x-5,y-9);g.lineTo(x+6,y-3);g.stroke();g.strokeStyle=INK;g.lineWidth=2.8;void dir};
 const leg=(x,lift)=>{const hip=-52,ank=-11-lift,wT=L.legs==='baggy'?19:16,wB=L.legs==='baggy'?22:L.legs==='track'?13:11;
  if(L.legs==='shorts'){fillShape(poly([[x-6,-32],[x+6,-32],[x+5,ank],[x-5,ank]]),L.skin,0);fillShape(poly([[x-wT/2,hip],[x+wT/2,hip],[x+wT/2+2,-28],[x-wT/2-2,-28]]),L.legCol)}
  else{fillShape(poly([[x-wT/2,hip],[x+wT/2,hip],[x+wB/2,ank],[x-wB/2,ank]]),L.legCol);if(L.legs==='track'){g.strokeStyle=L.topCol2;g.lineWidth=3;g.beginPath();g.moveTo(x+wT/2-4,hip+3);g.lineTo(x+wB/2-3,ank-2);g.stroke();g.strokeStyle=INK;g.lineWidth=2.8}}
  shoe(x,-lift*.6,1)};
 /* Rücken: Kapuze hinter dem Körper */
 if(side){leg(-st*9,st>0?4:0);leg(st*9,st<0?4:0)}else{leg(-11,st>0?5:0);leg(11,st<0?5:0)}
 const sh=side?15:L.top==='puffer'?27:24,hm=side?15:L.top==='puffer'?26:L.top==='tee'?22:23,top=-94,bot=-46;
 const body=()=>{g.beginPath();g.moveTo(-sh+6,top);g.quadraticCurveTo(0,top-5,sh-6,top);g.quadraticCurveTo(sh,top+2,sh,top+10);g.lineTo(hm,bot);g.quadraticCurveTo(0,bot+5,-hm,bot);g.lineTo(-sh,top+10);g.quadraticCurveTo(-sh,top+2,-sh+6,top);g.closePath()};
 fillShape(body,L.topCol,.26);
 g.save();body();g.clip();g.lineWidth=2.4;
 if(L.top==='track'){g.fillStyle=L.topCol2;g.fillRect(-30,top+18,60,8);g.fillRect(-30,bot-9,60,5);if(view===0){g.strokeStyle=INK;g.beginPath();g.moveTo(0,top);g.lineTo(0,bot+3);g.stroke()}}
 else if(L.top==='hoodie'){if(view===0){g.beginPath();g.moveTo(-14,bot-4);g.lineTo(-10,bot-20);g.lineTo(10,bot-20);g.lineTo(14,bot-4);g.moveTo(-5,top+4);g.lineTo(-6,top+20);g.moveTo(5,top+4);g.lineTo(6,top+20);g.strokeStyle=INK;g.stroke()}else if(view===1){g.fillStyle=shade(L.topCol,.8);g.beginPath();g.ellipse(0,top+7,16,12,0,0,TAU);g.fill();g.strokeStyle=INK;g.stroke()}}
 else if(L.top==='puffer'){g.strokeStyle=INK;g.beginPath();for(let y=top+12;y<bot;y+=11){g.moveTo(-30,y);g.quadraticCurveTo(0,y+3,30,y)}if(view===0){g.moveTo(0,top);g.lineTo(0,bot)}g.stroke()}
 else if(L.top==='jersey'){g.fillStyle=L.topCol2;g.fillRect(-30,top-2,60,7);g.font='700 25px Impact, "Arial Narrow", sans-serif';g.textAlign='center';g.fillText(L.num||'23',0,bot-14);g.strokeStyle=INK;g.lineWidth=1.2;g.strokeText(L.num||'23',0,bot-14)}
 else if(L.top==='tee'&&view!==2){g.fillStyle=L.topCol2;g.beginPath();g.arc(0,top+25,11,0,TAU);g.fill();g.strokeStyle=INK;g.stroke()}
 else if(L.top==='uniform'){g.fillStyle='#e6c34a';g.beginPath();g.arc(-11,top+17,4,0,TAU);g.fill();g.strokeStyle=INK;g.beginPath();g.moveTo(0,top);g.lineTo(0,bot+2);g.stroke();g.fillStyle='#17181c';g.fillRect(-30,bot-7,60,5)}
 else if(L.top==='suit'&&view===0){g.fillStyle='#f4f1e8';g.beginPath();g.moveTo(-8,top);g.lineTo(0,top+22);g.lineTo(8,top);g.closePath();g.fill();g.fillStyle=L.topCol2;g.beginPath();g.moveTo(-3,top+2);g.lineTo(3,top+2);g.lineTo(1.5,top+20);g.lineTo(-1.5,top+20);g.closePath();g.fill()}
 g.restore();
 /* Rückenprint */
 if(view===1&&L.back){if(L.back==='tag'){const t=Tag.sprite(),w=38,h=w*t.height/t.width;g.drawImage(t,-w/2,top+16,w,h)}else{g.fillStyle=L.topCol2;g.textAlign='center';g.font='15px "Permanent Marker", sans-serif';g.fillText(L.back,0,top+33)}}
 g.strokeStyle=INK;g.lineWidth=2.8;
 if(L.chain&&view!==1){g.strokeStyle='#e0b020';g.lineWidth=3.4;g.lineWidth=4.2;g.setLineDash([4,3]);g.beginPath();g.arc(side?3:0,top+2,side?11:17,.25,PI-.25);g.stroke();g.setLineDash([]);g.fillStyle='#f2c53d';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(side?3:0,top+21,6.5,0,TAU);g.fill();g.stroke();g.fillStyle='#b8860b';g.font='bold 8px Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';if(!side)g.fillText('$',0,top+21.5);g.lineWidth=2.8}
 /* Kopf: Karikatur, also groß, um den Hals herum hochskaliert */
 g.save();g.translate(0,-92);g.scale(1.3,1.3);g.translate(0,92);
 const hy=-113,rx=side?19:21,ry=22,fx=side?5:0;
 const afro=L.hair==='afro',hc=L.hairCol;
 if(afro)fillShape(()=>{g.beginPath();g.arc(0,hy-7,32,0,TAU)},hc,.2);
 if(L.hair==='braids'&&view!==2){fillShape(()=>{g.beginPath();g.ellipse(-22,hy+16,6,20,.2,0,TAU)},hc,0);fillShape(()=>{g.beginPath();g.ellipse(22,hy+16,6,20,-.2,0,TAU)},hc,0)}
 fillShape(()=>{g.beginPath();g.ellipse(0,hy,rx,ry,0,0,TAU)},L.skin,0);
 if(view===1)fillShape(()=>{g.beginPath();g.ellipse(0,hy,rx,ry,0,0,TAU)},hc,.15);
 else{
  g.fillStyle=INK;
  if(L.shades){g.beginPath();rrect(g,fx-(side?9:16),hy-5,side?20:32,10,4);g.fill();g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.moveTo(fx-4,hy-3);g.lineTo(fx+1,hy-3);g.stroke();g.strokeStyle=INK;g.lineWidth=2.8}
  else if(side){g.beginPath();g.arc(fx+6,hy-1,3,0,TAU);g.fill()}else{g.beginPath();g.arc(-8,hy-1,3,0,TAU);g.arc(8,hy-1,3,0,TAU);g.fill()}
  /* Augenbrauen geben Haltung */
  if(!side&&!L.shades){g.lineWidth=2.6;g.beginPath();g.moveTo(-13,hy-7);g.lineTo(-4,hy-5);g.moveTo(13,hy-7);g.lineTo(4,hy-5);g.stroke()}
  g.lineWidth=2.2;g.beginPath();if(side){g.moveTo(fx+3,hy+12);g.lineTo(fx+11,hy+11)}else{g.moveTo(-5,hy+12);g.quadraticCurveTo(0,hy+15,6,hy+11)}g.stroke();g.lineWidth=2.8;
  if(side){g.beginPath();g.moveTo(rx-2,hy+1);g.lineTo(rx+4,hy+5);g.lineTo(rx-2,hy+7);g.stroke()}}
 const dome=(col,h=.2,low=-3)=>fillShape(()=>{g.beginPath();g.moveTo(-rx-1,hy+low);g.bezierCurveTo(-rx-1,hy-ry-9,rx+1,hy-ry-9,rx+1,hy+low);g.quadraticCurveTo(0,hy+low-6,-rx-1,hy+low);g.closePath()},col,h);
 const H=L.hair,hat=L.hatCol;
 if(H==='cap'||H==='capback'){dome(hat);const fwd=H==='cap';
  if(side){const d=fwd?1:-1;fillShape(poly([[d*(rx-2),hy-8],[d*(rx+17),hy-5],[d*(rx+15),hy-1],[d*(rx-2),hy-2]]),shade(hat,.8),0)}
  else if(view===0&&fwd){fillShape(()=>{g.beginPath();g.ellipse(0,hy-5,19,7,0,0,TAU)},shade(hat,.8),0)}
  else if(view===1&&!fwd){fillShape(()=>{g.beginPath();g.ellipse(0,hy-5,19,7,0,0,TAU)},shade(hat,.8),0)}}
 else if(H==='bucket'){dome(hat,.2,-6);fillShape(()=>{g.beginPath();g.ellipse(0,hy-6,29,8,0,0,TAU)},shade(hat,.9),.15);dome(hat,.2,-8)}
 else if(H==='beanie'){dome(hat,.3,-4);fillShape(()=>{g.beginPath();rrect(g,-rx-1,hy-11,rx*2+2,10,4)},shade(hat,.82),.2)}
 else if(H==='flat'){fillShape(()=>{g.beginPath();rrect(g,-rx+1,hy-ry-15,rx*2-2,25,4)},hc,.2)}
 else if(H==='fade'){dome(hc,.15,-8)}
 else if(H==='braids'){dome(hc,.15,-6)}
 else if(H==='afro'&&view!==1){dome(hc,.2,-12)}
 else if(H==='curl'){dome(hc,.1,-7);for(const[a,b]of[[-14,-20],[0,-25],[14,-20]])fillShape(()=>{g.beginPath();g.arc(a,hy+b,8,0,TAU)},hc,0)}
 /* Schriftzug vorn auf der Cap */
 const capFront=(H==='cap'&&view===0)||(H==='capback'&&view===1);
 if(L.capTxt&&capFront){g.save();g.font='700 10px Impact, "Arial Narrow", sans-serif';g.textAlign='center';g.textBaseline='middle';const t=L.capTxt.slice(0,6),w=g.measureText(t).width,k=min(1,26/max(1,w));g.translate(0,hy-ry*.5);g.scale(k,1);g.lineWidth=2.4;g.strokeStyle=INK;g.strokeText(t,0,0);g.fillStyle='#fff';g.fillText(t,0,0);g.restore()}
 g.restore()
}
/* Arm und Waffe liegen in eigenen Strichen, damit sie frei zielen können */
function figArm(g,L,x0,y0,x1,y1){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=15;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle=L.top==='tee'||L.top==='jersey'?L.skin:L.topCol;g.lineWidth=9.6;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.fillStyle=L.skin;g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.arc(x1,y1,6.2,0,TAU);g.fill();g.stroke()}
/* Waffenbilder (art/weap): Länge in Figur-Einheiten und Griffpunkt (Anteil von links) */
const WEAPIMG={},WEAPLEN={revolver:[34,.2],pistole:[30,.22],mp:[44,.35],kalasch:[70,.42],sniper:[84,.38],flinte:[66,.36],abgesaegt:[42,.3],rakete:[76,.45],flamme:[60,.38],granate:[17,.5],tinte:[26,.35],blitz:[30,.25],baseball:[60,.12],messer:[28,.18],schlagring:[17,.5],machete:[48,.15]};
function loadWeapImgs(){if(typeof WEAP_SRC==='undefined')return;for(const k in WEAP_SRC){const i=new Image();imgLoad(i,WEAP_SRC[k]);WEAPIMG[k]=i}}
function drawWeapon(g,k){const im=WEAPIMG[k],L=WEAPLEN[k];if(im&&L&&im.complete&&im.width){const w=L[0],h=w*im.height/im.width;g.drawImage(im,-w*L[1],-h*.55,w,h);return}
 drawWeaponLine(g,k)}
function drawWeaponLine(g,k){g.lineCap='round';g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=2.4;
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h)};
 switch(k){
  case'pistole':box(4,-6,24,9,'#3a3b40');box(6,2,8,11,'#6a4a2a');break;
  case'mp':box(2,-6,30,10,'#2c2d31');box(32,-3,8,4,'#2c2d31');box(12,3,7,16,'#17181c');break;
  case'flinte':box(0,-5,22,9,'#6a4a2a');box(20,-4,34,5,'#3a3b40');box(20,1,28,3,'#3a3b40');break;
  case'gitarre':g.fillStyle='#c98a3c';g.beginPath();g.ellipse(6,0,11,9,0,0,TAU);g.fill();g.stroke();
   g.beginPath();g.ellipse(-4,0,8,7,0,0,TAU);g.fill();g.stroke();
   g.fillStyle='#3a2a18';g.beginPath();g.arc(3,0,3.4,0,TAU);g.fill();
   g.fillStyle='#8a5f2a';g.fillRect(14,-2.5,20,5);g.strokeRect(14,-2.5,20,5);break;
  case'flasche':g.fillStyle='#8cbea0';g.beginPath();rrect(g,0,-6,17,12,3);g.fill();g.stroke();
   g.beginPath();rrect(g,16,-3,7,6,2);g.fill();g.stroke();
   g.fillStyle='#f6f3e6';g.fillRect(4,-5,6,10);g.strokeRect(4,-5,6,10);break;
  case'flamme':case'dose':g.fillStyle=k==='dose'?(Tag.col||'#8a3fd1'):'#d12f2b';g.beginPath();rrect(g,2,-9,28,18,4);g.fill();g.stroke();box(30,-5,6,10,'#d8d8d2');box(36,-2,4,4,'#3a3b40');break;
  case'rakete':box(-6,-8,52,15,'#5f6b57');g.fillStyle='#d12f2b';g.beginPath();g.moveTo(46,-8);g.lineTo(58,0);g.lineTo(46,7);g.closePath();g.fill();g.stroke();break;
  case'tinte':box(6,-6,20,12,'#7f6a3a');box(26,-3,9,6,'#7f6a3a');g.strokeStyle='#ef8a17';g.beginPath();g.moveTo(35,0);g.lineTo(42,-5);g.stroke();break;
  case'granate':g.fillStyle='#4f6b45';g.beginPath();g.arc(14,0,10,0,TAU);g.fill();g.stroke();box(11,-14,6,5,'#8a8f98');break;
  case'blitz':box(4,-6,26,12,'#e0b020');g.strokeStyle='#2a78d6';g.lineWidth=3;g.beginPath();g.moveTo(30,0);g.lineTo(37,-6);g.lineTo(38,4);g.lineTo(46,-3);g.stroke();break;
 }}
/* Figurenvorrat */
const CIVFIG=[],CREWFIG=[[],[],[],[]],COPFIG=[],BOSSFIG=[];
function buildFigures(){
 const R=RNG(1994),P=a=>a[floor(R()*a.length)];
 const muted=['#c9c2b4','#9fb0c0','#b98f7a','#8c9a7e','#d6c28e','#a59ab8','#c7a0a8','#7d8796','#e3dccb','#5f6673'],jeans=['#3a5a8c','#4d6d9c','#2f3f5c','#5a5f6b','#7a6a55'],hairs=['#2a2019','#2a2019','#6a4a2a','#b98a4a','#7a2f22','#8a8a8a'];
 const add=(type,v,o)=>CIVFIG.push({type,v,fig:looksFrom(Object.assign({skin:P(SKINS),hairCol:P(hairs),hatCol:P(muted),topCol:P(muted),topCol2:'#f4f1e8',legCol:P(jeans),shoeCol:'#f4f1e8'},o))});
 for(let i=0;i<6;i++)add('bboy',1.2,{hair:P(['capback','bucket','beanie','flat']),top:P(['track','hoodie','jersey']),legs:P(['baggy','track']),chain:R()<.3,topCol:P(['#c9a23a','#b0553a','#3f7f8c','#6a5a9c','#d6d0c0']),num:String(floor(R()*90+10))});
 for(let i=0;i<4;i++)add('flygirl',1.2,{hair:P(['braids','afro','fade']),top:P(['tee','puffer','track']),legs:P(['track','baggy','shorts']),chain:R()<.5,topCol:P(['#d9708f','#e3a94f','#7fb8c9','#e3dccb'])});
 for(let i=0;i<3;i++)add('anzug',1.35,{hair:'fade',top:'suit',legs:'track',topCol:P(['#5f6673','#3f4656','#7a7468']),legCol:'#3f4656',topCol2:P(['#d12f2b','#2a78d6','#c9a23a']),shoeCol:'#2a2019'});
 for(let i=0;i<3;i++)add('oma',.68,{hair:'curl',hairCol:P(['#c9c9d4','#e3e3ea','#a9a9b5']),top:'puffer',legs:'track',topCol:P(['#a59ab8','#b98f7a','#8c9a7e']),legCol:'#7d8796'});
 for(let i=0;i<3;i++)add('jogger',2.5,{hair:P(['fade','bald','capback']),top:'tee',legs:'shorts',topCol:P(['#e3dccb','#7fb8c9','#d9708f']),legCol:'#3f4656'});
 for(let i=0;i<3;i++)add('hund',1,{hair:P(['fade','beanie','braids']),top:P(['hoodie','puffer']),legs:'baggy'});
 for(let i=0;i<3;i++)add('skater',2.9,{hair:P(['capback','beanie']),top:'tee',legs:'shorts',topCol:P(['#c9a23a','#3f7f8c','#b0553a'])});
 const mix=[['capback','track','baggy'],['bucket','hoodie','baggy'],['beanie','puffer','track'],['fade','jersey','baggy']];
 for(let t=0;t<4;t++){const c=GANGS[t];for(const[h,tp,lg]of mix)CREWFIG[t].push(looksFrom({skin:P(SKINS),hair:h,hatCol:c.dark,hairCol:P(hairs),top:tp,topCol:c.color,topCol2:'#f4f1e8',legs:lg,legCol:P(jeans),shoeCol:'#f4f1e8',back:c.tag,capTxt:c.tag,chain:R()<.6,shades:R()<.25,num:String(floor(R()*90+10))}))}
 for(let i=0;i<3;i++)BOSSFIG.push(looksFrom({skin:P(SKINS),hair:['cap','afro','bucket'][i],hairCol:'#2a2019',hatCol:GANGS[i].dark,top:'puffer',topCol:GANGS[i].color,legs:'baggy',legCol:'#26262a',shoeCol:'#f2c53d',chain:true,shades:true,back:GANGS[i].tag,capTxt:GANGS[i].tag}));
 for(let i=0;i<3;i++)COPFIG.push(looksFrom({skin:P(SKINS),hair:'cap',hatCol:'#2f5a45',top:'uniform',topCol:'#3f7558',legs:'track',legCol:'#2f4a58',shoeCol:'#26262a',topCol2:'#2f4a58'}))}
/* Generierte Figuren den Rollen zuordnen: Passanten, Crews, Bosse, Bullen (eigene Figur bleibt beim Editor).
   Eklige Varianten (npc_*_e) laufen nur in armen und einfachen Vierteln rum (CIVFIG_E). */
const CIVFIG_E=[];
function applyFigImgs(){const has=k=>!!FIGIMG_SRC['npc_'+k],set=(f,list,i)=>{const ok=list.filter(has);if(ok.length)f.img='npc_'+ok[i%ok.length]};
 const civ={bboy:['bboy_a','bboy_b','bboy_c'],flygirl:['flygirl_a','flygirl_b'],anzug:['anzug_a','anzug_b'],oma:['oma_a','oma_b'],jogger:['jogger'],hund:['hund'],skater:['skater']},n={};
 for(const c of CIVFIG)if(civ[c.type]){n[c.type]=(n[c.type]|0)+1;set(c.fig,civ[c.type],n[c.type]-1)}
 CIVFIG_E.length=0;for(const t of['bboy','flygirl','hund','oma'])if(has(t+'_e')){const b=CIVFIG.find(c=>c.type===t);if(b)CIVFIG_E.push({type:t,v:b.v*.85,e:true,fig:Object.assign({},b.fig,{img:'npc_'+t+'_e'})})}
 const crew=[['kings_1','kings_2'],['dogs_1','dogs_2'],['bombers_1','bombers_2'],['crew_1','crew_2']];
 crew.forEach((l,t)=>CREWFIG[t].forEach((f,i)=>set(f,l,i)));
 if(!crew[0].some(has)&&FIGIMG_SRC.kings_a)for(const f of CREWFIG[0])f.img='kings_a';
 ['boss_kings','boss_dogs','boss_bombers'].forEach((k,i)=>{if(BOSSFIG[i])set(BOSSFIG[i],[k],0)});
 COPFIG.forEach((f,i)=>set(f,['cop_1','cop_2'],i))}
function crewFig(t){if(t>=0&&t<4)return pick(CREWFIG[t]);if(t===COP)return pick(COPFIG);return pick(CIVFIG).fig}
function civLook(w,cls){let t=pick(CIVFIG);if(w){const k=Viertel.pickW(w),c=CIVFIG.filter(q=>q.type===k);if(c.length)t=pick(c)}
 /* arm: oft eklig, einfach: manchmal */
 if(cls!==undefined&&CIVFIG_E.length&&random()<min(.9,(cls===0?.55:cls===1?.18:0)+(typeof Street!=='undefined'&&Street.buzz?Street.buzz()*.5:0))){const e=CIVFIG_E.filter(q=>q.type===t.type);if(e.length)t=pick(e)}return{type:t.type,fig:t.fig,sz:1,speed:t.v*rnd(.92,1.1)*.74,color:t.fig.topCol,dog:t.type==='hund'?{x:0,y:0}:null}}
