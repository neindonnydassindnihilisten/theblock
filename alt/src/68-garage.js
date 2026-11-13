/* Aufstieg (Ruf) und Autohändler mit Garage */
/* Ruf: kleine Dinger bringen Ruf, große Dinger (Heists) brauchen ihn */
const RUF_FOR={taxi:1,kurier:1,deal:1,rob:2,block:2,auftrag:3,heist:10};
const Ruf={
 add(n,why){if(Net.client||!n)return;const old=Game.ruf||0;Game.ruf=old+n;Hud.dirty=true;const p=Game.player;if(p&&!p.dead)Fx.text('Ruf +'+n,p.x,p.y-1.05,'#8a3fd1',.36);
  for(const k of HEIST_ORDER){const h=HEIST[k];if(old<h.ruf&&Game.ruf>=h.ruf&&this.prev(k)){Hud.banner('NEUES GROSSES DING',`${h.name} ist frei. Frag beim Hehler.`);Snd.play('mission',.6)}}void why},
 prev(k){const i=HEIST_ORDER.indexOf(k);return i<=0||(Heist.done[HEIST_ORDER[i-1]]||0)>0},
 /* null = frei, sonst der Grund */
 lock(k){const h=HEIST[k],r=Game.ruf||0;if(r<h.ruf)return`Ab Ruf ${h.ruf} (du hast ${r}). Erst kleine Dinger drehen: Taxi, Kurier, Aufträge, Überfälle.`;
  if(!this.prev(k)){const pk=HEIST_ORDER[HEIST_ORDER.indexOf(k)-1];return`Erst den ${HEIST[pk].name} schaffen.`}return null}};
/* Autohändler: Preise sind Platzhalter */
/* Preise aus der Preisliste (05-preise.js), sortiert nach Preis */
const AUTOS=Object.entries(PREIS.auto).sort((a,b)=>a[1]-b[1]);
/* Werkstatt (V56): Tuning in Stufen. Jedes getunte Auto bekommt eine eigene Kopie seiner Fahrwerte (c.d), das Original bleibt in CARS. */
const TUNING={
 motor:{name:'Motor',stufen:[['Sportluftfilter','luftfilter','Atmet freier: etwas mehr Zug und Spitze.'],['Turbolader','turbo','Pfeift und schiebt. Deutlich mehr Zug und Spitze.'],['Rennmotor','motor','Komplett neues Herz. Zieht wie Hölle.']],top:.07,acc:.14},
 bremsen:{name:'Bremsen',stufen:[['Gelochte Scheiben','bremse','Steht früher.'],['Rennbremse','bremse','Steht sofort, auch aus dem Vollen.']],brake:.18},
 reifen:{name:'Reifen',stufen:[['Breitreifen','slicks','Mehr Grip in den Kurven.'],['Slicks','slicks','Klebt auf der Straße. Drift bleibt möglich.']],grip:.12,turn:.07},
 panzer:{name:'Panzerung',stufen:[['Rammbock','rammbock','Vorn drauf: weniger Schaden beim Rammen, Leute fliegen weiter.'],['Panzerplatten','panzer','Hält viel mehr aus. Schwerer.']],hp:.35,mass:.12},
 nitro:{name:'Nitro',stufen:[['Lachgasflasche','lachgas','Umschalt halten: Nitro.']]}};
const TUNING_ORDER=['motor','bremsen','reifen','panzer','nitro'];
const Tuning={
 clean(t){const o={};if(!t||typeof t!=='object')return o;for(const k of TUNING_ORDER){const n=t[k]|0;if(n>0)o[k]=min(n,TUNING[k].stufen.length)}return o},
 any(t){return !!t&&TUNING_ORDER.some(k=>t[k]>0)},
 /* Fahrwerte neu aus dem Original rechnen; hp wächst mit, Schaden bleibt im Verhältnis */
 apply(c,t){t=this.clean(t);const d0=CARS[c.type],ratio=c.maxhp?c.hp/c.maxhp:1;if(!this.any(t)){if(c.d!==d0){c.d=d0;c.maxhp=d0.hp;c.hp=d0.hp*ratio}c.tune=null;return c}
  const d=Object.assign({},d0),T=TUNING;
  if(t.motor){d.top*=1+T.motor.top*t.motor;d.acc*=1+T.motor.acc*t.motor}
  if(t.bremsen)d.brake*=1+T.bremsen.brake*t.bremsen;
  if(t.reifen){d.grip*=1+T.reifen.grip*t.reifen;d.turn*=1+T.reifen.turn*t.reifen}
  if(t.panzer){d.hp*=1+T.panzer.hp*(t.panzer-1);d.mass*=1+T.panzer.mass*t.panzer}
  if(t.nitro)d.nitro=true;
  c.d=d;c.maxhp=d.hp;c.hp=d.hp*ratio;c.tune=t;return c},
 price(k,n){const a=PREIS.tuning[k];return a[min(n,a.length)-1]},
 /* Schadensfaktor durch Rammbock/Platten */
 dmg(c){const t=c.tune;return t&&t.panzer?1-.22*t.panzer:1},
 /* Reparatur in der Werkstatt: anteilig nach Schaden */
 repair(c){return round((1-c.hp/c.maxhp)*PREIS.werkstatt/10)*10}};
