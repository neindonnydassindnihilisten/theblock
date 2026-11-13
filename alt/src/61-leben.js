/* Lebendiger Kiez (V56): An den Orten des Viertels stehen Leute, je nach Tageszeit.
   Markt am Vormittag, Bolzplatz nachmittags, Park tagsüber, Kanalufer abends, Kiosk nachts.
   Aufgebaut wird, sobald der Spieler in die Nähe kommt (außerhalb des Bildes), abgebaut, wenn
   er weit weg ist – wie beim Tuningtreffen. Alle Zahlen sind Platzhalter. */
const LEBEN_ART = {
 /* n(h) = wie viele Leute um die Uhrzeit h; fig = Figurenarten; wie = was sie tun */
 markt:{wie:'stehen', fig:['oma','anzug','flygirl','bboy'], r:1.1,
  n:h=>h<7||h>16?0:(h<9?4:h<13?12:h<15?8:4)},
 bolz:{wie:'kicken', fig:['bboy'], r:.9,
  n:h=>h<13||h>21?0:(h<16?4:h<20?8:5)},
 park:{wie:'gehen', fig:['hund','jogger','oma','anzug'], r:1.4,
  n:h=>h<8||h>20?0:(h<10?4:h<18?8:5)},
 ufer:{wie:'sitzen', fig:['bboy','flygirl'], r:1.2,
  n:h=>h<12?0:(h<17?3:h<23?7:2)},
 kiosk:{wie:'stehen', fig:['bboy','flygirl','oma'], r:.8,
  n:h=>h>=22||h<2?4:(h<7?1:h<17?2:3)},
 halt:{wie:'warten', fig:['oma','anzug','flygirl','bboy'], r:.7,
  n:h=>h<6||h>23?0:(h<9||(h>=16&&h<19)?3:1)}};
