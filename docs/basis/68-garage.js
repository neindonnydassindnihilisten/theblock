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
const AUTOS=[['moped',900],['klammer',1200],['kritz',2500],['van',3500],['taxi',4500],['eis',5000],['limo',12000],['sport',25000],['crew',35000]];
const Garage={out:{},
 reset(){this.out={}},
 price(type){const a=AUTOS.find(q=>q[0]===type);return a?a[1]:CARS[type].val*8},
 fix(e){return round(this.price(e.type)*.2/50)*50},
 save(){this.sync();return(Game.garage||[]).map(e=>({type:e.type,color:e.color,pat:e.pat||'',rim:e.rim||'',broken:!!e.broken}))},
 load(a){Game.garage=Array.isArray(a)?a.filter(e=>e&&CARS[e.type]&&AUTOS.some(q=>q[0]===e.type)).slice(0,12).map(e=>({type:e.type,color:typeof e.color==='string'?e.color.slice(0,9):pick(CARPAL),pat:['streifen','karo','flammen'].includes(e.pat)?e.pat:'',rim:typeof e.rim==='string'&&/^#[0-9a-f]{6}$/i.test(e.rim)?e.rim:'',broken:!!e.broken})):[];this.out={}},
 /* Farbe vom Lackierer übernehmen, kaputte Autos merken */
 sync(){const G=Game.garage||[];for(const i in this.out){const c=this.out[i],e=G[i];if(!e||!c)continue;if(c.dead){e.broken=true;delete this.out[i]}else{e.color=c.color;e.pat=c.pat||'';e.rim=c.rim||''}}},
 step(dt){if((this.t=(this.t||0)-dt)>0)return;this.t=.5;this.sync()},
 spawnAt(s,i){const e=Game.garage[i];if(!e)return null;const old=this.out[i];
  if(old&&!old.dead){if(old===Game.car){Game.say('Du sitzt doch schon drin.');return null}old.keep=false;old.remove=0;old.dead=true}
  const n=laneNear(s.x,s.y,0,9);const c=spawnCar(e.type,n?n.p.x:s.x+1,n?n.p.y:s.y,n?nodeAngle(n):0,e.color);c.keep=true;c.mine=true;c.gid=i;c.ai=null;c.pat=e.pat||'';c.rim=e.rim||'';this.out[i]=c;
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
