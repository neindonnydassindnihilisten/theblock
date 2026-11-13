/* Spielablauf: Steuerung, Fahndung, Respekt, Reviere, Fundstücke */
const PICKS={
 heal:{name:'Pflaster',sign:'+'},flasche:{name:'Pfandflasche',sign:'∪'},tape:{name:'Kassette',sign:'K'},platte:{name:'Schallplatte',sign:'LP'},cd:{name:'CD',sign:'CD'},gitarre:{name:'Gitarre',wp:'gitarre',sign:'♪'},armor:{name:'Bomberjacke',sign:'▣'},geld:{name:'Kohle',sign:'€'},zettel:{name:'Kautionsschein',sign:'K'},
 pistole:{name:'Knarre',wp:'pistole',sign:'P'},ammo:{name:'Munition',sign:'≡'},cash:{name:'Kohle',sign:'€'},
 rausch:{name:'Bomber-Rausch',sign:'!!'},leben:{name:'Extraleben',sign:'♥'},zucker:{name:'Koffeinschock',sign:'C'},roller:{name:'Goldkette',sign:'G'},dose:{name:'Sprühdosen',sign:'D'},
 mp:{name:'Uzi',wp:'mp',sign:'U'},flinte:{name:'Schrotflinte',wp:'flinte',sign:'S'},granate:{name:'Granaten',wp:'granate',sign:'o'},tinte:{name:'Mollis',wp:'tinte',sign:'m'},flamme:{name:'Sprühflamme',wp:'flamme',sign:'F'},rakete:{name:'Bazooka',wp:'rakete',sign:'B'},blitz:{name:'Starkstrom',wp:'blitz',sign:'⚡'}};