const Leben={orte:[],t:0,
 reset(){for(const o of this.orte)this.ab(o);this.orte=[]},
 /* --- Orte aus der Kiez-Karte --- */
 init(){const L=World.L,V=L.kiez&&L.kiez.vec;if(!V)return;this.orte=[];
  const mitte=p=>{let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}return[x/p.length,y/p.length]};
  /* Große Flächen bekommen feste Sammelpunkte (Grüppchen), sonst verlieren sich die Leute:
     im Park entlang der Wege, sonst gleichmäßig gewürfelt (fest je Ort, damit es jedes Mal gleich ist) */
  const herde=(poly,n,wege)=>{const r=RNG(floor(poly[0][0]*31+poly[0][1]*17)+7),out=[],b=this.bb(poly);
   if(wege)for(const w of wege)for(let i=0;i<w.length&&out.length<n;i+=2){const q=w[i];if(!solidAt(q[0],q[1]))out.push({x:q[0],y:q[1]})}
   for(let i=0;i<300&&out.length<n;i++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+r()*(b[3]-b[1]);
    if(!this.drin(x,y,poly)||solidAt(x,y)||!roamT(tileAt(x,y))||out.some(q=>hypot(q.x-x,q.y-y)<6))continue;out.push({x,y})}
   return out};
  const add=(art,p,poly,nh,wege)=>{this.orte.push({art,x:p[0],y:p[1],poly,herde:poly?herde(poly,nh||3,wege):null,mem:[],t:0})};
  if(V.markt&&V.markt.length)add('markt',mitte(V.markt),V.markt,4);
  if(V.feld&&V.feld.length)add('bolz',mitte(V.feld),V.feld,1);
  if(V.park&&V.park.length)add('park',mitte(V.park),V.park,5,V.wege);
  if(V.uferplatz&&V.uferplatz.length)add('ufer',mitte(V.uferplatz),V.uferplatz,2);
  for(const s of Game.shops)if(s.s==='bude')add('kiosk',[s.x,s.y+1.4],null);
  for(const b of Game.busStops)add('halt',[b.x,b.y],null)},
 /* zufälliger freier Punkt im Umkreis bzw. in der Fläche */
 platz(o){const A=LEBEN_ART[o.art];
  for(let i=0;i<40;i++){
   let x,y;
   if(o.herde&&o.herde.length){const c=pick(o.herde),a=rnd(TAU),d=rnd(.7,o.art==='bolz'?5:2.4);x=c.x+cos(a)*d;y=c.y+sin(a)*d;if(!this.drin(x,y,o.poly))continue;o._c=c}
   else if(o.poly){const b=this.bb(o.poly);x=rnd(b[0],b[2]);y=rnd(b[1],b[3]);if(!this.drin(x,y,o.poly))continue}
   else{const a=rnd(TAU),d=rnd(.6,2.6);x=o.x+cos(a)*d;y=o.y+sin(a)*d}
   if(solidAt(x,y)||!roamT(tileAt(x,y)))continue;
   if(World.peds.some(q=>!q.dead&&hypot(q.x-x,q.y-y)<A.r*.8))continue;
   return{x,y}}
  return null},
 bb(p){if(p._bb)return p._bb;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=min(a,q[0]);b=min(b,q[1]);c=max(c,q[0]);d=max(d,q[1])}return p._bb=[a,b,c,d]},
 drin(x,y,p){let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])o=!o}return o},
 /* --- auf- und abbauen --- */
 auf(o,n){const A=LEBEN_ART[o.art];
  for(let i=0;i<n;i++){const s=this.platz(o);if(!s)break;
   const f=CIVFIG.filter(k=>A.fig.includes(k.type));
   const q=spawnPed(s.x,s.y,NONE,f.length?{fig:pick(f).fig}:{});
   q.keep=true;q.ort=o;q.type=q.type||'bboy';
   q.post={x:s.x,y:s.y};q.tx=s.x;q.ty=s.y;
   if(A.wie==='gehen'){q.state='wander';q.dir=irnd(0,3)}
   else{const c=o._c||o;q.mitte=c;q.state='watch';q.ring={x:c.x,y:c.y};q.lines=A.wie==='kicken'?LINES.cheer:LINES.ambient;q.a=atan2(c.y-s.y,c.x-s.x)}
   o.mem.push(q)}},
 ab(o){for(const q of o.mem)if(!q.dead)q.gone=true;
  if(o.mem.length)World.peds=World.peds.filter(q=>!q.gone);
  o.mem=[]},
 /* --- jede Bildrunde --- */
 step(dt){const L=World.L;if(!L||!L.kiez||Net.client||Rennen.on)return;
  if(!this.orte.length){this.init();if(!this.orte.length)return}
  if((this.t-=dt)>0)return;this.t=.5;
  const p=Game.player;if(!p)return;const h=Game.clock,V=Game.views();
  const sicht=o=>V.some(v=>abs(o.x-v.cx)<v.hw+2&&abs(o.y-v.cy)<v.hh+2);
  for(const o of this.orte){
   o.mem=o.mem.filter(q=>!q.dead&&!q.gone&&q.ort===o);
   const d=hypot(o.x-p.x,o.y-p.y),soll=LEBEN_ART[o.art].n(h);
   if(d>80||!soll){if(o.mem.length)this.ab(o);continue}
   if(d>62)continue;
   if(o.mem.length>soll+1){const q=o.mem.pop();if(q&&!sicht(q)){q.gone=true;World.peds=World.peds.filter(k=>!k.gone)}}
   else if(o.mem.length<soll&&!sicht(o))this.auf(o,min(3,soll-o.mem.length));
   /* wer zu weit abkommt, dreht um */
   const A=LEBEN_ART[o.art];
   for(const q of o.mem){const dd=hypot(q.x-o.x,q.y-o.y);if(q.state==='wander'&&(o.poly?!this.drin(q.x,q.y,o.poly):dd>5)){const c=o.herde&&o.herde.length?pick(o.herde):o;q.tx=c.x;q.ty=c.y;q.dir=undefined}
    if(q.state==='watch'&&random()<.12&&A.wie!=='warten'){const c=q.mitte||o;q.ring={x:c.x+rnd(-1.5,1.5),y:c.y+rnd(-1.5,1.5)}}}}},
 /* für Tests: wie viele Leute stehen gerade an welchem Ort */
 stand(){const o={};for(const q of this.orte)o[q.art]=(o[q.art]||0)+q.mem.length;return o}};