/* Baumarkt (V56): Werkzeug fürs Vorbereiten. Wirkungen sind Platzhalter (Vorschlag), Masken werden verbraucht. */
const WERKZEUG={
 brecheisen:{name:'Brecheisen',info:'Beim Juwelier musst du kein Werkzeug mehr holen. Bleibt dir.'},
 bolzenschneider:{name:'Bolzenschneider',info:'Tresore gehen 40 % schneller auf. Bleibt dir.'},
 flex:{name:'Flex',info:'Hecktüren und Tresore: doppelt so schnell. Akku hält ewig. Bleibt dir.'},
 vorschlag:{name:'Vorschlaghammer',info:'Kassen bei Überfällen sind in 4 statt 7 Sekunden leer. Bleibt dir.'},
 klebeband:{name:'Panzertape',info:'Hält alles zusammen: jede Arbeit vor Ort geht 15 % schneller. Bleibt dir.'},
 seil:{name:'Seil',info:'Hinten raus: bei Heists mit Zeitlimit 30 % mehr Zeit. Bleibt dir.'},
 maske:{name:'Sturmhaube',info:'Ein Überfall oder Heist fängt mit weniger Fahndung an. Wird dabei verbraucht.',n:3},
 tasche:{name:'Sporttasche',info:'Mit Beute läufst du nicht mehr langsamer. Bleibt dir.'}};
const WERKZEUG_ORDER=['brecheisen','bolzenschneider','flex','vorschlag','klebeband','seil','maske','tasche'];
const Werkzeug={
 get(){return Game.werkzeug=Game.werkzeug||{}},
 has(k){return(this.get()[k]|0)>0},
 add(k){const w=this.get();w[k]=(w[k]|0)+(WERKZEUG[k].n||1)},
 use(k){const w=this.get();if(!w[k])return false;if(WERKZEUG[k].n){w[k]--;Game.say(`${WERKZEUG[k].name} benutzt. Noch ${w[k]}.`)}return true},
 /* wie schnell eine Arbeit vor Ort geht (Heist.hold): Tresor, Hecktür … */
 speed(label){let m=1;if(this.has('klebeband'))m*=1.15;if(/tresor/i.test(label)){if(this.has('flex'))m*=2;else if(this.has('bolzenschneider'))m*=1.4}else if(/tür/i.test(label)&&this.has('flex'))m*=2;return m},
 save(){const o={};for(const k of WERKZEUG_ORDER)if(this.has(k))o[k]=this.get()[k]|0;return o},
 load(o){Game.werkzeug={};if(o&&typeof o==='object')for(const k of WERKZEUG_ORDER)if((o[k]|0)>0)Game.werkzeug[k]=min(o[k]|0,9)}};
