/* KI: Verkehr, Passanten, Crews, Bullen, Bevölkerung */
const walkableT=t=>t===T.WALK||t===T.HOF;
const roamT=t=>t===T.WALK||t===T.HOF||t===T.GRASS||t===T.PAPER||t===T.SAND;
function laneIndex(){const l=World.lanes;if(l.cells)return;l.cells=new Map();for(const k of l.keys){const n=l.map.get(k),c=(n.y>>3)*512+(n.x>>3);if(!l.cells.has(c))l.cells.set(c,[]);l.cells.get(c).push(k)}}
function laneNear(x,y,minD,maxD){laneIndex();const l=World.lanes;
 for(let t=0;t<14;t++){const a=rnd(TAU),r=rnd(minD,maxD),px=x+cos(a)*r,py=y+sin(a)*r,c=(floor(py)>>3)*512+(floor(px)>>3),arr=l.cells.get(c);if(!arr)continue;const k=pick(arr),n=l.map.get(k);if(hypot(n.x-x,n.y-y)>=minD)return n}return null}
function laneNearAhead(c){laneIndex();const l=World.lanes,ca=cos(c.a),sa=sin(c.a);let best=null,bd=1e9;
 const x=floor(c.x)>>3,y=floor(c.y)>>3;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const arr=l.cells.get((y+b)*512+x+a);if(!arr)continue;
  for(const k of arr){const n=l.map.get(k),dx=n.p.x-c.x,dy=n.p.y-c.y,d=hypot(dx,dy);if(d>10)continue;const [da,db]=DIRS[n.d];const align=da*ca+db*sa,front=dx*ca+dy*sa;const s=d-align*3+(front<0?5:0);if(s<bd){bd=s;best=n}}}
 return best}
function nodeAngle(n){if(n.a!==undefined)return n.a;const[a,b]=DIRS[n.d];return atan2(b,a)}
function placeOnLane(c,n){c.x=n.p.x;c.y=n.p.y;c.a=nodeAngle(n);c.node=n;c.path=[];c.ai='traffic';extendPath(c)}
function extendPath(c){
 const l=World.lanes.map;let n=c.node;if(!n)return;
 while(c.path.length<4){
  const opts=n.nx.filter(o=>l.has(o.to));if(!opts.length){c.ai=null;return}
  const o=opts.length>1?pick(opts):opts[0],m=l.get(o.to);
  for(const v of o.via)c.path.push({x:v.x,y:v.y,slow:true});
  c.path.push({x:m.p.x,y:m.p.y,slow:m.d!==n.d,hp:m.hp});n=m}
 c.node=n}
function steerTo(c,tx,ty,want,dt){
 const da=angDiff(c.a,atan2(ty-c.y,tx-c.x)),ca=cos(c.a),sa=sin(c.a),vf=c.vx*ca+c.vy*sa;
 c.steer=clamp(da*2.6,-1,1);
 c.thr=vf<want?clamp((want-vf)*.8,.25,1):(vf>want+1.4?-.7:0);
 return{da,vf}}
function clearAhead(c,reach){
 const ca=cos(c.a),sa=sin(c.a),hl=c.d.len/2;let gap=0;
 for(const o of World.cars){if(o===c||o.sunk)continue;const dx=o.x-c.x,dy=o.y-c.y,R=reach+hl+o.rad+1;if(dx*dx+dy*dy>R*R)continue;
  const f=dx*ca+dy*sa,l=-dx*sa+dy*ca;if(f<=0||abs(l)>.5+o.d.wid*.4)continue;const g=f-hl-o.d.len*.4;if(g<reach&&(!gap||g<gap))gap=max(.01,g)}
 for(const p of World.peds){if(p.dead||p.car)continue;const dx=p.x-c.x,dy=p.y-c.y,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;if(f>0&&f<reach+hl&&abs(l)<.48){const g=max(.01,f-hl);if(!gap||g<gap)gap=g}}
 return gap}
/* Punkt auf dem Weg, der mindestens L voraus liegt. So kann kein Wegpunkt umkreist werden. */
function pathPoint(c,L){
 let px=c.x,py=c.y,left=L;
 for(const q of c.path){const d=hypot(q.x-px,q.y-py);if(d>=left){const t=left/(d||1);return{x:lerp(px,q.x,t),y:lerp(py,q.y,t)}}left-=d;px=q.x;py=q.y}
 return c.path.length?c.path[c.path.length-1]:null}
function advancePath(c,sp){
 const reach=.75+c.d.len*.3+sp*.08;
 for(let i=0;i<3&&c.path.length;i++){const q=c.path[0],n=c.path[1],d=hypot(q.x-c.x,q.y-c.y);let done=d<reach;
  if(!done&&n&&d<5){const sx=n.x-q.x,sy=n.y-q.y;if((c.x-q.x)*sx+(c.y-q.y)*sy>0)done=true}
  if(!done)break;c.path.shift();c.wpT=0}}
