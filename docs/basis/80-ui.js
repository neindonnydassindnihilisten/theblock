/* Anzeigen, Menüs, Speichern */
const Store={db:null,user:null,uid:null,gal:[],galReady:false,unsub:null,saveQ:null,saving:false,
 lsGet(k,d){try{const v=localStorage.getItem('theblock.'+k);return v?JSON.parse(v):d}catch(e){return d}},
 lsSet(k,v){try{localStorage.setItem('theblock.'+k,JSON.stringify(v))}catch(e){}},
 async init(){await this.loadProfile();try{if(!window.claude||!window.claude.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);this.db=db;this.user=user;if(user)this.uid=await user.id();if(db)this.watch();await this.loadProfile();UI.refreshTitle(true)}catch(e){}},
 async loadProfile(){let p=this.lsGet('profile',null);const c=this.mine();if(c){try{const d=await c.doc('profile').get();if(d.exists){const v=d.data();if(!p||(v.at||0)>(p.at||0))p=v}}catch(e){}}if(!p)return;if(p.look)Object.assign(Style.look,p.look);if(Array.isArray(p.unl))Style.unl=p.unl.filter(q=>typeof q==='string').slice(0,80);if(Style.look.kit)KIT.apply(Style.look);Style.hasProfile=true;Tag.name=p.name||'';if(p.col)Tag.col=p.col;if(p.tag)await Tag.loadUrl(p.tag)},
 saveProfile(){let tag='';try{tag=Tag.cv?Tag.cv.toDataURL('image/png'):''}catch(e){}const p={look:Style.look,name:Tag.name,col:Tag.col,tag,unl:Style.unl||[],at:Date.now()};this.lsSet('profile',p);const c=this.mine();if(c)c.doc('profile').set(p).catch(()=>{})},
 watch(){try{this.unsub=this.db.collection('levels').orderBy('at','desc').limit(80).onSnapshot(s=>{this.gal=s.docs.map(d=>({id:d.id,...d.data()}));this.galReady=true;UI.onGallery&&UI.onGallery()},()=>{this.galReady=true})}catch(e){}},
 mine(){return this.uid?this.db&&this.db.collection('data/users/'+this.uid):null},
 async loadGame(level){let a=this.lsGet('save.'+level,null);const c=this.mine();if(c){try{const d=await c.doc('save-'+level).get();if(d.exists){const v=d.data();if(!a||(v.at||0)>(a.at||0))a=v}}catch(e){}}return a},
 saveGame(s){this.lsSet('save.'+s.level,s);this.saveQ=s;this.flush()},
 async flush(){if(this.saving||!this.saveQ)return;const c=this.mine();if(!c)return;const s=this.saveQ;this.saveQ=null;this.saving=true;try{await c.doc('save-'+s.level).set(s)}catch(e){}this.saving=false;this.flush()},
 async ownLevels(){let a=this.lsGet('levels',[]);const c=this.mine();if(c){try{const q=await c.get();const m=new Map(a.map(x=>[x.id,x]));for(const d of q.docs){if(!d.id.startsWith('lvl-'))continue;const v={id:d.id,...d.data()};const o=m.get(d.id);if(!o||(v.at||0)>(o.at||0))m.set(d.id,v)}a=[...m.values()]}catch(e){}}return a.sort((x,y)=>(y.at||0)-(x.at||0))},
 async saveLevel(o){const a=this.lsGet('levels',[]).filter(x=>x.id!==o.id);a.push(o);this.lsSet('levels',a);const c=this.mine();if(c){try{await c.doc(o.id).set({name:o.name,code:o.code,at:o.at})}catch(e){}}},
 async delLevel(id){this.lsSet('levels',this.lsGet('levels',[]).filter(x=>x.id!==id));const c=this.mine();if(c){try{await c.doc(id).delete()}catch(e){}}},
 async publish(o){if(!this.db)throw new Error('Die Galerie ist hier nicht erreichbar.');await this.db.collection('levels').doc(o.id.replace('lvl-','g-')).set(o)},
 async unpublish(id){if(this.db)await this.db.collection('levels').doc(id).delete()}};
/* Armaturen am rechten Rand: Lenkrad dreht mit, Schaltknüppel fährt durch die H-Kulisse */
const Dash={wa:0,kx:0,ky:0,on:false,
 /* Kulisse: 1 oben links, 2 unten links, 3 oben rechts, R unten rechts; Leerlaufgasse in der Mitte */
 pos:{1:[70,268],2:[70,428],3:[190,268],R:[190,428]},mid:348,
 init(){const cv=$('#hDrive');if(!cv||this.cv)return;this.cv=cv;this.g=cv.getContext('2d');[this.kx,this.ky]=this.pos[1];
  cv.addEventListener('pointerdown',e=>{if(!Game.car||Game.seat==='pass')return;e.preventDefault();e.stopPropagation();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width,y=(e.clientY-r.top)*cv.height/r.height;
   if(y<200)return;let best=null,bd=1e9;for(const k in this.pos){const[px,py]=this.pos[k],d=hypot(px-x,py-y);if(d<bd){bd=d;best=k}}if(best)Game.shift(best==='R'?'R':+best)})},
 wob(g,f,n=2){for(let i=0;i<n;i++){g.save();g.translate(rnd(-.8,.8),rnd(-.8,.8));f(i);g.restore()}},
 frame(dt){const c=Game.car,show=!!c&&Game.seat!=='pass'&&UI.mode==='play';if(!this.cv)this.init();if(!this.cv)return;
  if(this.cv.hidden===show)this.cv.hidden=!show;if(!show)return;
  const g=this.g,W=260,ink='#26262a',paper='rgba(251,251,246,.9)',col=(GANGS[Game.myTeam]||GANGS[CREW]).color;
  this.wa+=((c.steer||0)*1.9-this.wa)*min(1,dt*10);
  const tgt=this.pos[c.gear||1],sp=dt*1100;
  if(abs(this.kx-tgt[0])>1&&abs(this.ky-this.mid)>1)this.ky+=clamp(this.mid-this.ky,-sp,sp);
  else if(abs(this.kx-tgt[0])>1)this.kx+=clamp(tgt[0]-this.kx,-sp,sp);
  else{this.kx=tgt[0];this.ky+=clamp(tgt[1]-this.ky,-sp,sp)}
  g.clearRect(0,0,W,470);g.lineCap='round';g.lineJoin='round';
  /* Lenkrad */
  g.save();g.translate(130,100);g.fillStyle=paper;g.beginPath();g.arc(0,0,92,0,TAU);g.fill();g.rotate(this.wa);
  this.wob(g,i=>{g.strokeStyle=ink;g.lineWidth=i?3:13;g.globalAlpha=i?.6:1;g.beginPath();g.arc(0,0,76,0,TAU);g.stroke()});
  g.strokeStyle=col;g.lineWidth=5;g.globalAlpha=.75;g.beginPath();g.arc(0,0,76,-.25,.25);g.stroke();g.globalAlpha=1;
  g.strokeStyle='#d12f2b';g.lineWidth=12;g.beginPath();g.arc(0,0,76,-Math.PI/2-.13,-Math.PI/2+.13);g.stroke();
  g.strokeStyle=ink;g.lineWidth=9;for(const a of[Math.PI*.5,Math.PI*1.12,-Math.PI*.12]){g.beginPath();g.moveTo(cos(a)*20,sin(a)*20);g.lineTo(cos(a)*72,sin(a)*72);g.stroke()}
  g.fillStyle=col;g.beginPath();g.arc(0,0,24,0,TAU);g.fill();this.wob(g,()=>{g.lineWidth=3;g.beginPath();g.arc(0,0,24,0,TAU);g.stroke()});
  g.restore();
  /* Schaltkulisse */
  g.save();g.fillStyle=paper;g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.roundRect?g.roundRect(18,222,224,236,22):g.rect(18,222,224,236);g.fill();g.stroke();
  g.strokeStyle='rgba(42,120,214,.18)';g.lineWidth=1.5;for(let x=30;x<240;x+=18){g.beginPath();g.moveTo(x,226);g.lineTo(x,454);g.stroke()}for(let y=234;y<456;y+=18){g.beginPath();g.moveTo(22,y);g.lineTo(238,y);g.stroke()}
  const P=this.pos,slot=(a,b)=>{g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()};
  this.wob(g,i=>{g.strokeStyle=ink;g.lineWidth=i?2:15;g.globalAlpha=i?.5:.85;slot(P[1],P[2]);slot(P[3],P.R);slot([70,this.mid],[190,this.mid])});
  g.fillStyle=ink;g.font='bold 34px "Permanent Marker","Caveat",cursive';g.textAlign='center';g.textBaseline='middle';
  for(const k in P){const[x,y]=P[k],on=String(c.gear||1)===k;g.fillStyle=on?(k==='R'?'#d12f2b':col):'rgba(38,38,42,.55)';g.fillText(k,x+(x<130?-34:34),y)}
  /* Knüppel: Stange von der Mitte, Kugel mit Gang */
  const bx=130,by=this.mid;g.strokeStyle='#555';g.lineWidth=10;g.beginPath();g.moveTo(bx+(this.kx-bx)*.35,by+(this.ky-by)*.35);g.lineTo(this.kx,this.ky);g.stroke();
  g.fillStyle='rgba(30,32,40,.25)';g.beginPath();g.ellipse(this.kx+4,this.ky+6,26,22,0,0,TAU);g.fill();
  g.fillStyle=c.gear==='R'?'#d12f2b':'#26262a';g.beginPath();g.arc(this.kx,this.ky,25,0,TAU);g.fill();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;g.beginPath();g.arc(this.kx-6,this.ky-7,12,3.4,4.6);g.stroke();
  g.fillStyle='#fff';g.font='bold 24px "Permanent Marker","Caveat",cursive';g.fillText(String(c.gear||1),this.kx,this.ky+1);
  g.restore()}};
