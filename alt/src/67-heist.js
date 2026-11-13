/* Große Heists: mehrstufige Dinger mit großer Beute und starker Fahndung, laufen über die Auftrags-Maschine M */
const HEIST={
 bank:{name:'Bank',where:'Innenstadt',cost:8000,loot:28000,ruf:70,cd:600,brief:'Fluchtauto mit Nitro besorgen und am Hintereingang abstellen, Tresor knacken, Beute zum Unterschlupf bringen.'},
 juwelier:{name:'Juwelier',where:'Villenviertel',cost:1500,loot:1400,ruf:12,cd:420,brief:'Werkzeug holen, beim Juwelier die Vitrinen einschlagen, bevor die Bullen kommen, Schmuck beim Hehler loswerden.'},
 transporter:{name:'Geldtransporter',where:'Uptown',cost:4000,loot:4600,ruf:35,cd:480,brief:'Den Transporter rammen oder zerschießen, bis er stehen bleibt, Hecktür sprengen, Geldsäcke schnappen, ab zum Unterschlupf.'}};
/* Ausrüstung und Beute aus der Preisliste */
for(const k in HEIST){const q=PREIS.heist[k];if(q){HEIST[k].cost=q.kosten;HEIST[k].loot=q.beute}}
const HEIST_ORDER=['juwelier','transporter','bank'];
const Heist={cd:{},done:{},bag:0,items:[],
 reset(){this.bag=0;this.items=[];this.cd={}},
 save(){return{...this.done}},
 load(s){this.done=s&&typeof s==='object'?{...s}:{}},
 /* Kern eines Viertels der Art k */
 core(...ks){for(const k of ks){const v=Viertel.list().filter(q=>q.k===k&&q.cx);if(v.length)return{x:v[0].cx,y:v[0].cy,v:v[0]}}
  /* Kiez (nur ein Viertel, V56): feste Orte statt Viertel-Kerne – Juwelier am Markt, Bank an der großen Kreuzung, Werkzeug im Baumarkt */
  if(World.L&&World.L.kiez){const K=this.KIEZ;for(const k of ks)if(K[k])return{x:K[k][0],y:K[k][1],v:null}}return null},
 KIEZ:{villen:[144,33],uptown:[110,32],city:[110,32],industrie:[162,160],hafen:[162,160]},
 road(x,y,a,b){const n=laneNear(x,y,a,b);return n?{x:n.p.x,y:n.p.y,n}:null},
 /* Unterschlupf: Haustür in einem armen Viertel, weit weg vom Tatort */
 hideout(from){if(World.L&&World.L.kiez){for(const[x,y]of[[51,178],[19,134],[107,177]]){const d=Jobs.door({x,y},2,26);if(d&&hypot(d.x-from.x,d.y-from.y)>70)return d}}
  const c=Viertel.list().filter(q=>q.cls===0&&q.cx).sort((a,b)=>hypot(b.cx-from.x,b.cy-from.y)-hypot(a.cx-from.x,a.cy-from.y));
  for(const v of c){const d=Jobs.door({x:v.cx,y:v.cy},2,26);if(d&&hypot(d.x-from.x,d.y-from.y)>70)return d}return Jobs.door(from,90,160)},
 /* mindestens diese Hitze (34 = 2 Sterne, 80 = 3, 150 = 4) */
 atLeast(h,at){if(this.maske)h=round(h*.75);if(Game.heat<h)Game.crime(h-Game.heat,at)},
 guards(m,P,n){for(let i=0;i<n;i++){const a=rnd(TAU),r=rnd(1.5,4);let x=P.x+cos(a)*r,y=P.y+sin(a)*r;if(solidAt(x,y)||!roamT(tileAt(x,y))){x=P.x+rnd(-.5,.5);y=P.y+rnd(-.5,.5)}
   const q=spawnPed(x,y,NONE,{state:'guard',wp:random()<.3?'mp':'pistole'});Object.assign(q,civLook({anzug:1}));q.hp=70;q.tx=q.x;q.ty=q.y;q.post={x:q.x,y:q.y};q.mFoe=true;q.keep=true;q.mark=true;q.guardH=true;m.ents.push(q)}},
 /* Bleib in der Nähe, bis es fertig ist (Fortschritt pausiert, wenn man weggeht) */
 hold(m,P,r,need,dt,label){const p=Game.player,on=!Game.car&&p&&hypot(P.x-p.x,P.y-p.y)<r;m.prog=m.prog||0;if(on){m.prog+=dt*(typeof Werkzeug!=='undefined'?Werkzeug.speed(label):1);if(random()<dt*9)Fx.add({k:'dot',x:P.x+rnd(-.25,.25),y:P.y+rnd(-.25,.25),vx:rnd(-2,2),vy:rnd(-2,-.5),t:.3,max:.3,c:pick(['#ffd400','#ff8a00','#fff']),s:.05});if((m.tick=(m.tick||0)-dt)<=0){m.tick=.45;Snd.play('rattle',.25)}}
  const k=clamp(m.prog/need,0,1),n=10,f=round(k*n);Hud.note(`${label}: ${'▮'.repeat(f)}${'▯'.repeat(n-f)} ${round(k*100)} %${on?'':' · ran da!'}`);this.prog={P,k};
  if(k>=1){m.prog=0;this.prog=null;return true}return false},
 /* --- Auswahl beim Hehler --- */
 menu(){if(Net.client){Game.say('Heists gehen nur beim Gastgeber.');return}
  const rows=HEIST_ORDER.map(k=>{const h=HEIST[k],w=(this.cd[k]||0)-Game.t,lock=Ruf.lock(k);return[k,h,w,lock]});
  const m=UI.slip({title:'Große Dinger',sub:`Kasse: ${fmt(Game.money)} · Dein Ruf: ${Game.ruf||0} · Ausrüstung kostet vorher`,wide:true,
   body:`<div class="table">${rows.map(([k,h,w,lock])=>`<button class="shoprow sk${lock?' locked':''}" data-h="${k}" ${lock||w>0||Game.money<h.cost||M.cur||Jobs.job?'disabled':''}><b>${esc(h.name)} <small>(${esc(h.where)})</small></b><span>${lock?esc(lock):w>0?`Noch ${ceil(w/60)} Min. zu heiß`:esc(h.brief)}${this.done[k]?` · ${this.done[k]}× geschafft`:''}</span><span>${fmt(h.cost)}</span></button>`).join('')}</div>`,
   buttons:[{t:'Lieber nicht',pri:true,fn:()=>UI.closeModal()}]});
  m.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const k=b.dataset.h;UI.closeModal();this.start(k)})},
 start(k){const h=HEIST[k];{const l=Ruf.lock(k);if(l){Game.say(l);return}}if(M.cur){Game.say('Du hast schon einen Auftrag.');return}if(Jobs.job){Game.say('Erst den Nebenjob beenden.');return}
  if(Game.money<h.cost){Game.say('Zu wenig Kohle für die Ausrüstung.');return}
  let m=null;for(let i=0;i<8&&!m;i++)m=this['make_'+k]();if(!m){Game.say('Gerade keine gute Gelegenheit. Später noch mal.');return}
  Game.money-=h.cost;Hud.dirty=true;Snd.play('cash');m.heist=k;m.g=-1;m.reward=0;this.bag=0;this.items=[];this.prog=null;this.maske=typeof Werkzeug!=='undefined'&&Werkzeug.use('maske');if(typeof Werkzeug!=='undefined'&&Werkzeug.has('seil'))for(const st of m.steps)if(st.time)st.time=round(st.time*1.3);
  Hud.banner('HEIST: '+h.name.toUpperCase(),h.brief.split(',')[0]);M.run(m)},
 win(m){const k=m.heist,h=HEIST[k],v=Lose.add(m.loot);this.done[k]=(this.done[k]||0)+1;this.cd[k]=Game.t+h.cd;Ruf.add(RUF_FOR.heist,'heist');
  this.bag=0;this.items=[];this.prog=null;Game.stats.heists=(Game.stats.heists||0)+1;
  Hud.banner('DAS DING IST DURCH','+'+fmt(v)+' lose Scheine');Game.say('Mit N bündeln, wenn die Bullen weg sind.');Snd.play('mission');Snd.play('cash');M.clean();Game.autosave()},
 fail(m,msg){const k=m.heist;this.cd[k]=Game.t+HEIST[k].cd/2;this.bag=0;this.items=[];this.prog=null;Hud.banner('HEIST GEPLATZT',msg||'');Snd.play('fail');M.clean()},
 /* --- Bank: Fluchtauto, Tresor, Flucht --- */
 make_bank(){const C=this.core('city','uptown');if(!C)return null;const B=Jobs.door(C,2,24);if(!B)return null;
  const F=this.road(B.x,B.y,2,10),S=this.road(B.x,B.y,26,50),Hd=this.hideout(B);if(!F||!S||!Hd)return null;let car;const bt=KLASSE[Viertel.cls(B.x,B.y)].beute;
  return{title:'Bank',sign:{x:B.x,y:B.y,t:'BANK',c:'#2a78d6'},loot:round(HEIST.bank.loot*bt/100)*100,steps:[
   {say:'Klau das Fluchtauto. Es hat Nitro.',at:()=>car,enter(m){car=spawnCar('sport',S.x,S.y,nodeAngle(S.n));mEnt(m,car,false)},check:()=>car.dead?'Das Fluchtauto ist hin.':Game.car===car},
   {say:'Stell es am Hintereingang der Bank ab und steig aus.',at:F,check:()=>{if(car.dead)return'Das Fluchtauto ist hin.';return Game.car!==car&&hypot(car.x-F.x,car.y-F.y)<4&&hypot(car.vx,car.vy)<.6}},
   {say:'Rein in die Bank und den Tresor knacken. Bleib dran!',at:B,check:(m,dt)=>{if(!m.alarm&&nearP(B,7)){m.alarm=true;Heist.atLeast(80,B);Snd.play('alarm',.8);Game.say('Alarm! Die Wachleute kommen.');Heist.guards(m,B,4)}
     if(m.alarm&&!m.more&&m.prog>11){m.more=true;Heist.guards(m,B,2)}return Heist.hold(m,B,1.8,22,dt,'Tresor')}},
   {say:'Beute geschnappt! Ab zum Fluchtauto!',at:()=>car.dead?null:car,enter(){Heist.bag=1;Heist.atLeast(150,B)},check:()=>car.dead||Game.car===car},
   {say:`Bring die Beute zum Unterschlupf: ${Jobs.where(Hd)}.`,at:Hd,check:()=>nearP(Hd,3)&&stopped()}]}},
 /* --- Juwelier: Werkzeug, Vitrinen, Hehler --- */
 make_juwelier(){const C=this.core('villen','uptown','city');if(!C)return null;const J=Jobs.door(C,2,22);if(!J)return null;
  const I=this.core('industrie','hafen');const T=(I&&Jobs.door(I,2,24))||Jobs.door(Game.focus(),25,60);if(!T)return null;
  const V=[];for(let k=0;k<300&&V.length<4;k++){const x=J.x+rnd(-3.2,3.2),y=J.y+rnd(-3.2,3.2);if(solidAt(x,y)||!roamT(tileAt(x,y)))continue;if(V.some(q=>hypot(q.x-x,q.y-y)<1.3))continue;V.push({k:'vitrine',x,y})}
  if(V.length<3)return null;
  const H=Game.shops.filter(s=>s.s==='waffen').sort((a,b)=>abs(hypot(a.x-J.x,a.y-J.y)-70)-abs(hypot(b.x-J.x,b.y-J.y)-70))[0];if(!H)return null;
  const per=round(HEIST.juwelier.loot*KLASSE[Viertel.cls(J.x,J.y)].beute/100)*100;
  return{title:'Juwelier',sign:{x:J.x,y:J.y,t:'JUWELIER',c:'#c9a227'},loot:0,steps:[
   {say:'Hol das Werkzeug.',at:T,enter(){Heist.items=[{k:'tool',x:T.x,y:T.y}]},check:()=>{if(typeof Werkzeug!=='undefined'&&Werkzeug.has('brecheisen')){Heist.items=[];Game.say('Brecheisen hast du schon dabei.');return true}if(!nearP(T,1.3))return false;Heist.items=[];Snd.play('pick');Game.say('Brecheisen eingesteckt.');return true}},
   {say:'Ab zum Juwelier.',at:J,check:()=>nearP(J,3)},
   {say:'Vitrinen einschlagen! Schnell, bevor die Bullen da sind.',at:()=>V.find(v=>!v.broke)||J,time:40,
    enter(m){Heist.items=V;m.got=0;Heist.atLeast(34,J);Snd.play('alarm',.7)},onTime(m){if(!m.got)return false;Game.say('Keine Zeit mehr, weg hier!');M.next();return true},
    check:(m)=>{for(const v of V)if(!v.broke&&nearP(v,.95)&&!Game.car){v.broke=true;m.got++;m.loot+=per;Heist.bag=1;Snd.play('glass');for(let i=0;i<10;i++)Fx.add({k:'dot',x:v.x,y:v.y,vx:rnd(-3,3),vy:rnd(-3,3),t:.4,max:.4,c:pick(['#bfe6ff','#fff','#ffd400']),s:.05});
      Fx.text('+'+fmt(per),v.x,v.y-.5,'#0b9b4c',.45);if(m.got===2)Heist.atLeast(80,J)}return m.got>=V.length}},
   {say:'Bring den Schmuck zum Hehler.',at:H,enter(m){Heist.atLeast(80,J);m.timer=null},check:()=>nearP(H,2.2)}]}},
 /* --- Geldtransporter: stoppen, aufsprengen, Säcke, Flucht --- */
 make_transporter(){const C=this.core('uptown','city');if(!C)return null;const n=laneNear(C.x,C.y,0,30);if(!n)return null;const Hd=this.hideout({x:n.p.x,y:n.p.y});if(!Hd)return null;
  let van,S=[];const rear=()=>({x:van.x-cos(van.a)*(van.d.len/2+.35),y:van.y-sin(van.a)*(van.d.len/2+.35)});
  const per=round(HEIST.transporter.loot*KLASSE[Viertel.cls(n.p.x,n.p.y)].beute/100)*100;
  return{title:'Geldtransporter',loot:0,steps:[
   {say:'Halte den Geldtransporter auf! Rammen oder draufschießen, bis er steht.',at:()=>van,
    enter(m){van=spawnCar('van',0,0,0,'#6d7480');placeOnLane(van,n);van.cruise=6.5;van.hp=van.maxhp=420;van.transport=true;mEnt(m,van,false);
     const d=makePed(van.x,van.y,NONE,{car:van,state:'drive',keep:true,wp:'pistole'});Object.assign(d,civLook({anzug:1}));World.peds.push(d);van.driver=d;m.ents.push(d);m.drv=d},
    check:(m)=>{if(van.dead)return'Der Transporter ist in die Luft geflogen, das Geld mit.';if(!m.hit&&van.hp<van.maxhp-5){m.hit=true;Heist.atLeast(34,van);van.cruise=9}
     if(van.hp<=van.maxhp*.45){van.ai='wait';van.thr=0;const d=m.drv;if(d&&d.car===van&&!d.dead){van.driver=null;d.car=null;Game.placeBeside(d,van);d.state='guard';d.tx=d.x;d.ty=d.y;d.post={x:d.x,y:d.y};d.mFoe=true;d.mark=true}
      Heist.guards(m,van,2);Game.say('Er steht! Jetzt die Hecktür.');return true}return false}},
   {say:'Spreng die Hecktür auf. Bleib dran!',at:()=>rear(),enter(){Heist.atLeast(80,van)},check:(m,dt)=>{if(van.dead)return'Der Transporter ist in die Luft geflogen, das Geld mit.';van.ai='wait';return Heist.hold(m,rear(),1.5,8,dt,'Hecktür')}},
   {say:'Schnapp dir die Geldsäcke!',at:()=>S.find(s=>!s.got)||rear(),enter(m){const R=rear();Snd.play('boom',.6);for(let i=0;i<10;i++)Fx.add({k:'dot',x:R.x,y:R.y,vx:rnd(-4,4),vy:rnd(-4,4),t:.5,max:.5,c:pick(['#888','#555','#ffd400']),s:.08});
      for(let i=0;i<3;i++){let x=R.x+rnd(-1.4,1.4),y=R.y+rnd(-1.4,1.4);if(solidAt(x,y)){x=R.x;y=R.y}S.push({k:'sack',x,y})}Heist.items=S;Heist.atLeast(150,van)},
    check:(m)=>{for(const s of S)if(!s.got&&nearP(s,.9)&&!Game.car){s.got=true;m.loot+=per;Heist.bag=1;Snd.play('cash',.7);Fx.text('+'+fmt(per),s.x,s.y-.4,'#0b9b4c',.45)}return S.every(s=>s.got)}},
   {say:`Bring die Säcke zum Unterschlupf: ${Jobs.where(Hd)}.`,at:Hd,enter(){Heist.items=[]},check:()=>nearP(Hd,3)&&stopped()}]}},
 /* --- Zeichnen --- */
 draw(g,t){const M0=M.cur;if(M0&&M0.heist&&M0.sign&&isOnScreen(M0.sign,2)){const S=M0.sign;g.save();g.translate(S.x,S.y-.75);g.rotate(-.04);g.font='bold .36px "Permanent Marker",sans-serif';const w=g.measureText(S.t).width+.24;
   g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-w/2+.05,-.25+.05,w,.5);g.fillStyle='#fffdf2';g.strokeStyle=INK;g.lineWidth=.03;g.fillRect(-w/2,-.25,w,.5);g.strokeRect(-w/2,-.25,w,.5);g.fillStyle=S.c;g.fillRect(-w/2,-.25,w,.08);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(S.t,0,.03);g.restore()}
  for(const it of this.items){if(it.got||!isOnScreen(it,1))continue;g.save();g.translate(it.x,it.y);g.lineWidth=.03;g.strokeStyle=INK;
   if(it.k==='vitrine'){g.fillStyle=it.broke?'rgba(191,230,255,.25)':'rgba(191,230,255,.75)';g.fillRect(-.24,-.18,.48,.36);g.strokeRect(-.24,-.18,.48,.36);
    if(!it.broke){g.fillStyle='#ffd400';g.beginPath();g.arc(-.08,0,.05,0,TAU);g.arc(.08,.03,.04,0,TAU);g.fill();g.strokeStyle='#fff';g.beginPath();g.moveTo(-.18,-.12);g.lineTo(-.06,-.02);g.stroke()}
    else{g.beginPath();for(let i=0;i<5;i++){const a=i*1.3;g.moveTo(0,0);g.lineTo(cos(a)*.24,sin(a)*.17)}g.stroke()}}
   else if(it.k==='sack')this.sack(g,0,0,1,t);
   else if(it.k==='tool'){g.rotate(-.6+sin(t*3)*.1);g.strokeStyle='#c43a2b';g.lineWidth=.07;g.lineCap='round';g.beginPath();g.moveTo(-.26,0);g.lineTo(.2,0);g.quadraticCurveTo(.3,0,.28,-.1);g.stroke()}
   g.restore()}
  const P=this.prog;if(P&&isOnScreen(P.P,1)){g.save();g.strokeStyle='#ffb400';g.lineWidth=.08;g.beginPath();g.arc(P.P.x,P.P.y,.7,-PI/2,-PI/2+TAU*P.k);g.stroke();g.restore()}
  const p=Game.player;if(this.bag&&p&&!p.dead&&!Game.car){const a=p.a+PI;this.sack(g,p.x+cos(a)*.22,p.y+sin(a)*.22-.12,.8,t)}},
 sack(g,x,y,s,t){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#b98a4e';g.strokeStyle=INK;g.lineWidth=.03;g.beginPath();g.moveTo(-.2,.18);g.quadraticCurveTo(-.26,-.05,-.08,-.12);g.lineTo(.08,-.12);g.quadraticCurveTo(.26,-.05,.2,.18);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(-.08,-.12);g.lineTo(-.1,-.2);g.moveTo(.08,-.12);g.lineTo(.1,-.2);g.stroke();g.fillStyle='#ffd400';g.beginPath();g.arc(0,.04,.06,0,TAU);g.fill();g.stroke();void t;g.restore()}};
