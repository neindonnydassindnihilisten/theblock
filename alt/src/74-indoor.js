/* Lagerhallen von innen: die Ansicht kippt in die Seitenansicht, Springen und Schießen wie im Jump 'n' Run */
const IN_G=52,            /* Fallbeschleunigung in Feldern je Sekunde² */
      IN_RUN=9.2,         /* Lauftempo */
      IN_JMP=17.5,        /* Absprung */
      IN_PW=.42,IN_PH=1.5;/* Breite und Höhe der Figur in Feldern */

const Indoor={
 on:false,halls:[],hall:null,lvl:null,
 p:null,back:null,shots:[],guards:[],loot:[],fx:[],t:0,msg:'',msgT:0,

 /* --- Hallen aus dem Level einsammeln (wird beim Laden aufgerufen) --- */
 collect(L){
  this.halls=[];
  for(const o of (L.obj||[]))if(o.k==='halle')
   this.halls.push({x:o.x+.5,y:o.y+.5,door:{x:o.x+.5,y:o.y+.5},seed:(o.x*733+o.y*197)>>>0,w:o.w|0,h:o.h|0});
  return this.halls},
 near(x,y,rad=1.5){let best=null,bd=rad;
  for(const h of this.halls){const d=hypot(h.door.x-x,h.door.y-y);if(d<bd){bd=d;best=h}}
  return best},

 /* --- Betreten und Verlassen --- */
 /* Warum man gerade nicht reinkann - oder null */
 warum(){
  if(Net.on)return 'Im Mehrspieler bleibt die Halle zu.';
  if(Game.car)return 'Zu Fuß, nicht mit dem Wagen.';
  if(Game.wanted)return 'Nicht mit der Fahndung im Nacken.';
  if(Taxi.ride)return 'Erst die Taxifahrt zu Ende bringen.';
  if(Jobs.job)return 'Erst den Auftrag abschließen.';
  if(M.cur)return 'Erst das Ding zu Ende bringen.';
  if(Game.war)return 'Mitten im Revierkampf? Später.';
  if(Game.rob)return 'Erst den Überfall zu Ende bringen.';
  return null},
 enter(hall){
  if(this.on||!hall||!Game.player)return false;
  const w=this.warum();if(w){Game.say(w);return false}
  this.hall=hall;this.lvl=this.build(hall.seed);
  /* Platzhalter bis der Projektinhaber Zahlen nennt: wie ein Überfall, mal Viertel-Faktor */
  {const v=Viertel.at(hall.door.x,hall.door.y),bt=KLASSE[v?v.cls:1].beute;
   this.lvl.safe.wert=round(PREIS.von(PREIS.tresor)*bt/10)*10}
  this.back={x:Game.player.x,y:Game.player.y};
  this.p={x:this.lvl.start.x,y:this.lvl.start.y,vx:0,vy:0,face:1,grounded:false,coyote:0,anim:0,cd:0};
  this.shots=[];this.fx=[];this.t=0;
  this.on=true;Game.paused=false;document.body.classList.add('indoor');
  Snd.play('door');Mus.duck&&Mus.duck(false);
  this.say('Lagerhalle · raus geht es links am Tor mit E');
  return true},
 leave(){
  if(!this.on)return;
  this.on=false;document.body.classList.remove('indoor');
  const b=this.back,p=Game.player;
  if(b&&p){p.x=b.x;p.y=b.y+.9;p.vx=p.vy=0}
  Render.snap();Snd.play('door');Hud.dirty=true},

 say(s){this.msg=s;this.msgT=3.2},
 /* Hinweisfeld auf der Karte */
 pickMap(test){for(const h of this.halls)test(h.door,'Lagerhalle','Mit E hineingehen','#8a5f2a')},

 /* --- Hallenplan: Ebenen, Kisten, Beute, Wachen --- */
 build(seed){
  const r=RNG(seed||7),W=34+floor(r()*16),H=11;
  const plats=[],crates=[],guards=[],loot=[];
  /* Boden und Decke */
  plats.push({x:0,y:0,w:W,h:.6,solid:true});
  /* Regalebenen: zwei bis drei Etagen, links und rechts versetzt */
  const et=2+(r()<.5?1:0);
  for(let e=1;e<=et;e++){
   const y=e*2.9,n=2+floor(r()*3);
   let x=1.5+r()*3;
   for(let k=0;k<n;k++){
    const w=3+r()*5.5;
    if(x+w>W-2)break;
    plats.push({x,y,w,h:.42,solid:false});
    /* Kisten und Fässer auf der Ebene */
    if(r()<.6)crates.push({x:x+r()*(w-1),y:y+.42,k:r()<.5?'kiste':'fass'});
    if(r()<.55)loot.push({x:x+.6+r()*max(.4,w-1.6),y:y+.95,k:r()<.6?'tape':r()<.85?'flasche':'platte',got:false});
    x+=w+1.6+r()*3}}
  /* Boden: Kisten als Deckung, Beute dazwischen */
  for(let k=0;k<6+floor(r()*5);k++){const x=3+r()*(W-6);
   crates.push({x,y:.6,k:r()<.45?'kiste':r()<.8?'fass':'palette'})}
  for(let k=0;k<5+floor(r()*4);k++)loot.push({x:2.5+r()*(W-5),y:1.1,k:r()<.55?'tape':r()<.8?'flasche':'cd',got:false});
  /* Wachen patrouillieren auf dem Boden und auf den Ebenen */
  const gn=2+floor(r()*3);
  for(let k=0;k<gn;k++){
   const pl=plats[floor(r()*plats.length)];
   const x=pl.x+1+r()*max(1,pl.w-2),y=pl.y+pl.h;
   guards.push({x,y,vx:0,vy:0,hp:60,face:r()<.5?-1:1,x0:pl.x+.6,x1:pl.x+pl.w-.6,cd:r()*1.4,hit:0,dead:0,fig:null})}
  /* Tresor am rechten Ende */
  const safe={x:W-2.6,y:.6,open:false,wert:0};   /* Wert wird beim Betreten nach Viertel gesetzt */
  return {W,H,plats,crates,guards,loot,safe,start:{x:3.4,y:1.2},exit:{x:.9,y:.6}}},

 /* --- Schritt --- */
 step(dt){
  if(!this.on)return;
  const L=this.lvl,p=this.p,P=Game.player,I=Input;
  this.t+=dt;if(this.msgT>0)this.msgT-=dt;
  if(!P||P.dead){this.leave();return}

  /* Laufen */
  const li=(I.down('KeyA','ArrowLeft')?-1:0)+(I.down('KeyD','ArrowRight')?1:0);
  const run=(I.down('ShiftLeft','ShiftRight')&&Game.stam>.04)?1.45:1;
  if(run>1)Game.stam=clamp(Game.stam-dt*.3,0,1);else Game.stam=clamp(Game.stam+dt*.2,0,1);
  p.vx=li*IN_RUN*run;
  if(li)p.face=li;
  p.anim+=abs(p.vx)*dt*1.6;

  /* Springen, mit kurzer Nachsicht nach der Kante */
  p.coyote=p.grounded?.12:max(0,p.coyote-dt);
  if((I.took('Space')||I.took('KeyW')||I.took('ArrowUp'))&&p.coyote>0){p.vy=IN_JMP;p.coyote=0;p.grounded=false;Snd.play('step',.5)}
  if(p.vy>0&&!(I.down('Space')||I.down('KeyW')||I.down('ArrowUp')))p.vy-=IN_G*.9*dt;  /* kurz tippen = niedriger Sprung */
  p.vy-=IN_G*dt;if(p.vy<-34)p.vy=-34;

  /* Bewegung und Ebenen */
  p.x=clamp(p.x+p.vx*dt,.6,L.W-.6);
  const oy=p.y;p.y+=p.vy*dt;
  p.grounded=false;
  for(const q of L.plats){
   if(p.x+IN_PW/2<q.x||p.x-IN_PW/2>q.x+q.w)continue;
   const top=q.y+q.h;
   if(p.vy<=0&&oy>=top-.02&&p.y<=top){p.y=top;p.vy=0;p.grounded=true}
   else if(q.solid&&p.vy>0&&oy+IN_PH<=q.y&&p.y+IN_PH>=q.y){p.y=q.y-IN_PH;p.vy=0}}
  if(p.y<0){p.y=0;p.vy=0;p.grounded=true}

  /* Beute einsammeln */
  for(const o of L.loot){if(o.got)continue;
   if(hypot(o.x-p.x,o.y-(p.y+.7))<1.1){o.got=true;
    let txt;
    if(o.k==='flasche'){Game.inv.flasche=(Game.inv.flasche||0)+1;txt='+1 Pfand'}
    else{const k=o.k==='platte'?'lp':o.k==='cd'?'cd':'ka';TT.add(k,1);
     txt='+1 '+(k==='cd'?'CD':k==='lp'?'Platte':'Kassette')}
    Snd.play('pick',.5);Hud.dirty=true;
    this.fx.push({x:o.x,y:o.y,t:.5,s:txt})}}
  /* Tresor */
  const S=L.safe;
  if(!S.open&&abs(S.x-p.x)<1.1&&abs(S.y-p.y)<1.4&&Input.took('KeyF')){
   S.open=true;const got=Lose.add(S.wert);Ruf.add(RUF_FOR.rob,'halle');Snd.play('cash');
   this.fx.push({x:S.x,y:S.y+1,t:1.4,s:'+'+fmt(got)});this.say('Tresor geknackt · lose Scheine, mit N bündeln')}

  /* Schießen und Schlagen */
  if(p.cd>0)p.cd-=dt;
  const w=WEAPONS[Game.wp]||WEAPONS.faust;
  if((Input.mdown||Input.down('ControlLeft'))&&p.cd<=0&&(w.melee||w.thrown||Game.inv[Game.wp]>0)){
   p.cd=w.rate||.3;
   const m=this.mouseWorld(),a=atan2((m.y)-(p.y+.85),m.x-p.x);
   if(w.melee||w.thrown){   /* Wurfwaffen gelten drinnen als Nahkampf */
    for(const q of L.guards){if(q.dead)continue;
     if(hypot(q.x-p.x,q.y+.7-(p.y+.8))<(w.range||.9)+.7&&sign(q.x-p.x)===sign(cos(a))||hypot(q.x-p.x,q.y-p.y)<1){
      this.hitGuard(q,(w.dmg||12)*1.2)}}
    Snd.play('punch',.5)}
   else{
    const n=w.pellets||1;
    for(let k=0;k<n;k++){const sp=(w.spread||0)*(random()-.5)*2;
     this.shots.push({x:p.x+cos(a)*.6,y:p.y+.85+sin(a)*.6,vx:cos(a+sp)*(w.speed||22),vy:sin(a+sp)*(w.speed||22),t:w.life||.6,dmg:w.dmg,mine:true})}
    if(!(typeof Dev!=='undefined'&&Dev.infAmmo))Game.inv[Game.wp]--;
    if(Game.inv[Game.wp]<=0){delete Game.inv[Game.wp];Game.wp='faust'}
    Snd.play(w.snd||'shot',.6);Hud.dirty=true}}

  /* Wachen */
  for(const q of L.guards){
   if(q.dead){q.dead+=dt;continue}
   if(q.hit>0)q.hit-=dt;
   const sees=abs(q.y-p.y)<1.6&&abs(q.x-p.x)<13&&sign(p.x-q.x)===q.face;
   if(sees){q.cd-=dt;
    if(q.cd<=0){q.cd=1.1+random()*.7;
     const a=atan2(p.y+.85-(q.y+.85),p.x-q.x);
     this.shots.push({x:q.x+cos(a)*.6,y:q.y+.85,vx:cos(a)*17,vy:sin(a)*17,t:.9,dmg:7,mine:false});
     Snd.play('shot',.35)}}
   else{q.x+=q.face*2.2*dt;
    if(q.x<q.x0){q.x=q.x0;q.face=1}if(q.x>q.x1){q.x=q.x1;q.face=-1}
    if(abs(p.x-q.x)<9&&abs(q.y-p.y)<1.6)q.face=sign(p.x-q.x)||q.face}}

  /* Schüsse */
  for(let i=this.shots.length-1;i>=0;i--){const s=this.shots[i];
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy-=6*dt;s.t-=dt;
   let weg=s.t<=0||s.x<0||s.x>L.W||s.y<-1;
   if(!weg&&s.mine){for(const q of L.guards){if(q.dead)continue;
    if(abs(q.x-s.x)<.5&&s.y>q.y&&s.y<q.y+1.7){this.hitGuard(q,s.dmg);weg=true;break}}}
   else if(!weg){if(abs(p.x-s.x)<.45&&s.y>p.y&&s.y<p.y+IN_PH){
     Game.hurt(s.dmg,null,'schuss');weg=true;Fx.shake&&Fx.shake(.12)}}
   if(!weg)for(const q of L.plats){if(q.solid&&s.x>q.x&&s.x<q.x+q.w&&s.y>q.y&&s.y<q.y+q.h){weg=true;break}}
   if(weg)this.shots.splice(i,1)}

  for(let i=this.fx.length-1;i>=0;i--){this.fx[i].t-=dt;this.fx[i].y+=dt*.8;if(this.fx[i].t<=0)this.fx.splice(i,1)}

  /* Raus */
  if(p.x<L.exit.x+1.4&&Input.took('KeyE'))this.leave()},

 hitGuard(q,dmg){
  q.hp-=dmg;q.hit=.14;
  if(q.hp<=0&&!q.dead){q.dead=.01;TT.add('ka',1);
   this.fx.push({x:q.x,y:q.y+1,t:.9,s:'Erledigt · +1 Kassette'});Snd.play('hit',.6)}},

 mouseWorld(){
  const cv=Render.cv,W=cv.width/Render.dpr,H=cv.height/Render.dpr,z=this.zoom(),L=this.lvl;
  const camx=clamp(this.p.x,W/2/z,max(W/2/z,L.W-W/2/z));
  return {x:camx+(Input.mx-W/2)/z,y:(H-80-Input.my)/z}},
 zoom(){const cv=Render.cv,H=cv.height/Render.dpr;return clamp(H/(this.lvl.H+2),42,86)},

 /* --- Zeichnen: Seitenansicht auf Karopapier --- */
 draw(){
  if(!this.on)return;
  const g=Render.g,cv=Render.cv,dpr=Render.dpr,W=cv.width/dpr,H=cv.height/dpr,L=this.lvl,p=this.p;
  g.setTransform(dpr,0,0,dpr,0,0);
  g.fillStyle=PAPER;g.fillRect(0,0,W,H);
  const z=this.zoom(),camx=clamp(p.x,W/2/z,max(W/2/z,L.W-W/2/z)),base=H-80;
  const X=x=>(x-camx)*z+W/2,Y=y=>base-y*z;
  /* Karo */
  g.strokeStyle=GRID;g.lineWidth=1;g.globalAlpha=.5;g.beginPath();
  for(let x=-1;x<L.W+2;x+=.5){const sx=X(x);if(sx>-20&&sx<W+20){g.moveTo(sx,0);g.lineTo(sx,H)}}
  for(let y=-2;y<L.H+3;y+=.5){const sy=Y(y);g.moveTo(0,sy);g.lineTo(W,sy)}
  g.stroke();g.globalAlpha=1;
  /* gezeichnete Halle (art/fund): Wellblechwand, Kisten, Fässer, Paletten, Regale, Tor, Tresor, Lampen */
  const D=FUND.has('w_kiste'),fd=(k,x,y,w,h)=>{const[sx,sy,sw,sh]=FUND.src(k);g.drawImage(FUND.img,sx,sy,sw,sh,x,y,w,h)};
  if(D&&typeof FUND_SRC!=='undefined'&&FUND_SRC.hallwand&&!this.wallImg){this.wallImg=new Image();imgLoad(this.wallImg,FUND_SRC.hallwand)}
  const WI=this.wallImg;
  /* Hallenhülle */
  if(D&&WI&&WI.complete&&WI.naturalWidth){g.save();const pat=g.createPattern(WI,'repeat'),k=z*3/WI.width;pat.setTransform&&pat.setTransform(new DOMMatrix([k,0,0,k,X(0),Y(L.H)]));g.fillStyle=pat;g.globalAlpha=.9;g.fillRect(X(0),Y(L.H),L.W*z,L.H*z);g.restore();
   g.strokeStyle=GRID;g.lineWidth=1;g.globalAlpha=.28;g.beginPath();for(let x=0;x<L.W;x+=.5){g.moveTo(X(x),Y(L.H));g.lineTo(X(x),Y(0))}for(let y=0;y<L.H;y+=.5){g.moveTo(X(0),Y(y));g.lineTo(X(L.W),Y(y))}g.stroke();g.globalAlpha=1}
  else{g.fillStyle='rgba(120,114,100,.16)';g.fillRect(X(0),Y(L.H),(L.W)*z,L.H*z)}
  g.strokeStyle=INK;g.lineWidth=4;g.beginPath();
  g.moveTo(X(0),Y(L.H));g.lineTo(X(0),Y(0));g.lineTo(X(L.W),Y(0));g.lineTo(X(L.W),Y(L.H));g.stroke();
  /* Dachbinder */
  g.strokeStyle='rgba(38,38,42,.35)';g.lineWidth=2.5;g.beginPath();
  for(let x=1;x<L.W;x+=4){g.moveTo(X(x),Y(L.H));g.lineTo(X(x+2),Y(L.H-1.1));g.lineTo(X(x+4),Y(L.H))}
  g.moveTo(X(0),Y(L.H-1.1));g.lineTo(X(L.W),Y(L.H-1.1));g.stroke();
  /* Fenster oben */
  g.fillStyle='rgba(188,214,234,.75)';g.strokeStyle=INK;g.lineWidth=2.4;
  for(let x=2;x<L.W-2;x+=6){g.beginPath();rrect(g,X(x),Y(L.H-1.9),2.4*z,1.5*z,4);g.fill();g.stroke()}
  /* Lampen unter dem Dach */
  if(D)for(let x=3;x<L.W-1;x+=6){const w=.9*z,h=w/FUND_META.w_lampe[4];fd('w_lampe',X(x)-w/2,Y(L.H-1.15),w,h)}
  /* Ebenen */
  for(const q of L.plats){
   if(D&&!q.solid){const h=max(q.h*z*1.8,.34*z);fd('w_regal',X(q.x)-.05*z,Y(q.y+q.h)-h*.2,q.w*z+.1*z,h);continue}
   g.fillStyle=q.solid?'#b9ad94':'#c79a5c';
   g.beginPath();rrect(g,X(q.x),Y(q.y+q.h),q.w*z,q.h*z,3);g.fill();
   g.strokeStyle=INK;g.lineWidth=3;g.stroke();
   if(!q.solid){g.strokeStyle='rgba(38,38,42,.4)';g.lineWidth=2;g.beginPath();
    for(let k=1;k<q.w;k+=1.3){g.moveTo(X(q.x+k),Y(q.y));g.lineTo(X(q.x+k),Y(q.y-.5))}g.stroke()}
   else{hatchRect(g,X(q.x),Y(q.y+q.h),q.w*z,q.h*z)}}
  /* Kisten, Fässer, Paletten */
  for(const c of L.crates){
   const s=c.k==='fass'?.7:c.k==='palette'?1.1:.9,h=c.k==='fass'?.95:c.k==='palette'?.3:.9;
   if(D){const k=c.k==='fass'?'w_fass':c.k==='palette'?'w_palette':'w_kiste';fd(k,X(c.x)-.04*z,Y(c.y+h)-.04*z,s*z+.08*z,h*z+.08*z);continue}
   g.strokeStyle=INK;g.lineWidth=3;
   if(c.k==='fass'){g.fillStyle='#6b8f4f';g.beginPath();rrect(g,X(c.x),Y(c.y+h),s*z,h*z,6);g.fill();g.stroke();
    g.strokeStyle='rgba(38,38,42,.45)';g.lineWidth=2;g.beginPath();
    g.moveTo(X(c.x),Y(c.y+h*.7));g.lineTo(X(c.x+s),Y(c.y+h*.7));g.moveTo(X(c.x),Y(c.y+h*.35));g.lineTo(X(c.x+s),Y(c.y+h*.35));g.stroke()}
   else{g.fillStyle=c.k==='palette'?'#c79a5c':'#d8b47a';g.beginPath();rrect(g,X(c.x),Y(c.y+h),s*z,h*z,3);g.fill();g.stroke();
    g.strokeStyle='rgba(38,38,42,.45)';g.lineWidth=2;g.beginPath();
    g.moveTo(X(c.x),Y(c.y+h));g.lineTo(X(c.x+s),Y(c.y));g.moveTo(X(c.x+s),Y(c.y+h));g.lineTo(X(c.x),Y(c.y));g.stroke()}}
  /* Tor links, Tresor rechts */
  if(D)fd('w_tor',X(L.exit.x-.1),Y(L.exit.y+2.4),1.5*z,2.4*z);else{
  g.fillStyle='#8a5f2a';g.strokeStyle=INK;g.lineWidth=3.5;
  g.beginPath();rrect(g,X(L.exit.x-.1),Y(L.exit.y+2.4),1.5*z,2.4*z,4);g.fill();g.stroke()}
  g.fillStyle='#f2c53d';g.font=`${max(11,z*.2)}px "Patrick Hand", sans-serif`;g.textAlign='center';
  g.fillText('RAUS · E',X(L.exit.x+.65),Y(L.exit.y+2.75));
  const S=L.safe;
  if(D){if(S.open)fd('w_tresor_auf',X(S.x),Y(S.y+1.4),1.3*z*1.15,1.4*z);else fd('w_tresor',X(S.x),Y(S.y+1.4),1.3*z,1.4*z)}else{
  g.fillStyle=S.open?'#9aa0a8':'#55575d';g.strokeStyle=INK;g.lineWidth=3.5;
  g.beginPath();rrect(g,X(S.x),Y(S.y+1.4),1.3*z,1.4*z,4);g.fill();g.stroke();
  g.strokeStyle='#e0b020';g.lineWidth=3;g.beginPath();g.arc(X(S.x+.65),Y(S.y+.7),.32*z,0,TAU);g.stroke()}
  if(!S.open){g.fillStyle=INK;g.font=`${max(10,z*.17)}px "Patrick Hand", sans-serif`;g.fillText('F',X(S.x+.65),Y(S.y+1.6))}
  /* Beute */
  for(const o of L.loot){if(o.got)continue;
   const bob=sin(this.t*3+o.x)*.08;
   if(D){const k=o.k==='flasche'?'flasche':o.k==='cd'?'cd':o.k==='platte'?'platte':'tape';FUND.fit(g,k,X(o.x),Y(o.y+bob+.3),.6*z);continue}
   g.save();g.translate(X(o.x),Y(o.y+bob));g.scale(z/64,z/64);g.strokeStyle=INK;g.lineWidth=2.6;
   drawItemIcon(g,o.k==='flasche'?'flasche':o.k==='cd'?'cd':o.k==='platte'?'lp':'ka','');
   g.restore()}
  /* Wachen */
  for(const q of L.guards){
   if(q.dead>1.6)continue;
   g.save();g.translate(X(q.x),Y(q.y));
   if(q.dead){g.rotate(-PI/2*min(1,q.dead*3));g.globalAlpha=max(0,1-(q.dead-1)/0.6)}
   this.figure(g,z,q.face,0,q.hit>0,q.fig||(q.fig=crewFig(irnd(0,2))));
   g.restore()}
  /* Spieler */
  g.save();g.translate(X(p.x),Y(p.y));
  this.figure(g,z,p.face,p.grounded?(floor(p.anim)%2):3,false,Game.player.fig||(Game.player.fig=crewFig(Game.myTeam)));
  g.restore();
  /* Schüsse */
  for(const s of this.shots){g.strokeStyle=s.mine?INK:COPRED;g.lineWidth=3;g.beginPath();
   g.moveTo(X(s.x),Y(s.y));g.lineTo(X(s.x-s.vx*.02),Y(s.y-s.vy*.02));g.stroke()}
  /* Treffermeldungen */
  g.textAlign='center';
  for(const f of this.fx){g.globalAlpha=clamp(f.t,0,1);g.fillStyle=INK;g.font=`${max(13,z*.26)}px "Permanent Marker", cursive`;
   g.fillText(f.s,X(f.x),Y(f.y+1.2))}
  g.globalAlpha=1;
  /* Kopfzeile */
  g.fillStyle='rgba(34,34,42,.85)';g.fillRect(0,0,W,34);
  g.fillStyle='#fff';g.font='17px "Patrick Hand", sans-serif';g.textAlign='left';
  const lebend=L.guards.filter(q=>!q.dead).length;
  g.fillText(`Lagerhalle · ${L.loot.filter(o=>!o.got).length} Fundstücke · ${lebend} Wachen · A D laufen · Leertaste springen · E raus`,14,23);
  if(this.msgT>0){g.textAlign='center';g.font='21px "Permanent Marker", cursive';
   g.fillStyle='rgba(34,34,42,.9)';g.fillText(this.msg,W/2,70)}
  g.textAlign='left'},

 /* Figur in der Seitenansicht: dieselbe Papierfigur wie draußen */
 figure(g,z,face,pose,hit,fig){
  const u=z*FU*1.08;
  g.scale(face<0?-u:u,u);
  if(hit){g.globalAlpha=.75}
  figBlit(g,fig,2,pose===3?0:pose);
  g.globalAlpha=1}
};
function hatchRect(g,x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 g.strokeStyle='rgba(38,38,42,.22)';g.lineWidth=2;g.beginPath();
 for(let k=-h;k<w;k+=9){g.moveTo(x+k,y+h);g.lineTo(x+k+h,y)}g.stroke();g.restore()}