const Garage={out:{},
 reset(){this.out={}},
 price(type){const a=AUTOS.find(q=>q[0]===type);return a?a[1]:CARS[type].val*20},
 fix(e){return round(this.price(e.type)*PREIS.reparatur/10)*10},
 save(){this.sync();return(Game.garage||[]).map(e=>({type:e.type,color:e.color,pat:e.pat||'',rim:e.rim||'',broken:!!e.broken,tune:Tuning.clean(e.tune)}))},
 load(a){Game.garage=Array.isArray(a)?a.filter(e=>e&&CARS[e.type]&&AUTOS.some(q=>q[0]===e.type)).slice(0,12).map(e=>({type:e.type,color:typeof e.color==='string'?e.color.slice(0,9):pick(CARPAL),pat:['streifen','karo','flammen'].includes(e.pat)?e.pat:'',rim:typeof e.rim==='string'&&/^#[0-9a-f]{6}$/i.test(e.rim)?e.rim:'',broken:!!e.broken,tune:Tuning.clean(e.tune)})):[];this.out={}},
 /* Farbe vom Lackierer übernehmen, kaputte Autos merken */
 sync(){const G=Game.garage||[];for(const i in this.out){const c=this.out[i],e=G[i];if(!e||!c)continue;if(c.dead){e.broken=true;delete this.out[i]}else{e.color=c.color;e.pat=c.pat||'';e.rim=c.rim||'';e.tune=Tuning.clean(c.tune)}}},
 step(dt){if((this.t=(this.t||0)-dt)>0)return;this.t=.5;this.sync()},
 spawnAt(s,i){const e=Game.garage[i];if(!e)return null;const old=this.out[i];
  if(old&&!old.dead){if(old===Game.car){Game.say('Du sitzt doch schon drin.');return null}old.keep=false;old.remove=0;old.dead=true}
  const n=laneNear(s.x,s.y,0,9);const c=spawnCar(e.type,n?n.p.x:s.x+1,n?n.p.y:s.y,n?nodeAngle(n):0,e.color);c.keep=true;c.mine=true;c.gid=i;c.ai=null;c.pat=e.pat||'';c.rim=e.rim||'';Tuning.apply(c,e.tune);this.out[i]=c;
  Fx.confetti(c.x,c.y,10);Snd.play('door',.6);return c},
 sold(c){const i=c.gid;if(i===undefined)return;Game.garage.splice(i,1);const o={};for(const k in this.out){const v=this.out[k];if(+k<i)o[k]=v;else if(+k>i){o[k-1]=v;v.gid=k-1}}this.out=o},
 /* Laden */
 dlg(s){if(Net.client){Game.say('Autos kaufen geht nur beim Gastgeber.');return}this.sync();const G=Game.garage=Game.garage||[];
  const buy=AUTOS.map(([k,p])=>`<button class="shoprow sk" data-b="${k}" ${p>Game.money||G.length>=12?'disabled':''}><b>${esc(CARS[k].name)}</b><span>${CARS[k].nitro?'mit Nitro · ':''}Spitze ${round(CARS[k].top*10)}${G.some(e=>e.type===k)?' · hast du':''}</span><span>${fmt(p)}</span></button>`).join('');
  const own=G.map((e,i)=>{const c=this.out[i],here=c&&!c.dead;return`<button class="shoprow sk" data-g="${i}" ${e.broken&&this.fix(e)>Game.money?'disabled':''}><b><i class="carDot" style="background:${esc(e.color)}"></i>${esc(CARS[e.type].name)}</b><span>${e.broken?'kaputt · reparieren und holen':here?'steht irgendwo in der Stadt':'in der Garage'}</span><span>${e.broken?fmt(this.fix(e)):'Holen'}</span></button>`}).join('');
  const m=UI.slip({title:SHOPS.autos.name,sub:`Kasse: ${fmt(Game.money)} · Garage: ${G.length}/12`,wide:true,body:`<h3 class="slipH">Kaufen</h3><div class="table">${buy}</div>${G.length?`<h3 class="slipH">Deine Garage</h3><div class="table">${own}</div>`:''}`,buttons:[{t:'Tschüss',pri:true,fn:()=>UI.closeModal()}]});
  m.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const k=b.dataset.b,p=this.price(k);if(Game.money<p||G.length>=12)return;Game.money-=p;Hud.dirty=true;Snd.play('cash');
   G.push({type:k,color:CARS[k].color||pick(CARPAL),broken:false});UI.closeModal();this.spawnAt(s,G.length-1);Hud.banner(CARS[k].name.toUpperCase(),'Gehört dir. Steht vor dem Laden.');Game.autosave()});
  m.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const i=+b.dataset.g,e=G[i];if(e.broken){const f=this.fix(e);if(Game.money<f)return;Game.money-=f;e.broken=false;Hud.dirty=true;Snd.play('cash')}
   UI.closeModal();if(this.spawnAt(s,i))Game.say(`${CARS[e.type].name} steht vor dem Laden.`)})},
 /* Radar und Karte: eigene Autos als kleiner Punkt in Wagenfarbe */
 radar(g,P,inR){for(const i in this.out){const c=this.out[i];if(!c||c.dead||c===Game.car||!inR(c))continue;const[x,y]=P(c);g.fillStyle=c.color;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();rrect(g,x-7,y-5,14,10,3);g.fill();g.stroke()}},
 /* Hinweisfeld auf der Karte: eigene Autos, die draußen stehen */
 pickMap(test){for(const i in this.out){const c=this.out[i];if(!c||c.dead||c===Game.car)continue;
  test(c,CARS[c.type].name,'aus der Garage',c.color)}},
 mapIcons(g,sx,sy,vis,d){for(const i in this.out){const c=this.out[i];if(!c||c.dead||c===Game.car||!vis(c))continue;g.fillStyle=c.color;g.strokeStyle='#fff';g.lineWidth=2.5*d;g.beginPath();rrect(g,sx(c)-8*d,sy(c)-6*d,16*d,12*d,3*d);g.fill();g.stroke()}}};
