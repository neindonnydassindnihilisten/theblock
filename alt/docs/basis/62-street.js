/* Straße: Ware dabei haben, ticken, Rausch und Absturz, Drehen, Rauch-Angriff, Verstecke, Immobilien, Überfälle */
/* Ware: Namen vom Nutzer (07.11.), Wirkungen und Preise sind Platzhalter zum Anpassen.
   Felder der Wirkung: spd Tempo, stam Puste-Erholung, dmgIn erlittener Schaden, punch Nahkampf, regen Leben pro Sekunde, fx Bildfilter */
const WARE={
 snief:{name:'Snief Snaf',say:'bissle Snief Snaf',col:'#f4f1e8',buy:120,street:260,buff:{spd:1.28,stam:2,dur:45,fx:'contrast(1.15) saturate(1.3)'},crash:{spd:.85,stam:.6,dur:25}},
 porkos:{name:'Porkos',say:'auf Porkos sein',col:'#e0559b',buy:90,street:190,buff:{dmgIn:.6,spd:.95,dur:60,fx:'saturate(1.6) hue-rotate(-12deg)'},crash:{dmgIn:1.15,dur:30}},
 sirup:{name:'Sirup',say:'Sirup ziehen',col:'#8a3fd1',buy:70,street:150,buff:{regen:1.4,spd:.8,dur:40,fx:'blur(.8px) saturate(.75)'},crash:{stam:.5,dur:20}},
 kruste:{name:'Engelskruste',say:'Engelskruste',col:'#ef8a17',buy:180,street:400,buff:{punch:2.2,spd:1.15,regen:-.4,dur:35,fx:'sepia(.35) saturate(1.8) hue-rotate(-20deg)'},crash:{spd:.8,dmgIn:1.2,dur:30}},
 ziegel:{name:'Ziegel',say:'Ziegel',col:'#b9423d',buy:140,street:300,buff:{dmgIn:.8,punch:1.4,spd:.9,dur:50,fx:'contrast(1.25)'},crash:{spd:.85,dur:20}},
 riegel:{name:'Riegel',say:'Riegel',col:'#6a4a2a',buy:60,street:130,buff:{stam:3,spd:1.1,dur:60},crash:{spd:.85,dur:20}},
 fisch:{name:'Frischer Fisch',say:'Frischer Fisch',col:'#7fd3e0',buy:100,street:220,buff:{regen:.6,dmgIn:.9,dur:60,fx:'hue-rotate(25deg)'},crash:null},
 staub:{name:'Staub',say:'Staub',col:'#8a8f98',buy:150,street:330,buff:{spd:1.4,dmgIn:1.2,dur:30,fx:'grayscale(.4) contrast(1.3)'},crash:{spd:.7,dur:30}},
 broecken:{name:'Bröcken',say:'Bröcken',col:'#d6c27a',buy:110,street:240,buff:{punch:1.6,dmgIn:.85,dur:45},crash:{regen:-.3,dur:20}},
 funghi:{name:'Funky Funghi',say:'Funky Funghi',col:'#1f9d5a',buy:130,street:280,buff:{regen:.4,spd:1.05,dur:70,trip:1},crash:null}};
