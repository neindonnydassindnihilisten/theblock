/* Stadt in 3D (V58, Entscheidung des Projektinhabers 10.11.: Blick wie GTA 2).
   Die Häuser sind keine gemalten Bilder mehr, sondern echte Körper: jeder Grundriss (L.kiez.haus) wird hochgezogen,
   die Wände bekommen Fassaden gerade von vorn, das Dach ein Material gerade von oben. Den Blickwinkel setzt allein
   die Kamera – sie hängt über der Bildmitte und schaut senkrecht nach unten. Was höher ist, ist näher an der Kamera,
   wird größer gezeichnet und rutscht von der Bildmitte weg:

       maßstab(höhe) = D / (D − höhe)          D = Höhe der Kamera über der Straße, in Feldern

   Der Boden (höhe 0) hat Maßstab 1 und bleibt deshalb genau die bisherige 2D-Zeichnung; nur die Häuser kommen aus
   dieser Schicht (eigene WebGL-Fläche, wird an der Stelle der alten Hauszeichnung ins Bild kopiert).
   Dieselben Körper soll später die Ego-Sicht benutzen – eine Stadt, zwei Kameras.
   Schalter: Stadt3D.an (mit ?flachblick in der Adresse aus), Kamerahöhe Stadt3D.D, Stockwerkshöhe Stadt3D.F. */
/* Baukasten 2 (11.11.): Fassaden aus gezeichneten Teilen im Holzstift-Stil der Ego-Bilder (GPT Image 2.6, Kiez-Set).
   Ein Atlas mit Wandfeldern (je 1 Fensterachse x 1 Stockwerk) und Leisten (Dachkante, Gesims, Sockel), gebaut mit
   tools/baukasten2.py aus art/baukasten2/src. Solange das Bild nicht geladen ist, gilt der alte Fassaden-Atlas FPA. */
const BK2={img:null,emit:null,ok:false,
 /* Draufsicht nimmt die kräftige Fassung (atlas_oben: mehr Kontrast, wie GTA 2 lesbar); die feine (atlas) bleibt für
    die Ego-Sicht. atlas_emit = was nachts leuchtet (bisher nur die Ladenfronten). */
 load(){if(this.img||typeof BK2_SRC==='undefined'||!BK2_META)return;const src=BK2_SRC.atlas_oben||BK2_SRC.atlas;if(!src)return;
  const i=new Image();this.img=i;i.onload=()=>{this.ok=true;Stadt3D.L=null};imgLoad(i,src);
  if(BK2_SRC.atlas_emit){const e=new Image();e.onload=()=>{this.emit=e};imgLoad(e,BK2_SRC.atlas_emit)}},
 /* Ladenfronten: je Laden die nächste Wand des Kiez-Hauses, Feld für Feld (Schlüssel Haus,Kante,Feld) */
 laeden:null,
 /* Bildausschnitt eines Teils als [u links, v oben, u rechts, v unten]; flip spiegelt waagerecht */
 uv(k,flip){const m=BK2_META.f[k]||BK2_META.f.wand,W=BK2_META.w,H=BK2_META.h,u0=(m[0]+1.5)/W,u1=(m[2]-1.5)/W;
  return[flip?u1:u0,(m[1]+1.5)/H,flip?u0:u1,(m[3]-1.5)/H]}};
