/* Welt: Fahrzeuge, Figuren, Physik, Waffen, Explosionen */
const CARS={
 klammer:{name:'Rostlaube',len:.88,wid:.46,mass:.7,acc:5.4,top:7,turn:3.5,grip:8,hp:70,brake:16,style:'small',val:150},
 kritz:{name:'Kiste',len:1.06,wid:.52,mass:1,acc:7.2,top:9.4,turn:3.2,grip:7.5,hp:100,brake:16,style:'sedan',val:300},
 limo:{name:'Dicker Schlitten',len:1.46,wid:.56,mass:1.5,acc:7,top:11.4,turn:2.6,grip:7,hp:130,brake:15,style:'limo',val:900},
 sport:{name:'Turbo GT',len:1.08,wid:.54,mass:.95,acc:15,top:16.5,turn:3.4,grip:7.6,hp:90,brake:19,style:'sport',val:1500,nitro:true},
 van:{name:'Boombox Van',len:1.26,wid:.6,mass:1.6,acc:5.6,top:8,turn:2.6,grip:6.8,hp:150,brake:13,style:'van',val:400},
 taxi:{name:'Nachttaxi',len:1.08,wid:.53,mass:1.1,acc:8.6,top:11.2,turn:3.1,grip:7.5,hp:110,brake:16,style:'taxi',val:350,color:'#f2c53d'},
 bus:{name:'Linie 9',len:2.2,wid:.7,mass:3,acc:3.4,top:6.2,turn:1.9,grip:6.5,hp:260,brake:11,style:'bus',val:700,color:'#f2c53d',seats:8},
 truck:{name:'Betonlaster',len:2,wid:.7,mass:3.4,acc:3.2,top:6,turn:1.9,grip:6.4,hp:280,brake:10,style:'truck',val:800},
 moped:{name:'Mofa',len:.74,wid:.28,mass:.35,acc:10,top:9.6,turn:4.2,grip:9,hp:40,brake:18,style:'moped',val:120},
 eis:{name:'Eiswagen',len:1.24,wid:.6,mass:1.4,acc:5,top:7,turn:2.7,grip:7,hp:130,brake:13,style:'eis',val:500,color:'#f4a7c4'},
 sani:{name:'Krankenwagen',len:1.3,wid:.6,mass:1.5,acc:8.4,top:11,turn:2.8,grip:7.2,hp:150,brake:15,style:'sani',val:600,color:'#f2f2ee'},
 cop:{name:'Streifenwagen',len:1.12,wid:.54,mass:1.25,acc:6.6,top:9.2,turn:3.2,grip:8,hp:170,brake:18,style:'cop',val:1000,color:'#0f4fd0'},
 panzer:{name:'Räumpanzer',len:1.55,wid:.86,mass:7,acc:3.4,top:5,turn:1.8,grip:11,hp:900,brake:14,style:'tank',val:5000,color:'#b9423d',gun:true,seats:2},
 kuli:{name:'Kings Coupé',len:1.14,wid:.54,mass:1.1,acc:11,top:13.6,turn:3.2,grip:7.8,hp:130,brake:17,style:'gang',val:800,color:GANGS[0].color,gangDark:GANGS[0].dark,nitro:true},
 filz:{name:'Yard Pickup',len:1.22,wid:.58,mass:1.4,acc:8.4,top:10.8,turn:2.9,grip:7.2,hp:170,brake:15,style:'gang',val:800,color:GANGS[1].color,gangDark:GANGS[1].dark},
 leucht:{name:'Bomber Buggy',len:.98,wid:.56,mass:.9,acc:12.5,top:14.2,turn:3.5,grip:7.2,hp:110,brake:16,style:'gang',val:800,color:GANGS[2].color,gangDark:GANGS[2].dark,nitro:true},
 crew:{name:'Crew-Schlitten',len:1.2,wid:.56,mass:1.2,acc:12,top:14,turn:3.2,grip:8,hp:190,brake:18,style:'gang',val:1200,color:GANGS[3].color,gangDark:GANGS[3].dark,nitro:true}
};
/* Autos größer (Wunsch 11.11.: breite Straßen, aber keine Spielzeugautos): Länge und Breite aller Fahrzeuge mal CAR_GROSS */
const CAR_GROSS=1.6;for(const k in CARS){CARS[k].len=+(CARS[k].len*CAR_GROSS).toFixed(3);CARS[k].wid=+(CARS[k].wid*CAR_GROSS).toFixed(3)}

/* Schrottwert aus der Preisliste */
for(const k in CARS)if(PREIS.schrott[k]!==undefined)CARS[k].val=PREIS.schrott[k];
for(const k in CARS){const d=CARS[k];d.top*=1.18;d.acc*=1.14;d.brake*=1.15;d.slide=d.mass>2.5?3:d.mass>1.45?3.6:k==='moped'?3.2:k==='sport'?4.6:4.2;if(k==='panzer')d.slide=9}
/* Gänge des eigenen Autos: R rückwärts, 1 langsam, 2 mittel, 3 schnell (Anteil der Höchstgeschwindigkeit, Anzug, Anzug aus dem Stand) */
const GEARS={R:{top:1,acc:1},1:{top:.42,acc:1.2},2:{top:.7,acc:1,lug:.75},3:{top:1,acc:.95,lug:.5}};
const TRAFFIC=['kritz','kritz','kritz','kritz','klammer','klammer','klammer','limo','van','van','taxi','taxi','taxi','truck','bus','moped','moped','sport','sport','eis','sani'];
const WEAPONS={
 faust:{name:'Fäuste',melee:true,dmg:13,rate:.34,range:.75,price:0},
 flasche:{name:'Pfandflasche',thrown:'flasche',dmg:26,rate:.55,reach:6.5,price:0},
 gitarre:{name:'Gitarre',melee:true,dmg:16,rate:.6,range:1.05,price:0,busk:true},
 pistole:{name:'Knarre',dmg:15,rate:.3,spread:.04,speed:26,ammo:48,snd:'shot',price:400,life:.6},
 mp:{name:'Maschinenpistole',dmg:8,rate:.085,spread:.11,speed:28,ammo:160,snd:'mp',price:1800,life:.5},
 flinte:{name:'Schrotflinte',dmg:10,rate:.85,spread:.3,speed:22,ammo:24,pellets:7,snd:'flinte',price:2400,life:.34,col:'#d6339a'},
 flamme:{name:'Flammenwerfer',dmg:4,rate:.05,spread:.2,speed:9,ammo:220,flame:true,snd:'flamme',price:4500,life:.5},
 rakete:{name:'Raketenwerfer',dmg:0,rate:1.1,spread:0,speed:15,ammo:8,rocket:true,snd:'rakete',price:9000,life:2.2},
 tinte:{name:'Molli',rate:.7,ammo:8,thrown:'tinte',price:900},
 granate:{name:'Granate',rate:.7,ammo:8,thrown:'granate',price:1500},
 blitz:{name:'Elektroschocker',dmg:30,rate:.42,ammo:40,bolt:true,snd:'blitz',price:9000},
 /* Neue Waffen (07.11., an echte angelehnt, ohne Herstellernamen), Bilder in art/weap */
 revolver:{name:'Revolver',dmg:30,rate:.6,spread:.025,speed:30,ammo:30,snd:'flinte',price:700,life:.6},
 kalasch:{name:'Kalaschnikow',dmg:14,rate:.11,spread:.07,speed:32,ammo:150,snd:'mp',price:4500,life:.6},
 sniper:{name:'Scharfschützengewehr',dmg:80,rate:1.4,spread:0,speed:46,ammo:15,snd:'flinte',price:6000,life:.85},
 abgesaegt:{name:'Abgesägte',dmg:11,rate:.55,spread:.48,speed:20,ammo:24,pellets:9,snd:'flinte',price:1600,life:.22,col:'#d6339a'},
 baseball:{name:'Baseballschläger',melee:true,dmg:24,rate:.55,range:1.05,price:150,knock:4},
 messer:{name:'Messer',melee:true,dmg:20,rate:.24,range:.8,price:200},
 schlagring:{name:'Schlagring',melee:true,dmg:18,rate:.28,range:.78,price:120},
 machete:{name:'Machete',melee:true,dmg:30,rate:.5,range:1.0,price:450}
};
/* Preise kommen aus der Preisliste (05-preise.js): Kaufpreis und Munition */
for(const k in WEAPONS){if(PREIS.waffe[k]!==undefined)WEAPONS[k].price=PREIS.waffe[k];WEAPONS[k].muni=PREIS.muni[k]??WEAPONS[k].price}
const WEAPON_ORDER=['faust','flasche','gitarre','pistole','mp','flinte','flamme','rakete','tinte','granate','blitz','revolver','kalasch','sniper','abgesaegt','baseball','messer','schlagring','machete'];
const FIRSTNAMES=['Kalle','Bine','Dennis','Tanja','Olli','Jasmin','Murat','Sandra','Tarek','Nadja'];
const World={L:null,blocks:null,lanes:null,chunks:null,cars:[],peds:[],shots:[],fx:[],words:[],picks:[],flames:[],thrown:[],t:0,fieldCar:null,fieldFoot:null,
 setLevel(L){this.L=L;Viertel.build(L);this.blocks=computeBlocks(L);this.lanes=L.kiez&&L.kiez.lanes?kiezLanes(L):computeLanes(L);this.chunks=this.chunks||new Chunks(this);this.chunks.clear();this.chunks.W=this;
  this.atk=new Map();this.copsActive=[];this.cars=[];this.peds=[];this.shots=[];this.fx=[];this.words=[];this.says=[];this.picks=[];this.flames=[];this.thrown=[];this.fieldCar=null;this.fieldFoot=null;clearFields();this.props=makeProps(L);Karte.bau(L);Bahn.init(L);Ampel.init(L);Verkehr.init(L)}};
