/* Buslinie (V56): ein Bus fährt eine feste Runde über alle Haltestellen, hält dort kurz; man wartet, steigt ein, fährt mit und steigt an einer Haltestelle wieder aus */
const Bus={list:[],order:[],wait:null,ride:null,t:0,
 reset(){this.list=[];this.order=[];this.wait=null;this.ride=null;this.t=0},
 ok(){return !Net.client&&Game.busStops.length>=2&&!!World.lanes},
 /* Runde: nächste-Nachbar-Tour durch alle Haltestellen */
 plan(){const S=Game.busStops.slice();if(S.length<2)return[];const o=[S.shift()];while(S.length){const l=o[o.length-1];let bi=0,bd=1e9;S.forEach((s,i)=>{const d=hypot(s.x-l.x,s.y-l.y);if(d<bd){bd=d;bi=i}});o.push(S.splice(bi,1)[0])}return o},
 start(){if(!this.ok())return;this.order=this.plan();const n=this.order.length<4?1:2;
  for(let k=0;k<n;k++){const i=floor(k*this.order.length/n),st=this.order[i],q=Taxi.snap(st.x,st.y),nd=laneNear(q.x,q.y,0,6);if(!nd)continue;
   const c=spawnCar('bus',nd.p.x,nd.p.y,nodeAngle(nd));const dr=makePed(c.x,c.y,NONE,{car:c,state:'drive'});dr.id=NID++;dr.keep=true;World.peds.push(dr);c.driver=dr;c.keep=true;c.bus={i:i-1,dwell:0,line:'9'};
   this.list.push(c);this.goNext(c)}},
 goNext(c){const B=c.bus;B.i=(B.i+1+this.order.length)%this.order.length;const st=this.order[B.i],q=Taxi.snap(st.x,st.y);Taxi.send(c,q.x,q.y,2.2,null,4.4);c.taxi.stop=false;c.taxi.fast=true;c.taxi.bus=true},
 stopOf(c){return this.order[c.bus.i]},
 atStop(c){return c.bus&&c.taxi&&c.taxi.stop&&!c.dead},
 /* Haltestelle in Reichweite des Spielers */
 near(p){for(const b of Game.busStops)if(hypot(b.x-p.x,b.y-p.y)<2.2)return b;return null},
 prompt(p,k){if(this.ride)return null;const b=this.near(p);if(!b)return null;if(this.wait===b){const c=this.busHere(b);return c?`${k}: Einsteigen · Linie ${c.bus.line} · ${fmt(PREIS.bus)}`:`Warten auf den Bus …`}return `${k}: Auf den Bus warten (${fmt(PREIS.bus)})`},
 busHere(b){for(const c of this.list)if(this.atStop(c)&&this.stopOf(c)===b&&hypot(c.x-b.x,c.y-b.y)<7)return c;return null},
 /* E an der Haltestelle: warten bzw. einsteigen */
 action(p){if(this.ride||Game.car)return false;const b=this.near(p);if(!b)return false;
  if(!this.list.length)this.start();if(!this.list.length){Game.say('Hier fährt kein Bus.');return true}
  const c=this.busHere(b);if(c){this.board(c,b);return true}
  if(this.wait!==b){this.wait=b;const nb=this.nextFor(b);Game.say(nb?`Linie 9 kommt, noch etwa ${round(nb)} m.`:'Linie 9 kommt.')}
  return true},
 /* Entfernung des nächsten Busses, der diese Haltestelle als Nächstes anfährt (grob) */
 nextFor(b){let bd=1e9;for(const c of this.list){if(c.dead)continue;const d=hypot(c.x-b.x,c.y-b.y);if(d<bd)bd=d}return bd<1e9?bd:0},
 board(c,b){const p=Game.player;if(Game.money<PREIS.bus){Game.say('Dafür reicht die Kohle nicht.');return}
  Game.money=PREIS.r(Game.money-PREIS.bus);Snd.play('cash',.5);Hud.dirty=true;
  p.car=c;Game.car=c;Game.seat='pass';c.pass.push(p);Snd.play('door');this.wait=null;this.ride={c,off:false,from:b};c.bus.dwell=max(c.bus.dwell,1.2);Game.say('Eingestiegen. E: an der nächsten Haltestelle aussteigen.')},
 /* E im Bus: an der Haltestelle sofort raus, unterwegs Halt wünschen */
 onE(){const R=this.ride;if(!R||Game.car!==R.c)return false;const c=R.c;
  if(this.atStop(c)){this.leave();return true}
  R.off=!R.off;Game.say(R.off?'Halt gewünscht – an der nächsten Haltestelle geht\'s raus.':'Du bleibst sitzen.');Snd.play('pick',.4);return true},
 leave(){const R=this.ride;if(!R)return;const c=R.c,st=this.stopOf(c);this.ride=null;if(Game.car===c&&Game.seat==='pass')Game.exitCar();
  const p=Game.player;if(p&&st&&hypot(c.x-st.x,c.y-st.y)<8){p.x=st.x;p.y=st.y+.6;p.vx=p.vy=0}Game.say(`Haltestelle ${st?st.name:''}.`);$('#hTaxi').hidden=true},
 ff(){return !!((this.ride||this.wait)&&(this.ffOn||Input.down('ShiftLeft')||Input.down('ShiftRight')))},
 step(dt){if(!this.ok()){return}
  if(!this.list.length&&(this.t+=dt)>2){this.t=0;this.start()}
  for(let i=this.list.length-1;i>=0;i--){const c=this.list[i];
   if(c.dead||!c.driver||c.driver.dead||c.driver.isPlayer){if(this.ride&&this.ride.c===c){if(Game.car===c)Game.exitCar();this.ride=null;Game.say('Der Bus fährt nicht mehr.')}this.list.splice(i,1);continue}
   const B=c.bus;if(!c.taxi){this.goNext(c);continue}
   if(c.taxi.stop){B.dwell+=dt;const R=this.ride;
    /* Fahrgast will hier raus */
    if(R&&R.c===c&&R.off&&B.dwell>.6)this.leave();
    /* Wartender steigt ein, wenn er da ist */
    if(this.wait&&this.stopOf(c)===this.wait&&!Game.car){const p=Game.player;if(hypot(p.x-c.x,p.y-c.y)<4.5&&B.dwell>.8)this.board(c,this.wait)}
    if(B.dwell>(this.wait&&this.stopOf(c)===this.wait?9:4)){B.dwell=0;this.goNext(c)}}
   else{if(c.taxi.pick)c.taxi.pick=false;
    /* hängt fest: Abkürzung wie beim Taxi */
    const g=c.taxi.goal,d=hypot(g.x-c.x,g.y-c.y);if(B.best===undefined||d<B.best-2){B.best=d;B.prog=World.t}
    if(World.t-(B.prog||0)>25){const n=laneNear(g.x,g.y,0,4);if(n){c.x=n.p.x;c.y=n.p.y;c.a=nodeAngle(n);c.vx=c.vy=0;c.node=n;c.path=[];if(Game.car===c)Render.snap&&Render.snap()}B.prog=World.t;B.best=undefined}}}
  /* Wartender läuft weg */
  if(this.wait&&(Game.car||hypot(Game.player.x-this.wait.x,Game.player.y-this.wait.y)>6))this.wait=null;
  if(this.ride&&Game.car!==this.ride.c){this.ride=null;$('#hTaxi').hidden=true}
  this.hud()},
 hud(){if(Taxi.ride)return;const e=$('#hTaxi');if(!e)return;let t='';
  if(this.ride){const c=this.ride.c,st=this.stopOf(c),d=round(hypot(st.x-c.x,st.y-c.y));t=`Linie ${c.bus.line} → ${st.name} · ${d} m · ${this.ride.off?'Halt gewünscht':(Input.touch?'Aktion':'E')+': aussteigen'} · ${this.ff()?'>> schneller':(Input.touch?'tippen: schneller':'Umschalt: schneller')}`}
  else if(this.wait){const nb=this.nextFor(this.wait);t=`Haltestelle ${this.wait.name} · Linie 9 kommt${nb?' · '+round(nb)+' m':''} · ${Input.touch?'tippen: vorspulen':'Umschalt: vorspulen'}`}
  else{if(!e.hidden&&e.dataset.bus){e.hidden=true;e.dataset.bus=''}return}
  e.dataset.bus='1';if(e.textContent!==t)e.textContent=t;e.hidden=false;if(!e.onclick)e.onclick=()=>{this.ffOn=!this.ffOn}},
 /* Karte: Haltestellen mit Linie */
 pickMap(b){return{n:'Haltestelle '+b.name,s:'Linie 9 · Bus kommt vorbei, E zum Warten'}}};