function aiCar(c,dt){
 if(c.dead)return;
 if(c.rev>0){c.rev-=dt;c.thr=-1;c.steer=c.revSteer;c.hb=false;return}
 const sp=hypot(c.vx,c.vy);
 switch(c.ai){
  case'traffic':case'panic':{
   if(c.ai==='traffic'&&Game.player&&!Game.attract){const np=nearestPlayer(c.x,c.y),pc=np?tgtPos(np):null,dd=pc?hypot(pc.x-c.x,pc.y-c.y):99;
    if(c.type==='cop'&&Game.wanted&&(Game.copsOut()?dd<26:dd<10&&los(c.x,c.y,pc.x,pc.y))){c.ai='chase';c.exitNear=true;c.shoot=Game.wanted>=2;break}
    if(pc&&c.driver&&c.driver.team>=0&&c.driver.team<3&&dd<9&&hostile(c.driver,np)&&los(c.x,c.y,pc.x,pc.y)){c.ai='chase';c.exitNear=true;c.shoot=true;break}}
   /* V76: neues Verkehrssystem (Der Block) – das Auto fährt auf seiner Spur, siehe 51-verkehr.js */
   if(c.ai==='traffic'&&Verkehr.ok){Verkehr.fahr(c,dt);break}
   if(c.path.length<3)extendPath(c);
   advancePath(c,sp);
   if(c.path.length<3)extendPath(c);
   if(!c.path.length){c.thr=0;return}
   if(!c.block)c.wpT=(c.wpT||0)+dt;
   const q=c.path[0],dq=hypot(q.x-c.x,q.y-c.y);
   /* vom Weg abgekommen: neue Spur suchen */
   if(dq>8||c.wpT>7){const n=laneNearAhead(c);if(n){c.node=n;c.path=[];c.wpT=0;extendPath(c)}else{pullDriver(c,null,true);return}}
   const tgt=pathPoint(c,1.3+c.d.len*.55+sp*.2);if(!tgt)return;
   let want=c.ai==='panic'?11:c.cruise;
   const turnAhead=c.path.slice(0,3).some(p=>p.slow);
   if(turnAhead)want=min(want,(c.ai==='panic'?6:3.7)/(1+(c.d.len-1)*.42));
   c.scan-=dt;if(c.scan<=0){c.scan=.1;c.block=clearAhead(c,1.2+sp*.7)}
   if(c.block){c.waitT=(c.waitT||0)+dt;
    if(c.waitT<6)want=c.block<.5?0:min(want,c.block*1.1);
    if(c.block<.9&&Game.player&&!Game.car&&dist(tgtPos(Game.player),c)<3&&(c.horn-=dt*4)<0){c.horn=3;if(isOnScreen(c))Snd.play('horn',.35)}
    if(c.waitT>8.5)c.waitT=0}else c.waitT=0;
   /* rote Ampel: bis zur Haltelinie rollen und warten (V69) */
   if(c.ai==='traffic'&&Ampel.an&&Ampel.K.length){const hd=Ampel.halt(c);if(hd>=0){want=hd<.9?0:min(want,hd*.85);c.wpT=0;c.waitT=0}}
   const r=steerTo(c,tgt.x,tgt.y,want,dt);c.hb=false;
   /* Ziel liegt seitlich oder hinten: lieber kurz zurücksetzen als kreisen */
   if(abs(r.da)>1.25&&dq<c.d.len+3&&sp<4&&!c.block){c.rev=.8+c.d.len*.2;c.revSteer=-sign(r.da)}
   if(c.ai==='panic'){c.panic-=dt;if(c.panic<=0)c.ai='traffic'}
   if(c.thr>.2&&sp<.4&&!c.block){c.stuck+=dt;if(c.stuck>1.2){c.stuck=0;c.rev=.8;c.revSteer=rnd()<.5?-1:1}}else c.stuck=0;
   break}
  case'chase':{
   const tpp=nearestPlayer(c.x,c.y,c.driver),tg=tpp?tgtPos(tpp):null,tcar=tpp&&tpp.car;if(!tg){c.thr=0;return}
   if(c.driver&&c.driver.team===COP&&!Game.wanted){c.ai=null;const n=laneNear(c.x,c.y,0,6);if(n){c.node=n;c.path=[];c.ai='traffic';extendPath(c)}c.keep=false;break}
   if(Game.dying>0){c.thr=-.5;break}
   const dx=tg.x-c.x,dy=tg.y-c.y,d=hypot(dx,dy);
   let tx=tg.x+(tg.vx||0)*.35,ty=tg.y+(tg.vy||0)*.35;
   if(!(d<16&&los(c.x,c.y,tg.x,tg.y))&&tpp===Game.player){const s=fieldStep(World.fieldCar,c.x,c.y,5);if(s){tx=s.x;ty=s.y}}
   let want=c.d.top*.95;
   if(!tcar&&d<7)want=clamp(d*.8,0,6);
   const r=steerTo(c,tx,ty,want,dt);
   c.hb=abs(r.da)>.95&&sp>6;
   if(abs(r.da)>2.2&&d<4){c.thr=-1;c.steer=-c.steer}
   if(c.thr>.2&&sp<.8){c.stuck+=dt;if(c.stuck>.9){c.stuck=0;c.rev=.75;c.revSteer=-c.steer||1}}else c.stuck=0;
   /* aussteigen */
   if(c.exitNear&&!tcar&&d<5.5&&sp<3.5){bailOut(c,tpp);break}
   if(c.exitNear&&tcar&&sp<1&&d<3.2&&hypot(tcar.vx,tcar.vy)<1.2){bailOut(c,tpp);break}
   /* Beschuss */
   c.gunCd-=dt;
   if(c.gunCd<=0&&d<9&&c.driver&&los(c.x,c.y,tg.x,tg.y)&&c.shoot){c.gunCd=c.d.gun?2.4:rnd(.35,.7);
    const a=atan2(tg.y-c.y,tg.x-c.x)+rnd(-.14,.14);fireWeapon(c.driver,c.d.gun?'rakete':'pistole',a,c.x+cos(a)*.9,c.y+sin(a)*.9,c.driver);
    const s=World.shots[World.shots.length-1];if(s)s.ownCar=c}
   break}
  case'wait':c.thr=0;c.steer=0;c.hb=true;break;
  case'taxi':Taxi.drive(c,dt,sp);break;
  case'goto':{const q=c.goal;if(!q)break;const d=hypot(q.x-c.x,q.y-c.y);const s=c.goalField?fieldStep(c.goalField,c.x,c.y,5):null;const r=steerTo(c,s?s.x:q.x,s?s.y:q.y,d<3?2:c.cruise,dt);void r;if(d<2)c.ai='wait';if(c.thr>.2&&sp<.6){c.stuck+=dt;if(c.stuck>1){c.stuck=0;c.rev=.7;c.revSteer=rnd()<.5?-1:1}}else c.stuck=0;break}
  default:c.thr=0;c.steer=0;c.hb=false}}
function bailOut(c,tgt){
 c.ai='wait';c.thr=0;
 const all=[c.driver,...c.pass].filter(Boolean);c.driver=null;c.pass=[];
 all.forEach((p,i)=>{p.car=null;const s=i%2?1:-1;p.x=c.x-sin(c.a)*s*.55;p.y=c.y+cos(c.a)*s*.55;if(solidAt(p.x,p.y)){p.x=c.x;p.y=c.y}p.state=p.team===COP?'cop':'fight';p.target=tgt||Game.player})}
function panicDriver(c){if(c.ai!=='traffic'||!c.driver||c.driver.team!==NONE)return;if(random()<.3){pullDriver(c,Game.player,true)}else{c.ai='panic';c.panic=7}}
/* Fahrer fliegt raus, liegt kurz am Boden und reagiert dann */
function throwOut(p,c,by,s,calm){
 p.car=null;const rx=-sin(c.a)*s,ry=cos(c.a)*s,r=c.d.wid/2+.26;p.x=c.x+rx*r;p.y=c.y+ry*r;
 if(solidAt(p.x,p.y)){p.x=c.x-rx*r;p.y=c.y-ry*r}
 p.vx=c.vx*.5+rx*(calm?1.4:3.6);p.vy=c.vy*.5+ry*(calm?1.4:3.6);p.a=c.a;
 p.target=null;p.state='knock';p.kt=calm?.25:.75;p.from=by;
 if(p.team===NONE){p.next=(!calm&&by&&by.isPlayer&&random()<.22)?'angry':'flee'}else{p.next=p.team===COP?'cop':'fight';p.target=by}
 if(p.team===NONE&&!calm)say(p,pick(LINES.jacked),2.2)}
function pullDriver(c,by,calm){
 const p=c.driver;if(!p)return null;
 c.driver=null;c.ai=null;c.thr=0;c.path=[];
 throwOut(p,c,by,1,calm);
 c.pass.forEach((q,i)=>throwOut(q,c,by,-1,calm));c.pass=[];
 return p}