const tileAt=(x,y)=>World.L.get(floor(x),floor(y));
const solidAt=(x,y)=>World.L.solidAt(x,y);
function makeCar(type,x,y,a=0,color){
 const d=CARS[type];
 return {kind:'car',type,d,x,y,a,vx:0,vy:0,av:0,z:0,vz:0,hp:d.hp,maxhp:d.hp,burn:0,driver:null,pass:[],thr:0,steer:0,hb:false,
  color:color||d.color||pick(CARPAL),ai:null,path:[],node:null,stuck:0,rev:0,cruise:rnd(3.4,5),scan:rnd(.2),horn:0,slip:0,dead:false,keep:false,sirens:type==='cop',rad:hypot(d.len,d.wid)/2,lastHitBy:null,idle:0,gunCd:0}}
function makePed(x,y,team=NONE,opt={}){
 const pal=['#d7a86e'];
 const ped=makePedBase(x,y,team,opt,pal);if(team===NONE&&!opt.color){const vd=Viertel.at(x,y);Object.assign(ped,civLook(vd&&random()<.8?vd.def.civ:null,vd?vd.cls:undefined),opt.speed?{speed:opt.speed}:{})}else ped.fig=opt.fig||crewFig(team);return ped}
function makePedBase(x,y,team,opt,pal){
 return Object.assign({kind:'ped',x,y,a:rnd(TAU),vx:0,vy:0,hp:team===NONE?30:50,maxhp:60,team,dead:false,car:null,walk:rnd(TAU),state:'wander',speed:rnd(.85,1.2),
  tx:x,ty:y,scan:rnd(.5),wp:'faust',cd:0,target:null,color:team>=0&&team<4?GANGS[team].color:team===COP?COPRED:pick(pal),burn:0,panic:0,deadT:0,post:{x,y},name:'',keep:false,armor:0},opt)}
let NID=1;
function spawnCar(type,x,y,a,color){const c=makeCar(type,x,y,a,color);c.id=NID++;World.cars.push(c);return c}
function spawnPed(x,y,team,opt){const p=makePed(x,y,team,opt);p.id=NID++;World.peds.push(p);return p}
/* --- Fahrphysik --- */
function surfaceAt(c){const t=tileAt(c.x,c.y);if(isRoadT(t)||t===T.WALK||t===T.HOF)return 1;if(t===T.GRASS||t===T.PAPER)return .8;if(t===T.SAND)return .68;return 1}
function stepCar(c,dt){
 if(c.rdrv){c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=(c.av||0)*dt;if(c.nx!==undefined){const age=min(.3,Game.t-(c.netT||Game.t)),k=min(1,dt*12);c.x+=(c.nx+c.vx*age-c.x)*k;c.y+=(c.ny+c.vy*age-c.y)*k;c.a+=angDiff(c.a,c.na+(c.av||0)*age)*k}if(!c.dead&&!c.sunk&&c.z<.04&&tileAt(c.x,c.y)===T.WATER){c.sunk=true;sinkCar(c);return}carStatus(c,dt);return}
 const d=c.d,isP=c===Game.car&&Game.seat!=='pass',ca=cos(c.a),sa=sin(c.a);
 let vf=c.vx*ca+c.vy*sa,vr=-c.vx*sa+c.vy*ca;
 const air=c.z>.04,vf0=vf,vr0=vr,surf=surfaceAt(c);
 if(!air){
  const tb=isP&&c.turbo?1:0,gr=isP&&c.gear?GEARS[c.gear]:null,top=d.top*surf*(1+tb*.36)*(gr?gr.top:1);
  if(c.dead){c.thr=0;c.steer=0;c.brk=0}
  if(isP&&c.brk){const b=d.brake*c.brk*dt;vf=vf>0?max(0,vf-b):min(0,vf+b)}
  else if(c.thr>0){if(vf<-.4)vf+=d.brake*c.thr*dt;else{const k=clamp(vf/top,0,1.3),ga=gr?gr.acc*(gr.lug?lerp(gr.lug,1,clamp(vf/(d.top*.42),0,1)):1):1;vf+=d.acc*ga*(1+tb)*c.thr*(1-k*k)*dt*(c.hb?.4:1)}}
  else if(c.thr<0){if(vf>.4)vf+=d.brake*c.thr*dt;else vf+=d.acc*.7*c.thr*(1-clamp(-vf/(top*.42),0,1))*dt}
  vf*=exp(-(c.thr===0?.34:.06)*dt);
  if(gr&&gr.top<1&&vf>top)vf-=(vf-top)*1.6*dt; /* Motorbremse nach dem Runterschalten */
  if(!c.driver&&c!==Game.car){vf*=exp(-2.4*dt);c.av*=exp(-3*dt)}
  const sp=hypot(vf,vr);
  /* Reifen: Unterhalb der Haftgrenze klebt das Auto, darüber rutscht es weiter */
  let grip=d.grip*(surf<1?.58:1);
  if(isP||c.ai==='chase'){const s=abs(vr)/d.slide;grip/=1+s*s*1.1;if(isP&&c.thr>0&&sp>8)grip*=1-.14*abs(c.steer)}
  if(c.hb)grip=min(grip,d.grip*.13);
  const vr1=vr*exp(-grip*dt);
  if(isP&&vf>2&&vf<d.top*1.05)vf+=abs(vr-vr1)*.2; /* Schwung bleibt im Drift erhalten */
  vr=vr1;
  if(c.hb)vf*=exp(-.42*dt);
  const dir=vf<-.2?-1:1,auth=clamp(sp/2.4,0,1)/(1+sp*.03);
  let want=c.steer*d.turn*auth*dir*(c.hb?1.6:1);
  if(isP&&sp>3&&vf>0)want+=atan2(vr,vf)*(c.hb?.5:1.7); /* Nase zieht zur Fahrtrichtung */
  if(c.hb&&!c.hb0&&sp>4)c.av+=c.steer*1.7;
  c.hb0=c.hb;
  c.av+=(want-c.av)*min(1,dt*(c.hb?6:10)/sqrt(d.mass))}
 else c.av*=exp(-.4*dt);
 c.vx=vf*ca-vr*sa;c.vy=vf*sa+vr*ca;c.slip=abs(vr);
 c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.av*dt;
 /* Karosserie neigt sich */
 const ax=clamp((vf-vf0)/dt/22,-1,1),ay=clamp(c.av*abs(vf)/26,-1,1),kk=min(1,dt*(isP?9:6));
 c.pitch=(c.pitch||0)+(ax-(c.pitch||0))*kk;c.roll=(c.roll||0)+(ay-(c.roll||0))*kk;void vr0;
 /* Luft */
 if(c.z>0||c.vz>0){c.vz-=11*dt;c.z+=c.vz*dt;if(c.z<=0){const hit=c.vz;c.z=0;c.vz=0;c.bounce=.25;if(isP)Game.onLand(hit);if(hit<-3){if(isP){Fx.shake(.32);Game.slowmo(.07)}Snd.play('crash',.5);damageCar(c,abs(hit)*1.4,null,1);Fx.dust(c.x,c.y,8,surf)}}}
 else{const t=tileAt(c.x,c.y);if(t>=T.RAMPN&&t<=T.RAMPW){const[a,b]=DIRS[t-T.RAMPN],sp=c.vx*a+c.vy*b;if(sp>6){c.vz=sp*.42;c.z=.06;if(isP)Game.onJump(sp)}}}
 if(!air)collideTiles(c);
 /* Rand */
 const L=World.L;if(c.x<.4||c.y<.4||c.x>L.w-.4||c.y>L.h-.4){c.x=clamp(c.x,.4,L.w-.4);c.y=clamp(c.y,.4,L.h-.4);c.vx*=-.3;c.vy*=-.3}
 /* Wasser */
 if(!air&&tileAt(c.x,c.y)===T.WATER&&!c.sunk){c.sunk=true;sinkCar(c)}
 /* Spuren und Rauch */
 const sliding=c.slip>2.1||(c.hb&&abs(vf)>3)||(abs(c.thr)>.9&&abs(vf)<1.6&&abs(vf)>.1&&isP);
 if(!air&&sliding&&isOnScreen(c,6)){
  const bx=c.x-ca*d.len*.34,by=c.y-sa*d.len*.34,ox=-sa*d.wid*.42,oy=ca*d.wid*.42;
  if(c.tx0!==undefined){const al=clamp(c.slip/7,.14,.4);
   World.chunks.mark(bx+ox,by+oy,{k:'skid',x2:c.tx0+ox,y2:c.ty0+oy,a:al});World.chunks.mark(bx-ox,by-oy,{k:'skid',x2:c.tx0-ox,y2:c.ty0-oy,a:al})}
  c.tx0=bx;c.ty0=by;
  if(random()<(isP?.75:.25)){const s=random()<.5?1:-1;Fx.tyre(bx+ox*s,by+oy*s,surf,-c.vx*.12,-c.vy*.12)}
 }else c.tx0=undefined;
 if(!air&&surf<1&&hypot(c.vx,c.vy)>4&&random()<.5&&isOnScreen(c,4))Fx.tyre(c.x-ca*d.len*.4,c.y-sa*d.len*.4,surf,-c.vx*.1,-c.vy*.1);
 if(isP&&!air){const sp=hypot(c.vx,c.vy);
  if(sp>d.top*.72&&random()<.8)Fx.streak(c.x+rnd(-1.4,1.4)-sin(c.a)*rnd(-1.5,1.5),c.y+rnd(-1.4,1.4)+cos(c.a)*rnd(-1.5,1.5),c.vx,c.vy,sp);
  if(c.turbo&&random()<.9)Fx.flame(c.x-ca*d.len*.55,c.y-sa*d.len*.55,.8)}
 carStatus(c,dt)}
