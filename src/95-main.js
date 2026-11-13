/* Start und Hauptschleife */
const STEP=1/60;let lastT=performance.now(),acc=0;
function loop(now){
 requestAnimationFrame(loop);
 const dt=min(.05,(now-lastT)/1000);lastT=now;Input.mouseAge+=dt;FP.pre();
 if(UI.mode==='editor'&&!Game.running){Editor.frame(dt);return}
 let n=0;
 const wallUp=UI.mode==='title'&&!$('#title').hidden;
 if(wallUp){Spray.tick(dt);return}
 if(Rennen.on)Rennen.step(min(dt,.05));else if(Game.running&&!Game.paused)Rennen.szene(dt);
 if(Indoor.on){if(!Game.paused&&!document.hidden)Indoor.step(min(dt,.05));Indoor.draw();if(UI.mode==='play')Hud.update(dt);return}
 if(Game.running&&(!Game.paused||Net.on)&&!document.hidden){if(Net.client){Net.clientStep(dt);n=1}else{if(Game.slowT>0){Game.slowT-=dt;acc+=dt*.3}else acc+=dt*((Taxi.ff()||Bus.ff())?3:1)*(typeof Dev!=='undefined'?Dev.speed:1);const nm=(Taxi.ff()||Bus.ff())?9:3;while(acc>=STEP&&n<nm){Game.step(STEP);acc-=STEP;n++}if(n===nm)acc=0}if(n)Input.flush()}
 else if(Game.paused)Input.flush();
 Spray.tick(dt);
 Render.frame(Game.paused&&!Net.on?0:dt);
 if(UI.mode==='play')Hud.update(dt)}
/* --- Musik: ein Track, Intro einmal im Menue, danach nahtloser Loop ohne Intro --- */

const MUS_A=10.688,MUS_B=34.688;   /* Ab dem ersten Kick, 24 s = 3 Phrasen zu 8 s bei 90 BPM */
const Mus={buf:null,src:null,gain:null,on:true,want:false,duckT:false,vol:.72,
 init(){
  this.on=Store.lsGet('mus',true)!==false;this.sync();
  const b=$('#bMus');if(b)b.onclick=()=>{Snd.init();this.toggle()};
  /* Der bestehende Ton-Schalter nimmt die Musik mit, das Autoradio blendet sie weg */
  const t=Snd.toggle.bind(Snd);Snd.toggle=()=>{const r=t();this.apply();return r};
  const st=Snd.setStation.bind(Snd);Snd.setStation=i=>{st(i);this.duck(i>=0)};
  /* Ohne Netzwerkaufruf: der Base64-Block wird direkt in einen Puffer geschrieben */
  try{const bin=atob(MUS_B64),n=bin.length,u8=new Uint8Array(n);for(let k=0;k<n;k++)u8[k]=bin.charCodeAt(k);this.raw=u8.buffer;
   this.err=null;const go=c=>{try{const p=c.decodeAudioData(this.raw,b2=>{this.buf=b2;if(this.want)this.play(0)},e=>{this.err='decode'});if(p&&p.then)p.then(b2=>{if(!this.buf){this.buf=b2;if(this.want)this.play(0)}}).catch(()=>{this.err='decode'})}catch(e){this.err='decode'}};
   if(Snd.ctx)go(Snd.ctx);else this.pending=go}catch(e){this.err='base64'}
  /* Tonausgabe ist erst nach der ersten Eingabe erlaubt */
  this.want=true;this.start();
  const once=()=>{this.start();for(const n of['pointerdown','keydown','touchstart'])removeEventListener(n,once,true)};
  for(const n of['pointerdown','keydown','touchstart'])addEventListener(n,once,true);
 },
 start(){Snd.init();const c=Snd.ctx;if(!c)return;
  if(this.pending){const p=this.pending;this.pending=null;p(c)}
  if(c.state==='suspended')c.resume();
  if(this.buf&&!this.src)this.play(0)},
 play(from){const c=Snd.ctx;if(!c||!this.buf)return;
  if(this.src){try{this.src.stop()}catch(e){}this.src=null}
  if(!this.gain){this.gain=c.createGain();this.gain.connect(Snd.master)}
  this.gain.gain.value=this.level();
  const s=c.createBufferSource();s.buffer=this.buf;s.loop=true;s.loopStart=MUS_A;s.loopEnd=MUS_B;
  s.connect(this.gain);s.start(0,from||0);this.src=s},
 level(){return this.on&&!this.duckT?this.vol:0},
 apply(){if(this.gain&&Snd.ctx)this.gain.gain.setTargetAtTime(this.level(),Snd.ctx.currentTime,.12)},
 duck(v){this.duckT=!!v;this.apply()},
 menu(){this.want=true;if(this.buf&&Snd.ctx)this.play(0);else this.start()},
 toggle(){this.on=!this.on;Store.lsSet('mus',this.on);this.sync();this.apply();if(this.on)this.start();return this.on},
 sync(){const b=$('#bMus');if(b)b.textContent='Musik: '+(this.on?'an':'aus')}};