/* --- Wegefeld --- */
let FieldBuf={};
const clearFields=()=>{FieldBuf={}};
function computeField(which,sx,sy){
 const L=World.L,w=L.w,h=L.h,n=w*h;
 let f=FieldBuf[which];if(!f||f.d.length!==n){f=FieldBuf[which]={d:new Int32Array(n),cost:null};
  const cost=f.cost=new Uint8Array(n);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,t=L.t[i];
   if(isSolidT(t)&&t!==T.FENCE||t===T.WATER){cost[i]=0;continue}
   let c=which==='car'?(isRoadT(t)?1:2):1;
   if(which==='car'){let near=false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=L.get(x+a,y+b);if(q===T.BUILD||q===T.TREE||q===T.WATER)near=true}if(near)c+=3}
   if(t===T.FENCE)c=which==='car'?3:0;
   cost[i]=c}}
 const D=f.d,cost=f.cost;D.fill(1e9);
 const s=clamp(floor(sy),0,h-1)*w+clamp(floor(sx),0,w-1);
 const buckets=[[s]];D[s]=0;let cur=0,alive=1;
 while(alive>0){const bk=buckets[cur];if(!bk||!bk.length){cur++;if(cur>buckets.length+8)break;continue}
  const i=bk.pop();alive--;const di=D[i];if(di!==cur)continue;if(di>190)break;
  const x=i%w;
  const push=(j)=>{const c=cost[j];if(!c)return;const nd=di+c;if(nd<D[j]){D[j]=nd;(buckets[nd]||(buckets[nd]=[])).push(j);alive++}};
  if(x>0)push(i-1);if(x<w-1)push(i+1);if(i>=w)push(i-w);if(i<n-w)push(i+w)}
 f.w=w;return f}
function fieldStep(f,x,y,steps){
 if(!f)return null;const D=f.d,w=f.w,h=World.L.h;
 let cx=floor(x),cy=floor(y);
 if(cx<0||cy<0||cx>=w||cy>=h)return null;
 for(let k=0;k<steps;k++){let bd=D[cy*w+cx],bx=-1,by=-1;
  for(const[a,b]of DIRS){const nx=cx+a,ny=cy+b;if(nx<0||ny<0||nx>=w||ny>=h)continue;const v=D[ny*w+nx];if(v<bd){bd=v;bx=nx;by=ny}}
  if(bx<0)break;cx=bx;cy=by}
 return{x:cx+.5,y:cy+.5}}
/* --- Feindschaften --- */
function hostile(a,b){
 if(a===b)return false;
 if(a.isPlayer&&b.isPlayer)return Net.on&&a.team!==b.team;
 if(b.isPlayer)return hostileTo(a,b);
 if(a.isPlayer)return hostileTo(b,a);
 if(a.team===b.team)return false;
 if(a.team===NONE||b.team===NONE)return false;
 if(a.team===COP||b.team===COP)return (a.team===CREW||b.team===CREW)&&false;
 if(a.team===CREW||b.team===CREW)return true;
 return RIVAL[a.team]===b.team||RIVAL[b.team]===a.team}
/* Wie steht eine KI-Figur zu einem Spieler? */
function hostileTo(a,pl){
 if(a.team===pl.team)return false;
 if(a.team===COP)return Game.wanted>=1;
 if(a.warFoe||a.mFoe)return true;
 if(a.team===NONE)return false;
 if(Game.war&&Game.war.b.owner===a.team&&(!Game.war.by||Game.war.by.team===pl.team))return true;
 if(a.team===CREW)return true;
 if(a.team>=0&&a.team<3){if(pl.team===CREW)return Game.respect[a.team]<-30;return RIVAL[a.team]===pl.team||RIVAL[pl.team]===a.team}
 return false}
function playerList(){const L=[];if(Game.player&&!Game.player.dead&&Game.player.state!=='gone')L.push(Game.player);if(Net.host)for(const r of Net.remotes)if(!r.dead)L.push(r);return L}
function nearestPlayer(x,y,who){let b=null,bd=1e9;for(const p of playerList()){if(who&&!hostile(who,p))continue;const q=tgtPos(p),d=hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=p}}return b}
function acquire(p,range){
 let best=null,bd=range;
 for(const o of World.peds){if(o===p||o.dead)continue;if(o.car&&!o.isPlayer)continue;if(!hostile(p,o))continue;
  const ox=o.car?o.car.x:o.x,oy=o.car?o.car.y:o.y,d=hypot(ox-p.x,oy-p.y);if(d<bd&&los(p.x,p.y,ox,oy)){bd=d;best=o}}
 return best}
const tgtPos=t=>t.car?t.car:t;
/* --- Figuren-KI --- */
function nextWalk(p){
 const L=World.L,x=floor(p.x),y=floor(p.y);
 const ok=(d)=>{const[a,b]=DIRS[d];return roamT(L.get(x+a,y+b))};
 let d=p.dir??irnd(0,3);
 if(p.crossing){p.crossing=false}
 const opts=[];for(let k=0;k<4;k++)if(ok(k))opts.push(k);
 if(ok(d)&&random()<.9){}else if(opts.length){const noBack=opts.filter(k=>k!==((d+2)&3));d=(noBack.length?pick(noBack):opts[0])}
 else{
  /* Straße queren */
  const q=irnd(0,3),[a,b]=DIRS[q];for(let k=2;k<9;k++){if(roamT(L.get(x+a*k,y+b*k))){p.tx=x+a*k+.5;p.ty=y+b*k+.5;p.dir=q;p.crossing=true;return}if(!isRoadT(L.get(x+a*k,y+b*k)))break}
  p.tx=x+.5;p.ty=y+.5;return}
 if(random()<.03){const[a,b]=DIRS[d];const r=(d+1)&3,[ra,rb]=DIRS[r];if(isRoadT(L.get(x+ra,y+rb))){for(let k=2;k<9;k++){if(roamT(L.get(x+ra*k,y+rb*k))){p.tx=x+ra*k+.5;p.ty=y+rb*k+.5;p.dir=r;p.crossing=true;return}if(!isRoadT(L.get(x+ra*k,y+rb*k)))break}}void a;void b}
 const[a,b]=DIRS[d],lo=p.lo||0;p.dir=d;p.tx=x+a+.5-b*lo+rnd(-.05,.05);p.ty=y+b+.5+a*lo+rnd(-.05,.05)}
/* --- Passanten mit Eigenheiten: jeder hat ein Tempo und eine Art.
   Zwischendurch bleiben sie stehen: umschauen, ins Schaufenster gucken, quatschen, auf der Bank sitzen, eine rauchen. --- */