function carStatus(c,dt){
 const d=c.d,ca=cos(c.a),sa=sin(c.a);
 if(c.bounce>0)c.bounce-=dt;
 if(Net.client){if(c.burn>0||c.burning){if(random()<dt*22)Fx.flame(c.x+rnd(-.3,.3),c.y+rnd(-.3,.3))}else if(c.hp<c.maxhp*.42&&!c.dead&&random()<dt*(c.hp<c.maxhp*.22?22:9))Fx.smoke(c.x-ca*d.len*.3,c.y-sa*d.len*.3);return}
 if(c.hp<=0&&!c.burn&&!c.dead){c.burn=3.4}
 if(c.burn>0){c.burn-=dt;if(c.burn<=0&&!c.dead)explodeCar(c);if(random()<dt*22)Fx.flame(c.x+rnd(-.3,.3),c.y+rnd(-.3,.3))}
 else if(c.hp<c.maxhp*.42&&!c.dead&&random()<dt*(c.hp<c.maxhp*.22?22:9))Fx.smoke(c.x-ca*d.len*.3,c.y-sa*d.len*.3)
}
function corners(c){const ca=cos(c.a),sa=sin(c.a),l=c.d.len/2,w=c.d.wid/2;
 return[[l,w],[l,-w],[-l,w],[-l,-w],[l,0],[-l,0],[0,w],[0,-w]].map(([a,b])=>[c.x+ca*a-sa*b,c.y+sa*a+ca*b])}
function collideTiles(c){
 const L=World.L,I=c.d.mass*(c.d.len*c.d.len+c.d.wid*c.d.wid)/12;
 let hits=0;
 const kiez=!!L.kiez;
 for(const[px,py]of corners(c)){
  const tx=floor(px),ty=floor(py),t=L.get(tx,ty);
  if(t===T.FENCE&&hypot(c.vx,c.vy)>3.5){L.set(tx,ty,T.WALK);World.chunks.dirtyTile(tx,ty);Fx.splinter(tx+.5,ty+.5);Snd.play('crash',.3);c.vx*=.92;c.vy*=.92;continue}
  let b=null;
  if(kiez){
   /* Im Kiez stößt das Auto gegen die echte Hauskante, nicht gegen die Kästchen-Rasterung (10.11.).
      Schräge Fronten lenken den Wagen dadurch ab, statt ihn an Treppenstufen hängen zu lassen. */
   const h=Fest.stoss(px,py);
   if(h)b={d:h.d,nx:h.nx,ny:h.ny};
   else if(t===T.TREE||t===T.FENCE){const fx=px-tx,fy=py-ty;
    const faces=[{d:fx,nx:-1,ny:0},{d:1-fx,nx:1,ny:0},{d:fy,nx:0,ny:-1},{d:1-fy,nx:0,ny:1}];
    for(const f of faces)if(!b||f.d<b.d)b=f}
   if(!b)continue}
  else{
   if(!isSolidT(t))continue;
   const fx=px-tx,fy=py-ty;
   const faces=[{d:fx,nx:-1,ny:0,free:!isSolidT(L.get(tx-1,ty))},{d:1-fx,nx:1,ny:0,free:!isSolidT(L.get(tx+1,ty))},{d:fy,nx:0,ny:-1,free:!isSolidT(L.get(tx,ty-1))},{d:1-fy,nx:0,ny:1,free:!isSolidT(L.get(tx,ty+1))}];
   for(const f of faces)if(f.free&&(!b||f.d<b.d))b=f;if(!b)for(const f of faces)if(!b||f.d<b.d)b=f}
  c.x+=b.nx*(b.d+.004);c.y+=b.ny*(b.d+.004);
  const rx=px-c.x,ry=py-c.y,vx=c.vx-c.av*ry,vy=c.vy+c.av*rx,vn=vx*b.nx+vy*b.ny;
  if(vn<0){
   const rn=rx*b.ny-ry*b.nx,j=-(1.35)*vn/(1/c.d.mass+rn*rn/I);
   c.vx+=j*b.nx/c.d.mass;c.vy+=j*b.ny/c.d.mass;c.av+=clamp(rn*j/I,-9,9)*.45;
   c.vx*=.985;c.vy*=.985;
   if(vn<-3.2&&hits===0){const f=(-vn-3.2)*(c.ai?2.2:2);damageCar(c,f,null,1);Fx.crash(px,py,-vn);if(c===Game.car&&-vn>5){Fx.shake(clamp(-vn*.035,.14,.5));if(-vn>9)Game.slowmo(.1)}}
   else if(c===Game.car&&hypot(c.vx,c.vy)>5&&random()<.5)Fx.spark(px,py)}
  if(++hits>4)break}}
function obbSAT(a,b){
 const ax=[[cos(a.a),sin(a.a)],[-sin(a.a),cos(a.a)]],bx=[[cos(b.a),sin(b.a)],[-sin(b.a),cos(b.a)]];
 const dx=b.x-a.x,dy=b.y-a.y;let md=1e9,nx=0,ny=0;
 const ha=[a.d.len/2,a.d.wid/2],hb=[b.d.len/2,b.d.wid/2];
 for(const u of[...ax,...bx]){
  const ra=ha[0]*abs(ax[0][0]*u[0]+ax[0][1]*u[1])+ha[1]*abs(ax[1][0]*u[0]+ax[1][1]*u[1]);
  const rb=hb[0]*abs(bx[0][0]*u[0]+bx[0][1]*u[1])+hb[1]*abs(bx[1][0]*u[0]+bx[1][1]*u[1]);
  const p=dx*u[0]+dy*u[1],o=ra+rb-abs(p);if(o<=0)return null;
  if(o<md){md=o;const s=p<0?-1:1;nx=u[0]*s;ny=u[1]*s}}
 return{nx,ny,d:md}}