/* --- Strassenmusik: Tasten druecken, Melodie spielen, Publikum zahlt --- */
const BUSK_KEYS='HJKLUIOBNV';   /* Buchstaben, die sonst nichts ausloesen */
const BUSK_TUNE=[0,0,7,7,9,9,7,5,5,4,4,2,2,0,-1,0,4,4,5,5,4,2,0,2,0,-3,0,4,7,9,7,4];
const Busk={on:false,i:0,key:'',combo:0,earned:0,next:[],t:0,wrong:0,
 start(){this.on=true;this.i=0;this.combo=0;this.earned=0;this.t=0;this.next=[];
  for(let k=0;k<5;k++)this.next.push(BUSK_KEYS[irnd(0,BUSK_KEYS.length-1)]);
  $('#busk').hidden=false;this.draw();Game.say('Spiel drauf los: drück die Buchstaben.')},
 stop(){if(!this.on)return;this.on=false;$('#busk').hidden=true;
  if(this.earned>0)Game.say('Hut geleert: '+fmt(this.earned)+' zusammengespielt.')},
 note(n){const f=196*2**(n/12);Snd.tone('triangle',f,f,.5,.22);Snd.tone('triangle',f*2,f*2,.3,.08);
  Snd.hiss(.05,.05,3000,1,'highpass')},
 /* Wie viele hoeren zu? Davon haengt der Lohn ab */
 crowd(){const p=Game.player;if(!p)return[];const out=[];
  for(const q of World.peds){if(q.dead||q.car||q.isPlayer||q.team!==NONE)continue;
   if(hypot(q.x-p.x,q.y-p.y)<6.5)out.push(q)}
  return out},
 hit(ch){
  if(!this.on)return false;
  if(ch!==this.next[0]){this.wrong=.35;this.combo=0;Snd.tone('sawtooth',150,120,.18,.12);this.draw();return true}
  this.note(BUSK_TUNE[this.i%BUSK_TUNE.length]);this.i++;this.combo++;
  this.next.shift();this.next.push(BUSK_KEYS[irnd(0,BUSK_KEYS.length-1)]);
  const list=this.crowd();
  if(list.length){
   /* Münzen in den Koffer: nur wer zuhört, wirft etwas (Preisliste: 0,50–2 DM) */
   const pay=list.length?PREIS.r(clamp(list.length*(.1+random()*.4),PREIS.gitarre[0],PREIS.gitarre[1])*(1+min(this.combo,16)*.05)):0;
   if(pay>0&&this.i%2===0){const v=Game.addMoney(pay,true);this.earned+=v;
    const q=pick(list);Fx.text('+'+v,q.x,q.y-.6,'#f2c53d',.34)}}
  if(this.combo>0&&this.combo%16===0){Fx.confetti(Game.player.x,Game.player.y,8);Snd.play('cash',.4)}
  this.draw();return true},
 step(dt){if(!this.on)return;this.t+=dt;if(this.wrong>0)this.wrong-=dt;
  const p=Game.player;
  if(!p||p.dead||Game.car||Game.wp!=='gitarre'){this.stop();return}
  if((this.ct=(this.ct||0)-dt)<=0){this.ct=1.2;this.draw()}},
 draw(){const e=$('#busk');if(!e||!this.on)return;
  const n=this.crowd().length;
  e.innerHTML=this.next.map((k,i)=>`<b class="${i?'':'now'}">${k}</b>`).join('')+
   `<small>${n?n+' hören zu':'keiner hört zu'} · ${fmt(this.earned)} · Kombo ${this.combo}</small>`;
  e.classList.toggle('miss',this.wrong>0)}};

