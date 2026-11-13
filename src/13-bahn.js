/* Hochbahn, die fährt (V69, 11.11., Stufe 2 des Umbaus „Der Block").
   Vorbild GTA 2 (PublicTransport im Nachbau): Der Zug fährt die Strecke ab, bremst vor dem Bahnhof, hält am Haltepunkt, Türen auf,
   Fahrgäste rein und raus, beschleunigt wieder. Bei uns: zwei Züge, je einer pro Richtung auf seinem Gleis; an den Enden der Karte
   verschwinden sie kurz (dort geht es später in den alten Kiez bzw. ins nächste Viertel) und kommen auf dem Gegengleis zurück.
   Mitfahren: unter einem Bahnhof E drücken = hochgehen und warten; der nächste Zug nimmt einen mit. Im Zug E = an der nächsten Station raus.
   Daten: L.kiez.bahn {p:[[x,y]..], w, h, bhf:[{n,x,y,tx,ty}], nach:{west,ost}} aus tools/block.py. */
const Bahn={B:null,zuege:[],gast:null,wartet:-1,raus:false,VMAX:12,WAGEN:3,WL:5.4,
 init(L){this.B=null;this.zuege=[];this.gast=null;this.wartet=-1;this.raus=false;const B=L&&L.kiez&&L.kiez.bahn;if(!B||!B.p||B.p.length<2)return;
  this.B=B;const c=this.cum=[0];for(let i=1;i<B.p.length;i++)c.push(c[i-1]+hypot(B.p[i][0]-B.p[i-1][0],B.p[i][1]-B.p[i-1][1]));this.len=c[c.length-1];
  /* Lage der Bahnhöfe längs der Strecke; befahrbarer Teil = innerhalb der Karte */
  const drin=s=>{const q=this.lage(s,0);return q.x>2&&q.y>2&&q.x<L.w-2&&q.y<L.h-2};
  let a=0,b=this.len;while(a<this.len&&!drin(a))a+=1;while(b>0&&!drin(b))b-=1;this.s0=a;this.s1=b;
  this.hs=B.bhf.map(h=>{let bs=0,bd=1e9;for(let s=a;s<=b;s+=.5){const q=this.lage(s,0),d=hypot(q.x-h.x,q.y-h.y);if(d<bd){bd=d;bs=s}}return bs});
  this.zuege=[{s:this.hs[0]||a,dir:1,v:0,st:'halt',t:3,at:0,letzter:0,off:1},{s:this.hs[this.hs.length-1]||b,dir:-1,v:0,st:'halt',t:5,at:this.hs.length-1,letzter:this.hs.length-1,off:-1}]},
 /* Punkt und Richtung bei Streckenlänge s, seitlich um off versetzt */
 lage(s,off){const P=this.B.p,c=this.cum;let i=1;while(i<P.length-1&&c[i]<s)i++;const a=P[i-1],b=P[i],l=c[i]-c[i-1]||1,u=(s-c[i-1])/l,tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l;
  return{x:a[0]+(b[0]-a[0])*u-ty*off,y:a[1]+(b[1]-a[1])*u+tx*off,tx,ty}},
 gleis(z){return z.off*this.B.w*.25},
 tick(dt){if(!this.B)return;const P=typeof Game!=='undefined'&&Game.player;
  for(const z of this.zuege){
   if(z.st==='halt'){z.t-=dt;
    /* einsteigen / aussteigen */
    if(P&&this.wartet===z.at&&!this.gast&&z.t>.5){this.gast=z;this.wartet=-1;this.raus=false;Game.say('Eingestiegen · Richtung '+this.ziel(z))}
    if(P&&this.gast===z&&this.raus&&z.t<5){this.aussteigen(z)}
    if(z.t<=0){z.st='fahrt';z.letzter=z.at;z.at=-1}}
   else if(z.st==='wende'){z.t-=dt;if(z.t<=0){z.dir*=-1;z.off*=-1;z.letzter=-1;z.st='fahrt';z.v=this.VMAX*.6}}
   else{/* nächster Bahnhof in Fahrtrichtung */
    let nb=-1,nd=1e9;this.hs.forEach((hs,i)=>{if(i===z.letzter)return;const d=(hs-z.s)*z.dir;if(d>.05&&d<nd){nd=d;nb=i}});
    const A=4.2,brems=z.v*z.v/(2*A);
    if(nb>=0&&nd<=brems+.4){z.v=max(.7,z.v-A*dt);if(nd<.3){z.v=0;z.st='halt';z.t=7;z.at=nb;z.s=this.hs[nb];this.fahrgaeste(nb)}}
    else z.v=min(this.VMAX,z.v+2.6*dt);
    z.s+=z.v*z.dir*dt;
    if(z.s>this.s1||z.s<this.s0){z.s=clamp(z.s,this.s0,this.s1);z.st='wende';z.t=this.gast===z?4:9;z.v=0;
     if(this.gast===z){const w=z.dir<0?this.B.nach&&this.B.nach.west:this.B.nach&&this.B.nach.ost;Hud.banner('Endstation',w==='kiez'?'Weiter in den Kiez: Strecke im Bau':'Hier endet die Strecke')}}}}
  /* Fahrgast fährt mit */
  if(P&&this.gast){const z=this.gast,q=this.lage(z.s-z.dir*this.WL,this.gleis(z));P.x=q.x;P.y=q.y;P.vx=P.vy=0;if(Game.car||P.dead){this.gast=null}}},
 /* Zugkunden wie in GTA 2 (train_customer): hält ein Zug in der Nähe des Spielers, kommen ein paar Leute die Treppe herunter und gehen ihrer Wege */
 fahrgaeste(i){const P=Game.player,h=this.B.bhf[i],L=World.L;if(!P||Net.client||hypot(h.x-P.x,h.y-P.y)>46||World.peds.length>170)return;
  const n=irnd(2,5),[bx,by]=this.treppe(h);
  for(let k=0;k<n;k++){const a=rnd(TAU),r=rnd(1.6,3.2),x=bx+cos(a)*r,y=by+sin(a)*r;if(L.solidAt(x,y)||L.get(floor(x),floor(y))===T.WATER||L.get(floor(x),floor(y))===T.ROAD)continue;
   const q=makePed(x,y,NONE,{});q.id=NID++;q.bahn=true;q.tx=x+cos(a)*8;q.ty=y+sin(a)*8;World.peds.push(q)}},
 ziel(z){const i=z.dir>0?this.hs.length-1:0;return this.B.bhf[i].n},
 aussteigen(z){const h=this.B.bhf[z.at],P=Game.player;this.gast=null;this.raus=false;const o=this.frei(h);P.x=o[0];P.y=o[1];Game.say('Ausgestiegen · '+h.n)},
 /* freier Punkt am Fuß des Bahnhofs */
 /* Fuß des Treppenturms (V71: der Generator stellt ihn an eine freie Stelle, h.tu = Abstand längs der Strecke) */
 treppe(h){const u=h.tu??-10.2;return[h.x+h.tx*u,h.y+h.ty*u]},
 /* freier Punkt am Fuß der Treppe (sonst neben dem Bahnhof) */
 frei(h){const L=World.L,ok=(x,y)=>!L.solidAt(x,y)&&L.get(floor(x),floor(y))!==T.WATER&&L.get(floor(x),floor(y))!==T.ROAD,[tx,ty]=this.treppe(h);
  for(let r=1.6;r<8;r+=1.2)for(let k=0;k<8;k++){const a=k*TAU/8,x=tx+cos(a)*r,y=ty+sin(a)*r;if(ok(x,y))return[x,y]}
  for(let r=3;r<12;r+=1.5)for(const s of[1,-1]){const x=h.x-h.ty*r*s,y=h.y+h.tx*r*s;if(ok(x,y))return[x,y]}return[h.x,h.y]},
 nah(p){if(!this.B)return-1;let b=-1,bd=7;this.B.bhf.forEach((h,i)=>{const[tx,ty]=this.treppe(h),d=min(hypot(h.x-p.x,h.y-p.y),hypot(tx-p.x,ty-p.y));if(d<bd){bd=d;b=i}});return b},
 prompt(p,k){if(!this.B||Game.car)return null;
  if(this.gast)return this.raus?'Steigst an der nächsten Station aus':`${k}: nächste Station aussteigen`;
  if(this.wartet>=0)return `Wartest auf die Hochbahn · ${k}: doch nicht`;
  const i=this.nah(p);return i>=0?`${k}: Hochbahn · Station ${this.B.bhf[i].n}`:null},
 aktion(p){if(!this.B||Game.car)return false;
  if(this.gast){this.raus=!this.raus;return true}
  if(this.wartet>=0){this.wartet=-1;return true}
  const i=this.nah(p);if(i<0)return false;this.wartet=i;Game.say('Du gehst hoch zum Bahnsteig '+this.B.bhf[i].n);return true},
 /* Züge als Kästen in die 3D-Ansicht (Aufruf aus Stadt3D.lose); buf hat .v wie die anderen Puffer */
 kaesten(S,buf,ohne){if(!this.B)return 0;const hb=S.HB;let n=0;
  for(const z of this.zuege){if(z===ohne||(z.st==='wende'&&this.gast!==z))continue;
   for(let k=0;k<this.WAGEN;k++){const q=this.lage(z.s-z.dir*k*(this.WL+.3),this.gleis(z)),welt=p=>[q.x+q.tx*p[0]-q.ty*p[1],q.y+q.ty*p[0]+q.tx*p[1]];
    S.kasten(buf,welt,0,0,this.WL/2,.95,hb,hb+.5,[.2,.21,.24],[.2,.21,.24]);S.kasten(buf,welt,0,0,this.WL/2-.05,.92,hb+.5,hb+1.3,[.88,.7,.14],[.62,.63,.66]);n++}}
  return n}};