function collideCars(){
 const C=World.cars;
 for(let i=0;i<C.length;i++){const a=C[i];if(a.sunk)continue;
  for(let j=i+1;j<C.length;j++){const b=C[j];if(b.sunk||abs(a.z-b.z)>.5)continue;
   const dx=b.x-a.x,dy=b.y-a.y,R=a.rad+b.rad;if(dx*dx+dy*dy>R*R)continue;
   const s=obbSAT(a,b);if(!s)continue;
   const ma=a.d.mass,mb=b.d.mass,tot=ma+mb;
   a.x-=s.nx*s.d*mb/tot;a.y-=s.ny*s.d*mb/tot;b.x+=s.nx*s.d*ma/tot;b.y+=s.ny*s.d*ma/tot;
   const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,ra=[cx-a.x,cy-a.y],rb=[cx-b.x,cy-b.y];
   const ua=[a.vx-a.av*ra[1],a.vy+a.av*ra[0]],ub=[b.vx-b.av*rb[1],b.vy+b.av*rb[0]];
   const vn=(ub[0]-ua[0])*s.nx+(ub[1]-ua[1])*s.ny;
   if(vn<0){
    const Ia=ma*.2,Ib=mb*.2,rna=ra[0]*s.ny-ra[1]*s.nx,rnb=rb[0]*s.ny-rb[1]*s.nx;
    const jj=-1.3*vn/(1/ma+1/mb+rna*rna/Ia+rnb*rnb/Ib);
    a.vx-=jj*s.nx/ma;a.vy-=jj*s.ny/ma;b.vx+=jj*s.nx/mb;b.vy+=jj*s.ny/mb;
    a.av-=clamp(rna*jj/Ia,-7,7)*.5;b.av+=clamp(rnb*jj/Ib,-7,7)*.5;
    if(vn<-3.5){const f=(-vn-3.5)*2.1;damageCar(a,f*mb/tot*1.5,b.driver);damageCar(b,f*ma/tot*1.5,a.driver);Fx.crash(cx,cy,-vn);
     const pc=a.driver&&a.driver.isPlayer?a:b.driver&&b.driver.isPlayer?b:null;if(pc){if(pc===Game.car){Fx.shake(clamp(-vn*.04,.12,.55));if(-vn>9)Game.slowmo(.1)}const o=pc===a?b:a;if(o.driver&&o.driver.team===COP)Game.crime(10,o);else if(o.driver&&!o.driver.isPlayer)Game.crime(2,o)}}}
  }}}
function damageCar(c,f,by,self){if(c.dead)return;if(c.god&&Game.t<c.god)return;if(c.tune&&c.tune.panzer)f*=Tuning.dmg(c);if(Net.client){if(self&&c===Game.car)Net.dmg+=f;return}c.hp-=f;if(by)c.lastHitBy=by;if(c===Game.car)Hud.dirty=true}
function explodeCar(c){
 c.dead=true;c.hp=0;c.burn=0;c.rdrv=false;
 const occ=[c.driver,...c.pass].filter(Boolean);
 for(const p of occ){p.car=null;p.x=c.x;p.y=c.y;killPed(p,c.lastHitBy||null,'boom')}
 c.driver=null;c.pass=[];
 explosion(c.x,c.y,2.5,110,c.lastHitBy||(c===Game.car?Game.player:null));
 if(c===Game.car){Game.car=null;Game.seat=null}}
function sinkCar(c){
 Fx.splash(c.x,c.y);Snd.play('splash',isOnScreen(c,4)?1:.1);
 const occ=[c.driver,...c.pass].filter(Boolean);
 for(const p of occ){p.car=null;p.x=c.x+rnd(-.3,.3);p.y=c.y+rnd(-.3,.3);if(!p.isPlayer){p.state=p.team===NONE?'flee':p.state;p.panic=8}else if(p.remote)p.tp++}
 c.driver=null;c.pass=[];c.dead=true;c.remove=2;c.rdrv=false;if(c===Game.car){Game.car=null;Game.seat=null;Game.say('Der Wagen ist abgesoffen. Schwimm ans Ufer!')}}
/* --- Figuren --- */
function moveCircle(p,dx,dy,r=.2){
 const L=World.L;p.x+=dx;p.y+=dy;
 /* Häuser: am Polygon herausschieben – an einer schrägen Front rutscht man entlang statt in Stufen zu haken */
 /* bis zu vier Durchgänge: wer aus Haus A geschoben wird, kann in Haus B landen */
 if(L.kiez)for(let k=0;k<4;k++){const o=Fest.raus(p.x,p.y,r);if(!o)break;p.x+=o[0];p.y+=o[1]}
 /* Bäume und Zäune sind Einzelfelder, dort bleibt es beim Kästchen */
 for(const[sx,sy]of[[r,0],[-r,0]])if(hartAt(L,p.x+sx,p.y+sy)){p.x=sx>0?floor(p.x+sx)-r-.001:ceil(p.x+sx)+r+.001;break}
 for(const[sx,sy]of[[0,r],[0,-r]])if(hartAt(L,p.x+sx,p.y+sy)){p.y=sy>0?floor(p.y+sy)-r-.001:ceil(p.y+sy)+r+.001;break}
 p.x=clamp(p.x,.3,L.w-.3);p.y=clamp(p.y,.3,L.h-.3)}
/* nur die Einzelfeld-Hindernisse (Baum, Zaun) – ohne Häuser, die macht Fest */
function hartAt(L,px,py){const x=floor(px),y=floor(py);if(!L.inb(x,y))return true;const t=L.t[y*L.w+x];
 return t===T.TREE||t===T.FENCE||(!L.kiez&&t===T.BUILD)}
function hurtPed(p,dmg,by,how){
 if(p.dead||p.car)return;if(Net.client){p.hit=.14;return}
 if(p.isPlayer){if(p===Game.player)Game.hurt(dmg,by,how);else Net.hurtRemote(p,dmg,by,how);return}
 if(p.armor>0){const a=min(p.armor,dmg*.7);p.armor-=a;dmg-=a}
 p.hp-=dmg;p.hit=.14;
 if(by===Game.player&&p.team>=0&&p.team<3)Game.bump(p.team,-.35);
 if(p.team===NONE&&p.state!=='flee'&&p.state!=='knock'){p.state='flee';p.panic=4;p.from=by;if(p.hp>0&&random()<.5)say(p,pick(LINES.hurt))}
 if(by&&by!==p&&p.team!==NONE&&!by.dead){if(!p.target)p.target=by;if(p.state==='guard'||p.state==='wander'||p.state==='act')p.state='fight';p.act=null;
  for(const q of World.peds){if(q!==p&&q.team===p.team&&!q.dead&&!q.car&&!q.target&&hypot(q.x-p.x,q.y-p.y)<8){q.target=by;q.state=q.team===COP?'cop':'fight'}}}
 if(p.hp<=0)killPed(p,by,how)}
function killPed(p,by,how){
 if(p.dead||Net.client)return;
 if(p.isPlayer){if(p===Game.player){p.hp=0;Game.die(how,by)}else Net.killRemote(p,by,how);return}
 p.dead=true;p.deadT=0;p.state='dead';p.hp=0;p.target=null;p.act=null;
 if(Game.player&&how!=='water'){if(p.loot)Game.drop(p.x,p.y,'cash',p.loot);if(p.wp&&p.wp!=='faust'&&(p.team>=0&&p.team<3||p.team===COP)){Game.drop(p.x+rnd(-.2,.2),p.y+rnd(-.2,.2),p.wp);if(random()<.35)Game.drop(p.x+rnd(-.5,.5),p.y+rnd(-.5,.5),'ammo')}}
 World.chunks.mark(p.x,p.y,{k:'ink',r:12+random()*8,s:irnd(1,9999),c:how==='water'?'#2a78d6':how==='fire'?'#3a2a20':p.color});
 if(how==='water')Fx.splash(p.x,p.y);else Fx.inkburst(p.x,p.y,p.color);
 if(isOnScreen(p,2))Snd.play('splat',.8);
 if(by&&by.remote)Net.onKill(by,p,how);
 else if(by===Game.player||(by&&!by.isPlayer&&by.team===Game.myTeam))Game.onKill(p,by===Game.player,how)}
/* --- Waffen --- */
function fireWeapon(sh,wname,ang,x0,y0,owner){
 const w=WEAPONS[wname];const x=x0??sh.x,y=y0??sh.y;
 const ownerTeam=owner?owner.team:NONE;
 const vol=isOnScreen({x,y},3)?(owner===Game.player?1:.5):.08;
 if(w.melee){let hit=false;for(const p of World.peds){if(p===sh||p.dead||p.car)continue;if(hypot(p.x-x,p.y-y)<w.range+.2&&abs(angDiff(ang,atan2(p.y-y,p.x-x)))<1){hurtPed(p,w.dmg*(owner===Game.player?Street.mul('punch'):1),owner,'hit');hit=true;p.vx+=cos(ang)*(w.knock||2);p.vy+=sin(ang)*(w.knock||2);break}}
  if(hit)Snd.play('punch',vol);return}
 if(w.snd)Snd.play(w.snd,vol);
 if(w.thrown==='flasche'){/* Pfandflasche: fliegt im Bogen, dreht sich, zerschellt beim ersten Aufprall */
  World.thrown.push({id:NID++,w:wname,x,y,z:.55,vx:cos(ang)*10.5,vy:sin(ang)*10.5,vz:2.5,k:'flasche',t:3,rot:ang,spin:(random()<.5?-1:1)*rnd(13,18),owner});Snd.play('swing',vol*.8);return}
 if(w.thrown){const t=rnd(.55,.75);World.thrown.push({id:NID++,w:wname,x,y,z:.4,vx:cos(ang)*8.5,vy:sin(ang)*8.5,vz:3.2,k:w.thrown,t:w.thrown==='granate'?1.5:9,owner});return}
 if(w.bolt){boltFrom(x,y,ang,w.dmg,owner);return}
 const n=w.pellets||1;
 for(let i=0;i<n;i++){const a=ang+(rnd()-.5)*(w.spread||0)*2;
  World.shots.push({id:NID++,x,y,vx:cos(a)*w.speed*rnd(.9,1.08),vy:sin(a)*w.speed*rnd(.9,1.08),life:w.life,dmg:w.dmg,owner,team:ownerTeam,shooter:sh,
   w:wname,flame:!!w.flame,rocket:!!w.rocket,col:w.col||(w.flame?'#ef8a17':owner===Game.player?'#20234a':'#20234a'),px:x,py:y,a})}}
