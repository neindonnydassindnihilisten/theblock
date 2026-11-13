/* Mehrspieler über den Room-Dienst.
   Der Gastgeber rechnet die ganze Stadt. Gäste steuern ihre eigene Figur und ihr Auto
   und schicken das als Presence. Der Gastgeber antwortet mit einem Schnappschuss der
   Umgebung aller Gäste, ebenfalls als Presence. Events werden nicht benutzt. */
const NET_HOST_HZ=15,NET_GUEST_HZ=15,NET_MAX=4,NET_BUDGET=3900;
const WPI=WEAPON_ORDER,NET_ACTS=['cower','punch','argue','hand'];
const NETFIG=[],NETFIGIX=new Map();let PICKKEYS=[];
function netFigs(){PICKKEYS=Object.keys(PICKS);if(NETFIG.length)return;const add=(f,type)=>{if(!f||NETFIGIX.has(f))return;NETFIGIX.set(f,NETFIG.length);NETFIG.push({fig:f,type})};
 for(const c of CIVFIG)add(c.fig,c.type);for(const t of CREWFIG)for(const f of t)add(f);for(const f of COPFIG)add(f);for(const f of BOSSFIG)add(f)}
/* Kompakte Zahlen in Zeichen (64 Werte pro Zeichen), damit mehr Figuren in die 4 KiB passen */
const NB64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',NB64IX=new Int16Array(128).fill(-1);for(let i=0;i<64;i++)NB64IX[NB64.charCodeAt(i)]=i;
const enc=(v,n)=>{const mx=64**n-1;v=clamp(round(v),0,mx);let s='';for(let i=0;i<n;i++){s=NB64[v&63]+s;v=floor(v/64)}return s};
const dec=(s,i,n)=>{let v=0;for(let k=0;k<n;k++){const c=NB64IX[s.charCodeAt(i+k)&127];if(c<0)return -1;v=v*64+c}return v};
const pack=(arr,len)=>{const out=[];let cur='';for(const r of arr){if(cur.length+len>990){out.push(cur);cur=''}cur+=r}if(cur)out.push(cur);return out};
const unpack=(A,len,fn)=>{if(!Array.isArray(A))return;for(const s of A){if(typeof s!=='string')continue;for(let i=0;i+len<=s.length;i+=len)fn(s,i)}};
const ang64=a=>((round((((a%TAU)+TAU)%TAU)/TAU*64))&63),ang4k=a=>((round((((a%TAU)+TAU)%TAU)/TAU*4096))&4095);
const r2=v=>round(v*100)/100,numOr=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
function cleanName(n){return String(n||'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14)||'Gast'}
function cleanLook(o,name){o=o&&typeof o==='object'?o:{};const col=v=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:undefined,one=(v,L)=>L.some(x=>x[0]===v)?v:undefined;
 const r={skin:col(o.skin),hair:one(o.hair,HAIRS),hairCol:col(o.hairCol),hatCol:col(o.hatCol),top:one(o.top,TOPS),topCol:col(o.topCol),topCol2:col(o.topCol2),legs:one(o.legs,LEGSL),legCol:col(o.legCol),shoeCol:col(o.shoeCol),chain:!!o.chain,shades:!!o.shades,num:typeof o.num==='string'?o.num.replace(/[^0-9A-Za-z]/g,'').slice(0,3):'',capTxt:typeof o.capTxt==='string'?o.capTxt.replace(/[^0-9A-Za-z]/g,'').slice(0,6):'',img:typeof o.img==='string'&&FIGIMG[o.img]?o.img:undefined};
 for(const k in r)if(r[k]===undefined)delete r[k];const kit=KIT.clean(o.kit);if(kit){r.kit=kit;delete r.img}const lk=looksFrom({...r,back:cleanName(name).slice(0,10)});if(kit)KIT.apply(lk);return lk}
function myLook(){const L=Style.look,o={};for(const k of['skin','hair','hairCol','hatCol','top','topCol','topCol2','legs','legCol','shoeCol','chain','shades','num','capTxt','img'])if(L[k]!==undefined)o[k]=L[k];if(L.kit){o.kit=Object.assign({},L.kit,{draw:null});delete o.img}return o}

const Net={on:false,host:false,client:false,room:null,gr:null,code:'',name:'',team:CREW,remotes:[],
 dmg:0,firing:false,fq:0,aim:0,acts:[],aSeq:0,sp:[],spSeq:0,E:[],eSeq:0,sendT:0,recent:[],tp:-1,mySlot:-1,
 cars:new Map(),peds:new Map(),others:new Map(),shotSeen:new Set(),
 /* --- Verbindung --- */
 async getRoom(){if(this.room)return this.room;try{if(window.claude&&window.claude.use)this.room=await window.claude.use('room')}catch(e){this.room=null}return this.room||null},
 me(){const P=this.gr?this.gr.peers():[];return P.find(p=>p.isMe&&p.sameTab!==false)},
 myPeer(){const m=this.me();return m?m.peer:''},
 hostPeer(){const P=this.gr?this.gr.peers():[];return P.find(p=>!p.isMe&&p.presence&&p.presence.r==='h')},
 games(){const R=this.room;if(!R)return[];return R.peers().filter(p=>!p.isMe&&p.presence&&p.presence.lob&&typeof p.presence.lob.c==='string').map(p=>({c:p.presence.lob.c.replace(/[^a-z0-9]/g,'').slice(0,8),n:cleanName(p.presence.lob.n),p:clamp(numOr(p.presence.lob.p,1),1,9),tm:[0,1,2,3].includes(p.presence.lob.tm)?p.presence.lob.tm:CREW})).filter(g=>g.c)},
 reset(){Object.assign(this,{on:false,host:false,client:false,gr:null,code:'',remotes:[],dmg:0,firing:false,fq:0,acts:[],aSeq:0,sp:[],spSeq:0,E:[],eSeq:0,sendT:0,recent:[],tp:-1,mySlot:-1,eSeen:-1,off:undefined,lastHP:null,lostT:0,statics:null,ownStr:'',spr:null,lobP:0});
  this.cars=new Map();this.peds=new Map();this.others=new Map();this.shotSeen=new Set()},
 async startHost(name,team){const R=await this.getRoom();if(!R)return false;this.reset();
  this.code=Math.random().toString(36).replace(/[^a-z0-9]/g,'').slice(0,5)||'block';
  try{this.gr=await R.join('tb-'+this.code)}catch(e){return false}
  Object.assign(this,{on:true,host:true,client:false,name:cleanName(name),team});
  this.gr.presence({r:'h',n:this.name,tm:team,lk:myLook()}).catch(()=>{});
  this.lobby();return true},
 lobby(){const n=1+this.remotes.length;if(n===this.lobP||!this.room)return;this.lobP=n;this.room.presence({lob:{c:this.code,n:this.name,p:n,tm:this.team}}).catch(()=>{})},
 async startJoin(code,name,team){const R=await this.getRoom();if(!R)return 'noroom';this.reset();
  try{this.gr=await R.join('tb-'+code)}catch(e){return 'none'}
  Object.assign(this,{code,name:cleanName(name),team});
  this.gr.presence({r:'g',n:this.name,tm:team,lk:myLook()}).catch(()=>{});
  const t0=Date.now();
  while(Date.now()-t0<12000){await new Promise(r=>setTimeout(r,150));const h=this.hostPeer();if(!h||!h.presence.s)continue;
   const me=this.myPeer();if(h.presence.s.P&&h.presence.s.P.some(e=>e[0]===me)){Object.assign(this,{on:true,client:true,host:false});return 'ok'}
   if(Date.now()-t0>5000&&(h.presence.s.P||[]).length>=NET_MAX){this.leave();return 'full'}}
  this.leave();return 'none'},
 started(){netFigs();this.statics=Game.picksL.filter(k=>k.ttl===undefined);this.ownStr=this.owners();if(this.client){this.cars=new Map();this.peds=new Map();this.others=new Map()}},
 leave(){try{if(this.gr)this.gr.leave()}catch(e){}if(this.room&&this.host)this.room.presence({lob:null}).catch(()=>{});
  if(this.on)for(const r of this.remotes)World.peds=World.peds.filter(p=>p!==r);this.reset()},
 end(msg){this.leave();UI.title();UI.slip({title:'Runde vorbei',body:`<p>${esc(msg)}</p>`,buttons:[{t:'Okay',pri:true,fn:()=>UI.closeModal()}]})},
 /* --- Gemeinsame Helfer --- */
 slotOf(p){if(p===Game.player)return this.host?0:this.mySlot;return p.slot??-1},
 act(k,a){this.acts.push([++this.aSeq,k,a??0]);if(this.acts.length>6)this.acts.shift();this.sendT=0},
 ev(k,...a){this.E.push([++this.eSeq,k,...a.map(v=>typeof v==='number'?r2(v):v)]);if(this.E.length>14)this.E.shift()},
 evSay(p,s,t){if(!p.id||!this.remotes.some(r=>r.view&&abs(p.x-r.view.cx)<r.view.hw+1&&abs(p.y-r.view.cy)<r.view.hh+1))return;this.ev('S',p.id,String(s).slice(0,80),t)},
 evMark(x,y,m){if(!this.remotes.length)return;this.ev('m',x,y,m.k,m.r||0,m.s||0,m.c||'',m.x2??null,m.y2??null,-1)},
 tell(p,a,b){if(p===Game.player){if(a)Hud.banner(a,b);else Game.say(b);return}if(p&&p.remote)this.ev('T',p.slot,a||'',b||'')},
 dupe(k,x,y,r=2.5){return this.recent.some(q=>q.k===k&&World.t-q.t<.9&&hypot(q.x-x,q.y-y)<r)},
 mine(k,x,y){this.recent.push({k,x,y,t:World.t});if(this.recent.length>20)this.recent.shift()},
 spray(x1,y1,x2,y2,col){const now=World.t;let s=this.spr;if(!s||now-s.t>.3||s.col!==col)s=this.spr={x:x1,y:y1,t:now,e:now,col};s.t=now;
  if(now-s.e>=.08){s.e=now;if(this.host)this.ev('m',x2,y2,'spray',0,irnd(1,9999),col,s.x,s.y,0);else{this.sp.push([++this.spSeq,r2(s.x),r2(s.y),r2(x2),r2(y2),max(0,CANS.indexOf(col))]);if(this.sp.length>8)this.sp.shift()}s.x=x2;s.y=y2}},
 owners(){let s='';for(const b of World.blocks.list)if(b.claim)s+=String.fromCharCode(49+b.owner);return s},
 players(){const L=[];if(Game.player)L.push({p:Game.player,name:Net.name||'Du',team:Game.myTeam,money:Game.money,me:true});
  if(this.host)for(const r of this.remotes)L.push({p:r,name:r.name,team:r.team,money:r.money});
  if(this.client)for(const o of this.others.values())L.push({p:o,name:o.name,team:o.team,money:o.money});return L},
 otherPos(){return this.players().filter(q=>!q.me&&!q.p.dead).map(q=>({...tgtPos(q.p),team:q.team,name:q.name}))},
 drawNames(g){const R=Render;g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.textBaseline='middle';const fs=max(12,R.view.zoom*.26)|0;g.font=`${fs}px "Permanent Marker", sans-serif`;
  for(const q of this.players()){if(q.me||q.p.dead)continue;const o=tgtPos(q.p);if(!isOnScreen(o,1))continue;const[px,py]=R.scr(o.x,o.y);const y=py-R.view.zoom*(q.p.car?.75:1.25);
   g.lineWidth=4;g.strokeStyle='#fff';g.lineJoin='round';g.strokeText(q.name,px,y);g.fillStyle=(GANGS[q.team]||GANGS[CREW]).color;g.fillText(q.name,px,y)}},
 /* ===================== Gastgeber ===================== */
 hostStep(dt){
  const P=this.gr.peers(),seen=new Set();
  for(const q of P){if(q.isMe||q.kind==='agent')continue;const pr=q.presence;if(!pr||pr.r!=='g')continue;seen.add(q.peer);
   let rp=this.remotes.find(r=>r.peer===q.peer);
   if(!rp){if(this.remotes.length>=NET_MAX-1)continue;rp=this.addRemote(q)}
   if(pr!==rp.lastPr){rp.lastPr=pr;this.applyIn(rp,pr.i)}}
  for(const rp of this.remotes.slice())if(!seen.has(rp.peer))this.dropRemote(rp);
  for(const rp of this.remotes)this.stepRemote(rp,dt);
  this.lobby();
  const now=performance.now();if(now-(this.lastSend||0)>=1000/NET_HOST_HZ-4){this.lastSend=now;this.sendSnap()}},
 addRemote(q){const pr=q.presence,team=[0,1,2,3].includes(pr.tm)?pr.tm:CREW,name=cleanName(pr.n),at=Game.spawnFor(team);
  const p=spawnPed(at.x,at.y,team,{state:'remote',hp:100,maxhp:100,speed:3.6});
  Object.assign(p,{isPlayer:true,remote:true,keep:true,peer:q.peer,name,fig:cleanLook(pr.lk,name),inv:{faust:1,pistole:24},wp:'pistole',money:0,tp:1,aseq:0,spseq:0,dmT:null,fqSeen:null,fqPend:0,cd:0,ai:0,seat:null,shield:Game.t+3,view:null,swim:0,color:'#26262a',kills:0,padT:0});
  p.slot=[1,2,3].find(s=>!this.remotes.some(r=>r.slot===s));
  this.remotes.push(p);Game.say(name+' ist dabei.');Snd.play('pick');Hud.dirty=true;return p},
 dropRemote(rp){const c=rp.car;if(c){if(c.driver===rp){c.driver=null;c.rdrv=false;c.keep=false}c.pass=c.pass.filter(q=>q!==rp)}
  World.peds=World.peds.filter(p=>p!==rp);this.remotes=this.remotes.filter(r=>r!==rp);Game.say(rp.name+' ist raus.');Hud.dirty=true},
 applyIn(rp,i){
  if(!i||typeof i!=='object')return;const L=World.L;
  if(Array.isArray(i.v)&&i.v.length===4)rp.view={cx:numOr(i.v[0],rp.x),cy:numOr(i.v[1],rp.y),hw:clamp(numOr(i.v[2],10),4,40),hh:clamp(numOr(i.v[3],8),4,40)};
  rp.ai=numOr(i.ai,rp.a);rp.firing=!!i.f;
  if(typeof i.fq==='number'){if(rp.fqSeen===null)rp.fqSeen=i.fq;if(i.fq>rp.fqSeen){rp.fqPend=min(3,rp.fqPend+(i.fq-rp.fqSeen));rp.fqSeen=i.fq}}
  if(typeof i.wp==='string'&&rp.inv[i.wp]>0)rp.wp=i.wp;
  if(i.tp===rp.tp&&!rp.dead){const c=rp.car;
   if(c){if(c.driver===rp&&Array.isArray(i.c)&&i.c[0]===c.id){c.nx=clamp(numOr(i.c[1],c.x),.5,L.w-.5);c.ny=clamp(numOr(i.c[2],c.y),.5,L.h-.5);c.na=numOr(i.c[3],c.a);c.vx=clamp(numOr(i.c[4],0),-40,40);c.vy=clamp(numOr(i.c[5],0),-40,40);c.av=clamp(numOr(i.c[6],0),-20,20);c.z=clamp(numOr(i.c[7],0),0,3);c.netT=Game.t;if(hypot(c.nx-c.x,c.ny-c.y)>4){c.x=c.nx;c.y=c.ny;c.a=c.na}}rp.x=c.x;rp.y=c.y}
   else if(typeof i.x==='number'){rp.nx=clamp(i.x,.3,L.w-.3);rp.ny=clamp(numOr(i.y,rp.y),.3,L.h-.3);if(hypot(rp.nx-rp.x,rp.ny-rp.y)>3){rp.x=rp.nx;rp.y=rp.ny}rp.a=numOr(i.a,rp.a);rp.walk=numOr(i.w,rp.walk)}}
  rp.tg=typeof i.tg==='number'?i.tg:0;
  if(typeof i.dm==='number'){if(rp.dmT===null)rp.dmT=i.dm;if(i.dm>rp.dmT){const d=min(200,i.dm-rp.dmT);rp.dmT=i.dm;if(rp.car&&rp.car.driver===rp)damageCar(rp.car,d,null)}}
  if(Array.isArray(i.A))for(const a of i.A){if(!Array.isArray(a)||typeof a[0]!=='number'||a[0]<=rp.aseq)continue;rp.aseq=a[0];this.doAct(rp,a[1],a[2])}
  if(Array.isArray(i.S))for(const q of i.S){if(!Array.isArray(q)||typeof q[0]!=='number'||q[0]<=rp.spseq||q.length<6)continue;rp.spseq=q[0];
   const x1=numOr(q[1],0),y1=numOr(q[2],0),x2=numOr(q[3],0),y2=numOr(q[4],0);if(!L.inb(floor(x2),floor(y2))||hypot(x2-x1,y2-y1)>6)continue;const col=CANS[q[5]]||CANS[0],s=irnd(1,9999);
   World.chunks.mark(x2,y2,{k:'spray',x2:x1,y2:y1,c:col,s});this.ev('m',x2,y2,'spray',0,s,col,x1,y1,rp.slot)}},
 doAct(rp,k,a){
  const B=World.blocks.list;
  switch(k){
   case'e':{const c=World.cars.find(c=>c.id===a);if(c)this.remoteEnter(rp,c);break}
   case'x':this.remoteExit(rp);break;
   case'g':{const v=a|0,x=floor(v/4096)/4,y=(v%4096)/4;Game.addPing(x,y,rp.team,rp.name);this.ev('g',x,y,rp.team);break}
   case'b':this.remoteBuy(rp,a);break;
   case't':{const b=B[a];if(!b||!b.claim||!b.tag||rp.dead||dist(rp,b.tag)>3)break;
    if(b.owner===NONE||(Game.war&&Game.war.b===b&&Game.war.phase==='tag'&&Game.war.by.team===rp.team))Game.conquer(b,rp.team,rp);break}
   case'w':{const b=B[a];if(!b||!b.claim||!b.tag||rp.dead||dist(rp,b.tag)>3||b.owner===NONE||b.owner===rp.team)break;
    if(Game.war){this.tell(rp,'','Es läuft schon ein Revierkampf um '+Game.war.b.name+'.');break}Game.startWar(b,rp);break}}},
 remoteBuy(rp,k){const near=t=>Game.shops.some(s=>s.s===t&&dist(s,rp)<3),pay=v=>{if(rp.money<v)return false;rp.money-=v;return true};
  if(typeof k!=='string')return;
  if(WEAPONS[k]&&WEAPONS[k].price&&near('waffen')){if(pay(rp.inv[k]>0&&!WEAPONS[k].melee?WEAPONS[k].muni:WEAPONS[k].price)){rp.inv[k]=(rp.inv[k]||0)+WEAPONS[k].ammo;rp.wp=k}}
  else if(k==='armor'&&near('waffen')){if(pay(PREIS.jacke))rp.armor=100}
  else if(k==='heal'&&near('waffen')){if(pay(PREIS.verband))rp.hp=100}
  else if(k==='dose'&&near('waffen'))pay(PREIS.dosen);
  else if(k==='klinik'&&near('klinik')){if(pay(PREIS.praxis))rp.hp=100}},
 eject(rp,c){if(c.driver===rp){c.driver=null;c.rdrv=false}c.pass=c.pass.filter(q=>q!==rp);rp.car=null;rp.seat=null;Game.placeBeside(rp,c);rp.tp++;this.tell(rp,'','Du wurdest aus dem Wagen gezogen.')},
 remoteEnter(rp,c){
  if(rp.dead||rp.car||c.dead||c.sunk||c.remove!==undefined||hypot(c.x-rp.x,c.y-rp.y)>2.6)return;
  const d=c.driver;
  if(d&&d.isPlayer){
   if(d.team===rp.team){if(c.pass.length<3){c.pass.push(rp);rp.car=c;rp.seat='pass';rp.tp++}return}
   if(hypot(c.vx,c.vy)>7.5){this.tell(rp,'','Der fährt zu schnell.');return}
   if(d===Game.player){Game.exitCar();Game.say(rp.name+' hat dir den Wagen abgenommen.')}else this.eject(d,c)}
  else if(d){if(hypot(c.vx,c.vy)>7.5){this.tell(rp,'','Der fährt zu schnell.');return}const cop=d.team===COP;pullDriver(c,rp);Snd.play('door',isOnScreen(c)?1:.2);if(cop)Game.crime(14,c)}
  for(const q of c.pass.slice())if(q.isPlayer&&q.team!==rp.team){if(q===Game.player)Game.exitCar();else this.eject(q,c)}
  for(const q of c.pass.slice())if(!q.isPlayer){c.pass=c.pass.filter(k=>k!==q);throwOut(q,c,rp,-1,true)}
  c.driver=rp;rp.car=c;rp.seat='drive';c.rdrv=true;c.ai=null;c.keep=true;c.parked=false;c.path=[];c.thr=0;rp.tp++},
 remoteExit(rp){const c=rp.car;if(!c)return;if(c.driver===rp){c.driver=null;c.rdrv=false;c.keep=false;c.thr=0;c.steer=0;c.hb=false}else c.pass=c.pass.filter(q=>q!==rp);
  Game.placeBeside(rp,c);rp.car=null;rp.seat=null;rp.tp++},
 stepRemote(rp,dt){
  if(rp.dead){rp.deadT+=dt;rp.respT-=dt;if(rp.respT<=0)this.respawnRemote(rp);return}
  if(rp.car&&(!World.cars.includes(rp.car)||rp.car.dead)){rp.car=null;rp.seat=null;rp.tp++}
  if(rp.car){rp.x=rp.car.x;rp.y=rp.car.y}else if(rp.nx!==undefined){const k=min(1,dt*14);rp.x+=(rp.nx-rp.x)*k;rp.y+=(rp.ny-rp.y)*k}
  if(!rp.car&&tileAt(rp.x,rp.y)===T.WATER){rp.swim+=dt;if(rp.swim>45)this.hurtRemote(rp,dt*7,null,'water')}else rp.swim=max(0,rp.swim-dt*6);
  rp.cd-=dt;if((rp.firing||rp.fqPend>0)&&rp.cd<=0)this.fireRemote(rp);
  if(rp.flash>0)rp.flash-=dt;
  const pos=rp.car||rp;
  for(const k of Game.picksL){if(k.t>0||k.hid||(k.ttl!==undefined&&k.ttl<=0))continue;if(abs(k.x-pos.x)>1||abs(k.y-pos.y)>1)continue;if(hypot(k.x-pos.x,k.y-pos.y)<(rp.car?.85:.6))this.takeRemote(rp,k)}
  this.padsRemote(rp,dt)},
 fireRemote(rp){
  rp.fqPend=max(0,rp.fqPend-1);const c=rp.car;let a=rp.ai;
  if(rp.tg){const t=World.peds.find(q=>q.id===rp.tg);const o=c||rp;if(t&&!t.dead){const q=tgtPos(t),d=hypot(q.x-o.x,q.y-o.y),ta=atan2(q.y-o.y,q.x-o.x);if(d<13&&abs(angDiff(a,ta))<.6)a=ta}}
  if(c&&c.d.gun&&c.driver===rp){if(Game.t>(c.nextGun||0)){c.nextGun=Game.t+1.1;fireWeapon(rp,'rakete',a,c.x+cos(a)*1.1,c.y+sin(a)*1.1,rp);const s=World.shots[World.shots.length-1];if(s)s.ownCar=c}rp.cd=.3;return}
  if(!(rp.inv[rp.wp]>0))rp.wp='faust';const w=WEAPONS[rp.wp];
  if(w.melee&&c)return;
  const src=c||rp;fireWeapon(rp,rp.wp,a,src.x+cos(a)*(c?.65:.3),src.y+sin(a)*(c?.65:.3),rp);
  if(c){const s=World.shots[World.shots.length-1];if(s)s.ownCar=c}
  rp.cd=w.rate;rp.flash=.06;
  if(!w.melee){rp.inv[rp.wp]--;Game.loud(src);if(rp.inv[rp.wp]<=0){delete rp.inv[rp.wp];rp.wp='faust'}}},
 takeRemote(rp,k){
  if(k.ttl!==undefined){
   if(k.p==='cash'){rp.money+=k.amt||PREIS.von(PREIS.fund);k.ttl=0;return}
   if(k.p==='ammo'){const list=WPI.filter(w=>w!=='faust'&&rp.inv[w]);const w=list.includes(rp.wp)?rp.wp:(list[0]||'pistole');rp.inv[w]=(rp.inv[w]||0)+max(3,WEAPONS[w].ammo>>2);if(rp.wp==='faust')rp.wp=w;k.ttl=0;this.tell(rp,'','Munition: '+WEAPONS[w].name);return}
   if(WEAPONS[k.p]){const w=WEAPONS[k.p];rp.inv[k.p]=(rp.inv[k.p]||0)+max(2,w.ammo>>2);if(rp.wp==='faust')rp.wp=k.p;k.ttl=0;this.tell(rp,'',w.name+' aufgesammelt')}
   return}
  const def=PICKS[k.p];if(!def||k.p==='heft')return;
  if(def.wp){const w=WEAPONS[def.wp];rp.inv[def.wp]=(rp.inv[def.wp]||0)+max(4,w.ammo>>1);rp.wp=def.wp;k.t=45;this.tell(rp,'',def.name)}
  else if(k.p==='heal'&&rp.hp<100){rp.hp=min(100,rp.hp+45);k.t=60;this.tell(rp,'','Pflaster')}
  else if(k.p==='armor'){rp.armor=min(100,(rp.armor||0)+60);k.t=60;this.tell(rp,'','Bomberjacke: fängt Treffer ab')}
  else if(k.p==='geld'){rp.money+=PREIS.kiste;k.t=60;this.tell(rp,'','Kohle')}},
 padsRemote(rp,dt){const c=rp.car;if(!c||c.driver!==rp){rp.padT=0;return}
  if(hypot(c.vx,c.vy)>=1.2){rp.padT=0;return}
  const s=Game.shops.find(s=>dist(s,c)<1.5&&['lack','presse','klinik'].includes(s.s));if(!s){rp.padT=0;return}
  rp.padT+=dt;if(rp.padT<.5)return;rp.padT=-3;
  if(s.s==='lack'){if(rp.money<PREIS.lack)this.tell(rp,'','Neu lackieren kostet '+fmt(PREIS.lack)+'.');else{rp.money-=PREIS.lack;Game.heat=0;Game.updWanted();c.hp=c.maxhp;c.burn=0;c.color=pick(CARPAL.filter(k=>k!==c.color));Fx.confetti(c.x,c.y,14);this.tell(rp,'','Frisch lackiert, repariert, Fahndung weg.')}}
  else if(s.s==='presse'){if(c.type==='panzer'){this.tell(rp,'','Der Panzer passt nicht in die Presse.');return}const v=round(c.d.val*(c.hp/c.maxhp));rp.money+=v;this.tell(rp,'',`${c.d.name} gepresst: +${fmt(v)}`);this.remoteExit(rp);c.dead=true;c.remove=0;Fx.smoke(c.x,c.y,2)}
  else if(s.s==='klinik'&&rp.hp<100&&rp.money>=PREIS.praxis){rp.money-=PREIS.praxis;rp.hp=100;this.tell(rp,'','Verarztet. -'+fmt(PREIS.praxis))}},
 hurtRemote(p,d,by,how){if(p.dead||p.shield>Game.t)return;if(by&&how!=='water')d*=.62;if(p.armor>0){const a=min(p.armor,d*.75);p.armor-=a;d-=a}p.hp-=d;p.hit=.14;
  if(by&&!by.isPlayer&&by.team>=0&&!by.dead&&!by.target)by.target=p;if(p.hp<=0)this.killRemote(p,by,how)},
 killRemote(p,by,how){if(p.dead)return;p.hp=0;const c=p.car;
  if(c){p.x=c.x;p.y=c.y;if(c.driver===p){c.driver=null;c.rdrv=false}c.pass=c.pass.filter(q=>q!==p);p.car=null;p.seat=null}
  p.dead=true;p.deadT=0;p.respT=3.4;p.tp++;p.burn=0;
  const col=(GANGS[p.team]||GANGS[CREW]).color;Fx.inkburst(p.x,p.y,col);World.chunks.mark(p.x,p.y,{k:'ink',r:16,s:irnd(1,9999),c:col});
  if(p.wp!=='faust')Game.drop(p.x,p.y,p.wp);p.inv={faust:1};p.wp='faust';p.money=round(p.money*.9);
  this.ev('D',p.slot,how==='water'?'GECROSST':'GECROSST');this.credit(by,p)},
 onPlayerDeath(p,by){if(!this.host)return;if(Game.wp!=='faust')Game.drop(p.x,p.y,Game.wp);this.credit(by,p)},
 credit(by,victim){if(!by||!by.isPlayer||by===victim)return;
  if(by===Game.player){Game.say(`Du hast ${victim.name} gecrosst.`)}else{by.kills++;this.tell(by,'',`Du hast ${victim===Game.player?this.name:victim.name} gecrosst.`)}
  if(victim===Game.player)Game.say(`${by.name} hat dich gecrosst.`);else this.tell(victim,'',`${by===Game.player?this.name:by.name} hat dich gecrosst.`)},
 respawnRemote(rp){const k=Game.shops.filter(s=>s.s==='klinik').sort((a,b)=>dist(a,rp)-dist(b,rp))[0];const at=k||Game.spawnFor(rp.team);
  Object.assign(rp,{x:at.x,y:at.y,dead:false,hp:100,armor:0,burn:0,swim:0,state:'remote',shield:Game.t+3,target:null});rp.tp++},
 onKill(by,p,how){let pts=10;if(p.team>=0&&p.team<3)pts=50;if(p.team===COP){pts=100;Game.crime(24,p)}if(p.team===NONE)Game.crime(how==='car'?5:6,p);
  by.kills++;if(p.boss&&Game.war)Game.war.bossDead=true},
 income(){for(const rp of this.remotes){const n=Game.ownedBy(rp.team).length;if(!n)continue;const v=PREIS.r(n*PREIS.schutzgeld[1]*30/PREIS.stunde);rp.money+=v;this.tell(rp,'',`Einnahmen aus ${n} ${n===1?'Block':'Blöcken'}: +${fmt(v)}`)}},
 invArr(inv){const a=[];for(const k in inv){const i=WPI.indexOf(k);if(i>0&&inv[k]>0)a.push(i,inv[k])}return a},
 sendSnap(){
  const T=round(performance.now());
  if(!this.remotes.length){if(!this.idleSent){this.idleSent=true;this.gr.presence({s:{v:2,t:T,P:this.encPlayers(),C:[],D:[],S:[],T:[],K:[],X:[],W:0,R:0,w:Game.wanted,r:Game.respect.map(round),E:[]},o:this.owners()}).catch(()=>{})}return}
  this.idleSent=false;
  const V=this.remotes.filter(r=>r.view).map(r=>r.view),sent=this.sent||(this.sent=new Set()),now=new Set();
  const dv=o=>{let m=1e9;for(const v of V){const d=max(abs(o.x-v.cx)-v.hw,abs(o.y-v.cy)-v.hh);if(d<m)m=d}return m};
  const pr=o=>dv(o)-(sent.has(o.id)?2.5:0);
  const x8=v=>v*8,skin=p=>p.isPlayer?7:max(0,SKINS.indexOf(p.fig&&p.fig.skin))+1,CK=Object.keys(CARS);
  const cars=World.cars.filter(c=>!(c.sunk&&c.remove===undefined)&&dv(c)<6).map(c=>[pr(c),c]).sort((a,b)=>a[0]-b[0]).slice(0,40).map(e=>e[1]);
  const C=cars.map(c=>{now.add(c.id);const occ=(c.driver?skin(c.driver):0)|(min(3,c.pass.length)<<3)|((c.pass[0]?skin(c.pass[0]):0)<<5);
   return enc(c.id,4)+enc(CK.indexOf(c.type),1)+enc(CARPAL.indexOf(c.color)+1,1)+enc(x8(c.x),2)+enc(x8(c.y),2)+enc(ang4k(c.a),2)+enc(c.z*20,1)+enc((c.dead?1:0)|(c.burn>0?2:0)|(c.sunk?4:0)|(c.type==='cop'&&c.ai==='chase'?8:0)|(c.bomb?16:0),1)+enc(clamp(c.hp/c.maxhp,0,1)*63,1)+enc(occ,2)});
  const peds=World.peds.filter(p=>!p.car&&!p.isPlayer&&!(p.dead&&p.deadT>13)&&dv(p)<5).map(p=>[pr(p),p]).sort((a,b)=>a[0]-b[0]).slice(0,150).map(e=>e[1]);
  const D=peds.map(p=>{now.add(p.id);const fi=NETFIGIX.get(p.fig),shown=p.wp!=='faust'&&(p.state==='fight'||p.state==='cop')?WPI.indexOf(p.wp):0;
   const fl=(p.dead?1:0)|(p.state==='knock'?2:0)|(p.burn>0?4:0)|(p.state==='dance'?8:0)|(p.state==='watch'?16:0)|(p.boss?32:0)|(p.bag?64:0)|(p.mv?128:0);
   return enc(p.id,4)+enc(x8(p.x),2)+enc(x8(p.y),2)+enc(ang64(p.a),1)+enc(fi===undefined?0:fi+1,1)+enc(p.team+2,1)+enc(max(0,shown),1)+enc(fl,2)+enc(p.act?NET_ACTS.indexOf(p.act)+1:0,1)});
  const shots=World.shots.filter(b=>dv(b)<3).sort((a,b)=>b.id-a.id).slice(0,24);
  const S=shots.map(b=>enc(b.id,4)+enc(max(0,WPI.indexOf(b.w)),1)+enc(x8(b.x),2)+enc(x8(b.y),2)+enc(b.vx*50+2048,2)+enc(b.vy*50+2048,2)+enc(b.life*25,1)+enc(b.owner&&b.owner.isPlayer?this.slotOf(b.owner)+1:0,1));
  const x10=v=>round(v*10);
  const Th=World.thrown.filter(b=>dv(b)<4).slice(-6).map(b=>[b.id,b.k==='tinte'?0:b.k==='flasche'?2:1,x10(b.x),x10(b.y),x10(b.z),x10(b.vx),x10(b.vy),x10(b.vz),round(b.t*100),b.owner&&b.owner.isPlayer?this.slotOf(b.owner):-1]);
  const X=Game.picksL.filter(k=>k.ttl>0&&dv(k)<3).slice(-20).map(k=>[x10(k.x),x10(k.y),PICKKEYS.indexOf(k.p)]);
  const K=[];this.statics.forEach((k,i)=>{if(k.t>0)K.push(i)});
  const B=World.blocks.list,w=Game.war,r=Game.raid,o=this.owners();
  const base={v:2,t:T,P:this.encPlayers(),T:Th,X,K:K.slice(0,100),W:w?[B.indexOf(w.b),w.g,w.phase==='tag'?1:0,w.by.team,w.wave,w.waves,w.foes.length]:0,R:r?[B.indexOf(r.b),r.g,ceil(r.t)]:0,w:Game.wanted,cd:Game.copsOut()?0:1,r:Game.respect.map(round),E:this.E.slice(-12)};
  /* Was nicht mehr passt, fällt hinten weg: zuerst Schüsse, dann die entferntesten Figuren und Autos */
  let room=NET_BUDGET-JSON.stringify(base).length-o.length-420;
  const take=(arr,len,share)=>{const n=max(0,min(arr.length,floor(room*share/(len+.02))));return arr.slice(0,n)};
  const Sx=take(S,15,.12);room-=Sx.length*15;const Cx=take(C,17,.3);room-=Cx.length*17;const Dx=take(D,15,1);
  base.C=pack(Cx,17);base.D=pack(Dx,15);base.S=pack(Sx,15);
  this.sent=new Set([...now].filter(id=>Cx.some(e=>dec(e,0,4)===id)||Dx.some(e=>dec(e,0,4)===id)));
  this.gr.presence({s:base,o}).catch(()=>{})},
 encPlayers(){const x10=v=>round(v*10),a10=a=>round((((a%TAU)+TAU)%TAU)*10);
  return [Game.player,...this.remotes].filter(Boolean).map(p=>{const me=p===Game.player,c=p.car,o=c||p;
   return [me?this.myPeer():p.peer,p.id,me?0:p.slot,p.team,round(max(0,p.hp)),round(p.armor||0),round(me?Game.money:p.money),max(0,WPI.indexOf(me?Game.wp:p.wp)),c?c.id:0,(me?Game.seat:p.seat)==='pass'?2:c?1:0,me?0:p.tp,p.dead?1:0,x10(o.x),x10(o.y),a10(p.a),me?[]:this.invArr(p.inv),(me?Game.shield>0:p.shield>Game.t)?1:0]})},
 /* ===================== Gast ===================== */
 clientStep(dt){
  const h=this.hostPeer();
  if(!h){this.lostT=(this.lostT||0)+dt;if(this.lostT>5){this.end('Der Gastgeber ist nicht mehr da. Die Runde ist vorbei.');return}}
  else{this.lostT=0;if(h.presence!==this.lastHP){this.lastHP=h.presence;const pr=h.presence;if(pr.s&&typeof pr.s==='object')this.applySnap(pr.s,pr.o)}}
  Game.t+=dt;World.t+=dt;
  if(Game.dying>0)Game.dying-=dt;if(Game.hurtFlash>0)Game.hurtFlash-=dt;
  Game.control(dt);Game.stepBlocks(dt);
  this.interp();
  const c=Game.car;
  if(c&&Game.seat==='drive'&&!c.dead){stepCar(c,dt);this.pushOwn(c)}
  else if(c&&Game.player){Game.player.x=c.x;Game.player.y=c.y}
  stepShots(dt);stepProps(dt);Fx.step(dt);Game.audio(dt);
  if((this.sendT-=dt)<=0){this.sendT=1/NET_GUEST_HZ;this.sendIn()}},
 pushOwn(c){const L=min(.3,this.dl||.15);for(const o of World.cars){if(o===c||o.sunk||abs(o.z-c.z)>.5)continue;const ox=o.x,oy=o.y;o.x+=(o.vx||0)*L;o.y+=(o.vy||0)*L;const dx=o.x-c.x,dy=o.y-c.y,R=c.rad+o.rad;let s=null;if(dx*dx+dy*dy<=R*R)s=obbSAT(c,o);o.x=ox;o.y=oy;if(!s)continue;
  const ma=c.d.mass,mb=o.d.mass,k=mb/(ma+mb);c.x-=s.nx*s.d*k*1.6;c.y-=s.ny*s.d*k*1.6;const vn=c.vx*s.nx+c.vy*s.ny;if(vn>0){c.vx-=s.nx*vn*1.3*k*2;c.vy-=s.ny*vn*1.3*k*2;if(vn>3.5){Fx.crash((c.x+o.x)/2,(c.y+o.y)/2,vn);Fx.shake(clamp(vn*.04,.12,.5))}}}},
 sendIn(){const p=Game.player,c=Game.car,v=Render.view;if(!p||!this.gr)return;
  const tg=this.aimTarget();
  const i={tg,tp:this.tp,x:r2(p.x),y:r2(p.y),a:r2(p.a),w:r2(p.walk%1000),ai:r2(this.aim),f:this.firing?1:0,fq:this.fq,wp:Game.wp,v:[r2(v.cx),r2(v.cy),r2(v.hw),r2(v.hh)],dm:r2(this.dmg),A:this.acts,S:this.sp};
  if(c&&Game.seat==='drive')i.c=[c.id,r2(c.x),r2(c.y),r2(c.a),r2(c.vx),r2(c.vy),r2(c.av),r2(c.z)];
  this.gr.presence({i}).catch(()=>{})},
 aimTarget(){const p=Game.player,o=Game.car||p;if(!this.firing&&!this.fq)return 0;let best=0,bd=1e9;
  for(const q of this.peds.values()){if(q.dead)continue;const d=hypot(q.x-o.x,q.y-o.y);if(d>12)continue;const da=abs(angDiff(this.aim,atan2(q.y-o.y,q.x-o.x)));if(da>.35)continue;const sc=d+da*8;if(sc<bd){bd=sc;best=q.id}}
  for(const q of this.others.values()){if(q.dead||q.team===Game.myTeam)continue;const t=tgtPos(q),d=hypot(t.x-o.x,t.y-o.y);if(d>12)continue;const da=abs(angDiff(this.aim,atan2(t.y-o.y,t.x-o.x)));if(da>.35)continue;const sc=d+da*8;if(sc<bd){bd=sc;best=q.id}}
  return best},
 clientExit(){const c=Game.car,p=Game.player;if(!c)return;if(c.driver===p)c.driver=null;c.pass=c.pass.filter(q=>q!==p);Game.placeBeside(p,c);p.car=null;Game.car=null;Game.seat=null;c.buf=[];c.thr=0;
  Snd.play('door');Snd.setEngine(false,0,0);Snd.setStation(-1);UI.radioOff();Hud.dirty=true;this.act('x')},
 mkCar(e){const type=Object.keys(CARS)[e[1]]||'kritz',c=makeCar(type,e[3]/10,e[4]/10,e[5]/50);c.id=e[0];c.buf=[];c.miss=0;World.cars.push(c);this.cars.set(c.id,c);return c},
 mkPed(e){const f=NETFIG[e[4]],team=e[5]-2,p=makePedBase(e[1]/10,e[2]/10,team,{},['#d7a86e']);p.id=e[0];p.fig=f?f.fig:crewFig(team);p.type=f&&f.type;if(p.type==='hund')p.dog={x:p.x,y:p.y};p.state='net';p.buf=[];p.miss=0;
  if(team===NONE&&p.fig)p.color=p.fig.topCol;World.peds.push(p);this.peds.set(p.id,p);return p},
 mkOther(peer,e){const pr=(this.gr.peers().find(q=>q.peer===peer)||{}).presence||{},name=cleanName(pr.n),team=e[3];
  const p=makePedBase(e[12]/10,e[13]/10,team,{},['#d7a86e']);Object.assign(p,{id:e[1],isPlayer:true,name,fig:cleanLook(pr.lk,name),state:'remote',buf:[],miss:0,color:'#26262a',hp:100,maxhp:100});World.peds.push(p);this.others.set(peer,p);return p},
 applySnap(s,o){
  const now=performance.now()/1000,ht=numOr(s.t,0)/1000,d=now-ht,Q=this.dq||(this.dq=[]);
  /* Abspielverzögerung: kleinste gemessene Laufzeit plus Puffer für Schwankungen */
  Q.push(d);if(Q.length>45)Q.shift();if(this.lastHt!==undefined&&ht<this.lastHt-5){Q.length=0;Q.push(d)}this.lastHt=ht;
  const srt=Q.slice().sort((a,b)=>a-b),mn=srt[0],p90=srt[floor(srt.length*.9)],want=mn+clamp(p90-mn,.03,.35)+.07;
  this.dl=this.dl===undefined?want:this.dl+(want-this.dl)*(want>this.dl?.3:.05);
  this.rate=(this.rate||0)*.9+(this.lastRx?1/max(.01,now-this.lastRx):0)*.1;this.lastRx=now;
  /* Autos */
  const seenC=new Set(),CK=Object.keys(CARS);
  unpack(s.C,17,(q,i)=>{const id=dec(q,i,4);let c=this.cars.get(id);
   if(!c){const type=CK[dec(q,i+4,1)]||'kritz';c=makeCar(type,dec(q,i+6,2)/8,dec(q,i+8,2)/8,dec(q,i+10,2)/4096*TAU);c.id=id;c.buf=[];c.miss=0;World.cars.push(c);this.cars.set(id,c)}
   seenC.add(c);c.miss=0;const x=dec(q,i+6,2)/8,y=dec(q,i+8,2)/8,an=dec(q,i+10,2)/4096*TAU,z=dec(q,i+12,1)/20;
   c.buf.push([ht,x,y,an,z]);if(c.buf.length>6)c.buf.shift();
   const fl=dec(q,i+13,1);if(fl&1&&!c.dead){c.dead=true;c.driver=null;c.pass=[]}c.burn=fl&2?1:0;c.sunk=!!(fl&4);c.ai=fl&8?'chase':null;c.bomb=!!(fl&16);c.hp=dec(q,i+14,1)/63*c.maxhp;
   const ci=dec(q,i+5,1);c.color=CARPAL[ci-1]||c.d.color||c.color;
   if(c!==Game.car){const occ=dec(q,i+15,2),ds=occ&7,pn=(occ>>3)&3,ps=(occ>>5)&7,dm=k=>k===7?{isPlayer:true,team:CREW,fig:{skin:'#fff'}}:{fig:{skin:SKINS[max(0,k-1)]}};c.driver=ds?dm(ds):null;c.pass=[];for(let k=0;k<pn;k++)c.pass.push(dm(k===0?ps:2))}});
  for(const[id,c]of this.cars)if(!seenC.has(c)&&c!==Game.car){if(++c.miss>8||this.outOfView(c)){this.cars.delete(id);World.cars=World.cars.filter(k=>k!==c)}}
  /* Figuren */
  const seenD=new Set();
  unpack(s.D,15,(q,i)=>{const id=dec(q,i,4);let p=this.peds.get(id);const fi=dec(q,i+9,1),team=dec(q,i+10,1)-2;
   if(!p){const f=NETFIG[fi-1];p=makePedBase(dec(q,i+4,2)/8,dec(q,i+6,2)/8,team,{},['#d7a86e']);p.id=id;p.fig=f?f.fig:crewFig(team);p.type=f&&f.type;if(p.type==='hund')p.dog={x:p.x,y:p.y};p.state='net';p.buf=[];p.miss=0;if(team===NONE&&p.fig)p.color=p.fig.topCol;World.peds.push(p);this.peds.set(id,p)}
   seenD.add(p);p.miss=0;p.buf.push([ht,dec(q,i+4,2)/8,dec(q,i+6,2)/8,dec(q,i+8,1)/64*TAU,0]);if(p.buf.length>6)p.buf.shift();
   const wp=dec(q,i+11,1),fl=dec(q,i+12,2);
   if(fl&1){if(!p.dead){p.dead=true;p.deadT=0}}else p.dead=false;
   p.state=fl&2?'knock':fl&8?'dance':fl&16?'watch':wp?'fight':'net';p.mv=fl&128?1:0;p.burn=fl&4?1:0;p.boss=!!(fl&32);p.sz=p.boss?1.22:1;p.bag=!!(fl&64);
   p.wp=WPI[wp]||'faust';const ac=dec(q,i+14,1);p.act=ac>0?NET_ACTS[ac-1]:null;if(p.boss){p.hp=p.maxhp=1}});
  for(const[id,p]of this.peds)if(!seenD.has(p)){if(++p.miss>8||this.outOfView(p)){this.peds.delete(id);World.peds=World.peds.filter(k=>k!==p)}}
  /* Spieler */
  const me=this.myPeer(),seenO=new Set();
  for(const e of s.P||[]){if(!Array.isArray(e)||e.length<17)continue;const[peer,id,slot,team,hp,arm,money,wpi,carId,seat,tp,dead,x,y,a,inv,sh]=e;
   if(peer===me){this.applyMe(e);continue}
   let q=this.others.get(peer);if(!q)q=this.mkOther(peer,e);seenO.add(peer);
   q.buf.push([ht,x/10,y/10,a/10,0]);if(q.buf.length>5)q.buf.shift();
   q.team=team;q.hp=hp;q.money=money;q.wp=WPI[wpi]||'faust';q.slot=slot;if(dead&&!q.dead){q.dead=true;q.deadT=0}else if(!dead)q.dead=false;q.shield=sh?Game.t+1:0;
   const c=carId?this.cars.get(carId):null;q.car=c||null;if(c&&c!==Game.car){if(seat===1)c.driver=q;else{c.pass[0]=q}}
   else if(c&&c===Game.car&&seat===1)c.driver=q}
  for(const[peer,q]of this.others)if(!seenO.has(peer)){this.others.delete(peer);World.peds=World.peds.filter(k=>k!==q)}
  /* Schüsse und Würfe nur zur Anzeige */
  unpack(s.S,15,(q,i)=>{const id=dec(q,i,4);if(this.shotSeen.has(id))return;this.shotSeen.add(id);const sl=dec(q,i+14,1)-1;if(sl>=0&&sl===this.mySlot)return;
   const wk=WPI[dec(q,i+4,1)]||'pistole',w=WEAPONS[wk]||WEAPONS.pistole,x=dec(q,i+5,2)/8,y=dec(q,i+7,2)/8,vx=(dec(q,i+9,2)-2048)/50,vy=(dec(q,i+11,2)-2048)/50,life=dec(q,i+13,1)/25;
   World.shots.push({id,x,y,px:x,py:y,vx,vy,life,dmg:0,owner:null,team:-99,shooter:null,w:wk,flame:!!w.flame,rocket:!!w.rocket,col:w.col||(w.flame?'#ef8a17':'#20234a'),a:atan2(vy,vx)});
   if(w.snd&&World.t-(this.sndT||0)>.05&&isOnScreen({x,y},3)){this.sndT=World.t;Snd.play(w.snd,.5)}});
  for(const e of s.T||[]){if(!Array.isArray(e)||e.length<10||this.shotSeen.has(e[0]))continue;this.shotSeen.add(e[0]);if(e[9]===this.mySlot&&e[9]>=0)continue;
   World.thrown.push({id:e[0],k:e[1]===2?'flasche':e[1]?'granate':'tinte',rot:0,spin:15,x:e[2]/10,y:e[3]/10,z:e[4]/10,vx:e[5]/10,vy:e[6]/10,vz:e[7]/10,t:e[8]/100,owner:null})}
  if(this.shotSeen.size>600){const keep=[...this.shotSeen].slice(-300);this.shotSeen=new Set(keep)}
  /* Fundstücke */
  if(this.statics){const K=new Set(Array.isArray(s.K)?s.K:[]);this.statics.forEach((k,i)=>{k.t=K.has(i)?1:0});
   Game.picksL=this.statics.concat((s.X||[]).filter(Array.isArray).map(e=>({x:e[0]/10,y:e[1]/10,p:PICKKEYS[e[2]]||'cash',t:0,ttl:28})))}
  /* Reviere */
  if(typeof o==='string'&&o!==this.ownStr){const cl=World.blocks.list.filter(b=>b.claim);for(let i=0;i<cl.length&&i<o.length;i++){const v=o.charCodeAt(i)-49;if(v!==cl[i].owner&&v>=-1&&v<=3){Render.flip(cl[i],v);cl[i].owner=v}}this.ownStr=o;Hud.mapDirty=true}
  const B=World.blocks.list;
  if(Array.isArray(s.W)&&B[s.W[0]]){const W=s.W,old=Game.war;Game.war={b:B[W[0]],g:W[1],phase:W[2]?'tag':'fight',byTeam:W[3],by:{team:W[3]},wave:W[4],waves:W[5],foes:{length:W[6]},outT:0};if(!old&&W[3]===Game.myTeam)Snd.play('alarm')}else Game.war=null;
  Game.raid=Array.isArray(s.R)&&B[s.R[0]]?{b:B[s.R[0]],g:s.R[1],t:s.R[2]}:null;
  {const dp=!!s.cd;if(dp!==Game.disp)Hud.dirty=true;Game.disp=dp}if(s.w!==Game.wanted){Game.wanted=clamp(numOr(s.w,0),0,4);Hud.dirty=true}if(Array.isArray(s.r))Game.respect=s.r.slice(0,3).map(v=>numOr(v,0));
  /* Ereignisse */
  const E=Array.isArray(s.E)?s.E:[];
  if(this.eSeen<0){this.eSeen=E.reduce((m,e)=>max(m,e[0]||0),0);return}
  for(const e of E){if(!Array.isArray(e)||!(e[0]>this.eSeen))continue;this.eSeen=e[0];try{this.onEv(e[1],e.slice(2))}catch(err){}}},
 applyMe(e){const[peer,id,slot,team,hp,arm,money,wpi,carId,seat,tp,dead,x,y,a,inv,sh]=e,p=Game.player;void peer;void a;
  this.mySlot=slot;p.id=id;p.team=team;
  if(hp<p.hp-1)Game.hurtFlash=.25;p.hp=hp;p.armor=arm;Game.money=money;Game.shield=sh?1:0;
  const I={faust:1};if(Array.isArray(inv))for(let i=0;i+1<inv.length;i+=2){const k=WPI[inv[i]];if(k)I[k]=inv[i+1]}Game.inv=I;if(!(I[Game.wp]>0))Game.wp=WPI[wpi]&&I[WPI[wpi]]?WPI[wpi]:'faust';Hud.dirty=true;
  if(dead&&!p.dead){p.dead=true;p.deadT=0;Game.dying=3.2;if(Game.car){const c=Game.car;if(c.driver===p)c.driver=null;c.pass=c.pass.filter(q=>q!==p);c.buf=[];Game.car=null;Game.seat=null;p.car=null}Snd.setEngine(false,0,0);Snd.setStation(-1);UI.radioOff()}
  else if(!dead&&p.dead){p.dead=false;Game.dying=0}
  if(tp!==this.tp){this.tp=tp;const far=hypot(x/10-p.x,y/10-p.y)>8;p.x=x/10;p.y=y/10;
   const c=carId?this.cars.get(carId):null,old=Game.car;
   if(old&&old!==c){if(old.driver===p)old.driver=null;old.pass=old.pass.filter(q=>q!==p);old.buf=[];Snd.setEngine(false,0,0);Snd.setStation(-1);UI.radioOff()}
   if(c&&!dead){const was=Game.car;Game.car=c;p.car=c;Game.seat=seat===2?'pass':'drive';
    if(seat===1){c.driver=p;c.vx=c.vy=c.av=0;c.thr=0;c.steer=0}else if(!c.pass.includes(p))c.pass.push(p);
    if(was!==c){Snd.play('door');Hud.banner(c.d.name,'');if(seat===1){const st=GANGS.find(g=>g.car===c.type);UI.radio(st?st.radio:(Game.lastRadio??irnd(0,3)))}}}
   else{Game.car=null;Game.seat=null;p.car=null}
   if(far)Render.snap();Hud.dirty=true}},
 onEv(k,a){
  const near=(x,y,m=6)=>isOnScreen({x,y},m);
  switch(k){
   case'b':this.mine('b',a[0],a[1]);Fx.boom(a[0],a[1],a[2],a[3]);Snd.play(a[3]?'splash':'boom',near(a[0],a[1])?(a[3]?.6:1):.15);{const f=Game.focus();if(hypot(f.x-a[0],f.y-a[1])<a[2]+4)Fx.shake(a[3]?.2:.5)}break;
   case'i':Fx.inkburst(a[0],a[1],a[2]);if(near(a[0],a[1],2))Snd.play('splat',.8);break;
   case'p':Fx.splash(a[0],a[1]);break;
   case'g':Game.addPing(a[0],a[1],a[2],'');break;
   case'f':Fx.confetti(a[0],a[1],a[2]);break;
   case'c':if(!this.dupe('c',a[0],a[1]))Fx.crash(a[0],a[1],a[2]);break;
   case'z':if(a[1]!==this.mySlot&&Array.isArray(a[0])){World.fx.push({k:'bolt',pts:a[0].map(q=>[q[0]/10,q[1]/10]),t:.2,max:.2});if(near(a[0][0][0]/10,a[0][0][1]/10))Snd.play('blitz',.5)}break;
   case'm':{if(a[9]>=0&&a[9]===this.mySlot)break;if((a[2]==='scorch'||a[2]==='rub')&&this.dupe('b',a[0],a[1],3))break;const m={k:a[2],r:a[3],s:a[4],c:a[5]};if(a[6]!==null)m.x2=a[6];if(a[7]!==null)m.y2=a[7];if(a[8])m.a=a[8];World.chunks.mark(a[0],a[1],m);break}
   case'S':{const p=this.peds.get(a[0]);if(p)say(p,a[1],a[2]);break}
   case'T':if(a[0]===this.mySlot){if(a[1])Hud.banner(a[1],a[2]);else Game.say(a[2]);if(a[1])Snd.play('mission')}break;
   case'D':if(a[0]===this.mySlot){UI.deathWord(a[1]);Snd.play('fail')}break}},
 outOfView(o){const v=Render.view;return abs(o.x-v.cx)>v.hw+8||abs(o.y-v.cy)>v.hh+8},
 interp(){const rt=performance.now()/1000-(this.dl||.15);
  for(const c of this.cars.values()){if(c===Game.car&&Game.seat==='drive')continue;this.lerpE(c,rt,true)}
  for(const p of this.peds.values()){this.lerpE(p,rt,false);if(p.dog){p.dog.x+=(p.x-.35-p.dog.x)*.1;p.dog.y+=(p.y+.1-p.dog.y)*.1}if(p.dead)p.deadT+=1/60}
  for(const p of this.others.values()){this.lerpE(p,rt,false);if(p.dead)p.deadT+=1/60}},
 lerpE(e,rt,car){const B=e.buf;if(!B||!B.length)return;let i=B.length-1;while(i>0&&B[i][0]>rt)i--;const a=B[i],b=B[i+1];let x,y,an,z;
  if(b&&rt>=a[0]){const k=clamp((rt-a[0])/max(1e-3,b[0]-a[0]),0,1);x=lerp(a[1],b[1],k);y=lerp(a[2],b[2],k);an=a[3]+angDiff(a[3],b[3])*k;z=lerp(a[4],b[4],k)}
  else if(!b&&B.length>1&&rt>a[0]){const q=B[B.length-2],k=min(rt-a[0],.25)/max(1e-3,a[0]-q[0]);x=a[1]+(a[1]-q[1])*k;y=a[2]+(a[2]-q[2])*k;an=a[3]+angDiff(q[3],a[3])*k;z=a[4]}
  else{x=a[1];y=a[2];an=a[3];z=a[4]}
  const ox=e.x,oy=e.y;e.x=x;e.y=y;e.a=an;
  if(car){e.z=z;const k=B.length>1?B[B.length-1][0]-B[B.length-2][0]:1;if(B.length>1&&k>0){e.vx=(B[B.length-1][1]-B[B.length-2][1])/k;e.vy=(B[B.length-1][2]-B[B.length-2][2])/k}}
  else{const m=hypot(x-ox,y-oy);if(m>.002&&m<2)e.walk+=m*4.5}}
};
