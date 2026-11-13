/* Taxi: winken, einsteigen, Ziel wählen, mitfahren, bezahlen */
const Taxi={ride:null,rev:null,revL:null,
 reset(){if(this.ride&&this.ride.c){const c=this.ride.c;c.taxi=null;if(c.ai==='taxi')this.release(c)}this.ride=null;this.mapPick=false;this.ffOn=false;const e=$('#hTaxi');if(e)e.hidden=true},
 /* --- Weg: kürzeste Strecke auf den Fahrspuren (rückwärts vom Ziel aus gerechnet) --- */
 route(tx,ty,rad=2.6){const N=World.lanes.map;const seeds=[];
  if(this.revL!==World.lanes){this.rev=new Map();for(const[k,n]of N)for(const o of n.nx){const m=N.get(o.to);if(!m)continue;const w=hypot(m.p.x-n.p.x,m.p.y-n.p.y)+(o.via.length?.8:0);let a=this.rev.get(o.to);if(!a)this.rev.set(o.to,a=[]);a.push(k,w)}this.revL=World.lanes}
  const D=new Map(),H=[];
  const push=(d,k)=>{H.push([d,k]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};
  const pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return t};
  laneIndex();const cx=floor(tx)>>3,cy=floor(ty)>>3;
  for(let r=1;r<=3&&!H.length;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const arr=World.lanes.cells.get((cy+b)*512+cx+a);if(!arr)continue;for(const k of arr){const n=N.get(k),d=hypot(n.p.x-tx,n.p.y-ty);if(d<rad+(r-1)*4){const w0=max(0,d-1.6)*2.5;if(w0<(D.get(k)??1e9)){D.set(k,w0);push(w0,k)}seeds.push({x:n.p.x,y:n.p.y,d:n.d,sd:d})}}}
  while(H.length){const[d,k]=pop();if(d>D.get(k))continue;const a=this.rev.get(k);if(!a)continue;for(let i=0;i<a.length;i+=2){const f=a[i],nd=d+a[i+1];if(nd<(D.get(f)??1e9)){D.set(f,nd);push(nd,f)}}}
  D.seeds=seeds;return D},
 /* Pfad verlängern: immer die Abzweigung, die dem Ziel näher kommt */
 ext(c){const l=World.lanes.map,D=c.taxi&&c.taxi.D;let n=c.node;if(!n)return;
  while(c.path.length<10){const opts=n.nx.filter(o=>l.has(o.to));if(!opts.length)return;
   let o=opts[0];if(D){let bd=1e9;for(const q of opts){const v=D.get(q.to)??1e9;if(v<bd){bd=v;o=q}}}else if(opts.length>1)o=pick(opts);
   const m=l.get(o.to);for(const v of o.via)c.path.push({x:v.x,y:v.y,slow:true});c.path.push({x:m.p.x,y:m.p.y,slow:m.d!==n.d});n=m}
  c.node=n},
 /* Taxi an einen Ort schicken (Abholen oder Fahrgast bringen) */
 /* nächster Punkt auf einer Fahrspur */
 snap(x,y){laneIndex();const N=World.lanes.map,cx=floor(x)>>3,cy=floor(y)>>3;let best=null,bd=1e9;for(let r=0;r<=4&&!best;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(max(abs(a),abs(b))!==r)continue;const arr=World.lanes.cells.get((cy+b)*512+cx+a);if(!arr)continue;for(const k of arr){const n=N.get(k),d=hypot(n.p.x-x,n.p.y-y);if(d<bd){bd=d;best=n.p}}}return best?{x:best.x,y:best.y}:{x,y}},
 send(c,x,y,near,D,rad){D=D||this.route(x,y,rad);c.taxi={...(c.taxi||{}),D,goal:{x,y},near};c.ai='taxi';const n=laneNearAhead(c);if(n)c.node=n;c.path=[];c.wpT=0;this.ext(c)},
 release(c){c.taxi=null;c.keep=false;const n=laneNear(c.x,c.y,0,6)||laneNearAhead(c);if(n){c.node=n;c.path=[];c.ai='traffic';extendPath(c)}else c.ai=null},
 /* Fahren: wie der normale Verkehr, nur mit Ziel und etwas flotter */
 drive(c,dt,sp){const T=c.taxi;if(!T){c.ai='traffic';return}
  if(T.stop){c.thr=0;c.steer=0;c.hb=true;return}
  if(c.path.length<8)this.ext(c);advancePath(c,sp);if(c.path.length<8)this.ext(c);
  if(!c.path.length){c.thr=0;c.hb=true;return}
  if(!c.block)c.wpT=(c.wpT||0)+dt;
  const q=c.path[0],dq=hypot(q.x-c.x,q.y-c.y);
  /* vom Weg abgekommen? (über breite, versetzte Kreuzungen liegt der nächste Wegpunkt bis zu 12 Felder weit weg) */
  if(dq>14||c.wpT>7){const n=laneNearAhead(c);if(n){c.node=n;c.path=[];c.wpT=0;this.ext(c)}}
  const g=T.goal;let dg=hypot(g.x-c.x,g.y-c.y);if(T.D.seeds&&!T.pick)for(const q2 of T.D.seeds)dg=min(dg,hypot(q2.x-c.x,q2.y-c.y)+.6);
  /* Abholen: steht der Fahrgast schon direkt am Auto, hält es gleich */
  const pl=Game.player;if(T.pick&&pl&&!pl.dead&&!Game.car){const dp=hypot(pl.x-c.x,pl.y-c.y);
   /* auf der eigenen Spur so nah wie möglich an den Fahrgast ran */
   if(T.D.seeds&&T.D.seeds.length&&dp<14){const ca=cos(c.a),sa=sin(c.a);let sm=1e9;for(const q2 of T.D.seeds){const[da,db]=DIRS[q2.d];if(da*ca+db*sa>.6)sm=min(sm,q2.sd)}const al=(pl.x-c.x)*ca+(pl.y-c.y)*sa,lat=abs(-(pl.x-c.x)*sa+(pl.y-c.y)*ca);if(sm<1e9&&lat<sm+1.2)dg=min(dg,abs(al-.2));
    /* schon dran vorbei oder direkt daneben: gleich anhalten statt um den Block zu fahren */
    if(dp<5.2&&al<1)dg=0}
   if(dp<2)dg=0}
  if(dg<T.near){c.thr=sp>.6?-.8:0;c.hb=sp>.3;c.steer=0;if(sp<.6)this.arrive(c);return}
  const tgt=pathPoint(c,1.3+c.d.len*.55+sp*.2);if(!tgt)return;
  let want=T.fast?min(c.d.top*.7,9.5):T.pick&&dg>16?min(c.d.top*.62,8.4):c.cruise*1.15;
  /* vor Kurven rechtzeitig bremsen: je schneller, desto weiter vorausschauen */
  {let px=c.x,py=c.y,dd=0;for(const q2 of c.path){dd+=hypot(q2.x-px,q2.y-py);px=q2.x;py=q2.y;if(dd>14)break;if(q2.slow){want=min(want,3.9+max(0,dd-1.5)*1.25);break}}}
  if(dg<9)want=min(want,2+dg*.5);
  c.scan-=dt;if(c.scan<=0){c.scan=.1;c.block=clearAhead(c,1.2+sp*.7)}
  if(c.block){c.waitT=(c.waitT||0)+dt;if(c.waitT<4)want=c.block<.5?0:min(want,c.block*1.1);if(c.block<.9&&(c.horn-=dt*4)<0){c.horn=2;if(isOnScreen(c))Snd.play('horn',.35)}if(c.waitT>6)c.waitT=0}else c.waitT=0;
  const r=steerTo(c,tgt.x,tgt.y,want,dt);c.hb=false;
  if(abs(r.da)>1.25&&dq<c.d.len+3&&sp<4&&!c.block){c.rev=.8+c.d.len*.2;c.revSteer=-sign(r.da)}
  if(c.thr>.2&&sp<.4&&!c.block){c.stuck+=dt;if(c.stuck>1.2){c.stuck=0;c.rev=.8;c.revSteer=random()<.5?-1:1}}else c.stuck=0},
 /* --- Winken --- */
 /* freies Taxi im Verkehr: kein Fahrgast, normaler Fahrer */
 free(c){return c.type==='taxi'&&!c.dead&&c.ai==='traffic'&&c.driver&&!c.driver.isPlayer&&!c.driver.dead&&c.driver.team===NONE&&!c.pass.length&&!c.mine&&!c.keep},
 key(n){return(n.y*World.L.w+n.x)*4+n.d},
 /* Fahrstrecke (nicht Luftlinie) vom Auto bis zum Fahrgast */
 cost(c,D){const n=laneNearAhead(c);if(!n)return 1e9;const v=D.get(this.key(n));return v===undefined?1e9:v+hypot(n.p.x-c.x,n.p.y-c.y)},
 /* Platz außerhalb des Bildes, von dem aus der Weg am kürzesten ist */
 spawnSpot(p,D){laneIndex();const N=World.lanes.map,v=Render.view,R0=hypot(v.hw,v.hh)+1,R1=R0+18,cx=floor(p.x)>>3,cy=floor(p.y)>>3,r=ceil(R1/8);let best=null,bv=1e9;
  for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const arr=World.lanes.cells.get((cy+b)*512+cx+a);if(!arr)continue;
   for(const k of arr){const n=N.get(k),d=hypot(n.p.x-p.x,n.p.y-p.y);if(d<R0||d>R1)continue;const w=D.get(k);if(w===undefined||w>=bv)continue;if(isOnScreen(n.p,1))continue;if(World.cars.some(c=>!c.dead&&hypot(c.x-n.p.x,c.y-n.p.y)<3))continue;bv=w;best=n}}
  return best?{n:best,v:bv}:null},
 hail(){const p=Game.player;if(!p||Game.car||p.dead)return false;
  if(Net.client){Game.say('Taxis gibt es nur beim Gastgeber.');return true}
  const cur=this.ride&&this.ride.ph==='pick'?this.ride.c:null;
  if(this.ride&&!cur){Game.say('Dein Taxi wartet schon.');return true}
  if(Game.wanted>=2){say(p,'Taxi!');Game.say('Mit den Bullen am Hals hält dir keiner an.');return true}
  say(p,'Taxi!',1.4);
  /* Weg zum Fahrgast: beide Straßenseiten zählen, damit kein Taxi um den Block fahren muss */
  const q=this.snap(p.x,p.y),D=this.route(p.x,p.y,4.4);
  let best=null,bc=1e9;
  for(const c of World.cars){if(c!==cur&&!this.free(c))continue;if(c.dead||hypot(c.x-p.x,c.y-p.y)>90)continue;const v=this.cost(c,D)*(c===cur?.8:1);if(v<bc){bc=v;best=c}}
  let spawned=false;
  if(!cur&&(!best||bc>60)){const sp=this.spawnSpot(p,D);if(sp&&(!best||sp.v+25<bc)){best=spawnCar('taxi',0,0,0);placeOnLane(best,sp.n);const dr=makePed(best.x,best.y,NONE,{car:best,state:'drive'});dr.id=NID++;World.peds.push(dr);best.driver=dr;bc=sp.v;spawned=true}}
  if(!best){Game.say('Hier kommt kein Taxi durch.');return true}
  if(best===cur){Game.say('Dein Taxi ist unterwegs.');return true}
  if(cur)this.release(cur);
  best.keep=true;this.ride={c:best,ph:'pick',t:0,spawned};this.send(best,q.x,q.y,2.4,D);best.taxi.pick=true;
  Game.say(bc<30?'Das Taxi hält an.':'Ein Taxi kommt. Bleib am Straßenrand.');return true},
 arrive(c){const R=this.ride;if(!R||R.c!==c){c.taxi.stop=true;return}
  if(R.ph==='pick'){c.taxi.stop=true;R.ph='wait';R.t=0;if(isOnScreen(c))Snd.play('horn',.5);Game.say('Dein Taxi ist da. E drücken zum Einsteigen.')}
  else if(R.ph==='ride'){c.taxi.stop=true;this.finish(true)}},
 near(p){const R=this.ride;return R&&R.ph==='wait'&&R.c&&!R.c.dead&&hypot(R.c.x-p.x,R.c.y-p.y)<4.4?R.c:null},
 prompt(p,k){if(this.near(p))return `${k}: Ins Taxi steigen`;return null},
 action(p){const c=this.near(p);if(!c)return false;this.board(c);return true},
 board(c){const p=Game.player;p.car=c;Game.car=c;Game.seat='pass';c.pass.push(p);Snd.play('door');Hud.dirty=true;this.ride.ph='choose';this.choose()},
 /* --- Ziel wählen --- */
 /* Taxameter wie 1993 in Berlin (Preisliste: Grundpreis + Kilometer, nachts teurer) */
 fare(x,y){const c=this.ride.c;return PREIS.fahrt(hypot(x-c.x,y-c.y))},
 choose(){const R=this.ride;if(!R)return;const c=R.c,opts=[];
  if(Game.way)opts.push({n:'Zu deiner Markierung',x:Game.way.x,y:Game.way.y});
  for(const s of['kopier','waffen','klinik','bude']){let b=null,bd=1e9;for(const q of Game.shops){if(q.s!==s)continue;const d=hypot(q.x-c.x,q.y-c.y);if(d<bd&&d>12){bd=d;b=q}}if(b)opts.push({n:'Nächster '+(SHOPS[s]?SHOPS[s].name:s),x:b.x,y:b.y})}
  const own=(Street.estates||[]).filter(e=>e.own);if(own.length){const e=own.reduce((a,b)=>hypot(a.x-c.x,a.y-c.y)<hypot(b.x-c.x,b.y-c.y)?a:b);opts.push({n:'Zu deiner Immobilie ('+IMMO[e.type].name+')',x:e.x,y:e.y})}
  for(const v of Viertel.list())if(hypot(v.cx-c.x,v.cy-c.y)>25)opts.push({n:v.name,x:v.cx,y:v.cy,sub:SCHICHT[v.cls]});
  const ui=UI.slip({title:'Taxi',sub:`Wohin? Kasse: ${fmt(Game.money)}`,wide:true,body:`<div class="table">${opts.map((o,i)=>{const f=this.fare(o.x,o.y);return`<button class="shoprow sk" data-i="${i}" ${f>Game.money?'disabled':''}><b>${esc(o.n)}</b><span>${esc(o.sub||'')}</span><span>${fmt(f)}</span></button>`}).join('')}</div>`,
   buttons:[{t:'Auf der Karte zeigen',fn:()=>{UI.closeModal();this.mapPick=true;MapView.show_();Game.say('Klick auf der Karte dein Ziel an und schließ die Karte.')}},{t:'Aussteigen',fn:()=>{UI.closeModal();this.leave()}}]});
  ui.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];UI.closeModal();this.go(o.x,o.y,o.n)})},
 go(x,y,name){const R=this.ride;if(!R)return;const f=this.fare(x,y);if(Game.money<f){Game.say('Dafür reicht dein Geld nicht.');this.choose();return}
  /* Ziel auf die nächste Straße legen, damit das Taxi auch hinkommt */
  R.ph='ride';R.fare=f;R.to={x,y,name};R.from={x:R.c.x,y:R.c.y};R.t=0;R.c.taxi.stop=false;const q=this.snap(x,y);this.send(R.c,q.x,q.y,3.2);R.c.taxi.pick=false;R.c.taxi.fast=true;Game.say(`Zum Ziel: ${name}. Fahrpreis ${fmt(f)}.`);Snd.play('door',.4)},
 /* Bezahlen: am Ziel alles, beim Aussteigen unterwegs nur den gefahrenen Teil */
 pay(part){const R=this.ride;if(!R||!R.fare)return 0;const v=min(Game.money,PREIS.r(R.fare*clamp(part,0,1)));Game.money=PREIS.r(Game.money-v);if(v)Snd.play('cash',.6);Hud.dirty=true;return v},
 finish(done){const R=this.ride;if(!R)return;const c=R.c;
  if(done){const v=this.pay(1);Game.exitCar();Hud.banner('ANGEKOMMEN',`${R.to.name} · ${fmt(v)}`);Game.way=null}
  setTimeout(()=>{if(!c.dead&&c.taxi&&!c.pass.some(q=>q.isPlayer))this.release(c)},1500);this.ride=null;this.ffOn=false;$('#hTaxi').hidden=true},
 leave(){const R=this.ride;if(!R)return;const c=R.c;let v=0;
  if(R.ph==='ride'){const all=hypot(R.to.x-R.from.x,R.to.y-R.from.y)||1,left=hypot(R.to.x-c.x,R.to.y-c.y);v=this.pay(1-left/all)}
  if(Game.car===c&&Game.seat==='pass')Game.exitCar();if(v)Game.say(`Ausgestiegen, bezahlt: ${fmt(v)}.`);c.taxi=null;this.release(c);this.ride=null;$('#hTaxi').hidden=true},
 /* Vorspulen während der Fahrt: Umschalt halten oder (Handy) aufs Taxischild tippen */
 ff(){const R=this.ride;return !!(R&&R.ph==='ride'&&(this.ffOn||Input.down('ShiftLeft')||Input.down('ShiftRight')))},
 /* --- jede Bildrunde --- */
 step(dt){const R=this.ride;
  if(this.mapPick&&!MapView.open){this.mapPick=false;if(R&&R.ph==='choose'){if(Game.way)this.go(Game.way.x,Game.way.y,'deine Markierung');else this.choose()}}
  if(!R)return;const c=R.c,p=Game.player;R.t+=dt;
  if(!c||c.dead||!c.driver||c.driver.isPlayer||c.driver.dead){if(Game.car===c&&Game.seat==='pass'){Game.exitCar()}Game.say('Das Taxi ist hin.');this.ride=null;$('#hTaxi').hidden=true;return}
  if(R.ph==='pick'){if(R.t>75){Game.say('Das Taxi hat dich nicht gefunden.');this.release(c);this.ride=null;return}
   /* Fahrgast läuft weg: neuer Weg, aber nur solange das Taxi noch nicht in der Nähe ist */
   if(p&&(R.rt=(R.rt||0)+dt)>2&&hypot(p.x-c.taxi.goal.x,p.y-c.taxi.goal.y)>8&&hypot(p.x-c.x,p.y-c.y)>12){R.rt=0;const q=this.snap(p.x,p.y);this.send(c,q.x,q.y,2.4,this.route(p.x,p.y,4.4));c.taxi.pick=true}}
  if(R.ph==='wait'&&(R.t>30||(p&&hypot(p.x-c.x,p.y-c.y)>14))){Game.say('Das Taxi ist weitergefahren.');this.release(c);this.ride=null;return}
  if((R.ph==='ride'||R.ph==='choose')&&Game.car!==c){this.leave();return}
  if(R.ph==='ride'&&c.taxi&&!c.taxi.stop){
   /* V78: Fortschritt = das Taxi bewegt sich. Vorher zählte die Luftlinie zum Ziel: an roten Ampeln und auf Umwegen (Bahndamm, Kanal)
      kam das Taxi 18 s lang nicht näher und sprang ans Ziel. Jetzt nur noch, wenn es 45 s wirklich nicht vom Fleck kommt. */
   if(R.px===undefined||hypot(c.x-R.px,c.y-R.py)>3){R.px=c.x;R.py=c.y;R.prog=R.t}
   /* hängt fest: der Fahrer nimmt eine Abkürzung */
   if(R.t-R.prog>45){const g=c.taxi.goal,n=laneNear(g.x,g.y,0,4);if(n){c.x=n.p.x;c.y=n.p.y;c.a=nodeAngle(n);c.vx=c.vy=0;c.node=n;c.path=[];Game.say('Abkürzung.');Render.snap&&Render.snap()}R.prog=R.t}}
  this.hud()},
 hud(){const R=this.ride,e=$('#hTaxi');if(!e)return;if(!R){e.hidden=true;return}
  const c=R.c;let t='';
  if(R.ph==='pick')t=`Taxi kommt · ${round(hypot(c.x-Game.player.x,c.y-Game.player.y))} m`;
  else if(R.ph==='wait')t='Taxi wartet · E zum Einsteigen';
  else if(R.ph==='choose')t='Taxi · Ziel wählen';
  else{const left=hypot(R.to.x-c.x,R.to.y-c.y);t=`Taxi → ${R.to.name} · noch ${round(left)} m · ${fmt(R.fare)} · ${this.ff()?'>> schneller':(Input.touch?'tippen: schneller':'Umschalt: schneller')} · ${Input.touch?'Aktion':'E'}: aussteigen`}
  if(e.textContent!==t)e.textContent=t;e.hidden=false;if(!e.onclick)e.onclick=()=>{this.ffOn=!this.ffOn}}
};