function boltFrom(x,y,ang,dmg,owner){
 let cx=x,cy=y,last=null;const hit=new Set(),pts=[[x,y]];
 for(let i=0;i<4;i++){let b=null,bd=i?5:8;
  for(const p of World.peds){if(p.dead||p.car||p===owner||hit.has(p))continue;const d=hypot(p.x-cx,p.y-cy);if(d>bd)continue;if(i===0&&abs(angDiff(ang,atan2(p.y-cy,p.x-cx)))>.6)continue;if(!los(cx,cy,p.x,p.y))continue;bd=d;b=p}
  if(!b)break;hit.add(b);pts.push([b.x,b.y]);cx=b.x;cy=b.y;last=b;hurtPed(b,dmg,owner,'bolt')}
 if(!last)pts.push([x+cos(ang)*6,y+sin(ang)*6]);
 World.fx.push({k:'bolt',pts,t:.2,max:.2});if(Net.host)Net.ev('z',pts.map(q=>[round(q[0]*10),round(q[1]*10)]),owner&&owner.isPlayer?Net.slotOf(owner):-1)}
function los(x0,y0,x1,y1){if(Street.blocks(x0,y0,x1,y1))return false;const d=hypot(x1-x0,y1-y0),n=ceil(d*2.5);for(let i=1;i<n;i++){const t=i/n;if(solidAt(lerp(x0,x1,t),lerp(y0,y1,t))&&tileAt(lerp(x0,x1,t),lerp(y0,y1,t))!==T.FENCE)return false}return true}
function stepShots(dt){
 const S=World.shots;
 for(let i=S.length-1;i>=0;i--){const b=S[i];
  b.px=b.x;b.py=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  let end=b.life<=0;
  const t=tileAt(b.x,b.y);
  if(t===T.BUILD||t===T.TREE){end=true;if(!b.flame)Fx.spark(b.px,b.py)}
  if(b.rocket&&random()<.7)Fx.smoke(b.x,b.y,.5);
  if(b.flame){Fx.flame(b.x,b.y,.55);if(random()<dt*2)addFlame(b.x,b.y,1.2,b.owner)}
  if(!end)for(const c of World.cars){if(c.dead&&c.sunk)continue;if(c===b.ownCar||(b.shooter&&b.shooter.car===c))continue;
   const dx=b.x-c.x,dy=b.y-c.y;if(dx*dx+dy*dy>c.rad*c.rad+.1)continue;
   const ca=cos(c.a),sa=sin(c.a),lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
   if(abs(lx)<c.d.len/2+.05&&abs(ly)<c.d.wid/2+.05){
    if(b.flame){if(!c.burn&&random()<.02&&c.hp<c.maxhp*.7)c.hp=0;damageCar(c,b.dmg*.7,b.owner)}else if(!b.rocket){damageCar(c,b.dmg*.42,b.owner);Fx.spark(b.x,b.y);if(b.owner===Game.player&&c.driver&&c.ai==='traffic'&&!c.keep)panicDriver(c)}
    if(b.owner&&b.owner.isPlayer&&c.driver&&c.driver.team===COP)Game.crime(3,c);
    end=true;break}}
  if(!end)for(const p of World.peds){if(p.dead||p.car||p===b.shooter)continue;if(b.team===p.team&&b.team>=0)continue;
   const dx=b.x-p.x,dy=b.y-p.y;if(dx*dx+dy*dy<.075){
    if(b.flame){p.burn=max(p.burn,2.2);hurtPed(p,b.dmg,b.owner,'fire')}else if(!b.rocket){hurtPed(p,b.dmg,b.owner,'shot');Fx.inkdrop(b.x,b.y,p.color)}
    end=true;break}}
  if(end){if(b.rocket)explosion(b.x,b.y,2.3,120,b.owner);S.splice(i,1)}}
 const Th=World.thrown;
 for(let i=Th.length-1;i>=0;i--){const b=Th[i];
  if(b.k==='flasche'){b.vz-=9*dt;b.z+=b.vz*dt;b.rot+=b.spin*dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;let hit=b.z<=0||b.t<=0||(solidAt(nx,ny)&&tileAt(nx,ny)!==T.FENCE&&tileAt(nx,ny)!==T.WATER);
   if(!hit&&b.z<1.3){for(const p of World.peds){if(p===b.owner||p.dead||p.car)continue;if(hypot(p.x-nx,p.y-ny)<.42){if(!Net.client)hurtPed(p,26,b.owner,'hit');p.vx+=b.vx*.25;p.vy+=b.vy*.25;hit=true;break}}
    if(!hit)for(const c of World.cars){if(c.dead||c===(b.owner&&b.owner.car))continue;if(hypot(c.x-nx,c.y-ny)<c.d.len*.55){if(!Net.client)damageCar(c,6,b.owner);hit=true;break}}}
   if(!hit){b.x=nx;b.y=ny;b.t-=dt;continue}
   Th.splice(i,1);shatterBottle(b.x,b.y,b.z,b.vx,b.vy,tileAt(b.x,b.y)===T.WATER);continue}
  b.vz-=9*dt;b.z+=b.vz*dt;if(b.z<=0){b.z=0;b.vz=abs(b.vz)>2?-b.vz*.35:0;b.vx*=.6;b.vy*=.6;if(b.k==='tinte')b.t=0}
  const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;if(solidAt(nx,ny)&&tileAt(nx,ny)!==T.FENCE){b.vx*=-.5;b.vy*=-.5}else{b.x=nx;b.y=ny}
  b.t-=dt;if(b.t<=0){Th.splice(i,1);
   if(b.k==='tinte'){explosion(b.x,b.y,1.4,50,b.owner,true);for(let k=0;k<9;k++)addFlame(b.x+rnd(-1.3,1.3),b.y+rnd(-1.3,1.3),rnd(2.5,4.5),b.owner);World.chunks.mark(b.x,b.y,{k:'ink',r:34,s:irnd(1,9999),c:'#17224f'})}
   else{explosion(b.x,b.y,2.2,110,b.owner);World.chunks.mark(b.x,b.y,{k:'rub',r:46,s:irnd(1,9999)})}}}
 const F=World.flames;
 for(let i=F.length-1;i>=0;i--){const f=F[i];f.t-=dt;if(f.t<=0){F.splice(i,1);continue}
  if(random()<dt*7)Fx.flame(f.x+rnd(-.2,.2),f.y+rnd(-.2,.2));
  for(const p of World.peds){if(p.dead||p.car)continue;if(hypot(p.x-f.x,p.y-f.y)<.45){p.burn=max(p.burn,1.6)}}
  for(const c of World.cars){if(hypot(c.x-f.x,c.y-f.y)<.7&&!c.dead)damageCar(c,dt*8,f.owner)}}}
/* Glas zersplittert: Scherben spritzen in Wurfrichtung, bleiben kurz liegen, es klirrt */
function shatterBottle(x,y,z,vx,vy,water){
 const vol=isOnScreen({x,y},3)?1:.15;
 if(water){Snd.play('splash',vol*.5);for(let i=0;i<6;i++)Fx.add({k:'dot',x,y,vx:rnd(-1.5,1.5),vy:rnd(-2,-.4),t:.45,max:.45,c:'#9fc7e6',s:rnd(.04,.07)});return}
 Snd.play('glass',vol);
 for(let i=0;i<14;i++){const a=atan2(vy,vx)+rnd(-1.6,1.6),s=rnd(1.2,4.2);Fx.add({k:'dot',x,y:y-z*.2,vx:cos(a)*s,vy:sin(a)*s-rnd(0,1.5),t:rnd(.35,.7),max:.7,c:pick(['#4f9b6a','#7fbf94','#d6f0e0','#3c7d53','#f6f3e6']),s:rnd(.035,.075)})}
 World.chunks.mark(x,y,{k:'glass',s:irnd(1,9999)})}
