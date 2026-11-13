/* Illegale Straßenrennen bei Nacht: eigener Spielmodus mit Fans, Absperrautos und wechselnder Strecke */
const RENN_EINSATZ=PREIS.rennen;      /* Einsatz; wer gewinnt, bekommt ihn verdoppelt zurück */
const RENN_CP=18;             /* Abstand der Kontrollpunkte in Feldern */
const RENN_MIN=170;           /* so lang muss eine Runde mindestens sein */

const Rennen={
 on:false,treffs:[],kurs:null,cps:[],idx:0,t:0,phase:'',ticker:3,szeneAuf:null,
 gegner:[],fans:[],sperren:[],platz:1,runde:0,runden:1,best:0,msg:'',msgT:0,

 /* --- Treffpunkte der Szene: feste Plätze an großen Straßen, sichtbar nur nachts --- */
 init(){
  const L=World.L;this.treffs=[];if(!L||!World.lanes)return;
  const r=RNG(L.w*17+L.h*7+91);
  for(let k=0;k<40&&this.treffs.length<3;k++){
   const n=laneNear(2+r()*(L.w-4),2+r()*(L.h-4),0,30);
   if(!n)continue;
   const q={x:n.p.x,y:n.p.y,node:n,name:'',autos:[],leute:[]};
   if(this.treffs.some(o=>hypot(o.x-q.x,o.y-q.y)<60))continue;
   /* Name des Blocks, in dem der Platz liegt */
   {const B=World.blocks,id=B&&B.of?B.of[L.i(floor(q.x),floor(q.y))]:-1,v=Viertel.at(q.x,q.y);
    q.name=(id>=0&&B.list[id]?B.list[id].name:'')||(v?v.name:'')}
   this.treffs.push(q)}},
 /* --- Tuningtreffen: nachts stehen hier aufgemotzte Kisten und Leute drumherum --- */
 szene(dt){
  if(this.on)return;                       /* während des Rennens ist der Platz leer */
  const p=Game.player;if(!p)return;
  const nacht=this.nacht();
  for(const t of this.treffs){
   const nah=hypot(t.x-p.x,t.y-p.y)<52;
   if(nacht&&nah&&!t.autos.length)this.treffAufbauen(t);
   else if((!nacht||!nah)&&t.autos.length)this.treffAbbauen(t)}},
 treffAufbauen(t){
  const r=RNG(floor(t.x)*131+floor(t.y)*17+5);
  const typen=['sport','kuli','leucht','filz','limo','kritz','taxi','van'];
  for(let i=0;i<6;i++){
   const a=i/6*TAU+r()*.3,d=4.2+r()*2.2;
   const x=t.x+cos(a)*d,y=t.y+sin(a)*d,tt=tileAt(x,y);
   if(tt===T.BUILD||tt===T.WATER)continue;
   const c=spawnCar(typen[floor(r()*typen.length)],x,y,a+PI/2+(r()-.5)*.4);
   if(!c)continue;
   c.ai=null;c.parked=true;c.keep=true;c.treff=true;c.tune=true;t.autos.push(c)}
  const n=8+floor(r()*7);
  for(let i=0;i<n;i++){
   const a=r()*TAU,d=1.4+r()*4.4;
   const q=spawnPed(t.x+cos(a)*d,t.y+sin(a)*d,NONE,{state:'watch'});
   if(!q)continue;
   q.keep=true;q.treff=true;q.ring={x:t.x,y:t.y};t.leute.push(q)}},
 treffAbbauen(t){
  for(const c of t.autos)c.gone=true;
  for(const q of t.leute)q.gone=true;
  World.cars=World.cars.filter(c=>!c.gone);
  World.peds=World.peds.filter(q=>!q.gone);
  t.autos=[];t.leute=[]},
 nacht(){return dayPhase(Game.clock).n>.35},
 near(x,y,rad=3){if(!this.nacht())return null;
  for(const t of this.treffs)if(hypot(t.x-x,t.y-y)<rad)return t;return null},
 /* Hinweisfeld auf der Karte */
 pickMap(test){
  for(const t of this.treffs)test(t,'Tuningtreffen'+(t.name?' · '+t.name:''),
   this.nacht()?'Mit dem Auto hin und E drücken · Einsatz '+fmt(RENN_EINSATZ):'Erst nach Einbruch der Dunkelheit',
   '#e0b020')},
 /* Symbol für Karte und Radar: Karoflagge */
 mapIcon(g,x,y,R,hell){
  g.save();g.translate(x,y);
  g.fillStyle=hell?'#e0b020':'#8a7a3c';g.strokeStyle='#fff';g.lineWidth=R*.22;
  g.beginPath();rrect(g,-R,-R,R*2,R*2,R*.3);g.fill();g.stroke();
  for(let i=0;i<9;i++){const cx=-R*.62+(i%3)*R*.62,cy=-R*.62+floor(i/3)*R*.62;
   g.fillStyle=(i+floor(i/3))%2?'#22222a':'#fdfbf1';g.fillRect(cx-R*.3,cy-R*.3,R*.6,R*.6)}
  g.restore()},

 /* --- Strecke bauen: am Straßennetz entlang, möglichst als Runde --- */
 bauen(start){
  const l=World.lanes.map;
  for(let versuch=0;versuch<26;versuch++){
   let n=start,weg=[{x:n.p.x,y:n.p.y}],laenge=0,gesehen=new Set([n.id!==undefined?n.id:n.p.x+','+n.p.y]);
   let zu=null;
   for(let s=0;s<900;s++){
    const opts=n.nx.filter(o=>l.has(o.to));if(!opts.length)break;
    let o;
    if(laenge>RENN_MIN*.75){
     /* ab Dreiviertel der Mindestlänge zieht es die Strecke zurück zum Start */
     o=opts.slice().sort((a,b)=>hypot(l.get(a.to).p.x-start.p.x,l.get(a.to).p.y-start.p.y)
       -hypot(l.get(b.to).p.x-start.p.x,l.get(b.to).p.y-start.p.y))[random()<.8?0:min(1,opts.length-1)]}
    else{/* vorher geradeaus bevorzugen, sonst zufällig abbiegen */
     const grade=opts.filter(q=>l.get(q.to).d===n.d);
     o=(grade.length&&random()<.62)?pick(grade):pick(opts)}
    const m=l.get(o.to);
    for(const v of o.via){laenge+=hypot(v.x-weg[weg.length-1].x,v.y-weg[weg.length-1].y);weg.push({x:v.x,y:v.y})}
    laenge+=hypot(m.p.x-weg[weg.length-1].x,m.p.y-weg[weg.length-1].y);
    weg.push({x:m.p.x,y:m.p.y});n=m;
    if(laenge>RENN_MIN&&hypot(m.p.x-start.p.x,m.p.y-start.p.y)<14){zu=true;break}
    if(laenge>540)break}
   if(!zu)continue;
   /* Kontrollpunkte in gleichmäßigem Abstand auf den Weg legen */
   const cps=[];let d=0;
   for(let i=1;i<weg.length;i++){d+=hypot(weg[i].x-weg[i-1].x,weg[i].y-weg[i-1].y);
    if(d>=RENN_CP){d=0;cps.push({x:weg[i].x,y:weg[i].y})}}
   if(cps.length<6)continue;
   cps.push({x:weg[0].x,y:weg[0].y});   /* zurück über die Ziellinie */
   return{weg,cps,laenge,start:{x:weg[0].x,y:weg[0].y},dir:atan2(weg[1].y-weg[0].y,weg[1].x-weg[0].x)}}
  /* Keine Runde gefunden: dann eben hin und zurück über dieselbe Strecke */
  return this.hinUndZurueck(start)},
 hinUndZurueck(start){
  const l=World.lanes.map;let n=start,weg=[{x:n.p.x,y:n.p.y}],laenge=0;
  for(let s=0;s<400&&laenge<RENN_MIN*.6;s++){
   const opts=n.nx.filter(o=>l.has(o.to));if(!opts.length)break;
   const grade=opts.filter(q=>l.get(q.to).d===n.d);
   const o=(grade.length&&random()<.8)?pick(grade):pick(opts),m=l.get(o.to);
   for(const v of o.via){laenge+=hypot(v.x-weg[weg.length-1].x,v.y-weg[weg.length-1].y);weg.push({x:v.x,y:v.y})}
   laenge+=hypot(m.p.x-weg[weg.length-1].x,m.p.y-weg[weg.length-1].y);
   weg.push({x:m.p.x,y:m.p.y});n=m}
  if(weg.length<10)return null;
  const rueck=weg.slice(0,-1).reverse();
  const ganz=weg.concat(rueck);
  const cps=[];let d=0;
  for(let i=1;i<ganz.length;i++){d+=hypot(ganz[i].x-ganz[i-1].x,ganz[i].y-ganz[i-1].y);
   if(d>=RENN_CP){d=0;cps.push({x:ganz[i].x,y:ganz[i].y})}}
  if(cps.length<5)return null;
  cps.push({x:ganz[0].x,y:ganz[0].y});
  return{weg:ganz,cps,laenge:laenge*2,start:{x:ganz[0].x,y:ganz[0].y},
   dir:atan2(ganz[1].y-ganz[0].y,ganz[1].x-ganz[0].x),wende:true}},

 /* --- Start --- */
 warum(){
  if(Net.on)return 'Im Mehrspieler fährt die Szene nicht.';
  if(!this.nacht())return 'Die Szene trifft sich erst nach Einbruch der Dunkelheit.';
  if(!Game.car)return 'Ohne Wagen kein Rennen.';
  if(Game.wanted)return 'Mit der Fahndung im Nacken nimmt dich keiner mit.';
  if(Taxi.ride||Jobs.job||M.cur||Game.war||Game.rob)return 'Erst das andere zu Ende bringen.';
  if(Game.money<RENN_EINSATZ)return `Der Einsatz ist ${fmt(RENN_EINSATZ)}. Die hast du nicht.`;
  return null},
 start(treff){
  const w=this.warum();if(w){Game.say(w);return false}
  const kurs=this.bauen(treff.node);
  if(!kurs){Game.say('Heute findet sich keine saubere Runde.');return false}
  Game.money-=RENN_EINSATZ;Hud.dirty=true;
  this.kurs=kurs;this.cps=kurs.cps;this.idx=0;this.t=0;this.runde=0;this.runden=1;
  this.on=true;this.phase='count';this.ticker=3.9;this.platz=1;
  document.body.classList.add('rennen');
  /* Stadt leeren und die Szene aufbauen */
  World.cars=World.cars.filter(c=>c===Game.car);
  World.peds=World.peds.filter(p=>p.isPlayer);
  this.fans=[];this.sperren=[];
  this.aufbauen(kurs);
  this.gegnerSetzen(kurs);
  /* Spieler an die Linie */
  const c=Game.car;c.x=kurs.start.x;c.y=kurs.start.y;c.a=kurs.dir;c.vx=c.vy=0;c.gear=1;
  Render.snap();Snd.play('turbo',.4);
  this.sagen(`Runde über ${round(kurs.laenge)} Felder · Einsatz ${fmt(RENN_EINSATZ)}`);
  return true},

 /* Fans und Absperrautos an den Straßenrand */
 aufbauen(kurs){
  const L=World.L,weg=kurs.weg;
  for(let i=4;i<weg.length-2;i+=7){
   const a=weg[i],b=weg[min(weg.length-1,i+1)];
   const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
   for(const s of[-1,1]){
    /* erstes Feld neben der Fahrbahn, das kein Asphalt mehr ist */
    let px=0,py=0,ok=false;
    for(let k=2;k<=4;k++){const x=a.x+nx*s*k,y=a.y+ny*s*k,t=L.get(floor(x),floor(y));
     if(t===T.WALK||t===T.HOF||t===T.GRASS){px=x;py=y;ok=true;break}
     if(t===T.BUILD||t===T.WATER)break}
    if(!ok)continue;
    if(random()<.5){
     const typ=pick(['klammer','kritz','limo','van','taxi','sport','kuli','filz','leucht']);
     const car=spawnCar(typ,px,py,atan2(dy,dx));
     if(car){car.ai=null;car.parked=true;car.keep=true;car.fan=true;this.sperren.push(car)}}
    const n=1+floor(random()*3);
    for(let k=0;k<n;k++){
     const f=spawnPed(px+rnd(-.9,.9),py+rnd(-.9,.9),NONE,{state:'watch'});
     if(!f)continue;
     f.keep=true;f.fan=true;f.ring={x:a.x,y:a.y};f.jubel=random()*TAU;this.fans.push(f)}}}},

 gegnerSetzen(kurs){
  this.gegner=[];
  const typen=['sport','kuli','leucht','filz'];
  for(let i=0;i<3;i++){
   const off=(i-1)*1.3,a=kurs.dir;
   const c=spawnCar(typen[i%typen.length],kurs.start.x-cos(a)*(2.4+i*1.6)-sin(a)*off,
    kurs.start.y-sin(a)*(2.4+i*1.6)+cos(a)*off,a);
   if(!c)continue;
   c.ai=null;c.keep=true;c.renner=true;c.rIdx=0;c.rKraft=.9+i*.055;this.gegner.push(c)}},

 sagen(s){this.msg=s;this.msgT=3.4},

 /* --- Schritt --- */
 step(dt){
  if(!this.on)return;
  if(this.msgT>0)this.msgT-=dt;
  const c=Game.car;
  if(!c||c.dead||!Game.player||Game.player.dead){this.ende(false,'Wagen hin. Rennen vorbei.');return}
  if(this.phase==='count'){
   const vor=ceil(this.ticker);this.ticker-=dt;
   if(ceil(this.ticker)!==vor&&this.ticker>0)Snd.play('pick',.6);
   c.vx*=.5;c.vy*=.5;
   if(this.ticker<=0){this.phase='fahrt';Snd.play('turbo',.7);this.sagen('Los!')}
   return}
  this.t+=dt;
  /* Kontrollpunkte des Spielers */
  const ziel=this.cps[this.idx];
  if(ziel&&hypot(c.x-ziel.x,c.y-ziel.y)<5.5){
   this.idx++;Snd.play('pick',.45);
   if(this.idx>=this.cps.length){this.ziel();return}}
  /* Gegner fahren die Strecke ab */
  for(const g of this.gegner)this.gegnerFahren(g,dt);
  /* Platzierung: wer hat mehr Punkte, bei Gleichstand wer näher am nächsten ist */
  const mein=this.idx-(ziel?hypot(c.x-ziel.x,c.y-ziel.y)/400:0);
  let vorn=1;
  for(const g of this.gegner){const z=this.cps[g.rIdx];
   const sein=g.rIdx-(z?hypot(g.x-z.x,g.y-z.y)/400:0);
   if(sein>mein)vorn++}
  this.platz=vorn;
  /* Fans jubeln, wenn jemand vorbeifährt */
  for(const f of this.fans){if(f.dead)continue;
   const d=hypot(f.x-c.x,f.y-c.y);
   if(d<9&&random()<dt*.5){f.jubelT=.6;if(random()<.25&&isOnScreen(f,-1))say(f,pick(LINES.cheer||['Gib ihm!']),1.4)}
   if(f.jubelT>0)f.jubelT-=dt}
  /* zu weit weg von der Strecke: Rennen verloren */
  if(ziel&&hypot(c.x-ziel.x,c.y-ziel.y)>90)this.ende(false,'Verfahren. Die Szene lacht.')},

 gegnerFahren(g,dt){
  if(g.dead)return;
  let z=this.cps[g.rIdx];
  if(!z){g.thr=0;return}
  if(hypot(g.x-z.x,g.y-z.y)<6){g.rIdx++;z=this.cps[g.rIdx];if(!z){g.thr=0;return}}
  const soll=atan2(z.y-g.y,z.x-g.x);
  let da=soll-g.a;while(da>PI)da-=TAU;while(da<-PI)da+=TAU;
  g.steer=clamp(da*1.5,-1,1);
  const sp=hypot(g.vx,g.vy),topp=g.d.top*g.rKraft;
  g.thr=sp<topp*(1-min(.55,abs(da)*.5))?1:0;
  g.brake=abs(da)>1.1&&sp>6?.7:0;
  g.gear=3},

 ziel(){
  const schneller=this.gegner.filter(g=>g.rIdx>=this.cps.length).length;
  this.ende(schneller===0,schneller===0?'Gewonnen!':'Zu langsam.')},

 ende(gewonnen,text){
  if(!this.on)return;
  this.on=false;this.phase='';document.body.classList.remove('rennen');
  const pr=gewonnen?RENN_EINSATZ*2:0;
  if(gewonnen){Game.addMoney(pr,true);Ruf.add(RUF_FOR.auftrag,'rennen');Fx.confetti(Game.player.x,Game.player.y,40);Snd.play('cash')}
  else Snd.play('crash',.5);
  /* Szene abbauen und die normale Stadt zurückholen */
  for(const f of this.fans)f.dead=true;
  World.peds=World.peds.filter(p=>!p.fan);
  World.cars=World.cars.filter(c=>!c.fan&&!c.renner||c===Game.car);
  this.fans=[];this.sperren=[];this.gegner=[];this.kurs=null;this.cps=[];
  populate(true);Hud.dirty=true;
  UI.slip({title:gewonnen?'Erster!':'Verloren',
   sub:`${round(this.t)} Sekunden · Platz ${this.platz}`,
   body:`<p>${esc(text)} ${gewonnen?`Die Kasse gibt dir ${fmt(pr)} zurück – doppelter Einsatz.`:`Dein Einsatz von ${fmt(RENN_EINSATZ)} ist weg.`}</p>`,
   buttons:[{t:'Weiter',pri:true,fn:()=>UI.closeModal()}]})},

 /* --- Zeichnen: Ziellinie, Tore, Treffpunkte --- */
 draw(g,t){
  /* Treffpunkte, solange kein Rennen läuft */
  if(!this.on){
   if(!this.nacht())return;
   for(const q of this.treffs){
    if(!isOnScreen(q,6))continue;
    const p=(sin(t*2.4)*.5+.5);
    g.save();g.translate(q.x,q.y);
    g.globalAlpha=.3+p*.35;g.fillStyle='#e0b020';
    g.beginPath();g.arc(0,0,2.6,0,TAU);g.fill();g.globalAlpha=1;
    g.strokeStyle=INK;g.lineWidth=.08;g.fillStyle='#fdfbf1';
    g.beginPath();rrect(g,-.9,-1.9,1.8,1.2,.12);g.fill();g.stroke();
    for(let i=0;i<6;i++){g.fillStyle=i%2?'#22222a':'#fdfbf1';g.fillRect(-.9+i*.3,-1.9+(i%2?.6:0),.3,.6)}
    g.strokeStyle=INK;g.lineWidth=.07;g.beginPath();g.moveTo(-.9,-.7);g.lineTo(-.9,0);g.stroke();
    g.restore()}
   return}
  const kurs=this.kurs;if(!kurs)return;
  /* Start- und Ziellinie, groß und kariert */
  const s=kurs.start,a=kurs.dir,nx=-sin(a),ny=cos(a);
  g.save();g.translate(s.x,s.y);g.rotate(a);
  g.fillStyle='#fdfbf1';g.fillRect(-.45,-4.2,.9,8.4);
  for(let i=0;i<14;i++){g.fillStyle=i%2?'#22222a':'#fdfbf1';g.fillRect(-.45,-4.2+i*.6,.45,.6);g.fillRect(0,-4.2+i*.6+.3,.45,.6)}
  g.strokeStyle=INK;g.lineWidth=.1;g.strokeRect(-.45,-4.2,.9,8.4);
  g.restore();void nx;void ny;
  },
 /* Tore liegen über den Autos, damit man sie immer sieht */
 drawTop(g,t){
  if(!this.on||!this.kurs)return;
  const z=this.cps[this.idx];
  if(z){const p=(sin(t*5)*.5+.5);
   g.strokeStyle='#e0b020';g.lineWidth=.16;g.globalAlpha=.55+p*.4;
   g.beginPath();g.arc(z.x,z.y,4.2,0,TAU);g.stroke();
   g.lineWidth=.3;g.beginPath();g.moveTo(z.x,z.y-4.6);g.lineTo(z.x,z.y-2.2);g.stroke();
   g.globalAlpha=1}
  const z2=this.cps[this.idx+1];
  if(z2){g.strokeStyle='rgba(224,176,32,.35)';g.lineWidth=.1;g.beginPath();g.arc(z2.x,z2.y,3.4,0,TAU);g.stroke()}},

 /* Anzeige oben: Platz, Tore, Zeit, Countdown */
 hud(g,W,H){
  if(!this.on)return;
  g.save();g.setTransform(1,0,0,1,0,0);
  g.fillStyle='rgba(34,34,42,.85)';g.fillRect(0,0,W,34);
  g.fillStyle='#fff';g.font='18px "Patrick Hand", sans-serif';g.textAlign='left';
  g.fillText(`Straßenrennen · Platz ${this.platz} von ${this.gegner.length+1} · Tor ${min(this.idx+1,this.cps.length)} von ${this.cps.length} · ${this.t.toFixed(1)} s`,14,23);
  if(this.phase==='count'){
   const n=ceil(this.ticker);
   g.textAlign='center';g.font='96px "Permanent Marker", cursive';
   g.fillStyle='rgba(34,34,42,.9)';g.fillText(n>0?String(n):'LOS!',W/2,H*.42)}
  if(this.msgT>0){g.textAlign='center';g.font='26px "Permanent Marker", cursive';
   g.fillStyle='rgba(34,34,42,.9)';g.fillText(this.msg,W/2,H-120)}
  g.restore()}
};