/* Speichern = Seite vom Block abreißen. Oben am Leimrand bleiben die Reste stehen, mit jedem Speichern einer mehr. */
const Tear={busy:false,
 /* Leimrand und Seitenreste zeichnen (deterministisch je Rest, damit sie nicht flackern) */
 stubs(){const cv=$('#hStubs');if(!cv)return;const show=UI.mode==='play';cv.hidden=!show;if(!show)return;
  const d=min(2,window.devicePixelRatio||1),W=cv.clientWidth||innerWidth,H=30;if(cv.width!==round(W*d)){cv.width=round(W*d);cv.height=H*d}
  const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const n=Game.tears||0,vis=min(n,24);
  /* Reste: ältere weiter hinten, jeder mit eigener Risskante */
  for(let k=0;k<vis;k++){const idx=n-vis+k,r=RNG(idx*977+13),depth=7+r()*8+min(6,vis-k)*.7,top=4+k*.22;
   g.fillStyle=`hsl(48,${20+r()*15}%,${93-r()*5}%)`;g.strokeStyle='rgba(60,60,70,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(0,top);g.lineTo(W,top);
   let x=W;const step=5+r()*4;while(x>0){x-=step*(.5+r());g.lineTo(max(0,x),top+depth*(.55+r()*.6))}g.lineTo(0,top);g.closePath();g.fill();g.stroke();
   g.strokeStyle='rgba(169,196,222,.45)';g.lineWidth=.7;for(let gx=(idx*7)%18;gx<W;gx+=18){g.beginPath();g.moveTo(gx,top);g.lineTo(gx,top+depth*.5);g.stroke()}}
  /* Leimrand */
  g.fillStyle='#4a4038';g.fillRect(0,0,W,6);g.fillStyle='rgba(255,255,255,.12)';for(let x=0;x<W;x+=3)g.fillRect(x,1+(x*7%3),1.2,1);
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,6,W,1.5)},
 /* Abriss: die aktuelle Seite (das Bild der Stadt) reißt von links nach rechts ab und fällt weg */
 rip(done){if(this.busy){done&&done();return}this.busy=true;const src=$('#cv'),pg=$('#tearPage');
  const W=src.width,H=src.height;pg.width=W;pg.height=H;const g=pg.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(src,0,0);
  const sc=W/(src.clientWidth||W),cut=30*sc,r=RNG(Date.now()&65535);
  /* Risskante oben: Zacken ausschneiden, weiße Papierfasern dran */
  g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,0);g.lineTo(W,0);let x=W;const pts=[];while(x>0){x-=(5+r()*6)*sc;pts.push([max(0,x),cut*(.45+r()*.55)])}
  for(const[a,b]of pts)g.lineTo(a,b);g.lineTo(0,0);g.fill();g.globalCompositeOperation='source-over';
  g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2.5*sc;g.beginPath();g.moveTo(W,cut*.7);for(const[a,b]of pts)g.lineTo(a,b+1.5*sc);g.stroke();
  g.strokeStyle='rgba(38,38,42,.5)';g.lineWidth=1*sc;g.beginPath();g.moveTo(W,cut*.7);for(const[a,b]of pts)g.lineTo(a,b+3*sc);g.stroke();
  pg.hidden=false;pg.style.transformOrigin='100% 0';pg.style.transform='none';pg.style.filter='drop-shadow(0 6px 10px rgba(0,0,0,.35))';
  Snd.play('rip');const t0=performance.now(),D1=420,D2=760;let stubbed=false;
  const tick=()=>{const t=performance.now()-t0;
   if(t<D1){/* reißt ab: linke Ecke hebt sich, Seite dreht um die rechte obere Ecke */const k=t/D1,e=k*k;pg.style.transform=`rotate(${-e*7}deg) translate(${-e*12}px,${e*26}px)`}
   else{if(!stubbed){stubbed=true;done&&done()}const k=min(1,(t-D1)/D2),e=k*k;pg.style.transform=`rotate(${-7-e*18}deg) translate(${-12-e*140}px,${26+e*innerHeight*1.15}px)`;pg.style.opacity=String(1-max(0,k-.6)/.4)}
   if(t<D1+D2)requestAnimationFrame(tick);else{pg.hidden=true;pg.style.opacity='1';this.busy=false}};
  requestAnimationFrame(tick)}};