const SHOPS={bude:{name:'Kiosk',hint:'Kippen, Schnaps, Zeitung',col:'#e0b020'},waffen:{name:'Hehler',hint:'Waffen kaufen',col:'#2a78d6'},lack:{name:'Lackierer',hint:'Fahndung weg',col:'#c94f7c'},presse:{name:'Schrottpresse',hint:'Auto verkaufen',col:'#6d6d70'},kopier:{name:'Mixtape-Laden',hint:'Spiel speichern',col:'#1f9d5a'},klinik:{name:'Klinik',hint:'Heilen',col:'#d12f2b'},wache:{name:'Wache',hint:'Knast',col:'#26262a'},bombe:{name:'Bastler',hint:'Autobombe',col:'#ef8a17'},autos:{name:'Autohändler',hint:'Autos kaufen, Garage',col:'#0f8f8a'},baumarkt:{name:'Baumarkt',hint:'Werkzeug für Jobs',col:'#e07a1f'},tuner:{name:'Werkstatt',hint:'Auto tunen',col:'#7a3fd1'}};
const Game={
 player:null,car:null,seat:null,sitting:null,stam:1,running_:false,clock:8.5,myTeam:CREW,t:0,money:0,lives:6,heat:0,wanted:0,respect:[0,0,0],inv:{},wp:'faust',attract:true,running:false,paused:true,density:1,
 sugar:0,shield:0,zettel:0,war:null,raid:null,tagging:null,frenzy:null,dying:0,popT:0,fieldT:0,nextRaid:90,incomeT:30,ambT:120,arrestT:0,seenT:0,curBlock:null,
 phones:[],shops:[],busStops:[],picksL:[],pings:[],papers:[],cityKey:false,tagsDone:0,hefte:0,hefteAll:0,kills:0,test:false,stats:{},won:false,followers:0,lastLoud:0,hurtFlash:0,
 focus(){return this.car||this.player||this.cam||{x:World.L.w/2,y:World.L.h/2}},
 views(){const v=Render.view,L=[{cx:v.cx,cy:v.cy,hw:v.hw,hh:v.hh}];if(Net.host)for(const r of Net.remotes)if(r.view)L.push(r.view);return L},
 teams(){const S=new Set([this.myTeam]);if(Net.host)for(const r of Net.remotes)S.add(r.team);return S},
 spawnFor(team){const L=World.L;if(team>=0&&team<3){const own=this.ownedBy(team);if(own.length){const b=own.reduce((a,c)=>hypot(c.cx-L.spawn.x,c.cy-L.spawn.y)<hypot(a.cx-L.spawn.x,a.cy-L.spawn.y)?c:a);const q=walkSpot(b);return{x:q.x,y:q.y}}}return{x:L.spawn.x+rnd(-1,1),y:L.spawn.y+rnd(-1,1)}},
 reset(){Scenes.reset();Taxi.reset();Bus.reset();Leben.reset();Jobs.reset();Heist.reset();Garage.reset();Object.assign(this,{ruf:0,garage:[],werkzeug:{},tt:{ka:0,lp:0,cd:0},lose:0,seat:null,sitting:null,jump:null,pings:[],papers:[],cityKey:false,tears:0,kippe:0,stam:1,running_:false,myTeam:CREW,way:null,swim:0,paint:100,spraying:false,cyphers:[],turbo:.5,drift:0,driftGap:0,jack:null,slowT:0,turboSnd:false,hangouts:[],tipI:0,noTips:false,conga:null,streak:0,lastKill:-9,car:null,t:0,money:PREIS.start,lives:3,mult:1,heat:0,wanted:0,respect:[0,0,0],inv:{faust:1},wp:'faust',sugar:0,shield:0,zettel:0,war:null,raid:null,tagging:null,frenzy:null,dying:0,arrestT:0,seenT:0,curBlock:null,curDist:undefined,kills:0,won:false,nextRaid:150,incomeT:30,ambT:130,hefte:0,hurtFlash:0,stats:{m:0,blocks:0}});M.cur=null},
 /* Läden ohne Hauswand in der Nähe bekommen ein kleines Ladenhäuschen (ein Feld, ein Stockwerk) hinter dem Ladenfeld, auf der Seite weg von der Straße.
    Die gezeichnete Front zeigt dann aufs Feld (FPSHOP in 72-fp.js). Läuft vor World.setLevel, für alle gleich (auch im Mehrspieler), und nur einmal je Level. */
 shopHuts(L){if(L._huts)return;L._huts=true;const S=L.obj.filter(o=>o.k==='shop'&&typeof LADEN_K!=='undefined'&&LADEN_K.includes(o.s));
  const busy=(x,y,me)=>L.obj.some(o=>o!==me&&o.k!=='pick'&&abs(o.x-x)<=1&&abs(o.y-y)<=1),soft=t=>t===T.WALK||t===T.HOF||t===T.GRASS||t===T.PAPER||t===T.SAND;
  for(const o of S){let near=false;for(const[dx,dy]of DIRS)for(let r=1;r<=3&&!near;r++)if(L.get(o.x+dx*r,o.y+dy*r)===T.BUILD)near=true;if(near)continue;
   let best=null;for(const[dx,dy]of DIRS){const x=o.x+dx*2,y=o.y+dy*2,t1=L.get(o.x+dx,o.y+dy);if(!soft(L.get(x,y))||!(soft(t1)||t1===T.FENCE)||busy(x,y,o))continue;
    /* nicht mitten in einen Weg: auf mindestens einer Seite bleibt Platz (die andere darf ein Haus sein, dann klebt das Häuschen dran) */
    const sa=L.get(x+dy,y+dx),sb=L.get(x-dy,y-dx);if(!soft(sa)&&!soft(sb))continue;
    let sc=0;for(let r=1;r<=5;r++)if(isRoadT(L.get(o.x-dx*r,o.y-dy*r)))sc+=6-r;if(!best||sc>best.sc)best={x,y,sc}}
   if(!best)continue;let st=0,bd=99;for(let b=-10;b<=10;b++)for(let a=-10;a<=10;a++){if(L.get(best.x+a,best.y+b)!==T.BUILD)continue;const d=abs(a)+abs(b);if(d<bd){bd=d;st=L.st[(best.y+b)*L.w+best.x+a]}}
   if(st===6||st===7||st===11)st=0;L.set(best.x,best.y,T.BUILD,1,st)}},
 load(L){
  this.shopHuts(L);World.setLevel(L);Render.onLevel();
  this.phones=[];this.shops=[];this.busStops=[];this.picksL=[];this.hefteAll=0;this.hangouts=[];
  for(const b of World.blocks.list){if(!b.claim)continue;this.hangouts.push({x:b.tag.x,y:b.tag.y,b,active:false,mem:[],cool:0,o:b.owner});
   if(b.tiles.length>190){const q=walkSpot(b);if(dist(q,b.tag)>9)this.hangouts.push({x:q.x,y:q.y,b,active:false,mem:[],cool:0,o:b.owner})}}
  this.cyphers=[];{const R=RNG(L.w+L.h*3),free=(x,y)=>{for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(!walkableT(L.get(x+a,y+b)))return false;return true};
   for(let i=0;i<500&&this.cyphers.length<14;i++){const x=2+floor(R()*(L.w-4)),y=2+floor(R()*(L.h-4));if(free(x,y)&&!this.cyphers.some(c=>hypot(c.x-x,c.y-y)<24))this.cyphers.push({x:x+.5,y:y+.5,active:false,mem:[]})}}
  for(const o of L.obj){
   if(o.k==='phone')this.phones.push({x:o.x+.5,y:o.y+.5,g:o.g|0,lvl:o.lvl|0,ring:rnd(4),done:0});
   else if(o.k==='shop')this.shops.push({x:o.x+.5,y:o.y+.5,s:o.s,n:o.n|0,ax:o.ax||0,ay:o.ay||0});
   else if(o.k==='bus')this.busStops.push({x:o.x+.5,y:o.y+.5,name:''});
   else if(o.k==='halle'){}   /* Lagerhallen sammelt Indoor.collect ein */
   else if(o.k==='pick')this.picksL.push({x:o.x+.5,y:o.y+.5,p:o.p==='kombi'?'geld':o.p,t:0,fromLevel:!L.dist});
   else if(o.k==='heft'){this.picksL.push({x:o.x+.5,y:o.y+.5,p:'heft',t:0});this.hefteAll++}
   else if(o.k==='car'&&CARS[o.c]){const c=spawnCar(o.c,o.x+.5,o.y+.5,o.a||0);c.keep=false;c.parked=true}}},
 startAttract(L){this.reset();this.load(L);this.attract=true;this.player=null;this.cam={x:L.spawn.x,y:L.spawn.y,vx:0,vy:0};this.running=true;this.paused=false;this.test=false;Render.snap();Render.prebake();populate(true)},
 start(L,opt={}){
  this.reset();this.load(L);this.attract=false;this.test=!!opt.test;
  if(opt.save)this.applySave(opt.save);
  this.myTeam=opt.team??CREW;Theme.apply(this.myTeam);const at=Net.on?this.spawnFor(this.myTeam):L.spawn;
  const p=spawnPed(at.x,at.y,this.myTeam,{state:'player',hp:100,maxhp:100,speed:3.6});p.color='#26262a';p.keep=true;p.isPlayer=true;p.name=Net.on?Net.name:'';this.player=p;p.fig=Style.look;Style.look.back='tag';if(Style.look.kit)KIT.apply(Style.look);else if(!Style.look.img&&FIGIMG_SRC.crew_a)Style.look.img='crew_a';if(!Style.look.capTxt)Style.look.capTxt=(Tag.name||'').toUpperCase().slice(0,6);
  if(Net.client){World.cars=[];World.peds=[p];this.picksL.forEach(k=>{if(k.ttl!==undefined)k.ttl=0})}
  this.inv={faust:1,pistole:24};this.wp='pistole';
  if(opt.save){const v=opt.save.inv;this.inv=v&&v.faust?{...v}:{faust:1};this.wp=this.inv[opt.save.wp]?opt.save.wp:'faust';this.noTips=true}if(Net.on)this.noTips=true;
  this.cam=null;this.running=true;this.paused=false;this.levelId=opt.id||'stadt';
  this.scatterPfand();Street.init();Street.thinPfand();Indoor.collect(World.L);Street.ordnen();Rennen.init();
  /* Haltestellen bekommen den Namen ihres Viertels */
  for(const b of this.busStops){const L2=World.L,i=World.blocks.of[floor(b.y)*L2.w+floor(b.x)];
   b.name=i>=0&&World.blocks.list[i]?World.blocks.list[i].name:'Haltestelle'}
  Render.snap();Render.prebake();if(!Net.client)populate(true);
  Hud.show();Hud.dirty=true;Snd.init();
  if(!opt.save&&!Net.on)UI.intro(L);},
 /* Leergut liegt da, wo getrunken wird: Gehwege, Hinterhoefe, Gruenstreifen */
 /* Tritt gegen Tonnen und Container: es scheppert und Kassetten fallen heraus */
 kickProps(x,y,ang){
  const P=World.props;if(!P)return false;
  const cx=floor(x)>>3,cy=floor(y)>>3;let hit=null,bd=1.25;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const arr=P.cells.get((cy+b)*512+cx+a);if(!arr)continue;
   for(const q of arr){if(q.dead||!(['bin','tonne','container','saecke','muell','kubel'].includes(q.k)||WUEHL.includes(q.k)))continue;
    const d=hypot(q.x-x,q.y-y);if(d>bd)continue;
    if(abs(angDiff(ang,atan2(q.y-y,q.x-x)))>1)continue;
    bd=d;hit=q}}
  if(!hit)return false;
  hit.kick=.45;
  /* was drinsteckt (Street.ordnen), fällt beim Treten raus */
  if(WUEHL.includes(hit.k)&&Street.wuehlFrei(hit)&&!Net.client)Street.wuehl(hit,this.player,true);
  if(!['bin','tonne','container','saecke','muell','kubel'].includes(hit.k)){Snd.play('crash',.25);return true}
  hit.loot=(hit.loot||0)+1;
  Snd.play('crash',hit.k==='container'?.45:.3);
  for(let i=0;i<7;i++)Fx.add({k:'dot',x:hit.x,y:hit.y,vx:rnd(-2.4,2.4),vy:rnd(-2.6,.4),t:.5,max:.5,c:pick(['#e8e2cf','#b9b2a0','#8a8a8a']),s:rnd(.04,.08)});
  const cap=hit.k==='container'?5:hit.k==='tonne'?3:2;
  if(hit.loot>cap){if(hit.loot===cap+1)Game.say('Da ist nichts mehr drin.');return true}
  const n=1+floor(random()*2);
  for(let i=0;i<n;i++){const a=ang+rnd(-.8,.8),d=.6+random()*.5;
   const kind=random()<.08?'platte':'tape';
   this.drop(hit.x+cos(a)*d,hit.y+sin(a)*d,kind,1)}
  return true},
 /* V57, Entscheidung des Projektinhabers „alles raus": im Kiez wird nichts mehr gestreut. Vorher lagen
    618 Flaschen, Kassetten, Platten und CDs herum, 187 davon in Hausgrundrissen – gestreut wurde nach
    Kästchen, die Häuser stehen aber nach Polygon. Das Pfand-Geschäft beim Schläfer bleibt im Code,
    es findet nur nichts mehr. Wieder anschalten: die nächste Zeile löschen. */
 scatterPfand(){if(World.L&&World.L.kiez)return;const L=World.L,r=RNG(L.w*131+L.h*17+7);
  const put=(x,y,amt)=>this.picksL.push({x,y,p:'flasche',t:0,amt});
  /* Ueber die ganze Karte verteilt, kein Abbruch nach den ersten Reihen */
  for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++){
   const t=L.get(x,y);if(t!==T.WALK&&t!==T.HOF&&t!==T.GRASS&&!isRoadT(t))continue;
   const p=t===T.HOF?.055:t===T.WALK?.016:t===T.GRASS?.008:.004;
   if(r()<p){put(x+.5+(r()-.5)*.6,y+.5+(r()-.5)*.6,r()<.25?2:1);continue}
   /* Tontraeger: Kassetten regelmaessig, Platten selten, CDs fast nie */
   const q=r(),pt=t===T.HOF?.02:t===T.WALK?.007:t===T.GRASS?.003:.002;
   if(q<pt)this.picksL.push({x:x+.5+(r()-.5)*.6,y:y+.5+(r()-.5)*.6,p:'tape',t:0,amt:1});
   else if(q<pt*1.22)this.picksL.push({x:x+.5+(r()-.5)*.6,y:y+.5+(r()-.5)*.6,p:'platte',t:0,amt:1});
   else if(q<pt*1.28)this.picksL.push({x:x+.5+(r()-.5)*.6,y:y+.5+(r()-.5)*.6,p:'cd',t:0,amt:1})}
  /* Dort, wo getrunken wird, steht gleich eine kleine Sammlung */
  const P=World.props;
  if(P)for(const q of P.all){
   if(!['container','tonne','feuertonne','bench','sofa','haltestelle','saecke','imbiss'].includes(q.k))continue;
   if(r()>.45)continue;
   const n=1+floor(r()*3);
   for(let k=0;k<n;k++){const a=r()*TAU,d=.35+r()*.5;put(q.x+cos(a)*d,q.y+sin(a)*d,r()<.3?2:1)}}},
 /* Pfand beim Schläfer: raus am 10.11. auf Wunsch des Projektinhabers (obskure Mechanik).
    Der Schläfer sitzt weiter auf der Bank, er nimmt nur nichts mehr entgegen. */
 pennerNear(){return null},
 givePfand(){},
 benchNear(x,y,rad=1.25){const P=World.props;if(!P)return null;let best=null,bd=rad;
  const cx=floor(x)>>3,cy=floor(y)>>3;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const arr=P.cells.get((cy+b)*512+cx+a);if(!arr)continue;
   for(const q of arr){if(q.dead||q.k!=='bench'||q.sleep||(q.busy&&World.t-(q.busyT||0)<1))continue;const d=hypot(q.x-x,q.y-y);if(d<bd){bd=d;best=q}}}
  return best},
 sitDown(q){const p=this.player;this.sitting=q;p.x=q.x;p.y=q.y;p.a=q.a+PI/2;p.vx=p.vy=0;
  Snd.play('door',.4);Game.say('Kurz durchatmen.');Hud.dirty=true},
 standUp(){if(!this.sitting)return;const q=this.sitting;this.sitting=null;
  const p=this.player;if(p){p.x=q.x+cos(q.a+PI/2)*.55;p.y=q.y+sin(q.a+PI/2)*.55}Hud.dirty=true},
 /* Markierung setzen: alle in der Runde sehen sie auf der Karte und am Bildrand */
 addPing(x,y,team,name){
  const L=World.L;if(!L)return;
  x=clamp(x,0,L.w);y=clamp(y,0,L.h);
  this.pings=this.pings.filter(p=>p.team!==team);
  this.pings.push({x,y,t:PING_LIFE,team,name:name||''});
  if(this.pings.length>6)this.pings.shift();
  Snd.play('pick',.55)},
 ping(){
  const p=this.player;if(!p)return;
  const host=Net.on&&Net.host;
  let x=p.x,y=p.y;
  if(FP.active()){x=p.x+cos(FP.yaw)*8;y=p.y+sin(FP.yaw)*8}
  else if(Input.mouseAge<3&&!Input.touch){const m=Render.toWorld(Input.mx,Input.my);x=m.x;y=m.y}
  else if(Game.way){x=Game.way.x;y=Game.way.y}
  this.addPing(x,y,this.myTeam,Net.on?Net.name:'');
  if(Net.on){if(host)Net.ev('g',x,y,this.myTeam);else{const v=round(x*4)*4096+round(y*4);Net.act('g',v)}}},
 rideBus(stop){
  const p=this.player;if(!p)return;
  if(this.car)this.exitCar();
  const c=$('#curtain');if(c){c.hidden=false;c.querySelector('b').textContent='Linie 9'}
  Snd.play('door');
  setTimeout(()=>{
   p.x=stop.x;p.y=stop.y+.8;p.vx=p.vy=0;this.way=null;
   World.cars=World.cars.filter(k=>k===this.car);World.peds=World.peds.filter(q=>q===p||q.keep);
   Render.snap();Render.prebake();populate(true);
   if(c)c.hidden=true;
   Hud.mapDirty=true;Hud.dirty=true;Game.say('Angekommen: '+stop.name)},900)},
 stepPings(dt){const P=this.pings;for(let i=P.length-1;i>=0;i--){P[i].t-=dt;if(P[i].t<=0)P.splice(i,1)}},
 /* Zeitung kaufen. Der „Schlüssel der Stadt" beim zehnten Blatt ist am 10.11. rausgeflogen
    (obskure Mechanik ohne Wirkung); die Zeitungen selbst bleiben als Sammlung. */
 buyPaper(i){
  if(this.papers.includes(i))return;
  this.papers.push(i);Hud.dirty=true;Snd.play('pick');
  Game.say(`${ZEITUNGEN[i]} gekauft · ${this.papers.length} von 10`)},
 isArmed(){return this.wp!=='faust'&&this.inv[this.wp]>0},
 /* --- Steuerung --- */
 control(dt){
  const I=Input,p=this.player;if(!p||this.dying>0||p.dead)return;
  if(UI.modalOpen){if(this.car&&this.seat!=='pass'){this.car.thr=0;this.car.hb=true}return}
  if(this.jack){this.stepJack(dt);return}
  if(p.throwT>0)p.throwT-=dt;

  if(I.took('KeyB')&&this.car)UI.nextRadio();
  const driving=this.car&&this.seat!=='pass';
  if(driving){const c=this.car;for(const[k,g]of[['KeyR','R'],['Digit1',1],['Digit2',2],['Digit3',3]])if(I.took(k))this.shift(g)}
  if(I.took('KeyM'))UI.toggleMap();
  if(I.took('KeyT'))this.ping();
  /* Gitarre: Strassenmusik laeuft, solange sie in der Hand ist und man steht.
     Sie kommt zuerst dran, damit J, K, N, V beim Spielen Töne sind und nicht Taxi, Rauchen, Bündeln, Dose */
  if(this.wp==='gitarre'&&!this.car&&!Busk.on)Busk.start();
  if(Busk.on&&(this.wp!=='gitarre'||this.car))Busk.stop();
  if(Busk.on){for(const ch of BUSK_KEYS)if(I.took('Key'+ch))Busk.hit(ch)}
  Busk.step(dt);
  if(I.took('KeyJ')){if(!this.car)Taxi.hail();else if(this.seat==='drive')Jobs.toggle()}
  /* Waffenwechsel */
  const list=WEAPON_ORDER.filter(k=>this.inv[k]);
  let sw=0;if(I.took('KeyC'))sw=1;if(I.took('KeyY'))sw=-1;if(I.wheel){sw=sign(I.wheel);I.wheel=0}
  if(I.took('KeyQ')){UI.bagToggle();return}
  if(!Busk.on&&I.took('KeyI')){Street.menu();return}   /* Stoff nehmen (V54) */
  if(sw){const i=list.indexOf(this.wp);this.wp=list[(i+sw+list.length)%list.length];Hud.dirty=true;Hud.weaponPop()}
  for(let n=1;n<=9;n++)if(!(driving&&n<=3)&&I.took('Digit'+n)){const k=WEAPON_ORDER[n-1];if(this.inv[k]){this.wp=k;Hud.dirty=true;Hud.weaponPop()}}
  if(I.took('KeyG'))this.toggleCrew();
  /* V57: N (lose Scheine bündeln) ist frei geworden, das Minispiel gibt es nicht mehr. */
  if(I.took('KeyV')){const cs=Tausch.cans(),i=cs.indexOf(Tag.col);Tag.col=cs[(i+1)%cs.length];Hud.dirty=true;Snd.play('rattle',.5);Game.say('Neue Dose')}
  const act=I.took('KeyE','KeyF','Enter');
  const c=this.car;
  const firing=I.mdown||I.down('ControlLeft','ControlRight')||I.tfire||(!c&&I.down('Space'));
  let aim;
  if(c){
   if(this.seat!=='pass'){
   const gas=I.down('KeyW','ArrowUp')?1:0,brk=I.down('KeyS','ArrowDown')?1:0;
   if(I.stick.on){if(I.stick.y<-.2||(hypot(I.stick.x,I.stick.y)>.35&&I.stick.y<.45)){if(c.gear==='R'&&abs(c.vx)+abs(c.vy)<1)this.shift(1)}else if(I.stick.y>.45&&abs(c.vx)+abs(c.vy)<1.2&&c.gear!=='R')this.shift('R')}
   c.gear=c.gear||1;c.thr=c.gear==='R'?-gas:gas;c.brk=brk;
   let st=(I.down('KeyD','ArrowRight')?1:0)-(I.down('KeyA','ArrowLeft')?1:0);
   if(I.stick.on){st=clamp(I.stick.x*1.5,-1,1);const fw=I.stick.y<-.2?1:I.stick.y>.45?0:(hypot(I.stick.x,I.stick.y)>.35?.7:0),bk=I.stick.y>.45?1:0;c.thr=c.gear==='R'?-(fw||bk):fw;c.brk=c.gear==='R'?0:bk}
   c.steer+=(st-c.steer)*min(1,dt*12);
   c.hb=I.down('Space')||I.tbrake;
   if(I.took('KeyH'))Snd.play('horn',1);
   c.turbo=!!c.d.nitro&&(I.down('ShiftLeft','ShiftRight')||I.tturbo)&&this.turbo>.01&&c.thr>0&&c.gear!=='R';
   if(c.turbo){this.turbo=max(0,this.turbo-dt*.3);if(!this.turboSnd){this.turboSnd=true;Snd.play('turbo')}}else{this.turboSnd=false;this.turbo=min(1,this.turbo+dt*.012)}
   this.stepDrift(c,dt)}
   aim=c.a;if(FP.active())aim=FP.yaw;else if(I.mouseAge<3){const m=Render.toWorld(I.mx,I.my);aim=atan2(m.y-c.y,m.x-c.x)}
   else{const t=this.autoAim(c.x,c.y,c.a,8);if(t)aim=t}
   if(act){
    /* Am Tuningtreffen startet E das Rennen, sonst steigt man aus */
    const tr=Rennen.near(c.x,c.y);
    if(tr&&!Rennen.on){Rennen.start(tr);return}
    if(Bus.onE())return;
    this.exitCar();return}
  }else{
   let mx=(I.down('KeyD','ArrowRight')?1:0)-(I.down('KeyA','ArrowLeft')?1:0),my=(I.down('KeyS','ArrowDown')?1:0)-(I.down('KeyW','ArrowUp')?1:0);
   if(I.stick.on){mx=I.stick.x;my=I.stick.y;if(hypot(mx,my)<.2)mx=my=0}
   if(FP.active()){const q=FP.move(mx,my);mx=q[0];my=q[1]}   /* Ego-Sicht: vorwärts ist, wohin man schaut */
   const l=hypot(mx,my);
   if(this.sitting){/* Sitzen: aufstehen, sobald man sich bewegt, Puste kommt schneller zurueck */
    if(hypot(mx,my)>.01)this.standUp();
    else{p.x=this.sitting.x;p.y=this.sitting.y;p.vx=p.vy=0;this.stam=min(1,this.stam+dt*.45);
     if(p.hp<100)p.hp=min(100,p.hp+dt*1.2);
     if(I.mouseAge<3){const m=Render.toWorld(I.mx,I.my);p.a=atan2(m.y+.38-p.y,m.x-p.x)}
    }}
   /* Sprint auf Umschalt, mit Puste die sich wieder auffuellt */
   const wantRun=(I.down('ShiftLeft','ShiftRight')||I.trun)&&l>.01&&tileAt(p.x,p.y)!==T.WATER;
   const run=wantRun&&this.stam>.04;
   /* V57: die Kippe ändert die Ausdauer nicht mehr heimlich (Wunsch des Projektinhabers). */
   this.stam=clamp(this.stam+(run?-dt*.3:dt*(wantRun?0:.21)*Street.mul('stam')),0,1);
   if(run!==this.running_&&!Net.client){this.running_=run;Hud.dirty=true}
   const sp=3.7*(run?1.6:1)*(tileAt(p.x,p.y)===T.WATER?.62:1)*Street.mul('spd')*(Street.holding?.5:1)*(Heist.bag&&!(typeof Werkzeug!=='undefined'&&Werkzeug.has('tasche'))?.82:1);
   if(l>.01&&!this.sitting){const n=max(1,l);moveCircle(p,mx/n*sp*dt,my/n*sp*dt);p.walk+=dt*sp*4.2;if(I.mouseAge>=3)p.a=atan2(my,mx)}
   else moveCircle(p,0,0);   /* auch im Stehen auflösen: wer in einem Haus landet, wird hinausgeschoben */
   if(I.mouseAge<3){const m=Render.toWorld(I.mx,I.my);p.a=atan2(m.y+.38-p.y,m.x-p.x)}
   if(FP.active())p.a=FP.yaw;
   aim=p.a;if(I.mouseAge>=3){const t=this.autoAim(p.x,p.y,p.a,Input.touch?9:7.5,Input.touch);if(t!==null&&(!FP.active()||abs(angDiff(p.a,t))<.12)){aim=t;if(firing)p.a=t}}
   if(tileAt(p.x,p.y)===T.WATER){this.swim=(this.swim||0)+dt;if(this.swim>45&&!Net.client)this.hurt(dt*7,null,'water');Hud.prompt(this.swim>45?'Du gehst unter! Raus aus dem Wasser!':'Schwimmen: noch '+ceil(45-this.swim)+' s');this.hintT=.4}else if(this.swim>0)this.swim=max(0,this.swim-dt*6);
   if(act)this.action();
   this.pushPeds(p,dt);
   /* Freies Sprühen auf die Straße */
   const doSpray=(I.down('KeyX')||I.tspray)&&this.paint>0;   /* Rechtsklick gehoert jetzt dem Waffenrad */
   if(doSpray){let tx=p.x+cos(p.a)*1.5,ty=p.y+sin(p.a)*1.5;if(I.mouseAge<3&&!FP.active()){const m=Render.toWorld(I.mx,I.my);tx=m.x;ty=m.y;const d=hypot(tx-p.x,ty-p.y);if(d>4){tx=p.x+(tx-p.x)/d*4;ty=p.y+(ty-p.y)/d*4}p.a=atan2(ty-p.y,tx-p.x)}
    if(this.sx!==undefined){World.chunks.mark(tx,ty,{k:'spray',x2:this.sx,y2:this.sy,c:Tag.col,s:irnd(1,9999)});if(Net.on)Net.spray(this.sx,this.sy,tx,ty,Tag.col)}this.sx=tx;this.sy=ty;this.paint=max(0,this.paint-dt*5);this.spraying=true;Hud.dirty=true;Snd.spray(true);
    if(random()<.6)Fx.add({k:'dot',x:tx+rnd(-.2,.2),y:ty+rnd(-.2,.2),vx:0,vy:0,t:.25,max:.25,c:Tag.col,s:.05})}
   else if(this.spraying){this.spraying=false;this.sx=undefined;Snd.spray(false)}}
  if(Net.client)Net.aim=aim;
  /* Schießen */
  if(p.cd>0)p.cd-=dt;
  if(Net.client)Net.firing=firing;
  if(firing&&p.cd<=0){if(Net.client)Net.fq++;
   const w=WEAPONS[this.wp];
   let src=c?c:p;
   if(c&&c.d.gun){if(this.t>(c.nextGun||0)){c.nextGun=this.t+1.1;fireWeapon(p,'rakete',aim,c.x+cos(aim)*1.1,c.y+sin(aim)*1.1,p);const s=World.shots[World.shots.length-1];if(s)s.ownCar=c;this.loud(c)}}
   else if(w&&!(w.melee&&c)&&this.inv[this.wp]>0&&!(w.thrown&&c&&false)){
    const a=aim;
    fireWeapon(p,this.wp,a,src.x+cos(a)*(c?.65:.3),src.y+sin(a)*(c?.65:.3),p);
    if(c){const s=World.shots[World.shots.length-1];if(s)s.ownCar=c}
    p.cd=w.rate;p.flash=.06;
    if(w.melee)this.kickProps(p.x,p.y,a);
    if(w.thrown==='flasche'){p.throwT=.28;p.throwA=a}
    if(!w.melee){if(!(typeof Dev!=='undefined'&&Dev.infAmmo))this.inv[this.wp]--;Hud.dirty=true;this.loud(src);
     if(this.inv[this.wp]<=0){delete this.inv[this.wp];this.wp='faust';Game.say(w.thrown==='flasche'?'Keine Flaschen mehr. Weiter mit den Fäusten.':'Leer. Weiter mit den Fäusten.')}}
    else if(w.breaks){this.inv[this.wp]--;Hud.dirty=true;Snd.play('crash',.3);
     for(let i=0;i<5;i++)Fx.add({k:'dot',x:p.x+cos(a)*.7,y:p.y+sin(a)*.7,vx:cos(a)*3+rnd(-2,2),vy:sin(a)*3+rnd(-2,2),t:.5,max:.5,c:'#8cbea0',s:rnd(.04,.07)});
     if(this.inv[this.wp]<=0){delete this.inv[this.wp];this.wp='faust';Game.say('Flasche zerdeppert. Weiter mit den Fäusten.')}}}}
  /* Fundstücke & Ziele */
  const pos=c||p;
  if((this.hintT=(this.hintT||0)-dt)<=0){this.hintT=.2;Hud.prompt(this.promptText())}
  if(Net.client){if((this.hintT=(this.hintT||0)-dt)<=0){this.hintT=.2;Hud.prompt(this.promptText())}return}
  for(const k of this.picksL){if(k.t>0){k.t-=dt;continue}if(k.hid)continue;if(k.ttl!==undefined){if(k.ttl<=0)continue;k.ttl-=dt}
   const d=hypot(k.x-pos.x,k.y-pos.y),mag=['flasche','gitarre','tape','platte','cd'].includes(k.p)?(c?2.2:1.9):(c?.85:.6);
   if(d<mag){
    if(['flasche','gitarre','tape','platte','cd'].includes(k.p)&&d>(c?.9:.55)){ /* zieht sanft zum Spieler */
     const s=min(1,dt*7);k.x+=(pos.x-k.x)*s;k.y+=(pos.y-k.y)*s;continue}
    this.take(k)}}
  if((this.dropT=(this.dropT||0)-dt)<=0){this.dropT=.5;this.picksL=this.picksL.filter(k=>k.ttl===undefined||k.ttl>0)}
  this.shopPads(dt);
 },
 stepDrift(c,dt){
  const ca=cos(c.a),sa=sin(c.a),vf=c.vx*ca+c.vy*sa,vr=-c.vx*sa+c.vy*ca,sp=hypot(vf,vr),beta=abs(atan2(vr,max(.1,vf)));
  if(sp>5&&beta>.28&&c.z<.05&&vf>0){this.drift=(this.drift||0)+dt;this.driftGap=0;this.turbo=min(1,this.turbo+dt*.16)}
  /* V57: der heimliche Schub beim Schleudern ist raus (Wunsch des Projektinhabers). Der Turbo-Balken
     füllt sich weiter, aber das Auto bekommt keinen Stoß mehr und es steht nichts mehr auf dem Bild. */
  else if(this.drift>0){this.driftGap=(this.driftGap||0)+dt;if(this.driftGap>.22)this.drift=0}
  if(sp>9)for(const o of World.cars){if(o===c||o.sunk||o.dead)continue;const dx=o.x-c.x,dy=o.y-c.y;if(dx*dx+dy*dy>4)continue;const f=dx*ca+dy*sa,l=abs(-dx*sa+dy*ca);if(abs(f)<.5&&l>.5&&l<1.05&&this.t>(o.nm||0)&&hypot(c.vx-o.vx,c.vy-o.vy)>6){o.nm=this.t+3;Fx.text('Knapp!',o.x,o.y,'#26262a',.42);this.turbo=min(1,this.turbo+.07);Snd.play('whoosh',.6)}}},
 slowmo(t){if(!REDUCED)this.slowT=max(this.slowT||0,t)},
 autoAim(x,y,a,range,wide){let best=null,bd=1e9;
  for(const q of World.peds){if(q.dead||q.car||q===this.player)continue;if(q.team===this.myTeam)continue;if(q.team===NONE)continue;
   if(q.team===COP?this.wanted<1:!(q.warFoe||q.mFoe||hostile(q,this.player)))continue;
   const d=hypot(q.x-x,q.y-y);if(d>range)continue;const da=abs(angDiff(a,atan2(q.y-y,q.x-x)));if(da>(wide?1.6:.42))continue;const s=d+da*4;if(s<bd&&los(x,y,q.x,q.y)){bd=s;best=q}}
  return best?atan2(best.y-y,best.x-x):null},
 pushPeds(p,dt){for(const q of World.peds){if(q===p||q.dead||q.car)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy);if(d<.36&&d>.01){moveCircle(q,dx/d*(.36-d),dy/d*(.36-d))}}void dt},
 loud(o){this.lastLoud=this.t;
  for(const q of World.peds){if(q.dead||q.car||q===this.player)continue;const d=hypot(q.x-o.x,q.y-o.y);
   if(q.team===NONE&&d<9&&q.state!=='flee'&&random()<.5){q.state='flee';q.panic=rnd(3,6);q.from=this.player}
   if(q.team===COP&&d<11&&this.wanted<2&&los(q.x,q.y,o.x,o.y))this.crime(1.4,q)}},
 action(){
  const p=this.player;
  if(Bahn.gast||Bahn.wartet>=0){Bahn.aktion(p);return}
  let best=null,bd=1.35;
  for(const ph of this.phones){const d=dist(ph,p);if(d<bd){bd=d;best={k:'phone',o:ph}}}
  for(const s of this.shops){const d=dist(s,p);if(d<bd){bd=d;best={k:'shop',o:s}}}
  void 0;
  if(!best&&!this.car&&Bahn.aktion(p))return;
  if(this.sitting){this.standUp();return}
  if(this.car){const tr=Rennen.near(this.car.x,this.car.y);if(tr){Rennen.start(tr);return}}
  {const h=Indoor.near(p.x,p.y);   /* Tor gewinnt nur, wenn es näher ist als Laden oder Telefon */
   if(h&&(!best||hypot(h.door.x-p.x,h.door.y-p.y)<bd)){Indoor.enter(h);return}}
  if(Bus.action(p))return;
  if(!best&&Street.action(p))return;
  if(!best&&!Net.client){const q=Street.wuehlNear(p);if(q&&Street.wuehlFrei(q)){Street.wuehl(q,p);return}}
  if(Taxi.action(p))return;
  const b=this.curBlock;
  if(b&&b.tag&&b.owner!==this.myTeam&&dist(b.tag,p)<(best?min(1.5,bd):1.5)&&!this.tagging){this.useTag(b);return}
  const pe=this.pennerNear(p.x,p.y);
  if(pe&&!best&&(this.wp==='flasche'||(this.inv.flasche||0)>=3)){this.givePfand(pe);return}
  const bk=this.benchNear(p.x,p.y);if(bk&&!best){this.sitDown(bk);return}
  if(best){if(best.k==='phone'){if(Net.client)Game.say('Telefon-Aufträge gibt es nur beim Gastgeber.');else M.pickUp(best.o)}else UI.shop(best.o);return}
  /* einsteigen */
  let car=null,cd=1.85;
  for(const c of World.cars){if(c.dead||c.sunk||c.remove!==undefined)continue;const d=hypot(c.x-p.x,c.y-p.y);if(d<cd){cd=d;car=c}}
  if(car&&Net.client){Net.act('e',car.id);return}
  if(car)this.enterCar(car);else{const near=this.nearHint();if(!near&&this.atCurb(p)&&Taxi.hail())return;Game.say(near||'Hier gibt es nichts zu tun.')}},
 /* am Straßenrand? (dort kann man ein Taxi winken) */
 atCurb(p){const x=floor(p.x),y=floor(p.y);for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(isRoadT(World.L.get(x+a,y+b)))return true;return false},
 nearHint(){return null},
 shopNear(x,y,d){for(const q of this.shops)if(hypot(q.x-x,q.y-y)<d)return true;
  for(const q of this.phones)if(hypot(q.x-x,q.y-y)<d)return true;return false},
 promptText(){const p=this.player,k=Input.touch?'Aktion':'E';const hl=Indoor.near(p.x,p.y);
  if(hl&&!this.shopNear(p.x,p.y,hypot(hl.door.x-p.x,hl.door.y-p.y)))return `${k}: Lagerhalle betreten`;
  if(this.tagging)return 'Sprühe ...';
  if(this.car){const tr=Rennen.near(this.car.x,this.car.y);return tr?`${k}: Rennen starten · Einsatz ${fmt(RENN_EINSATZ)}`:null}
  if(this.sitting)return `${k}: Aufstehen`;
  {const bt=Bus.prompt(p,k);if(bt)return bt}
  {const bt=Bahn.prompt(p,k);if(bt&&(Bahn.gast||Bahn.wartet>=0||!this.shops.some(s=>dist(s,p)<1.35)))return bt}
  {const st=Street.prompt(p,k);if(st&&!this.shops.some(s=>dist(s,p)<1.35)&&!this.phones.some(s=>dist(s,p)<1.35))return st}
  const b=this.curBlock;if(b&&b.tag&&b.owner!==this.myTeam&&dist(b.tag,p)<1.5)return b.owner===NONE?`${k}: Tag sprühen`:(this.war&&this.war.b===b&&this.war.phase==='tag'?`${k}: Tag sprühen`:(this.war?null:`${k}: Revierkampf gegen ${GANGS[b.owner].short}`));
  for(const ph of this.phones)if(dist(ph,p)<1.35)return `${k}: Telefon der ${GANGS[ph.g].short}`;
  for(const s of this.shops)if(dist(s,p)<1.35){const d=SHOPS[s.s];return ['waffen','kopier','klinik','bude','autos'].includes(s.s)?`${k}: ${d.name}`:`${d.name}: mit dem Auto draufstellen`}
  if(!Net.client){const q=Street.wuehlNear(p);if(q&&Street.wuehlFrei(q))return `${k}: durchwühlen`}
  {const tp=Taxi.prompt(p,k);if(tp)return tp}
  for(const c of World.cars)if(!c.dead&&hypot(c.x-p.x,c.y-p.y)<1.85)return `${k}: ${c.driver&&c.driver.isPlayer&&c.driver.team===this.myTeam?'Mitfahren':c.driver?'Auto klauen':'Einsteigen'}`;
  const pe=this.pennerNear(p.x,p.y);
  if(pe)return (this.inv.flasche||0)>=3?`${k}: 3 Pfandflaschen geben`:`Er sammelt Pfand · ${(this.inv.flasche||0)}/3`;
  if(this.benchNear(p.x,p.y))return `${k}: Hinsetzen`;
  return null},
 shift(g){const c=this.car;if(!c||c.gear===g)return;c.gear=g;Snd.play('shift',.7);Hud.dirty=true},
 enterCar(c){
  this.sitting=null;
  const dv=c.driver;
  if(dv&&dv.isPlayer&&dv!==this.player){
   if(dv.team===this.myTeam){if(c.pass.length>=3){Game.say('Kein Platz mehr.');return}const p=this.player;p.car=c;this.car=c;this.seat='pass';c.pass.push(p);Snd.play('door');Hud.dirty=true;Game.say('Du fährst bei '+dv.name+' mit. Du schießt, '+dv.name+' fährt.');return}
   if(hypot(c.vx,c.vy)>7.5){Game.say('Der fährt zu schnell.');return}
   Net.eject(dv,c);this.getIn(c);return}
  if(c.driver&&!c.dead&&c!==this.car){
   if(hypot(c.vx,c.vy)>7.5){Game.say('Der fährt zu schnell.');return}
   this.jack={c,t:0,pulled:false};c.ai='wait';if(c.path)c.path=[];return}
  this.getIn(c)},
 stepJack(dt){const j=this.jack,c=j.c,p=this.player;j.t+=dt;
  const side=[c.x-sin(c.a)*(c.d.wid/2+.34),c.y+cos(c.a)*(c.d.wid/2+.34)];
  p.a=atan2(c.y-p.y,c.x-p.x);if(!solidAt(side[0],side[1])){p.x+=(side[0]-p.x)*min(1,dt*12);p.y+=(side[1]-p.y)*min(1,dt*12)}p.walk+=dt*16;
  if(!j.pulled&&j.t>.2){j.pulled=true;const d=c.driver;if(d){const cop=d.team===COP,t=d.team;pullDriver(c,p);Snd.play('door');Fx.shake(.08);
    if(cop)this.crime(14,c);else if(t>=0&&t<3)this.bump(t,-2);else if(World.peds.some(k=>k.team===COP&&!k.dead&&hypot(k.x-p.x,k.y-p.y)<10))this.crime(12,c)}}
  if(j.t>.48){this.jack=null;if(!c.dead&&!c.driver)this.getIn(c)}},
 getIn(c){
  const p=this.player;
  p.car=c;this.car=c;this.seat='drive';c.driver=p;c.rdrv=false;c.ai=null;c.keep=true;c.parked=false;c.turbo=false;c.gear=1;c.brk=0;Snd.play('door');
  const st=GANGS.find(g=>g.car===c.type);
  UI.radio(st?st.radio:(this.lastRadio??irnd(0,3)));
  Hud.banner(c.d.name,'');
  Hud.dirty=true;
  /* Crew steigt zu */
 },
 exitCar(){
  const c=this.car,p=this.player;if(!c)return;
  if(Net.client){Net.clientExit();return}
  if(this.seat==='pass'){c.pass=c.pass.filter(q=>q!==p);this.placeBeside(p,c);p.car=null;this.car=null;this.seat=null;Snd.play('door');Hud.dirty=true;return}
  const side=[[-sin(c.a),cos(c.a)],[sin(c.a),-cos(c.a)],[cos(c.a),sin(c.a)],[-cos(c.a),-sin(c.a)]];
  let ok=false;for(const[a,b]of side){const r=c.d.wid/2+.34,x=c.x+a*r,y=c.y+b*r;if(!solidAt(x,y)){p.x=x;p.y=y;ok=true;break}}
  if(!ok){p.x=c.x;p.y=c.y}
  p.vx=c.vx*.4;p.vy=c.vy*.4;p.car=null;c.driver=null;c.keep=false;this.car=null;this.seat=null;c.thr=0;c.steer=0;
  const stay=c.pass.filter(q=>q.isPlayer);for(const q of c.pass){if(q.isPlayer)continue;q.car=null;q.x=c.x+rnd(-.6,.6);q.y=c.y+rnd(-.6,.6);if(solidAt(q.x,q.y)){q.x=p.x;q.y=p.y}q.state=q.team===CREW?'crew':'wander'}c.pass=stay;
  Snd.play('door');Snd.setEngine(false,0,0);Snd.setStation(-1);UI.radioOff();Hud.dirty=true},
 placeBeside(p,c){const side=[[-sin(c.a),cos(c.a)],[sin(c.a),-cos(c.a)],[cos(c.a),sin(c.a)],[-cos(c.a),-sin(c.a)]];for(const[a,b]of side){const r=c.d.wid/2+.34,x=c.x+a*r,y=c.y+b*r;if(!solidAt(x,y)){p.x=x;p.y=y;return}}p.x=c.x;p.y=c.y},
 toggleCrew(){
  if(Net.client)return;const near=World.peds.filter(q=>q.team===this.myTeam&&!q.isPlayer&&!q.dead&&!q.car);
  const fol=near.filter(q=>q.follow);
  if(fol.length){for(const q of fol){q.follow=false;q.state='guard';q.post={x:q.x,y:q.y};q.tx=q.x;q.ty=q.y;q.keep=false}Game.say('Crew bleibt hier.');return}
  const cand=near.filter(q=>dist(q,this.player)<10).slice(0,4);
  if(!cand.length){Game.say('Keine Crew in der Nähe. Erobere Blöcke, dann stehen dort deine Leute.');return}
  for(const q of cand){q.follow=true;q.state='crew';q.keep=true}Game.say(cand.length+' von deiner Crew folgen dir.');Snd.play('pick')},
 drop(x,y,kind,amt){if(solidAt(x,y)){x=x;}const n=this.picksL.filter(k=>k.ttl!==undefined).length;if(n>36)return;this.picksL.push({x,y,p:kind,t:0,ttl:28,amt})},
 take(k){
  const def=PICKS[k.p],p=this.player;let msg='';
  if(k.p==='tape'||k.p==='platte'||k.p==='cd'){
   const tk=k.p==='cd'?'cd':k.p==='platte'?'lp':'ka',n=k.amt||1;TT.add(tk,n);
   if(k.ttl!==undefined)k.ttl=0;else k.t=k.p==='cd'?420:k.p==='platte'?240:120;
   Fx.text('+'+n+' '+TT_NAME[tk][n>1?1:0],k.x,k.y-.4,k.p==='cd'?'#4fb6e8':k.p==='platte'?'#e0b020':'#8a6a42',.44);
   for(let i=0;i<5;i++)Fx.add({k:'dot',x:k.x,y:k.y,vx:rnd(-1.4,1.4),vy:rnd(-2.2,-.3),t:.4,max:.4,c:k.p==='cd'?'#bfe8ff':'#e0d2a8',s:rnd(.04,.07)});
   Snd.play(k.p==='tape'?'pick':'cash',.55);Hud.dirty=true;return}
  if(k.p==='flasche'){const n=k.amt||1;this.inv.flasche=(this.inv.flasche||0)+n;
   if(this.wp==='faust')this.wp='flasche';
   if(k.ttl!==undefined)k.ttl=0;else k.t=150;
   Fx.text('+'+n,k.x,k.y-.4,'#0b9b4c',.42);
   for(let i=0;i<6;i++)Fx.add({k:'dot',x:k.x,y:k.y,vx:rnd(-1.6,1.6),vy:rnd(-2.4,-.4),t:.45,max:.45,c:'#8cd6a8',s:rnd(.04,.07)});
   Snd.play('rattle',.45);Hud.pfandPop();Hud.dirty=true;return}
  if(k.ttl!==undefined){k.ttl=0;
   if(k.p==='cash'){const v=this.addMoney(k.amt||PREIS.von(PREIS.fund),true);Fx.text('+'+fmt(v),k.x,k.y-.4,'#1f9d5a',.42);Snd.play('cash',.7);return}
   if(k.p==='ammo'){const list=WEAPON_ORDER.filter(w=>w!=='faust'&&this.inv[w]);const w=list.includes(this.wp)?this.wp:(list[0]||'pistole');this.inv[w]=(this.inv[w]||0)+max(3,WEAPONS[w].ammo>>2);if(this.wp==='faust')this.wp=w;Game.say('Munition: '+WEAPONS[w].name);Snd.play('pick');Hud.dirty=true;return}
   if(WEAPONS[k.p]){const w=WEAPONS[k.p];this.inv[k.p]=(this.inv[k.p]||0)+max(2,w.ammo>>2);if(this.wp==='faust')this.wp=k.p;Game.say(w.name+' aufgesammelt');Snd.play('pick');Hud.dirty=true;return}}
  /* V57: der Panzer, der beim Finden aller Platten am Start auftauchte, ist raus (Wunsch des Projektinhabers). */
  if(k.p==='heft'){this.hefte++;this.addMoney(PREIS.platte,true);k.t=1e9;
   Game.say('Seltene Platte '+this.hefte+' von '+this.hefteAll);Snd.play('cash');Fx.confetti(k.x,k.y,18);return}
  if(!def)return;
  k.t=def.wp?45:60;
  if(def.wp){const w=WEAPONS[def.wp];this.inv[def.wp]=(this.inv[def.wp]||0)+max(4,w.ammo>>1);this.wp=def.wp;msg=def.name}
  else switch(k.p){
   case'heal':if(p.hp>=100){k.t=0;return}p.hp=min(100,p.hp+45);msg='Pflaster';break;
   case'armor':p.armor=min(100,(p.armor||0)+60);msg='Bomberjacke: fängt Treffer ab';break;
   case'geld':this.addMoney(PREIS.kiste,true);msg='Kohle';break;
   case'dose':if(this.paint>=100){k.t=0;return}this.paint=min(100,this.paint+50);msg='Sprühdosen';Snd.play('rattle');break;
   /* V57: Kautionsschein, Extraleben, Koffeinschock, Goldkette und Bomber-Rausch sind raus
      (Wunsch des Projektinhabers, obskure Mechaniken). Liegt so eins noch in einem alten Spielstand,
      passiert nichts und es verschwindet. */
   case'zettel':case'leben':case'zucker':case'roller':case'rausch':k.t=1e9;return}
  Game.say(msg);Snd.play('pick');Fx.text(msg.split(':')[0],k.x,k.y-.4,'#26262a',.42);Hud.dirty=true},
 startFrenzy(){},
 addMoney(v,raw){if(Net.client)return 0;const n=PREIS.r(v);this.money+=n;Hud.dirty=true;return n},
 say(s){Hud.toast(s)},
 bump(g,v){if(g<0||g>2||Net.client)return;this.respect[g]=clamp(this.respect[g]+v,-100,100);Hud.dirty=true},
 crime(v,by){if(Net.client)return;this.heat=min(240,this.heat+v);this.seenT=this.t;const f=by&&by.x!==undefined?by:this.focus();this.crimeAt={x:f.x,y:f.y};this.updWanted()},
 /* Die Polizei rückt erst aus: bis sie da ist, bleibt Zeit zum Verschwinden */
 copsOut(){if(Rennen.on)return false;   /* beim Rennen hält sich die Polizei raus */
  if(typeof Dev!=='undefined'&&Dev.noCops)return false;   /* Dev-Menü: Bullen bleiben weg */
  return Net.client?this.wanted>0&&!this.disp:this.wanted>0&&this.t>=(this.copsAt||0)},
 copSees(p){if(!this.wanted)return false;if(this.player&&Street.hidden(this.player)&&hypot(p.x-this.player.x,p.y-this.player.y)>2.5)return false;if(this.copsOut())return true;const q=nearestPlayer(p.x,p.y);if(!q)return false;const o=tgtPos(q);return hypot(o.x-p.x,o.y-p.y)<9&&los(p.x,p.y,o.x,o.y)},
 updWanted(){const h=this.heat,w=h>=150?4:h>=80?3:h>=34?2:h>=10?1:0;if(w!==this.wanted){const D=[0,16,12,9,7];if(w>0&&this.wanted===0){const f=this.crimeAt||this.player,ck=f?Viertel.k(f.x,f.y).copT:1;this.copsAt=this.t+D[w]*ck;this.copsDelay=D[w]*ck;this.copsHere=false;Game.say('Die Bullen rücken aus.')}else if(w>this.wanted&&!this.copsHere)this.copsAt=min(this.copsAt,this.t+D[w]);this.wanted=w;Hud.dirty=true}},
 stepHeat(dt){
  if(this.heat<=0)return;const f=this.focus();let seen=false;
  if(!this.copsOut()){const far=this.crimeAt&&dist(f,this.crimeAt)>28;if(far&&this.t-this.seenT>3){this.heat=max(0,this.heat-dt*6);this.updWanted()}return}
  if(!this.copsHere){this.copsHere=true;Game.say('Die Bullen sind hinter dir her!');Hud.dirty=true}
  for(const q of World.peds){if(q.team===COP&&!q.dead&&hypot((q.car||q).x-f.x,(q.car||q).y-f.y)<15&&los((q.car||q).x,(q.car||q).y,f.x,f.y)){seen=true;break}}
  if(seen)this.seenT=this.t;
  if(this.t-this.seenT>5){this.heat=max(0,this.heat-dt*2.6);this.updWanted()}},
 hurt(d,by,how){if(typeof Dev!=='undefined'&&Dev.god)return;   /* Dev-Menü: unverwundbar */
  if(this.shield>0||this.dying>0||Net.client)return;const p=this.player;
  if(by&&how!=='water')d*=.62;
  d*=Street.mul('dmgIn');
  if(p.armor>0){const a=min(p.armor,d*.75);p.armor-=a;d-=a}
  p.hp-=d;this.hurtFlash=.25;Hud.dirty=true;if(by&&by.team>=0&&!by.dead&&!by.target)by.target=p;
  if(p.hp<=0)this.die(how||'shot')},
 arrest(v){if(this.dying>0||Net.on)return;this.arrestT+=v;if(this.arrestT>1.15){this.arrestT=0;this.bust()}},
 bust(){

  this.overlay('EINGEBUCHTET',min(this.money,PREIS.strafe*max(1,this.wanted||1)));},
 overlay(word,fine){this.sitting=null;this.dying=2.6;this.deathWord=word;this.fine=fine;M.lost(word==='EINGEBUCHTET'?'Du wurdest erwischt.':'Du wurdest gecrosst.');if(!this.war||this.war.by===this.player)this.endWar(false);UI.deathWord(word);Snd.play('fail');Snd.setEngine(false,0,0);Snd.setScreech(0);Snd.setStation(-1);UI.radioOff()},
 die(how,by){if(this.dying>0)return;const p=this.player;p.hp=0;this.frenzy=null;if(Net.on)Net.onPlayerDeath(p,by);if(this.car){const c=this.car;p.x=c.x;p.y=c.y;if(c.driver===p)c.driver=null;c.pass=c.pass.filter(q=>q!==p);p.car=null;this.car=null;this.seat=null}p.dead=true;p.deadT=0;Fx.inkburst(p.x,p.y,GANGS[this.myTeam].color);World.chunks.mark(p.x,p.y,{k:'ink',r:16,s:irnd(1,9999),c:GANGS[this.myTeam].color});this.overlay('GECROSST',min(this.money,PREIS.krankenhaus))},
 respawn(){
  const p=this.player,busted=this.deathWord==='EINGEBUCHTET';
  if(!busted&&!Net.on){this.lives--}
  this.money=max(0,this.money-(this.fine||0));
  this.inv={faust:1};this.wp='faust';p.armor=0;p.hp=100;p.dead=false;p.burn=0;p.state='player';p.car=null;
  if(this.car){this.car.driver=null;this.car=null}this.seat=null;
  if(!Net.on){this.heat=0;this.updWanted()}
  if(this.lives<0&&!Net.on){this.paused=true;UI.gameOver();return}
  const s=this.shops.filter(k=>k.s===(busted?'wache':'klinik'));
  let at=World.L.spawn;if(s.length){s.sort((a,b)=>dist(a,p)-dist(b,p));at=s[0]}
  p.x=at.x;p.y=at.y;this.shield=3;if(Net.on){Render.snap();Hud.dirty=true;Game.say('Zurück im Spiel.');return}
  for(const q of World.peds)if(q.team===COP&&!q.car)q.gone=true;
  World.peds=World.peds.filter(q=>!q.gone||q===p);
  World.cars=World.cars.filter(c=>!(c.ai==='chase'&&c.driver&&c.driver.team===COP));
  Render.snap();Hud.dirty=true;
  Game.say(busted?'Wieder draußen. Die Waffen sind weg.':'Neue Runde. '+(this.lives+1)+' Leben übrig.')},
 onKill(p,direct,how){
  this.kills++;
  if(direct){const now=this.t;this.streak=now-(this.lastKill||-9)<1.6?(this.streak||1)+1:1;this.lastKill=now;
   if(this.streak>=2){const w=['','','DOPPELT!','DREIFACH!','VIERFACH!','WAHNSINN!'][min(5,this.streak)];Fx.word(w,p.x,p.y-.4,.75)}
}
  let pts=10;
  if(p.team>=0&&p.team<3){pts=50;if(direct&&this.myTeam===CREW){this.bump(p.team,-3);this.bump(RIVAL[p.team],+1.5);for(let g=0;g<3;g++)if(RIVAL[g]===p.team)this.bump(g,+2)}}
  if(p.team===COP){pts=100;if(direct)this.crime(24,p)}
  if(p.team===NONE&&direct){this.crime(how==='car'?5:6,p);pts=Viertel.k(p.x,p.y).civ}
  if(p.boss&&this.war)this.war.bossDead=true;
  /* echt: kein Kopfgeld. Passanten und Crews lassen manchmal ihr Portemonnaie fallen (Bullen nicht) */
  if(direct&&p.team!==COP&&!p.loot&&random()<.55){const b=PREIS.boerse,amt=p.team>=0&&p.team<3?PREIS.von(b.gang):PREIS.von(b.civ[Viertel.cls(p.x,p.y)]||b.civ[1]);this.drop(p.x,p.y,'cash',amt)}

  M.onKill(p)},
 runOver(p,c){if(!p.dead&&p.team===NONE&&!this.ranT)this.ranT=0},
 onJump(sp){
  this.jump={x:this.car?this.car.x:0,y:this.car?this.car.y:0,sp,t:0,best:0};
  Fx.shake(.08);Snd.play('turbo',.45);this.slowmo(.18);
  Game.say(sp>11?'Abflug!':'Hopp!')},
 onLand(hit){
  const j=this.jump,c=this.car;this.jump=null;if(!j||!c)return;
  const d=hypot(c.x-j.x,c.y-j.y);
  Fx.dust(c.x,c.y,14,1);Fx.shake(clamp(d*.03,.1,.4));
  if(d<3)return;
  Fx.text(`${d.toFixed(0)} Felder`,c.x,c.y-.9,'#e0b020',.5);
  Snd.play('cash',.6);
  if(d>9){Fx.confetti(c.x,c.y,16);Game.say('Was für ein Satz!')}},
 stepJump(dt){const j=this.jump,c=this.car;if(!j)return;
  if(!c||c.z<=0&&j.t>.2){this.jump=null;return}
  j.t+=dt;if(c)j.best=max(j.best,c.z);
  /* Fahrtwind: Striche hinter dem Wagen, solange er in der Luft ist */
  if(c&&c.z>.08&&random()<.6){const a=atan2(c.vy,c.vx)+PI;
   Fx.add({k:'dot',x:c.x+cos(a)*.6,y:c.y+sin(a)*.6,vx:cos(a)*2.4,vy:sin(a)*2.4,t:.3,max:.3,c:'#fdfbf1',s:rnd(.05,.1)})}},
 /* --- Reviere --- */
 ownedBy(o){return World.blocks.list.filter(b=>b.claim&&b.owner===o)},
 stepBlocks(dt){
  const p=this.focus(),B=World.blocks,L=World.L;
  const id=B.of[L.i(clamp(floor(p.x),0,L.w-1),clamp(floor(p.y),0,L.h-1))];
  const b=id>=0&&B.list[id].claim?B.list[id]:null;
  if(b&&b!==this.curBlock){this.curBlock=b;const vd=Viertel.at(b.cx,b.cy);Hud.zone(b.name,(vd?vd.name+' · ':'')+(b.owner>=0?GANGS[b.owner].name:'Niemandsland'),b.owner>=0?GANGS[b.owner].color:GRAPHITE)}
  else if(!b&&this.curBlock&&this.player){const t=this.curBlock.tag;if(t&&dist(t,p)>18)this.curBlock=this.curBlock}
  {const vd=Viertel.at(p.x,p.y);if(vd&&vd.i!==this.curDist){const first=this.curDist===undefined;this.curDist=vd.i;if(!first)Hud.dist(vd)}}
  if(this.tagging){const t=this.tagging;t.t+=dt;Fx.add({k:'dot',x:t.b.tag.x+rnd(-.2,.2),y:t.b.tag.y+rnd(-.2,.2),vx:0,vy:0,t:.3,max:.3,c:GANGS[CREW].color,s:.06});
   if(dist(t.b.tag,this.player)>1.8||this.car){this.tagging=null;Game.say('Tag abgebrochen.')}else if(t.t>1.5){this.tagging=null;this.conquer(t.b)}}
  if(Net.client)return;
  this.stepWar(dt);this.stepRaid(dt);
  this.incomeT-=dt;if(this.incomeT<=0){this.incomeT=30;if(Net.host)Net.income();const own=this.ownedBy(this.myTeam),n=own.length;if(n){const v=this.addMoney(own.reduce((a,b)=>a+PREIS.schutzgeld[Viertel.cls(b.cx,b.cy)]*30/PREIS.stunde,0),true);Game.say(`Einnahmen aus ${n} ${n===1?'Block':'Blöcken'}: +${fmt(v)}`);Snd.play('cash',.5)}}
  this.ambT-=dt;if(this.ambT<=0){this.ambT=rnd(80,130);this.ambientWar()}},
 useTag(b){
  if(Net.client){const ix=World.blocks.list.indexOf(b),mine=this.war&&this.war.b===b&&this.war.phase==='tag'&&this.war.byTeam===this.myTeam;
   if(b.owner===NONE||mine){const go=()=>Spray.duel(b,()=>Net.act('t',ix));if(Tag.cv)go();else Spray.book(()=>go(),'Ohne Tag weiter');return}
   if(this.war){Game.say('Es läuft schon ein Revierkampf um '+this.war.b.name+'.');return}Net.act('w',ix);return}
  const spray=()=>{const go=()=>Spray.duel(b,()=>this.conquer(b));if(Tag.cv)go();else Spray.book(ok=>{if(ok)go();else go()},'Ohne Tag weiter')};
  if(b.owner===NONE){spray();return}
  if(this.war&&this.war.b===b){if(this.war.phase==='tag')spray();else Game.say('Erst die Gegner erledigen.');return}
  if(this.war){Game.say('Du kämpfst schon um '+this.war.b.name+'.');return}
  if(M.cur){Game.say('Erst den Auftrag beenden.');return}
  this.startWar(b)},
 startWar(b,by){
  by=by||this.player;const g=b.owner,left=this.ownedBy(g).length,last=left===1&&g<3;
  const tier=clamp(2-floor(left/3),0,2)+ (last?1:0);
  this.war={b,g,by,wave:0,waves:2+(tier>0?1:0)+(last?1:0),phase:'fight',foes:[],tier:min(tier,2),last,outT:0,bossDead:false,gap:1.2};
  if(by===this.player&&this.myTeam===CREW){this.bump(g,-8);this.bump(RIVAL[g],+4)}
  Snd.play('alarm');this.tellP(by,'REVIERKAMPF',`${b.name} gegen ${GANGS[g].name}`);Hud.dirty=true},
 tellP(who,a,b){if(!who||who===this.player)Hud.banner(a,b);else Net.tell(who,a,b)},
 stepWar(dt){
  const w=this.war;if(!w)return;
  w.foes=w.foes.filter(q=>!q.dead&&!q.gone);
  if(w.by.remote&&!Net.remotes.includes(w.by)){this.endWar(false);return}
  const f=tgtPos(w.by),d=hypot(f.x-w.b.cx,f.y-w.b.cy),far=max(w.b.x1-w.b.x0,w.b.y1-w.b.y0)/2+10;
  if(d>far||w.by.dead){w.outT+=dt;if(w.outT>18){if(w.by===this.player)Game.say(`${w.b.name}: Kampf verloren, du bist abgehauen.`);else Net.tell(w.by,w.b.name,'Kampf verloren');this.endWar(false);return}}else w.outT=0;
  if(w.phase==='fight'&&!w.foes.length){
   w.gap-=dt;if(w.gap>0)return;
   if(w.wave>=w.waves){w.phase='tag';Snd.play('mission');this.tellP(w.by,'BLOCK SAUBER','Geh zum Tag-Punkt und sprühe deinen Tag');return}
   w.wave++;w.gap=2.5;this.spawnWave(w,w.g,w.wave,w.foes);Hud.dirty=true}},
 spawnWave(w,g,n,out){
  const b=w.b,size=3+n+w.tier,tg=w.by||this.player,pl=tgtPos(tg),V=this.views(),seen=(x,y)=>V.some(v=>abs(x-v.cx)<v.hw+1&&abs(y-v.cy)<v.hh+1);
  const pts=[];
  for(let tries=0;tries<400&&pts.length<size;tries++){const i=pick(b.tiles),x=i%World.L.w,y=(i/World.L.w)|0;if(!roamT(World.L.t[i]))continue;const d=hypot(x-pl.x,y-pl.y);if(d>9&&d<24&&!seen(x,y))pts.push([x+.5,y+.5])}
  while(pts.length<size){const a=rnd(TAU),x=pl.x+cos(a)*rnd(11,18),y=pl.y+sin(a)*rnd(11,18);if(World.L.inb(floor(x),floor(y))&&roamT(tileAt(x,y)))pts.push([floor(x)+.5,floor(y)+.5]);else if(random()<.03)pts.push([b.tag.x,b.tag.y])}
  for(const[x,y]of pts){const m=spawnGang(g,x,y,w.tier+(n>2?1:0));m.keep=true;m.warFoe=true;m.state='fight';m.target=tg;m.hp=45+w.tier*20;out.push(m)}
  if(n>=2||w.tier){const l=laneNear(pl.x,pl.y,14,24);if(l){const c=spawnCar(GANGS[g].car,0,0,0);placeOnLane(c,l);c.ai='chase';c.exitNear=true;c.shoot=true;c.keep=true;const dr=makePed(c.x,c.y,g,{car:c,state:'drive',wp:'mp',keep:true,warFoe:true,target:tg});dr.id=NID++;World.peds.push(dr);c.driver=dr;out.push(dr);const pa=makePed(c.x,c.y,g,{car:c,state:'drive',wp:'pistole',keep:true,warFoe:true,target:tg});pa.id=NID++;World.peds.push(pa);c.pass.push(pa);out.push(pa)}}
  if(w.last&&n===w.waves){const a=rnd(TAU),x=b.tag.x,y=b.tag.y;const m=spawnGang(g,x,y,2);m.keep=true;m.warFoe=true;m.state='fight';m.target=tg;m.hp=420;m.maxhp=420;m.armor=120;m.boss=true;m.wp='mp';m.name=GANGS[g].boss;m.fig=BOSSFIG[g];m.sz=1.22;out.push(m);Hud.banner(GANGS[g].boss.toUpperCase(),'Der Boss will den letzten Block nicht hergeben');void a}},
 endWar(ok){const w=this.war;if(!w)return;if(Net.client){this.war=null;return}for(const q of w.foes){q.keep=false;q.warFoe=false}this.war=null;Hud.dirty=true;void ok},
 conquer(b,team,by){
  if(Net.client)return;
  by=by||this.player;team=team??by.team;const old=b.owner,me=by===this.player;
  Render.flip(b,team);b.owner=team;
  let val=old===NONE?0:PREIS.blockKasse;if(me){val=this.addMoney(val,true);this.stats.blocks++;Ruf.add(RUF_FOR.block,'block')}else if(by.remote)by.money+=val;
  if(me&&this.myTeam===CREW&&old>=0&&old<3){this.bump(old,-12);this.bump(RIVAL[old],+6)}
  if(this.war&&this.war.b===b)this.endWar(true);Snd.play('mission');Fx.confetti(b.tag.x,b.tag.y,50);
  this.tellP(by,b.name+' gehört dir','+'+fmt(val));if(!me)Game.say(`${by.name} hat ${b.name} erobert.`);
  for(let i=0;i<2;i++){const m=team===CREW?spawnPed(b.tag.x+rnd(-1,1),b.tag.y+rnd(-1,1),CREW,{state:'guard',wp:'pistole',speed:1.3}):spawnGang(team,b.tag.x+rnd(-1,1),b.tag.y+rnd(-1,1));m.state='guard';m.tx=m.x;m.ty=m.y}
  if(!Net.on)this.autosave();
  if(old>=0&&old<3&&!this.ownedBy(old).length){this.tellP(by,GANGS[old].name+' sind Geschichte',`Der Block gehört nicht mehr ${GANGS[old].boss}`);if(me)this.addMoney(PREIS.crewKasse,true);else if(by.remote)by.money+=PREIS.crewKasse}
  if(!Net.on)this.checkWin()},
 checkWin(){const left=World.blocks.list.filter(b=>b.claim&&b.owner>=0&&b.owner<3);if(!this.won&&!left.length){this.won=true;setTimeout(()=>UI.win(),1600)}},
 ambientWar(){
  const list=World.blocks.list.filter(b=>b.claim&&b.owner>=0&&b.owner<3);if(!list.length)return;
  const a=pick(list),g=a.owner;
  /* Gang greift Nachbarn an */
  const pt=this.teams();const near=World.blocks.list.filter(b=>b.claim&&b!==a&&b.owner!==g&&b.owner!==NONE&&b.owner!==CREW&&!pt.has(b.owner)&&hypot(b.cx-a.cx,b.cy-a.cy)<28&&(!this.war||this.war.b!==b));
  if(!near.length)return;
  const t=pick(near);if(this.ownedBy(t.owner).length<=1)return;
  const old=t.owner;Render.flip(t,g);t.owner=g;Game.say(`${GANGS[g].short} schnappen sich ${t.name} von den ${GANGS[old].short}.`)},
 stepRaid(dt){
  const mine=this.ownedBy(this.myTeam);
  if(!this.raid){this.nextRaid-=dt;if(this.nextRaid<=0){this.nextRaid=rnd(120,190);
    if(mine.length>=3&&!this.war&&!M.cur){const b=pick(mine);const gangs=[0,1,2].filter(g=>g!==this.myTeam&&this.ownedBy(g).length);if(gangs.length){const g=pick(gangs);this.raid={b,g,t:55,foes:[],spawned:false,wave:0,tier:0};Snd.play('alarm');Hud.banner('ÜBERFALL',`${GANGS[g].short} greifen ${b.name} an`);Hud.dirty=true}}}
   return}
  const r=this.raid;r.foes=r.foes.filter(q=>!q.dead&&!q.gone);r.t-=dt;
  const d=hypot(this.focus().x-r.b.cx,this.focus().y-r.b.cy);
  if(!r.spawned&&d<max(r.b.x1-r.b.x0,r.b.y1-r.b.y0)/2+13){r.spawned=true;r.b.tag;this.spawnWave({b:r.b,tier:0,last:false,waves:3},r.g,2,r.foes);r.t=max(r.t,30);Hud.dirty=true}
  if(r.spawned&&!r.foes.length){Hud.banner(r.b.name+' verteidigt','');Snd.play('mission');this.bump(r.g,-4);this.raid=null;Hud.dirty=true;return}
  if(r.t<=0){for(const q of r.foes){q.keep=false;q.warFoe=false}Render.flip(r.b,r.g);r.b.owner=r.g;Hud.banner(r.b.name+' verloren',`${GANGS[r.g].name} haben den Block`);Snd.play('fail');this.raid=null;Hud.dirty=true}},
 /* --- Läden auf der Fahrbahn --- */
 lackDo(c){if(!c)return;const doIt=o=>{if(this.money<PREIS.lack){Game.say('Neu lackieren kostet '+fmt(PREIS.lack)+'.');return}this.money-=PREIS.lack;this.heat=0;this.updWanted();c.hp=c.maxhp;c.burn=0;c.color=o&&o.col?o.col:pick(CARPAL.filter(k=>k!==c.color));if(o){c.pat=o.pat||'';c.rim=o.rim||''}Fx.confetti(c.x,c.y,14);Snd.play('tag');Game.say('Frisch lackiert, repariert, Fahndung weg.');Hud.dirty=true};
  if(Tausch.lackAny()&&!Net.client)Tausch.lackDlg(c,doIt);else doIt(null)},
 presseDo(c){if(!c)return;if(c.type==='panzer'){Game.say('Der Panzer passt nicht in die Presse.');return}const v=round(c.d.val*(c.hp/c.maxhp));this.addMoney(v,true);Game.say(`${c.d.name} gepresst: +${fmt(v)}`);Snd.play('crash');const old=c;if(old.gid!==undefined)Garage.sold(old);if(old===this.car)this.exitCar();old.dead=true;old.remove=0;Fx.smoke(old.x,old.y,2)},
 shopPads(dt){
  const c=this.car;if(!c||this.seat==='pass'){this.padT=0;return}
  const sp=hypot(c.vx,c.vy);
  if(this.padShop&&dist(this.padShop,c)>2.2)this.padShop=null;
  for(const s of this.shops){if(dist(s,c)>1.5)continue;
   if(sp<1.2){this.padT=(this.padT||0)+dt;if(this.padT>.5){this.padT=-3;
    if((s.s==='lack'||s.s==='presse'||s.s==='bombe')&&typeof Laden!=='undefined'&&Laden.has(s.s)){if(this.padShop!==s){this.padShop=s;Laden.shop(s)}continue}
    if(s.s==='lack'){this.lackDo(c)}
    if(s.s==='presse'){this.presseDo(c)}
    if(s.s==='bombe'){if(c.bomb)return;if(this.money<PREIS.autobombe){Game.say('Autobombe kostet '+fmt(PREIS.autobombe)+'.')}else{this.money-=PREIS.autobombe;c.bomb=true;Snd.play('tag');Game.say('Autobombe drin. Beim nächsten Aussteigen läuft sie 4 Sekunden.');Hud.dirty=true}}
    if(s.s==='klinik'&&this.player.hp<100&&this.money>=PREIS.praxis){this.money-=PREIS.praxis;this.player.hp=100;Game.say('Verarztet. -'+fmt(PREIS.praxis));Hud.dirty=true}
   }}return}
  this.padT=0},
 step(dt){
  if(Busk.on&&(this.dying>0||!this.player))Busk.stop();
  this.t+=dt;World.t+=dt;Karte.tick(this.player);Bahn.tick(dt);this.clock=(this.clock+dt*DAYRATE)%24;if(this.kippe>0)this.kippe=max(0,this.kippe-dt);
  if(this.attract){this.attractCam(dt)}
  else{
   if(this.dying>0){this.dying-=dt;if(this.dying<=0){this.dying=0;this.respawn()}if(this.paused&&!Net.on)return}
   this.control(dt);
   Street.step(dt);Taxi.step(dt);Bus.step(dt);Leben.step(dt);Jobs.step(dt);Garage.step(dt);
   if(Net.host)Net.hostStep(dt);
   this.stepHeat(dt);
   if(this.hurtFlash>0)this.hurtFlash-=dt;
   for(let g=0;g<3;g++)if(this.respect[g]<0&&!this.war)this.respect[g]=min(0,this.respect[g]+dt*.12);
   if(!this.dying)this.stepBlocks(dt);
   if(!Net.on||this.player)M.step(dt);

   this.stepPings(dt);this.stepJump(dt);
   this.ringPhones(dt);
   this.tips(dt);
   this.fieldT-=dt;if(this.fieldT<=0){this.fieldT=.65;const f=this.focus();World.fieldCar=computeField('car',f.x,f.y);World.fieldFoot=computeField('foot',f.x,f.y)}
   if(this.arrestT>0)this.arrestT=max(0,this.arrestT-dt*.5);
   this.audio(dt)}
  Scenes.step(dt);
  stepAI(dt);
  for(const c of World.cars)stepCar(c,dt);
  stepProps(dt);unstickPeds(dt);
  collideCars();carsVsPeds();stepShots(dt);Fx.step(dt);
  this.popT-=dt;if(this.popT<=0){this.popT=.4;populate()}
  World.cars=World.cars.filter(c=>!(c.dead&&c.deadT!==undefined&&c.deadT>12));
  for(const c of World.cars)if(c.dead){c.deadT=(c.deadT||0)+dt;if(c.driver===null&&c.remove===undefined&&c.deadT>18)c.remove=0}
 },
 audio(dt){const c=this.car;
  if(c){const sp=hypot(c.vx,c.vy),gr=this.seat!=='pass'&&c.gear?GEARS[c.gear]:null;let gear,rpm;
   if(gr){gear=c.gear==='R'?0:c.gear;rpm=clamp(sp/(c.d.top*(c.gear==='R'?.42:gr.top)),0,1.05)}
   else{const q=clamp(sp/(c.d.top*1.05),0,1)*5;gear=min(4,floor(q));rpm=clamp(q-gear,0,1);if(gear>(this.gear||0)&&c.thr>0){Snd.play('shift');if(random()<.5)Fx.flame(c.x-cos(c.a)*c.d.len*.55,c.y-sin(c.a)*c.d.len*.55,.5)}}this.gear=gear;
   Snd.setEngine(true,rpm,abs(c.thr),(c.d.mass>2?.6:c.type==='sport'?1.3:1)*(1+gear*.09)*(c.turbo?1.15:1));Snd.setScreech(c.slip>2.4&&c.z<.05?(c.slip-2.4)*.035:0)}else{Snd.setEngine(false,0,0);Snd.setScreech(0)}
  const cop=World.cars.find(k=>k.type==='cop'&&k.ai==='chase');let sv=cop?.035:0;if(!sv&&this.wanted&&!this.copsOut()){const k=Net.client?.5:clamp(1-(this.copsAt-this.t)/(this.copsDelay||12),0,1);sv=.004+k*.018}Snd.setSiren(sv,this.t);void dt},
 tips(dt){if(this.test||this.noTips)return;const T=[[10,'Nimm dir ein Auto: Stell dich daneben und drück E. Der Fahrer fliegt raus.'],[28,'Der Kringel im Block ist der Tag-Punkt. Bei Niemandsland reicht E, und der Block gehört dir.'],[40,'Im Auto schaltest du mit 1, 2 und 3, rückwärts mit R. W gibt Gas, S bremst.'],[70,'Manche Autos haben Nitro. Driften lädt es, Zünden mit Shift.'],[85,'Crews stehen an ihren Treffpunkten. Bist du dort unbeliebt, warnen sie dich erst.'],[120,'Mit M siehst du alle Reviere und Läden. Mit B wechselst du den Sender.']];
  this.tipI=this.tipI||0;if(this.tipI<T.length&&this.t>T[this.tipI][0]&&!M.cur&&!this.war){Game.say(T[this.tipI][1]);this.tipI++}void dt},
 attractCam(dt){const c=this.cam;let t=this.attractCar;
  if(!t||!World.cars.includes(t)||t.dead||!t.driver){t=this.attractCar=pick(World.cars.filter(k=>k.driver&&hypot(k.x-c.x,k.y-c.y)<30))||null}
  if(t){c.x+=(t.x-c.x)*min(1,dt*1.2);c.y+=(t.y-c.y)*min(1,dt*1.2);c.vx=t.vx;c.vy=t.vy}},
 ringPhones(dt){
  if(M.cur)return;const f=this.focus();
  for(const ph of this.phones){ph.ring-=dt;if(ph.ring<=0){ph.ring=3.2;if(this.ownedBy(ph.g).length&&M.allowed(ph)&&dist(ph,f)<13){ph.shake=1.2;Snd.play('phone',clamp(1.1-dist(ph,f)/13,.1,1))}}if(ph.shake>0)ph.shake-=dt}},
 snapshotSave(){return{city:CITY_V,street:Street.save(),heist:Heist.save(),ruf:this.ruf||0,garage:Garage.save(),werkzeug:Werkzeug.save(),tt:TT.save(),lose:this.lose||0,tears:this.tears||0,money:this.money,clock:this.clock,papers:this.papers.slice(),cityKey:this.cityKey,lives:this.lives,respect:this.respect.slice(),inv:{...this.inv},wp:this.wp,hefte:this.hefte,done:this.phones.map(p=>p.done),own:World.blocks.list.filter(b=>b.claim).map(b=>b.owner),stats:this.stats,at:Date.now(),level:this.levelId,taken:this.picksL.filter(k=>k.p==='heft'&&k.t>1e5).map(k=>k.x+','+k.y)}},
 applySave(s){if(s.city!==CITY_V&&World.L&&World.L.dz){s={...s,own:[],done:[],street:s.street?{...s.street,sec:[],est:[]}:s.street};setTimeout(()=>Game.say('Die Stadt wurde umgebaut: Blöcke und Immobilien fangen neu an, Geld und Sachen bleiben.'),1500)}Street.load(s.street);Heist.load(s.heist);TT.load(s.tt);this.lose=Number.isFinite(s.lose)?max(0,round(s.lose)):0;this.ruf=Number.isFinite(s.ruf)?max(0,s.ruf|0):0;Garage.load(s.garage);Werkzeug.load(s.werkzeug);this.tears=Number.isFinite(s.tears)?clamp(s.tears,0,999):0;Tear.stubs();this.money=s.money||0;this.papers=Array.isArray(s.papers)?s.papers.slice():[];this.cityKey=!!s.cityKey;this.clock=Number.isFinite(s.clock)?s.clock:8.5;this.lives=s.lives??6;this.respect=(s.respect||[0,0,0]).slice();this.inv=s.inv&&s.inv.faust?{...s.inv}:{faust:1};this.wp=this.inv[s.wp]?s.wp:'faust';this.hefte=s.hefte||0;this.stats=s.stats||{m:0,blocks:0};
  (s.done||[]).forEach((d,i)=>{if(this.phones[i])this.phones[i].done=d});
  const cl=World.blocks.list.filter(b=>b.claim);(s.own||[]).forEach((o,i)=>{if(cl[i])cl[i].owner=o});World.chunks.dirtyAll();
  for(const k of this.picksL)if(k.p==='heft'&&(s.taken||[]).includes(k.x+','+k.y))k.t=1e9},
 autosave(){if(this.test||Net.on)return;Store.saveGame(this.snapshotSave())}
};
/* Autobombe beim Aussteigen */
{const ex=Game.exitCar;Game.exitCar=function(){const c=this.car;ex.call(this);if(c&&c.bomb){c.bomb=false;Game.say('Autobombe läuft: 4 Sekunden!');const owner=this.player;setTimeout(()=>{if(!c.dead&&World.cars.includes(c)){c.lastHitBy=owner;c.hp=0;explodeCar(c)}},4000)}}}