/* --- Waffenrad: rechte Maustaste halten, auf das Feld ziehen, loslassen --- */
const Wheel={on:false,cx:0,cy:0,sel:-1,slots:[],el:null,
 open(){
  if(UI.mode!=='play'||UI.modalOpen||!Game.player||Game.dying>0)return;
  const inv=Game.inv;
  this.slots=WEAPON_ORDER.filter(k=>inv[k]).slice(0,10);
  if(this.slots.length<2)return;
  this.on=true;this.cx=innerWidth/2;this.cy=innerHeight/2;this.sel=this.slots.indexOf(Game.wp);
  const e=this.el||(this.el=$('#wheel'));
  e.style.left=this.cx+'px';e.style.top=this.cy+'px';
  /* Radius so, dass die Kaertchen auch bei acht Plaetzen auseinanderliegen */
  const N=this.slots.length,R=max(118,min(210,min(innerWidth,innerHeight)*.3,N*104/TAU+54));
  this.R=R;
  e.innerHTML=this.slots.map((k,i)=>{
   const a=i/N*TAU-PI/2,w=WEAPONS[k];
   const n=k==='faust'||k==='gitarre'?'':inv[k];
   return `<div class="ws" data-i="${i}" style="left:${cos(a)*R}px;top:${sin(a)*R}px">
    <canvas width="70" height="40"></canvas><b>${esc(w.name)}</b>${n?`<i>${n}</i>`:''}</div>`}).join('')+
   '<div class="wc"></div>';
  e.hidden=false;
  /* Jede Waffe wird so gezeichnet, wie sie auch in der Hand aussieht */
  e.querySelectorAll('.ws canvas').forEach((cv,i)=>{
   const g=cv.getContext('2d');g.translate(22,20);g.scale(.72,.72);g.lineCap='round';g.lineJoin='round';
   g.strokeStyle=INK;g.lineWidth=2.4;
   if(this.slots[i]==='faust'){g.fillStyle='#e8c49a';g.beginPath();rrect(g,-8,-9,20,18,6);g.fill();g.stroke()}
   else drawWeapon(g,this.slots[i])});
  this.paint();Snd.play('rattle',.3)},
 move(x,y){if(!this.on)return;
  const dx=x-this.cx,dy=y-this.cy,d=hypot(dx,dy);
  this.sel=d<34?-1:(round((atan2(dy,dx)+PI/2)/TAU*this.slots.length)%this.slots.length+this.slots.length)%this.slots.length;
  this.paint()},
 paint(){const e=this.el;if(!e)return;
  e.querySelectorAll('.ws').forEach((n,i)=>n.classList.toggle('on',i===this.sel))},
 close(take){if(!this.on)return;this.on=false;if(this.el)this.el.hidden=true;
  if(take&&this.sel>=0){const k=this.slots[this.sel];
   if(Game.inv[k]&&k!==Game.wp){Game.wp=k;Hud.dirty=true;Hud.weaponPop();Snd.play('pick',.5)}}
  Input.mdown=false}};