const Hud={dirty:true,mapDirty:true,t:0,tt:0,bt:0,zt:0,bl:0,base:null,
 show(){$('#hud').hidden=false;$('#hLose').onclick=()=>Lose.ask();this.mapDirty=true;this.dirty=true;const respEl=$('#hResp');respEl.innerHTML=[0,1,2].map(g=>`<div class="rs"><b>${GANGS[g].short}</b><div class="rt" id="rt${g}"><i></i></div></div>`).join('')+'<div class="rs ruf"><b>Ruf</b><div class="rt" id="rtRuf"><i></i><span></span></div></div>'},
 hide(){$('#hud').hidden=true;for(const k of['#hNote','#hWar','#hToast','#hBanner','#hZone','#hBoss','#hRadio','#hHint'])$(k).hidden=true},
 note(s){const n=$('#hNote');this.noteTxt=s;n.hidden=!s;this.renderNote()},
 renderNote(){const n=$('#hNote');if(!this.noteTxt)return;const m=M.cur;n.innerHTML=(m?`<small>${esc(m.heist?"Heist":GANGS[m.g].short)}: ${esc(m.title)}</small>`:'')+esc(this.noteTxt)+(m&&m.timer!=null?`<span id="hTimer">${ceil(m.timer)} s</span>`:'')},
 toast(s){const e=$('#hToast');e.textContent=s;e.hidden=false;this.tt=3.4},
 banner(a,b){const e=$('#hBanner');e.innerHTML=`<b>${esc(a)}</b>`+(b?`<span>${esc(b)}</span>`:'');e.hidden=false;this.bt=3},
 /* Strassenschild beim Betreten eines Viertels */
 dist(v){const e=$('#hDist');if(!e)return;e.innerHTML=`<b>${esc(v.name)}</b><small>${'●'.repeat(v.cls+1)}${'○'.repeat(3-v.cls)} ${esc(SCHICHT[v.cls])}</small>`;e.style.setProperty('--dc',v.def.col);e.hidden=false;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');this.vt=3.4},
 zone(a,b,c){const e=$('#hZone');e.innerHTML=`${esc(a)}<small style="color:${c}">${esc(b)}</small>`;e.hidden=false;this.zt=3.2},
 bossLine(s){const e=$('#hBoss');e.textContent=s;e.hidden=false;this.bl=4},
 pfandPop(){const e=$('#hPfand');if(!e)return;e.classList.add('pop');clearTimeout(this.pfT);this.pfT=setTimeout(()=>e.classList.remove('pop'),140)},
 weaponPop(){this.dirty=true},
 prompt(s){const e=$('#hHint');if(s===this.lastHint)return;this.lastHint=s;e.hidden=!s;if(s)e.textContent=s},
 update(dt){
  Dash.frame(dt);
  if(this.tt>0&&(this.tt-=dt)<=0)$('#hToast').hidden=true;
  if(this.bt>0&&(this.bt-=dt)<=0)$('#hBanner').hidden=true;
  if(this.zt>0&&(this.zt-=dt)<=0)$('#hZone').hidden=true;
  if(this.vt>0&&(this.vt-=dt)<=0)$('#hDist').hidden=true;
  if(this.bl>0&&(this.bl-=dt)<=0)$('#hBoss').hidden=true;
  if((this.t-=dt)>0)return;this.t=.12;
  if(Game.attract||!Game.player)return;
  this.renderNote();this.mini();
  const w=Game.war||Game.raid,we=$('#hWar');
  if(Game.war){we.hidden=false;const W=Game.war;we.textContent=W.phase==='tag'?`${W.b.name}: Sprüh deinen Tag!`:`Revierkampf · Welle ${W.wave}/${W.waves} · noch ${W.foes.length}`+(W.outT>0?` · zurück in ${ceil(18-W.outT)} s`:'')}
  else if(Game.raid){we.hidden=false;we.textContent=`Überfall auf ${Game.raid.b.name}: ${ceil(Game.raid.t)} s`}
  else if(Game.frenzy){we.hidden=false;we.textContent=`Bomber-Rausch · noch ${Game.frenzy.n} · ${ceil(Game.frenzy.t)} s`}
  else we.hidden=true;void w;
  if(Game.car)this.dirty=true;
  const hh=floor(Game.clock),mm=floor((Game.clock%1)*60),ck=hh+':'+(mm<10?'0':'')+mm;
  if(this.ck!==ck){this.ck=ck;$('#phTime').textContent=ck;
   const ph=dayPhase(Game.clock);
   $('#phDay').textContent=hh<5?'Nacht':hh<9?'Morgen':hh<17?'Tag':hh<20?'Abend':'Nacht';
   $('#phone').classList.toggle('nacht',ph.n>.3)}
  Street.hud();
  const pf=$('#hPfand');if(pf){const n=Game.inv.flasche||0;pf.hidden=!!Game.car;
   if($('#pfN').textContent!==''+n)$('#pfN').textContent=n}
  const sprEl=$('#hSprint');if(sprEl){sprEl.hidden=!!Game.car;if(!Game.car){sprEl.firstElementChild.style.width=Game.stam*100+'%';
   sprEl.firstElementChild.style.background=Game.stam<.2?'#e81f18':'#0f6ae0'}}
  if(!this.dirty)return;this.dirty=false;
  {const t=TT.get();
   $('#hMoney').innerHTML=`<span class="cur">${fmt(Game.money)}</span>`+(Game.mult>1?`<span id="hMult">×${Game.mult}</span>`:'');
   const lo=$('#hLose');if(lo){lo.hidden=!(Game.lose>0);lo.innerHTML=`<b></b>+${fmtPlain(Game.lose||0)} lose · ${Input.touch?'tippen':'N'}: bündeln`}
   const tt=$('#hTT');if(tt){const v=t.ka+t.lp+t.cd;tt.hidden=!v;tt.innerHTML=`<span class="cur">${t.cd?`<em>${t.cd}</em><i class="cd"></i>`:''}${t.lp?`<em>${t.lp}</em><i class="lp"></i>`:''}${t.ka?`<em>${t.ka}</em><i class="ka"></i>`:''}</span>`}}
  $('#hWanted').textContent='✗'.repeat(Game.wanted);$('#hWanted').classList.toggle('disp',Game.wanted>0&&!Game.copsOut());
  const l=Net.on?0:max(0,Game.lives);
  const pl=$('#hPlayers');pl.hidden=!Net.on;if(Net.on)pl.innerHTML=Net.players().map(q=>`<div><i style="background:${(GANGS[q.team]||GANGS[CREW]).color}"></i><b>${esc(q.name)}${q.me?' (du)':''}</b><span>${fmt(round(q.money||0))}</span></div>`).join('');if($('#hLives').childElementCount!==l)$('#hLives').innerHTML='<i></i>'.repeat(l);
  {const el=$('#rtRuf');if(el){const r=Game.ruf||0,nx=HEIST_ORDER.map(k=>HEIST[k].ruf).find(v=>v>r),pv=[0,...HEIST_ORDER.map(k=>HEIST[k].ruf)].filter(v=>v<=r).pop()||0;el.firstChild.style.width=(nx?clamp((r-pv)/(nx-pv),0,1)*100:100)+'%';const t=nx?`${r}/${nx}`:`${r}`;if(el.lastChild.textContent!==t)el.lastChild.textContent=t}}
  for(let g=0;g<3;g++){const el=$('#rt'+g+' i');if(!el)continue;const r=Game.respect[g];el.style.background=GANGS[g].color;el.style.left=(r<0?50+r/2:50)+'%';el.style.width=abs(r)/2+'%'}
  const p=Game.player,hp=clamp(p.hp,0,100);$('#hHealth i').style.width=hp+'%';$('#hHealth i').style.background=hp<30?'#d12f2b':'#1f9d5a';
  $('#hArmor').hidden=!(p.armor>0);if(p.armor>0)$('#hArmor i').style.width=p.armor+'%';
  const pa=$('#hPaint');pa.hidden=!!Game.car;if(!Game.car){pa.firstElementChild.style.width=Game.paint+'%';pa.firstElementChild.style.background=Tag.col}
  const c=Game.car,ce=$('#hCar'),tu=$('#hTurbo');tu.hidden=!c||!c.d.nitro;if(c)tu.firstElementChild.style.width=Game.turbo*100+'%';ce.hidden=!c;if(c){const v=clamp(c.hp/c.maxhp,0,1);ce.firstElementChild.style.width=v*100+'%';ce.firstElementChild.style.background=v<.3?'#d12f2b':v<.55?'#ef8a17':'#26262a'}
  const wp=WEAPONS[Game.wp],am=Game.wp==='faust'?'':' '+Game.inv[Game.wp];
  {const he=$('#hWeapon'),src=typeof WEAP_SRC!=='undefined'?WEAP_SRC[Game.wp]:null,txt=wp.name+(wp.melee?'':am)+(Game.zettel?` · ${Game.zettel}× Kaution`:'');if(he.dataset.k!==Game.wp+txt){he.dataset.k=Game.wp+txt;he.innerHTML=(src?`<img src="${src}" alt="">`:'')+esc(txt)}}},
 mini(){
  /* Radar: der Ausschnitt rund um dich */
  const cv=$('#mini'),g=cv.getContext('2d'),L=World.L,W=cv.width,R=44;
  if(this.mapDirty||!this.base){this.mapDirty=false;this.base=UI.mapImage()}
  const f=Game.focus(),s=W/(R*2),x0=f.x-R,y0=f.y-R;
  g.fillStyle='#39465a';g.fillRect(0,0,W,W);g.imageSmoothingEnabled=false;g.drawImage(this.base,x0,y0,R*2,R*2,0,0,W,W);g.imageSmoothingEnabled=true;
  const P=q=>[(q.x-x0)*s,(q.y-y0)*s],inR=q=>abs(q.x-f.x)<R&&abs(q.y-f.y)<R;
  for(const k of Game.shops)if(inR(k)){const[x,y]=P(k);shopIcon(g,k.s,x,y,15)}
  for(const t of Rennen.treffs)if(inR(t)){const[x,y]=P(t);Rennen.mapIcon(g,x,y,8,Rennen.nacht())}
  for(const b of Game.busStops)if(inR(b)){const[x,y]=P(b);
   g.fillStyle='#0f6ae0';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();rrect(g,x-8,y-8,16,16,4);g.fill();g.stroke();
   g.fillStyle='#fff';g.fillRect(x-4.5,y-4,9,5);g.fillRect(x-3.5,y+1.5,7,2)}
  Street.radar(g,P,inR);Garage.radar(g,P,inR);
  for(const ph of Game.phones){if(!inR(ph)||!M.allowed(ph)||!Game.ownedBy(ph.g).length)continue;const[x,y]=P(ph);phoneIcon(g,ph,x,y,10)}
  if(Net.on)for(const o of Net.otherPos()){if(!inR(o))continue;const[x,y]=P(o);g.fillStyle=(GANGS[o.team]||GANGS[CREW]).color;g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(x,y,10,0,TAU);g.fill();g.stroke()}
  for(const pg of Game.pings){const col=(GANGS[pg.team]||GANGS[CREW]).color;let[x,y]=P(pg);const out=!inR(pg);
   if(out){const a=atan2(pg.y-f.y,pg.x-f.x),c=W/2-10,e=1/max(abs(cos(a)),abs(sin(a)));x=W/2+cos(a)*c*e;y=W/2+sin(a)*c*e}
   const rr=8+((World.t*1.6)%1)*10;
   g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(x,y,rr,0,TAU);g.stroke();
   g.strokeStyle=col;g.lineWidth=3.5;g.beginPath();g.arc(x,y,rr,0,TAU);g.stroke();
   g.fillStyle=col;g.beginPath();g.arc(x,y,4.5,0,TAU);g.fill()}
  const q=M.target()||Game.hint();
  if(q){let[x,y]=P(q);const out=!inR(q);if(out){const a=atan2(q.y-f.y,q.x-f.x),c=W/2-16,e=1/max(abs(cos(a)),abs(sin(a)));x=W/2+cos(a)*c*e;y=W/2+sin(a)*c*e}g.strokeStyle=COPRED;g.lineWidth=6;g.beginPath();g.arc(x,y,out?10:14,0,TAU);g.stroke()}
  g.save();g.translate(W/2,W/2);g.rotate(Game.car?Game.car.a:Game.player.a);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(20,0);g.lineTo(-13,-14);g.lineTo(-13,14);g.closePath();g.fill();g.stroke();g.restore()}
};
/* Kartensymbole: Farbe und Form machen jeden Laden auf einen Blick erkennbar */
function shopIcon(g,k,x,y,r){const d=SHOPS[k];if(!d)return;g.save();g.translate(x,y);g.fillStyle=d.col;g.strokeStyle='#fff';g.lineWidth=max(2,r*.16);g.beginPath();rrect(g,-r,-r,r*2,r*2,r*.3);g.fill();g.stroke();
 g.scale(r/10,r/10);g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
 switch(k){
  case'bude':g.fillRect(-7,-5,14,3.4);g.fillRect(-5.5,-1.6,11,7);g.fillStyle=SHOPS.bude.col;g.fillRect(-4,.4,8,4.6);
   g.fillStyle='#fff';g.fillRect(-3,1.4,6,1);g.fillRect(-3,3,6,1);break;
  case'waffen':g.fillRect(-6.5,-4,12,4);g.fillRect(-5.5,0,4,5.5);break;
  case'lack':g.fillRect(-3.5,-3,7,9);g.fillRect(-1.5,-6,3,3);g.beginPath();g.arc(5.6,-5,.9,0,TAU);g.arc(7,-2.4,.8,0,TAU);g.fill();break;
  case'presse':g.fillRect(-6,-7,12,3);g.fillRect(-1.2,-4,2.4,3);g.fillRect(-6.5,3,13,3.6);g.beginPath();g.moveTo(-3,-1);g.lineTo(3,-1);g.lineTo(0,2.5);g.closePath();g.fill();break;
  case'kopier':g.strokeRect(-6.5,-4.5,13,9);g.beginPath();g.arc(-2.8,-.6,1.5,0,TAU);g.arc(2.8,-.6,1.5,0,TAU);g.fill();break;
  case'klinik':g.fillRect(-1.9,-6.5,3.8,13);g.fillRect(-6.5,-1.9,13,3.8);break;
  case'wache':g.beginPath();g.moveTo(0,-7);g.lineTo(6,-4.5);g.lineTo(5,2.5);g.lineTo(0,7);g.lineTo(-5,2.5);g.lineTo(-6,-4.5);g.closePath();g.fill();break;
  case'bombe':g.beginPath();g.arc(-.8,1.4,4.8,0,TAU);g.fill();g.beginPath();g.moveTo(2,-2.4);g.lineTo(4.8,-6);g.stroke();break;
  case'autos':g.beginPath();g.moveTo(-7,2);g.lineTo(-6,-1.5);g.lineTo(-3,-1.8);g.lineTo(-1.5,-4.5);g.lineTo(3.5,-4.5);g.lineTo(5,-1.8);g.lineTo(7,-1);g.lineTo(7,2);g.closePath();g.fill();g.fillStyle=SHOPS.autos.col;g.beginPath();g.arc(-3.6,2.4,1.8,0,TAU);g.arc(3.8,2.4,1.8,0,TAU);g.fill();break}
 g.restore()}
function phoneIcon(g,ph,x,y,r){g.fillStyle=['#1f9d5a','#e0b020',COPRED][ph.lvl];g.strokeStyle=GANGS[ph.g].color;g.lineWidth=max(2,r*.3);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=max(1.5,r*.28);g.lineCap='round';g.beginPath();g.arc(x+r*.1,y-r*.1,r*.48,.7,2.6);g.stroke()}
/* Große Karte */
const MapView={open:false,x:0,y:0,s:3,show:{bude:1,autos:1,waffen:1,lack:1,presse:1,kopier:1,klinik:1,wache:1,bombe:1,phone:1,tuning:1,names:0,viertel:0},hov:null,anim:null,
 toggle(){this.open?this.close():this.show_()},
 show_(){if(UI.modalOpen)return;this.open=true;UI.modalOpen=true;Game.paused=true;UI.defaultKey=null;UI.onClose=()=>this.close();$('#mapView').hidden=false;this.hov=null;clearInterval(this.anim);this.anim=setInterval(()=>{if(this.open)this.draw()},70);Input.mdown=false;
  const c=$('#mapC'),r=c.getBoundingClientRect(),d=min(devicePixelRatio||1,2);c.width=round(r.width*d);c.height=round(r.height*d);this.d=d;
  const f=Game.focus();this.x=f.x;this.y=f.y;if(!this.opened){this.opened=true;const L=World.L;this.s=min(c.width,c.height)/max(L.w,L.h);this.x=L.w/2;this.y=L.h/2}if(!this.base||Hud.mapDirty){this.base=UI.mapImage()}this.chips();this.draw()},
 close(){this.open=false;clearInterval(this.anim);this.anim=null;this.hov=null;UI.modalOpen=false;UI.onClose=null;$('#mapView').hidden=true;Game.paused=false;Input.flush()},
 chips(){const e=$('#mapChips'),items=[...Object.keys(SHOPS).map(k=>[k,SHOPS[k].name,SHOPS[k].col]),['phone','Telefone','#1f9d5a'],['bus','Bus','#0f6ae0'],['tuning','Tuningtreffen','#e0b020'],['names','Blocknamen','#26262a'],...(Viertel.list().length?[['viertel','Viertel','#d6402b']]:[])];
  e.innerHTML=items.map(([k,n,c])=>`<button class="tool mapchip" data-m="${k}" aria-pressed="${!!this.show[k]}"><i style="background:${c}"></i>${esc(n)}</button>`).join('');
  e.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=b.dataset.m;this.show[k]=!this.show[k];b.setAttribute('aria-pressed',!!this.show[k]);this.draw()})},
 /* Was liegt unter dem Mauszeiger? Liefert Text, Untertitel und Farbe fürs Hinweisfeld */
 pick(mx,my){
  const c=$('#mapC'),s=this.s,W=c.width,H=c.height,d=this.d,ox=W/2-this.x*s,oy=H/2-this.y*s;
  const sx=q=>ox+q.x*s,sy=q=>oy+q.y*s;
  let best=null,bd=18*d;
  const test=(q,t,s2,col)=>{const dd=hypot(sx(q)-mx,sy(q)-my);
   if(dd<bd){bd=dd;best={x:sx(q),y:sy(q),t,s2:s2||'',col}}};
  for(const k of Game.shops)if(this.show[k.s])test(k,SHOPS[k.s].name,SHOPS[k.s].hint||'',SHOPS[k.s].col);
  if(this.show.bus!==false)for(const b of Game.busStops)test(b,'Haltestelle '+b.name,'Linie 9 · Schnellreise','#0f6ae0');
  if(this.show.phone)for(const ph of Game.phones)if(Game.ownedBy(ph.g).length)
   test(ph,'Telefon '+GANGS[ph.g].short,['Kleine Dinger','Mittlere Dinger','Große Dinger'][ph.lvl]||'Auftrag',GANGS[ph.g].color);
  if(this.show.tuning)Rennen.pickMap(test);
  Street.pickMap&&Street.pickMap(test);
  Garage.pickMap&&Garage.pickMap(test);
  if(typeof Indoor!=='undefined'&&Indoor.pickMap)Indoor.pickMap(test);
  if(!best){/* sonst der Block unter der Maus */
   const wx=(mx-ox)/s,wy=(my-oy)/s,L=World.L;
   if(L&&wx>=0&&wy>=0&&wx<L.w&&wy<L.h&&World.blocks){
    const id=World.blocks.of[L.i(floor(wx),floor(wy))],b=id>=0?World.blocks.list[id]:null;
    if(b&&b.claim){const v=Viertel.at(b.cx,b.cy);
     best={x:mx,y:my,t:b.name,s2:(b.owner>=0?GANGS[b.owner].name:'Niemandsland')+(v?' · '+v.name:''),
      col:b.owner>=0?GANGS[b.owner].color:'#9aa0a8'}}}}
  return best},
 zoom(k,cx,cy){const c=$('#mapC'),o=this.s,mn=min(c.width,c.height)/max(World.L.w,World.L.h)*.9;this.s=clamp(o*k,mn,26);if(cx!==undefined){const dx=cx-c.width/2,dy=cy-c.height/2;this.x+=dx/o-dx/this.s;this.y+=dy/o-dy/this.s}this.draw()},
 draw(){if(!this.open)return;const c=$('#mapC'),g=c.getContext('2d'),W=c.width,H=c.height,s=this.s,L=World.L,ox=W/2-this.x*s,oy=H/2-this.y*s,d=this.d;
  g.fillStyle='#39465a';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=s<3;g.drawImage(this.base,ox,oy,L.w*s,L.h*s);g.imageSmoothingEnabled=true;
  const sx=q=>ox+q.x*s,sy=q=>oy+q.y*s,vis=q=>sx(q)>-40&&sy(q)>-40&&sx(q)<W+40&&sy(q)<H+40;
  g.textAlign='center';g.textBaseline='middle';
  /* Blocknamen nur, wenn der Chip „Blocknamen“ an ist; sonst kommt der Name beim Zeigen */
  if(this.show.names&&s*d>2.4*d){g.font=`${13*d}px "Patrick Hand", sans-serif`;for(const b of World.blocks.list){if(!b.claim)continue;const q={x:b.cx,y:b.cy};if(!vis(q))continue;const w=g.measureText(b.name).width+8*d;g.fillStyle='rgba(251,251,246,.8)';g.fillRect(sx(q)-w/2,sy(q)-9*d,w,18*d);g.fillStyle=INK;g.fillText(b.name,sx(q),sy(q))}}
  /* Viertelnamen gross, solange man weit draussen ist */
  if(this.show.viertel&&s<2.6){const F=clamp(s*9,15,34)*d;g.lineJoin='round';
   for(const v of Viertel.list()){const q={x:v.cx,y:v.cy};if(!vis(q))continue;g.font=`${F}px "Permanent Marker", sans-serif`;g.lineWidth=5*d;g.strokeStyle='rgba(251,251,246,.92)';g.strokeText(v.name,sx(q),sy(q));g.fillStyle=v.def.col;g.fillText(v.name,sx(q),sy(q));
    g.font=`${clamp(s*5,11,18)*d}px "Patrick Hand", sans-serif`;const t2=SCHICHT[v.cls];g.lineWidth=4*d;g.strokeText(t2,sx(q),sy(q)+F*.85);g.fillStyle=INK;g.fillText(t2,sx(q),sy(q)+F*.85)}}
  const R=11*d;for(const ph of Game.phones){if(!this.show.phone||!vis(ph)||!Game.ownedBy(ph.g).length)continue;phoneIcon(g,ph,sx(ph),sy(ph),R*.8)}
  g.font=`${14*d}px "Patrick Hand", sans-serif`;
  if(this.show.bus!==false)for(const b of Game.busStops){if(!vis(b))continue;
   g.fillStyle='#0f6ae0';g.strokeStyle='#fff';g.lineWidth=2.5*d;g.beginPath();rrect(g,sx(b)-9*d,sy(b)-9*d,18*d,18*d,4*d);g.fill();g.stroke();
   g.fillStyle='#fff';g.fillRect(sx(b)-5*d,sy(b)-4.5*d,10*d,5.5*d);g.fillRect(sx(b)-4*d,sy(b)+2*d,8*d,2.5*d);
   }
  Street.mapIcons(g,sx,sy,vis,d);Garage.mapIcons(g,sx,sy,vis,d);
  if(this.show.tuning)for(const t of Rennen.treffs){if(!vis(t))continue;Rennen.mapIcon(g,sx(t),sy(t),9*d,Rennen.nacht())}
  for(const k of Game.shops){if(!this.show[k.s]||!vis(k))continue;shopIcon(g,k.s,sx(k),sy(k),R)}
  const f=Game.focus(),way=Game.way,t=M.target();
  if(t){g.strokeStyle=COPRED;g.lineWidth=4*d;g.beginPath();g.arc(sx(t),sy(t),14*d,0,TAU);g.stroke()}
  for(const pg of Game.pings){const col=(GANGS[pg.team]||GANGS[CREW]).color,rr=(10+((World.t*1.6)%1)*14)*d;
   g.strokeStyle='#fff';g.lineWidth=6*d;g.beginPath();g.arc(sx(pg),sy(pg),rr,0,TAU);g.stroke();
   g.strokeStyle=col;g.lineWidth=3.5*d;g.beginPath();g.arc(sx(pg),sy(pg),rr,0,TAU);g.stroke();
   g.fillStyle=col;g.beginPath();g.arc(sx(pg),sy(pg),5*d,0,TAU);g.fill()}
  if(way){g.fillStyle=COPRED;g.strokeStyle='#fff';g.lineWidth=2*d;g.beginPath();g.moveTo(sx(way),sy(way));g.lineTo(sx(way)-8*d,sy(way)-16*d);g.arc(sx(way),sy(way)-18*d,8.6*d,PI*.85,PI*.15);g.closePath();g.fill();g.stroke()}
  if(Net.on){g.font=`${14*d}px "Permanent Marker", sans-serif`;for(const o of Net.otherPos()){g.fillStyle=(GANGS[o.team]||GANGS[CREW]).color;g.strokeStyle='#fff';g.lineWidth=2.5*d;g.beginPath();g.arc(sx(o),sy(o),8*d,0,TAU);g.fill();g.stroke();g.lineWidth=4*d;g.strokeText(o.name,sx(o),sy(o)-16*d);g.fillText(o.name,sx(o),sy(o)-16*d)}}
  /* Eigene Position: pulsierender Ring und blinkender Pfeil in Crew-Farbe */
  {const ph=(performance.now()%1100)/1100;
   g.strokeStyle=Theme.color();g.globalAlpha=(1-ph)*.75;g.lineWidth=4*d;
   g.beginPath();g.arc(sx(f),sy(f),(18+ph*26)*d,0,TAU);g.stroke();g.globalAlpha=1;
   g.save();g.translate(sx(f),sy(f));g.rotate(Game.car?Game.car.a:Game.player.a);
   const sc=1+sin(performance.now()/160)*.12;g.scale(sc,sc);
   g.fillStyle=Theme.color();g.strokeStyle='#fff';g.lineWidth=4*d;
   g.beginPath();g.moveTo(16*d,0);g.lineTo(-10*d,-11*d);g.lineTo(-6*d,0);g.lineTo(-10*d,11*d);g.closePath();g.stroke();g.fill();
   g.strokeStyle=INK;g.lineWidth=1.6*d;g.stroke();g.restore()}
  /* Hinweisfeld unter dem Symbol, über dem die Maus steht */
  if(this.hov){const h=this.hov,pad=7*d;
   g.textAlign='left';g.textBaseline='top';
   g.font=`${15*d}px "Patrick Hand", sans-serif`;const w1=g.measureText(h.t).width;
   g.font=`${12.5*d}px "Patrick Hand", sans-serif`;const w2=h.s2?g.measureText(h.s2).width:0;
   const BW=max(w1,w2)+pad*2,BH=(h.s2?34:20)*d+pad;
   let bx=clamp(h.x-BW/2,4*d,W-BW-4*d),by=h.y+16*d;
   if(by+BH>H-4*d)by=h.y-BH-16*d;
   g.fillStyle='rgba(34,34,42,.9)';g.strokeStyle=h.col||'#fff';g.lineWidth=2.5*d;
   g.beginPath();rrect(g,bx,by,BW,BH,6*d);g.fill();g.stroke();
   g.fillStyle='#fff';g.font=`${15*d}px "Patrick Hand", sans-serif`;g.fillText(h.t,bx+pad,by+pad*.6);
   if(h.s2){g.fillStyle='rgba(255,255,255,.75)';g.font=`${12.5*d}px "Patrick Hand", sans-serif`;g.fillText(h.s2,bx+pad,by+pad*.6+16*d)}
   g.textAlign='center';g.textBaseline='middle'}
 },
 wire(){const c=$('#mapC'),P=new Map();let moved=0,pin=null;
  const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);P.set(e.pointerId,pos(e));moved=0;if(P.size===2){const a=[...P.values()];pin=hypot(a[0].x-a[1].x,a[0].y-a[1].y)}});
  c.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId),n=pos(e);P.set(e.pointerId,n);if(P.size===2){const a=[...P.values()],d=hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pin){this.zoom(d/pin,(a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2)}pin=d;moved=99;return}moved+=hypot(n.x-o.x,n.y-o.y);this.x-=(n.x-o.x)/this.s;this.y-=(n.y-o.y)/this.s;this.draw()});
  const up=e=>{const p=P.get(e.pointerId);P.delete(e.pointerId);if(P.size<2)pin=null;if(p&&moved<8&&P.size===0){const W=c.width,H=c.height,x=this.x+(p.x-W/2)/this.s,y=this.y+(p.y-H/2)/this.s;if(Game.way&&hypot(Game.way.x-x,Game.way.y-y)*this.s<24*this.d)Game.way=null;else Game.way={x,y};this.draw()}};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('pointermove',e=>{if(!this.open||P.size)return;const q=pos(e),h=this.pick(q.x,q.y);
   const gleich=(!h&&!this.hov)||(h&&this.hov&&h.t===this.hov.t&&abs(h.x-this.hov.x)<1);
   this.hov=h;if(!gleich)this.draw();c.style.cursor=h?'pointer':'grab'});
  c.addEventListener('pointerleave',()=>{if(this.hov){this.hov=null;this.draw()}});
  c.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);this.zoom(e.deltaY<0?1.2:.83,p.x,p.y)},{passive:false});
  $('#mapPlus').onclick=()=>this.zoom(1.4);$('#mapMinus').onclick=()=>this.zoom(.7);$('#mapClose').onclick=()=>this.close();$('#mapMe').onclick=()=>{const f=Game.focus();this.x=f.x;this.y=f.y;this.draw()};$('#mapClear').onclick=()=>{Game.way=null;this.draw()};
  addEventListener('keydown',e=>{if(this.open&&(e.code==='KeyM')){e.preventDefault();e.stopPropagation();this.close()}},true)}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const UI={mode:'title',modalOpen:false,onClose:null,lastStation:-1,defaultKey:null,
 boot(){
  $('#bPlay').onclick=()=>this.newGame();
  $('#bCont').onclick=()=>this.cont();
  $('#bMulti').onclick=()=>this.lobby();
  $('#bEdit').onclick=()=>{Snd.init();Editor.open()};
  $('#bGal').onclick=()=>{Snd.init();this.gallery()};
  $('#bHelp').onclick=()=>this.help();
  $('#bStyle').onclick=()=>{Snd.init();Style.open()};
  $('#bBook').onclick=()=>{Snd.init();Spray.book()};
  $('#bSnd').onclick=e=>{Snd.init();e.target.textContent='Ton: '+(Snd.toggle()?'an':'aus')};
  this.refreshTitle();this.touchSetup();this.mouseSetup();MapView.wire();
  addEventListener('keydown',e=>{
   if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(this.modalOpen){if(e.code==='Escape'&&this.onClose){e.preventDefault();this.onClose()}
    if(e.code==='KeyQ'&&this.bagOpen&&!e.repeat){e.preventDefault();e.stopPropagation();this.closeModal();return}if((e.code==='Enter'||e.code==='KeyE')&&this.defaultKey&&!e.repeat){e.preventDefault();e.stopPropagation();this.defaultKey()}return}
   if(this.mode==='play'&&(e.code==='Escape'||e.code==='KeyP')&&!(e.code==='Escape'&&typeof Dev!=='undefined'&&Dev.open)){this.pause()}},true)},
 async refreshTitle(){const s=await Store.loadGame(CITY_ID);$('#bCont').hidden=!s;if(s)$('#bCont').textContent=`Weiterspielen · ${fmt(s.money||0)} · ${(s.own||[]).filter(o=>o===CREW).length} Blöcke`;this.saveCache=s},
 show(id,on){$(id).hidden=!on},
 /* Titel: eine Graffiti-Wand, mit Bleistift auf den Block gezeichnet */
 drawWall(){const cv=$('#wall');if(!cv)return;const dpr=min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);const r=RNG(1994),K=24;
  g.fillStyle=PAPER;g.fillRect(0,0,W,H);
  g.strokeStyle=GRID;g.lineWidth=1.2;g.beginPath();for(let x=0;x<=W;x+=K){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(let y=0;y<=H;y+=K){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
  const y0=K*max(2,round(H*.08/K)),y1=K*round(H*.8/K);
  /* Ziegel entlang der Karos */
  g.lineCap='round';g.strokeStyle=GRAPHITE;g.lineWidth=1.3;g.globalAlpha=.42;g.beginPath();
  for(let y=y0,row=0;y<y1;y+=K*2,row++){wline(g,-8,y,W+8,y,r,1.6);for(let x=(row%2?K*2:0);x<W;x+=K*4)wline(g,x,y,x+(r()-.5)*2,min(y1,y+K*2),r,1.2)}g.stroke();
  for(let i=0;i<26;i++){const x=floor(r()*W/(K*4))*K*4+(r()<.5?0:K*2),y=y0+floor(r()*(y1-y0)/(K*2))*K*2;hatch(g,x+3,y+3,K*4-6,K*2-6,GRAPHITE,r,{gap:6,ang:-.8,alpha:.22,lw:1.2})}
  g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=3.4;g.beginPath();wline(g,-8,y0,W+8,y0,r,2.4);wline(g,-8,y1,W+8,y1,r,2.4);g.stroke();
  g.strokeStyle=GRAPHITE;g.lineWidth=1.4;g.globalAlpha=.6;g.beginPath();wline(g,-8,y0-5,W+8,y0-3,r,3);wline(g,-8,y1+4,W+8,y1+6,r,3);g.stroke();g.globalAlpha=1;
  hatch(g,0,y1+8,W,H-y1-8,GRAPHITE,r,{gap:9,ang:.6,alpha:.18,lw:1.4});
  /* Tags der Crews, dazu Straßen-Tags */
  const wide=W>760,left=wide?min(560,W*.48):0,area=W-left,hh=y1-y0;
  const imgs=[Tag.crewSprite(0),Tag.crewSprite(1),Tag.sprite(),Tag.crewSprite(2)],cols=area>820?4:2,rows=cols===4?1:2,cw=area/cols,ch=hh*.6/rows;
  imgs.slice(0,cols*rows).forEach((im,i)=>{const cx=left+cw*(i%cols+.5)+(r()-.5)*cw*.12,cy=y0+ch*(floor(i/cols)+.5)+(r()-.5)*ch*.15,w=min(cw*1.12,ch*2.1,430),h=w*im.height/im.width;g.save();g.translate(cx,cy);g.rotate((r()-.5)*.16);g.drawImage(im,-w/2,-h/2,w,h);g.restore()});
  g.globalAlpha=1;
  /* Kritzeleien: Boombox, Krone, Pfeile */
  for(let i=0;i<3;i++){g.save();const x=left+cw*(i+.2),y=y0+8;g.translate(x,y);g.scale(1.3,1.3);g.globalAlpha=.6;doodle(g,0,0,r);g.restore()}g.globalAlpha=1;
  /* Die Bosse und du, vor der Wand */
  {const F=[BOSSFIG[0],BOSSFIG[1],Style.look,BOSSFIG[2]].filter(Boolean),sc=clamp(H/560,.9,1.6),step=min(150*sc,area/(F.length+.5));F.forEach((f,i)=>{g.save();g.translate(left+step*(i+.75),y1+30*sc);g.scale(sc*1.25,sc*1.25);g.fillStyle='rgba(30,32,40,.18)';g.beginPath();g.ellipse(0,2,30,8,0,0,TAU);g.fill();figBlit(g,f,0,0);g.restore()})}
  g.save();g.translate(W-120,min(H-40,y1+56));g.scale(1.8,1.8);g.strokeStyle=INK;g.lineWidth=2.2;g.fillStyle='#fdfcf6';g.beginPath();g.rect(-30,-14,60,30);g.fill();g.stroke();g.beginPath();g.arc(-16,1,9,0,TAU);g.moveTo(25,1);g.arc(16,1,9,0,TAU);g.moveTo(-8,-8);g.lineTo(8,-8);g.moveTo(-20,-14);g.lineTo(-14,-24);g.lineTo(14,-24);g.lineTo(20,-14);g.stroke();g.restore()},
 title(){if(Net.on)Net.leave();Theme.apply(CREW);this.mode='title';Tear.stubs();this.drawWall();Hud.hide();this.closeModal();$('#title').hidden=false;$('#touch').hidden=true;$('#ed').hidden=true;$('#curtain').hidden=true;Snd.setEngine(false,0,0);Snd.setScreech(0);Snd.setSiren(0,0);Snd.setStation(-1);this.radioOff();Render.flat=false;Render.pk=PK;this.refreshTitle();Mus.menu();Game.startAttract(CITY())},
 startPlay(L,opt){Snd.init();this.mode='play';$('#title').hidden=true;$('#ed').hidden=true;this.setTouch();Game.start(L,opt);if(Net.on)Net.started();Tear.stubs()},
 /* --- Zusammen spielen --- */
 async lobby(){Snd.init();
  const R=await Net.getRoom();
  if(!R){this.slip({title:'Zusammen spielen',body:'<p>Zusammen spielen geht in der veröffentlichten Version auf claude.ai. Lade deine Leute dort über „Teilen“ ein. Jeder spielt auf seinem eigenen Gerät, bis zu vier Leute pro Runde.</p>',buttons:[{t:'Okay',pri:true,fn:()=>this.closeModal()}]});return}
  let team=this.mpTeam??CREW;const name0=(this.mpName||Tag.name||'').slice(0,14);
  const crews=[CREW,0,1,2].map(t=>`<button type="button" data-t="${t}" aria-pressed="${t===team}"><i style="background:${GANGS[t].color}"></i>${esc(t===CREW?'Eigene Crew':GANGS[t].short)}</button>`).join('');
  const m=this.slip({title:'Zusammen spielen',sub:'Bis zu vier Leute, jeder auf seinem Gerät',wide:true,body:`<div class="mpform"><label>Dein Name<input id="mpName" maxlength="14" value="${esc(name0)}" autocomplete="off"></label>
   <div><div class="mpnote">Deine Crew. Gleiche Crew heißt zusammen, verschiedene Crews heißt gegeneinander.</div><div class="crews" id="mpCrews">${crews}</div></div>
   <div><div class="mpnote">Offene Runden</div><div class="mplist" id="mpList"></div></div>
   <div class="mpnote">Deine Leute brauchen Zugriff auf dieses Spiel: über „Teilen“ einladen. Der Gastgeber muss sein Fenster offen lassen.</div></div>`,
   buttons:[{t:'Runde eröffnen',pri:true,fn:()=>go()},{t:'Zurück',fn:()=>{un();this.closeModal()}}]});
  const nm=()=>{const v=cleanName(m.querySelector('#mpName').value);this.mpName=v;return v};
  m.querySelectorAll('#mpCrews button').forEach(b=>b.onclick=()=>{team=+b.dataset.t;this.mpTeam=team;m.querySelectorAll('#mpCrews button').forEach(k=>k.setAttribute('aria-pressed',String(k===b)))});
  const list=()=>{const el=m.querySelector('#mpList');if(!el)return;const G=Net.games();
   el.innerHTML=G.length?G.map(g=>`<div class="levelrow"><div>${esc(g.n)}<small><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${GANGS[g.tm].color}"></i> ${esc(g.tm===CREW?'Eigene Crew':GANGS[g.tm].short)} · ${g.p} von ${NET_MAX}</small></div><span></span><button class="btn sk" data-c="${esc(g.c)}" ${g.p>=NET_MAX?'disabled':''}>Beitreten</button></div>`).join(''):'<p class="mpnote">Noch keine offene Runde. Eröffne eine und sag deinen Leuten Bescheid.</p>';
   el.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>join(b.dataset.c))};
  const off=R.onPeers(()=>list());const un=()=>{try{off()}catch(e){}};list();
  const go=async()=>{const n=nm();un();this.closeModal();const ok=await Net.startHost(n,team);if(!ok){this.slip({title:'Zusammen spielen',body:'<p>Die Runde ließ sich nicht eröffnen. Versuch es gleich noch mal.</p>',buttons:[{t:'Okay',pri:true,fn:()=>this.closeModal()}]});return}
   this.startPlay(CITY(),{id:CITY_ID,team});Game.say(`Deine Runde ist offen. Deine Leute finden sie unter „Zusammen spielen“.`)};
  const join=async c=>{const n=nm();un();this.slip({title:'Verbinde ...',body:'<p>Warte auf den Gastgeber.</p>',buttons:[]});
   const r=await Net.startJoin(c,n,team);this.closeModal();
   if(r==='ok'){this.startPlay(CITY(),{id:CITY_ID,team});return}
   this.slip({title:'Zusammen spielen',body:`<p>${r==='full'?'Die Runde ist voll.':'Der Gastgeber antwortet nicht. Vielleicht ist die Runde schon vorbei.'}</p>`,buttons:[{t:'Okay',pri:true,fn:()=>{this.closeModal();this.lobby()}}]})}},
 leaveMp(){Net.leave();this.title()},
 setTouch(){$('#touch').hidden=!Input.touch},
 newGame(){const start=()=>{this.closeModal();this.startPlay(CITY(),{id:CITY_ID})},go=()=>{this.closeModal();if(Style.hasProfile)start();else Style.open(()=>Spray.book(start,'Später'),'Später')};if(this.saveCache){this.slip({title:'Neues Spiel?',body:'<p>Dein gespeicherter Stand wird beim nächsten Speichern überschrieben.</p>',buttons:[{t:'Neu anfangen',pri:true,fn:go},{t:'Abbrechen',fn:()=>this.closeModal()}]})}else go()},
 cont(){const s=this.saveCache;if(s)this.startPlay(CITY(),{id:CITY_ID,save:s})},
 intro(L){this.slip({title:'Willkommen im Block',sub:L.name,body:
  `<p>Neu im Viertel, eine Dose in der Tasche. Drei Crews teilen sich die Stadt, und die Bullen sind nie weit.</p>
  <p>Geh ans klingelnde Telefon, besorg dir ein Auto, und bomb einen Block nach dem anderen.</p>`+(Input.touch?'':`<div class="keys"><span><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd></span><span>Laufen und Fahren</span><span><kbd>E</kbd></span><span>Einsteigen, Telefon, Tag setzen</span><span>Maus / <kbd>Leertaste</kbd></span><span>Schießen. Im Auto ist Leertaste die Handbremse.</span></div>`),
  buttons:[{t:'Los geht es',pri:true,fn:()=>this.closeModal()},{t:'Alle Tasten',fn:()=>this.help()}]})},
 slip({title,sub,body,buttons=[],wide,keep}){
  const m=$('#modal');m.hidden=false;this.modalOpen=true;Game.paused=true;Input.keys=Object.create(null);Input.mdown=false;
  m.innerHTML=`<div class="note ${wide?'wide':''}"><div class="slip ${wide?'wide':''}" role="dialog" aria-modal="true"><h2>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</h2>${body||''}<div class="rowb"></div></div></div>`;
  const row=m.querySelector('.rowb');this.defaultKey=null;
  buttons.forEach((b,i)=>{const e=document.createElement('button');e.className='btn sk'+(b.pri?' pri':'');e.textContent=b.t;e.onclick=()=>{Snd.init();b.fn()};row.appendChild(e);if(b.pri&&!this.defaultKey)this.defaultKey=b.fn;if(i===0)setTimeout(()=>e.focus({preventScroll:true}),10)});
  this.onClose=keep?null:()=>this.closeModal();return m},
 closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML='';this.modalOpen=false;this.bagOpen=false;this.onClose=null;this.defaultKey=null;if(this.mode!=='editor')Game.paused=false;Input.flush()},
 help(){const back=this.modalOpen&&this.mode==='play'&&false;void back;this.slip({title:'So spielt man',wide:true,body:`<div class="cols"><div><h3>Zu Fuß</h3><div class="keys"><span><kbd>W A S D</kbd></span><span>Laufen</span><span><kbd>Umschalt</kbd></span><span>Sprinten, solange die Puste reicht</span><span><kbd>E</kbd></span><span>Auf die Bank setzen, Pfand abgeben</span><span>Gitarre</span><span>Buchstaben drücken und Geld verdienen</span><span>Maus</span><span>Zielen und schießen</span><span><kbd>Leertaste</kbd></span><span>Schießen ohne Maus</span><span><kbd>E</kbd> oder <kbd>F</kbd></span><span>Einsteigen, Telefon, Laden, Tag</span><span><kbd>C</kbd> <kbd>Y</kbd> <kbd>1</kbd>–<kbd>9</kbd> · Rechtsklick</span><span>Waffe wechseln, halten für das Rad</span><span><kbd>Q</kbd></span><span>Beutel ansehen</span><span><kbd>J</kbd> · <kbd>E</kbd> am Straßenrand</span><span>Taxi winken, einsteigen, Ziel wählen</span><span>Kiosk</span><span>Kurier-Job: Päckchen ausliefern</span><span>Hehler</span><span>Großes Ding: Heists mit großer Beute</span><span><kbd>N</kbd></span><span>Lose Scheine bündeln</span><span>Mixtape-Laden</span><span>Tauschbörse: Tonträger gegen Cooles</span><span><kbd>K</kbd></span><span>Drehen, halten zum Ziehen (Rauch)</span><span><kbd>G</kbd></span><span>Crew rufen oder entlassen</span><span><kbd>X</kbd> · rechte Maustaste</span><span>Auf die Straße sprühen</span><span><kbd>V</kbd></span><span>Dose wechseln</span></div></div>
 <div><h3>Im Auto</h3><div class="keys"><span><kbd>W</kbd> <kbd>S</kbd></span><span>Gas und Bremse</span><span><kbd>A</kbd> <kbd>D</kbd></span><span>Lenken</span><span><kbd>Leertaste</kbd></span><span>Handbremse zum Driften</span><span><kbd>J</kbd> im Taxi</span><span>Taxi-Job: Fahrgäste fahren</span><span><kbd>Shift</kbd></span><span>Turbo, lädt beim Driften und knappen Überholen</span><span>Maus / <kbd>Strg</kbd></span><span>Drive-by</span><span><kbd>R</kbd> <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></span><span>Gang: rückwärts, langsam, mittel, schnell</span><span><kbd>B</kbd> · <kbd>H</kbd></span><span>Radio · Hupe</span><span><kbd>T</kbd></span><span>Markierung setzen, alle sehen sie</span><span><kbd>M</kbd> · <kbd>Esc</kbd></span><span>Große Karte · Pause</span></div></div>
 <div><h3>Reviere</h3><p>Jeder Block hat einen Tag-Punkt. Im Niemandsland sprühst du deinen Tag direkt hin. Bei einer Crew beginnt der Revierkampf, danach crosst du ihren Tag. Eigene Blöcke zahlen alle 30 Sekunden, und dort steht deine Crew.</p></div>
 <div><h3>Respekt</h3><p>Aufträge bringen Respekt bei einer Crew und kosten ihn bei deren Feinden. Grüne Telefone gehen immer, gelbe ab Respekt 20, rote ab 50. Unter −30 warnt dich die Crew und schießt, wenn du bleibst. Schlechter Ruf verblasst mit der Zeit.</p></div>
 <div><h3>Fahndung</h3><p>Jedes ✗ bedeutet mehr Bullen, bis zum Räumpanzer. Der Lackierer löscht alles. Hält dich jemand fest, wirst du eingebuchtet, außer du hast einen Kautionsschein.</p></div>
 <div><h3>Läden</h3><p>Lackierer, Schrottpresse und Bastler: mit dem Auto draufstellen. Hehler, Mixtape-Laden und Klinik: zu Fuß mit <kbd>E</kbd>.</p></div></div>`,buttons:[{t:'Verstanden',pri:true,fn:()=>this.closeModal()}]})},
 /* Bus: Liste aller Haltestellen, Preis nach Entfernung */
 bus(stop){
  if(this.modalOpen||!Game.player)return;
  if(Game.wanted>0){Game.say('Mit der Fahndung im Nacken lässt dich keiner einsteigen.');return}
  const list=Game.busStops.filter(b=>b!==stop).map(b=>({b,d:hypot(b.x-stop.x,b.y-stop.y)}))
   .map(o=>({...o,p:round(40+o.d*7)})).sort((a,b)=>a.d-b.d);
  const m=this.slip({title:'Linie 9',sub:`Haltestelle ${stop.name} · Kasse: ${fmt(Game.money)}`,wide:true,
   body:`<div class="table">${list.map((o,i)=>`<button class="shoprow sk" data-i="${i}"><b>${esc(o.b.name)}</b><span>${round(o.d)} Felder</span><span>${fmt(o.p)}</span></button>`).join('')}</div>`,
   buttons:[{t:'Doch laufen',pri:true,fn:()=>this.closeModal()}]});
  m.querySelectorAll('.shoprow').forEach(btn=>{const o=list[+btn.dataset.i];
   if(o.p>Game.money)btn.disabled=true;
   btn.onclick=()=>{if(Game.money<o.p)return;Game.money-=o.p;this.closeModal();Game.rideBus(o.b)}})},
 /* Beutel: alles, was man bei sich traegt, auf einen Blick */
 /* Beutel: Reiter und Tabelle. Q macht ihn auf und wieder zu. */
 bagToggle(){if(this.bagOpen){this.closeModal();return}this.bag()},
 bag(tab){
  if(Wheel.on)Wheel.close(false);
  if(this.modalOpen||Game.dying>0||!Game.player)return;
  const p=Game.player,inv=Game.inv,tt=TT.get();
  this.bagTab=tab||this.bagTab||'waffen';
  const rows=[];
  const row=(ic,arg,name,menge,hinweis,akt)=>rows.push({ic,arg,name,menge,hinweis,akt});

  if(this.bagTab==='waffen'){
   for(const k of WEAPON_ORDER){if(!inv[k])continue;const w=WEAPONS[k];
    const menge=k==='faust'?'—':k==='gitarre'?'1':inv[k]+'×';
    const hin=w.thrown?'Wurfwaffe':w.melee?'Nahkampf':
     `Schaden ${w.dmg} · Reichweite ${w.speed&&w.life?round(w.speed*w.life):round(w.range||1)}`;
    row({k:'wp'},k,w.name,menge,hin,k===Game.wp?'in der Hand':'nehmen')}
   if(!rows.length)row({k:'wp'},'faust','Fäuste','—','Mehr hast du nicht','in der Hand')}

  else if(this.bagTab==='geld'){
   row({k:'kohle'},'','Kohle',fmt(Game.money),'Dein ehrlich gebündeltes Geld','');
   row({k:'lose'},'','Lose Scheine',fmt(Game.lose||0),'Beute aus Verbrechen',Game.lose>0?'bündeln':'');
   row({k:'ka'},'','Kassetten',tt.ka+'×','Sammelzeug · Tauschwert 1','');
   row({k:'lp'},'','Schallplatten',tt.lp+'×','Sammelzeug · Tauschwert 5','');
   row({k:'cd'},'','CDs',tt.cd+'×','Sammelzeug · Tauschwert 25','');
   row({k:'cd'},'','Tauschwert gesamt',TT.value()+'','Was die Tauschbörse dafür gibt','')}

  else if(this.bagTab==='sammlung'){
   row({k:'flasche'},'','Pfandflaschen',(inv.flasche||0)+'×','Drei davon tauscht ein Penner',(inv.flasche||0)>=3?'tauschbar':'');
   row({k:'dose'},'','Farbe in der Dose',round(Game.paint)+' %','Zum Übersprühen fremder Tags','');
   row({k:'zettel'},'','Kautionsscheine',(Game.zettel||0)+'×','Hält dich aus dem Knast','');
   row({k:'zeitung'},'','Zeitungen',Game.papers.length+' / 10','Aus jedem Kiosk ein anderes Blatt','');
   row({k:'heft'},'','Seltene Platten',Game.hefte+' / '+Game.hefteAll,'Liegen in versteckten Ecken','');
   row({k:'jacke'},'','Bomberjacke',round(p.armor||0)+' %','Fängt einen Teil des Schadens','');
   for(const k in (Game.ware||{}))if(Game.ware[k]>0)
    row({k:'dose'},'',WARE[k].name,Game.ware[k]+'×','Ware · auf der Straße loswerden','');
   if(Game.dreh)row({k:'zettel'},'','Drehzeug',Game.dreh+'×','Für Kippen und Joints','');
   const rolled=Game.rolled||[];
   if(rolled.length)row({k:'zettel'},'','Gedrehtes',rolled.length+'×',
    `${rolled.filter(o=>o.kind==='kippe').length} Kippen · ${rolled.filter(o=>o.kind==='joint').length} Joints`,'');
   if(Game.cityKey)row({k:'key'},'','Schlüssel der Stadt','1','Alle zehn Zeitungen gelesen','')}

  else{
   const blocks=World.blocks.list.filter(b=>b.claim&&b.owner===Game.myTeam).length;
   const hh=floor(Game.clock),mm=floor(Game.clock%1*60);
   const immo=(Street.estates||[]).filter(e=>e.own).length;
   const heists=Object.keys(Heist.done||{}).length;
   row({k:'key'},'','Eigene Blöcke',blocks+'','Jeder zahlt dir Miete','');
   row({k:'heft'},'','Ruf',round(Game.ruf||0)+'','Dein Stand im Viertel','');
   row({k:'kohle'},'','Kombi','×'+Game.mult,'Steigt, wenn du dranbleibst','');
   row({k:'jacke'},'','Leben',max(0,Game.lives)+'','Danach ist Schluss','');
   row({k:'zettel'},'','Fahndung',('✗'.repeat(Game.wanted)||'sauber'),'Verschwindet in der Lackiererei','');
   row({k:'wp'},'faust','Eigene Autos',(Game.garage||[]).length+'','Stehen in deiner Garage','');
   row({k:'key'},'','Eigene Immobilien',immo+'','Bringen Miete','');
   row({k:'heft'},'','Geschaffte Dinger',heists+'','Große Heists','');
   row({k:'heft'},'','Uhrzeit',`${hh}:${mm<10?'0':''}${mm}`,'Ein Tag dauert zehn Minuten','');
   for(let g=0;g<3;g++)row({k:'lp'},'',`Respekt ${GANGS[g].short}`,round(Game.respect[g])+'',
    Game.respect[g]<-30?'Die schießen auf dich':Game.respect[g]>30?'Die lassen dich durch':'Die beobachten dich','')}

  const tabs=[['waffen','Waffen'],['geld','Währung'],['sammlung','Sammlung'],['stand','Stand']]
   .map(([k,n])=>`<button class="tool bagtab" data-t="${k}" aria-pressed="${this.bagTab===k}">${esc(n)}</button>`).join('');
  const body=`<div class="bagwrap"><div class="bagtabs">${tabs}</div>
   <table class="bagtab-tbl"><thead><tr><th></th><th>Gegenstand</th><th>Anzahl</th><th>Was es bringt</th><th></th></tr></thead>
   <tbody>${rows.map((r,i)=>`<tr data-i="${i}" class="${r.akt==='nehmen'?'pick':''}${r.akt==='in der Hand'?' on':''}${r.akt==='bündeln'?' act':''}">
    <td class="ic"><canvas width="58" height="40" data-ic="${r.ic.k}" data-a="${esc(r.arg||'')}"></canvas></td>
    <td class="nm">${esc(r.name)}</td><td class="ct">${esc(r.menge)}</td><td class="hn">${esc(r.hinweis)}</td>
    <td class="ak">${r.akt?`<span class="bagact">${esc(r.akt)}</span>`:''}</td></tr>`).join('')}</tbody></table></div>`;

  const m=this.slip({title:'Beutel',sub:`${fmt(Game.money)} · ${max(0,Game.lives)} Leben`,wide:true,body,
   buttons:[{t:'Weiter',pri:true,fn:()=>this.closeModal()}]});
  this.bagOpen=true;
  const was=this.onClose;this.onClose=()=>{this.bagOpen=false;if(was)was()};
  m.querySelectorAll('.bagtab').forEach(b=>b.onclick=()=>{const t=b.dataset.t;this.closeModal();this.bag(t)});
  m.querySelectorAll('canvas[data-ic]').forEach(cv=>{
   const g=cv.getContext('2d');g.translate(29,21);g.scale(.68,.68);g.lineCap='round';g.lineJoin='round';
   g.strokeStyle=INK;g.lineWidth=2.6;drawItemIcon(g,cv.dataset.ic,cv.dataset.a)});
  m.querySelectorAll('tr.pick').forEach(tr=>{const i=+tr.dataset.i,k=rows[i].arg;
   tr.onclick=()=>{if(Game.inv[k]){Game.wp=k;Hud.dirty=true;Hud.weaponPop();this.closeModal();this.bag('waffen')}}});
  m.querySelectorAll('tr.act').forEach(tr=>{tr.onclick=()=>{this.closeModal();Lose.ask()}})},
 pause(){if(Wheel.on)Wheel.close(false);
  if(this.modalOpen||Game.dying>0)return;this.slip({title:Net.on?'Menü':'Pause',sub:Net.on?'Das Spiel läuft weiter':World.L.name,body:this.legend(),buttons:[{t:'Weiter',pri:true,fn:()=>this.closeModal()},{t:'Karte',fn:()=>{this.closeModal();MapView.show_()}},{t:'Steuerung',fn:()=>this.help()},{t:'Ton an/aus',fn:()=>Snd.toggle()},{t:'Musik an/aus',fn:()=>Mus.toggle()},...(Game.test?[{t:'Zurück zum Editor',fn:()=>{this.closeModal();Editor.resume()}}]:[{t:Net.on?'Runde verlassen':'Zum Menü',fn:()=>{Game.autosave();this.closeModal();this.title()}}])]})},
 toggleMap(){MapView.toggle()},
 legend(){const cnt=g=>Game.ownedBy(g).length;return `<div class="gangline">${GANGS.map(g=>`<span><i style="background:${g.color}"></i>${esc(g.short)}: ${cnt(g.id)}</span>`).join('')}<span><i style="background:#ddd"></i>Niemand: ${cnt(NONE)}</span><span>Platten: ${Game.hefte}/${Game.hefteAll}</span></div>`},
 mapImage(){const L=World.L,B=World.blocks,c=mk(L.w,L.h),g=c.getContext('2d'),im=g.createImageData(L.w,L.h),D=im.data;
  const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]},C={road:rgb('#b9bbc2'),water:rgb('#9fcdf0'),b:rgb('#9a9a9e'),grass:rgb('#c9e8b4'),sand:rgb('#f0dfa8'),walk:rgb('#f2f0e8')},own=GANGS.map(q=>({b:rgb(q.color),t:rgb(q.tint)})),DC=L.dz&&L.dist?L.dz.list.map(d=>VK[d.k]?rgb(VK[d.k].col):null):[];
  for(let i=0,n=L.w*L.h;i<n;i++){const t=L.t[i];let col;
   if(isRoadT(t))col=C.road;else if(t===T.WATER)col=C.water;else{const id=B.of[i],b=id>=0?B.list[id]:null,o=b&&b.claim?b.owner:NONE;if(o>=0)col=t===T.BUILD?own[o].b:own[o].t;else{col=t===T.BUILD?C.b:t===T.GRASS||t===T.TREE?C.grass:t===T.SAND?C.sand:C.walk;
    /* Viertel leicht eingefaerbt */
    const dv=L.dist?L.dist[i]:255;if(dv<255&&DC[dv]){const k=t===T.BUILD?.32:.16,q=DC[dv];col=[col[0]+(q[0]-col[0])*k,col[1]+(q[1]-col[1])*k,col[2]+(q[2]-col[2])*k]}}}
   D[i*4]=col[0];D[i*4+1]=col[1];D[i*4+2]=col[2];D[i*4+3]=255}
  g.putImageData(im,0,0);return c},
 phone(m,go){const b=GANGS[m.g];const el=this.slip({title:m.title,sub:`${b.boss}, ${b.name} · Lohn etwa ${fmt(m.reward*Game.mult)}`,body:`<div class="bosscall"><canvas width="150" height="200" aria-label="${esc(b.boss)}"></canvas><div><p>${esc(pick(VOICE[m.g].hi))}</p><p>${esc(m.brief)}</p></div></div>`,buttons:[{t:'Abgemacht',pri:true,fn:()=>{this.closeModal();go()}},{t:'Auflegen',fn:()=>this.closeModal()}]});this.portrait(el.querySelector('.bosscall canvas'),BOSSFIG[m.g]||crewFig(m.g),b.color)},
 /* Porträt: Figur von vorn, groß, auf einem Klebezettel */
 portrait(cv,f,col){if(!cv||!f)return;const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.fillStyle='#fff6a8';g.fillRect(0,0,W,H);hatch(g,0,0,W,H,col,RNG(3),{gap:9,ang:-.8,alpha:.18,lw:2});g.save();g.translate(W/2,H*1.18);g.scale(1.55,1.55);figBlit(g,f,0,0);g.restore();g.strokeStyle=INK;g.lineWidth=3;g.beginPath();wpoly(g,[[3,3],[W-3,3],[W-3,H-3],[3,H-3]],RNG(5),1.4);g.stroke()},
 shop(s){const d=SHOPS[s.s];if(!d)return;if(s.s==='autos'){Garage.dlg(s);return}
  if(s.s==='waffen'){const rows=['messer','schlagring','baseball','machete','pistole','revolver','mp','abgesaegt','flinte','kalasch','sniper','flamme','tinte','granate','rakete','blitz'].map(k=>[k,WEAPONS[k]]);
   const extra=[['armor','Bomberjacke',800],['heal','Pflaster',300],['dose','Sprühdosen',200],['zettel','Kautionsschein',3000],...WARE_ORDER.map(k=>['w_'+k,WARE[k].name+' (Ware)',WARE[k].buy])];
   const m=this.slip({title:d.name,sub:`Kasse: ${fmt(Game.money)}`,wide:true,body:`<div class="table">${rows.map(([k,w])=>`<button class="shoprow sk wrow" data-k="${k}">${typeof WEAP_SRC!=='undefined'&&WEAP_SRC[k]?`<img src="${WEAP_SRC[k]}" alt="">`:''}<b>${esc(w.name)}</b><span>${w.melee?'Nahkampf':w.ammo+' Schuss'}</span><span>${fmt(w.price)}</span></button>`).join('')}${extra.map(([k,n,p])=>`<button class="shoprow sk" data-x="${k}" data-p="${p}"><b>${esc(n)}</b><span></span><span>${fmt(p)}</span></button>`).join('')}</div>`,buttons:[{t:'Tschüss',pri:true,fn:()=>this.closeModal()},...(!Net.client?[{t:'Großes Ding',fn:()=>{this.closeModal();Heist.menu()}}]:[])]});
   m.querySelectorAll('.shoprow').forEach(b=>{const price=b.dataset.k?WEAPONS[b.dataset.k].price:+b.dataset.p;if(price>Game.money)b.disabled=true;b.onclick=()=>{if(Game.money<price)return;Game.money-=price;Snd.play('cash');Hud.dirty=true;if(Net.client)Net.act('b',b.dataset.k||b.dataset.x);
    if(b.dataset.k){const k=b.dataset.k;Game.inv[k]=WEAPONS[k].melee?1:(Game.inv[k]||0)+WEAPONS[k].ammo;Game.wp=k}else if(b.dataset.x==='armor')Game.player.armor=100;else if(b.dataset.x==='heal')Game.player.hp=100;else if(b.dataset.x==='dose')Game.paint=100;else if(b.dataset.x.startsWith('w_')){const w=b.dataset.x.slice(2);Game.ware[w]=(Game.ware[w]||0)+1}else Game.zettel++;this.shop(s)}});return}
  if(s.s==='bude'){
   const idx=(s.n|0)%ZEITUNGEN.length,have=Game.papers.includes(idx),pr=350;
   const rows=[
    ['kippe','Schachtel Kippen','Puste füllt sich doppelt so schnell, dazu 5 Kippen zum Ziehen (K halten)',80],
    ['dreh','Tabak und Blättchen','5× Drehzeug: selbst drehen mit K',120],
    ['schnaps','Flachmann','30 Gesundheit und wieder Luft',150],
    ['dose','Sprühdosen','Farbe für die Wand',200],
    ['zeitung',ZEITUNGEN[idx],have?'Hast du schon':'Sammelstück '+(Game.papers.length+1)+' von 10',pr]];
   const m=this.slip({title:d.name,sub:`Kasse: ${fmt(Game.money)} · Zeitungen: ${Game.papers.length}/10`,wide:true,
    body:`<div class="table">${rows.map(([k,n,h,p])=>`<button class="shoprow sk" data-x="${k}" ${k==='zeitung'&&have?'disabled':''}><b>${esc(n)}</b><span>${esc(h)}</span><span>${fmt(p)}</span></button>`).join('')}</div>`,
    buttons:[{t:'Tschüss',pri:true,fn:()=>this.closeModal()},...(!Net.client&&!Jobs.job&&!Game.car?[{t:'Kurier-Job',fn:()=>{this.closeModal();Jobs.startKurier(s)}}]:[]),...(Game.isArmed()&&!Net.client?[{t:'Überfallen',fn:()=>{this.closeModal();Street.startRob(s,[300,900])}}]:[])]});
   m.querySelectorAll('.shoprow').forEach(b=>{const k=b.dataset.x,price=rows.find(q=>q[0]===k)[3];
    if(price>Game.money)b.disabled=true;
    b.onclick=()=>{if(Game.money<price||b.disabled)return;Game.money-=price;Snd.play('cash');Hud.dirty=true;
     if(k==='kippe'){Game.kippe=120;Game.stam=1;for(let i=0;i<5;i++)Game.rolled.push({kind:'kippe',ware:null,q:.6,drags:4});Game.say('Eine geraucht, 5 eingesteckt. K halten zum Ziehen.')}
     else if(k==='dreh'){Game.dreh=(Game.dreh||0)+5;Game.say('Drehzeug eingesteckt. K drücken zum Drehen.')}
     else if(k==='schnaps'){Game.player.hp=min(100,Game.player.hp+30);Game.stam=1;Game.say('Brennt. Hilft.')}
     else if(k==='dose'){Game.paint=min(100,Game.paint+60);Snd.play('rattle')}
     else if(k==='zeitung'){Game.buyPaper(idx)}
     this.closeModal()}});
   return}
  if(s.s==='kopier'&&Net.on){if(Net.host){Tausch.dlg();return}Game.say('Beim Zusammenspielen wird nicht gespeichert.');return}
  if(s.s==='kopier'){this.slip({title:d.name,sub:'Stand speichern',body:'<p>Nimmt deinen Stand aufs Tape. Erledigte Aufträge und eroberte Blöcke speichern auch automatisch.</p>',buttons:[{t:'Aufnehmen · 1.000',pri:true,fn:()=>{if(Game.money<1000){this.closeModal();Game.say('Dafür reicht das Geld nicht.');return}Game.money-=1000;this.closeModal();Hud.dirty=true;Tear.rip(()=>{Game.tears=(Game.tears||0)+1;Game.autosave();Tear.stubs();Game.say('Gespeichert. Seite abgerissen.')})}},{t:'Tauschbörse',fn:()=>{this.closeModal();Tausch.dlg()}},{t:'Nein',fn:()=>this.closeModal()}]});return}
  if(s.s==='klinik'){this.slip({title:d.name,sub:'Wird schon wieder',body:'<p>Komplette Behandlung für 200.</p>',buttons:[{t:'Behandeln · 200',pri:true,fn:()=>{this.closeModal();if(Game.money>=200){Game.money-=200;Game.player.hp=100;Hud.dirty=true;Snd.play('pick');if(Net.client)Net.act('b','klinik')}else Game.say('Dafür reicht das Geld nicht.')}},{t:'Nein',fn:()=>this.closeModal()}]});return}
  Game.say(`${d.name}: mit dem Auto draufstellen. ${d.hint}.`)},
 deathWord(w){const c=$('#curtain');c.hidden=false;c.querySelector('b').textContent=w;setTimeout(()=>{c.hidden=true},2500)},
 gameOver(){Hud.hide();this.slip({title:'Game over',sub:`${fmt(Game.money)} Punkte · ${Game.ownedBy(CREW).length} Blöcke · ${Game.kills} gecrosst`,body:'<p>Keine Leben mehr. Beim Weiterspielen geht es am letzten Speicherstand weiter.</p>',keep:true,buttons:[{t:'Zum Menü',pri:true,fn:()=>{this.closeModal();this.title()}}]})},
 win(){Snd.play('mission');Fx.confetti(Game.focus().x,Game.focus().y,120);this.slip({title:'DER BLOCK GEHÖRT DIR',sub:`${World.L.name} · ${fmt(Game.money)} Punkte`,body:`<p>Jede Wand trägt jetzt deinen Tag. ${Game.stats.m||0} Aufträge, ${Game.kills} Gecrosste und ${Game.hefte} von ${Game.hefteAll} Platten.</p><p>Fahr ruhig noch eine Runde. Die Stadt gehört ja dir.</p>`,buttons:[{t:'Weiterfahren',pri:true,fn:()=>this.closeModal()},...(Game.test?[{t:'Zurück zum Editor',fn:()=>{this.closeModal();Editor.resume()}}]:[{t:'Zum Menü',fn:()=>{this.closeModal();this.title()}}])]})},
 radio(i){if(i>=0&&STATIONS[i]&&!Tausch.has(STATIONS[i].lock))i=0;this.lastStation=i;Game.lastRadio=i;Snd.setStation(i);const e=$('#hRadio');if(i<0){e.hidden=true;return}e.hidden=false;e.textContent='♪ '+STATIONS[i].name;Game.say(`${STATIONS[i].name}: ${STATIONS[i].sub}`)},
 radioOff(){$('#hRadio').hidden=true},
 nextRadio(){let i=this.lastStation+1;while(i>=0&&i<STATIONS.length&&!Tausch.has(STATIONS[i].lock))i++;if(i>=STATIONS.length)i=-1;this.radio(i);if(i<0)Game.say('Radio aus')},
 onGallery:null,
 async gallery(){
  const draw=async()=>{
   const own=await Store.ownLevels();
   const rows=Store.gal.map(l=>`<div class="levelrow"><div>${esc(l.name||'Unbenannt')}<small>${l.blocks||0} Blöcke · ${l.w||'?'}×${l.h||'?'}${l.by&&l.by===Store.uid?' · von dir':''}</small></div><button class="btn sk pri" data-play="${esc(l.id)}">Spielen</button>${l.by&&l.by===Store.uid?`<button class="btn sk" data-del="${esc(l.id)}">Löschen</button>`:'<span></span>'}</div>`).join('');
   const mine=own.map(l=>`<div class="levelrow"><div>${esc(l.name)}<small>Dein Entwurf</small></div><button class="btn sk pri" data-own="${esc(l.id)}">Spielen</button><button class="btn sk" data-open="${esc(l.id)}">Bearbeiten</button></div>`).join('');
   const m=this.slip({title:'Level spielen',wide:true,body:`<div class="table"><div class="levelrow"><div>Beton City<small>Die große Stadt mit drei Crews</small></div><button class="btn sk pri" id="gMain">Spielen</button><span></span></div>${mine}</div><h2 style="font-size:24px">Galerie</h2><div class="table">${rows||`<p>${Store.db?(Store.galReady?'Noch keine Level veröffentlicht. Bau das erste im Editor.':'Die Galerie lädt ...'):'Die Galerie ist hier nicht erreichbar. Level-Codes gehen trotzdem.'}</p>`}</div><h2 style="font-size:24px">Level-Code einfügen</h2><textarea id="gCode" aria-label="Level-Code" placeholder="BLOCK1...."></textarea><p id="gErr" hidden style="color:var(--rot)"></p>`,buttons:[{t:'Code spielen',fn:()=>{try{const L=decodeLevel($('#gCode').value);this.closeModal();this.startPlay(L,{id:'code'})}catch(e){const x=$('#gErr');x.hidden=false;x.textContent=e.message==='Das ist kein Level-Code.'?e.message+' Er beginnt mit BLOCK1.':'Der Code ist beschädigt. Kopiere ihn noch einmal komplett.'}}},{t:'Schließen',fn:()=>{this.onGallery=null;this.closeModal()}}]});
   $('#gMain').onclick=()=>{this.onGallery=null;this.closeModal();this.startPlay(CITY(),{id:CITY_ID})};
   m.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{const l=Store.gal.find(x=>x.id===b.dataset.play);try{const L=decodeLevel(l.code);this.onGallery=null;this.closeModal();this.startPlay(L,{id:l.id})}catch(e){Hud.toast('Dieses Level lässt sich nicht öffnen.')}});
   m.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{b.textContent='Wirklich?';if(b.dataset.sure){await Store.unpublish(b.dataset.del);draw()}b.dataset.sure='1'});
   m.querySelectorAll('[data-own]').forEach(b=>b.onclick=()=>{const l=own.find(x=>x.id===b.dataset.own);const L=decodeLevel(l.code);this.onGallery=null;this.closeModal();this.startPlay(L,{id:l.id})});
   m.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const l=own.find(x=>x.id===b.dataset.open);this.onGallery=null;this.closeModal();Editor.open(decodeLevel(l.code),l.id)})};
  this.onGallery=()=>{if(this.modalOpen&&$('#gCode'))draw()};await draw()},
 mouseSetup(){const cv=$('#cv');
  addEventListener('mousemove',e=>{Input.mx=e.clientX;Input.my=e.clientY;Input.mouseAge=0});
  cv.addEventListener('mousedown',e=>{if(this.mode!=='play')return;
   if(e.button===2){Input.mright=true;Wheel.open()}else if(!Wheel.on)Input.mdown=true;
   Input.mouseAge=0;Snd.init();e.preventDefault()});
  addEventListener('mousemove',e=>{if(Wheel.on)Wheel.move(e.clientX,e.clientY)});
  addEventListener('mouseup',e=>{Input.mdown=false;if(e&&e.button===2&&Wheel.on)Wheel.close(true);Input.mright=false});
  cv.addEventListener('wheel',e=>{if(this.mode==='play'){Input.wheel+=sign(e.deltaY)}},{passive:true});
  cv.addEventListener('contextmenu',e=>e.preventDefault())},
 touchSetup(){
  const z=$('#tZone'),st=$('#tStick'),kn=$('#tKnob');let id=null,ox=0,oy=0;
  addEventListener('touchstart',()=>{if(!Input.touch){Input.touch=true;Input.mouseAge=99;if(this.mode==='play')this.setTouch()}},{passive:true,capture:true});
  z.addEventListener('pointerdown',e=>{id=e.pointerId;z.setPointerCapture(id);const r=z.getBoundingClientRect();ox=e.clientX;oy=e.clientY;st.hidden=false;st.style.left=(ox-r.left)+'px';st.style.top=(oy-r.top)+'px';kn.style.transform='translate(-50%,-50%)';Input.stick.on=true;Input.stick.x=Input.stick.y=0});
  z.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy;const l=hypot(dx,dy),m=52;if(l>m){dx*=m/l;dy*=m/l}Input.stick.x=dx/m;Input.stick.y=dy/m;kn.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
  const end=e=>{if(e.pointerId!==id)return;id=null;st.hidden=true;Input.stick.on=false;Input.stick.x=Input.stick.y=0};z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end);
  const hold=(el,k)=>{el.addEventListener('pointerdown',e=>{Input[k]=true;Snd.init();e.preventDefault()});for(const n of['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>{Input[k]=false})};
  hold($('#tFire'),'tfire');hold($('#tBrake'),'tbrake');
  $('#tAct').addEventListener('pointerdown',e=>{Input.hit.KeyE=true;Snd.init();e.preventDefault()});
  hold($('#tTurbo'),'tturbo');hold($('#tSmoke'),'tsmoke');hold($('#tSpray'),'tspray');
  $('#tWp').addEventListener('pointerdown',()=>{Input.hit.KeyC=true});
  $('#tMap').addEventListener('pointerdown',()=>{if(this.mode==='play')this.toggleMap()});
  $('#tMenu').addEventListener('pointerdown',()=>this.pause())}
};
const CITY_ID='betoncity2';let cityCache=null;
function CITY(){if(!cityCache)cityCache=genCity(7,'Beton City');return cityCache.clone()}
