/* Blackbook, Tags und Übersprühen */
/* die letzten vier gibt es erst in der Tauschboerse (RARE_CANS) */
const CANS=['#d12f2b','#ef8a17','#f2c53d','#1f9d5a','#2a78d6','#8a3fd1','#e0559b','#26262a','#ffffff','#7fd3e0','#d4af37','#c9ced6','#39ff14','#ff2fd0'];
function textTag(text,col,seed=1,opt={}){
 const c=mk(360,180),g=c.getContext('2d'),r=RNG(seed*131+7),T0=String(text).slice(0,10)||'CREW';
 g.translate(180,92);g.rotate(-.07+r()*.08);
 let fs=132;g.font=`${fs}px "Sedgwick Ave Display","Permanent Marker",cursive`;const w=g.measureText(T0).width;if(w>320){fs*=320/w;g.font=`${fs}px "Sedgwick Ave Display","Permanent Marker",cursive`}
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 if(opt.fill!==false){g.lineWidth=fs*.2;g.strokeStyle=opt.halo||'#fff';g.strokeText(T0,0,0)}
 g.fillStyle=col;g.fillText(T0,0,0);g.lineWidth=fs*.03;g.strokeStyle=shade(col,.55);g.strokeText(T0,0,0);
 g.strokeStyle=col;g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(-140,fs*.46);g.quadraticCurveTo(0,fs*.62,150,fs*.3);g.stroke();
 g.fillStyle=col;for(let i=0;i<4;i++){const x=-120+r()*240,l=8+r()*22;g.fillRect(x,fs*.3,3,l)}
 return c}