const CIVMOOD={eilig:{sp:1.12,pause:[18,36]},normal:{sp:1,pause:[7,16]},gemuetlich:{sp:.82,pause:[4,10]}};
const Civ={
 init(p){const fast=p.type==='jogger'||p.type==='skater';p.mood=fast?'eilig':p.type==='oma'?'gemuetlich':pick(['eilig','normal','normal','gemuetlich','gemuetlich']);
  p.lo=rnd(-.3,.3);p.speed*=CIVMOOD[p.mood].sp;this.later(p);p.pT*=random()},
 later(p){const r=CIVMOOD[p.mood].pause;p.pT=rnd(r[0],r[1])},
 calm(p){return p.type!=='jogger'&&p.type!=='skater'&&!p.keep&&!p.mFoe&&!p.bag},
 stop(p){const b=p.bench;if(b&&b.busy===p)b.busy=null;const m=p.mate;p.doing=null;p.bench=null;p.mate=null;p.dT=0;
  if(m&&m.mate===p){m.doing=null;m.mate=null;m.dT=0;this.later(m)}this.later(p)},
 bench(p){const P=World.props;if(!P)return null;const cx=floor(p.x)>>3,cy=floor(p.y)>>3;let best=null,bd=6;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const arr=P.cells.get((cy+b)*512+cx+a);if(!arr)continue;
   for(const q of arr){if(q.dead||q.k!=='bench'||q.sleep||(q.busy&&q.busy!==p&&World.t-(q.busyT||0)<1)||Game.sitting===q)continue;const d=hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}}
  return best},
 mate(p){let best=null,bd=2.8;for(const o of World.peds){if(o===p||o.dead||o.car||o.team!==NONE||o.state!=='wander'||o.doing||!o.mood||!this.calm(o)||o.isPlayer)continue;const d=abs(o.x-p.x)+abs(o.y-p.y);if(d<bd){bd=d;best=o}}return best},
 /* was als Nächstes? */
 pickDo(p){if(!this.calm(p)){this.later(p);return}
  const L=World.L,x=floor(p.x),y=floor(p.y),opts=[];const g=p.mood==='gemuetlich',e=p.mood==='eilig';
  const b=this.bench(p);if(b)opts.push(['bench',g||p.type==='oma'?4:e?.3:1.4,b]);
  const m=this.mate(p);if(m)opts.push(['talk',e?.6:3,m]);
  const wall=DIRS.find(([a,c])=>L.get(x+a,y+c)===T.BUILD);if(wall)opts.push(['window',e?.3:1.4,wall]);
  opts.push(['look',1]);if(p.type!=='oma')opts.push(['smoke',.5+(Render.night||0)]);
  let r=random()*opts.reduce((a,o)=>a+o[1],0),o=opts[0];for(const q of opts){r-=q[1];if(r<=0){o=q;break}}
  const k=o[0];
  if(k==='bench'){p.doing='goBench';p.bench=o[2];o[2].busy=p;o[2].busyT=World.t;p.dT=12}
  else if(k==='talk'){const m2=o[2];p.doing=m2.doing='talk';p.mate=m2;m2.mate=p;p.dT=m2.dT=rnd(6,14);p.sayT=rnd(.3,1);m2.sayT=rnd(1.8,2.8)}
  else if(k==='window'){p.doing='window';p.dT=rnd(2.5,5.5);p.a=atan2(o[2][1],o[2][0])}
  else if(k==='smoke'){p.doing='smoke';p.dT=rnd(6,11);p.puff=rnd(.6,1.4)}
  else{p.doing='look';p.dT=rnd(1.8,3.6);p.look=p.a}},
 /* true = steht gerade (nicht laufen) */
 step(p,dt){if(p.mood===undefined)this.init(p);
  const pl=Game.player;
  /* Gaffen: wer gemütlich unterwegs ist, bleibt stehen, wenn in der Nähe gesprüht wird */
  if(!p.doing&&Game.spraying&&pl&&p.mood!=='eilig'&&this.calm(p)&&hypot(pl.x-p.x,pl.y-p.y)<8&&random()<dt*.8){p.doing='gaff';p.dT=rnd(3,6)}
  if(abs(p.vx)+abs(p.vy)>1.5&&p.doing){this.stop(p);return false}
  if(!p.doing){p.pT-=dt;if(p.pT<=0)this.pickDo(p);if(!p.doing)return false}
  p.dT-=dt;const d=p.doing;
  if(d==='goBench'){const b=p.bench;if(!b||b.dead||b.sleep||p.dT<=0){this.stop(p);return false}b.busyT=World.t;
   const bx=b.x+cos(b.a+PI/2)*.5,by=b.y+sin(b.a+PI/2)*.5;if(hypot(bx-p.x,by-p.y)<.35){p.doing='sit';p.dT=rnd(10,26);p.x=b.x;p.y=b.y;p.a=b.a-PI/2;return true}
   p.tx=bx;p.ty=by;return false}
  if(d==='sit'){const b=p.bench;if(!b||b.dead){this.stop(p);return true}b.busyT=World.t;p.x=b.x;p.y=b.y;p.a=b.a-PI/2;
   if(p.dT<=0){p.x=b.x+cos(b.a+PI/2)*.55;p.y=b.y+sin(b.a+PI/2)*.55;p.tx=p.x;p.ty=p.y;this.stop(p);return false}return true}
  if(d==='talk'){const m=p.mate;if(!m||m.dead||m.mate!==p||m.state!=='wander'||m.doing!=='talk'||p.dT<=0||abs(m.x-p.x)+abs(m.y-p.y)>3.5){this.stop(p);return false}
   p.a=atan2(m.y-p.y,m.x-p.x);p.sayT-=dt;if(p.sayT<=0){p.sayT=rnd(3.2,5);m.sayT=max(m.sayT,rnd(1.6,2.4));if(isOnScreen(p,-1)&&random()<.7){const P=LINES[p.type]&&random()<.4?LINES[p.type]:LINES.ambient;say(p,pick(P),2)}p.gest=1.6}
   if(p.gest>0)p.gest-=dt;return true}
  if(d==='smoke'){p.puff-=dt;if(p.puff<=0){p.puff=rnd(1.4,2.6);if(isOnScreen(p,1))Fx.smoke(p.x+cos(p.a)*.18,p.y-.55,.6)}if(p.dT<=0){this.stop(p);return false}return true}
  if(d==='gaff'){if(pl)p.a=atan2(pl.y-p.y,pl.x-p.x);if(p.dT<=0||!Game.spraying&&p.dT>1.5)p.dT=min(p.dT,1.5);if(p.dT<=0){this.stop(p);return false}return true}
  if(d==='look'){p.a=p.look+sin(p.dT*1.7)*.9;if(p.dT<=0){this.stop(p);return false}return true}
  if(p.dT<=0){this.stop(p);return false}return true}};
