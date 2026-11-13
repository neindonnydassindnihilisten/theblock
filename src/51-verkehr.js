/* Verkehr (V76, 11.11.): neues Verkehrssystem für Der Block. Regeln und Quellen: Projekt-Doc claude/the-block-verkehr.md.
   Aufbau:
   - Spur    = Linie je Fahrtrichtung eines Straßenstücks (rechts der Mitte), an beiden Enden vor der Kreuzung gekappt.
   - Verbinder = Bogen über die Kreuzung, einer je erlaubter Abbiegung. Für je zwei Verbinder steht fest, ob sie sich
     in die Quere kommen („Feinde") und wer Vorfahrt hat.
   - Ein Auto liegt ungestört exakt auf seiner Linie (Lage s in Feldern, Tempo v); Gas/Bremse nach dem
     Intelligent Driver Model. Wird es weggeschoben, fährt es mit der normalen Fahrphysik zurück auf die Spur.
   Alles in Feldern und Sekunden. Aus mit ?verkehralt. */
const Verkehr={an:!/[?&]verkehralt/.test(location.search),ok:false,S:[],V:[],G:null,stat:{gestoert:0,zurueck:0,frei:0},
 P:{a:2.6,b:3.6,T:1.05,s0:.6,bk:2.0,alat:2.6,DS:.5,
  v0:{gasse:3.2,strasse:4.4,haupt:5.5,schnell:7.4},rang:{gasse:0,strasse:1,haupt:2,schnell:3}},

 /* ---------- Geometrie ---------- */
 /* Linie gleichmäßig neu abtasten (Schritt DS), dazu Längen */
 linie(pts){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const len=cum[cum.length-1],n=max(2,ceil(len/this.P.DS)+1),o=[];let j=0;
  for(let i=0;i<n;i++){const s=len*i/(n-1);while(j<cum.length-2&&cum[j+1]<s)j++;const t=(s-cum[j])/max(1e-6,cum[j+1]-cum[j]);o.push([lerp(pts[j][0],pts[j+1][0],t),lerp(pts[j][1],pts[j+1][1],t)])}
  return{pts:o,len,ds:len/(n-1)}},
 /* Stück einer Linie zwischen zwei Längen */
 stueck(L,s0,s1){const o=[],n=max(2,ceil((s1-s0)/this.P.DS)+1);for(let i=0;i<n;i++){const p=this.punkt(L,s0+(s1-s0)*i/(n-1));o.push([p.x,p.y])}return o},
 punkt(E,s){const n=E.pts.length,f=clamp(s/E.ds,0,n-1.0001),i=floor(f),t=f-i,a=E.pts[i],b=E.pts[i+1];return{x:lerp(a[0],b[0],t),y:lerp(a[1],b[1],t),i}},
 /* Lage auf der Linie: Punkt, Richtung, seitlich um off versetzt (off > 0 = nach rechts) */
 pose(E,s,off){const n=E.pts.length,f=clamp(s/E.ds,0,n-1.0001),i=floor(f),t=f-i,a=E.pts[i],b=E.pts[i+1];
  const w0=E.ang[i],w=w0+angDiff(w0,E.ang[i+1])*t,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t);
  return off?{x:x-sin(w)*off,y:y+cos(w)*off,a:w}:{x,y,a:w}},
 /* Richtungen, Krümmung und Tempo-Deckel entlang einer Linie; der Deckel bremst schon vor der Kurve */
 fertig(E,v0){const p=E.pts,n=p.length,P=this.P;E.ang=[];E.vcap=[];
  for(let i=0;i<n;i++){const a=p[max(0,i-1)],b=p[min(n-1,i+1)];E.ang.push(atan2(b[1]-a[1],b[0]-a[0]))}
  for(let i=0;i<n;i++){const k=abs(angDiff(E.ang[max(0,i-1)],E.ang[min(n-1,i+1)]))/max(.01,E.ds*(min(n-1,i+1)-max(0,i-1)));E.vcap.push(min(v0,k>1e-4?max(1.5,sqrt(P.alat/k)):v0))}
  for(let i=n-2;i>=0;i--)E.vcap[i]=min(E.vcap[i],sqrt(E.vcap[i+1]*E.vcap[i+1]+2*P.bk*E.ds));
  E.vmin=min(...E.vcap);E.cars=[];return E},
 deckel(E,s){const f=clamp(s/E.ds,0,E.pts.length-1.0001),i=floor(f);return lerp(E.vcap[i],E.vcap[i+1],f-i)},

 /* ---------- Netz bauen ---------- */
 init(L){this.ok=false;this.S=[];this.V=[];this.G=null;if(!this.an||!(L.kiez&&L.kiez.bahn))return;
  const N=typeof Karte!=='undefined'&&Karte.netz,ED=L.kiez.vec&&L.kiez.vec.edges;if(!N||!N.stueck.length||!ED)return;const P=this.P;
  /* Richtung jedes Arms an seinem Knoten (vom Knoten weg) */
  const mitte=N.stueck.map(s=>this.linie(s.p)),arm=(si,kn)=>{const s=N.stueck[si],M=mitte[si],d=min(3,M.len*.4),a=s.a===kn?this.punkt(M,0):this.punkt(M,M.len),b=s.a===kn?this.punkt(M,d):this.punkt(M,M.len-d);return atan2(b.y-a.y,b.x-a.x)};
  /* Kappung je Arm: bis hinter die Kante der querenden Straßen */
  const kapp=new Map();
  for(const k of N.knoten){for(const si of k.arme){const s=N.stueck[si],M=mitte[si];let t=k.n<=1?.4:k.n===2?.9:1;
    if(k.n>=3){const a0=arm(si,k.id);for(const sj of k.arme){if(sj===si)continue;const sn=abs(sin(angDiff(a0,arm(sj,k.id))));if(sn>.35)t=max(t,(N.stueck[sj].w/2+.45)/max(.55,sn))}t+=.35}
    kapp.set(si+':'+k.id,min(t,M.len*.42))}}
  /* Treffen zwei Arme spitz aufeinander, lägen ihre Haltelinien ineinander: so lange weiter kappen, bis zwischen den
     Spurenden verschiedener Arme eine Wagenbreite Luft ist */
  const enden=(si,kn,t)=>{const s=N.stueck[si],M=mitte[si],am=s.a===kn,p=this.punkt(M,am?t:M.len-t),q=this.punkt(M,am?min(M.len,t+.6):max(0,M.len-t-.6)),w=atan2(q.y-p.y,q.x-p.x),o=s.w/4;return[[p.x-sin(w)*o,p.y+cos(w)*o],[p.x+sin(w)*o,p.y-cos(w)*o]]};
  for(const k of N.knoten){if(k.n<3)continue;for(let it=0;it<10;it++){let eng=false;
    for(let i=0;i<k.arme.length;i++)for(let j=i+1;j<k.arme.length;j++){const a=k.arme[i],b=k.arme[j],ka=a+':'+k.id,kb=b+':'+k.id,A=enden(a,k.id,kapp.get(ka)),B=enden(b,k.id,kapp.get(kb));
     if(A.some(p=>B.some(q=>hypot(p[0]-q[0],p[1]-q[1])<1.75))){eng=true;kapp.set(ka,min(kapp.get(ka)+.7,mitte[a].len*.46));kapp.set(kb,min(kapp.get(kb)+.7,mitte[b].len*.46))}}
    if(!eng)break}}
  /* Spuren */
  N.stueck.forEach((s,si)=>{const M=mitte[si],art=(ED[si]&&ED[si].art)||'strasse',v0=P.v0[art]||P.v0.strasse,o=s.w/4,ta=kapp.get(si+':'+s.a),tb=kapp.get(si+':'+s.b);
   if(M.len-ta-tb<.5)return;
   const kern=this.stueck(M,ta,M.len-tb),ML=this.linie(kern);ML.ang=ML.pts.map((q,i)=>{const a=ML.pts[max(0,i-1)],b=ML.pts[min(ML.pts.length-1,i+1)];return atan2(b[1]-a[1],b[0]-a[0])});
   const hin=ML.pts.map((q,i)=>[q[0]-sin(ML.ang[i])*o,q[1]+cos(ML.ang[i])*o]),rueck=ML.pts.map((q,i)=>[q[0]+sin(ML.ang[i])*o,q[1]-cos(ML.ang[i])*o]).reverse();
   const drin=q=>q[0]>4&&q[1]>4&&q[0]<L.w-4&&q[1]<L.h-4;
   const mk=(pts0,von,nach)=>{const pts=pts0.filter(drin);if(pts.length<3)return null;const rand=pts.length<pts0.length&&!drin(pts0[pts0.length-1]);const E=this.fertig(this.linie(pts),v0);E.rand=rand;Object.assign(E,{id:this.S.length,spur:true,von,nach,st:si,w:s.w,hw:s.w/4,art,v0,rang:P.rang[art]||1,raus:[],rein:[]});this.S.push(E);return E};
   const A=mk(hin,s.a,s.b),B=mk(rueck,s.b,s.a);if(A&&B){A.zw=B;B.zw=A}});
  /* Verbinder je Knoten */
  const bez=(p0,a0,p3,a1,k)=>{const c1=[p0[0]+cos(a0)*k,p0[1]+sin(a0)*k],c2=[p3[0]-cos(a1)*k,p3[1]-sin(a1)*k],o=[],n=max(6,ceil(hypot(p3[0]-p0[0],p3[1]-p0[1])/.35));
   for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*p3[1]])}return o};
  for(const k of N.knoten){const ein=this.S.filter(E=>E.nach===k.id),aus=this.S.filter(E=>E.von===k.id),VK=[];
   const sonst=A=>aus.some(B=>B!==A.zw);
   for(const A of ein)for(const B of aus){const kehre=B===A.zw;if(kehre&&k.n>1&&sonst(A))continue;
    const nA=A.pts.length-1,p0=A.pts[nA],a0=A.ang[nA],p3=B.pts[0],a1=B.ang[0],D=hypot(p3[0]-p0[0],p3[1]-p0[1]),dw=angDiff(a0,a1);
    const dreh=kehre?'u':abs(dw)<.45?'g':dw>0?'r':'l',V=this.fertig(this.linie(bez(p0,a0,p3,a1,D*(kehre?.75:dreh==='g'?.34:.46))),min(A.v0,B.v0));
    Object.assign(V,{id:this.V.length,spur:false,von:A,zu:B,kn:k,dreh,feinde:[],v0:min(A.v0,B.v0),hw:min(A.hw,B.hw)});this.V.push(V);VK.push(V);A.raus.push(V);B.rein.push(V)}
   /* Feinde: Verbinder aus verschiedenen Zufahrten, die sich näher als eine Wagenbreite kommen */
   for(let i=0;i<VK.length;i++)for(let j=i+1;j<VK.length;j++){const X=VK[i],Y=VK[j];if(X.von===Y.von)continue;
    let x0=-1,x1=-1,y0=1e9,y1=-1;const R=X.zu===Y.zu?1.9:1.65;
    for(let a=0;a<X.pts.length;a++)for(let b=0;b<Y.pts.length;b++){if(hypot(X.pts[a][0]-Y.pts[b][0],X.pts[a][1]-Y.pts[b][1])<R){if(x0<0)x0=a;x1=a;y0=min(y0,b);y1=max(y1,b)}}
    if(x0<0)continue;const gl=X.zu===Y.zu;
    X.feinde.push({v:Y,ein:x0*X.ds,aus:gl?X.len+1:x1*X.ds,fein:y0*Y.ds,faus:gl?Y.len+1:y1*Y.ds,vor:this.vorfahrt(Y,X)});
    Y.feinde.push({v:X,ein:y0*Y.ds,aus:gl?Y.len+1:y1*Y.ds,fein:x0*X.ds,faus:gl?X.len+1:x1*X.ds,vor:this.vorfahrt(X,Y)})}
   /* Ampel: Zufahrten nach Achse wie im Ampel-System */
   if(k.ampel)for(const A of ein){const w=A.ang[A.pts.length-1];A.amp={k,a:abs(cos(w))>abs(sin(w))?1:0}}}
  /* Raster zum Wiederfinden der Spur */
  this.G=new Map();for(const E of this.S)for(let i=0;i<E.pts.length;i+=2){const c=(floor(E.pts[i][1])>>3)*512+(floor(E.pts[i][0])>>3);let a=this.G.get(c);if(!a){a=[];this.G.set(c,a)}a.push(E,i)}
  this.ok=this.S.length>0;this.belegt=[]},
 /* Hat Verbinder X Vorfahrt vor Y? Rang der Straße, dann rechts vor links, dann: geradeaus/rechts vor Linksabbieger */
 vorfahrt(X,Y){const rx=X.von.rang,ry=Y.von.rang;if(rx!==ry)return rx>ry;
  const ax=X.von.ang[X.von.pts.length-1],ay=Y.von.ang[Y.von.pts.length-1],kr=cos(ay)*sin(ax)-sin(ay)*cos(ax);   /* < 0: X kommt für Y von rechts (y zeigt nach unten) */
  if(abs(kr)>.4)return kr<0;
  const lx=X.dreh==='l'||X.dreh==='u',ly=Y.dreh==='l'||Y.dreh==='u';if(lx!==ly)return ly;return X.id<Y.id},

 /* ---------- Buchführung je Runde ---------- */
 /* Wer steht auf welcher Linie (nach Lage sortiert); dazu die Liste aller Hindernisse, die nicht auf Schienen fahren */
 tick(dt){if(!this.ok)return;for(const E of this.belegt)E.cars.length=0;this.belegt.length=0;const H=this.H=[];
  if(Game.car)Game.car.vkSpieler=true;
  for(const c of World.cars){const k=c.vk;
   if(k&&(c.ai!=='traffic'||c.dead||!c.driver)){c.vk=null;c.blink=0;c.bremst=false}
   if(c.vk&&c.vk.rail){const E=c.vk.E;if(!E.cars.length)this.belegt.push(E);E.cars.push(c);if(abs(c.vk.off)<.45)continue}
   if(c.sunk||c.z>.6)continue;const ca=cos(c.a),sa=sin(c.a),r=c.d.wid/2+.04,q=c.d.len/2-r;
   for(const u of[-q,0,q])H.push({x:c.x+ca*u,y:c.y+sa*u,r,vx:c.vx,vy:c.vy,c})}
  for(const E of this.belegt)E.cars.sort((a,b)=>a.vk.s-b.vk.s);
  for(const p of World.peds){if(p.dead||p.car||p.state==='gone')continue;const vx=p.vx||0,vy=p.vy||0;H.push({x:p.x+vx*.35,y:p.y+vy*.35,r:.2,vx,vy,p})}
  this.blau=World.cars.filter(c=>c.ai==='chase'&&c.sirens&&!c.dead)},

 /* ---------- Spur finden, Auto setzen ---------- */
 nah(x,y,a,R=7){let best=null,bs=1e9;const cx=floor(x)>>3,cy=floor(y)>>3;
  for(let gy=cy-1;gy<=cy+1;gy++)for(let gx=cx-1;gx<=cx+1;gx++){const arr=this.G.get(gy*512+gx);if(!arr)continue;
   for(let j=0;j<arr.length;j+=2){const E=arr[j],i=arr[j+1],d=hypot(E.pts[i][0]-x,E.pts[i][1]-y);if(d>R)continue;const sc=d+(a===undefined?0:(1-cos(angDiff(a,E.ang[i])))*4);if(sc<bs){bs=sc;best={E,s:i*E.ds}}}}
  return best},
 neuweich:/[?&]neuweich/.test(location.search),
 neu(c){return{E:null,s:0,v:0,off:0,offZ:0,offT:0,plan:null,frei:null,rail:false,warte:0,scan:rnd(.1),hind:null,um:0,umT:0,tf:0,neuT:0,hupe:rnd(2),temper:clamp((c.cruise||4.2)/4.2,.82,1.5)}},
 /* neues Auto auf die nächste Spur bei (x,y); false, wenn dort schon eins steht */
 setz(c,x,y){const b=this.nah(x,y,undefined,10);if(!b)return false;const E=b.E,s=clamp(b.s,min(1.2,E.len/2),max(E.len/2,E.len-1.2));
  for(const o of World.cars){if(o!==c&&hypot(o.x-this.punkt(E,s).x,o.y-this.punkt(E,s).y)<c.d.len/2+o.d.len/2+1.2)return false}
  const k=c.vk=this.neu(c);k.E=E;k.s=s;k.rail=true;k.v=min(this.deckel(E,s),E.v0*k.temper)*.85;const P=this.pose(E,s,0);c.x=P.x;c.y=P.y;c.a=P.a;c.vx=cos(P.a)*k.v;c.vy=sin(P.a)*k.v;c.av=0;c.ai='traffic';c.path=[];c.node=null;return true},
 /* Parkplatz am Bordstein für ein Auto bei (x,y): nur auf normalen Straßen, nicht nahe der Kreuzung */
 parkplatz(c,x,y){const b=this.nah(x,y,undefined,10);if(!b)return null;const E=b.E;if(E.art!=='strasse'||E.w<4.4||E.len<16)return null;const s=clamp(b.s,6,E.len-6),P=this.pose(E,s,E.hw*2-c.d.wid/2-.12);
  for(const o of World.cars)if(o!==c&&hypot(o.x-P.x,o.y-P.y)<c.d.len/2+o.d.len/2+.5)return null;return P},

 /* ---------- Fahren ---------- */
 /* nächste Abbiegung wählen: geradeaus am liebsten, Kehre nur am Straßenende */
 waehle(E){const R=E.raus;if(!R.length)return null;if(R.length===1)return R[0];let sum=0;const g=R.map(V=>{const w=(V.dreh==='g'?3:V.dreh==='u'?.02:1)*(V.zu.raus.length?1:.25)*(.6+V.zu.rang*.4);sum+=w;return w});
  let r=random()*sum;for(let i=0;i<R.length;i++){r-=g[i];if(r<=0)return R[i]}return R[R.length-1]},
 licht(E){return E.amp&&E.len>=2.6&&Ampel.an&&Ampel.K.length?Ampel.licht(E.amp):2},
 /* Darf das Auto jetzt über den Verbinder V? (Ampel, Kreuzung freihalten, Feinde) */
 nein(g){this.dg=g;return false},
 darf(c,k,V){const E=k.E,dEnd=E.len-k.s,P=this.P,li=this.licht(E);
  if(li===0)return this.nein('rot');if(li===1&&dEnd-c.d.len/2>k.v*k.v/(2*P.b)+.3)return this.nein('gelb');
  /* dahinter muss Platz sein */
  const Z=V.zu,erst=Z.cars[0];let brauch=c.d.len+.9;
  for(const W of Z.rein){for(const o of W.cars)brauch+=o.d.len+.7;if(W!==V)for(const o of W.von.cars)if(o.vk.frei===W)brauch+=o.d.len+.7}
  for(const o of E.cars)if(o!==c&&o.vk.frei===V)brauch+=o.d.len+.7;
  if(Z.len<c.d.len+.8){
   /* Stummelspur zwischen zwei dicht liegenden Kreuzungen: dort darf keiner stehen bleiben. Einfahren nur, wenn sie leer ist,
      niemand sonst dorthin unterwegs ist und es dahinter gleich weitergeht (Ampel nicht rot, Platz in der übernächsten Spur) */
   if(erst||brauch>c.d.len+1)return this.nein('stummel besetzt');
   if(!k.plan2||k.plan2.von!==Z)k.plan2=this.waehle(Z);const W=k.plan2;
   if(W){const e2=W.zu.cars[0];if(W.cars.length)return this.nein('stummel weiter besetzt');if(e2&&e2.vk.s-e2.d.len/2<c.d.len+1.2&&e2.vk.v<1.6)return this.nein('stummel dahinter voll')}}
  else{const frei=erst?erst.vk.s-erst.d.len/2:Z.len+(Z.raus.length?4:0);if(frei<brauch&&!(erst&&erst.vk.v>1.6&&frei>brauch*.55))return this.nein('kein platz')}
  for(const o of V.cars)if(o.vk.v<.4)return this.nein('bogen steht');
  /* Zeiten vorsichtig schätzen: ich brauche eher lange (langsamste Stelle des Bogens), der andere kommt eher früh.
     Einfahren nur, wenn ich seinen Weg geräumt habe, deutlich bevor er dort ankommt. */
  const vm=max(1.4,min((k.v+min(V.v0,3.6))/2,V.vmin+.6)),geduld=E.amp?0:clamp((k.warte-4)*.15,0,.6);
  for(const F of V.feinde){const X=F.v;
   for(const o of X.cars){if(o.vk.s-o.d.len/2<F.faus)return this.nein('feind im weg v='+o.vk.v.toFixed(1)+' w='+o.vk.warte.toFixed(0))}            /* steht oder fährt schon im Weg */
   const fl=this.licht(X.von);if(fl===0)continue;
   const tMe=(dEnd+F.aus+c.d.len/2)/vm;
   for(let i=X.von.cars.length-1;i>=0;i--){const o=X.von.cars[i],fk=o.vk;if(fk.plan&&fk.plan!==X)continue;
    const d=X.von.len-fk.s+F.fein-o.d.len/2;if(d>34)break;
    const tF=d/max(fk.v+.8,2);
    if(fk.frei===X){if(tF<tMe+1.1&&!(fk.v<.5&&d>7))return this.nein('feind hat frei v='+fk.v.toFixed(1));continue}                  /* hat schon freie Fahrt bekommen */
    if(!F.vor||fk.v<.7)continue;                                           /* ohne Vorfahrt oder selbst wartend: zählt nicht */
    if(tF<tMe+1-geduld)return this.nein('vorfahrt')}}
  return true},
 /* Vordermann auf dem eigenen Weg: [Abstand Stoßstange zu Stoßstange, sein Tempo] */
 vorne(c,k){const E=k.E,L=E.cars,i=L.indexOf(c);if(i>=0&&i<L.length-1){const o=L[i+1];return[o.vk.s-k.s-(o.d.len+c.d.len)/2,o.vk.v]}
  {const V=E.spur?(k.frei===k.plan?k.plan:null):E;if(V){const rest=E.spur?E.len-k.s+V.len:V.len-k.s;let b=null;
    for(const W of V.zu.rein){if(W===V)continue;for(const o of W.cars){const r=W.len-o.vk.s;if(r<rest||(r===rest&&o.id<c.id)){const g=rest-r-(o.d.len+c.d.len)/2;if(g<8&&(!b||g<b[0]))b=[max(.05,g),o.vk.v]}}}
    if(b&&!E.spur)return b;if(b){const e=this.vorneWeg(c,k);return e&&e[0]<b[0]?e:b}}}
  return this.vorneWeg(c,k)},
 vorneWeg(c,k){const E=k.E;
  let d=E.len-k.s,N=E.spur?k.plan:E.zu,n=0;
  while(N&&d<26&&n++<3){if(N.cars.length){const o=N.cars[0];return[d+o.vk.s-(o.d.len+c.d.len)/2,o.vk.v]}d+=N.len;N=N.spur?null:N.zu}
  return null},
 /* Punkt d Felder voraus auf dem eigenen Weg (über Spur, Verbinder, nächste Spur) */
 voraus(k,d){let E=k.E,s=k.s+d;if(s>E.len){const N=E.spur?k.plan:E.zu;if(N){s-=E.len;E=N;if(s>E.len&&!E.spur){s-=E.len;E=E.zu}}}return this.pose(E,min(s,E.len),E===k.E?k.off:0)},
 /* Weg voraus abtasten: was nicht auf Schienen fährt (Spieler, Wracks, Geparkte, Verfolger, Leute). Liefert das nächste
    Hindernis und, wenn es steht, einen Ausweichwunsch */
 abtasten(c,k){const R=c.d.len/2+2.4+k.v*1.7,hw=c.d.wid/2,nahH=[];for(const h of this.H){if(h.c===c)continue;const d=hypot(h.x-c.x,h.y-c.y);if(d<R+h.r+1)nahH.push(h)}
  k.hind=null;if(!nahH.length)return;let best=null;
  for(let d=c.d.len/2-.2;d<=R;d+=.6){const p=this.voraus(k,d),ca=cos(p.a),sa=sin(p.a);
   for(const h of nahH){const dx=h.x-p.x,dy=h.y-p.y,dd=hypot(dx,dy);if(dd>hw+h.r+.14)continue;const gap=d-c.d.len/2-h.r;
    if(!best||gap<best.gap)best={gap:max(.02,gap),v:max(0,h.vx*ca+h.vy*sa),lat:-dx*sa+dy*ca,h,sp:hypot(h.vx,h.vy)}}
   if(best)break}
  if(!best)return;k.hind=best;
  /* stehendes Hindernis: seitlich vorbei, wenn Platz ist (über die Mitte nur, wenn die Gegenspur frei ist).
     Die einmal gewählte Seite bleibt ein paar Sekunden, sonst pendelt das Auto hin und her. */
  const E=k.E;if(best.sp>.5||best.gap>7)return;
  /* V82, Versuch (nur mit ?neuweich): weniger „Schwimmen". Um Fußgänger, die noch gehen, fährt keiner mehr sofort einen Bogen: erst bremsen, nach 2,5 s ausweichen.
     Um Stehende wird wie bisher sofort ausgewichen (sonst sinkt der Durchsatz an Kreuzungen: gemessen 12.11., Autos blieben hängen).
     Um ein Auto, das selbst auf der Spur fährt und gerade ausweicht, fährt man erst nach 1,5 s Stillstand herum. */
  const dabei=k.umT>0;                                     /* ein begonnenes Ausweichen wird zu Ende gefahren */
  if(!this.neuweich){if(best.h.p&&abs(best.lat)<.3)return}   /* Standard: Verhalten wie V81. Das neue Ausweichen läuft nur mit ?neuweich, bis es sauber gemessen ist */
  else{if(best.h.p&&(abs(best.lat)<.3||(best.sp>.12&&k.warte<2.5&&!dabei)))return;   /* wer noch geht, ist gleich weg: bremsen statt Bogen fahren */
   if(best.h.c&&best.h.c.vk&&best.h.c.vk.rail&&k.warte<1.5&&!dabei)return}
  const sg=best.lat>=0?1:-1,weg=k.off-sg*(hw+best.h.r+.3-abs(best.lat)),rum=k.off+sg*(hw+best.h.r+.3+abs(best.lat));
  const rechts=E.spur?E.hw-hw+.1:1,links=E.spur?(this.gegenFrei(c,k,best.gap+3.2+c.d.len)?E.hw*2+.3:E.hw-hw+.1):1;
  const geht=z=>z<=rechts&&z>=-links;
  if(k.umT>0&&k.um){const z=k.um===-sg?weg:rum;if(geht(z)){k.offZ=z;k.offT=1.1;k.umT=3}return}
  if(geht(weg)){k.offZ=weg;k.offT=1.1;k.um=-sg;k.umT=3}else if(geht(rum)){k.offZ=rum;k.offT=1.1;k.um=sg;k.umT=3}
  /* liegengebliebenes Auto ohne Fahrer, an dem keiner vorbeikommt: verschwindet, sobald keiner hinsieht (GTA 2 räumt genauso auf) */
  else{const w=best.h.c;if(w&&!w.driver&&!w.keep&&!w.mine&&!w.parked&&w!==Game.car&&k.warte>8&&!isOnScreen(w,2))w.remove=0}
  /* kommt trotz allem keiner vorbei: nach einer Weile ist das Wrack weg (außer Sicht sofort, im Bild blendet es aus);
     Autos, die der Spieler gefahren hat, bleiben */
  {const w=best.h.c;if(w&&!w.driver&&!w.keep&&!w.mine&&!w.parked&&!w.vkSpieler&&w.remove===undefined&&(k.warte>14&&!isOnScreen(w,2)||k.warte>26))w.remove=isOnScreen(w,2)?3:0}},
 /* Gegenspur frei? Fahrende Autos zählen auf 18 Felder, stehende nur, wenn sie näher sind als die Strecke, die ich drüben brauche */
 gegenFrei(c,k,weit){const Z=k.E.zw;if(!Z)return false;const ca=cos(c.a),sa=sin(c.a);
  for(const o of Z.cars){const f=(o.x-c.x)*ca+(o.y-c.y)*sa;if(f>-2&&f<(o.vk.v>.3?18:weit))return false}
  for(const V of Z.rein)for(const o of V.cars)if(hypot(o.x-c.x,o.y-c.y)<18)return false;
  for(const h of this.H){if(h.c===c||h.p)continue;const dx=h.x-c.x,dy=h.y-c.y,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;if(f>0&&f<weit&&l<-(k.E.hw*.6)&&l>-(k.E.hw*3.2))return false}
  return true},
 idm(v,vz,gap,vl){const P=this.P,ss=P.s0+max(0,v*P.T+v*(v-vl)/(2*sqrt(P.a*P.b)));return P.a*(1-Math.pow(v/max(.3,vz),4)-(ss/max(.05,gap))*(ss/max(.05,gap)))},

 /* Ein Auto eine Runde weiter (Aufruf aus aiCar) */
 fahr(c,dt){let k=c.vk;if(!k)k=c.vk=this.neu(c);if(!k.rail){this.zurueck(c,k,dt);return}
  /* gestört? Die Fahrphysik hat das Auto seit der letzten Runde bewegt – liegt es nicht da, wo es liegen soll, wurde es geschoben */
  if(k.px!==undefined&&(hypot(c.x-k.px,c.y-k.py)>.3||c.z>.05)){k.rail=false;k.tf=0;k.frei=null;k.neuT=.6;this.stat.gestoert++;(this.log||(this.log=[])).push([c.x|0,c.y|0,+hypot(c.x-k.px,c.y-k.py).toFixed(2),k.E.spur?'s':'v',+k.v.toFixed(1),(()=>{let b=null,bd=9;for(const o of World.cars){if(o===c)continue;const d=hypot(o.x-c.x,o.y-c.y);if(d<bd){bd=d;b=o}}return b?[b.ai||'-',b.vk?(b.vk.rail?(b.vk.E.spur?'s':'v'+b.vk.E.dreh):'zur'):'',+bd.toFixed(1),k.E.dreh||'']:null})()]);if(this.log.length>40)this.log.shift();this.zurueck(c,k,dt);return}
  const P=this.P;let E=k.E;
  k.s+=k.v*dt;
  /* Übergänge */
  for(let n=0;n<3&&k.s>=E.len;n++){
   if(E.spur){if(E.rand&&!isOnScreen(c,4)){c.remove=0;k.s=E.len-.001;k.v=0;break}if(!k.plan)k.plan=this.waehle(E);if(!k.plan||k.frei!==k.plan){k.s=E.len-.001;k.v=0;break}k.s-=E.len;E=k.E=k.plan;k.offZ=0;k.offT=0}
   else{k.s-=E.len;E=k.E=E.zu;k.plan=k.plan2&&k.plan2.von===E?k.plan2:null;k.plan2=null;k.frei=null;k.warte=0}}
  const dEnd=E.len-k.s;
  if(E.spur&&!k.plan&&(dEnd<16||E.len<16))k.plan=this.waehle(E);
  /* Wunschtempo: Straße, Temperament, Kurve, nächste Linie */
  const next=E.spur?k.plan:E.zu;let vz=min(E.v0*k.temper,this.deckel(E,k.s));
  if(next)vz=min(vz,sqrt(next.vcap[0]*next.vcap[0]+2*P.bk*dEnd));else if(E.spur)vz=min(vz,sqrt(2*P.bk*max(0,dEnd-1)));
  /* Blaulicht von hinten: rechts ran und halten */
  let blau=false;if(E.spur&&this.blau.length){const ca=cos(c.a),sa=sin(c.a);for(const o of this.blau){const dx=o.x-c.x,dy=o.y-c.y,d=hypot(dx,dy);if(d<16&&(dx*ca+dy*sa)<2&&hypot(o.vx,o.vy)>3){blau=true;break}}}
  if(blau){k.offZ=E.hw-c.d.wid/2+.25;k.offT=1.5;vz=min(vz,dEnd>4?.01:vz)}
  /* Hindernisse sammeln: Vordermann, Haltelinie, alles andere */
  let acc=P.a*(1-Math.pow(k.v/max(.3,vz),4));if(k.v>vz)acc=max(acc,-P.b*1.4);
  const vo=this.vorne(c,k);if(vo)acc=min(acc,this.idm(k.v,vz,vo[0],vo[1]));
  if(E.spur&&k.plan){const zone=max(5,k.v*k.v/(2*P.bk)+3);
   if(k.frei===k.plan){const li=this.licht(E);if(li===0&&dEnd-c.d.len/2>k.v*k.v/(2*P.b)+.4)k.frei=null}       /* doch noch Rot geworden und Anhalten geht */
   if(k.frei===k.plan&&k.v<.15){if((k.steh=(k.steh||0)+dt)>2.5){k.frei=null;k.steh=0;k.sperrT=.8}}else k.steh=0;
   if(k.sperrT>0)k.sperrT-=dt;
   if(k.frei!==k.plan&&dEnd<zone&&!(k.sperrT>0)&&this.darf(c,k,k.plan)){k.frei=k.plan;k.freiT=World.t;this.stat.frei++}
   if(k.frei!==k.plan)acc=min(acc,this.idm(k.v,vz,dEnd-c.d.len/2-.3,0))}
  else if(E.spur&&!k.plan)acc=min(acc,this.idm(k.v,vz,dEnd-c.d.len/2-.3,0));
  /* Verriegelung: kommt mir trotz freier Fahrt einer in die Quere, hält der an, der weiter vom gemeinsamen Punkt weg ist */
  {const V=E.spur?(k.frei===k.plan?k.plan:null):E,basis=E.spur?dEnd:-k.s;
   if(V)for(const F of V.feinde){const mein=basis+F.ein-c.d.len/2-.35;if(mein<.15||mein>12)continue;
    for(const o of F.v.cars){const fs=o.vk.s;if(fs-o.d.len/2>=F.faus)continue;const sein=F.fein-fs-o.d.len/2;
     /* er ist schon im gemeinsamen Stück, oder er hatte zuerst freie Fahrt: ich warte */
     if(sein<=.2||(o.vk.freiT||0)<(k.freiT||0)||((o.vk.freiT||0)===(k.freiT||0)&&o.id<c.id)){acc=min(acc,this.idm(k.v,vz,mein,0));break}}}}
  if((k.scan-=dt)<=0){k.scan=.12;this.abtasten(c,k)}
  if(k.hind){k.hind.gap-=max(0,k.v-k.hind.v)*dt;acc=min(acc,this.idm(k.v,vz,k.hind.gap,k.hind.v));
   /* hupen, wenn einer im Weg steht */
   if(k.v<.3&&k.hind.sp<.4&&(k.hupe-=dt)<0){k.hupe=rnd(2.5,5);if(isOnScreen(c))Snd.play('horn',.3)}}
  acc=clamp(acc,-9,P.a);k.v=max(0,k.v+acc*dt);if(k.v<.04&&acc<=0)k.v=0;
  if(k.v<.25)k.warte+=dt;else if(k.v>1)k.warte=0;
  if(k.warte>45&&this.licht(E)!==0&&!isOnScreen(c,3)&&!c.keep){c.remove=0;this.stat.weg=(this.stat.weg||0)+1;(this.wegLog||(this.wegLog=[])).push([c.x|0,c.y|0,this.grund(c,k)])}
  /* seitlicher Versatz läuft weich zum Ziel und nach einer Weile zurück */
  if(k.umT>0)k.umT-=dt;if(k.offT>0){k.offT-=dt;if(k.offT<=0)k.offZ=0}
  if(k.off!==k.offZ){const st=(.5+k.v*.22)*dt;k.off+=clamp(k.offZ-k.off,-st,st)}
  /* Lage setzen; die Fahrphysik bewegt das Auto danach genau ein Stück weiter in Fahrtrichtung */
  const q=this.pose(E,k.s,k.off);c.x=q.x;c.y=q.y;c.a=q.a+(k.off!==k.offZ?clamp((k.offZ-k.off)*.25,-.2,.2)*min(1,k.v):0);
  c.vx=cos(q.a)*k.v;c.vy=sin(q.a)*k.v;c.av=0;c.thr=0;c.steer=0;c.hb=false;c.stuck=0;
  k.px=c.x+c.vx*dt;k.py=c.y+c.vy*dt;
  /* Zeichen nach außen: Bremslicht, Blinker */
  c.bremst=acc<-1||k.v<.05;const bl=E.spur?(k.plan&&dEnd<11?k.plan.dreh:''):E.dreh;c.blink=bl==='l'||bl==='u'?-1:bl==='r'?1:(abs(k.offZ-k.off)>.3?sign(k.offZ-k.off):0)},

 /* Von der Spur gekommen: mit der normalen Fahrphysik zurück. Erst die nächste passende Spur suchen, dann auf einen Punkt
    ein Stück voraus zusteuern; liegt das Auto wieder sauber in der Spur, geht es zurück auf die Schiene. */
 zurueck(c,k,dt){k.tf+=dt;k.px=undefined;c.blink=0;c.bremst=false;const sp=hypot(c.vx,c.vy);
  if(c.rev>0)return;
  if(!k.E||(k.neuT-=dt)<=0){const b=this.nah(c.x,c.y,c.a,9)||this.nah(c.x,c.y,undefined,14);k.neuT=2.5;
   if(!b){if(k.tf>10&&!isOnScreen(c,2)){c.remove=0}c.thr=0;c.steer=0;return}
   if(!k.E||!k.E.spur||b.E!==k.E){k.E=b.E;k.plan=null;k.frei=null}k.s=b.s}
  let E=k.E;
  /* eigene Lage auf der Linie nachführen */
  {let bs=k.s,bd=1e9;for(let s=max(0,k.s-1.5);s<=min(E.len,k.s+4);s+=.5){const p=this.punkt(E,s),d=hypot(p.x-c.x,p.y-c.y);if(d<bd){bd=d;bs=s}}k.s=bs;
   if(bd>9){k.neuT=0;return}
   if(E.len-k.s<.6){if(E.spur){if(!k.plan)k.plan=this.waehle(E);if(k.plan){k.frei=k.plan;E=k.E=k.plan;k.s=0}}else{E=k.E=E.zu;k.s=0;k.plan=null;k.frei=null}}
   const q=this.pose(E,k.s,0),lat=-(c.x-q.x)*sin(q.a)+(c.y-q.y)*cos(q.a),dw=abs(angDiff(c.a,q.a));
   if(abs(lat)<.28&&dw<.25&&bd<.5&&c.z<.02&&k.tf>1.1){k.rail=true;k.v=max(0,c.vx*cos(q.a)+c.vy*sin(q.a));k.off=lat;k.offZ=0;k.offT=0;k.hind=null;this.stat.zurueck++;return}}
  const tgt=this.voraus(k,1.6+c.d.len*.6+sp*.25);
  let want=min(3.2,E.v0);
  c.scan-=dt;if(c.scan<=0){c.scan=.1;c.block=clearAhead(c,1.2+sp*.7)}
  if(c.block){want=c.block<.5?0:min(want,c.block*1.1);if(c.block<.6&&sp<.3){if((k.blockT=(k.blockT||0)+dt)>2.5){k.blockT=0;c.rev=1+c.d.len*.2;c.revSteer=rnd()<.5?-1:1;return}}}else k.blockT=0;
  const r=steerTo(c,tgt.x,tgt.y,want,dt);c.hb=false;
  if(abs(r.da)>1.3&&sp<3&&!c.block){c.rev=.8+c.d.len*.2;c.revSteer=-sign(r.da)}
  if(c.thr>.2&&sp<.4&&!c.block){c.stuck+=dt;if(c.stuck>1.2){c.stuck=0;c.rev=.8;c.revSteer=rnd()<.5?-1:1}}else c.stuck=0;
  /* kommt lange nicht zurück und keiner sieht hin: weg damit (GTA 2: „abandoned") */
  if(k.tf>25&&!isOnScreen(c,3))c.remove=0},

 /* Warum steht dieses Auto? (für Prüfung und Aufräumen) */
 grund(c,k){const E=k.E,vo=this.vorne(c,k);if(vo&&vo[0]<1.6)return'vordermann';if(k.hind&&k.hind.gap<1.6)return'hindernis '+(k.hind.h.p?'mensch':'auto '+(k.hind.h.c.ai||(k.hind.h.c.parked?'geparkt':'verlassen')));
  if(E.spur&&k.plan&&k.frei!==k.plan){this.dg='?';this.darf(c,k,k.plan);return(E.len<4?'stummel: ':'')+this.dg+' ('+k.plan.dreh+')'}
  if(E.spur&&!k.plan)return'keine ausfahrt';return E.spur?'hat frei, steht':'im bogen'},
 /* Prüfansicht (?karte): Spuren und Verbinder */
 zeig(g,x0,y0,x1,y1){if(!this.ok)return;g.lineWidth=.06;
  for(const E of this.S){const p=E.pts[0];if(p[0]<x0-40||p[0]>x1+40||p[1]<y0-40||p[1]>y1+40)continue;g.strokeStyle='rgba(60,220,120,.8)';g.beginPath();E.pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
  for(const V of this.V){const p=V.pts[0];if(p[0]<x0-10||p[0]>x1+10||p[1]<y0-10||p[1]>y1+10)continue;g.strokeStyle=V.dreh==='l'?'rgba(255,170,40,.85)':V.dreh==='r'?'rgba(80,170,255,.85)':'rgba(255,255,255,.8)';g.beginPath();V.pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}}};
