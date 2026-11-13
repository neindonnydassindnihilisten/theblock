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
  const tabs=[['uber','Übersicht'],['akt','Aktivitäten'],['cheats','Cheats'],['autos','Fahrzeuge'],['orte','Orte'],['lines','Sprüche'],['theme','Farben'],['welt','Welt']]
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


 /* ---------------- Aktivitäten: alles direkt anspielen (Wunsch des Projektinhabers) ---------------- */
 /* Jeder Knopf stellt kurz alles bereit, was nötig ist (Geld, Waffe, Ware, Ort), und startet die Sache sofort.
    Sperren wie Ruf, Respekt, Kosten oder „zu heiß“ werden dabei übergangen. */
 view_akt(){
  const G=Game,run=[Taxi.ride&&'Taxi ('+Taxi.ride.ph+')',Jobs.job&&(Jobs.job.k==='taxi'?'Taxi-Job':'Kurier'),M.cur&&(M.cur.heist?'Heist '+HEIST[M.cur.heist].name:'Auftrag'),G.war&&'Revierkampf',G.rob&&'Überfall'].filter(Boolean);
  const tpl=[['kurier','Kurier'],['klau','Auto klauen'],['ziel','Zielperson'],['aufraeumen','Aufräumen'],['bombe','Autobombe'],['konvoi','Konvoi'],['taxi','Fahrgast'],['rennen','Rennen'],['tags','Tags crossen'],['schutz','Beschützen']];
  return `${this.row('Läuft gerade',`<b class="devclock" style="font-size:15px">${esc(run.join(', ')||'nichts')}</b>`)}
  ${this.row('',this.btn('aim','Zum Ziel springen')+this.btn('stopall','Alles abbrechen'))}
  ${this.row('Jobs',this.btn('taxiruf','Taxi rufen')+this.btn('taxijob','Taxi-Job')+this.btn('kurierjob','Kurier-Job'))}
  ${this.row('Telefon-Aufträge',tpl.map(([k,n])=>this.btn('m_'+k,n)).join(''))}
  ${this.row('Heists',HEIST_ORDER.map(k=>this.btn('h_'+k,HEIST[k].name)).join('')+this.btn('hmenu','Zettel beim Hehler'))}
  ${this.row('Straße',this.btn('rob','Kiosk überfallen')+this.btn('robimbiss','Laden überfallen')+this.btn('ticken','Ticken')+this.btn('drehen','Drehen')+this.btn('buendeln','Bündeln'))}
  ${this.row('Finden',this.btn('versteck','Nächstes Versteck')+this.btn('penner','Penner mit 3 Flaschen')+this.btn('immo','Immobilie kaufen')+(typeof Indoor!=='undefined'&&Indoor.halls.length?this.btn('halleRein','Lagerhalle betreten'):'')+this.btn('treff','Zum Tuningtreffen')+this.btn('rennen','Rennen starten'))}
  ${this.row('Läden',this.btn('tausch','Tauschbörse')+this.btn('autos','Autohändler')+this.btn('bus','Bushaltestelle'))}
  ${this.row('Crews',this.btn('war','Revierkampf')+this.btn('tag','Block taggen')+this.btn('cops','4 Sterne, Bullen sofort'))}
  ${this.row('Leben in der Stadt',this.btn('sc_beat','Prügelei')+this.btn('sc_snatch','Handtaschenraub')+this.btn('sc_crash','Unfall')+this.btn('sc_deal','Deal')+this.btn('cypher','Breakdance')+this.btn('conga','Polonaise')+this.btn('gitarre','Gitarre'))}
  <p class="devnote">Jeder Knopf holt sich, was er braucht (Geld, Waffe, Ware, Ort) und startet sofort. Ruf, Respekt, Kosten und Wartezeiten werden übergangen. Danach schließt sich das Menü.</p>`},
 wire_akt(e){
  const G=Game,p=()=>G.player,D=o=>{const q=p();return q?hypot(o.x-q.x,o.y-q.y):0},near=a=>a.slice().sort((x,y)=>D(x)-D(y))[0];
  const go=(x,y)=>this.goto(x,y);
  /* neben einen Ort stellen: freies Feld so nah wie möglich, damit man nicht in einer Wand landet */
  const stand=o=>{let best=null,bd=9;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=floor(o.x)+a+.5,y=floor(o.y)+b+.5;if(!roamT(tileAt(x,y))||solidAt(x,y))continue;const d=hypot(x-o.x,y-o.y);if(d<bd){bd=d;best={x,y}}}
   const q=best||{x:o.x,y:o.y+.8};go(q.x,q.y-(G.car?0:.8))},arm=()=>{if(!G.isArmed()){G.inv.pistole=max(G.inv.pistole||0,24);G.wp='pistole'}};
  const free=()=>{if(G.car)G.exitCar();if(Taxi.ride)Taxi.reset()};
  const shop=k=>near(G.shops.filter(s=>s.s===k));
  const acts={
   aim:()=>{const t=Jobs.job?Jobs.target():M.target()||(G.war&&G.war.b?{x:G.war.b.cx,y:G.war.b.cy}:null)||(Taxi.ride&&Taxi.ride.ph==='pick'?Taxi.ride.c:null);if(!t){G.say('Gerade kein Ziel');return false}go(t.x,t.y)},
   stopall:()=>{if(Taxi.ride)Taxi.reset();if(Jobs.job)Jobs.stop('Abgebrochen.');if(M.cur)M.fail('Abgebrochen im Dev-Menü');if(G.war)G.endWar(false);G.rob=null;G.wanted=0;G.heat=0;
    /* Bullen, die schon da sind, ziehen ab */World.peds=World.peds.filter(q=>q.team!==COP||q.isPlayer||q.car===G.car&&G.car);World.cars=World.cars.filter(c=>c===G.car||(c.type!=='cop'&&c.type!=='panzer'));World.copsActive=[];return false},
   taxiruf:()=>{free();G.wanted=0;const c=Jobs.curb(p(),0,10);if(c)go(c.x,c.y);setTimeout(()=>Taxi.hail(),50)},
   taxijob:()=>{free();if(M.cur||Jobs.job){G.say('Erst das Laufende beenden');return false}const q=p(),n=laneNear(q.x,q.y,1,8)||laneNearAhead(q);if(!n)return false;
    const c=spawnCar('taxi',n.p.x,n.p.y,nodeAngle(n));c.ai=null;c.keep=true;q.x=c.x;q.y=c.y;G.enterCar(c);if(G.car===c){G.seat='drive';Jobs.startTaxi()}},
   kurierjob:()=>{free();if(M.cur||Jobs.job){G.say('Erst das Laufende beenden');return false}const s=shop('bude');if(s)Jobs.startKurier(s)},
   hmenu:()=>{G.money=max(G.money,HEIST.bank.cost);Heist.menu()},
   rob:()=>{free();const s=shop('bude');if(!s)return false;stand(s);arm();s.robT=0;Street.startRob(s,PREIS.ueberfall.kiosk)},
   robimbiss:()=>{free();const o=near((Street.estates||[]).filter(e=>IMMO[e.type].rob&&!e.own));if(!o){G.say('Kein Laden zum Überfallen');return false}stand(o);arm();o.robT=0;Street.startRob(o,IMMO[o.type].rob)},
   ticken:()=>{free();G.ware=G.ware||{};for(const k of WARE_ORDER.slice(0,3))G.ware[k]=(G.ware[k]||0)+3;
    const q=p(),c=near(World.peds.filter(o=>!o.dead&&!o.car&&o.team===NONE&&o.state==='wander'&&!o.keep&&!o.bought));
    if(c){c.x=q.x+cos(q.a||0)*.8;c.y=q.y+sin(q.a||0)*.8;c.vx=c.vy=0;c.tx=c.x;c.ty=c.y;c.idle=12;if(typeof Civ!=='undefined'&&c.doing)Civ.stop(c)}
    G.say('Ware dabei, Kunde steht vor dir: E drücken')},
   drehen:()=>{free();G.dreh=(G.dreh||0)+5;setTimeout(()=>Roll.open(),50)},
   buendeln:()=>{free();G.wanted=0;Lose.add(3000);setTimeout(()=>Lose.play(),50)},
   versteck:()=>{free();const s=near((Street.secrets||[]).filter(o=>!o.found));if(!s){G.say('Alle Verstecke gefunden');return false}stand(s)},
   penner:()=>{free();G.inv.flasche=(G.inv.flasche||0)+3;const b=near((World.props&&World.props.all||[]).filter(q=>q.k==='bench'&&q.sleep&&!q.dead));if(!b){G.say('Kein Penner gefunden');return false}stand(b)},
   treff:()=>{const p=Game.player;if(!p)return;
    const t=Rennen.treffs.slice().sort((a,b)=>hypot(a.x-p.x,a.y-p.y)-hypot(b.x-p.x,b.y-p.y))[0];
    if(!t){Game.say('Kein Treffpunkt da');return}
    if(!Rennen.nacht())Game.clock=23;        /* die Szene gibt es nur nachts */
    const o=Game.car||p;o.x=t.x;o.y=t.y+(Game.car?0:1.4);o.vx=o.vy=0;Render.snap();this.close()},
   rennen:()=>{const p=Game.player;if(!p)return;
    const t=Rennen.treffs.slice().sort((a,b)=>hypot(a.x-p.x,a.y-p.y)-hypot(b.x-p.x,b.y-p.y))[0];
    if(!t){Game.say('Kein Treffpunkt da');return}
    if(!Rennen.nacht())Game.clock=23;
    if(Game.money<RENN_EINSATZ)Game.addMoney(RENN_EINSATZ*2);
    if(!Game.car){const c=this.spawn('sport');if(c){Game.player.x=c.x;Game.player.y=c.y;Game.enterCar(c)}}
    if(Game.car){Game.car.x=t.x;Game.car.y=t.y;Game.car.vx=Game.car.vy=0;Render.snap()}
    Rennen.start(t);this.close()},
   halleRein:()=>{const p=Game.player;if(!p)return;
    const h=Indoor.halls.slice().sort((a,b)=>hypot(a.door.x-p.x,a.door.y-p.y)-hypot(b.door.x-p.x,b.door.y-p.y))[0];
    if(!h){Game.say('Keine Halle gefunden');return}
    if(Game.car)Game.exitCar();
    p.x=h.door.x;p.y=h.door.y;p.vx=p.vy=0;Render.snap();
    const w=Indoor.warum();if(w){Game.say(w);return}
    Indoor.enter(h);this.close()},
   immo:()=>{free();const o=near((Street.estates||[]).filter(e=>!e.own));if(!o)return false;G.money=max(G.money,Street.price(o)+100);stand(o)},
   tausch:()=>{TT.add('ka',20);TT.add('lp',10);TT.add('cd',5);setTimeout(()=>Tausch.dlg(),50)},
   autos:()=>{free();const s=shop('autos');if(!s)return false;G.money=max(G.money,40000);stand(s);setTimeout(()=>Garage.dlg(s),50)},
   bus:()=>{free();G.wanted=0;const b=near(G.busStops);if(!b)return false;G.money=max(G.money,3000);stand(b);setTimeout(()=>Bus.action(G.player),50)},
   war:()=>{free();if(G.war){G.say('Läuft schon');return false}if(M.cur)M.fail('Abgebrochen im Dev-Menü');const b=near(World.blocks.list.filter(q=>q.claim&&q.owner>=0&&q.owner<3));if(!b)return false;
    const t=b.tag||{x:b.cx,y:b.cy};go(t.x,t.y);arm();G.startWar(b)},
   tag:()=>{free();const b=near(World.blocks.list.filter(q=>q.claim&&q.owner===NONE));if(!b){G.say('Kein freier Block');return false}const t=b.tag||{x:b.cx,y:b.cy};go(t.x,t.y);setTimeout(()=>G.useTag(b),50)},
   cops:()=>{G.heat=max(G.heat||0,160);G.updWanted();G.copsAt=G.t;this.noCops=false},
   cypher:()=>{free();const c=near(G.cyphers||[]);if(!c)return false;for(const[a,b]of[[13,0],[-13,0],[0,13],[0,-13]]){if(walkableT(tileAt(c.x+a,c.y+b))){go(c.x+a,c.y+b-.8);break}}G.way={x:c.x,y:c.y};G.say('Breakdance-Kreis: der Fahne nach')},
   conga:()=>{const q=p(),x=q.x+3,y=q.y;let lead=null;const id=irnd(1,1e6);G.conga={id,left:7,t:0};G.congaAt=World.t;
    for(let k=0;k<7;k++){const o=spawnPed(x+k*.6,y,NONE,{state:'conga',lead,conga:id,fig:pick(CIVFIG).fig});o.tx=o.x;o.ty=o.y;lead=o}},
   gitarre:()=>{free();G.inv.gitarre=1;G.wp='gitarre';Hud.weaponPop&&Hud.weaponPop()}};
  for(const[k]of[['kurier'],['klau'],['ziel'],['aufraeumen'],['bombe'],['konvoi'],['taxi'],['rennen'],['tags'],['schutz']])acts['m_'+k]=()=>{
   free();if(M.cur||Jobs.job){G.say('Erst das Laufende beenden');return false}
   const ph=near(G.phones.filter(q=>G.ownedBy(q.g).length));if(!ph){G.say('Kein Telefon da');return false}
   go(ph.x,ph.y);   /* Aufträge beginnen am Telefon (Beschützen braucht das sogar) */
   const t=TPL[k](ph.g,ph.lvl,ph);if(!t){G.say('Dieser Auftrag passt hier gerade nicht (z. B. zu wenige Blöcke)');return false}
   t.g=ph.g;t.lvl=ph.lvl;t.reward=t.reward*(1+ph.lvl)|0;t.ph=ph;Hud.banner('AUFTRAG (DEV)',GANGS[ph.g].short);M.run(t)};
  for(const k of HEIST_ORDER)acts['h_'+k]=()=>{
   free();if(M.cur){G.say('Erst den Auftrag beenden');return false}if(Jobs.job)Jobs.stop();
   const h=HEIST[k];let m=null;for(let i=0;i<8&&!m;i++)m=Heist['make_'+k]();if(!m){G.say('Gerade keine gute Gelegenheit, noch mal drücken');return false}
   Heist.cd[k]=0;m.heist=k;m.g=-1;m.reward=0;Heist.bag=0;Heist.items=[];Heist.prog=null;
   Hud.banner('HEIST: '+h.name.toUpperCase(),h.brief.split(',')[0]);M.run(m)};
  for(const k of['beat','snatch','crash','deal'])acts['sc_'+k]=()=>{let sc=null;
   /* Für den Test darf die Szene ruhig im Bild anfangen: freien Platz 4 bis 9 Felder vom Spieler suchen */
   const q0=p(),ok3=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(!roamT(tileAt(x+a,y+b)))return false;return true};
   let spot=null;for(let i=0;i<400&&!spot;i++){const an=rnd(TAU),r=rnd(3,13),x=floor(q0.x+cos(an)*r)+.5,y=floor(q0.y+sin(an)*r)+.5;if(ok3(x,y))spot={x,y}}
   const old=Scenes.spot;if(spot)Scenes.spot=()=>spot;try{for(let i=0;i<12&&!sc;i++)sc=SCENES[k]()}finally{Scenes.spot=old}if(!sc){G.say('Hier ist kein Platz dafür');return false}Scenes.list.push(sc);G.way={x:sc.x,y:sc.y};G.say('Szene läuft: der Fahne nach')};
  e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const f=acts[b.dataset.a];if(!f)return;const r=f();Hud.dirty=true;if(r===false){this.render();return}this.close()})},
 /* ---------------- Cheats ---------------- */
 view_cheats(){
  const G=Game;
  return `
  ${this.row('Schalter',
    this.sw('god','Unverwundbar',this.god)+this.sw('ammo','Munition endlos',this.infAmmo)+
    this.sw('nocops','Bullen ignorieren dich',this.noCops))}
  ${this.row('Ausrüstung',
    this.btn('allwp','Alle Waffen')+this.btn('allitem','Alle Sachen')+this.btn('heal','Voll heilen')+this.btn('puste','Puste füllen'))}
  ${this.row('Kohle',
    this.btn('m1','+1.000')+this.btn('m10','+10.000')+this.btn('m100','+100.000')+this.btn('m0','Auf null')+this.btn('lose','+5.000 lose Scheine'))}
  ${this.row('Sammelzeug',
    this.btn('tt1','+10 Kassetten')+this.btn('tt2','+5 Platten')+this.btn('tt3','+2 CDs'))}
  ${this.row('Ruf',
    this.btn('ruf10','+10 Ruf')+this.btn('rufall','Alle Heists frei'))}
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
  <p class="devnote">Spielstand: ${esc(fmt(G.money))} · lose ${esc(fmt(G.lose||0))} · Ruf ${G.ruf||0} · ${G.wanted} Stern(e) · Tempo ×${this.speed}</p>`},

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
   m1:()=>G.addMoney(1000,true),m10:()=>G.addMoney(10000,true),m100:()=>G.addMoney(100000,true),
   lose:()=>Lose.add(5000,'Dev-Menü'),
   tt1:()=>TT.add('ka',10),tt2:()=>TT.add('lp',5),tt3:()=>TT.add('cd',2),
   ruf10:()=>Ruf.add(10,'dev'),
   rufall:()=>{if((G.ruf||0)<HEIST.bank.ruf)Ruf.add(HEIST.bank.ruf-(G.ruf||0),'dev');for(const k of HEIST_ORDER)Heist.done[k]=max(1,Heist.done[k]||0);G.say('Alle Heists frei')},
   m0:()=>{G.money=0},
   w0:()=>{G.wanted=0;G.heat=0},
   wp:()=>{G.heat=[0,10,34,80,150][min(4,G.wanted+1)]+1;G.updWanted()},
   wm:()=>{G.heat=[0,10,34,80,150][max(0,G.wanted-1)]+(G.wanted>1?1:0);G.updWanted()},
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
   ${devIn().halls.length?this.row('Hallen',this.btn('hall','Zur nächsten Lagerhalle'))+`<p class="devnote">Lagerhallen: ${devIn().halls.length} auf der Karte.</p>`:''}`},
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
    ['Drinnen',devIn().on?`Lagerhalle · ${devIn().lvl.guards.filter(q=>!q.dead).length} Wachen`:'nein']])
  +grp('Spieler',[
    ['Leben',p?`${round(p.hp)} / 100`:'–'],
    ['Jacke',p?round(p.armor||0)+' %':'–'],
    ['Puste',round(G.stam*100)+' %'],
    ['Waffe',`${WEAPONS[G.wp].name} · ${G.wp==='faust'?'–':G.inv[G.wp]||0}`],
    ['Leben übrig',G.lives],['Fahndung',G.wanted+' ✗ · Hitze '+round(G.heat||0)],
    ['Im Wagen',c?`${c.d.name} · ${round(hypot(c.vx,c.vy)*3.6)} km/h · Gang ${c.gear||'–'}`:'zu Fuß']])
  +grp('Geld und Sammlung',[
    ['Kohle',fmt(G.money)],['Lose Scheine',fmt(G.lose||0)],
    ['Sammelzeug',`${G.tt?G.tt.ka:0} Kassetten · ${G.tt?G.tt.lp:0} Platten · ${G.tt?G.tt.cd:0} CDs`],
    ['Pfandflaschen',G.inv.flasche||0],['Zeitungen',G.papers.length+' / 10'],
    ['Platten',G.hefte+' / '+G.hefteAll],['Schlüssel',G.cityKey?'ja':'nein'],
    ['Ruf',G.ruf||0],
    ['Läuft gerade',[Taxi.ride&&'Taxi ('+Taxi.ride.ph+')',Jobs.job&&(Jobs.job.k==='taxi'?'Taxi-Job':'Kurier'),M.cur&&(M.cur.heist?'Heist':'Auftrag')].filter(Boolean).join(', ')||'nichts']])
  +grp('Crews',[
    ...[0,1,2].map(g=>[GANGS[g].name,`${round(G.respect[g])} · ${World.blocks?World.blocks.list.filter(q=>q.claim&&q.owner===g).length:0} Blöcke`]),
    ['Eigene Blöcke',World.blocks?World.blocks.list.filter(q=>q.claim&&q.owner===G.myTeam).length:0]])
  +grp('Welt',[
    ['Autos',World.cars.length+' · davon Polizei '+World.cars.filter(q=>q.type==='cop').length],
    ['Figuren',World.peds.length+' · Crews '+World.peds.filter(q=>q.team>=0&&q.team<3).length],
    ['Objekte',World.props?World.props.all.length:0],
    ['Fundstücke',G.picksL.length],
    ['Läden · Telefone',`${G.shops.length} · ${G.phones.length}`],
    ['Haltestellen · Hallen',`${G.busStops.length} · ${devIn().halls.length}`],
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
  if(devIn().on){Game.say('Drinnen geht das nicht');return}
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
  for(const h of devIn().halls)add('Lagerhallen','Halle am Tor',h.door.x,h.door.y,'Seitenansicht');
  for(const t of Rennen.treffs)add('Tuningtreffen','Treffpunkt'+(t.name?' · '+t.name:''),t.x,t.y,Rennen.nacht()?'offen, Rennen möglich':'erst nach Einbruch der Dunkelheit');
  for(const v of Viertel.list())if(v.cx)add('Viertel',v.name,v.cx,v.cy,SCHICHT[v.cls]||'');
  if(World.blocks)for(const b of World.blocks.list){if(!b.claim)continue;
   if(b.owner>=0&&b.owner<3)add('Crew-Blöcke',b.name,b.cx,b.cy,GANGS[b.owner].name)}
  for(const i in Garage.out){const c=Garage.out[i];if(c&&!c.dead)add('Eigene Autos',CARS[c.type].name,c.x,c.y,'aus der Garage')}
  for(const s of (Street.secrets||[]))add('Verstecke',s.where||'Versteck',s.x,s.y,(s.found?'gefunden':s.hint?'Tipp bekannt':'unbekannt')+' · '+s.kind);
  for(const e2 of (Street.estates||[]))add('Immobilien',IMMO[e2.type]?IMMO[e2.type].name:e2.type,e2.x,e2.y,e2.own?'gehört dir':'zu verkaufen');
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
  if(devIn().on)Indoor.leave();
  const p=Game.player;if(!p)return;
  const o=Game.car||p;o.x=x;o.y=y+(Game.car?0:.8);o.vx=o.vy=0;
  if(Game.car){Game.car.vx=Game.car.vy=0}
  Render.snap();Hud.mapDirty=true;Game.say('Angekommen')}
};
function nz2(v){return round(v*100)/100}
/* Lagerhallen und Rennszene kommen aus eigenen Modulen; fehlen sie, bleibt die Liste leer */
function devIn(){return typeof Indoor!=='undefined'?Indoor:{on:false,halls:[],lvl:null}}