function stepPed(p,dt){
 if(p.dead){p.deadT+=dt;return}
 if(p.car)return;
 if(!p.isPlayer)p.cd-=dt;if(p.hit>0)p.hit-=dt;
 const kn=exp(-7*dt);p.vx*=kn;p.vy*=kn;
 if(abs(p.vx)+abs(p.vy)>.05)moveCircle(p,p.vx*dt,p.vy*dt);else if(((World.t*4|0)&7)===0)moveCircle(p,0,0);   /* stehende Leute ab und zu auflösen */
 if(p.burn>0){p.burn-=dt;if(random()<dt*18)Fx.flame(p.x,p.y,.7);hurtPed(p,dt*22,Game.player&&p.burnBy,'fire');if(p.isPlayer)return;
  p.a+=rnd(-2,2)*dt*4;moveCircle(p,cos(p.a)*dt*3,sin(p.a)*dt*3);p.walk+=dt*14;return}
 if(p.isPlayer)return;
 if(p.doing&&p.state!=='wander')Civ.stop(p);
 if(tileAt(p.x,p.y)===T.WATER){hurtPed(p,dt*5,null,'water')}
 let mv=0,ang=p.a;
 const near=(q,r)=>hypot(q.x-p.x,q.y-p.y)<r;
 /* Wenn die Bullen anrücken, machen sich manche aus der Gang dünne */
 if(p.team>=0&&p.team<3&&!p.warFoe&&!p.mFoe&&!p.boss&&World.copsActive.length&&p.state!=='flee'&&p.state!=='knock'&&(p.copChk=(p.copChk||rnd(.5))-dt)<=0){p.copChk=.6;
  if(p.nerve===undefined)p.nerve=random();let c=null,cd=9;for(const q of World.copsActive){const d=hypot(q.x-p.x,q.y-p.y);if(d<cd){cd=d;c=q}}
  if(c&&p.nerve<.62){p.state='flee';p.from=c;p.panic=rnd(5,9);p.fleeSpeed=3.4;p.target=null;p.act=null;return}}
 switch(p.state){
  case'wander':{
   if(p.team===COP&&Game.wanted&&Game.copSees(p)){p.state='cop';break}
   if(p.team===NONE&&!p.keep&&!p.isPlayer&&Civ.step(p,dt)){mv=0;break}
   if(near({x:p.tx,y:p.ty},.2)&&p.doing!=='goBench')nextWalk(p);
   ang=atan2(p.ty-p.y,p.tx-p.x);mv=p.speed;
   if(p.idle>0){p.idle-=dt;mv=0;break}
   if(p.team===NONE&&!p.doing){p.chat=(p.chat||rnd(10,24))-dt;if(p.chat<=0){p.chat=rnd(14,30);if(isOnScreen(p,-1)&&random()<.35){const P=LINES[p.type]&&random()<.6?LINES[p.type]:LINES.ambient;say(p,pick(P),2.2)}}}
   if(p.dog){const d=p.dog;if(!d.x){d.x=p.x;d.y=p.y}d.x+=(p.x-cos(p.a)*.5+sin(p.walk*.4)*.2-d.x)*min(1,dt*4);d.y+=(p.y-sin(p.a)*.5-d.y)*min(1,dt*4)}
   break}
  case'conga':{
   const f=p.lead;
   if(f&&!f.dead){const d=hypot(f.x-p.x,f.y-p.y);if(d>.5){ang=atan2(f.y-p.y,f.x-p.x);mv=min(2,d*1.8)}if(d>9&&!p.keep)p.lead=null}
   else{p.lead=null;if(near({x:p.tx,y:p.ty},.25))nextWalk(p);ang=atan2(p.ty-p.y,p.tx-p.x);mv=1.15}
   break}
  case'act':break;
  case'chase':{const q=p.chase;if(!q||q.dead){p.state='wander';p.tx=p.x;p.ty=p.y;break}ang=atan2(q.y-p.y,q.x-p.x);mv=3;break}
  case'dance':case'watch':{
   if(p.state==='watch'){const c=p.ring;if(c)p.a=atan2(c.y-p.y,c.x-p.x);if(random()<dt*(p.lines?.06:.14)&&isOnScreen(p,-1))say(p,pick(p.lines||LINES.cheer),1.3)}
   break}
  case'guard':{
   p.scan-=dt;
   if(p.scan<=0){p.scan=.35+rnd(.2);const t=acquire(p,p.team===CREW?9:9);
    if(t&&t.isPlayer&&!p.warFoe&&!p.mFoe&&!(Game.war&&Game.war.b.owner===p.team)){
     /* Erst warnen, dann schießen */
     const f=tgtPos(t),dd=hypot(f.x-p.x,f.y-p.y);p.a=atan2(f.y-p.y,f.x-p.x);
     if(!p.warned||Game.t-p.warned>14){p.warned=Game.t;say(p,pick(LINES.warn),2.6)}
     if(Game.t-p.warned<3.4||dd>6.5)break}
    if(t&&t.isPlayer&&(World.atk.get(t)||0)>=FIGHTCAP&&!p.warFoe&&!p.mFoe){const f=tgtPos(t);p.a=atan2(f.y-p.y,f.x-p.x);break}
    if(t){p.target=t;p.state='fight';break}
    if(random()<.3){p.tx=p.post.x+rnd(-1.5,1.5);p.ty=p.post.y+rnd(-1.5,1.5);if(solidAt(p.tx,p.ty)){p.tx=p.x;p.ty=p.y}}}
   if(!near({x:p.tx,y:p.ty},.25)){ang=atan2(p.ty-p.y,p.tx-p.x);mv=p.speed*.7}
   break}
  case'knock':{
   p.kt-=dt;p.a+=dt*2;if(p.kt<=0){const n=p.next||'flee';p.next=null;
    if(n==='flee'){p.state='flee';p.panic=rnd(4,7)}else if(n==='angry'){p.state='fight';p.target=p.from;p.wp='faust'}else p.state=n}
   return}
  case'flee':{
   p.panic-=dt;if(p.panic<=0){p.state='wander';p.tx=p.x;p.ty=p.y;break}
   const f=p.from&&!p.from.dead?tgtPos(p.from):null;
   ang=f?atan2(p.y-f.y,p.x-f.x)+sin(p.walk*.3)*.5:p.a;mv=p.fleeSpeed||3.1;
   const nx=p.x+cos(ang)*.45,ny=p.y+sin(ang)*.45;if(solidAt(nx,ny)||(tileAt(nx,ny)===T.WATER&&tileAt(p.x,p.y)!==T.WATER)){p.a+=1.7;ang=p.a}
   break}
  case'crew':{
   const pl=tgtPos(Game.player);
   p.scan-=dt;if(p.scan<=0){p.scan=.35;const t=acquire(p,8);if(t){p.target=t;p.state='fight';break}}
   const d=hypot(pl.x-p.x,pl.y-p.y);
   if(Game.car&&d<8&&Game.car.pass.length<(Game.car.d.seats||3)&&!Game.car.dead&&hypot(Game.car.vx,Game.car.vy)<3){p.car=Game.car;Game.car.pass.push(p);Snd.play('door',.3);break}
   if(d>2){const s=(d>10&&World.fieldFoot)?fieldStep(World.fieldFoot,p.x,p.y,3):null;ang=atan2((s?s.y:pl.y)-p.y,(s?s.x:pl.x)-p.x);mv=d>5?3.6:2.8}
   else if(d>28){p.x=pl.x-cos(rnd(TAU));p.y=pl.y;}
   break}
  case'cop':case'fight':{
   const t=p.state==='cop'&&!p.target?(Game.copSees(p)?nearestPlayer(p.x,p.y):null):p.target;
   if(!t||t.dead){p.target=null;p.state=p.team===NONE?'wander':p.team===COP?(Game.wanted&&Game.copsOut()?'cop':'wander'):p.follow?'crew':'guard';if(p.state==='guard'&&!near(p.post,14)){p.post={x:p.x,y:p.y}}p.tx=p.x;p.ty=p.y;break}
   const tp=tgtPos(t),d=hypot(tp.x-p.x,tp.y-p.y);
   if(d>26&&!p.keep){p.target=null;break}
   if(t.isPlayer&&p.team!==COP&&!p.warFoe&&!p.mFoe&&!p.boss&&(World.atk.get(t)||0)>FIGHTCAP+1&&d>6){p.target=null;break}
   const see=d<13&&los(p.x,p.y,tp.x,tp.y),w=WEAPONS[p.wp];
   const hoff=d>18&&!p.warFoe&&p.state==='fight';
   if(hoff){p.target=null;break}
   if(p.team===COP&&Game.wanted<2&&t===Game.player&&!Game.isArmed()){/* Festnahme */
    if(d<.8){Game.arrest(dt*1.5);ang=atan2(tp.y-p.y,tp.x-p.x)}else{const s=see?null:fieldStep(World.fieldFoot,p.x,p.y,3);ang=atan2((s?s.y:tp.y)-p.y,(s?s.x:tp.x)-p.x);mv=3.5}
    if(Game.car&&hypot(Game.car.vx,Game.car.vy)<1.1&&d<1.3)Game.arrest(dt*1.1);
    break}
   const want=w.melee?.55:(w.pellets?3.2:5);
   if(see){const a=atan2(tp.y-p.y,tp.x-p.x);p.a=a;ang=a;
    if(d>want)mv=3.1;else if(d<want*.45){ang=a+PI;mv=2.2}else{ang=a+(p.strafe||1)*1.57;mv=1.5;if(random()<dt)p.strafe=-(p.strafe||1)}
    if(p.cd<=0&&d<(w.melee?.95:11)){const n=w.melee?0:clamp(d*.022,.05,.22)*(p.team===COP?.75:1)+(p.team===CREW?0:.02);fireWeapon(p,p.wp,a+rnd(-n,n),undefined,undefined,p);p.cd=(w.rate||.4)*(p.team===CREW?1.6:2.6)+rnd(.45)}
    if(mv){const nx=p.x+cos(ang)*.4,ny=p.y+sin(ang)*.4;if(solidAt(nx,ny)||tileAt(nx,ny)===T.WATER){ang=atan2(tp.y-p.y,tp.x-p.x)+1.2}}}
   else{const s=t===Game.player?fieldStep(World.fieldFoot,p.x,p.y,3):null;ang=atan2((s?s.y:tp.y)-p.y,(s?s.x:tp.x)-p.x);mv=3.1}
   break}
 }
 if(mv){const px=p.x,py=p.y;
  moveCircle(p,cos(ang)*mv*dt,sin(ang)*mv*dt);p.walk+=dt*mv*5;
  if(p.state==='wander'||p.state==='conga')p.a+=clamp(angDiff(p.a,ang),-dt*6,dt*6);else if(p.state!=='fight'&&p.state!=='cop')p.a=ang;
  if(p.state==='wander'&&abs(p.x-px)+abs(p.y-py)<mv*dt*.25){p.stk=(p.stk||0)+dt;if(p.stk>.6){p.stk=0;p.dir=irnd(0,3);p.tx=floor(p.x)+.5;p.ty=floor(p.y)+.5}}}}