/* Bilder fuer das Inventar: dieselben Striche wie im Spiel, nur groesser */
function drawItemIcon(g,kind,arg){
 const ring=(col,inner)=>{g.fillStyle=col;g.beginPath();g.arc(0,0,21,0,TAU);g.fill();g.stroke();
  g.strokeStyle=inner;g.lineWidth=1.4;for(let k=1;k<4;k++){g.beginPath();g.arc(0,0,5*k,0,TAU);g.stroke()}
  g.strokeStyle=INK;g.lineWidth=2.4};
 switch(kind){
  case'wp':{g.save();g.scale(1.25,1.25);
   if(arg==='faust'){g.fillStyle='#e8c49a';g.beginPath();rrect(g,-11,-11,24,22,7);g.fill();g.stroke();
    g.lineWidth=1.6;g.beginPath();for(let k=-5;k<9;k+=5){g.moveTo(k,-6);g.lineTo(k,2)}g.stroke()}
   else drawWeapon(g,arg);
   g.restore();break}
  case'cd':{ring('#dceaf6','#9fc7e6');g.fillStyle='#fdfbf1';g.beginPath();g.arc(0,0,6,0,TAU);g.fill();g.stroke();
   g.globalAlpha=.5;g.strokeStyle='#ff8fd0';g.lineWidth=4;g.beginPath();g.arc(0,0,15,.5,1.5);g.stroke();
   g.strokeStyle='#8fe0ff';g.beginPath();g.arc(0,0,15,3.1,4.1);g.stroke();g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=2.4;break}
  case'kohle':{g.save();g.scale(2.4,2.4);Kohle.draw(g,0,0,16);g.restore();break}
  case'lose':{g.save();for(let k=0;k<5;k++){g.save();g.translate(-12+k*6,(k%2)*4-2);g.rotate((k-2)*.35);g.fillStyle='#a8d99a';g.fillRect(-12,-7,24,14);g.strokeRect(-12,-7,24,14);g.restore()}g.restore();break}
  case'lp':{ring('#26262a','#44454c');g.fillStyle='#e0b020';g.beginPath();g.arc(0,0,7,0,TAU);g.fill();g.stroke();break}
  case'ka':{g.fillStyle='#e8e2cf';g.beginPath();rrect(g,-21,-14,42,28,4);g.fill();g.stroke();
   g.fillStyle='#e0b020';g.fillRect(-18,-11,36,5);
   g.fillStyle='#3a3b40';g.beginPath();rrect(g,-12,-3,24,12,2);g.fill();
   g.fillStyle='#e8e2cf';for(const hx of[-6,6]){g.beginPath();g.arc(hx,3,3.4,0,TAU);g.fill()}break}
  case'flasche':{g.save();g.rotate(-.3);g.fillStyle='#4f9b6a';g.beginPath();rrect(g,-18,-9,30,18,6);g.fill();g.stroke();
   g.beginPath();rrect(g,11,-4,11,8,3);g.fill();g.stroke();
   g.fillStyle='#f6f3e6';g.fillRect(-10,-8,8,16);g.strokeRect(-10,-8,8,16);g.restore();break}
  case'dose':{g.save();g.scale(1.3,1.3);drawWeapon(g,'dose');g.restore();break}
  case'zettel':{g.fillStyle='#fdfbf1';g.beginPath();rrect(g,-19,-13,38,26,2);g.fill();g.stroke();
   g.lineWidth=1.5;g.beginPath();for(let k=-7;k<9;k+=6){g.moveTo(-13,k);g.lineTo(13,k)}g.stroke();
   g.lineWidth=2.4;g.fillStyle='#e81f18';g.beginPath();g.arc(11,-8,4,0,TAU);g.fill();break}
  case'zeitung':{g.fillStyle='#f3efe2';g.beginPath();rrect(g,-20,-14,40,28,2);g.fill();g.stroke();
   g.fillStyle='#22222a';g.fillRect(-16,-11,32,5);
   g.lineWidth=1.3;g.beginPath();for(let k=-2;k<11;k+=4){g.moveTo(-16,k);g.lineTo(-1,k)}g.stroke();
   g.strokeRect(2,-3,14,12);g.lineWidth=2.4;break}
  case'heft':{ring('#17181c','#55575d');g.fillStyle='#e81f18';g.beginPath();g.arc(0,0,6,0,TAU);g.fill();g.stroke();break}
  case'jacke':{g.fillStyle='#5a6b8a';g.beginPath();
   g.moveTo(-14,-12);g.lineTo(14,-12);g.lineTo(18,-4);g.lineTo(12,-1);g.lineTo(12,13);g.lineTo(-12,13);g.lineTo(-12,-1);g.lineTo(-18,-4);g.closePath();g.fill();g.stroke();
   g.lineWidth=1.6;g.beginPath();g.moveTo(0,-11);g.lineTo(0,13);g.stroke();g.lineWidth=2.4;break}
  case'key':{g.fillStyle='#e0b020';g.beginPath();g.arc(-9,0,9,0,TAU);g.fill();g.stroke();
   g.fillStyle='#fdfbf1';g.beginPath();g.arc(-9,0,3.5,0,TAU);g.fill();g.stroke();
   g.fillStyle='#e0b020';g.beginPath();rrect(g,0,-3.5,22,7,2);g.fill();g.stroke();
   g.beginPath();rrect(g,12,3,4,7,1);g.fill();g.stroke();g.beginPath();rrect(g,18,3,4,7,1);g.fill();g.stroke();break}
 }}