function addFlame(x,y,t,owner){if(World.flames.length<50&&!solidAt(x,y))World.flames.push({x,y,t,owner})}
function explosion(x,y,r,dmg,owner,small){
 if(Net.host)Net.ev('b',x,y,r,small?1:0);else if(Net.client){if(Net.dupe('b',x,y))return;Net.mine('b',x,y)}
 Fx.boom(x,y,r,small);Snd.play(small?'splash':'boom',isOnScreen({x,y},6)?(small?.6:1):.15);
 if(!small)World.chunks.mark(x,y,{k:'scorch',r:r*TS*.8,s:irnd(1,9999)});
 const pl=Game.player;
 if(pl&&hypot((pl.car||pl).x-x,(pl.car||pl).y-y)<r+4)Fx.shake(small?.2:.5);
 if(Net.client)return;
 for(const p of World.peds){if(p.dead||p.car)continue;const d=hypot(p.x-x,p.y-y);if(d<r){hurtPed(p,dmg*(1-d/r*.6),owner,'boom');const a=atan2(p.y-y,p.x-x);p.vx+=cos(a)*6;p.vy+=sin(a)*6}
  else if(d<r+6&&p.team===NONE&&p.state!=='flee'){p.state='flee';p.panic=4;p.from={x,y}}}
 for(const c of World.cars){if(c.dead)continue;const d=hypot(c.x-x,c.y-y);if(d<r+.7){damageCar(c,dmg*.9*(1-d/(r+1)*.6),owner);const a=atan2(c.y-y,c.x-x),f=7/c.d.mass;c.vx+=cos(a)*f;c.vy+=sin(a)*f;c.av+=rnd(-3,3);if(owner&&owner.isPlayer&&c.driver&&c.driver.team===COP)Game.crime(14,c)}}}
const isOnScreen=(o,m=0)=>{const v=Render.view;return abs(o.x-v.cx)<v.hw+m&&abs(o.y-v.cy)<v.hh+m};
/* --- Sprüche --- */
const LINES={
 ambient:['Yo, was geht?','Alles klar, Digger?','Hast du das neue Tape?','Fetter Beat, Mann.','Wer hat die Wand gemacht?','Heute Abend Jam im Keller.','Mein Walkman frisst Kassetten.','Die Bahn fährt nicht mehr.','Krasser Block hier.','Korrekt.','Pass auf deine Schuhe auf.','Hast du Dosen dabei?'],
 oma:['Die Musik ist zu laut.','Früher stand hier ein Kiosk.','Wer schmiert hier alles voll?'],bboy:['Pass auf, gleich Windmill.','Wer hat Pappe?','Battle? Jederzeit.','Check die Moves.'],flygirl:['Schicke Kette!','Der DJ ist heute fett.','Wir sind die Crew.'],anzug:['Ich muss ins Büro.','Das Viertel wird teuer.','Wo parkt man hier?'],hund:['Bello, aus!','Sitz, Fatcap!'],
 flee:['Hilfe!','Weg hier!','Der hat eine Knarre!','Bullen!','Aaah!','Nicht schießen!'],hurt:['Aua!','Ey!','Spinnst du?','Das gibt Ärger!'],jacked:['Mein Auto!','Ey, das ist meiner!','Ruft die Bullen!','Der Kratzer da war schon!','Lass mich los!','Mein Tape ist da drin!'],dive:['Hui!','Pass doch auf!','Bist du irre?','Knapp!'],
 warn:['Das ist unser Block.','Verschwinde hier.','Falsche Ecke, Freund.','Noch ein Schritt ...','Hier läuft nix für dich.'],cheer:['Yeah!','Go, go, go!','Fett!','Respekt!','Bam!']};