/* --- Autos gegen Figuren --- */
/* Wer feststeckt, wird auf das naechste freie Feld gesetzt statt sich festzuhaken */
function freePed(p){
 for(let rad=1;rad<=5;rad++)for(let k=0;k<12;k++){
  const a=random()*TAU,x=p.x+cos(a)*rad,y=p.y+sin(a)*rad;
  if(!roamT(tileAt(x,y))||solidAt(x,y))continue;
  let blocked=false;
  for(const c of World.cars){if(c.sunk)continue;if(hypot(c.x-x,c.y-y)<c.rad+.5){blocked=true;break}}
  if(blocked)continue;
  p.x=x;p.y=y;p.vx=p.vy=0;p.path=[];p.node=null;p.tx=x;p.ty=y;p.stuckT=0;p.stuckN=0;return true}
 return false}
function unstickPeds(dt){
 for(const p of World.peds){
  if(p.isPlayer||p.car||p.dead||p.state==='dance'||p.state==='watch'||p.state==='knock'||(p.doing&&p.doing!=='goBench')||p.idle>0)continue;
  p.stuckT=(p.stuckT||0)+dt;if(p.stuckT<1.1)continue;
  const moved=hypot(p.x-(p.lastX??p.x),p.y-(p.lastY??p.y));
  p.lastX=p.x;p.lastY=p.y;p.stuckT=0;
  let onCar=false;
  for(const c of World.cars){if(c.sunk||c.z>.5)continue;
   const dx=p.x-c.x,dy=p.y-c.y;if(dx*dx+dy*dy>c.rad*c.rad+.4)continue;
   const ca=cos(c.a),sa=sin(c.a),lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
   if(abs(lx)<c.d.len/2+.1&&abs(ly)<c.d.wid/2+.1){onCar=true;break}}
  if(moved>.3&&!onCar){p.stuckN=0;continue}
  p.stuckN=(p.stuckN||0)+1;
  if(p.stuckN===1){const a=random()*TAU;p.tx=p.x+cos(a)*4;p.ty=p.y+sin(a)*4;p.path=[];p.node=null}
  else if(p.stuckN>=2)freePed(p)}}
function carsVsPeds(){
 for(const c of World.cars){if(c.sunk||c.z>.5)continue;const sp=hypot(c.vx,c.vy);
  const ca=cos(c.a),sa=sin(c.a),hl=c.d.len/2+.14,hw=c.d.wid/2+.14,R2=c.rad*c.rad+.3;
  for(const p of World.peds){if(p.dead||p.car)continue;const dx=p.x-c.x,dy=p.y-c.y,d2=dx*dx+dy*dy;
   if(sp>6&&d2<10&&d2>R2&&p.team===NONE&&!p.dived&&p.state!=='knock'&&c.driver){const lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
    if(lx>0&&abs(ly)<.75){p.dived=true;if(random()<.65){const s=ly>=0?1:-1;p.vx+=-sa*s*7;p.vy+=ca*s*7;say(p,pick(LINES.dive));p.state='flee';p.panic=2.5;p.from=c.driver}}}
   if(d2>R2)continue;
   const lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;if(abs(lx)>hl||abs(ly)>hw)continue;
   if(sp>2.6){
    const by=c.driver||(c===Game.car?Game.player:null);
    if(p.isPlayer){if(c.driver&&c.driver.team!==p.team)hurtPed(p,sp*3.4,c.driver,'car');p.vx+=c.vx*.9;p.vy+=c.vy*.9;continue}
    if(by===Game.player)Game.runOver(p,c);
    if(sp<5.2&&p.state!=='knock'){p.state='knock';p.kt=.9;p.next=p.team===NONE?'flee':(p.team===COP?'cop':'fight');p.from=by;if(p.team!==NONE)p.target=by;p.hp-=8;p.vx+=c.vx*1.1;p.vy+=c.vy*1.1;if(p.team===NONE)say(p,pick(LINES.hurt));Snd.play('punch',isOnScreen(p)?.6:.1);if(p.hp<=0)hurtPed(p,1,by,'car');continue}
    if(p.state==='knock'&&sp<5.2)continue;
    hurtPed(p,sp*14,by,'car');p.vx+=c.vx;p.vy+=c.vy}
   else{const pushx=lx>0?hl-lx:-(hl+lx),pushy=ly>0?hw-ly:-(hw+ly);
    if(abs(pushx)<abs(pushy)){p.x+=ca*pushx;p.y+=sa*pushx}else{p.x+=-sa*pushy;p.y+=ca*pushy}
    /* Ein kleiner Schubs laengs des Autos loest Klemmer zwischen zwei Wagen */
    p.x+=ca*.03*(lx>0?1:-1);p.y+=sa*.03*(lx>0?1:-1)}}}}
