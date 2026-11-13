/* Aufträge: passen sich jedem Level an, weil sie nur Blöcke und Straßen brauchen */
const VOICE=[
 {hi:['MC Beton hier. Die Kings haben einen Job für dich.','Yo, hör gut zu. Ich sag das nur einmal.','Downtown ruft an, also nimm ab.'],ok:['Korrekt. So läuft das bei den Kings.','Sauber. Dein Name steht jetzt im Buch.'],no:['Schwach, Mann. Richtig schwach.']},
 {hi:['Moos hier, DJ Moos. Mach mal leiser und hör zu.','Yo, die Dogs brauchen dich im Park.','Ganz ruhig. Bass runter. Ich erklär es dir.'],ok:['Läuft bei dir. Der Park grüßt.','Entspannt gelöst, Bruder.'],no:['Das war kein guter Mix, Mann.']},
 {hi:['Hier ist Lady Fatcap! Dose schütteln und zuhören!','Yo! Die Bombers am Hafen brauchen dich!','Heute wird es laut, Süßer!'],ok:['Fett! Das war ein Whole Car!','So bombt man eine Stadt!'],no:['Tropfnase, Süßer. Das war nix.']}
];
const blocksOf=o=>World.blocks.list.filter(b=>b.claim&&b.owner===o);
const anyBlock=(not)=>{const a=World.blocks.list.filter(b=>b.claim&&!(not&&not.includes(b)));return a.length?pick(a):null};
function walkSpot(b){const L=World.L,cand=[];for(let k=0;k<60;k++){const i=pick(b.tiles),x=i%L.w,y=(i/L.w)|0;if(walkableT(L.t[i])){cand.push({x:x+.5,y:y+.5,r:DIRS.some(([a,c])=>isRoadT(L.get(x+a,y+c)))?1:0})}}cand.sort((a,c)=>c.r-a.r);return cand[0]||{x:b.cx,y:b.cy}}
function roadSpot(b){const n=laneNear(b.cx,b.cy,0,max(b.x1-b.x0,b.y1-b.y0)/2+7);return n?{x:n.p.x,y:n.p.y,n}:walkSpot(b)}
function rivalBlock(g){const r=blocksOf(RIVAL[g]);if(r.length)return pick(r);for(let k=0;k<3;k++){if(k!==g&&blocksOf(k).length)return pick(blocksOf(k))}return anyBlock()}
const nearP=(q,r)=>{const f=Game.focus();return hypot(q.x-f.x,q.y-f.y)<r};
const stopped=()=>!Game.car||hypot(Game.car.vx,Game.car.vy)<1.6;
const M={cur:null,
 allowed(ph){const r=Game.respect[ph.g];return ph.lvl===0?r>=-30:ph.lvl===1?r>=20:r>=50},
 pickUp(ph){
  if(this.cur){Game.say('Du hast schon einen Auftrag.');return}
  if(!Game.ownedBy(ph.g).length){Game.say('Kein Anschluss unter dieser Nummer. Die Crew gibt es nicht mehr.');return}
  if(!this.allowed(ph)){const need=ph.lvl===0?-30:ph.lvl===1?20:50;Game.say(`Die ${GANGS[ph.g].short} reden nicht mit dir. Respekt ${need} nötig, du hast ${round(Game.respect[ph.g])}.`);return}
  const m=this.make(ph);if(!m){Game.say('Tut, tut, tut. Gerade nichts zu tun.');return}
  m.ph=ph;Snd.play('phone');UI.phone(m,()=>this.run(m))},
 make(ph){const g=ph.g,lvl=ph.lvl,list=['kurier','klau','ziel','aufraeumen','bombe','konvoi','taxi','rennen','tags','schutz'];
  const i=(ph.done*3+g*2+lvl*5+irnd(0,2))%list.length;
  for(let k=0;k<list.length;k++){const n=list[(i+k)%list.length];const t=TPL[n](g,lvl,ph);if(t){t.g=g;t.lvl=lvl;t.reward=round(t.reward*(1+lvl)*(1+ph.done*.15)/10)*10;return t}}return null},
 run(m){this.cur=m;m.i=-1;m.timer=null;m.ents=[];this.next();Hud.dirty=true},
 next(){const m=this.cur;m.i++;if(m.i>=m.steps.length){this.win();return}const s=m.steps[m.i];if(s.time)m.timer=s.time;if(s.keep!==true&&!s.time)m.timer=m.keepTimer?m.timer:null;if(s.enter)s.enter(m);Hud.note(s.say);Snd.play('pick',.5)},
 step(dt){const m=this.cur;if(!m)return;const s=m.steps[m.i];if(!s)return;
  if(m.timer!=null){m.timer-=dt;if(m.timer<=0){if(s.onTime&&s.onTime(m)===true){return}this.fail(m.timeMsg||'Die Zeit ist um.');return}}
  const r=s.check?s.check(m,dt):false;if(r===true)this.next();else if(typeof r==='string')this.fail(r)},
 target(){const m=this.cur;if(!m)return null;const s=m.steps[m.i];if(!s||!s.at)return null;const q=typeof s.at==='function'?s.at(m):s.at;return q&&q.car?q.car:q},
 clean(){const m=this.cur;if(!m)return;for(const e of m.ents){e.keep=false;e.mFoe=false;e.mark=false}this.cur=null;Hud.note('');Hud.dirty=true},
 win(){if(this.cur.heist)return Heist.win(this.cur);Ruf.add(RUF_FOR.auftrag,'auftrag');const m=this.cur,got=Game.addMoney(m.reward);Game.bump(m.g,6+m.lvl*3);if(m.enemy!==undefined){Game.bump(m.enemy,-4)}
  m.ph.done++;Game.stats.m=(Game.stats.m||0)+1;
  Hud.banner('AUFTRAG ERLEDIGT','+'+fmt(got));Hud.bossLine(pick(VOICE[m.g].ok));Snd.play('mission');this.clean();Game.autosave()},
 fail(msg){if(this.cur.heist)return Heist.fail(this.cur,msg);const m=this.cur;Game.bump(m.g,-3);Hud.banner('AUFTRAG VERKACKT',msg);Hud.bossLine(pick(VOICE[m.g].no));Snd.play('fail');this.clean()},
 lost(msg){if(this.cur)this.fail(msg)},
 onKill(p){if(this.cur&&this.cur.onKill)this.cur.onKill(p)}};