const WARE_ORDER=Object.keys(WARE);
/* Immobilien: Arten mit Preis und Miete pro Spielstunde (25 echte Sekunden) */
const IMMO={wohnung:{name:'Wohnung',price:2500,rent:30,w:9},imbiss:{name:'Imbiss',price:6000,rent:90,w:5,rob:[500,1500]},waschsalon:{name:'Waschsalon',price:9000,rent:140,w:4,rob:[800,2000]},labor:{name:'Labor',price:12000,rent:0,w:4,cap:12,max:1},villa:{name:'Villa',price:20000,rent:220,w:0,min:3}};
const Street={
 /* --- Aufbau beim Spielstart --- */
 init(){const L=World.L;this.secrets=[];this.estates=[];this.clouds=[];this.rentAcc=0;this.rentSum=0;this.rentT=0;this.charge=0;this.fxStr='';
  Object.assign(Game,{ware:{},buffs:[],dreh:0,rolled:[],rob:null});
  if(!L||L.w<60)return;
  const r=RNG(L.w*977+L.h*31+5),B=World.blocks,far=(list,x,y,d)=>list.every(o=>hypot(o.x-x,o.y-y)>d),near=(x,y,d)=>Game.shops.some(s=>s.s!=='autos'&&hypot(s.x-x,s.y-y)<d);
  const wallN=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>L.get(x+a,y+b)===T.BUILD).length;
  const nameAt=(x,y)=>{const id=B&&B.of?B.of[L.i(x,y)]:-1,v=Viertel.at(x,y);return(id>=0&&B.list[id]&&B.list[id].name?B.list[id].name+(v?', '+v.name:''):(v?v.name:'der Gegend'))};
  /* Verstecke: Hinterhof-Ecken und Bäume in Parks, weit auseinander */
  for(let k=0;k<6000&&this.secrets.length<18;k++){const x=2+floor(r()*(L.w-4)),y=2+floor(r()*(L.h-4)),t=L.get(x,y);
   const ok=(t===T.HOF&&wallN(x,y)>=2)||(t===T.GRASS&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>L.get(x+a,y+b)===T.TREE&&!(L.stree&&L.stree.has(L.i(x+a,y+b)))));
   if(!ok||!far(this.secrets,x,y,34)||near(x,y,4))continue;
   const kind=pick(['geld','geld','ware','ware','waffe','dreh']);this.secrets.push({x:x+.5,y:y+.5,kind,where:nameAt(x,y),found:false,hint:false,seed:floor(r()*9999)})}
  /* Immobilien: an Hauswänden, mit Abstand, nicht direkt an Läden */
  /* Was es wo zu kaufen gibt, hängt von der Schicht ab: Labore nur in armen und einfachen Vierteln, Villen nur bei den Reichen */
  const typesFor=c=>Object.keys(IMMO).filter(k=>{const d=IMMO[k];return(d.max===undefined||c<=d.max)&&(d.min===undefined||c>=d.min)});
  const pickType=c=>{if(c>=3&&r()<.5)return'villa';const ts=typesFor(c).filter(k=>IMMO[k].w>0),ws=ts.reduce((a,k)=>a+IMMO[k].w,0);let q=r()*ws;for(const tp of ts){q-=IMMO[tp].w;if(q<=0)return tp}return ts[0]};
  const tryAt=(x,y,want)=>{const t=L.get(x,y);if((t!==T.WALK&&t!==T.HOF)||wallN(x,y)<1||!far(this.estates,x,y,want?18:24)||near(x,y,5)||!far(this.secrets,x,y,3))return false;
   const v=Viertel.at(x,y);if(want!==undefined&&(!v||v.i!==want))return false;const c=v?v.cls:1,type=pickType(c);
   this.estates.push({x:x+.5,y:y+.5,type,cls:c,dist:v?v.name:'',where:nameAt(x,y),own:false,stock:0,ware:type==='labor'?WARE_ORDER[floor(r()*WARE_ORDER.length)]:null,robT:0});return true};
  /* erst zwei je Viertel, dann frei verteilt */
  for(const v of Viertel.list()){let n=0;for(let k=0;k<3000&&n<2;k++){const x=floor(v.cx+(r()-.5)*70),y=floor(v.cy+(r()-.5)*70);if(L.inb(x,y)&&tryAt(x,y,v.i))n++}}
  for(let k=0;k<9000&&this.estates.length<30;k++)tryAt(2+floor(r()*(L.w-4)),2+floor(r()*(L.h-4)))},
 /* Preis und Miete je nach Viertel */
 price(e){return round(IMMO[e.type].price*KLASSE[e.cls??1].preis/100)*100},
 rent(e){return round(IMMO[e.type].rent*KLASSE[e.cls??1].miete)},
 sell(e){return round(this.price(e)*KLASSE[e.cls??1].verkauf/100)*100},
 /* Pfand seltener und versteckter: wird nach dem Verteilen ausgedünnt (offene Straße stark, Hinterhöfe kaum) */
 thinPfand(){const L=World.L,r=RNG(L.w*53+11);Game.picksL=Game.picksL.filter(k=>{if(k.p!=='flasche')return true;const t=tileAt(k.x,k.y);
   const keep=(t===T.HOF?.55:t===T.GRASS?.4:t===T.WALK?.18:.08)*[1.6,1,.6,.3][Viertel.cls(k.x,k.y)];return r()<keep})},
 /* --- Speichern --- */
 save(){return{ware:{...Game.ware},dreh:Game.dreh||0,rolled:(Game.rolled||[]).slice(0,20),sec:(this.secrets||[]).map(s=>(s.found?1:0)+(s.hint?2:0)),est:(this.estates||[]).map(e=>e.own?[1,e.stock|0]:0)}},
 load(s){if(!s)return;const w={};for(const k in s.ware||{})if(WARE[k]&&s.ware[k]>0)w[k]=min(99,s.ware[k]|0);Game.ware=w;Game.dreh=clamp(s.dreh|0,0,99);
  Game.rolled=Array.isArray(s.rolled)?s.rolled.filter(o=>o&&(o.kind==='kippe'||o.kind==='joint')).map(o=>({kind:o.kind,ware:WARE[o.ware]?o.ware:null,q:clamp(+o.q||.5,0,1),drags:clamp(o.drags|0,1,9)})):[];
  (s.sec||[]).forEach((v,i)=>{const q=this.secrets&&this.secrets[i];if(q){q.found=!!(v&1);q.hint=!!(v&2)}});
  (s.est||[]).forEach((v,i)=>{const e=this.estates&&this.estates[i];if(e&&v){e.own=true;e.stock=v[1]|0}})},
 /* --- Rausch: Wirkungen zusammenrechnen --- */
 mul(f){let m=1;for(const b of Game.buffs||[]){const v=b.e[f];if(v!==undefined&&f!=='regen')m*=v}return m},
 add(f){let s=0;for(const b of Game.buffs||[])if(b.e[f])s+=b.e[f];return s},
 take(k,str=1,via){const w=WARE[k];if(!w)return;
  if(!via){if(!(Game.ware[k]>0)){Game.say('Hast du nicht dabei.');return}Game.ware[k]--;if(!Game.ware[k])delete Game.ware[k]}
  Game.buffs=Game.buffs.filter(b=>b.k!==k&&b.k!==k+'_crash');
  const e={...w.buff},dur=e.dur*(.6+.4*str);delete e.dur;
  for(const f of ['spd','stam','dmgIn','punch'])if(e[f]!==undefined)e[f]=1+(e[f]-1)*str;if(e.regen)e.regen*=str;
  Game.buffs.push({k,name:w.name,e,t:dur,max:dur,crash:w.crash,bad:false});
  Game.say(`${w.say}.`);Snd.play('pick',.6);Hud.dirty=true},
 stepBuffs(dt){const B=Game.buffs;if(!B||!B.length){this.applyFx('');return}if(floor(Game.t)!==floor(Game.t-dt))Hud.dirty=true;
  for(let i=B.length-1;i>=0;i--){const b=B[i];b.t-=dt;if(b.t>0)continue;B.splice(i,1);Hud.dirty=true;
   if(b.crash){const e={...b.crash},d=e.dur;delete e.dur;B.push({k:b.k+'_crash',name:'Absturz: '+b.name,e,t:d,max:d,crash:null,bad:true});Game.say(`Der ${b.name} lässt nach. Absturz.`)}}
  const p=Game.player,reg=this.add('regen');if(p&&reg&&!Net.client&&!p.dead){p.hp=clamp(p.hp+reg*dt,1,100);Hud.dirty=true}
  let fx=B.filter(b=>b.e.fx).map(b=>b.e.fx).join(' ');if(B.some(b=>b.e.trip))fx+=` hue-rotate(${round((Game.t*40)%360)}deg) saturate(1.6)`;this.applyFx(fx)},
 applyFx(s){if(s===this.fxStr)return;this.fxStr=s;const cv=$('#cv');if(cv)cv.style.filter=s},
 /* --- Spieltakt --- */
 step(dt){if(!this.estates)return;this.stepBuffs(dt);this.stepClouds(dt);this.stepRob(dt);this.stepSmoke(dt);
  if(Net.client)return;
  /* Miete und Labore: jede Spielstunde */
  this.rentAcc+=dt*DAYRATE;if(this.rentAcc>=1){this.rentAcc-=1;let s=0;for(const e of this.estates){if(!e.own)continue;const d=IMMO[e.type];if(d.rent)s+=this.rent(e);if(e.type==='labor'&&e.stock<d.cap)e.stock++}
   if(s){this.rentSum+=s;this.rentT++;if(this.rentT>=4){const v=Game.addMoney(this.rentSum,true);Game.say(`Miete kassiert: +${fmt(v)}`);Snd.play('cash',.4);this.rentSum=0;this.rentT=0}}}},
 /* --- Aktionen mit E --- */
 near(list,p,d){let best=null,bd=d;for(const o of list||[]){const q=hypot(o.x-p.x,o.y-p.y);if(q<bd){bd=q;best=o}}return best},
 buyer(p){if(!Object.keys(Game.ware||{}).length)return null;let best=null,bd=1.15;for(const q of World.peds){if(q.dead||q.car||q.isPlayer||q.team!==NONE||q.state==='flee'||q.bought)continue;const d=hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}return best},
 prompt(p,k){if(!this.estates)return null;
  if(Game.rob)return `Überfall: ${round(Game.rob.t/Game.rob.need*100)} % · bleib in der Nähe`;
  const s=this.near(this.secrets.filter(q=>!q.found),p,1.1);if(s)return `${k}: Versteck durchsuchen`;
  const e=this.near(this.estates,p,1.2);if(e){const d=IMMO[e.type];return e.own?`${k}: ${d.name} (deins)`:`${k}: ${d.name} · zu verkaufen für ${fmt(this.price(e))}`}
  const b=this.buyer(p);if(b)return `${k}: Ware anbieten`;return null},
 action(p){if(!this.estates)return false;
  const s=this.near(this.secrets.filter(q=>!q.found),p,1.1);if(s){this.openSecret(s);return true}
  const e=this.near(this.estates,p,1.2);if(e){this.estateDlg(e);return true}
  const c=World.cars.find(c=>!c.dead&&hypot(c.x-p.x,c.y-p.y)<1.2);const b=this.buyer(p);if(b&&!c){this.deal(b);return true}
  return false},
 /* --- Verstecke --- */
 openSecret(s){s.found=true;s.hint=false;const n=this.secrets.filter(q=>q.found).length;Snd.play('mission',.7);
  let txt='';if(s.kind==='geld'){const v=Lose.add(irnd(4,12)*LPV);txt=fmt(v)+' lose Scheine'}
  else if(s.kind==='ware'){const k=pick(WARE_ORDER),a=irnd(2,5);Game.ware[k]=(Game.ware[k]||0)+a;txt=`${a}× ${WARE[k].name}`}
  else if(s.kind==='waffe'){const w=pick(['pistole','mp','flinte','granate','tinte']);const a=max(4,WEAPONS[w].ammo>>1);Game.inv[w]=(Game.inv[w]||0)+a;txt=`${WEAPONS[w].name}, ${a} Stück`}
  else{Game.dreh=(Game.dreh||0)+5;txt='5× Drehzeug'}
  Hud.banner('VERSTECK GEFUNDEN',`${txt} · ${n} von ${this.secrets.length}`);Hud.dirty=true},
 /* Penner: drei Flaschen gegen einen Tipp; sind alle Verstecke bekannt, gibt er wie früher etwas ab */
 tip(q){const open=this.secrets?this.secrets.filter(s=>!s.found&&!s.hint):[];if(!open.length)return false;
  const p=Game.player;open.sort((a,b)=>hypot(a.x-p.x,a.y-p.y)-hypot(b.x-p.x,b.y-p.y));const s=open[0];s.hint=true;
  const dir=(()=>{const a=atan2(s.y-p.y,s.x-p.x),i=round(((a+TAU)%TAU)/(TAU/8))%8;return['im Osten','im Südosten','im Süden','im Südwesten','im Westen','im Nordwesten','im Norden','im Nordosten'][i]})();
  const spot=tileAt(s.x,s.y)===T.HOF?'im Hinterhof':'unter einem Baum im Grünen';
  Game.say(`Tipp vom Penner: ${spot} bei ${s.where}, ${dir}. Steht jetzt auf deiner Karte.`);
  Game.addPing(s.x,s.y,Game.myTeam,'Tipp');
  Snd.play('pick',.8);UI.mapDirty=true;Hud.mapDirty=true;return true},
 /* --- Immobilien --- */
 estateDlg(e){const d=IMMO[e.type],ware=e.ware?WARE[e.ware]:null;
  const info=e.type==='labor'?`Kocht ${ware.name}, eine Portion pro Spielstunde, bis ${d.cap} auf Lager.`:`Bringt ${fmt(this.rent(e))} pro Spielstunde.`+(e.dist?` Lage: ${e.dist} (${SCHICHT[e.cls??1]}).`:'');
  const btns=[];
  const P=this.price(e);
  if(!e.own){btns.push({t:`Kaufen · ${fmt(P)}`,pri:true,fn:()=>{if(Game.money<P){UI.closeModal();Game.say('Dafür reicht das Geld nicht.');return}Game.money-=P;e.own=true;Snd.play('cash');Hud.dirty=true;UI.closeModal();Hud.banner(d.name.toUpperCase()+' GEKAUFT',e.where);Game.autosave()}});
   if(d.rob&&Game.isArmed()&&!Net.client)btns.push({t:'Überfallen',fn:()=>{UI.closeModal();this.startRob(e,d.rob)}})}
  else{if(e.type==='labor')btns.push({t:`Ware abholen (${e.stock})`,pri:true,fn:()=>{if(e.stock>0){Game.ware[e.ware]=(Game.ware[e.ware]||0)+e.stock;Game.say(`${e.stock}× ${ware.name} eingepackt.`);e.stock=0;Snd.play('pick');Hud.dirty=true}UI.closeModal()}});
   btns.push({t:`Verkaufen · ${fmt(this.sell(e))}`,fn:()=>{e.own=false;e.stock=0;Game.addMoney(this.sell(e),true);Snd.play('cash');UI.closeModal();Game.autosave()}})}
  btns.push({t:'Tschüss',fn:()=>UI.closeModal()});
  UI.slip({title:d.name,sub:`${e.where}${e.own?' · gehört dir':''}`,body:`<p>${esc(info)}</p>`,buttons:btns})},
 /* --- Überfälle: Kiosk, Imbiss, Waschsalon --- */
 startRob(o,range){if(Net.client){Game.say('Überfälle gehen nur beim Gastgeber.');return}if(o.robT>Game.t){Game.say('Hier ist die Kasse noch leer.');return}
  const bt=KLASSE[o.cls??Viertel.cls(o.x,o.y)].beute;Game.rob={o,t:0,need:7,loot:round(irnd(range[0],range[1])*bt)};Game.crime(10,o);Snd.play('horn',.6);Game.say('Kasse auf! Bleib dran, bis sie leer ist.')},
 stepRob(dt){const r=Game.rob;if(!r)return;const p=Game.player;if(!p||p.dead){Game.rob=null;return}
  if(hypot(r.o.x-p.x,r.o.y-p.y)>2.6||Game.car){Game.rob=null;Game.say('Überfall abgebrochen.');return}
  r.t+=dt;if(random()<dt*3)Fx.add({k:'dot',x:r.o.x+rnd(-.3,.3),y:r.o.y-.3,vx:rnd(-.6,.6),vy:-1,t:.4,max:.4,c:'#e0b020',s:.06});
  if(r.t>=r.need){const v=Lose.add(r.loot*Game.mult);Ruf.add(RUF_FOR.rob,'rob');r.o.robT=Game.t+300;Game.rob=null;Hud.banner('KASSE LEER','+'+fmt(v));Snd.play('cash');Game.crime(8,r.o)}},
 /* --- Ticken auf der Straße --- */
 deal(q){q.bought=true;const p=Game.player,m=irnd(1,3),K=Viertel.k(q.x,q.y);
  if(random()<K.nein){say(q,'Kein Interesse.',2);return}
  const offers=Object.keys(Game.ware).filter(k=>Game.ware[k]>0).map(k=>[k,round(WARE[k].street*K.ware*rnd(.75,1.35)/10)*10]);
  let left=m;const risk=()=>{for(const c of World.peds){if(c.team===COP&&!c.dead&&hypot(c.x-p.x,c.y-p.y)<10&&los(c.x,c.y,p.x,p.y)){Game.crime(9,c);Game.say('Die Bullen haben das gesehen!');break}}};
  const draw=()=>{const ui=UI.slip({title:'Ticken',sub:`Kundschaft will höchstens ${left}×`,wide:true,body:`<div class="table">${offers.map(([k,pr])=>`<button class="shoprow sk" data-w="${k}" ${!(Game.ware[k]>0)||left<=0?'disabled':''}><b>${esc(WARE[k].name)}</b><span>dabei ${Game.ware[k]||0}×</span><span>${fmt(pr)}</span></button>`).join('')}</div>`,buttons:[{t:'Fertig',pri:true,fn:()=>UI.closeModal()}]});
   ui.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const k=b.dataset.w,pr=offers.find(o=>o[0]===k)[1];if(!(Game.ware[k]>0)||left<=0)return;Game.ware[k]--;if(!Game.ware[k])delete Game.ware[k];left--;const v=Lose.add(pr);if(!q.rufd){q.rufd=true;Ruf.add(RUF_FOR.deal,'deal')}Fx.text('+'+fmt(v),q.x,q.y-.6,'#0b9b4c',.5);Snd.play('cash',.6);Hud.dirty=true;if(random()<.35)risk();if(left<=0||!Object.keys(Game.ware).length){UI.closeModal();return}draw()})};
  draw()},
 /* --- Rauch: Taste K halten = ziehen, loslassen = ausatmen --- */
 stepSmoke(dt){const I=Input,p=Game.player;if(!p||p.dead||Game.car||UI.modalOpen){this.charge=0;this.holding=false;return}
  const down=I.down('KeyK')||I.tsmoke;
  if(down&&!this.holding){if(!Game.rolled.length){this.holding=false;if(I.took('KeyK')||I.tsmoke){if(Game.dreh>0)Roll.open();else Game.say('Nix zu rauchen. Am Kiosk gibt es Tabak und Kippen.');I.tsmoke=false}return}this.holding=true;this.charge=0;Snd.play('swing',.3)}
  if(this.holding&&down){this.charge=min(1,this.charge+dt/1.6);if(random()<dt*10)Fx.add({k:'dot',x:p.x+cos(p.a)*.18,y:p.y-.85,vx:0,vy:-.2,t:.25,max:.25,c:this.charge>.95?'#ff4a1c':'#ef8a17',s:.04+this.charge*.04})}
  if(this.holding&&!down){this.holding=false;this.exhale(p,this.charge);this.charge=0}},
 exhale(p,c){const it=Game.rolled[0];if(!it)return;it.drags--;const joint=it.kind==='joint',a=p.a,q=it.q;
  const reach=1.4+3.2*c*(joint?1.25:1),n=3+round(c*9);
  for(let i=0;i<n;i++){const d=.5+reach*(i/n),sp=rnd(-.35,.35)*(1+c);this.cloud(p.x+cos(a+sp)*d,p.y+sin(a+sp)*d-.4,.35+c*.55*(joint?1.3:1),3+c*5)}
  if(c>.92)for(let i=0;i<8;i++){const b=i/8*TAU;this.cloud(p.x+cos(b)*1.1,p.y+sin(b)*1.1,.9,7)}
  /* Schaden im Kegel: Husten, die Leute weichen zurück */
  if(!Net.client)for(const o of World.peds){if(o===p||o.dead||o.car||o.isPlayer)continue;const dx=o.x-p.x,dy=o.y-p.y,d=hypot(dx,dy);if(d>reach+.4)continue;if(abs(angDiff(a,atan2(dy,dx)))>.55)continue;
   hurtPed(o,(4+16*c)*(joint?1.2:1)*(.7+.6*q),p,'hit');o.vx+=cos(a)*2.5*c;o.vy+=sin(a)*2.5*c;if(random()<.6)say(o,'*hust*',1.4)}
  Snd.play('splash',.25+c*.4);
  if(joint&&it.ware)this.take(it.ware,.35+.4*q,true);else{Game.kippe=max(Game.kippe,40+q*40);Game.stam=min(1,Game.stam+.25)}
  if(it.drags<=0){Game.rolled.shift();Game.say(joint?'Joint ist durch.':'Kippe ist aufgeraucht.')}Hud.dirty=true},
 cloud(x,y,r,t){if(this.clouds.length>60)this.clouds.shift();this.clouds.push({x,y,r,t,max:t,seed:irnd(1,999)})},
 stepClouds(dt){const C=this.clouds;for(let i=C.length-1;i>=0;i--){const c=C[i];c.t-=dt;c.r+=dt*.08;c.y-=dt*.05;if(c.t<=0)C.splice(i,1)}},
 /* Sichtschutz: Linie durch eine Wolke bricht den Blickkontakt (für Bullen und Gangs) */
 blocks(x0,y0,x1,y1){const C=this.clouds;if(!C||!C.length)return false;const dx=x1-x0,dy=y1-y0,L2=dx*dx+dy*dy||1;
  for(const c of C){if(c.t<c.max*.15)continue;const t=clamp(((c.x-x0)*dx+(c.y-y0)*dy)/L2,0,1),px=x0+dx*t,py=y0+dy*t;if(hypot(c.x-px,c.y-py)<c.r*.8)return true}return false},
 hidden(p){const C=this.clouds;if(!C)return false;let n=0;for(const c of C)if(hypot(c.x-p.x,c.y-p.y)<c.r)n++;return n>=2},
 /* --- Zeichnen in der Welt --- */
 draw(g,t){if(!this.estates)return;const v=Render.view,on=o=>abs(o.x-v.cx)<v.hw+1&&abs(o.y-v.cy)<v.hh+1,p=Game.player;
  for(const e of this.estates){if(!on(e))continue;const d=IMMO[e.type];g.save();g.translate(e.x,e.y);g.strokeStyle=INK;g.lineWidth=.03;
   g.beginPath();g.moveTo(0,0);g.lineTo(0,-.7);g.stroke();
   g.fillStyle=e.own?(GANGS[Game.myTeam]||GANGS[CREW]).color:'#fbfbf6';g.beginPath();rrect(g,-.42,-1.12,.84,.46,.06);g.fill();g.stroke();
   g.fillStyle=e.own?'#fff':INK;g.textAlign='center';g.textBaseline='middle';g.font='bold .15px "Patrick Hand",sans-serif';
   g.fillText(e.own?d.name.toUpperCase():'ZU VERKAUFEN',0,-.98);g.font='.14px "Patrick Hand",sans-serif';g.fillText(e.own?(e.type==='labor'?`Lager ${e.stock}`:'deins'):fmt(this.price(e)),0,-.8);g.restore()}
  for(const s of this.secrets){if(s.found||!on(s))continue;const d=p?hypot(s.x-p.x,s.y-p.y):99;if(!s.hint&&d>3.5)continue;
   g.save();g.translate(s.x,s.y);const r=RNG(s.seed);g.strokeStyle=s.hint?'#d12f2b':'rgba(38,38,42,.35)';g.lineWidth=s.hint?.05:.025;g.lineCap='round';
   g.beginPath();g.moveTo(-.15,-.15);g.lineTo(.15,.15);g.moveTo(.15,-.15);g.lineTo(-.15,.15);g.stroke();
   if(s.hint){g.globalAlpha=.6+.4*sin(t*4);g.beginPath();g.arc(0,0,.38+r()*.04,0,TAU);g.stroke()}g.restore()}},
 drawTop(g,t){const C=this.clouds;if(!C||!C.length)return;g.save();
  for(const c of C){if(!isOnScreen(c,2))continue;const a=min(1,c.t/c.max*1.6)*.75,r=RNG(c.seed);g.globalAlpha=a;
   g.fillStyle='rgba(228,228,222,.85)';g.beginPath();for(let i=0;i<5;i++){const b=r()*TAU,d=r()*c.r*.45;g.moveTo(c.x+cos(b)*d+c.r*.6,c.y+sin(b)*d);g.arc(c.x+cos(b)*d,c.y+sin(b)*d,c.r*(.45+r()*.3),0,TAU)}g.fill();
   g.strokeStyle='rgba(90,90,96,.5)';g.lineWidth=.02;g.beginPath();for(let i=0;i<4;i++){const b=r()*TAU;g.moveTo(c.x+cos(b)*c.r*.3,c.y+sin(b)*c.r*.3);g.quadraticCurveTo(c.x+cos(b+.8)*c.r*.7,c.y+sin(b+.8)*c.r*.7,c.x+cos(b+1.6)*c.r*.5,c.y+sin(b+1.6)*c.r*.5)}g.stroke()}
  g.restore();
  /* Glut beim Ziehen */
  const p=Game.player;if(this.holding&&p){g.save();g.globalAlpha=.6+.4*this.charge;g.fillStyle='#ff6a1c';g.beginPath();g.arc(p.x+cos(p.a)*.15,p.y-.86,.04+.05*this.charge,0,TAU);g.fill();g.restore()}},
 radar(g,P,inR){if(!this.estates)return;for(const e of this.estates){if(!e.own||!inR(e))continue;const[x,y]=P(e);g.fillStyle=(GANGS[Game.myTeam]||GANGS[CREW]).color;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+8,y-2);g.lineTo(x+8,y+7);g.lineTo(x-8,y+7);g.lineTo(x-8,y-2);g.closePath();g.fill();g.stroke()}
  for(const s of this.secrets){if(!s.hint||s.found||!inR(s))continue;const[x,y]=P(s);g.fillStyle='#d12f2b';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',x,y+1)}},
 /* Hinweisfeld auf der Karte: Immobilien */
 pickMap(test){if(!this.estates)return;
  for(const e of this.estates)test(e,IMMO[e.type].name+(e.where?' · '+e.where:''),
   e.own?'gehört dir':'zu haben für '+fmt(this.price(e)),
   e.own?(GANGS[Game.myTeam]||GANGS[CREW]).color:'#e0b020')},
 mapIcons(g,sx,sy,vis,d){if(!this.estates)return;for(const e of this.estates){if(!vis(e))continue;const x=sx(e),y=sy(e);g.fillStyle=e.own?(GANGS[Game.myTeam]||GANGS[CREW]).color:'rgba(251,251,246,.9)';g.strokeStyle=e.own?'#fff':'#26262a';g.lineWidth=2*d;g.beginPath();g.moveTo(x,y-8*d);g.lineTo(x+7*d,y-2*d);g.lineTo(x+7*d,y+6*d);g.lineTo(x-7*d,y+6*d);g.lineTo(x-7*d,y-2*d);g.closePath();g.fill();g.stroke()}
  for(const s of this.secrets){if(!s.hint||s.found||!vis(s))continue;const x=sx(s),y=sy(s);g.fillStyle='#d12f2b';g.strokeStyle='#fff';g.lineWidth=2.5*d;g.beginPath();g.arc(x,y,9*d,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.font=`bold ${13*d}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('?',x,y+1)}},
 /* --- Anzeige: was man dabei hat, und was gerade wirkt --- */
 hud(){const el=$('#hWare');if(!el)return;const w=Game.ware||{},ks=WARE_ORDER.filter(k=>w[k]>0),B=Game.buffs||[],R=Game.rolled||[];
  const show=!Game.car&&(ks.length||B.length||R.length||Game.dreh);el.hidden=!show;if(!show)return;
  const kip=R.filter(o=>o.kind==='kippe').length,joi=R.filter(o=>o.kind==='joint').length;
  el.innerHTML=ks.map(k=>`<button class="ware" data-take="${k}" title="Konsumieren"><i style="background:${WARE[k].col}"></i>${esc(WARE[k].name)}<b>${w[k]}</b></button>`).join('')+
   ((Game.dreh||R.length)?`<div class="ware smk">${Game.dreh?`Drehzeug <b>${Game.dreh}</b>`:''}${kip?` · Kippen <b>${kip}</b>`:''}${joi?` · Joints <b>${joi}</b>`:''}</div>`:'')+
   B.map(b=>`<div class="buff${b.bad?' bad':''}">${esc(b.name)} <b>${ceil(b.t)}</b></div>`).join('');
  el.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>this.take(b.dataset.take))}};
/* Drehen: Minispiel in Nahaufnahme. 1. Krümel verteilen, 2. Rollen im Takt, 3. Ablecken im richtigen Moment */
const Roll={img:{},open(){if(!Game.dreh){Game.say('Kein Drehzeug dabei.');return}
  const opts=WARE_ORDER.filter(k=>Game.ware[k]>0);
  UI.slip({title:'Drehen',sub:'Was kommt rein?',body:`<div class="table"><button class="shoprow sk" data-m=""><b>Kippe</b><span>nur Tabak</span><span></span></button>${opts.map(k=>`<button class="shoprow sk" data-m="${k}"><b>Joint mit ${esc(WARE[k].name)}</b><span>dabei ${Game.ware[k]}×</span><span></span></button>`).join('')}</div>`,buttons:[{t:'Lass mal',fn:()=>UI.closeModal()}]})
   .querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{UI.closeModal();this.play(b.dataset.m||null)})},
 frames(){for(const k of['roll1','roll2','roll3'])if(!this.img[k]&&typeof ROLL_SRC!=='undefined'&&ROLL_SRC[k]){const i=new Image();i.src=ROLL_SRC[k];this.img[k]=i}},
 play(ware){this.frames();const W=960,H=540;
  const m=UI.slip({title:ware?'Joint drehen':'Kippe drehen',sub:'Schritt 1: Krümel gleichmäßig verteilen',wide:true,keep:true,body:`<div class="rollwrap"><canvas id="rollC" width="${W}" height="${H}"></canvas></div><div class="duBar"><i id="rollBar"></i></div><p id="rollTxt">Mit gedrückter Maus oder Finger über das Blättchen streichen.</p>`,buttons:[{t:'Abbrechen',fn:()=>{done=true;UI.closeModal()}}]});
  const cv=m.querySelector('#rollC'),g=cv.getContext('2d'),bar=m.querySelector('#rollBar'),txt=m.querySelector('#rollTxt'),sub=m.querySelector('h2 small')||{};
  const P={x0:320,x1:650,y0:160,y1:272},bins=new Array(12).fill(0),crumbs=[],col=ware?WARE[ware].col:'#7a4a24';
  let step=1,done=false,rollN=0,lastSide=0,rollT=0,lick=0,lickDir=1,quality={spread:0,roll:0,lick:0},down=false;
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
  const sprinkle=q=>{if(q.x<P.x0-20||q.x>P.x1+20||q.y<P.y0-40||q.y>P.y1+30)return;for(let i=0;i<4;i++){const x=clamp(q.x+rnd(-14,14),P.x0+6,P.x1-6),y=clamp(q.y+rnd(-10,10),P.y0+20,P.y1-18);crumbs.push([x,y,random()<.25?col:pick(['#7a4a24','#5b3418','#9a6634'])]);bins[clamp(floor((x-P.x0)/(P.x1-P.x0)*12),0,11)]++}};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);down=true;if(step===1)sprinkle(pos(e));if(step===2)side(pos(e).x<W/2?-1:1);if(step===3)lickNow()});
  cv.addEventListener('pointermove',e=>{if(down&&step===1)sprinkle(pos(e))});cv.addEventListener('pointerup',()=>down=false);
  const kd=e=>{if(done)return;if(step===2&&(e.code==='KeyA'||e.code==='ArrowLeft'))side(-1);if(step===2&&(e.code==='KeyD'||e.code==='ArrowRight'))side(1);if(step===3&&(e.code==='Space'||e.code==='KeyE'))lickNow()};addEventListener('keydown',kd);
  const side=s=>{if(s===lastSide)return;const now=performance.now(),dt=(now-rollT)/1000;rollT=now;lastSide=s;rollN++;quality.roll+=dt>.15&&dt<.7?1:.4;Snd.play('swing',.2);if(rollN>=10){quality.roll/=10;step=3;sub.textContent='Schritt 3: Ablecken, wenn der Balken im grünen Feld ist';txt.textContent='Klicken, tippen, Leertaste oder E im richtigen Moment.'}};
  const lickNow=()=>{quality.lick=1-min(1,abs(lick-.72)/.28);finish()};
  const finish=()=>{if(done)return;done=true;removeEventListener('keydown',kd);
   const q=clamp(quality.spread*.45+quality.roll*.3+quality.lick*.25,0,1);Game.dreh--;if(ware){Game.ware[ware]--;if(!Game.ware[ware])delete Game.ware[ware]}
   Game.rolled.push({kind:ware?'joint':'kippe',ware,q,drags:3+round(q*3)});Hud.dirty=true;Snd.play('mission',.5);
   txt.textContent=`${q>.8?'Sauber gedreht!':q>.5?'Geht klar.':'Krumm, aber raucht.'} Qualität ${round(q*100)} %. Mit K halten ziehen, loslassen ausatmen.`;bar.style.width=q*100+'%';
   setTimeout(()=>{if(UI.modalOpen)UI.closeModal()},1700)};
  const nextStep=()=>{const filled=bins.filter(b=>b>3).length/12,tot=bins.reduce((a,b)=>a+b,0),mean=tot/12,sd=Math.sqrt(bins.reduce((a,b)=>a+(b-mean)**2,0)/12);
   quality.spread=clamp(filled*(1-min(1,sd/(mean+1)*.8))*min(1,tot/120)*(tot>320?.7:1),0,1);step=2;sub.textContent='Schritt 2: Rollen, abwechselnd links und rechts';txt.textContent='Abwechselnd A und D (oder links und rechts tippen), schön im Takt.'};
  const loop=()=>{if(done&&!UI.modalOpen)return;const im=this.img[step===1?'roll1':step===2?'roll2':'roll3'];g.fillStyle='#fbfaf3';g.fillRect(0,0,W,H);
   if(im&&im.complete&&im.width)g.drawImage(im,0,0,W,H);else{g.fillStyle='#f4f1e8';g.fillRect(P.x0,P.y0,P.x1-P.x0,P.y1-P.y0)}
   if(step===1){for(const[x,y,c]of crumbs){g.fillStyle=c;g.fillRect(x-2,y-1.5,4,3)}const tot=bins.reduce((a,b)=>a+b,0);bar.style.width=min(100,tot/1.6)+'%';
    if(tot>=160&&!down){nextStep()}}
   else if(step===2){bar.style.width=rollN*10+'%';g.fillStyle='rgba(38,38,42,.75)';g.font='bold 40px "Permanent Marker",cursive';g.textAlign='center';g.fillText(lastSide<0?'→ D':'A ←',W/2,H-30)}
   else if(!done){lick+=lickDir*.016;if(lick>1||lick<0)lickDir*=-1;lick=clamp(lick,0,1);bar.style.width=lick*100+'%';
    g.fillStyle='rgba(31,157,90,.35)';g.fillRect(W*.2+W*.6*.6,H-46,W*.6*.24,22);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(W*.2,H-46,W*.6,22);g.fillStyle='#d12f2b';g.fillRect(W*.2+W*.6*lick-4,H-52,8,34)}
   requestAnimationFrame(loop)};
  requestAnimationFrame(loop)}};