function say(p,s,t=1.9){if(Net.host)Net.evSay(p,s,t);const S=World.says;if(S.length>=5||S.some(k=>k.p===p))return;if(!isOnScreen(p,0))return;S.push({p,s,t})}
/* --- Stadtmöbel: alles, was man umfahren kann --- */
function makeProps(L){
 const Z=L.zones||[];
 const zoneAt=(x,y,k)=>Z.some(z=>z.k===k&&x>=z.x0&&x<=z.x1&&y>=z.y0&&y<=z.y1);
 const r=RNG(L.w*31+L.h),cells=new Map(),all=[];
 const taken=new Set();                      /* ein Feld traegt hoechstens ein Objekt */
 const add=(x,y,k,ang)=>{const p={x,y,k,dead:false,back:0,a:ang===undefined?r()*TAU:ang+(r()-.5)*.22};p.s=r();all.push(p);
  const c=(floor(y)>>3)*512+(floor(x)>>3);if(!cells.has(c))cells.set(c,[]);cells.get(c).push(p);
  taken.add(floor(x)+','+floor(y));return p};
 const free=(x,y)=>!taken.has(x+','+y);
 const at=(x,y)=>L.get(x,y);
 const sideOf=(x,y,test)=>{for(const[a,b]of DIRS)if(test(at(x+a,y+b)))return[a,b];return null};
 const nearBuild=(x,y)=>sideOf(x,y,t=>t===T.BUILD);
 const isWalk=t=>t===T.WALK,isHof=t=>t===T.HOF;
 /* Viertel an der Stelle: andere Viertel, andere Stadtmoebel */
 const dk=(x,y)=>{if(!L.dist)return null;const v=L.dist[y*L.w+x];return v<255&&L.dz.list[v]?L.dz.list[v].k:null};

 /* --- Strassenrand: Laternen, Baenke, Schilder. Nur an Feldern, die wirklich an der Fahrbahn liegen --- */
 for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++){
  if(at(x,y)!==T.WALK||!free(x,y))continue;
  const sd=sideOf(x,y,isRoadT);if(!sd)continue;
  const[a,b]=sd,px=x+.5+a*.32,py=y+.5+b*.32,ang=atan2(b,a)+PI/2;
  const along=a?y:x;                                  /* Laufrichtung des Gehwegs */
  /* Die beiden Strassenseiten bekommen versetzte Laternen, nie zwei auf gleicher Hoehe */
  const side=(a+b)>0?0:1;
  if(along%16===side*8){add(px,py,'lamp',ang);continue}
  if(along%9===4&&r()<.17){add(px,py,'hydrant',ang);continue}
  if(along%16===side*8+4&&r()<.25){add(px,py,'poller',ang);continue}
  if(along%3!==0)continue;                             /* dazwischen bleibt Platz */
  const q=r(),vk=dk(x,y);
  if(vk==='china'&&q<.3){add(px,py,q<.18?'lampion':'imbiss',ang);continue}
  if(vk==='villen'){if(q<.12)add(px,py,'kubel',ang);else if(q<.16)add(px,py,'bench',ang);continue}
  if(vk==='city'&&q<.16){add(px,py,['litfass','haltestelle','kiosk','kubel'][floor(q*25)%4],ang);continue}
  if((vk==='platte'||vk==='hafen'||vk==='industrie')&&q<.22){add(px,py,['scherben','bin','stromkasten','muell'][floor(q*18)%4],ang);continue}
  if(vk==='kiez'&&q<.16){if(q<.06){const bn=add(px,py,'bench',ang);if(r()<.35)bn.sleep=true}else add(px,py,q<.1?'rad':'litfass',ang);continue}
  if(q<.14){const bn=add(px,py,'bench',ang);if(r()<.3)bn.sleep=true}
  else if(q<.2)add(px,py,'bin',ang);
  else if(q<.26)add(px,py,'mail',ang);
  else if(q<.32)add(px,py,'parkuhr',ang);
  else if(q<.38)add(px,py,'poller',ang);
  else if(q<.43)add(px,py,'schild',ang);
  else if(q<.47)add(px,py,'rad',ang);
  else if(q<.51)add(px,py,'kubel',ang);
  else if(q<.55)add(px,py,'haltestelle',ang);
  else if(q<.58)add(px,py,'litfass',ang);
  else if(q<.61)add(px,py,'kiosk',ang);
  else if(q<.64)add(px,py,'stromkasten',ang);
  else if(q<.67)add(px,py,'bake',ang);
  else if(q<.7)add(px,py,'scherben',ang);}

 /* --- An der Hauswand: Tonnen, Container, Sperrmuell --- */
 for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++){
  const t=at(x,y);if((t!==T.WALK&&t!==T.HOF)||!free(x,y))continue;
  const wall=nearBuild(x,y);if(!wall)continue;
  const[a,b]=wall,px=x+.5+a*.26,py=y+.5+b*.26,ang=atan2(b,a)+PI/2;
  const hof=t===T.HOF,q=r(),vk=dk(x,y);
  if(vk==='villen')continue;
  if(vk==='platte'&&!hof&&q<.12){add(px,py,['sofa','matratze','feuertonne','tonne','saecke'][floor(q*41)%5],ang);continue}
  if(vk==='china'&&!hof&&q<.08){add(px,py,'lampion',ang);continue}
  if(vk==='kiez'&&!hof&&q<.09){add(px,py,'neon',ang);continue}
  if(hof){
   if(q<.16)add(px,py,'container',ang);
   else if(q<.26)add(px,py,'tonne',ang);
   else if(q<.32)add(px,py,'feuertonne',ang);
   else if(q<.37)add(px,py,'sofa',ang);
   else if(q<.41)add(px,py,'matratze',ang);
   else if(q<.46)add(px,py,'reifen',ang);
   else if(q<.5)add(px,py,'palette',ang);
   else if(q<.56)add(px,py,'saecke',ang);
   else if(q<.62)add(px,py,'muell',ang);
   else if(q<.66)add(px,py,'wagen',ang);}
  else{
   if(q<.045)add(px,py,'neon',ang);
   else if(q<.145)add(px,py,'tonne',ang);
   else if(q<.14)add(px,py,'container',ang);
   else if(q<.18)add(px,py,'saecke',ang);
   else if(q<.21)add(px,py,'muell',ang);}}

 /* --- Hinterhof-Mitte: Waescheleine, Kiste, Pfuetze --- */
 for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++){
  if(at(x,y)!==T.HOF||!free(x,y)||nearBuild(x,y))continue;
  const q=r();if(q>.14)continue;
  if(q<.05)add(x+.5,y+.5,'pfuetze',r()*TAU);
  else if(q<.09)add(x+.5,y+.5,'palette',r()*TAU);
  else if(q<.12)add(x+.5,y+.5,'reifen',r()*TAU);
  else add(x+.5,y+.5,'muell',r()*TAU)}

 /* --- Fahrbahn: Gullys in gleichmaessigem Abstand, Pfuetzen am Rinnstein --- */
 for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++){
  if(!isRoadT(at(x,y))||!free(x,y))continue;
  const kerb=sideOf(x,y,t=>t===T.WALK);
  if(kerb&&(x*7+y*13)%11===0){const[a,b]=kerb;add(x+.5+a*.3,y+.5+b*.3,'gully',atan2(b,a));continue}
  if(kerb&&r()<.012){const[a,b]=kerb;add(x+.5+a*.28,y+.5+b*.28,'pfuetze',r()*TAU)}}

 /* --- Parkbuchten: zusammenhaengende Streifen am Fahrbahnrand, dazu ein Parkschild --- */
 for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
  if(!isRoadT(at(x,y))||!free(x,y))continue;
  const kerb=sideOf(x,y,t=>t===T.WALK);if(!kerb)continue;
  const[a,b]=kerb,vert=a!==0;                      /* Bucht laeuft laengs der Strasse */
  if(((vert?y:x)%17)!==2||r()<.45)continue;
  let ok=true;for(let k=0;k<4;k++){const cx=x+(vert?0:k),cy=y+(vert?k:0);
   if(!isRoadT(at(cx,cy))||!free(cx,cy)){ok=false;break}}
  if(!ok)continue;
  for(let k=0;k<4;k++){const cx=x+(vert?0:k),cy=y+(vert?k:0);
   add(cx+.5+a*.34,cy+.5+b*.34,'bucht',atan2(b,a)+PI/2)}
  add(x+.5+a*.34-(vert?0:.5),y+.5+b*.34-(vert?.5:0),'parkschild',atan2(b,a)+PI/2)}

 /* --- Ampeln an den Kreuzungen --- */
 for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
  if(at(x,y)!==T.WALK||!free(x,y))continue;
  let roads=0;for(const[a,b]of DIRS)if(isRoadT(at(x+a*2,y+b*2)))roads++;
  if(roads<2)continue;                              /* Ecke zwischen zwei Fahrbahnen */
  const sd=sideOf(x,y,isRoadT);if(!sd)continue;
  if((x*5+y*3)%6)continue;
  const[a,b]=sd;add(x+.5+a*.3,y+.5+b*.3,'ampel',atan2(b,a)+PI/2)}

 /* --- Imbissmeile: Staende, Lampions und Tische entlang der Gasse --- */
 for(const z of Z){if(z.k!=='asia')continue;
  const horiz=(z.x1-z.x0)>(z.y1-z.y0);
  for(let i=0;i<60;i++){
   const x=horiz?z.x0+2+i*2:(z.x0+z.x1)>>1,y=horiz?(z.y0+z.y1)>>1:z.y0+2+i*2;
   if(x>z.x1-2||y>z.y1-2)break;
   for(const side of[-1,1]){
    const sx=horiz?x:x+side*2,sy=horiz?y+side*2:y;
    if(at(sx,sy)!==T.WALK||!free(sx,sy))continue;
    const ang=horiz?(side<0?PI/2:-PI/2):(side<0?0:PI);
    const q=r();
    if(q<.5)add(sx+.5,sy+.5,'imbiss',ang);
    else if(q<.75)add(sx+.5,sy+.5,'lampion',ang);
    else add(sx+.5,sy+.5,'tische',ang)}}}

 /* --- Cafes vor Haeusern an breiten Gehwegen --- */
 for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
  if(at(x,y)!==T.WALK||!free(x,y)||zoneAt(x,y,'asia'))continue;
  const wall=nearBuild(x,y);if(!wall||!sideOf(x,y,isRoadT))continue;
  if(r()>.035)continue;
  const[a,b]=wall;add(x+.5-a*.1,y+.5-b*.1,'tische',atan2(b,a)+PI/2)}

 /* --- Gruenflaechen: Beete, Koerbe, Denkmaeler --- */
 for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
  if(at(x,y)!==T.GRASS||isPath(x,y)||!free(x,y))continue;
  /* Kiez: Parkbänke am Weg (auch Schlafplätze für Penner) */
  if(L.kiez){const nb=DIRS.find(([a,b])=>isPath(x+a,y+b));if(nb&&r()<.12){const bn=add(x+.5-nb[0]*.2,y+.5-nb[1]*.2,'bench',atan2(nb[1],nb[0])+PI/2);if(r()<.3)bn.sleep=true;continue}}
  const q=r();if(q>.035)continue;
  if(q<.018)add(x+.5,y+.5,'beet',r()*TAU);
  else if(q<.028)add(x+.5,y+.5,'basket',r()*TAU);
  else add(x+.5,y+.5,'statue',r()*TAU)}

 /* --- Brunnen: freie Mitte im Gruen, mit Abstand zueinander --- */
 const wells=[];
 for(let y=2;y<L.h-2;y++)for(let x=2;x<L.w-2;x++){
  if(at(x,y)!==T.GRASS||isPath(x,y)||!free(x,y))continue;
  if(((x*31+y*17)%7)!==0)continue;
  let ok=true;
  for(let b=-1;b<=1&&ok;b++)for(let a=-1;a<=1;a++)if(at(x+a,y+b)!==T.GRASS){ok=false;break}
  if(!ok)continue;
  if(wells.some(q=>hypot(q.x-x,q.y-y)<26))continue;
  wells.push({x,y});add(x+.5,y+.5,'brunnen',0)}
 /* Vor den Läden bleibt frei: das Ladenfeld selbst und der Weg bis zur Hauswand mit der Front (V45). Nachträglich gefiltert, damit der Rest der Stadt gleich bleibt */
 {const keep=new Set();for(const o of L.obj){if(o.k!=='shop')continue;const sx=o.x,sy=o.y;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)keep.add((sx+a)+','+(sy+b));
   for(const[dx,dy]of DIRS)for(let r=1;r<=3;r++){if(at(sx+dx*r,sy+dy*r)===T.BUILD)break;for(let q=-1;q<=1;q++)keep.add((sx+dx*r+q*abs(dy))+','+(sy+dy*r+q*abs(dx)))}}
  const bad=p=>keep.has(floor(p.x)+','+floor(p.y));
  if(keep.size){for(const[c,arr]of cells){const f=arr.filter(p=>!bad(p));if(f.length)cells.set(c,f);else cells.delete(c)}all.splice(0,all.length,...all.filter(p=>!bad(p)))}}
 /* Kiez: Deko aus (V57, Entscheidung des Projektinhabers „alle Deko raus"). Statt einer Obergrenze je Art
    jetzt eine kurze Liste dessen, was bleibt – alles andere kommt gar nicht auf die Karte. 42 Teile lagen
    ohnehin in Hausgrundrissen (das Sofa auf dem Dach), weil die Deko noch nach Kästchen gesetzt wurde.
    Wieder anschalten: Art in BLEIBT eintragen. */
 /* Der Block (V74, Meldung des Projektinhabers: „alte gezeichnete Dinge wie die Zeitungsstände und gezeichnete Ampeln, die rumstehen“):
    Ampeln regelt dort das Ampel-System (Masten in der 3D-Schicht), Zeitungsstände fallen weg – es bleiben nur die Laternen. */
 if(L.kiez&&L.kiez.vec){const BLEIBT=L.kiez.bahn?{lamp:1}:{lamp:1, ampel:1, kiosk:1};
  const keep=all.filter(p=>BLEIBT[p.k]);
  cells.clear();for(const p of keep){const c=(floor(p.y)>>3)*512+(floor(p.x)>>3);if(!cells.has(c))cells.set(c,[]);cells.get(c).push(p)}
  return{cells,all:keep,broken:[],jets:[]}}
 return{cells,all,broken:[],jets:[]}}
