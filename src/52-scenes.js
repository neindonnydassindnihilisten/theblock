/* Kleine Szenen am Straßenrand: Sie passieren, ob man hinschaut oder nicht */
const Scenes={list:[],t:8,
 reset(){this.list=[];this.t=rnd(6,12)},
 spot(){const v=Render.view;for(let i=0;i<60;i++){const x=floor(v.cx+rnd(-1,1)*(v.hw+6))+.5,y=floor(v.cy+rnd(-1,1)*(v.hh+6))+.5;if(isOnScreen({x,y},1.5))continue;let ok=true;for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(!walkableT(tileAt(x+a,y+b)))ok=false;if(ok)return{x,y}}return null},
 step(dt){
  for(let i=this.list.length-1;i>=0;i--){const s=this.list[i];s.t-=dt;if(s.t<=0||s.tick(dt)===true){s.end();this.list.splice(i,1)}}
  this.t-=dt;if(this.t>0||this.list.length>=3)return;this.t=rnd(12,24);
  const k=pick(['beat','snatch','crash','deal']),s=SCENES[k]();if(s)this.list.push(s)},
 cull(near){for(let i=this.list.length-1;i>=0;i--){const s=this.list[i];if(!near(s,30)){s.end(true);this.list.splice(i,1)}}}};
const release=(p,st)=>{if(!p||p.dead)return;p.keep=false;p.act=null;if(st){p.state=st;p.tx=p.x;p.ty=p.y;p.post={x:p.x,y:p.y}}};
const SCENES={
 /* Jemand ist in der falschen Hood gelandet */
 beat(){const q=Scenes.spot();if(!q)return null;const o=nearBlockOwner(floor(q.x),floor(q.y)),g=o>=0&&o<3?o:irnd(0,2);
  const v=spawnPed(q.x,q.y,NONE,{state:'act',act:'cower',keep:true}),n=irnd(2,3),as=[];
  for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.4),x=q.x+cos(a)*.66,y=q.y+sin(a)*.66;const m=spawnGang(g,x,y);m.state='act';m.act='punch';m.keep=true;m.a=a+PI;as.push(m)}
  let hit=0,paid=false;
  return{x:q.x,y:q.y,t:rnd(11,16),
   tick(dt){const on=as.filter(m=>!m.dead&&m.act==='punch'),alive=as.filter(m=>!m.dead);
    if(on.length&&(hit-=dt)<=0){hit=.6;if(isOnScreen(v,1)){Snd.play('punch',.45);Fx.inkdrop(v.x,v.y-.3,'#26262a')}if(random()<.14)say(v,pick(LINES.hurt))}
    if(!alive.length&&!paid){paid=true;const c=Game.player?Game.addMoney(PREIS.szene,true):0;if(c)Fx.text('+'+c,v.x,v.y-.6,'#1f9d5a',.42);return true}
    return !on.length},
   end(){for(const m of as)release(m,'guard');release(v,'flee');if(!v.dead){v.panic=7;v.from=as[0];v.state='flee'}}}},
 /* Handtasche weg, und hinterher */
 snatch(){const q=Scenes.spot();if(!q)return null;const v=Render.view,dx=sign(v.cx-q.x)||1,dy=sign(v.cy-q.y)||1;
  const f=spawnPed(q.x-dx*.9,q.y-dy*.3,NONE,{state:'chase',keep:true}),th=spawnPed(q.x,q.y,NONE,{state:'flee',panic:30,keep:true,fleeSpeed:4.5,bag:true});
  th.fig=pick(CIVFIG.filter(k=>k.type==='bboy')).fig;th.loot=irnd(3,15)*10;th.from=f;f.chase=th;
  let yell=0;
  return{x:q.x,y:q.y,t:rnd(9,14),
   tick(dt){this.x=th.x;this.y=th.y;if((yell-=dt)<=0){yell=2.2;say(f,pick(LINES.flee))}return th.dead},
   end(){release(th);if(th.state==='flee'){th.fleeSpeed=0}release(f,'wander')}}},
 /* Zwei Autos, ein Knall */
 crash(){const v=Render.view,n=laneNear(v.cx,v.cy,hypot(v.hw,v.hh)+2,hypot(v.hw,v.hh)+10);if(!n)return null;
  const [a,b]=DIRS[n.d],ang=nodeAngle(n),t1=pick(['kritz','klammer','taxi','limo','van']),t2=pick(['kritz','klammer','sport','van']);
  const c1=spawnCar(t1,n.p.x,n.p.y,ang+rnd(-.28,.28)),c2=spawnCar(t2,n.p.x-a*1.35,n.p.y-b*1.35,ang+rnd(-.5,.5));
  if(solidAt(c2.x,c2.y)){c2.x=c1.x+1;c2.y=c1.y}
  for(const c of[c1,c2]){c.hp=c.maxhp*.42;c.keep=true;c.ai=null}
  const side=DIRS[(n.d+3)&3],d1=spawnPed(n.p.x+side[0]*.9,n.p.y+side[1]*.9,NONE,{state:'act',act:'argue',keep:true}),d2=spawnPed(n.p.x+side[0]*.9-a*1.1,n.p.y+side[1]*.9-b*1.1,NONE,{state:'act',act:'argue',keep:true});
  let yell=1;
  return{x:n.p.x,y:n.p.y,t:rnd(14,22),
   tick(dt){if((yell-=dt)<=0){yell=rnd(1.6,3);say(random()<.5?d1:d2,pick(LINES.hurt))}return false},
   end(weg){c1.keep=c2.keep=false;
    /* V76: nach dem Streit steigen beide wieder ein und fahren weiter – sonst bleiben die Wagen für immer in der Spur stehen */
    if(Verkehr.ok&&!weg){let n=0;for(const[c,d]of[[c1,d1],[c2,d2]]){if(c.dead||c.driver||d.dead||d.car||hypot(d.x-c.x,d.y-c.y)>9||c===Game.car)continue;d.keep=false;d.act=null;d.state='drive';d.car=c;c.driver=d;c.ai='traffic';c.vk=null;n++}
     if(n===2)return;for(const d of[d1,d2])if(!d.car)release(d,'wander');return}
    release(d1,'wander');release(d2,'wander')}}},
 /* Kurzer Handschlag in der Seitengasse */
 deal(){const q=Scenes.spot();if(!q)return null;const o=nearBlockOwner(floor(q.x),floor(q.y)),g=o>=0&&o<3?o:irnd(0,2);
  const d=spawnGang(g,q.x,q.y);d.state='act';d.act='hand';d.keep=true;d.a=0;d.loot=irnd(20,100)*10;
  const c=spawnPed(q.x+.85,q.y,NONE,{state:'act',act:'hand',keep:true});c.a=PI;
  return{x:q.x,y:q.y,t:rnd(9,15),
   tick(){return d.dead||d.act!=='hand'||c.dead||c.state==='flee'},
   end(){release(d,'guard');release(c,'wander')}}}};