/* --- Bevölkerung --- */
function populate(seed){
 if(Rennen.on)return;   /* während des Rennens steht nur die Szene auf der Straße */
 const pl=Game.player;if(!pl&&!Game.attract)return;
 const c=Game.focus(),V=Game.views(),W=World;
 const near=(o,m)=>V.some(v=>abs(o.x-v.cx)<v.hw+m&&abs(o.y-v.cy)<v.hh+m);
 const onAny=(o,m)=>V.some(v=>abs(o.x-v.cx)<v.hw+m&&abs(o.y-v.cy)<v.hh+m);
 W.cars=W.cars.filter(k=>{
  if(k.remove!==undefined&&(k.remove-=.4)<=0)return false;
  if(k===Game.car||k.keep||k.rdrv||near(k,k.ai?26:44))return true;
  for(const p of[k.driver,...k.pass])if(p&&!p.isPlayer)p.gone=true;return false});
 const live=new Set(W.cars);
 W.peds=W.peds.filter(p=>{
  if(p===pl||p.isPlayer)return true;
  if(p.gone)return false;
  if(p.car)return live.has(p.car);
  if(p.keep)return true;
  if(p.dead&&p.deadT>14)return false;
  return near(p,17)});
 let cops=0;for(const p of W.peds)if(!p.dead&&p.team===COP)cops++;
 const dens=Game.density||1;
 for(const v of V){
  const nv=(o,m)=>abs(o.x-v.cx)<v.hw+m&&abs(o.y-v.cy)<v.hh+m;
  let traffic=0,civ=0;
  for(const k of W.cars)if((k.ai==='traffic'||k.ai==='panic')&&nv(k,16))traffic++;
  for(const p of W.peds){if(!p.dead&&!p.car&&p.team===NONE&&nv(p,9))civ++}
  const nite=dayPhase(Game.clock).n;   /* Nachts sind weniger normale Leute unterwegs */
  const R0=hypot(v.hw,v.hh)+1,civGoal=clamp((v.hw+8)*(v.hh+8)*4*.046,22,56)*dens*(1-nite*.55),carGoal=26*dens*(1-nite*.3);
  for(let i=0;i<(seed?carGoal:4)&&traffic<carGoal;i++){
   const n=laneNear(v.cx,v.cy,seed?1:R0,R0+13);if(!n)break;
   if(!seed&&onAny(n.p,1))continue;
   if(W.cars.some(k=>hypot(k.x-n.p.x,k.y-n.p.y)<3))continue;
   const bid=nearBlockOwner(n.x,n.y);
   /* Wer faehrt hier? Jedes Viertel hat seine Autos, reiche Viertel mehr Streife */
   const vd=Viertel.at(n.x,n.y);
   let type=vd&&vd.def.cars&&random()<.75?Viertel.pickW(vd.def.cars):pick(TRAFFIC),team=NONE;
   if(bid>=0&&bid<3&&random()<.14+nite*.2){type=GANGS[bid].car;team=bid}
   else if(random()<(vd?KLASSE[vd.cls].streife:.05)&&!Game.attract){type='cop';team=COP}
   const car=spawnCar(type,0,0,0);
   if(Verkehr.ok){
    /* V76: geparkt wird am Bordstein (nicht in der Spur), gefahren auf der neuen Spur; ist dort kein Platz, entsteht kein Auto */
    if(random()<.16&&type!=='bus'&&type!=='truck'&&team===NONE){const pp=Verkehr.parkplatz(car,n.p.x,n.p.y);if(pp){car.x=pp.x;car.y=pp.y;car.a=pp.a;car.ai=null;car.parked=true}else W.cars.pop();continue}
    if(!Verkehr.setz(car,n.p.x,n.p.y)||onAny(car,1)){W.cars.pop();continue}}
   else{placeOnLane(car,n);
   if(random()<.16&&type!=='bus'&&type!=='truck'&&team===NONE){const[ra,rb]=DIRS[(n.d+1)&3];car.x=n.x+.5+ra*.28;car.y=n.y+.5+rb*.28;car.ai=null;car.parked=true;continue}}
   const dr=makePed(car.x,car.y,team,{car,state:'drive'});dr.id=NID++;dr.wp=team!==NONE?'pistole':'faust';W.peds.push(dr);car.driver=dr;
   /* Taxis: etwa jedes dritte ist frei (Dachschild leuchtet) */
   if(team===NONE&&(type==='taxi'?random()<.62:random()<.22)){const pa=makePed(car.x,car.y,NONE,{car,state:'drive'});pa.id=NID++;W.peds.push(pa);car.pass.push(pa)}
   if(!Verkehr.ok){car.vx=cos(car.a)*car.cruise*.8;car.vy=sin(car.a)*car.cruise*.8}traffic++}
  for(let i=0;i<(seed?360:18)&&civ<civGoal;i++){
   const x=floor(v.cx+rnd(-1,1)*(v.hw+8))+.5,y=floor(v.cy+rnd(-1,1)*(v.hh+8))+.5;
   if(!W.L.inb(floor(x),floor(y)))continue;if(!seed&&onAny({x,y},1))continue;
   const t=tileAt(x,y);if(!roamT(t))continue;if(!walkableT(t)&&random()<.55)continue;
   /* Nachts steht statt des Passanten oefter eine Gestalt an der Ecke */
   if(nite>.25&&random()<.12+nite*.3&&!Game.attract){
    const gid=nearBlockOwner(x,y),gg=(gid>=0&&gid<3)?gid:irnd(0,2);
    const m2=spawnGang(gg,x,y,random()<.3?1:0);m2.tx=x;m2.ty=y;m2.dir=irnd(0,3);m2.state='wander';civ++;continue}
   const m=spawnPed(x,y,NONE,{state:'wander'});m.tx=x;m.ty=y;m.dir=irnd(0,3);civ++;
   /* V57: die Polonaise (sieben Leute in einer Reihe, Bonus fürs Umfahren) ist raus –
      Wunsch des Projektinhabers, obskure Mechanik. Der Zustand 'conga' steht noch im Code,
      es setzt ihn nur niemand mehr. */}}
 stepHangouts(near);stepCyphers(near);Scenes.cull(near);
 if(Game.player){const L=playerList(),q=L.length?L[floor(World.t*3)%L.length]:Game.player,v=q.remote&&q.view?q.view:Render.view,R0=hypot(v.hw,v.hh)+1;policeSpawn(q.remote?tgtPos(q):c,R0,R0+11,cops)}}
/* Breakdance-Kreise auf Plätzen */
function stepCyphers(near){
 for(const c of Game.cyphers||[]){
  if(c.active){if(!near(c,26)){for(const q of c.mem)q.gone=true;c.active=false;c.mem=[]}else if(!c.mem.some(q=>!q.dead&&(q.state==='dance'||q.state==='watch'))){c.active=false;c.mem=[]}continue}
  if(!near(c,15)||Game.views().some(v=>abs(c.x-v.cx)<v.hw+2&&abs(c.y-v.cy)<v.hh+2))continue;
  c.active=true;c.mem=[];const d=spawnPed(c.x,c.y,NONE,{state:'dance',fig:pick(CIVFIG.filter(k=>k.type==='bboy')).fig});d.type='bboy';d.mv=irnd(0,1);d.a=0;c.mem.push(d);
  const n=irnd(3,5);for(let i=0;i<n;i++){const a=i/n*TAU+.4,x=c.x+cos(a)*1.45,y=c.y+sin(a)*1.1;if(solidAt(x,y))continue;const q=spawnPed(x,y,NONE,{state:'watch',fig:pick(CIVFIG.filter(k=>k.type==='bboy'||k.type==='flygirl')).fig});q.ring=c;c.mem.push(q)}}}