const Stadt3D={HB:3.3,MB:1.5,an:!/[?&]flachblick/.test(location.search),D:13,F:1.15,ZM:14,ok:null,L:null,grp:null,tex:{},LICHT:[-.6,-.8],
 /* vorläufige Zuordnung Dachart -> Fassadenstil (Stile aus dem Fassaden-Atlas FPA), je Haus fest gewürfelt */
 stil(h,id){const r=(Math.imul(id+7,2654435761)>>>0)/4294967296;
  if(h.d==='flach'||h.r)return h.h<=2?5:10;
  return[0,1,2,4,0,1][floor(r*6)]},
 /* Welches Fassadenfeld an welche Stelle (V58, vorläufige Regel):
    zur Straße hin im Erdgeschoss eine Tür je Hausseite, an großen Straßen bei jedem zweiten Haus Läden, sonst Fenster;
    zum Hof hin ruhig – Fenster, eine Hintertür, nichts Buntes. Oben je Haus eine Fensterart, Balkone stehen als
    Spalte übereinander, Verwahrlostes selten. Gilt für die Mietshaus-Stile (0,1,2,4), der Rest nimmt die alte Regel. */
 feld(h,id,st,i,s,seg,f,strasse,gross,cls){if(!(st===0||st===1||st===2||st===4))return FP.cellFor(st,f,id*11+i*5+s,id*3+i,i&3,cls);
  const r=k=>((Math.imul(id*31+i*7+k,2654435761)>>>0)%1000)/1000,tuer=seg>1?floor(seg/2):0;
  if(f===0){if(!strasse)return FPA.idx(st,s===tuer&&r(1)<.6?1:r(40+s)<.06?3:2);
   if(s===tuer)return FPA.idx(st,1);if(gross&&(id%2===0))return FPA.idx(st,0);return FPA.idx(st,r(20+s)<.08?3:2)}
  const art=floor(r(2)*2),balk=seg>2&&r(3)<(strasse?.55:.35)?1+floor(r(4)*(seg-2)):-1;
  if(s===balk&&f<h.h-0)return FPA.idx(st,6);
  if(r(60+s*3+f)<(strasse?.03:.07))return FPA.idx(st,7);
  return FPA.idx(st,4+(strasse?art:0))},
 /* Baukasten 2: welches Teil an welche Stelle (erste Regel, 11.11.). Je Hauswand eine Haustür in der Mitte (Hof: Hintertür),
    an langen Straßenwänden manchmal eine Durchfahrt, an großen Straßen bei jedem zweiten Haus Läden und Rolltore,
    sonst Gitterfenster und Fenster. Oben je Haus eine Fensterart, etwas gemischt, selten ein leeres (zugenageltes)
    Fenster. Manche Wände haben ein Fallrohr als Spalte von unten bis oben. Tür und Laden kommen vorerst aus dem Set
    „kaputt", bis es Kiez-Fassungen gibt. */
 teil(h,id,i,s,seg,f,strasse,gross){if(f===0&&BK2.laeden){const L=BK2.laeden.get(id+','+i+','+s);if(L)return L}
  const r=k=>((Math.imul(id*31+i*7+k,2654435761)>>>0)%1000)/1000,tuer=seg>1?floor(seg/2):0;
  const rohr=seg>=3&&r(9)<.45?(r(10)<.5?0:seg-1):-1;if(s===rohr&&s!==tuer)return'fallrohr';
  if(f===0){const q=r(40+s*3);
   if(!strasse)return s===tuer&&r(1)<.6?'k_tuer':q<.5?'gitter':q<.94?'fenster3':'zugenagelt';
   if(s===tuer)return'k_tuer';if(seg>=6&&s===tuer-2&&r(5)<.5)return'durchfahrt';
   if(gross&&id%2===0)return s%2?'k_laden':'rolltor';
   return q<.45?'gitter':q<.62?'rolltor':q<.66?'zugenagelt':'fenster'}
  const fa=r(2)<.5?'fenster':'fenster3',q=r(60+s*3+f*17);
  if(q<(strasse?.03:.06))return'zugenagelt';if(q<.2)return'fenster2';if(q<.32)return fa==='fenster'?'fenster3':'fenster';return fa},
 init(){if(this.ok!==null)return this.ok;this.ok=false;
  const cv=document.createElement('canvas');let gl=null;
  try{gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true});this.gl2=!!gl;
   if(!gl)gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true})}catch(e){gl=null}
  if(!gl)return false;this.cv=cv;this.gl=gl;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  try{const p=gl.createProgram();
   gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec3 aP;attribute vec2 aT;attribute vec4 aC;uniform vec4 uV;uniform vec2 uO;uniform float uD,uZ;varying vec2 vT;varying vec4 vC;
void main(){float w=max(.06,(uD-aP.z)/uD);vec2 p=(aP.xy-uV.xy)*uV.zw;vT=aT;vC=aC;gl_Position=vec4(p+uO*w,(1.-2.*aP.z/uZ)*w,w);}`));
   gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D uA;uniform vec4 uK;varying vec2 vT;varying vec4 vC;
void main(){vec4 c=texture2D(uA,vT);c.rgb=c.rgb*vC.rgb*uK.rgb;c.a=mix(c.a,1.,uK.a);c*=vC.a;if(c.a<.02)discard;gl_FragColor=c;}`));
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));this.pm=p}
  catch(e){console.warn('Stadt3D:',e);return false}
  const U=n=>gl.getUniformLocation(this.pm,n);this.u={V:U('uV'),O:U('uO'),D:U('uD'),Z:U('uZ'),A:U('uA'),K:U('uK')};
  this.aP=gl.getAttribLocation(this.pm,'aP');this.aT=gl.getAttribLocation(this.pm,'aT');this.aC=gl.getAttribLocation(this.pm,'aC');
  const w=mk(4,4),wg=w.getContext('2d');wg.fillStyle='#fff';wg.fillRect(0,0,4,4);this.tex.weiss={t:this.mkTex(w,false,false),src:w};
  this.ok=true;return true},
 mkTex(src,mip,rep){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height,pot=this.gl2||(!(w&(w-1))&&!(h&(h-1)));
  if(mip&&pot){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
  else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const wr=rep&&pot?gl.REPEAT:gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t},
 /* Textur zu einer Quelle; wird neu hochgeladen, wenn sich die Quelle ändert (Atlas neu gebaut, Bild fertig geladen) */
 texFor(k,src,rep){if(!src||!(src.naturalWidth||src.width))return null;let e=this.tex[k];
  if(!e||e.src!==src){if(e)this.gl.deleteTexture(e.t);e=this.tex[k]={t:this.mkTex(src,true,rep),src}}return e.t},

 /* --- Geometrie-Helfer --- */
 /* Polygon an der Halbebene f(p)>=0 abschneiden (f linear) */
 schnitt(P,f){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],fa=f(a),fb=f(b);
   if(fa>=0)out.push(a);if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out},
 /* Dreiecke eines einfachen Polygons (Ohren abschneiden), als Liste von Punkt-Tripeln */
 dreiecke(P){const n=P.length,T=[];if(n<3)return T;let ar=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}
  if(abs(ar)<1e-6)return T;const I=[];for(let i=0;i<n;i++)I.push(ar>0?i:n-1-i);
  const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=n*n+8;
  while(I.length>3&&guard-->0){let cut=false;
   for(let k=0;k<I.length;k++){const a=P[I[(k+I.length-1)%I.length]],b=P[I[k]],c=P[I[(k+1)%I.length]];if(cr(a,b,c)<=1e-9)continue;
    let frei=true;for(const j of I){const q=P[j];if(q===a||q===b||q===c)continue;if(cr(a,b,q)>=0&&cr(b,c,q)>=0&&cr(c,a,q)>=0){frei=false;break}}
    if(!frei)continue;T.push([a,b,c]);I.splice(k,1);cut=true;break}
   if(!cut)break}
  for(let k=1;k+1<I.length;k++)T.push([P[I[0]],P[I[k]],P[I[k+1]]]);return T},

 /* --- Alle Häuser der Karte als Dreiecke, sortiert nach Textur --- */
 bau(L){this.L=L;const H=L.kiez.haus,F=this.F,G={},gl=this.gl,LI=this.LICHT;
  const B=k=>G[k]||(G[k]=new FPB(4096));
  const hell=(nx,ny,b=.9,k=.14)=>{const l=clamp(b+k*(nx*LI[0]+ny*LI[1]),0,1.1);return l};
  BK2.laeden=this.laeden(H);this.nLaden=(typeof Game!=='undefined'&&Game.shops||[]).length;
  H.forEach((h,id)=>{const P=h.p,n=P.length,st=this.stil(h,id),z1=h.h*F,flach=h.d==='flach'||h.d==='karo'||!!h.r,att=flach?.28:0;
   h._top=z1+(flach?att:0);h._st=st;
   const cls=Viertel.cls(P[0][0]|0,P[0][1]|0),A=B('atlas'),W=B('weiss');
   /* Wie hoch steht direkt vor der Wand ein anderes Haus? (V58-Fix, Meldung des Projektinhabers: fehlende Wandstücke)
      Vorher galt der Nachbarwert h.w[i] für die ganze Kante – berührte der Nachbar nur ein Stück davon, fehlte die
      ganze Wand und man sah den Boden durch. Jetzt wird je Wandfeld knapp vor der Wand nachgesehen. */
   const vor=(x,y)=>{const N=Fest.nah(x,y,0);if(!N)return 0;let m=0;for(const j of N){if(j===id)continue;const o=H[j];if(o.h>m&&Fest.inPoly(x,y,o.p))m=o.h}return m};
   /* Wände: je Kante, je Wandfeld vom Nachbarn bis zur Traufe, in Feldern entlang und Stockwerken hoch */
   for(let i=0;i<n;i++){let a=P[i],b=P[(i+1)%n];
    let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=hypot(nx,ny);if(l<.05)continue;nx/=l;ny/=l;
    if(((a[0]+b[0])/2-h.c[0])*nx+((a[1]+b[1])/2-h.c[1])*ny<0){nx=-nx;ny=-ny}
    /* von außen gesehen von links nach rechts */
    if((b[0]-a[0])*ny+(b[1]-a[1])*-nx<0){const t=a;a=b;b=t}
    const dx=b[0]-a[0],dy=b[1]-a[1],seg=max(1,round(l/1.05)),li=hell(nx,ny,.88,.14);
    /* was liegt vor dieser Wand? Gehweg oder Fahrbahn = Straßenseite; Fahrbahn breit genug = große Straße */
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,tv=d=>L.get(floor(mx+nx*d),floor(my+ny*d)),t1=tv(1.1),strasse=t1===T.WALK||isRoadT(t1);
    let gross=false;if(strasse){let n=0;for(let d=1;d<12;d+=.5)if(isRoadT(tv(d)))n++;gross=n>=10}
    let offen=false;const bk=BK2.ok&&(st===0||st===1||st===2||st===4),K2=B('bk2');
    for(let s=0;s<seg;s++){const x0=a[0]+dx*s/seg,y0=a[1]+dy*s/seg,x1=a[0]+dx*(s+1)/seg,y1=a[1]+dy*(s+1)/seg;
     const nb=min(vor((x0+x1)/2+nx*.15,(y0+y1)/2+ny*.15),vor(x0+dx/seg*.15+nx*.15,y0+dy/seg*.15+ny*.15),vor(x1-dx/seg*.15+nx*.15,y1-dy/seg*.15+ny*.15));
     if(nb<h.h)offen=true;
     for(let f=nb;f<h.h;f++){const za=f*F,zb=(f+1)*F,Z=bk?K2:A;
      const tl=bk?this.teil(h,id,i,s,seg,f,strasse,gross):null,uv=bk?BK2.uv(tl,tl.startsWith('laden_')?false:((Math.imul(id*13+i*5+s*3+f,2246822519)>>>0)&1)===1):FPA.uv(this.feld(h,id,st,i,s,seg,f,strasse,gross,cls));
      /* unten etwas dunkler: das Haus steht fester auf dem Boden */
      const ca=li*(f===0?.8:.94+.06*min(1,f/3)),cb=li*(f===0?.96:1),c0=[ca,ca,ca,1],c1=[cb,cb,cb,1];
      Z.v(x0,y0,za,uv[0],uv[3],c0);Z.v(x1,y1,za,uv[2],uv[3],c0);Z.v(x1,y1,zb,uv[2],uv[1],c1);
      Z.v(x0,y0,za,uv[0],uv[3],c0);Z.v(x1,y1,zb,uv[2],uv[1],c1);Z.v(x0,y0,zb,uv[0],uv[1],c1)}
     /* Baukasten 2: Gesimsband zwischen den Stockwerken, steht ein Stück vor */
     if(bk)for(let f=max(nb,1);f<h.h;f++){const o=.03,uv=BK2.uv('gesims'),za=f*F-.07,zb=f*F+.07,c=[li,li,li,1],ax=x0+nx*o,ay=y0+ny*o,bx=x1+nx*o,by=y1+ny*o;
      K2.v(ax,ay,za,uv[0],uv[3],c);K2.v(bx,by,za,uv[2],uv[3],c);K2.v(bx,by,zb,uv[2],uv[1],c);K2.v(ax,ay,za,uv[0],uv[3],c);K2.v(bx,by,zb,uv[2],uv[1],c);K2.v(ax,ay,zb,uv[0],uv[1],c)}
     /* Baukasten 2: Dachkante je Wandfeld (Ziegelkante, Rinne, Zahnfries) */
     if(bk&&nb<h.h){const o=.06,uv=BK2.uv('dachkante'),za=z1+att-.12,zb=z1+att+.06,c=[li,li,li,1],ax=x0+nx*o,ay=y0+ny*o,bx=x1+nx*o,by=y1+ny*o;
      K2.v(ax,ay,za,uv[0],uv[3],c);K2.v(bx,by,za,uv[2],uv[3],c);K2.v(bx,by,zb,uv[2],uv[1],c);K2.v(ax,ay,za,uv[0],uv[3],c);K2.v(bx,by,zb,uv[2],uv[1],c);K2.v(ax,ay,zb,uv[0],uv[1],c)}}
    /* Gesims an der Traufe, steht ein Stück vor */
    if(offen&&!bk){const o=.06,uv=FPA.uv(FPA.idx(st,8)),za=z1+att-.14,zb=z1+att+.05,c=[li,li,li,1],ax=a[0]+nx*o,ay=a[1]+ny*o,bx=b[0]+nx*o,by=b[1]+ny*o;
     A.v(ax,ay,za,uv[0],uv[3],c);A.v(bx,by,za,uv[2],uv[3],c);A.v(bx,by,zb,uv[2],uv[1],c);A.v(ax,ay,za,uv[0],uv[3],c);A.v(bx,by,zb,uv[2],uv[1],c);A.v(ax,ay,zb,uv[0],uv[1],c)}
    /* Flachdach: Brüstung, Innenseite */
    if(flach){const k=hell(-nx,-ny,.5,.1),c=[k,k*.98,k*.95,1],za=z1,zb=z1+att+.05;
     W.v(a[0],a[1],za,.5,.5,c);W.v(b[0],b[1],za,.5,.5,c);W.v(b[0],b[1],zb,.5,.5,c);W.v(a[0],a[1],za,.5,.5,c);W.v(b[0],b[1],zb,.5,.5,c);W.v(a[0],a[1],zb,.5,.5,c)}}
   /* Dach: in Hausrichtung (u längs, v quer) */
   const ux=cos(h.a),uy=sin(h.a),vx=-uy,vy=ux,Q=P.map(q=>[(q[0]-h.c[0])*ux+(q[1]-h.c[1])*uy,(q[0]-h.c[0])*vx+(q[1]-h.c[1])*vy]);
   const mat=Kiezhaus.MAT[h.d]||'ziegel',S=(DACH.S[mat]||.3)*1.9,R=B('dach_'+mat);
   const welt=q=>[h.c[0]+ux*q[0]+vx*q[1],h.c[1]+uy*q[0]+vy*q[1]];
   /* Giebel: wo das Dach über der Traufe aufsteigt, schließt eine Wand bis unter die Dachfläche (V58-Fix, Meldung
      des Projektinhabers: am Giebel sah man durch das Haus auf den Boden). Farbe der Fassade, nach Licht getönt. */
   /* Giebel: wo das Dach über der Traufe aufsteigt, schließt eine Wand bis unter die Dachfläche (V58-Fix, Meldung
      des Projektinhabers: am Giebel sah man durch das Haus auf den Boden). Mit derselben gemalten Fassade wie die
      Wand darunter (oberstes Stockwerk, Feld für Feld weitergeführt), damit der Giebel keine glatte Farbfläche ist. */
   const giebel=(zf)=>{const miet=st===0||st===1||st===2||st===4,bk=BK2.ok&&miet,GA=bk?B('bk2'):A;
    for(let i=0;i<n;i++){const qa=Q[i],qb=Q[(i+1)%n],pa=P[i],pb=P[(i+1)%n];let nx=-(pb[1]-pa[1]),ny=pb[0]-pa[0];const l=hypot(nx,ny);if(l<.05)continue;nx/=l;ny/=l;
     if(((pa[0]+pb[0])/2-h.c[0])*nx+((pa[1]+pb[1])/2-h.c[1])*ny<0){nx=-nx;ny=-ny}
     const li=hell(nx,ny,.88,.14)*.97,c=[li,li,li,1],seg=max(1,round(l/1.05)),K=4;
     for(let s=0;s<seg;s++){const uv=bk?BK2.uv('wand',s&1):FPA.uv(miet?FPA.idx(st,4):FP.cellFor(st,max(1,h.h-1),id*11+i*5+s,id*3+i,i&3,cls)),vh=uv[3]-uv[1];
      for(let k=0;k<K;k++){const t0=(s+k/K)/seg,t1=(s+(k+1)/K)/seg,q0=[qa[0]+(qb[0]-qa[0])*t0,qa[1]+(qb[1]-qa[1])*t0],q1=[qa[0]+(qb[0]-qa[0])*t1,qa[1]+(qb[1]-qa[1])*t1];
       const h0=zf(q0)-z1,h1=zf(q1)-z1;if(h0<.03&&h1<.03)continue;
       const w0=welt(q0),w1=welt(q1),mx=(w0[0]+w1[0])/2+nx*.15,my=(w0[1]+w1[1])/2+ny*.15;if(vor(mx,my)*F>=z1+max(h0,h1))continue;
       const u0=uv[0]+(uv[2]-uv[0])*k/K,u1=uv[0]+(uv[2]-uv[0])*(k+1)/K,v0=uv[3]-min(1,h0/F)*vh,v1=uv[3]-min(1,h1/F)*vh;
       GA.v(w0[0],w0[1],z1,u0,uv[3],c);GA.v(w1[0],w1[1],z1,u1,uv[3],c);GA.v(w1[0],w1[1],z1+h1,u1,v1,c);
       GA.v(w0[0],w0[1],z1,u0,uv[3],c);GA.v(w1[0],w1[1],z1+h1,u1,v1,c);GA.v(w0[0],w0[1],z1+h0,u0,v0,c)}}}};
   const flaeche=(poly,zf,li)=>{const c=[li,li,li,1];for(const t of this.dreiecke(poly))for(const q of t){const w=welt(q);R.v(w[0],w[1],zf(q),q[0]*S,q[1]*S,c)}};
   if(flach){flaeche(Q,()=>z1,1)}
   else{let L0=1e9,L1=-1e9,W0=1e9,W1=-1e9;for(const q of Q){L0=min(L0,q[0]);L1=max(L1,q[0]);W0=min(W0,q[1]);W1=max(W1,q[1])}
    const hw=(W1-W0)/2,cm=(W0+W1)/2,rise=min(hw*.75,1.5),k=rise/max(.01,hw);
    /* Walm nur an freien Enden: quer liegende Kante ohne gleich hohen Nachbarn */
    let hip0=true,hip1=true;for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],el=hypot(b[0]-a[0],b[1]-a[1])||1;if(abs((b[0]-a[0])/el)>.5)continue;
     if((h.w[i]||0)>=h.h){if((a[0]+b[0])/2<0)hip0=false;else hip1=false}}
    if(L1-L0<2*hw+.2){hip0=hip1=false}                    /* zu kurz für zwei Walme: Giebel */
    const d=q=>hw-abs(q[1]-cm),zf=q=>z1+k*max(0,min(d(q),hip0?q[0]-L0:1e9,hip1?L1-q[0]:1e9));
    h._top=z1+rise;h._dach={ux,uy,vx,vy,L0,L1,cm,hw,k,hip0,hip1,z1};giebel(zf);
    for(const sg of[1,-1]){let p=this.schnitt(Q,q=>(q[1]-cm)*sg);
     if(hip0)p=this.schnitt(p,q=>(q[0]-L0)-d(q));if(hip1)p=this.schnitt(p,q=>(L1-q[0])-d(q));
     flaeche(p,zf,hell(vx*sg,vy*sg,.93,.16))}
    if(hip0){const p=this.schnitt(this.schnitt(this.schnitt(Q,q=>hw-(q[1]-cm)-(q[0]-L0)),q=>hw+(q[1]-cm)-(q[0]-L0)),q=>(L1-q[0])-(q[0]-L0));flaeche(p,zf,hell(-ux,-uy,.93,.16))}
    if(hip1){const p=this.schnitt(this.schnitt(this.schnitt(Q,q=>hw-(q[1]-cm)-(L1-q[0])),q=>hw+(q[1]-cm)-(L1-q[0])),q=>(q[0]-L0)-(L1-q[0]));flaeche(p,zf,hell(ux,uy,.93,.16))}
    /* Schornsteine: kleine gemauerte Kästen nahe am First */
    const len=L1-L0,cnt=clamp(round(len/3.2),1,3),hs=(Math.imul(id+3,73856093)^Math.imul(n,19349663))>>>0;
    for(let c=0;c<cnt;c++){const u=L0+len*(c+.5)/cnt+(((hs>>(c*3))&7)/7-.5)*.8,v=cm+((hs>>(c+9))&1?1:-1)*min(.55,hw*.4),w=welt([u,v]);
     if(!Fest.inPoly(w[0],w[1],P))continue;this.kasten(W,welt,u,v,.17,.17,zf([u,v])-.05,z1+rise+.4,[.6,.34,.27],[.36,.22,.19])}}
   /* Flachdach: Aufbauten als Kästen (Ausstieg, Lüfter) */
   if(flach&&!h.r){const len=hypot(h.bb[2]-h.bb[0],h.bb[3]-h.bb[1]),cnt=clamp(round(len/4),1,3),hs=(Math.imul(id+5,73856093))>>>0;
    for(let c=0;c<cnt;c++){const u=(((hs>>(c*4))&15)/15-.5)*len*.45,v=(((hs>>(c*3+7))&7)/7-.5)*1.6,w=welt([u,v]);
     if(!Fest.inPoly(w[0],w[1],P))continue;const gr=c===0;
     this.kasten(W,welt,u,v,gr?.45:.3,gr?.35:.3,z1,z1+(gr?.85:.4),gr?[.62,.6,.57]:[.5,.53,.55],gr?[.38,.37,.36]:[.3,.32,.34])}}});
  /* Hochbahn: Stützen als Stahlkästen (die Trasse selbst kommt je Bild dazu, weil sie durchsichtig werden kann) */
  /* Der Block (V69): Trasse als durchgehendes Deck auf Stützen, Bahnsteige mit Dach an den Bahnhöfen */
  if(L.kiez.bahn){const W=B('weiss'),hb=this.HB,BN=L.kiez.bahn,w=BN.w/2;
   Hochbahn.liste(L).forEach((r,i)=>{const[ax,ay]=r.a,[bx,by]=r.b,len=hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,welt=q=>[ax+ux*q[0]-uy*q[1],ay+uy*q[0]+ux*q[1]];
    this.kasten(W,welt,len/2,0,len/2+.15,w,hb-.3,hb,[.25,.27,.31],[.33,.34,.37]);
    for(const o of[-w*.74,-w*.26,w*.26,w*.74])this.kasten(W,welt,len/2,o,len/2+.15,.05,hb,hb+.06,[.6,.62,.66],[.72,.74,.78]);
    if(i%2===0)for(const o of[-w+.4,w-.4]){const p=welt([len/2,o]),tt=L.get(floor(p[0]),floor(p[1]));if(Fest.drin(p[0],p[1])||tt===T.ROAD||tt===T.WATER||tt===T.BRIDGE)continue;this.kasten(W,welt,len/2,o,.24,.24,0,hb-.3,[.3,.33,.36],[.2,.22,.24])}});
   for(const h of BN.bhf){const welt=q=>[h.x+h.tx*q[0]-h.ty*q[1],h.y+h.ty*q[0]+h.tx*q[1]];
    for(const s of[-1,1]){this.kasten(W,welt,0,s*(w+1.1),9,1.1,hb-.3,hb+.12,[.5,.48,.42],[.62,.6,.52]);this.kasten(W,welt,0,s*(w+1.2),8.4,1.25,hb+1.75,hb+1.86,[.22,.3,.28],[.3,.4,.37]);
     for(const u of[-7,-2.3,2.3,7])this.kasten(W,welt,u,s*(w+1.9),.09,.09,hb+.12,hb+1.75,[.2,.22,.24],[.2,.22,.24])}
    /* Treppenturm nach unten */
    this.kasten(W,welt,h.tu??-10.2,0,1.2,w*.8,0,hb,[.36,.35,.33],[.3,.3,.3])}}
  for(const r of(L.kiez.bahn?[]:Hochbahn.liste(L))){if(r){const[ax,ay]=r.a,[bx,by]=r.b,len=hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,w=r.w/2,W=B('weiss'),hb=this.HB;
    const welt=q=>[ax+ux*q[0]-uy*q[1],ay+uy*q[0]+ux*q[1]];
    for(let sx=4;sx<len;sx+=9)for(const o of[-w+.5,w-.5]){const p=welt([sx,o]);if(Fest.drin(p[0],p[1]))continue;this.kasten(W,welt,sx,o,.22,.22,0,hb-.25,[.3,.33,.36],[.2,.22,.24])}
    for(let sx=4;sx<len;sx+=9)this.kasten(W,welt,sx,0,.2,w-.3,hb-.55,hb-.2,[.27,.3,.33],[.2,.22,.24])}}
  /* auf die Grafikkarte */
  if(this.grp)for(const k in this.grp)gl.deleteBuffer(this.grp[k].buf);
  this.grp={};let sum=0;for(const k in G){const b=G[k];if(!b.n)continue;const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,b.a.subarray(0,b.n*9),gl.STATIC_DRAW);this.grp[k]={buf,n:b.n};sum+=b.n}
  this.dreieckeN=sum/3;
  /* dieselben Dreiecke für die Ego-Sicht (72-fp.js, FP.stadt): eine Stadt, zwei Kameras */
  this.geo=G;this.ver=(this.ver||0)+1},
 /* Kasten in Hausrichtung: Mitte (u,v), halbe Größe, von z0 bis z1; Seiten nach Licht getönt, Deckel dunkel */
 /* Welche Wandfelder zeigen eine Ladenfront? Je Laden das Erdgeschoss-Feld mit der nächsten Mitte, das zum Laden schaut
    (bis 4 Felder weit). Gleiche Kanten- und Feldzählung wie in bau(). */
 laeden(H){const M=new Map(),sh=(typeof Game!=='undefined'&&Game.shops)||[];if(!sh.length)return M;
  const best=sh.map(()=>({d:16,k:null}));
  H.forEach((h,id)=>{const P=h.p,n=P.length;
   for(let i=0;i<n;i++){let a=P[i],b=P[(i+1)%n];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=hypot(nx,ny);if(l<.05)continue;nx/=l;ny/=l;
    if(((a[0]+b[0])/2-h.c[0])*nx+((a[1]+b[1])/2-h.c[1])*ny<0){nx=-nx;ny=-ny}
    if((b[0]-a[0])*ny+(b[1]-a[1])*-nx<0){const t=a;a=b;b=t}
    const seg=max(1,round(l/1.05));
    for(let s=0;s<seg;s++){const mx=a[0]+(b[0]-a[0])*(s+.5)/seg,my=a[1]+(b[1]-a[1])*(s+.5)/seg;
     sh.forEach((q,j)=>{if(LADEN_K.indexOf(q.s)<0)return;const dx=q.x-mx,dy=q.y-my;if(dx*nx+dy*ny<.2)return;const d=dx*dx+dy*dy;if(d<best[j].d)best[j]={d,k:id+','+i+','+s}})}}});
  sh.forEach((q,j)=>{if(best[j].k&&!M.has(best[j].k))M.set(best[j].k,'laden_'+q.s)});return M},
 kasten(W,welt,u,v,hu,hv,z0,z1,col,deck){const E=[[u-hu,v-hv],[u+hu,v-hv],[u+hu,v+hv],[u-hu,v+hv]].map(welt),LI=this.LICHT;
  for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4];let nx=b[1]-a[1],ny=-(b[0]-a[0]);const l=hypot(nx,ny)||1;nx/=l;ny/=l;
   const li=clamp(.85+.25*(nx*LI[0]+ny*LI[1]),.5,1.15),c=[col[0]*li,col[1]*li,col[2]*li,1];
   W.v(a[0],a[1],z0,.5,.5,c);W.v(b[0],b[1],z0,.5,.5,c);W.v(b[0],b[1],z1,.5,.5,c);W.v(a[0],a[1],z0,.5,.5,c);W.v(b[0],b[1],z1,.5,.5,c);W.v(a[0],a[1],z1,.5,.5,c)}
  const c=[deck[0],deck[1],deck[2],1];for(const i of[0,1,2,0,2,3])W.v(E[i][0],E[i][1],z1,.5,.5,c)},

 /* Kamerahöhe in Feldern: steigt, wenn die Ansicht herauszoomt (schnelles Fahren) – wie eine Kamera, die hochfährt */
 hoehe(){return this.D*Render.baseZoom/max(1,Render.view.zoom)},
 bereit(){BK2.load();const L=World.L;if(!this.an||!L||!L.kiez||!L.kiez.haus||!L.kiez.haus.length)return false;
  if(!Render.fasOK()||typeof FP==='undefined')return false;if(!DACH.loaded)DACH.load();
  if(!this.init())return false;if(this.L!==L||this.Fb!==this.F||this.nLaden!==(Game.shops||[]).length){this.Fb=this.F;this.bau(L)}return true},

 /* Liegt der Bodenpunkt (x,y) hinter einem Haus? Der Sehstrahl vom Punkt zur Kamera steigt gleichmäßig an;
    trifft er unterwegs einen Grundriss, solange er noch unter dessen Dach ist, ist der Punkt verdeckt. */
 verdeckt(x,y){const L=this.L;if(!L)return false;if(L.kiez.bahn&&Hochbahn.abstand(L,x,y)<L.kiez.bahn.w/2-.3)return true;const v=Render.view,D=this.hoehe(),H=L.kiez.haus,dx=v.cx-x,dy=v.cy-y;
  for(let z=.35;z<this.ZM-3;z+=.35){const t=z/D,qx=x+dx*t,qy=y+dy*t,N=Fest.nah(qx,qy,0);if(!N)continue;
   for(const i of N){const h=H[i];if(h._top>=z&&Fest.inPoly(qx,qy,h.p))return true}}
  return false},

 /* Bodenschatten: Grundriss plus der in Sonnenrichtung verschobene Dachumriss, je Haus eine Fläche */
 schatten(g,px,py,v){const L=this.L,H=L.kiez.haus,m=10,pfad=new Path2D();
  const or=(q)=>{let ar=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];ar+=a[0]*b[1]-b[0]*a[1]}if(ar<0)q.reverse();q.forEach((p,i)=>i?pfad.lineTo(px(p[0],0),py(p[1],0)):pfad.moveTo(px(p[0],0),py(p[1],0)));pfad.closePath()};
  for(const h of H){if(h.bb[2]<v.cx-v.hw-m||h.bb[0]>v.cx+v.hw+m||h.bb[3]<v.cy-v.hh-m||h.bb[1]>v.cy+v.hh+m)continue;
   const o=h.h*this.F*.34,sx=o*.75,sy=o,P=h.p,n=P.length;
   for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];or([[a[0],a[1]],[b[0],b[1]],[b[0]+sx,b[1]+sy],[a[0]+sx,a[1]+sy]])}
   or(P.map(q=>[q[0]+sx,q[1]+sy]))}
  for(const r of Hochbahn.liste(L)){if(r){const[ax,ay]=r.a,[bx,by]=r.b,len=hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,w=r.w/2,o=this.HB*.34,sx=o*.75,sy=o;
    or([[-2,-w],[len+2,-w],[len+2,w],[-2,w]].map(q=>[ax+ux*q[0]-uy*q[1]+sx,ay+uy*q[0]+ux*q[1]+sy]))}}
  g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(22,24,36,.3)';g.fill(pfad,'nonzero')},

 /* Ein Bild: Schatten in die 2D-Zeichnung, dann die Häuser rendern und an derselben Stelle hineinkopieren */
 zeichne(g,px,py,v){if(!this.bereit())return false;const gl=this.gl,cv=this.cv,W=Render.W,H=Render.H,z=v.zoom;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  this.schatten(g,px,py,v);
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  gl.useProgram(this.pm);const u=this.u,mx=px(v.cx,0),my=py(v.cy,0);
  gl.uniform4f(u.V,v.cx,v.cy,z*2/W,-z*2/H);gl.uniform2f(u.O,mx/W*2-1,1-my/H*2);gl.uniform1f(u.D,this.hoehe());gl.uniform1f(u.Z,this.ZM);gl.uniform1i(u.A,0);
  gl.activeTexture(gl.TEXTURE0);this.fest(false);this.lose(v);
  g.setTransform(1,0,0,1,0,0);g.drawImage(cv,0,0);this.aktiv=true;return true},
 bind(buf){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.enableVertexAttribArray(this.aP);gl.enableVertexAttribArray(this.aT);gl.enableVertexAttribArray(this.aC);
  gl.vertexAttribPointer(this.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(this.aT,2,gl.FLOAT,false,36,12);gl.vertexAttribPointer(this.aC,4,gl.FLOAT,false,36,20)},
 /* feste Geometrie; leucht=true: nur die Fenster der Nachtfassung leuchten, alles andere deckt schwarz ab */
 fest(leucht){const gl=this.gl;gl.disable(gl.BLEND);gl.depthMask(true);
  for(const k in this.grp){const G=this.grp[k];let t=null;
   if(leucht){if(k==='atlas'&&FPA.emit){t=this.texFor('emit',FPA.emit,false);gl.uniform4f(this.u.K,1,1,1,1)}else if(k==='bk2'&&BK2.emit){t=this.texFor('bk2e',BK2.emit,false);gl.uniform4f(this.u.K,1,1,1,1)}else{t=this.tex.weiss.t;gl.uniform4f(this.u.K,0,0,0,1)}}
   else{gl.uniform4f(this.u.K,1,1,1,0);if(k==='atlas')t=this.texFor('atlas',FPA.day,false);else if(k==='bk2')t=this.texFor('bk2',BK2.img,false);else if(k==='weiss')t=this.tex.weiss.t;else{const m=k.slice(5),nu=FPFAS.probe&&DACH.img[m+'_neu'];t=this.texFor(k,nu||DACH.img[m],true)}}
   if(!t)t=this.tex.weiss.t;gl.bindTexture(gl.TEXTURE_2D,t);this.bind(G.buf);gl.drawArrays(gl.TRIANGLES,0,G.n)}},
 /* je Bild neu: Stadtmöbel als aufrechte Karten (quer zur Blickrichtung von der Bildmitte), Hochbahn-Trasse auf ihrer Höhe */
 lose(v,leucht){const gl=this.gl;if(!this.dyn){this.dyn=gl.createBuffer();this.DB=new FPB(1024)}
  const zeichne=(B,t,blend)=>{if(!B.n||!t)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.bindBuffer(gl.ARRAY_BUFFER,this.dyn);gl.bufferData(gl.ARRAY_BUFFER,B.a.subarray(0,B.n*9),gl.STREAM_DRAW);this.bind(this.dyn);
   if(blend){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}else gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,B.n)};
  gl.uniform4f(this.u.K,leucht?0:1,leucht?0:1,leucht?0:1,0);
  /* Stadtmöbel */
  const P=World.props;
  if(P&&typeof FPPROP!=='undefined'&&FPPROP.ok()&&typeof MOEBEL_META!=='undefined'){const B=this.DB.clear(),c=[1,1,1,1],I=FPPROP.img;
   const x0=floor(v.cx-v.hw-6)>>3,x1=floor(v.cx+v.hw+6)>>3,y0=floor(v.cy-v.hh-6)>>3,y1=floor(v.cy+v.hh+6)>>3;
   for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const arr=P.cells.get(cy*512+cx);if(!arr)continue;
    for(const q of arr){if(q.dead||!FPPROP.has(q.k)||(q.k==='lamp'&&this.mast()))continue;const m=MOEBEL_META[q.k],hh=FPPROP.H[q.k]*this.MB,ww=hh*m[4],z0=(FPPROP.Z[q.k]||0)*this.MB;
     let rx=q.x-v.cx,ry=q.y-v.cy;const rl=hypot(rx,ry);if(rl<.01){rx=0;ry=1}else{rx/=rl;ry/=rl}
     const tx=-ry*ww/2,ty=rx*ww/2,kk=q.kick>0?sin(q.kick*52)*q.kick*.12:0,x=q.x+kk,y=q.y;
     B.v(x-tx,y-ty,z0,m[0],m[3],c);B.v(x+tx,y+ty,z0,m[2],m[3],c);B.v(x+tx,y+ty,z0+hh,m[2],m[1],c);
     B.v(x-tx,y-ty,z0,m[0],m[3],c);B.v(x+tx,y+ty,z0+hh,m[2],m[1],c);B.v(x-tx,y-ty,z0+hh,m[0],m[1],c)}}
   zeichne(B,this.texFor('moebel',I,false),true)}
  /* Autos als echte Körper (V72, Wunsch des Projektinhabers: „die Autos auch so dreidimensional wie den Rest“) */
  this.autos(v,leucht,zeichne);
  /* alles Bewegliche ohne Bild (Züge …): einmal gebaut, dieselben Kästen zeichnet auch die Ego-Sicht */
  {const BW=this.beweg(v.cx,v.cy,max(v.hw,v.hh)+14,false);zeichne(BW.koerper,this.tex.weiss.t,false);
   if(BW.licht.n){gl.uniform4f(this.u.K,1,1,1,1);zeichne(BW.licht,this.tex.weiss.t,false);gl.uniform4f(this.u.K,leucht?0:1,leucht?0:1,leucht?0:1,0)}}
  /* Hochbahn: gemaltes Band und Bahnhöfe, auf Höhe HB; wird durchsichtig, wenn man darunter steht */
  const r=this.L.kiez.rail,IM=Hochbahn.img();
  if(r&&IM.strip&&IM.strip.complete&&IM.strip.naturalWidth){const[ax,ay]=r.a,[bx,by]=r.b,len=hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len,nx=-uy,ny=ux,w=r.w/2,hb=this.HB;
   const pl=Game.player,pd=pl?abs((pl.x-ax)*nx+(pl.y-ay)*ny):99,al=leucht?1:pd<w+.8?.3:pd<w+2.2?.3+.7*(pd-w-.8)/1.4:1,c=[al,al,al,al];
   const Q=(B,s0,o0,s1,o1,z)=>{const p=(s,o)=>[ax+ux*s+nx*o,ay+uy*s+ny*o],a=p(s0,o0),b=p(s1,o0),d=p(s1,o1),e=p(s0,o1);
    B.v(a[0],a[1],z,0,0,c);B.v(b[0],b[1],z,1,0,c);B.v(d[0],d[1],z,1,1,c);B.v(a[0],a[1],z,0,0,c);B.v(d[0],d[1],z,1,1,c);B.v(e[0],e[1],z,0,1,c)};
   const B=this.DB.clear(),hh=6.4,o0=-.335*hh,Lf=hh*IM.strip.naturalWidth/IM.strip.naturalHeight;
   for(let s=-2;s<len;s+=Lf)Q(B,s,o0,s+Lf,o0+hh,hb);
   zeichne(B,this.texFor('hb_strip',IM.strip,false),true);
   if(IM.bhf&&IM.bhf.complete&&IM.bhf.naturalWidth){const B2=this.DB.clear();
    for(const[s0x,s1x]of r.bhf||[]){const s0=(s0x-ax)/ux,s1=(s1x-ax)/ux,Lb=(s1-s0)/.7,hbb=Lb*IM.bhf.naturalHeight/IM.bhf.naturalWidth,m=(s0+s1)/2;Q(B2,m-Lb/2,.3-hbb/2,m+Lb/2,.3+hbb/2,hb+.02)}
    zeichne(B2,this.texFor('hb_bhf',IM.bhf,false),true)}}
  gl.disable(gl.BLEND)},
 /* Bewegliches für BEIDE Kameras (V73, „eine Stadt, zwei Kameras“ zu Ende geführt): Kästen in (x, y, Höhe) rund um (cx,cy).
    koerper = normale Flächen, licht = leuchtet selbst (auch nachts). Neues Bewegliches (Boote, Schranken …) hier eintragen,
    dann steht es in Draufsicht und Ego-Sicht. ego=true: zusätzlich, was von oben schon flach gemalt wird (Ampelmasten;
    von oben bleibt das Ampelschild am Boden, bis der Projektinhaber Masten auch dort will). */
 /* Laternen: Mast (Höhe h, Ausleger arm zur Fahrbahn) – in Der Block; der alte Kiez behält seine gezeichneten Laternen */
 LAT:{h:2.75,arm:.62},
 mast(){const L=World.L;return!!(L&&L.kiez&&L.kiez.bahn&&World.props)},
 /* Lage des Leuchtenkopfs einer Laterne (Boden x/y und Höhe) */
 lampKopf(q){const ca=q.a-PI/2;return[q.x+cos(ca)*this.LAT.arm,q.y+sin(ca)*this.LAT.arm,this.LAT.h-.13]},
 beweg(cx,cy,r,ego){const K=this.BWk||(this.BWk=new FPB(1024)),Li=this.BWl||(this.BWl=new FPB(256));K.clear();Li.clear();
  if(typeof Bahn!=='undefined'&&Bahn.B)Bahn.kaesten(this,K,ego?Bahn.gast:null);
  /* Laternen als Masten (V74, Wahl des Projektinhabers): Fuß am Bordstein, Ausleger zur Fahrbahn, Leuchte unten hell, nachts leuchtend */
  if(this.mast()){const P=World.props,rl=min(r,60),N=dayPhase(Game.clock).n,x0=floor(cx-rl)>>3,x1=floor(cx+rl)>>3,y0=floor(cy-rl)>>3,y1=floor(cy+rl)>>3,
    st=[.22,.25,.25],kp=[.15,.16,.17],lu=N>.3?[1,.88,.58]:[.78,.76,.7];
   for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const arr=P.cells.get(gy*512+gx);if(!arr)continue;
    for(const q of arr){if(q.dead||q.k!=='lamp')continue;const ca=q.a-PI/2,c=cos(ca),s=sin(ca),kk=q.kick>0?sin(q.kick*52)*q.kick*.12:0,welt=p=>[q.x+kk+c*p[0]-s*p[1],q.y+s*p[0]+c*p[1]];const L=this.LAT;
     this.kasten(K,welt,0,0,.07,.07,0,.35,st,st);this.kasten(K,welt,0,0,.04,.04,.35,L.h,st,st);
     this.kasten(K,welt,L.arm/2,0,L.arm/2+.04,.03,L.h-.06,L.h,st,st);
     this.kasten(K,welt,L.arm,0,.2,.1,L.h-.12,L.h+.02,kp,kp);this.kasten(N>.3?Li:K,welt,L.arm,0,.15,.07,L.h-.15,L.h-.12,lu,lu)}}}
  /* Ampeln (V75): Mast rechts der Zufahrt am Bordstein, Signalkasten mit drei Lampen zum Verkehr hin, das brennende Licht leuchtet.
     Ist die Spur weit vom Bordstein weg (breite Straßen), hängt ein zweiter Kasten am Ausleger über der Spur. */
  if(typeof Ampel!=='undefined'&&Ampel.an){const F=[[1,.19,.13],[1,.76,.1],[.21,.88,.29]],aus=[.17,.17,.19],st=[.2,.22,.22],ks=[.1,.1,.12];
   const kopf=(welt,u,v,z0,li)=>{this.kasten(K,welt,u,v,.09,.13,z0,z0+.66,ks,ks);this.kasten(Li,welt,u,v,.06,.08,z0+.66,z0+.69,F[li].map(x=>x*.85),F[li]);   /* Deckel in der Farbe, die gerade brennt: von oben lesbar */
    for(let i=0;i<3;i++){const an=i===li,zh=z0+.55-i*.22;this.kasten(an?Li:K,welt,u-.1,v,.02,.075,zh-.075,zh+.075,an?F[i]:aus,an?F[i]:aus)}};
   for(const k of Ampel.K){if(abs(k.x-cx)>r||abs(k.y-cy)>r)continue;
    for(const h of k.hp){if(h.mx===undefined||h.dopp)continue;   /* zwei Spuren derselben Zufahrt: ein Mast */const li=Ampel.licht(h),c=cos(h.w),s=sin(h.w),ox=h.mx,oy=h.my,welt=q=>[ox+c*q[0]-s*q[1],oy+s*q[0]+c*q[1]];
     this.kasten(K,welt,0,0,.07,.07,0,.25,st,st);this.kasten(K,welt,0,0,.045,.045,.25,2.85,st,st);kopf(welt,0,0,1.75,li);
     const arm=(h.arm||0)-.45;if(arm>2.2){this.kasten(K,welt,0,-arm/2,.03,arm/2,2.8,2.86,st,st);kopf(welt,0,-arm,2.12,li)}}}}
  return{koerper:K,licht:Li}},
 /* Autos (V72): dieselbe Hülle wie in der Ego-Sicht (fpCarHuelle, aus den gezeichneten Blättern gefaltet), hier mit
    Höhe als dritter Achse. Licht wird wie bei den Häusern fest in die Farbe gerechnet (Sonne von oben links).
    Lichter (Scheinwerfer, Rücklichter, Taxischild, Blaulicht) als kleine Kästen, die auch in der Nachtschicht leuchten. */
 auto3d(c){return!!(this.aktiv&&this.an&&typeof FPSHEET!=='undefined'&&!(c.sunk&&c.remove===undefined)&&FPSHEET.get(c))},
 hoeheAuto(c){const sh=FPSHEET.get(c);return sh?c.d.len*sh.M.aspect:.5},
 autos(v,leucht,zeichne){if(typeof FPSHEET==='undefined')return;const gl=this.gl,LI=this.LICHT,DB=this.DB,G=this.GB||(this.GB=new FPB(512));G.clear();
  const m=4,N=Render.night||0,t=World.t;this.texCar=this.texCar||new Map();
  /* Hülle in den Puffer: Fläche je nach Ausrichtung heller oder dunkler (oben voll, Seiten zur Sonne heller) */
  const A={quad4(p,tx,c,n){let li=1;if(n){const l=hypot(n[0],n[1],n[2])||1,nz=n[2]/l,hl=hypot(n[0],n[1])||1,s=clamp(.84+.3*((n[0]*LI[0]+n[1]*LI[1])/hl),.55,1.14);li=nz*1.04+(1-nz)*s}
    const cc=[c[0]*li,c[1]*li,c[2]*li,c[3]];for(const k of[0,1,2,0,2,3])DB.v(p[k][0],p[k][1],p[k][2],tx[k][0],tx[k][1],cc)},
   quad(p0,p1,p2,p3,uv,c,n){const[u0,v0,u1,v1]=uv;this.quad4([p0,p1,p2,p3],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],c,n)}};
  for(const c of World.cars){if(c.sunk&&c.remove===undefined)continue;if(abs(c.x-v.cx)>v.hw+m||abs(c.y-v.cy)>v.hh+m)continue;
   const sh=FPSHEET.get(c);if(!sh)continue;
   const D=fpCarDim(c.d.style),a=c.a,fx=cos(a),fy=sin(a),rx=-fy,ry=fx,bo=c.bounce>0?sin(c.bounce*25)*.03:0,z=(c.z||0)*.7+bo-(c.sunk?.3:0);
   /* Zustand: ausgebrannt dunkel, angeschlagen etwas grauer; beim Versinken blasser */
   const hp=c.dead?0:clamp(c.hp/(c.maxhp||1),0,1),dk=c.dead?.34:.8+.2*min(1,hp/.55),al=c.sunk&&c.remove!==undefined?clamp(c.remove/2,0,1):1,col=[dk,dk*(c.dead?.94:1),dk*(c.dead?1.05:1),al];
   const P=(u,w,h)=>[c.x+fx*u+rx*w,c.y+fy*u+ry*w,z+h],Nd=(u,w,h)=>[fx*u+rx*w,fy*u+ry*w,h];
   DB.clear();fpCarHuelle(c,sh,A,P,Nd,col,D);
   let tx=this.texCar.get(sh.cv);if(!tx){tx=this.mkTex(sh.cv,true,false);this.texCar.set(sh.cv,tx)}
   zeichne(DB,tx,al<1);
   if(c.dead)continue;
   /* Lichter */
   const len=c.d.len,wid=c.d.wid*(D.moped?.55:1),welt=q=>[c.x+fx*q[0]+rx*q[1],c.y+fy*q[0]+ry*q[1]],yL=z+D.bh*(D.tall?.14:.5),fr=len/2-.02,roof=z+D.ch;
   if(N>.2){for(const s of[-1,1]){this.kasten(G,welt,fr,s*wid*.32,.05,.07,yL,yL+.08,[1,.92,.55],[1,.92,.55]);this.kasten(G,welt,-fr,s*wid*.33,.06,.09,yL,yL+.1,[1,.32,.26],[1,.38,.3])}}
   /* V76: Bremslicht (auch am Tag) und Blinker aus dem neuen Verkehr */
   if(c.bremst&&!(N>.2))for(const s of[-1,1])this.kasten(G,welt,-fr,s*wid*.33,.05,.08,yL,yL+.09,[1,.2,.15],[1,.25,.2]);
   if(c.bremst&&N>.2)for(const s of[-1,1])this.kasten(G,welt,-fr-.02,s*wid*.33,.06,.1,yL-.01,yL+.12,[1,.5,.42],[1,.55,.45]);
   if(c.blink&&floor(t*2.6)%2===0){const s=c.blink;for(const u of[fr,-fr])this.kasten(G,welt,u,s*wid*.44,.06,.06,yL,yL+.1,[1,.62,.08],[1,.7,.15])}
   if(c.type==='taxi'&&!c.pass.length&&c.driver&&!c.driver.isPlayer&&!c.mine)this.kasten(G,welt,0,0,.08,.12,roof,roof+.09,[1,.82,.12],[1,.88,.3]);
   if(c.type==='cop'&&c.ai==='chase'){const on=floor(t*7)%2;for(const s of[-1,1]){const lit=(s<0)===!!on,cl=lit?[1,.16,.12]:[.45,.08,.06];this.kasten(G,welt,0,s*.09,.06,.07,roof,roof+.07,cl,cl)}}}
  if(G.n){gl.uniform4f(this.u.K,1,1,1,1);zeichne(G,this.tex.weiss.t,false);gl.uniform4f(this.u.K,leucht?0:1,leucht?0:1,leucht?0:1,0)}
  /* übrig gebliebene Texturen (Autos, die es nicht mehr gibt) wegräumen */
  if(this.texCar.size>80){for(const[k,tt]of this.texCar){gl.deleteTexture(tt)}this.texCar.clear()}},
 /* Nachts: dieselbe Szene noch einmal, nur die erleuchteten Fenster – wird nach dem Abdunkeln aufgehellt daraufgelegt */
 nacht(g,n){if(!this.aktiv||(!FPA.emit&&!BK2.emit)||n<.12)return;const gl=this.gl,v=Render.view;
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(this.pm);gl.activeTexture(gl.TEXTURE0);
  this.fest(true);this.lose(v,true);
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=clamp(n*1.15,0,1);g.drawImage(this.cv,0,0);g.restore()}};
