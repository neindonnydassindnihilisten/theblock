/* Dev-Menü (Deathmode): Cheats, Sprüche und Farben live im Spiel ändern */
const Dev={
 open:false,tab:'uber',el:null,
 /* Schalter, die an anderen Stellen im Code abgefragt werden */
 god:false,infAmmo:false,noCops:false,speed:1,
 lineKey:null,

 boot(){
  addEventListener('keydown',e=>{
   if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(e.code==='F8'||(e.code==='KeyD'&&e.ctrlKey&&e.shiftKey)){e.preventDefault();this.toggle()}
   else if(e.code==='Escape'&&this.open&&!UI.modalOpen){e.preventDefault();this.close()}},true)},

 toggle(){this.open?this.close():this.show()},
 close(){this.open=false;clearInterval(this.tick);this.tick=null;const e=$('#dev');if(e)e.hidden=true},
 show(){
  if(UI.mode!=='play'&&UI.mode!=='editor')return;
  this.open=true;const e=this.panel();e.hidden=false;this.render();
  /* Die Übersicht soll mitlaufen, ohne dass man das Menü neu aufmacht */
  clearInterval(this.tick);this.tick=setInterval(()=>{if(!this.open)return;
   if(this.tab==='uber')this.fillUber();},400)},
 panel(){
  let e=$('#dev');
  if(!e){e=document.createElement('div');e.id='dev';e.hidden=true;document.body.appendChild(e)}
  return this.el=e},

 /* --- Gerüst mit Reitern --- */
 render(){
  const e=this.el||this.panel();
  const tabs=[['uber','Übersicht'],['cheats','Cheats'],['autos','Fahrzeuge'],['orte','Orte'],['lines','Sprüche'],['theme','Farben'],['welt','Welt']]
   .map(([k,n])=>`<button class="tool devtab" data-t="${k}" aria-pressed="${this.tab===k}">${esc(n)}</button>`).join('');
  e.innerHTML=`<div class="devhead"><b>Deathmode</b><span>F8</span><button class="tool devx">×</button></div>
   <div class="devtabs">${tabs}</div><div class="devbody">${this['view_'+this.tab]()}</div>`;
  e.querySelector('.devx').onclick=()=>this.close();
  e.querySelectorAll('.devtab').forEach(b=>b.onclick=()=>{this.tab=b.dataset.t;this.render()});
  this['wire_'+this.tab](e);
 },
 /* kleine Helfer für die Oberfläche */
 btn(id,t){return `<button class="tool devb" data-a="${id}">${esc(t)}</button>`},
 sw(id,t,on){return `<button class="tool devb devsw" data-a="${id}" aria-pressed="${!!on}">${esc(t)}</button>`},
 row(t,inner){return `<div class="devrow"><label>${esc(t)}</label><div>${inner}</div></div>`},

 /* ---------------- Cheats ---------------- */
 view_cheats(){
  const G=Game;
  return `
  ${this.row('Schalter',
    this.sw('god','Unverwundbar',this.god)+this.sw('ammo','Munition endlos',this.infAmmo)+
    this.sw('nocops','Bullen ignorieren dich',this.noCops))}
  ${this.row('Ausrüstung',
    this.btn('allwp','Alle Waffen')+this.btn('allitem','Alle Sachen')+this.btn('heal','Voll heilen')+this.btn('puste','Puste füllen'))}
  ${this.row('Geld',
    this.btn('m1','+1 CD')+this.btn('m10','+10 CDs')+this.btn('m100','+100 CDs')+this.btn('m0','Auf null'))}
  ${this.row('Fahndung',
    this.btn('w0','Löschen')+this.btn('wp','+1 Stern')+this.btn('wm','−1 Stern'))}
  ${this.row('Crew',
    this.btn('resp','Respekt voll')+this.btn('respm','Respekt ganz unten')+this.btn('blocks','Alle Blöcke dieser Crew'))}
  ${this.row('Sammeln',
    this.btn('papers','Alle Zeitungen')+this.btn('hefte','Alle Platten')+this.btn('lives','Leben auf 9'))}
  ${this.row('Tempo',
    this.btn('sp25','¼')+this.btn('sp50','½')+this.btn('sp100','Normal')+this.btn('sp200','Doppelt'))}
  ${this.row('Reisen',
    this.btn('tpway','Zum Ziel')+this.btn('tpshop','Zum nächsten Laden')+this.btn('car','Auto herzaubern'))}
  <p class="devnote">Spielstand: ${esc(fmt(G.money))} · ${G.wanted} Stern(e) · Tempo ×${this.speed}</p>`},

 wire_cheats(e){
  const G=Game,P=()=>G.player;
  const give=(k,n)=>{G.inv[k]=(G.inv[k]||0)+n};
  const acts={
   god:()=>{this.god=!this.god},
   ammo:()=>{this.infAmmo=!this.infAmmo},
   nocops:()=>{this.noCops=!this.noCops;if(this.noCops)G.wanted=0},
   allwp:()=>{for(const k of WEAPON_ORDER){const w=WEAPONS[k];give(k,w.melee?1:(w.ammo||50))}G.say('Alle Waffen im Beutel')},
   allitem:()=>{give('flasche',12);G.inv.gitarre=1;G.paint=100;G.zettel=(G.zettel||0)+3;
    if(P())P().armor=100;G.say('Beutel aufgefüllt')},
   heal:()=>{if(P()){P().hp=100;P().armor=max(P().armor||0,50)}},
   puste:()=>{G.stam=1;G.turbo=1},
   m1:()=>G.addMoney(CDV),m10:()=>G.addMoney(CDV*10),m100:()=>G.addMoney(CDV*100),
   m0:()=>{G.money=0},
   w0:()=>{G.wanted=0;G.heat=0},
   wp:()=>{G.wanted=min(6,G.wanted+1)},
   wm:()=>{G.wanted=max(0,G.wanted-1)},
   resp:()=>{for(let g=0;g<3;g++)G.respect[g]=100},
   respm:()=>{for(let g=0;g<3;g++)G.respect[g]=-100},
   blocks:()=>{let n=0;for(const b of World.blocks.list){if(!b.claim)continue;b.owner=G.myTeam;n++}
    Hud.mapDirty=true;Render.prebake&&Render.prebake();G.say(n+' Blöcke übernommen')},
   papers:()=>{G.papers=[0,1,2,3,4,5,6,7,8,9];G.cityKey=true},
   hefte:()=>{G.hefte=G.hefteAll},
   lives:()=>{G.lives=9},
   sp25:()=>{this.speed=.25},sp50:()=>{this.speed=.5},sp100:()=>{this.speed=1},sp200:()=>{this.speed=2},
   tpway:()=>{const w=G.way||M.target();if(!w){G.say('Kein Ziel gesetzt');return}
    const o=G.car||P();o.x=w.x;o.y=w.y;o.vx=o.vy=0;Render.snap()},
   tpshop:()=>{const p=P();if(!p)return;const s=G.shops.slice().sort((a,b)=>hypot(a.x-p.x,a.y-p.y)-hypot(b.x-p.x,b.y-p.y))[0];
    if(s){const o=G.car||p;o.x=s.x;o.y=s.y+1;o.vx=o.vy=0;Render.snap()}},
   car:()=>this.spawn('sport')
  };
  e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const f=acts[b.dataset.a];if(!f)return;f();Hud.dirty=true;this.render()})},

 /* ---------------- Sprüche ---------------- */
 view_lines(){
  const keys=Object.keys(LINES);
  const k=this.lineKey&&LINES[this.lineKey]?this.lineKey:(this.lineKey=keys[0]);
  const sel=keys.map(q=>`<option value="${esc(q)}"${q===k?' selected':''}>${esc(q)} (${LINES[q].length})</option>`).join('');
  const rows=LINES[k].map((s,i)=>`<div class="devline"><input data-i="${i}" value="${esc(s)}"><button class="tool devdel" data-i="${i}">×</button></div>`).join('');
  return `${this.row('Gruppe',`<select class="devsel">${sel}</select>`)}
   <div class="devlines">${rows||'<p class="devnote">Noch nichts drin.</p>'}</div>
   <div class="devrow"><label>Neu</label><div><input class="devnew" placeholder="Neuer Spruch"><button class="tool devb" data-a="add">Hinzufügen</button></div></div>
   <p class="devnote">Änderungen gelten sofort für alle Figuren. Sie gelten für diese Sitzung, der Quelltext bleibt unberührt.</p>`},
 wire_lines(e){
  const k=this.lineKey;
  e.querySelector('.devsel').onchange=ev=>{this.lineKey=ev.target.value;this.render()};
  e.querySelectorAll('.devline input').forEach(inp=>{
   inp.onchange=()=>{LINES[k][+inp.dataset.i]=inp.value};
   inp.onkeydown=ev=>{if(ev.code==='Enter')inp.blur();ev.stopPropagation()}});
  e.querySelectorAll('.devdel').forEach(b=>b.onclick=()=>{LINES[k].splice(+b.dataset.i,1);this.render()});
  const neu=e.querySelector('.devnew');
  neu.onkeydown=ev=>{ev.stopPropagation();if(ev.code==='Enter'){add()}};
  const add=()=>{const v=neu.value.trim();if(!v)return;LINES[k].push(v);this.render()};
  e.querySelector('[data-a="add"]').onclick=add},

 /* ---------------- Farben ---------------- */
 view_theme(){
  const c=Theme.cur,f=(k,t)=>`<label class="devcol"><input type="color" data-c="${k}" value="${c[k]}"><span>${esc(t)}</span></label>`;
  return `${this.row('Crew-Vorlage',GANGS.map((g,i)=>`<button class="tool devb" data-g="${i}">${esc(g.short)}</button>`).join(''))}
   <div class="devcols">${f('crew','Akzent')}${f('note','Textmarker')}${f('grid','Karo')}${f('desk','Tisch')}${f('paper','Papier')}${f('ink','Tusche')}${f('rot','Warnrot')}</div>
   ${this.row('',this.btn('reset','Zurücksetzen'))}
   <p class="devnote">Die Farben gelten für die ganze Oberfläche und bleiben, bis du sie zurücksetzt.</p>`},
 wire_theme(e){
  e.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{Theme.custom={};Theme.apply(+b.dataset.g);this.render()});
  e.querySelectorAll('input[type=color]').forEach(inp=>inp.oninput=()=>{Theme.set(inp.dataset.c,inp.value)});
  e.querySelector('[data-a="reset"]').onclick=()=>{Theme.clear();this.render()}},

 /* ---------------- Welt ---------------- */
 view_welt(){
  const hh=floor(Game.clock),mm=floor(Game.clock%1*60);
  return `${this.row('Uhrzeit',`<input type="range" class="devtime" min="0" max="23.9" step="0.1" value="${Game.clock.toFixed(1)}"><b class="devclock">${hh}:${mm<10?'0':''}${mm}</b>`)}
   ${this.row('Sprung zur Zeit',this.btn('t6','6 Uhr')+this.btn('t12','Mittag')+this.btn('t19','Abend')+this.btn('t23','Nacht'))}
   ${this.row('Verkehr',this.btn('clearcars','Straßen leeren')+this.btn('morecars','Verkehr auffüllen')+this.btn('clearpeds','Gehwege leeren'))}
   ${this.row('Hallen',this.btn('hall','Zur nächsten Lagerhalle'))}
   <p class="devnote">Lagerhallen: ${(typeof Indoor!=='undefined'&&Indoor.halls?Indoor.halls.length:0)} auf der Karte.</p>`},
 wire_welt(e){
  const t=e.querySelector('.devtime');
  t.oninput=()=>{Game.clock=+t.value;const hh=floor(Game.clock),mm=floor(Game.clock%1*60);
   e.querySelector('.devclock').textContent=`${hh}:${mm<10?'0':''}${mm}`};
  const acts={
   t6:()=>Game.clock=6,t12:()=>Game.clock=12,t19:()=>Game.clock=19,t23:()=>Game.clock=23,
   clearcars:()=>{World.cars=World.cars.filter(c=>c===Game.car)},
   morecars:()=>populate(true),
   clearpeds:()=>{World.peds=World.peds.filter(p=>p.isPlayer||p.keep)},
   hall:()=>{if(typeof Indoor==='undefined'||!Indoor.halls.length){Game.say('Keine Halle gefunden');return}
    const p=Game.player,h=Indoor.halls.slice().sort((a,b)=>hypot(a.door.x-p.x,a.door.y-p.y)-hypot(b.door.x-p.x,b.door.y-p.y))[0];
    const o=Game.car||p;o.x=h.door.x;o.y=h.door.y+.6;o.vx=o.vy=0;Render.snap()}};
  e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const f=acts[b.dataset.a];if(f){f();this.render()}})},

 /* ---------------- Übersicht: alles Wichtige auf einen Blick ---------------- */
 view_uber(){return '<div class="devuber">'+this.uberHTML()+'</div>'},
 wire_uber(){},
 fillUber(){const e=this.el&&this.el.querySelector('.devuber');if(e)e.innerHTML=this.uberHTML()},
 uberHTML(){
  const G=Game,p=G.player,L=World.L,c=G.car;
  const now=performance.now(),fr=Render.frameN||0;
  this.fps=this.fps||{t:now,f:fr,v:0};
  if(now-this.fps.t>400){this.fps.v=round((fr-this.fps.f)*1000/(now-this.fps.t));this.fps.t=now;this.fps.f=fr}
  const tile=p?L.get(floor(p.x),floor(p.y)):-1;
  const tn=Object.keys(T).find(k=>T[k]===tile)||tile;
  const B=World.blocks,bid=p&&B?B.of[L.i(floor(p.x),floor(p.y))]:-1;
  const b=bid>=0&&B?B.list[bid]:null,v=p?Viertel.at(p.x,p.y):null;
  const hh=floor(G.clock),mm=floor(G.clock%1*60);
  const m3=money3(G.money);
  const grp=(t,rows)=>`<div class="devgrp"><h4>${esc(t)}</h4><table>${rows.map(([a,b2])=>
    `<tr><td>${esc(a)}</td><td>${b2===undefined||b2===null?'–':esc(String(b2))}</td></tr>`).join('')}</table></div>`;
  const nz=n=>round(n*100)/100;
  return grp('Lage',[
    ['Bild je Sekunde',this.fps.v],
    ['Position',p?`${nz(p.x)} / ${nz(p.y)}`:'–'],
    ['Feld',tn],
    ['Block',b?`${b.name} · ${b.owner>=0?GANGS[b.owner].name:'frei'}`:'–'],
    ['Viertel',v?`${v.name} · ${SCHICHT[v.cls]||v.cls}`:'–'],
    ['Uhrzeit',`${hh}:${mm<10?'0':''}${mm} · ${dayPhase(G.clock).n>.3?'dunkel':'hell'}`],
    ['Drinnen',Indoor.on?`Lagerhalle · ${Indoor.lvl.guards.filter(q=>!q.dead).length} Wachen`:'nein']])
  +grp('Spieler',[
    ['Leben',p?`${round(p.hp)} / 100`:'–'],
    ['Jacke',p?round(p.armor||0)+' %':'–'],
    ['Puste',round(G.stam*100)+' %'],
    ['Waffe',`${WEAPONS[G.wp].name} · ${G.wp==='faust'?'–':G.inv[G.wp]||0}`],
    ['Leben übrig',G.lives],['Fahndung',G.wanted+' ✗ · Hitze '+round(G.heat||0)],
    ['Im Wagen',c?`${c.d.name} · ${round(hypot(c.vx,c.vy)*3.6)} km/h · Gang ${c.gear||'–'}`:'zu Fuß']])
  +grp('Geld und Sammlung',[
    ['Kasse',`${m3.cd} CD · ${m3.lp} LP · ${m3.ta} K`],['Kombi','×'+G.mult],
    ['Pfandflaschen',G.inv.flasche||0],['Zeitungen',G.papers.length+' / 10'],
    ['Platten',G.hefte+' / '+G.hefteAll],['Schlüssel',G.cityKey?'ja':'nein'],
    ['Ruf',typeof Ruf!=='undefined'&&Ruf.wert?Ruf.wert():G.ruf]])
  +grp('Crews',[
    ...[0,1,2].map(g=>[GANGS[g].name,`${round(G.respect[g])} · ${World.blocks?World.blocks.list.filter(q=>q.claim&&q.owner===g).length:0} Blöcke`]),
    ['Eigene Blöcke',World.blocks?World.blocks.list.filter(q=>q.claim&&q.owner===G.myTeam).length:0]])
  +grp('Welt',[
    ['Autos',World.cars.length+' · davon Polizei '+World.cars.filter(q=>q.type==='cop').length],
    ['Figuren',World.peds.length+' · Crews '+World.peds.filter(q=>q.team>=0&&q.team<3).length],
    ['Objekte',World.props?World.props.all.length:0],
    ['Fundstücke',G.picksL.length],
    ['Läden · Telefone',`${G.shops.length} · ${G.phones.length}`],
    ['Haltestellen · Hallen',`${G.busStops.length} · ${Indoor.halls.length}`],
    ['Karte',L?`${L.w}×${L.h} · ${World.blocks?World.blocks.list.length:0} Blöcke`:'–']])
  +grp('Technik',[
    ['Netz',Net.on?(Net.host?'Gastgeber':'Gast')+' · '+(Net.peers?Net.peers.size:0)+' dabei':'aus'],
    ['Ton',Snd.on?'an':'aus'],['Musik',Mus.on?'an':'aus'],
    ['Tempo','×'+this.speed],
    ['Schalter',[this.god&&'unverwundbar',this.infAmmo&&'Munition',this.noCops&&'keine Bullen'].filter(Boolean).join(', ')||'keine']])},

 /* ---------------- Fahrzeuge: Raster mit Bildern ---------------- */
 view_autos(){
  const keys=Object.keys(CARS);
  const karte=keys.map(k=>{const d=CARS[k];
   return `<div class="devcar" data-car="${k}"><canvas width="132" height="66"></canvas>
    <b>${esc(d.name)}</b><span>${round(d.top*10)/10} Tempo · ${d.hp} Blech${d.nitro?' · Nitro':''}</span></div>`}).join('');
  return `<p class="devnote">Alle ${keys.length} Fahrzeuge. Ein Klick stellt den Wagen neben dich, fahrbereit.</p>
   <div class="devcars">${karte}</div>`},
 wire_autos(e){
  e.querySelectorAll('.devcar').forEach(el=>{
   const k=el.dataset.car,cv=el.querySelector('canvas'),g=cv.getContext('2d');
   /* Vorschau: dieselbe Zeichnung wie im Spiel, nur von oben ins Feld gelegt */
   const dummy=makeCar(k,0,0,0),im=carSprite(dummy,0);
   const sc=min(cv.width/im.width,cv.height/im.height)*.95;
   g.translate(cv.width/2,cv.height/2);g.scale(sc,sc);g.drawImage(im,-im.width/2,-im.height/2);
   el.onclick=()=>this.spawn(k)})},
 spawn(type){
  const p=Game.player;if(!p){Game.say('Kein Spieler da');return}
  if(Indoor.on){Game.say('Drinnen geht das nicht');return}
  const a=p.a||0,x=p.x+cos(a)*2.4,y=p.y+sin(a)*2.4;
  const c=spawnCar(type,x,y,a+PI/2);
  if(!c)return;
  c.ai=null;c.parked=true;c.keep=true;
  Snd.play('door',.5);Game.say(CARS[type].name+' steht bereit');
  return c},

 /* ---------------- Orte: sortiert, mit Sprungknopf ---------------- */
 orte(){
  const G=Game,out=[];
  const add=(kat,name,x,y,zus)=>out.push({kat,name,x,y,zus:zus||''});
  for(const k of G.shops)add('Läden',SHOPS[k.s].name,k.x,k.y,k.s==='bude'?'Zeitung '+((k.n|0)+1):(SHOPS[k.s].hint||''));
  for(const ph of G.phones)add('Telefone',GANGS[ph.g].short+' · '+['kleine','mittlere','große'][ph.lvl]+' Dinger',ph.x,ph.y,'ab '+[0,20,50][ph.lvl]+' Respekt');
  for(const b of G.busStops)add('Haltestellen',b.name,b.x,b.y,'Linie 9');
  for(const h of Indoor.halls)add('Lagerhallen','Halle am Tor',h.door.x,h.door.y,'Seitenansicht');
  for(const v of Viertel.list())if(v.cx)add('Viertel',v.name,v.cx,v.cy,SCHICHT[v.cls]||'');
  if(World.blocks)for(const b of World.blocks.list){if(!b.claim)continue;
   if(b.owner>=0&&b.owner<3)add('Crew-Blöcke',b.name,b.cx,b.cy,GANGS[b.owner].name)}
  for(const g of (G.garage||[]))if(g&&g.spot)add('Garagen',CARS[g.type]?CARS[g.type].name:'Stellplatz',g.spot.x,g.spot.y,'dein Wagen');
  if(G.way)add('Sonstiges','Dein Ziel',G.way.x,G.way.y,'gesetzte Fahne');
  if(G.player)add('Sonstiges','Startpunkt',G.spawn?G.spawn.x:G.player.x,G.spawn?G.spawn.y:G.player.y,'');
  return out},
 view_orte(){
  const p=Game.player,all=this.orte();
  const kats=[...new Set(all.map(o=>o.kat))];
  this.orteKat=kats.includes(this.orteKat)?this.orteKat:kats[0];
  const filter=kats.map(k=>`<button class="tool devb devkat" data-k="${esc(k)}" aria-pressed="${k===this.orteKat}">${esc(k)} ${all.filter(o=>o.kat===k).length}</button>`).join('');
  const liste=all.filter(o=>o.kat===this.orteKat)
   .map(o=>({...o,d:p?hypot(o.x-p.x,o.y-p.y):0}))
   .sort((a,b)=>a.d-b.d)
   .map((o,i)=>`<tr data-go="${nz2(o.x)},${nz2(o.y)}"><td>${esc(o.name)}</td><td class="zus">${esc(o.zus)}</td>
     <td class="dist">${round(o.d)}</td><td><button class="tool devb devgo">hin</button></td></tr>`).join('');
  return `<div class="devkats">${filter}</div>
   <table class="devorte"><thead><tr><th>Ort</th><th>Was</th><th>Felder</th><th></th></tr></thead><tbody>${liste}</tbody></table>
   <p class="devnote">Nach Entfernung sortiert. „hin" setzt dich samt Wagen dorthin.</p>`},
 wire_orte(e){
  e.querySelectorAll('.devkat').forEach(b=>b.onclick=()=>{this.orteKat=b.dataset.k;this.render()});
  e.querySelectorAll('tr[data-go]').forEach(tr=>{
   const go=()=>{const[x,y]=tr.dataset.go.split(',').map(Number);this.goto(x,y)};
   tr.querySelector('.devgo').onclick=go;tr.ondblclick=go})},
 goto(x,y){
  if(Indoor.on)Indoor.leave();
  const p=Game.player;if(!p)return;
  const o=Game.car||p;o.x=x;o.y=y+(Game.car?0:.8);o.vx=o.vy=0;
  if(Game.car){Game.car.vx=Game.car.vy=0}
  Render.snap();Hud.mapDirty=true;Game.say('Angekommen')}
};
function nz2(v){return round(v*100)/100}