function stepProps(dt){
 const P=World.props;if(!P)return;
 for(const c of World.cars){const sp=hypot(c.vx,c.vy);if(sp<2.8||c.z>.4||c.sunk)continue;
  const cx=floor(c.x)>>3,cy=floor(c.y)>>3,ca=cos(c.a),sa=sin(c.a),hl=c.d.len/2+.1,hw=c.d.wid/2+.1;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const arr=P.cells.get((cy+b)*512+cx+a);if(!arr)continue;
   for(const q of arr){if(q.dead||['brunnen','muell','gully','pfuetze','scherben','statue','basket','litfass','bucht','ampel'].includes(q.k))continue;const dx=q.x-c.x,dy=q.y-c.y;if(dx*dx+dy*dy>4)continue;const lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;if(abs(lx)>hl||abs(ly)>hw)continue;
    q.dead=true;q.back=Game.t+50;P.broken.push(q);
    const drag=({lamp:.86,bench:.93,hydrant:.92,bin:.97,mail:.93,kubel:.9,rad:.95,hut:.99,kiosk:.94,poller:.93,saecke:.98,schild:.95,container:.72,feuertonne:.9,sofa:.88,matratze:.96,reifen:.93,palette:.95,wagen:.96,parkuhr:.94,haltestelle:.88,stromkasten:.9,bake:.98,beet:.9}[q.k]||.95)/1;const m=min(1,c.d.mass);const f=lerp(1,drag,m*.8)+(c.d.mass>2?.1:0);c.vx*=min(1,f);c.vy*=min(1,f);
    for(let i=0;i<7;i++)Fx.add({k:'dot',x:q.x,y:q.y,vx:c.vx*.7+rnd(-3,3),vy:c.vy*.7+rnd(-3,3),t:.55,max:.55,c:q.k==='bin'?pick(['#fff','#e8e4d4','#8a8a8a']):q.k==='saecke'?pick(['#3a3b40','#55575d']):({mail:'#f2c53d',hydrant:'#e81f18',bench:'#8a6a42',kubel:'#2f9112',rad:'#8a8f98',hut:'#ff6a00',kiosk:'#0f6ae0',poller:'#3a3b40',schild:'#c9ccd2'}[q.k]||'#55575d'),s:rnd(.05,.1)});
    if(isOnScreen(q))Snd.play('crash',q.k==='lamp'?.5:.28);
    if(q.k==='hydrant')P.jets.push({x:q.x,y:q.y,t:7});
    if(c===Game.car){if(q.k==='lamp')Fx.shake(.12)}}}}
 for(let i=P.jets.length-1;i>=0;i--){const j=P.jets[i];j.t-=dt;if(j.t<=0){P.jets.splice(i,1);continue}if(isOnScreen(j,2)){for(let k=0;k<2;k++)Fx.add({k:'dot',x:j.x,y:j.y,vx:rnd(-1.8,1.8),vy:rnd(-1.8,1.8),t:.6,max:.6,c:'#2a78d6',s:rnd(.05,.09)})}}
 for(const q of P.all)if(q.kick>0)q.kick=max(0,q.kick-dt*2.2);
 if(P.broken.length&&Game.t%2<dt){P.broken=P.broken.filter(q=>{if(Game.t>q.back&&!isOnScreen(q,4)){q.dead=false;return false}return true})}}
/* --- Effekte --- */
const Fx={sh:0,
 shake(v){this.sh=max(this.sh,v)},
 add(o){if(World.fx&&World.fx.length<420)World.fx.push(o)},
 tyre(x,y,surf,vx=0,vy=0){if(surf===1)this.add({k:'puff',x,y,vx:vx+rnd(-.5,.5),vy:vy+rnd(-.5,.5),t:.55,max:.55,s:rnd(.13,.26),c:'#fff'});else this.add({k:'dot',x,y,vx:vx+rnd(-2,2),vy:vy+rnd(-2,2),t:.45,max:.45,c:surf<.75?'#d6b878':pick(['#57a33b','#8a6a42']),s:rnd(.05,.1)})},
 dust(x,y,n,surf){for(let i=0;i<n;i++){const a=rnd(TAU);this.tyre(x+cos(a)*.4,y+sin(a)*.4,surf,cos(a)*2.4,sin(a)*2.4)}},
 streak(x,y,vx,vy,sp){this.add({k:'streak',x,y,dx:vx/sp,dy:vy/sp,l:rnd(.5,1.5),t:.16,max:.16})},
 smoke(x,y,s=1){this.add({k:'smoke',x,y,vx:rnd(-.2,.2),vy:rnd(-.5,-.1),t:1,max:1,s:rnd(.16,.3)*s,seed:irnd(0,3)})},
 flame(x,y,s=1){this.add({k:'flame',x,y,vx:rnd(-.3,.3),vy:rnd(-.9,-.3),t:.42,max:.42,s:rnd(.14,.26)*s})},
 spark(x,y){for(let i=0;i<3;i++)this.add({k:'dot',x,y,vx:rnd(-4,4),vy:rnd(-4,4),t:.18,max:.18,c:INK,s:.04})},
 inkdrop(x,y,c){for(let i=0;i<4;i++)this.add({k:'dot',x,y,vx:rnd(-3,3),vy:rnd(-3,3),t:.3,max:.3,c:c,s:.055})},
 inkburst(x,y,c){if(Net.host)Net.ev('i',x,y,c);for(let i=0;i<12;i++)this.add({k:'dot',x,y,vx:rnd(-4.5,4.5),vy:rnd(-4.5,4.5),t:.45,max:.45,c,s:rnd(.05,.09)})},
 splinter(x,y){for(let i=0;i<8;i++)this.add({k:'dot',x,y,vx:rnd(-5,5),vy:rnd(-5,5),t:.5,max:.5,c:'#8a6a42',s:.07})},
 splash(x,y){if(Net.host)Net.ev('p',x,y);for(let i=0;i<20;i++)this.add({k:'dot',x,y,vx:rnd(-3.5,3.5),vy:rnd(-3.5,3.5),t:.7,max:.7,c:'#2a78d6',s:rnd(.05,.1)})},
 confetti(x,y,n=30){if(Net.host)Net.ev('f',x,y,n);const C=['#2a78d6','#1f9d5a','#ef8a17','#8a3fd1','#d12f2b','#f2c53d'];for(let i=0;i<n;i++)this.add({k:'dot',x,y,vx:rnd(-6,6),vy:rnd(-6,6),t:1,max:1,c:pick(C),s:rnd(.05,.1)})},
 crash(x,y,v){if(Net.host)Net.ev('c',x,y,v);else if(Net.client)Net.mine('c',x,y);const n=min(8,v|0);for(let i=0;i<n;i++)this.add({k:'dot',x,y,vx:rnd(-5,5),vy:rnd(-5,5),t:.3,max:.3,c:pick([INK,'#f2c53d','#888']),s:.05});Snd.play('crash',clamp(v/10,.2,1)*(isOnScreen({x,y})?1:.2));if(v>9)this.word(pick(['KRACH!','BAP!','RUMMS!']),x,y,.8)},
 boom(x,y,r,small){this.add({k:'ring',x,y,t:.32,max:.32,r:r*1.15,c:small?'#17224f':'#ef8a17'});const n=small?10:26;
  for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(.5,r*2.6);this.add({k:'flame',x:x+cos(a)*.2,y:y+sin(a)*.2,vx:cos(a)*s,vy:sin(a)*s,t:rnd(.25,.6),max:.6,s:rnd(.2,.45)});if(i%3===0)this.add({k:'smoke',x,y,vx:cos(a)*s*.6,vy:sin(a)*s*.6,t:1.2,max:1.2,s:rnd(.3,.55),seed:irnd(0,3)})}
  if(!small)this.word(pick(['BOOM!','WUMMS!','KAWUMM!']),x,y,1.3)},
 word(s,x,y,sz=1){if(REDUCED)return;World.words.push({s,x,y,t:.7,max:.7,sz,r:rnd(-.2,.2),col:INK,pop:true})},
 text(s,x,y,col='#26262a',sz=.6){World.words.push({s,x,y,t:1.1,max:1.1,sz,r:0,col,pop:false})},
 step(dt){this.sh=max(0,this.sh-dt*1.6);
  const F=World.fx;for(let i=F.length-1;i>=0;i--){const f=F[i];f.t-=dt;if(f.t<=0){F.splice(i,1);continue}if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.94;f.vy*=.94}}
  const Sa=World.says;for(let i=Sa.length-1;i>=0;i--){Sa[i].t-=dt;if(Sa[i].t<=0||Sa[i].p.dead)Sa.splice(i,1)}
  const W=World.words;for(let i=W.length-1;i>=0;i--){const f=W[i];f.t-=dt;if(!f.pop)f.y-=dt*.8;if(f.t<=0)W.splice(i,1)}}
};