function boot(){
 buildFigures();loadFigImgs();loadWeapImgs();applyFigImgs();KIT.load();Render.init();UI.boot();Store.init();Mus.init();Dev.boot();Kohle.init();
 const fontsReady=document.fonts?Promise.race([Promise.all([document.fonts.load('32px "Permanent Marker"'),document.fonts.load('60px "Sedgwick Ave Display"'),document.fonts.load('21px Caveat'),document.fonts.load('17px "Patrick Hand"')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
 UI.mode='title';$('#title').hidden=false;UI.drawWall();addEventListener('resize',()=>{if(UI.mode==='title')UI.drawWall();Tear.stubs()});
 Game.startAttract(CITY());
 fontsReady.then(()=>{roofCache.clear();carTex.clear();Tag.clearText();figCache.clear();World.chunks.dirtyAll();if(UI.mode==='title')UI.drawWall()});
 requestAnimationFrame(loop);
 /* Gastgeber im Hintergrund-Tab rechnet weiter */
 const bgTick=()=>{if(!document.hidden||!Net.host||!Game.running){Net.bgT=0;return}const n=performance.now(),d=min(1,(n-(Net.bgT||n))/1000);Net.bgT=n;let a=d;while(a>=STEP){Game.step(STEP);a-=STEP}};
 /* Ein Worker-Takt wird im Hintergrund weniger gedrosselt als setInterval */
 try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));w.onmessage=bgTick}catch(e){setInterval(bgTick,100)}
 window.__Net=Net;window.Fest=Fest;window.Stadt3D=Stadt3D;window.BK2=BK2;window.Strasse=Strasse;window.Karte=Karte;window.Bahn=Bahn;window.Ampel=Ampel;window.Verkehr=Verkehr;window.Scenes=Scenes;window.Werkbank=Werkbank;window.Kiezboden=Kiezboden;window.Kiezhaus=Kiezhaus;window.Kiezmal=Kiezmal;window.__TS=TS;window.__figs={CREWFIG,BOSSFIG,CIVFIG,CIVFIG_E,COPFIG,figBlit,KIT,Street,Roll,WARE};window.Viertel=Viertel;window.__MV=MapView;window.Indoor=Indoor;window.Rennen=Rennen;window.FP=FP;window.FPH=FPH;window.FPSHEET=FPSHEET;window.Laden=Laden;window.PICKS=PICKS;window.explosion=explosion;window.addFlame=addFlame;window.Fx=Fx;window.FPSHOP=FPSHOP;window.PREIS=PREIS;window.fmtK=fmt;window.FPA=FPA;window.FPFAS=FPFAS;window.__figs.Taxi=Taxi;window.__figs.Jobs=Jobs;window.__figs.Heist=Heist;window.__figs.Garage=Garage;window.__figs.Ruf=Ruf;window.__figs.TT=TT;window.__figs.Lose=Lose;window.__figs.Tausch=Tausch;window.__figs.carSprite=carSprite;window.__figs.M=M;window.__figs.spawnCar=spawnCar;window.__figs.T=T;window.Theme=Theme;window.Dev=Dev;window.__figs.DIRS=DIRS;window.__figs.isRoadT=isRoadT;window.VK=VK;window.KLASSE=KLASSE;window.fireWeaponExport=fireWeapon;window.__TPL=TPL;window.__Sc=Scenes;window.__SC=SCENES;window.stepCarExport=stepCar;window.__TB={Spray,Tag,Style,Game,World,Input,Render,M,UI,Editor,Hud,Store,T,decodeLevel,encodeLevel,computeBlocks,CARS,TT,Lose,Street,Heist,Garage,Dev,Theme,makeCar,makePed,spawnCar,Tuning,Werkzeug};window.Werkzeug=Werkzeug;window.Bus=Bus;window.Leben=Leben;window.Tuning=Tuning}
boot();