function mEnt(m,e,foe=true){e.keep=true;e.mark=true;if(foe&&e.kind==='ped')e.mFoe=true;m.ents.push(e);return e}
function guards(m,x,y,g,n,tier){const a=[];for(let i=0;i<n;i++){const px=x+rnd(-2,2),py=y+rnd(-2,2);if(solidAt(px,py)||!roamT(tileAt(px,py)))continue;const q=spawnGang(g,px,py,tier);q.state='guard';q.tx=q.x;q.ty=q.y;q.post={x:q.x,y:q.y};q.keep=true;q.mFoe=true;m.ents.push(q);a.push(q)}return a}
const TPL={
 kurier(g,lvl){const a=anyBlock(),b=anyBlock([a]);if(!a||!b)return null;const A=walkSpot(a),B=walkSpot(b),t=dist(A,B)/5.5+24;
  return{title:'Kurierfahrt',brief:`Hol ein Paket in ${a.name} ab und bring es nach ${b.name}. Nicht reingucken.`,reward:PREIS.auftrag.kurier,steps:[
   {say:`Hol das Paket in ${a.name}.`,at:A,check:()=>nearP(A,1.2)},
   {say:`Bring das Paket nach ${b.name}. Schnell!`,at:B,time:t,enter(m){m.keepTimer=true;if(lvl)guards(m,B.x,B.y,RIVAL[g],1+lvl*2,lvl)},check:()=>nearP(B,1.4)}]}},
 klau(g,lvl,ph){const b=anyBlock();if(!b)return null;const R=roadSpot(b),type=lvl>1?'sport':lvl?'limo':pick(['kritz','van','taxi']);let car;const dest={x:ph.x,y:ph.y};
  return{title:'Auto besorgen',brief:`In ${b.name} steht ein ${CARS[type].name}. Hol ihn mir, ohne Kratzer bitte.`,reward:PREIS.auftrag.auto,steps:[
   {say:`Finde den ${CARS[type].name} in ${b.name}.`,at:()=>car,enter(m){car=spawnCar(type,R.x,R.y,rnd(TAU));mEnt(m,car,false);if(lvl)guards(m,R.x,R.y,RIVAL[g],1+lvl,lvl)},check:()=>{if(car.dead)return'Der Wagen ist hin.';return Game.car===car}},
   {say:'Bring ihn zum Telefon zurück. Ganz bleiben!',at:dest,check:()=>{if(car.dead)return'Der Wagen ist hin.';if(Game.car!==car)return false;return nearP(dest,3)&&stopped()}},
   {say:'Steig aus.',at:dest,check:()=>{if(car.dead)return'Der Wagen ist hin.';return Game.car!==car}}]}},
 ziel(g,lvl){const b=rivalBlock(g);if(!b)return null;const S=walkSpot(b),who=pick(FIRSTNAMES)+' '+pick(['die Ratte','Bassbox','Zwei-Finger','Dosen-Dieter','der Toy']);let tg;
  return{title:'Abrechnung',brief:`${who} steht in ${b.name} und macht Stress. Regel das.`,reward:PREIS.auftrag.abrechnung,enemy:b.owner,steps:[
   {say:`Erledige ${who} in ${b.name}.`,at:()=>tg,enter(m){const gg=b.owner>=0&&b.owner<3?b.owner:RIVAL[g];tg=spawnGang(gg,S.x,S.y,lvl);tg.state='guard';tg.tx=S.x;tg.ty=S.y;tg.post=S;tg.hp=90+lvl*40;tg.name=who;mEnt(m,tg);guards(m,S.x,S.y,gg,1+lvl*2,lvl);m.flee=lvl>0},
    check:(m)=>{if(m.flee&&nearP(tg,8)&&!tg.car&&!tg.dead){m.flee=false;const l=laneNear(tg.x,tg.y,0,6);if(l){const c=spawnCar(GANGS[tg.team].car,l.p.x,l.p.y,nodeAngle(l));placeOnLane(c,l);c.ai='panic';c.panic=99;c.keep=true;c.driver=tg;tg.car=c;m.ents.push(c);Game.say(who+' haut mit dem Auto ab!')}}return tg.dead}}]}},
 aufraeumen(g,lvl){const b=rivalBlock(g);if(!b)return null;const S=walkSpot(b),n=4+lvl*2;let left=n;
  return{title:'Großreinemachen',brief:`Räum ${b.name} auf. ${n} Leute müssen weg, egal wie.`,reward:PREIS.auftrag.reinemachen,enemy:b.owner,steps:[
   {say:`Erledige ${n} Leute in ${b.name}.`,at:S,enter(m){const gg=b.owner>=0&&b.owner<3?b.owner:RIVAL[g];m.foes=guards(m,S.x,S.y,gg,n+2,lvl);m.foes.forEach(q=>q.mark=true);m.onKill=p=>{if(m.foes.includes(p)){left--;Hud.note(`Noch ${max(0,left)} in ${b.name}.`)}}},check:()=>left<=0}]}},
 bombe(g,lvl,ph){const b=rivalBlock(g);if(!b)return null;const T0=b.tag||{x:b.cx,y:b.cy},tt=dist(ph,T0)/5+22;let car,arm=false,boomT=3;
  return{title:'Knallbonbon',brief:`Ein Lieferwagen steht bereit. Er ist voll mit Knallkörpern. Stell ihn in ${b.name} ab und renn.`,reward:PREIS.auftrag.knallbonbon,enemy:b.owner,steps:[
   {say:'Steig in den markierten Lieferwagen.',at:()=>car,enter(m){const n=laneNear(ph.x,ph.y,1,9);const x=n?n.p.x:ph.x+1,y=n?n.p.y:ph.y;car=spawnCar('van',x,y,n?nodeAngle(n):0,'#d9773f');mEnt(m,car,false);m.timer=null},check:()=>{if(car.dead)return'Der Wagen ist hochgegangen.';return Game.car===car}},
   {say:`Fahr nach ${b.name}. Die Uhr tickt!`,at:T0,time:tt,enter(m){m.keepTimer=true;m.timeMsg='Der Wagen ist zu früh hochgegangen.';if(lvl)guards(m,T0.x,T0.y,b.owner>=0&&b.owner<3?b.owner:RIVAL[g],2+lvl,lvl)},onTime(){car.hp=0;car.lastHitBy=Game.player;explodeCar(car);return false},check:()=>{if(car.dead)return'Der Wagen ist hochgegangen.';return hypot(car.x-T0.x,car.y-T0.y)<7}},
   {say:'Aussteigen und weg da!',at:()=>({x:T0.x,y:T0.y}),enter(m){m.keepTimer=false;m.timer=null},check:(m,dt)=>{if(car.dead)return true;if(Game.car!==car){arm=true}if(arm){boomT-=dt;if(boomT<=0){car.lastHitBy=Game.player;car.hp=0;explodeCar(car);return true}}return false}}]}},
 konvoi(g,lvl){const b=rivalBlock(g);if(!b)return null;const gg=b.owner>=0&&b.owner<3?b.owner:RIVAL[g];let truck;
  return{title:'Laster abfangen',brief:`Die ${GANGS[gg].short} fahren Ware durch die Stadt. Der Laster darf nicht ankommen.`,reward:PREIS.auftrag.laster,enemy:gg,steps:[
   {say:'Zerstöre den markierten Laster!',at:()=>truck,time:80+lvl*20,enter(m){const n=laneNear(b.cx,b.cy,4,22)||laneNear(Game.focus().x,Game.focus().y,16,30);if(!n){truck=spawnCar('truck',b.cx,b.cy,0);truck.hp=truck.maxhp=280;mEnt(m,truck,false);return}truck=spawnCar('truck',0,0,0,GANGS[gg].color);placeOnLane(truck,n);truck.cruise=5.5+lvl;truck.hp=truck.maxhp=340;mEnt(m,truck,false);const dr=makePed(truck.x,truck.y,gg,{car:truck,state:'drive',wp:'mp',keep:true});World.peds.push(dr);truck.driver=dr;m.ents.push(dr);
     const l2=laneNear(truck.x,truck.y,3,8);if(l2&&lvl){const e=spawnCar(GANGS[gg].car,0,0,0);placeOnLane(e,l2);e.ai='chase';e.shoot=true;e.exitNear=true;e.keep=true;const d2=makePed(e.x,e.y,gg,{car:e,state:'drive',wp:'mp',keep:true,mFoe:true,target:Game.player});World.peds.push(d2);e.driver=d2;m.ents.push(e,d2)}},
    check:()=>truck.dead,onTime(){return false}}]}},
 taxi(g,lvl){const a=anyBlock(),b=anyBlock([a]);if(!a||!b)return null;const A=walkSpot(a),B=walkSpot(b);let pax;const who=pick(FIRSTNAMES);
  return{title:'Fahrdienst',brief:`${who} braucht eine Fahrt von ${a.name} nach ${b.name}. Ohne Fragen.`,reward:PREIS.auftrag.fahrdienst,steps:[
   {say:`Hol ${who} mit einem Auto ab, ${a.name}.`,at:()=>pax,enter(m){pax=spawnPed(A.x,A.y,NONE,{state:'guard',speed:1});pax.tx=A.x;pax.ty=A.y;mEnt(m,pax,false)},check:()=>{if(pax.dead)return who+' ist tot.';return !!(Game.car&&nearP(pax,2.4)&&stopped())}},
   {say:`Fahr ${who} nach ${b.name}.`,at:B,time:dist(A,B)/5+20,enter(m){m.keepTimer=true;pax.car=Game.car;Game.car.pass.push(pax);Snd.play('door')},check:()=>{if(!Game.car||pax.car!==Game.car)return who+' ist weg.';return nearP(B,2.6)&&stopped()}},
   {say:'Danke für die Fahrt!',at:B,enter(m){m.keepTimer=false;m.timer=null;const c=pax.car;if(c)c.pass=c.pass.filter(q=>q!==pax);pax.car=null;pax.x=c?c.x:B.x;pax.y=c?c.y:B.y;pax.state='wander';pax.tx=pax.x;pax.ty=pax.y},check:()=>true}]}},
 rennen(g,lvl){const cl=World.blocks.list.filter(b=>b.claim);if(cl.length<5)return null;const pts=[];let cur=pick(cl);for(let i=0;i<5;i++){const nx=cl.filter(b=>!pts.some(p=>p.b===b)&&b!==cur).sort((p,q)=>abs(hypot(p.cx-cur.cx,p.cy-cur.cy)-20)-abs(hypot(q.cx-cur.cx,q.cy-cur.cy)-20))[irnd(0,1)];if(!nx)break;const s=roadSpot(nx);pts.push({x:s.x,y:s.y,b:nx});cur=nx}
  let total=0;for(let i=1;i<pts.length;i++)total+=dist(pts[i],pts[i-1]);
  return{title:'Straßenrennen',brief:`Stadtmeisterschaft. ${pts.length} Punkte, kein Pardon. Nimm was Schnelles.`,reward:PREIS.auftrag.rennen,steps:[{say:'Zum Startpunkt!',at:pts[0],check:()=>!!Game.car&&nearP(pts[0],3.4)},...pts.slice(1).map((p,i)=>({say:`Punkt ${i+2} von ${pts.length}: ${p.b.name}`,at:p,time:i===0?total/(7.6+lvl)+12:undefined,enter(m){m.keepTimer=true},check:()=>nearP(p,3.4)}))]}},
 tags(g,lvl){const r=blocksOf(RIVAL[g]);if(r.length<2)return null;const bs=r.slice().sort(()=>random()-.5).slice(0,min(3,r.length));const ss=bs.map(b=>b.tag);
  const t=ss.reduce((a,s,i)=>a+(i?dist(s,ss[i-1]):40),0)/5.5+22;
  return{title:'Crossing',brief:`Fahr zu ${bs.length} Tags der ${GANGS[RIVAL[g]].short} und cross sie. Die sollen sich ärgern.`,reward:PREIS.auftrag.crossing,enemy:RIVAL[g],steps:ss.map((s,i)=>({say:`Cross den Tag in ${bs[i].name}.`,at:s,time:i?undefined:t,enter(m){m.keepTimer=true},check:()=>{if(nearP(s,1.8)){Snd.play('tag');Fx.confetti(s.x,s.y,12);return true}return false}}))}},
 schutz(g,lvl,ph){const P={x:ph.x,y:ph.y};let t=30+lvl*10,wave=1;
  return{title:'Stellung halten',brief:`Die ${GANGS[RIVAL[g]].short} wollen meine Telefonleitung kappen. Halte hier ${t} Sekunden aus.`,reward:PREIS.auftrag.halten,enemy:RIVAL[g],steps:[
   {say:'Bleib am Telefon und halte durch!',at:P,enter(m){m.next=1},check:(m,dt)=>{t-=dt;m.next-=dt;Hud.note(`Halte noch ${ceil(t)} Sekunden durch!`);if(m.next<=0&&wave<=3+lvl){m.next=9;wave++;for(let i=0;i<2+lvl;i++){const a=rnd(TAU),x=P.x+cos(a)*12,y=P.y+sin(a)*12;if(World.L.inb(floor(x),floor(y))&&roamT(tileAt(x,y))){const q=spawnGang(RIVAL[g],x,y,lvl);q.state='fight';q.target=Game.player;q.keep=true;q.mFoe=true;m.ents.push(q)}}}if(!nearP(P,16))return'Du bist abgehauen.';return t<=0}}]}}
};