const Tag={cv:null,name:'',ver:1,col:'#8a3fd1',crew:[],street:[],
 sprite(){if(this.cv)return this.cv;if(!this.auto)this.auto=textTag(this.name||'CREW',this.col,5);return this.auto},
 crewSprite(o){return this.crew[o]||(this.crew[o]=textTag(GANGS[o].tag,GANGS[o].color,o+2))},
 streetSprite(i){i=i%STREET_TAGS.length;return this.street[i]||(this.street[i]=textTag(STREET_TAGS[i],['#d12f2b','#3a3b40','#2f6fb0','#8a3fd1','#d9773f','#3a3b40','#1f9d5a','#26262a'][i],i+9))},
 clearText(){this.crew=[];this.street=[];this.auto=null},
 bump(){this.ver++;for(const k of[...roofCache.keys()])if(floor(k/100)===CREW+1)roofCache.delete(k)},
 setCanvas(src){/* Zuschneiden und verkleinern */
  const g=src.getContext('2d',{willReadFrequently:true}),W=src.width,H=src.height,d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(d[(y*W+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return false;const m=8;x0=max(0,x0-m);y0=max(0,y0-m);x1=min(W-1,x1+m);y1=min(H-1,y1+m);
  const w=x1-x0+1,h=y1-y0+1,k=min(1,420/w,210/h),c=mk(w*k,h*k);c.getContext('2d').drawImage(src,x0,y0,w,h,0,0,c.width,c.height);this.cv=c;this.bump();return true},
 loadUrl(u){return new Promise(res=>{const i=new Image();i.onload=()=>{const c=mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);this.cv=c;this.bump();res(true)};i.onerror=()=>res(false);i.src=u})}};
class SprayPad{
 constructor(cv,col,cap=26){this.cv=cv;this.g=cv.getContext('2d',{willReadFrequently:true});this.col=col;this.cap=cap;this.down=false;this.last=null;this.ink=0;this.drips=[];this.hist=[];this.brushes={};
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
  cv.addEventListener('pointerdown',e=>{if(this.off)return;cv.setPointerCapture(e.pointerId);e.preventDefault();this.save();this.down=true;this.last=pos(e);this.ink=0;this.dab(this.last.x,this.last.y);Snd.spray(true);if(this.onPaint)this.onPaint()});
  cv.addEventListener('pointermove',e=>{if(!this.down||this.off)return;const p=pos(e);this.line(this.last,p);if(hypot(p.x-this.last.x,p.y-this.last.y)>3)this.ink=max(0,this.ink-.06);this.last=p;if(this.onPaint)this.onPaint()});
  const up=()=>{this.down=false;Snd.spray(false)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
 brush(){const k=this.col+this.cap;if(this.brushes[k])return this.brushes[k];const s=this.cap*2,c=mk(s,s),g=c.getContext('2d'),f=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  f.addColorStop(0,this.col);f.addColorStop(.45,this.col);f.addColorStop(1,this.col+'00');g.fillStyle=f;g.fillRect(0,0,s,s);return this.brushes[k]=c}
 dab(x,y,a=.5){const g=this.g,b=this.brush(),s=this.cap*2;g.globalAlpha=a;g.drawImage(b,x-s/2,y-s/2);g.globalAlpha=1;
  g.fillStyle=this.col;for(let i=0;i<6;i++){const an=random()*TAU,d=this.cap*(.7+random()*.9);g.globalAlpha=.3+random()*.4;g.fillRect(x+cos(an)*d,y+sin(an)*d,1.6,1.6)}g.globalAlpha=1}
 line(a,b){const d=hypot(b.x-a.x,b.y-a.y),n=max(1,ceil(d/(this.cap*.28)));for(let i=1;i<=n;i++){const t=i/n;this.dab(lerp(a.x,b.x,t),lerp(a.y,b.y,t),d>40?.34:.5)}}
 step(dt){
  if(this.down&&this.last){this.dab(this.last.x+rnd(-1,1),this.last.y+rnd(-1,1),.2);this.ink+=dt;if(this.ink>.42){this.ink=0;this.drips.push({x:this.last.x+rnd(-this.cap*.5,this.cap*.5),y:this.last.y+this.cap*.3,l:0,m:rnd(26,90),w:rnd(2.4,4.4),c:this.col})}}
  const g=this.g;g.lineCap='round';for(let i=this.drips.length-1;i>=0;i--){const d=this.drips[i],st=dt*lerp(90,24,d.l/d.m);g.strokeStyle=d.c;g.lineWidth=d.w;g.beginPath();g.moveTo(d.x,d.y+d.l);d.l+=st;g.lineTo(d.x,d.y+d.l);g.stroke();if(d.l>=d.m)this.drips.splice(i,1)}}
 save(){const c=mk(this.cv.width,this.cv.height);c.getContext('2d').drawImage(this.cv,0,0);this.hist.push(c);if(this.hist.length>8)this.hist.shift()}
 undo(){const c=this.hist.pop();if(!c)return;this.g.clearRect(0,0,this.cv.width,this.cv.height);this.g.drawImage(c,0,0);this.drips=[]}
 clear(){this.save();this.g.clearRect(0,0,this.cv.width,this.cv.height);this.drips=[]}}
const Spray={pad:null,timer:null,tick(dt){if(this.pad)this.pad.step(dt);if(this.timer)this.timer(dt)},
 stop(){this.pad=null;this.timer=null;Snd.spray(false)},
 /* Blackbook: Tag entwerfen */
 book(done,skipLabel){
  const m=UI.slip({title:'Blackbook',sub:'Schüttel die Dose und mach deinen Tag. Bleibst du stehen, läuft die Farbe.',wide:true,keep:true,body:`
  <div class="padrow"><label for="bkName">Dein Name</label><input id="bkName" maxlength="10" value="${esc(Tag.name)}" placeholder="z. B. ZORO"><button class="btn sk" id="bkGhost">Als Vorlage</button></div>
  <div class="padwrap"><canvas id="bkGhostC" width="720" height="340"></canvas><canvas id="bkPad" width="720" height="340" aria-label="Sprühfläche"></canvas></div>
  <div class="padrow" id="bkCans">${Tausch.cans().map(c=>`<button class="can" data-c="${c}" style="background:${c}" aria-label="Farbe ${c}"></button>`).join('')}</div>
  <div class="padrow"><button class="tool" id="bkSkinny">Skinny Cap</button><button class="tool" id="bkFat">Fat Cap</button><button class="tool" id="bkUndo">Rückgängig</button><button class="tool" id="bkClear">Neue Seite</button></div>`,
  buttons:[{t:'Tag speichern',pri:true,fn:()=>finish(true)},{t:skipLabel||'Abbrechen',fn:()=>finish(false)}]});
  const cv=m.querySelector('#bkPad'),pad=this.pad=new SprayPad(cv,Tag.col,14);Snd.play('rattle');
  if(Tag.cv){const c=Tag.cv,k=min(1,620/c.width,300/c.height);pad.g.drawImage(c,360-c.width*k/2,170-c.height*k/2,c.width*k,c.height*k)}
  const sel=()=>{m.querySelectorAll('.can').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===pad.col));m.querySelector('#bkSkinny').setAttribute('aria-pressed',pad.cap<20);m.querySelector('#bkFat').setAttribute('aria-pressed',pad.cap>=20)};sel();
  m.querySelectorAll('.can').forEach(b=>b.onclick=()=>{pad.col=b.dataset.c;Tag.col=pad.col;Snd.play('rattle',.6);sel()});
  m.querySelector('#bkSkinny').onclick=()=>{pad.cap=14;sel()};m.querySelector('#bkFat').onclick=()=>{pad.cap=30;sel()};
  m.querySelector('#bkUndo').onclick=()=>pad.undo();m.querySelector('#bkClear').onclick=()=>pad.clear();
  m.querySelector('#bkGhost').onclick=()=>{const n=m.querySelector('#bkName').value.toUpperCase(),g=m.querySelector('#bkGhostC').getContext('2d');g.clearRect(0,0,720,340);if(n){const t=textTag(n,'#b9b9bd',3,{fill:false});g.globalAlpha=.7;g.drawImage(t,0,0,720,360)}};
  const finish=(ok)=>{Tag.name=(m.querySelector('#bkName').value||'').toUpperCase().slice(0,10);
   if(ok){const had=Tag.setCanvas(cv);if(!had&&Tag.name)Tag.auto=null;Store.saveProfile()}
   this.stop();UI.closeModal();if(done)done(ok)}},
 /* Niemandsland: Tag setzen. Crew-Block: Tag crossen. */
 duel(b,win){
  const rival=b.owner>=0&&b.owner<3,src=rival?Tag.crewSprite(b.owner):Tag.sprite();
  const m=UI.slip({title:rival?`Cross die ${GANGS[b.owner].short}`:'Setz deinen Tag',sub:`${b.name} · ${rival?'Sprüh ihren Tag zu':'Sprüh die Vorlage aus'}`,wide:true,keep:true,body:`
  <div class="padwrap wall"><canvas id="duWall" width="720" height="340"></canvas><canvas id="duPad" width="720" height="340" aria-label="Wand zum Besprühen"></canvas></div>
  <div class="duBar"><i id="duFill"></i></div><p id="duTxt">Halten und sprühen!</p>`,buttons:[{t:'Abbrechen',fn:()=>{this.stop();UI.closeModal()}}]});
  this.pad=null;
  const wall=m.querySelector('#duWall').getContext('2d'),r=RNG(b.id*13+3);
  wall.globalAlpha=rival?1:.26;const k=min(640/src.width,300/src.height);wall.drawImage(src,360-src.width*k/2,170-src.height*k/2,src.width*k,src.height*k);wall.globalAlpha=1;void r;
  const cv=m.querySelector('#duPad'),pad=this.pad=new SprayPad(cv,Tag.col,30);Snd.play('rattle');
  const S=mk(72,34),sg=S.getContext('2d',{willReadFrequently:true});sg.drawImage(src,36-src.width*k/20,17-src.height*k/20,src.width*k/10,src.height*k/10);
  const mask=sg.getImageData(0,0,72,34).data,idx=[];for(let i=0;i<72*34;i++)if(mask[i*4+3]>70)idx.push(i);
  let t=11,ms=0,done=false;const need=.62;
  const fill=m.querySelector('#duFill'),txt=m.querySelector('#duTxt');
  this.timer=(dt)=>{if(done)return;t-=dt;ms+=dt;if(ms<.18)return;ms=0;
   sg.clearRect(0,0,72,34);sg.drawImage(cv,0,0,72,34);const d=sg.getImageData(0,0,72,34).data;let n=0;for(const i of idx)if(d[i*4+3]>80)n++;
   const c=idx.length?n/idx.length:1,v=min(1,c/need);fill.style.width=v*100+'%';txt.textContent=`${round(v*100)} % · noch ${max(0,ceil(t))} Sekunden`;
   if(c>=need){done=true;pad.off=true;Snd.spray(false);pad.down=false;const w=Tag.sprite(),q=min(600/w.width,290/w.height);pad.g.globalAlpha=1;pad.g.drawImage(w,360-w.width*q/2,170-w.height*q/2,w.width*q,w.height*q);txt.textContent='Sitzt!';Snd.play('mission');setTimeout(()=>{this.stop();UI.closeModal();win()},800)}
   else if(t<=0){done=true;pad.off=true;Snd.spray(false);txt.textContent='Zu wenig Farbe. Versuch es noch mal.';setTimeout(()=>{this.stop();UI.closeModal();Game.say('Der Tag sitzt noch nicht. Noch mal E.')},900)}}}
};
/* Style-Editor */
const Style={look:looksFrom({}),hasProfile:false,
 open(done,skip){if(KIT.has())return KitUI.open(done,skip);this.openOld(done,skip)},
 openOld(done,skip){
  const L=this.look,rows=[['Kopf','hair',HAIRS],['Oberteil','top',TOPS],['Hose','legs',LEGSL]];
  const cols=[['Hut und Mütze','hatCol'],['Haare','hairCol'],['Oberteil','topCol'],['Akzent','topCol2'],['Hose','legCol'],['Schuhe','shoeCol']];
  const m=UI.slip({title:'Dein Style',sub:'So läufst du durch den Block',wide:true,keep:true,body:`<div class="stylebox"><canvas id="stPrev" width="500" height="290" aria-label="Deine Figur"></canvas><div class="stopts">
   ${rows.map(([n,k,o])=>`<div class="strow"><span>${n}</span><button class="tool" data-prev="${k}" aria-label="${n} zurück">◀</button><b id="st-${k}"></b><button class="tool" data-next="${k}" aria-label="${n} weiter">▶</button></div>`).join('')}
   <div class="strow"><span>Haut</span><div class="sw">${SKINS.map(c=>`<button class="can small" data-k="skin" data-c="${c}" style="background:${c}" aria-label="Hautton"></button>`).join('')}</div></div>
   ${cols.map(([n,k])=>`<div class="strow"><span>${n}</span><div class="sw">${FCOLS.map(c=>`<button class="can small" data-k="${k}" data-c="${c}" style="background:${c}" aria-label="${n} ${c}"></button>`).join('')}</div></div>`).join('')}
   <div class="strow"><span>Extras</span><button class="tool" id="stChain">Goldkette</button><button class="tool" id="stShades">Sonnenbrille</button></div></div></div>`,
   buttons:[{t:'Fertig',pri:true,fn:()=>fin()},...(skip?[{t:skip,fn:()=>fin()}]:[])]});
  const fin=()=>{L.back='tag';this.hasProfile=true;Store.saveProfile();UI.closeModal();if(done)done()};
  const draw=()=>{const c=m.querySelector('#stPrev'),g=c.getContext('2d');g.clearRect(0,0,500,290);L.back='tag';[0,2,1].forEach((v,i)=>{g.save();g.translate(84+i*166,272);g.scale(1.72,1.72);g.fillStyle='rgba(30,32,40,.16)';g.beginPath();g.ellipse(0,0,36,9,0,0,TAU);g.fill();g.translate(0,0);figDrawArms(g,L,v);g.restore()});
   for(const[,k,o]of rows){m.querySelector('#st-'+k).textContent=o.find(x=>x[0]===L[k])[1]}
   m.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',L[b.dataset.k]===b.dataset.c));m.querySelector('#stChain').setAttribute('aria-pressed',!!L.chain);m.querySelector('#stShades').setAttribute('aria-pressed',!!L.shades)};
  const step=(k,o,d)=>{const i=o.findIndex(x=>x[0]===L[k]);L[k]=o[(i+d+o.length)%o.length][0];draw()};
  for(const[,k,o]of rows){m.querySelector(`[data-prev="${k}"]`).onclick=()=>step(k,o,-1);m.querySelector(`[data-next="${k}"]`).onclick=()=>step(k,o,1)}
  m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{L[b.dataset.k]=b.dataset.c;draw()});
  m.querySelector('#stChain').onclick=()=>{L.chain=!L.chain;draw()};m.querySelector('#stShades').onclick=()=>{L.shades=!L.shades;draw()};draw()}};
function figDrawArms(g,L,v){if(v===0||v===1){figArm(g,L,-23,-86,-30,-52)}else figArm(g,L,0,-86,4,-54);figDraw(g,L,v,0,RNG(9));if(v!==2)figArm(g,L,23,-86,30,-52)}