/* Crews stehen an festen Treffpunkten. Dazwischen ist die Stadt frei. */
function stepHangouts(near){
 for(const h of Game.hangouts){const o=h.b.owner,mem=h.mem;
  if(h.active){
   const left=mem.filter(q=>!q.dead&&!q.gone);
   if(!near(h,34)||o!==h.o){for(const q of left)if(!q.warFoe&&!q.follow&&!q.target)q.gone=true;h.active=false;h.mem=[];continue}
   if(!left.length){h.active=false;h.mem=[];h.cool=Game.t+150}
   continue}
  if(o<0||o>CREW||Game.t<h.cool||!near(h,20)||Game.views().some(v=>abs(h.x-v.cx)<v.hw+1&&abs(h.y-v.cy)<v.hh+1))continue;
  h.active=true;h.o=o;h.mem=[];const n=o===CREW?2:irnd(2,4)+(Viertel.cls(h.x,h.y)===0?1:0);   /* arme Viertel: mehr Leute an der Ecke */
  for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.5),x=h.x+cos(a)*.9,y=h.y+sin(a)*.9;if(solidAt(x,y))continue;
   const m=o===CREW?spawnPed(x,y,CREW,{state:'guard',wp:'pistole',speed:1.3}):spawnGang(o,x,y);m.state='guard';m.tx=x;m.ty=y;m.post={x:h.x,y:h.y};m.a=a+PI;h.mem.push(m)}}}
function nearBlockOwner(x,y){
 const B=World.blocks,L=World.L;
 const d=B.of[L.i(clamp(x,0,L.w-1),clamp(y,0,L.h-1))];
 if(d>=0){const b=B.list[d];return b.claim?b.owner:NONE}
 for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]]){const X=clamp(x+a,0,L.w-1),Y=clamp(y+b,0,L.h-1),q=B.of[L.i(X,Y)];if(q>=0&&B.list[q].claim)return B.list[q].owner}
 return NONE}
function spawnGang(g,x,y,tier=0){
 /* reiche Viertel: die Crew hat bessere Waffen */
 if(tier<1&&Viertel.cls(x,y)>=2&&random()<.35)tier=1;
 const r=random(),wp=tier>=2?(r<.35?'kalasch':r<.55?'mp':r<.8?'flinte':'revolver'):tier===1?(r<.12?'baseball':r<.22?'messer':r<.6?'pistole':r<.75?'revolver':r<.9?'mp':'abgesaegt'):(r<.18?'faust':r<.3?'baseball':r<.4?'messer':r<.48?'schlagring':r<.86?'pistole':'mp');
 return spawnPed(x,y,g,{wp,speed:rnd(1.2,1.5)})}
function policeSpawn(c,R0,R1,cops){
 const w=Game.wanted;if(!w||!Game.copsOut())return;
 const W=World,have=W.cars.filter(k=>k.type==='cop'&&k.ai==='chase').length;
 const want=[0,1,2,3,5][w];
 if(have<want&&random()<.55){
  const n=laneNear(c.x,c.y,R0,R1+4);if(!n)return;
  const car=spawnCar('cop',0,0,0);placeOnLane(car,n);car.ai='chase';car.exitNear=true;car.shoot=w>=2;car.keep=false;
  const dr=makePed(car.x,car.y,COP,{car,state:'drive',wp:w>=3?'mp':'pistole',speed:1.4,hp:70});W.peds.push(dr);car.driver=dr;
  if(w>=3){const pa=makePed(car.x,car.y,COP,{car,state:'drive',wp:w>=3?'flinte':'pistole',speed:1.4,hp:70});W.peds.push(pa);car.pass.push(pa)}}
 if(w>=4&&W.cars.filter(k=>k.type==='panzer'&&k.driver).length<2&&random()<.12){
  const n=laneNear(c.x,c.y,R0,R1);if(n){const car=spawnCar('panzer',0,0,0);placeOnLane(car,n);car.ai='chase';car.shoot=true;const dr=makePed(car.x,car.y,COP,{car,state:'drive',wp:'mp',hp:100});W.peds.push(dr);car.driver=dr}}
 if(w>=3&&random()<.05&&W.cars.filter(k=>k.block2).length<2){
  /* Straßensperre vor dem Spieler */
  const f=Game.car?Game.car:Game.player,sp=hypot(f.vx||0,f.vy||0);if(sp>4){const tx=f.x+f.vx/sp*(R0+3),ty=f.y+f.vy/sp*(R0+3);const n=laneNear(tx,ty,0,4);
   if(n){const car=spawnCar('cop',n.p.x,n.p.y,nodeAngle(n)+1.57);car.block2=true;car.ai=null;for(let i=0;i<2;i++){spawnPed(n.p.x+rnd(-1,1),n.p.y+rnd(-1,1),COP,{state:'cop',wp:'mp',speed:1.4,hp:70})}}}}
 if(cops<w*2&&Game.t%3<.5&&random()<.2){const a=rnd(TAU),x=c.x+cos(a)*(R0+1),y=c.y+sin(a)*(R0+1);if(W.L.inb(floor(x),floor(y))&&roamT(tileAt(x,y)))spawnPed(x,y,COP,{state:'cop',wp:w>=2?'pistole':'faust',speed:1.4,hp:70})}}
function stepAI(dt){
 Verkehr.tick(dt);
 for(const c of World.cars){if((c!==Game.car||(Game.seat==='pass'&&c.taxi))&&!c.rdrv&&!(c.driver&&c.driver.isPlayer)){if(c.driver&&c.driver.team===NONE&&(c.burn>0||c.hp<c.maxhp*.3)&&!c.keep){pullDriver(c,Game.player,true)}if(c.driver&&c.ai)aiCar(c,dt);else if(!c.driver){c.thr=0;c.steer=0;c.hb=false}}
  /* Passagiere schießen */
  if(c.pass.length&&!c.dead){for(const p of c.pass){if(p.team===NONE||p.isPlayer)continue;p.cd-=dt;if(p.cd<=0){p.cd=rnd(.5,.9);const t=acquireFrom(p,c,7.5);if(t){const q=tgtPos(t),a=atan2(q.y-c.y,q.x-c.x);fireWeapon(p,p.wp==='faust'?'pistole':p.wp,a+rnd(-.1,.1),c.x+cos(a)*.7,c.y+sin(a)*.7,p);const s=World.shots[World.shots.length-1];if(s)s.ownCar=c}}}}}
 /* Wer kämpft gerade gegen wen, und wo sind Bullen im Einsatz */
 const A=World.atk=new Map(),C=World.copsActive=[];
 for(const p of World.peds){if(p.dead)continue;if(p.state==='fight'&&p.target&&p.target.isPlayer)A.set(p.target,(A.get(p.target)||0)+1);if(p.team===COP&&(p.state==='cop'||p.target)&&!p.car)C.push(p)}
 for(const c of World.cars)if(c.type==='cop'&&c.ai==='chase'&&!c.dead)C.push(c);
 for(const p of World.peds)stepPed(p,dt)}
const FIGHTCAP=4;
function acquireFrom(p,c,range){const px=p.x,py=p.y;p.x=c.x;p.y=c.y;const t=acquire(p,range);p.x=px;p.y=py;return t}
