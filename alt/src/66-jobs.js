/* Nebenjobs: selbst Taxi fahren, Kurier fahren */
const Jobs={job:null,
 reset(){if(this.job&&this.job.cust){const q=this.job.cust;q.gone=true}this.job=null;this.offerT=0;const e=$('#hJob');if(e)e.hidden=true},
 target(){const j=this.job;if(!j)return null;return j.ph==='pick'?j.pick:j.drop},
 /* Bordsteinplatz in einem Abstand von a bis b Feldern, gern in einem anderen Viertel */
 curb(from,a,b,other){const L=World.L;for(let k=0;k<400;k++){const ang=rnd(TAU),r=rnd(a,b),x=floor(from.x+cos(ang)*r),y=floor(from.y+sin(ang)*r);
   if(!L.inb(x,y)||L.get(x,y)!==T.WALK)continue;if(!DIRS.some(([u,v])=>isRoadT(L.get(x+u,y+v))))continue;
   if(other&&k<250){const v1=Viertel.at(from.x,from.y),v2=Viertel.at(x,y);if(v1&&v2&&v1.i===v2.i)continue}
   return{x:x+.5,y:y+.5}}return null},
 /* Haustür: Gehweg direkt an einem Haus */
 door(from,a,b){const L=World.L;for(let k=0;k<500;k++){const ang=rnd(TAU),r=rnd(a,b),x=floor(from.x+cos(ang)*r),y=floor(from.y+sin(ang)*r);
   if(!L.inb(x,y)||(L.get(x,y)!==T.WALK&&L.get(x,y)!==T.HOF))continue;if(!DIRS.some(([u,v])=>L.get(x+u,y+v)===T.BUILD))continue;return{x:x+.5,y:y+.5}}return null},
 where(q){const v=Viertel.at(q.x,q.y),B=World.blocks,id=B.of[World.L.i(floor(q.x),floor(q.y))],b=id>=0?B.list[id]:null;return(b&&b.name?b.name:'')+(v?(b&&b.name?', ':'')+v.name:'')},
 /* --- Taxi-Job: im Taxi am Steuer, J drücken oder aufs Schild tippen --- */
 canTaxi(){return Game.car&&Game.seat==='drive'&&Game.car.type==='taxi'&&!Net.client},
 toggle(){if(this.job){this.stop('Feierabend.');return}if(this.canTaxi())this.startTaxi();else if(Game.car&&Game.seat==='drive')Game.say('Taxi-Jobs gibt es nur im Taxi.')},
 startTaxi(){this.job={k:'taxi',n:0,sum:0,ph:'pick'};Snd.play('mission',.5);Hud.banner('TAXI-JOB','Fahrgäste warten an der Straße');this.nextFare()},
 nextFare(){const j=this.job,c=Game.car;const p=this.curb(c,20,55);if(!p){this.stop('Hier ist nichts los.');return}
  j.ph='pick';j.pick=p;j.t=0;j.wait=60;
  const q=spawnPed(p.x,p.y,NONE,{state:'hail'});q.keep=true;q.tx=q.x;q.ty=q.y;j.cust=q;
  const v=Viertel.at(p.x,p.y);j.cls=v?v.cls:1;Game.say(`Fahrgast wartet: ${this.where(p)}.`)},
 board(){const j=this.job,c=Game.car,q=j.cust;
  const d=this.curb(q,55,150,true)||this.curb(q,30,150);if(!d){this.stop();return}
  q.car=c;c.pass.push(q);q.state='drive';j.ph='drop';j.drop=d;j.t=0;j.hp0=c.hp;
  const len=hypot(d.x-q.x,d.y-q.y);j.limit=round(14+len*1.55/7);j.fare=PREIS.fahrt(len);
  const v=Viertel.at(d.x,d.y);j.cls2=v?v.cls:1;Snd.play('door',.6);
  say(q,pick(['Hallo.','Moin.','Tach.','Na?']),1.6);Game.say(`Zum Ziel: ${this.where(d)} · ${j.limit} s · ${fmt(j.fare)} plus Trinkgeld`)},
 dropOff(){const j=this.job,c=Game.car,q=j.cust;
  c.pass=c.pass.filter(o=>o!==q);q.car=null;Game.placeBeside(q,c);q.state='wander';q.keep=false;q.tx=q.x;q.ty=q.y;
  const fast=clamp(1-j.t/j.limit,0,1),dmg=c.hp<j.hp0-c.maxhp*.2,cls=max(j.cls,j.cls2),tip=dmg?0:PREIS.r(j.fare*PREIS.trinkgeld*(.5+fast*1.5)*min(1.6,KLASSE[cls].beute));
  const v=Game.addMoney(j.fare+tip,true);j.n++;j.sum+=v;Ruf.add(RUF_FOR.taxi,'taxi');Snd.play('cash');
  Hud.banner('FAHRT GESCHAFFT',`${fmt(v)}${tip?' · mit Trinkgeld':''}`);
  if(dmg)say(q,'Was für eine Fahrt ...',2);
  j.cust=null;this.nextFare()},
 failFare(msg){const j=this.job;this.release(j.cust);j.cust=null;if(msg)Game.say(msg);this.nextFare()},
 /* --- Kurier: am Kiosk annehmen, Päckchen an Haustüren bringen, zu Fuß oder mit allem, was fährt --- */
 startKurier(from){if(this.job){Game.say('Du hast schon einen Job.');return}
  this.job={k:'kurier',n:0,sum:0,ph:'drop',from:{x:from.x,y:from.y}};Snd.play('mission',.5);Hud.banner('KURIER','Päckchen ausliefern, auf die Zeit achten');this.nextParcel()},
 nextParcel(){const j=this.job,f=Game.focus();const d=this.door(f,35,110);if(!d){this.stop('Keine Adresse gefunden.');return}
  const len=hypot(d.x-f.x,d.y-f.y);j.drop=d;j.t=0;j.limit=round(16+len/(Game.car?5.5:3.2));j.fare=PREIS.kurier.je+j.n*PREIS.kurier.mehr;
  Game.say(`Päckchen ${j.n+1}: ${this.where(d)} · ${j.limit} s · ${fmt(j.fare)}`)},
 deliver(){const j=this.job,fast=clamp(1-j.t/j.limit,0,1),v=Game.addMoney(PREIS.r(j.fare*(1+fast*.5)),true);j.n++;j.sum+=v;Ruf.add(RUF_FOR.kurier,'kurier');Snd.play('cash');
  Hud.banner('ZUGESTELLT','+'+fmt(v));if(j.n>=6){this.stop('Alle Päckchen zugestellt.');return}this.nextParcel()},
 release(q){if(!q)return;if(q.car){const c=q.car;c.pass=c.pass.filter(o=>o!==q);q.car=null;Game.placeBeside(q,c)}q.state='wander';q.keep=false;q.tx=q.x;q.ty=q.y},
 stop(msg){const j=this.job;if(!j)return;this.job=null;if(j.cust){this.release(j.cust);j.cust=null}
  Hud.banner(j.k==='taxi'?'TAXI-JOB VORBEI':'KURIER VORBEI',j.n?`${j.n} geschafft · ${fmt(j.sum)}`:'');if(msg)Game.say(msg);$('#hJob').hidden=true},
 /* --- jede Bildrunde --- */
 step(dt){const j=this.job;
  if(!j){this.hud();return}
  j.t+=dt;const c=Game.car,p=Game.player;if(!p||p.dead){this.stop();return}
  if(j.k==='taxi'){
   if(!c||c.type!=='taxi'||Game.seat!=='drive'){this.stop('Du hast das Taxi verlassen.');return}
   const sp=hypot(c.vx,c.vy),q=j.cust;
   if(j.ph==='pick'){if(!q||q.dead){this.failFare('Der Fahrgast ist weg.');return}
    q.a=atan2(c.y-q.y,c.x-q.x);if(isOnScreen(q,-1)&&(q.hailT=(q.hailT||rnd(.5,2))-dt)<=0){q.hailT=rnd(3,5);say(q,'Taxi!',1.4)}
    if(hypot(q.x-c.x,q.y-c.y)<3.2&&sp<1.6){this.board();return}
    if(j.t>j.wait){q.gone=true;j.cust=null;this.failFare('Der Fahrgast hat ein anderes Taxi genommen.');return}}
   else{if(!q||q.dead){j.cust=null;this.failFare('Fahrgast verloren.');return}
    if(hypot(j.drop.x-c.x,j.drop.y-c.y)<3.4&&sp<1.6){this.dropOff();return}
    if(j.t>j.limit+20){say(q,'Ich steig hier aus!',2);this.failFare('Zu langsam, der Fahrgast ist ausgestiegen.');return}}}
  else if(j.k==='kurier'){
   const f=c||p,sp=c?hypot(c.vx,c.vy):0;
   if(hypot(j.drop.x-f.x,j.drop.y-f.y)<(c?3:1.4)&&sp<2){this.deliver();return}
   if(j.t>j.limit){this.stop('Zu spät, das Päckchen geht zurück.');return}}
  this.hud()},
 hud(){const e=$('#hJob');if(!e)return;const j=this.job;let t='';
  if(!j){if(this.canTaxi())t=Input.touch?'Taxi-Job: hier tippen':'J: Taxi-Job starten';}
  else if(j.k==='taxi'){t=j.ph==='pick'?`Taxi-Job · Fahrgast abholen · ${round(hypot(j.pick.x-Game.car.x,j.pick.y-Game.car.y))} m`:`Taxi-Job · noch ${max(0,round(j.limit-j.t))} s · ${round(hypot(j.drop.x-Game.car.x,j.drop.y-Game.car.y))} m · ${fmt(j.fare)}`;t+=` · Fahrten ${j.n}`}
  else{const f=Game.focus();t=`Kurier · Päckchen ${j.n+1}/6 · noch ${max(0,round(j.limit-j.t))} s · ${round(hypot(j.drop.x-f.x,j.drop.y-f.y))} m`}
  if(!t){if(!e.hidden)e.hidden=true;return}
  if(e.textContent!==t)e.textContent=t;e.hidden=false;e.classList.toggle('late',!!(j&&j.limit&&j.ph!=='pick'&&j.t>j.limit*.8));if(!e.onclick)e.onclick=()=>{if(!this.job&&this.canTaxi())this.startTaxi()}},
};
