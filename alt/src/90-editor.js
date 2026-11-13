/* Level-Editor: malen, Reviere zuweisen, testen, teilen */
const TOOLS=[
 ['road','Straße',T.ROAD,'#c9cbd1'],['walk','Gehweg',T.WALK,'#f6f4ec'],['grass','Wiese',T.GRASS,'#a9dc8f'],['water','Wasser',T.WATER,'#a9d3f2'],
 ['hof','Hof',T.HOF,'#e0dfd6'],['sand','Sand',T.SAND,'#f6e6b8'],['build','Haus',T.BUILD,'#55575d'],['bridge','Brücke',T.BRIDGE,'#d9cdb6'],['ramp','Schanze',T.RAMPN,'#f4c14b'],
 ['fence','Kiste',T.FENCE,'#e8c893'],['tree','Baum',T.TREE,'#4c9c3a'],['paper','Radierer',T.PAPER,'#fff']];
const OBJTOOLS=[['start','Start','#8a3fd1'],['revier','Revier','#ef8a17'],['phone','Telefon','#1f9d5a'],['shop','Laden','#2a78d6'],['pick','Fundstück','#ffe77a'],['heft','Platte','#17181c'],['car','Auto','#c94f7c'],['rub','Entfernen','#fff']];
const Editor={L:null,id:null,tool:'road',shape:'brush',size:4,hei:2,gang:KULI,lvl:0,shopK:'waffen',pickK:'heal',carK:'kritz',rampD:0,undoS:[],redoS:[],cam:{x:0,y:0,z:40},ptrs:new Map(),drag:null,hover:null,prev:null,pan:false,saved:false,
 open(L,id){
  this.L=L||genBlank(72,72);this.id=id||('lvl-'+Date.now().toString(36));
  UI.mode='editor';Tear.stubs();$('#title').hidden=true;$('#ed').hidden=false;Hud.hide();$('#touch').hidden=true;
  Game.running=false;Game.attract=false;Game.player=null;Game.car=null;Game.cam={x:0,y:0};Game.paused=true;Render.flat=true;
  World.setLevel(this.L);World.cars=[];World.peds=[];this.syncObjs();
  this.cam={x:this.L.spawn.x,y:this.L.spawn.y,z:clamp(sqrt(Render.W*Render.H)/34,18,48)};
  this.undoS=[];this.redoS=[];$('#edName').value=this.L.name;this.buildTools();this.wire();this.tip();},
 resume(){UI.mode='editor';$('#ed').hidden=false;Hud.hide();$('#touch').hidden=true;Game.running=false;Game.player=null;Game.car=null;Game.paused=true;Render.flat=true;Snd.setEngine(false,0,0);Snd.setStation(-1);Snd.setSiren(0,0);World.setLevel(this.L);World.cars=[];World.peds=[];World.fx=[];World.words=[];this.syncObjs()},
 syncObjs(){const L=this.L;Game.phones=L.obj.filter(o=>o.k==='phone').map(o=>({x:o.x+.5,y:o.y+.5,g:o.g|0,lvl:o.lvl|0}));Game.shops=L.obj.filter(o=>o.k==='shop').map(o=>({x:o.x+.5,y:o.y+.5,s:o.s}));Game.picksL=L.obj.filter(o=>o.k==='pick'||o.k==='heft').map(o=>({x:o.x+.5,y:o.y+.5,p:o.k==='heft'?'heft':o.p,t:0}))},
 buildTools(){
  const e=$('#edTools');
  e.innerHTML=`<h4>Boden</h4><div class="tg">${TOOLS.map(([k,n,,c])=>`<button class="tool" data-t="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
  <h4>Dinge</h4><div class="tg">${OBJTOOLS.map(([k,n,c])=>`<button class="tool" data-t="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
  <h4>Form</h4><div class="tg"><button class="tool" data-s="brush">Pinsel</button><button class="tool" data-s="rect">Rechteck</button><button class="tool" data-s="line">Linie</button><button class="tool" data-s="pan">Schieben</button></div>
  <div id="edOpts"></div>`;
  e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{this.tool=b.dataset.t;if(b.dataset.t==='road'&&this.shape==='rect')this.shape='line';if(b.dataset.t==='build')this.shape='rect';this.syncTools()});
  e.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{this.shape=b.dataset.s;this.syncTools()});this.syncTools()},
 syncTools(){
  document.querySelectorAll('#edTools [data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===this.tool));
  document.querySelectorAll('#edTools [data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===this.shape));
  const o=$('#edOpts'),t=this.tool;let h='';
  const sel=(id,label,opts,val)=>`<label for="${id}">${label}<select id="${id}">${opts.map(([v,n])=>`<option value="${v}" ${String(v)===String(val)?'selected':''}>${n}</option>`).join('')}</select></label>`;
  if(this.isPaint())h+=`<label for="eSize">Breite ${this.size}<input id="eSize" type="range" min="1" max="8" value="${this.size}"></label>`;
  if(t==='build')h+=`<label for="eHei">Stockwerke ${this.hei}<input id="eHei" type="range" min="1" max="6" value="${this.hei}"></label>`;
  if(t==='ramp')h+=sel('eRamp','Richtung',[[0,'Norden'],[1,'Osten'],[2,'Süden'],[3,'Westen']],this.rampD);
  if(t==='revier')h+=sel('eGang','Crew',[[KULI,'Kings'],[FILZ,'Dogs'],[LEUCHT,'Bombers'],[CREW,'Deine Crew'],[NONE,'Niemand']],this.gang);
  if(t==='phone')h+=sel('eGang','Crew',[[KULI,'Kings'],[FILZ,'Dogs'],[LEUCHT,'Bombers']],clamp(this.gang,0,2))+sel('eLvl','Stufe',[[0,'Grün'],[1,'Gelb'],[2,'Rot']],this.lvl);
  if(t==='shop')h+=sel('eShop','Laden',Object.entries(SHOPS).map(([k,v])=>[k,v.name]),this.shopK);
  if(t==='pick')h+=sel('ePick','Fund',Object.entries(PICKS).map(([k,v])=>[k,v.name]),this.pickK);
  if(t==='car')h+=sel('eCar','Auto',Object.entries(CARS).filter(([k])=>k!=='cop').map(([k,v])=>[k,v.name]),this.carK);
  o.innerHTML=h;
  const on=(id,fn)=>{const x=$('#'+id);if(x)x.oninput=x.onchange=()=>{fn(x.value);if(x.type==='range')x.previousSibling.textContent=x.id==='eSize'?'Breite '+x.value:'Stockwerke '+x.value}};
  on('eSize',v=>this.size=+v);on('eHei',v=>this.hei=+v);on('eRamp',v=>this.rampD=+v);on('eGang',v=>this.gang=+v);on('eLvl',v=>this.lvl=+v);on('eShop',v=>this.shopK=v);on('ePick',v=>this.pickK=v);on('eCar',v=>this.carK=v);this.tip()},
 isPaint(){return TOOLS.some(t=>t[0]===this.tool)},
 tip(s){const n=this.L;const cl=World.blocks?World.blocks.list.filter(b=>b.claim).length:0;$('#edInfo').textContent=s||`${n.w}×${n.h} · ${cl} Blöcke · ${n.obj.filter(o=>o.k==='phone').length} Telefone`},
 wire(){if(this.wired)return;this.wired=true;
  const cv=$('#cv');
  cv.addEventListener('pointerdown',e=>{if(UI.mode!=='editor')return;cv.setPointerCapture(e.pointerId);this.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(this.ptrs.size===2){this.cancel();this.pinch=this.pinchState();return}
   if(e.button===1||e.button===2||Input.down('Space')||this.shape==='pan'){this.dragPan={x:e.clientX,y:e.clientY};return}
   this.begin(this.pt(e))});
  cv.addEventListener('pointermove',e=>{if(UI.mode!=='editor')return;this.hover=this.pt(e);if(!this.ptrs.has(e.pointerId))return;this.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(this.ptrs.size>=2&&this.pinch){const n=this.pinchState(),c=this.cam;c.z=clamp(c.z*n.d/this.pinch.d,8,90);c.x-=(n.x-this.pinch.x)/c.z*Render.dpr;c.y-=(n.y-this.pinch.y)/c.z*Render.dpr;this.pinch=n;return}
   if(this.dragPan){const c=this.cam;c.x-=(e.clientX-this.dragPan.x)*Render.dpr/c.z;c.y-=(e.clientY-this.dragPan.y)*Render.dpr/c.z;this.dragPan={x:e.clientX,y:e.clientY};return}
   this.move(this.pt(e))});
  const up=e=>{if(UI.mode!=='editor')return;this.ptrs.delete(e.pointerId);if(this.ptrs.size<2)this.pinch=null;if(this.dragPan){this.dragPan=null;return}this.end()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{if(UI.mode!=='editor')return;e.preventDefault();const c=this.cam,p=Render.toWorld(e.clientX,e.clientY);c.z=clamp(c.z*(e.deltaY<0?1.12:.89),8,90);Render.view.zoom=c.z;c.x=p.x-(e.clientX*Render.dpr-Render.W/2)/c.z;c.y=p.y-(e.clientY*Render.dpr-Render.H/2)/c.z},{passive:false});
  $('#edName').oninput=e=>{this.L.name=e.target.value||'Unbenannt'};
  $('#edUndo').onclick=()=>this.undo();$('#edRedo').onclick=()=>this.redo();
  $('#edTest').onclick=()=>this.test();$('#edSave').onclick=()=>this.save();$('#edShare').onclick=()=>this.share();$('#edNew').onclick=()=>this.newDlg();
  $('#edBack').onclick=()=>{this.save(true);UI.title()};
  addEventListener('keydown',e=>{if(UI.mode!=='editor'||UI.modalOpen||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();e.shiftKey?this.redo():this.undo()}
   if(e.code==='KeyT')this.test()})},
 pinchState(){const a=[...this.ptrs.values()];return{d:hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}},
 pt(e){const p=Render.toWorld(e.clientX,e.clientY);return{x:floor(p.x),y:floor(p.y),fx:p.x,fy:p.y}},
 snapshot(){const L=this.L;return{t:L.t.slice(),ht:L.ht.slice(),st:L.st.slice(),obj:L.obj.map(o=>({...o})),own:L.own.map(o=>o.slice()),spawn:{...L.spawn}}},
 pushUndo(){this.undoS.push(this.snapshot());if(this.undoS.length>30)this.undoS.shift();this.redoS=[]},
 restore(s){const L=this.L;L.t.set(s.t);L.ht.set(s.ht);L.st.set(s.st);L.obj=s.obj;L.own=s.own;L.spawn=s.spawn;this.refresh()},
 undo(){if(!this.undoS.length)return;this.redoS.push(this.snapshot());this.restore(this.undoS.pop())},
 redo(){if(!this.redoS.length)return;this.undoS.push(this.snapshot());this.restore(this.redoS.pop())},
 refresh(){World.blocks=computeBlocks(this.L);World.chunks.dirtyAll();this.syncObjs();this.tip();this.saved=false},
 cancel(){if(this.drag&&this.dragSnap){this.restore(this.dragSnap)}this.drag=null},
 begin(p){
  if(!this.L.inb(p.x,p.y))return;
  this.dragSnap=this.snapshot();this.pushUndo();
  this.drag={a:p,b:p,last:p};
  if(!this.isPaint()){this.useObj(p);this.drag=null;return}
  if(this.shape==='brush')this.stamp(p)},
 move(p){const d=this.drag;if(!d)return;d.b=p;if(this.shape==='brush'){const n=max(abs(p.x-d.last.x),abs(p.y-d.last.y));for(let i=1;i<=n;i++)this.stamp({x:round(lerp(d.last.x,p.x,i/n)),y:round(lerp(d.last.y,p.y,i/n))});d.last=p}},
 end(){const d=this.drag;if(!d)return;this.drag=null;
  if(this.shape==='rect'){const x0=min(d.a.x,d.b.x),x1=max(d.a.x,d.b.x),y0=min(d.a.y,d.b.y),y1=max(d.a.y,d.b.y);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)this.paint(x,y)}
  if(this.shape==='line'){const dx=abs(d.b.x-d.a.x),dy=abs(d.b.y-d.a.y),hor=dx>=dy,n=max(dx,dy);for(let i=0;i<=n;i++){const t=n?i/n:0;this.stamp(hor?{x:round(lerp(d.a.x,d.b.x,t)),y:d.a.y}:{x:d.a.x,y:round(lerp(d.a.y,d.b.y,t))})}}
  this.refresh()},
 stamp(p){const s=this.size,o=floor((s-1)/2);for(let b=0;b<s;b++)for(let a=0;a<s;a++)this.paint(p.x+a-o,p.y+b-o)},
 paint(x,y){const L=this.L;if(!L.inb(x,y))return;const t=this.tool,def=TOOLS.find(k=>k[0]===t);
  if(t==='build')L.set(x,y,T.BUILD,this.hei,(x+y)%3);
  else if(t==='ramp')L.set(x,y,T.RAMPN+this.rampD);
  else if(t==='tree')L.set(x,y,T.TREE,1,(x*7+y*3)&3);
  else L.set(x,y,def[2]);
  World.chunks.dirtyTile(x,y)},
 useObj(p){const L=this.L,{x,y}=p,t=this.tool;
  const rm=()=>{L.obj=L.obj.filter(o=>!(o.x===x&&o.y===y))};
  if(t==='start'){if(isSolidT(L.get(x,y))||L.get(x,y)===T.WATER){this.tip('Der Start braucht freien Boden.');this.undoS.pop();return}L.spawn={x:x+.5,y:y+.5}}
  else if(t==='revier'){const id=World.blocks.of[L.i(x,y)],b=id>=0?World.blocks.list[id]:null;if(!b||!b.claim){this.tip('Das ist kein Block. Ein Block braucht mindestens 24 Felder, umrandet von Straßen oder Wasser.');this.undoS.pop();return}
   L.own=L.own.filter(([a,c])=>{const q=World.blocks.of[L.i(a,c)];return q!==id});L.own.push([x,y,this.gang])}
  else if(t==='phone'){rm();L.obj.push({k:'phone',x,y,g:clamp(this.gang,0,2),lvl:this.lvl})}
  else if(t==='shop'){rm();L.obj.push({k:'shop',x,y,s:this.shopK})}
  else if(t==='pick'){rm();L.obj.push({k:'pick',x,y,p:this.pickK})}
  else if(t==='heft'){rm();L.obj.push({k:'heft',x,y})}
  else if(t==='car'){rm();L.obj.push({k:'car',x,y,c:this.carK,a:0})}
  else if(t==='rub'){rm()}
  this.refresh()},
 check(){const L=this.L,w=[];if(isSolidT(L.get(floor(L.spawn.x),floor(L.spawn.y))))w.push('Der Start steht in einem Haus.');return w},
 test(){const w=this.check();if(w.length){this.tip(w[0]);return}this.L.name=$('#edName').value||'Unbenannt';Render.flat=false;$('#ed').hidden=true;UI.startPlay(this.L.clone(),{test:true,id:'test'});UI.closeModal();Hud.toast('Testfahrt: Esc führt zurück zum Editor')},
 async save(quiet){this.L.name=$('#edName').value||'Unbenannt';await Store.saveLevel({id:this.id,name:this.L.name,code:encodeLevel(this.L),at:Date.now()});this.saved=true;if(!quiet)this.tip('Gespeichert: '+this.L.name)},
 share(){const code=encodeLevel(this.L),cl=World.blocks.list.filter(b=>b.claim).length;
  const m=UI.slip({title:'Level teilen',sub:this.L.name,body:`<p>Der Code enthält das ganze Level. Andere fügen ihn unter „Level spielen“ ein.</p><textarea id="shCode" readonly aria-label="Level-Code">${esc(code)}</textarea><p id="shMsg" hidden></p>`,buttons:[{t:'Code kopieren',pri:true,fn:()=>{const t=$('#shCode');t.select();navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>msg('Kopiert.')).catch(()=>msg('Text ist markiert. Jetzt mit Strg+C kopieren.'))}},{t:'In die Galerie',fn:async()=>{try{await Store.publish({id:this.id,name:this.L.name,code,w:this.L.w,h:this.L.h,blocks:cl,by:Store.uid||'',at:Date.now()});msg('Veröffentlicht. Alle, die dieses Spiel öffnen, sehen es jetzt unter „Level spielen“.')}catch(e){msg('Das hat nicht geklappt. Du brauchst Schreibrechte für dieses Spiel, der Code funktioniert aber immer.')}}},{t:'Schließen',fn:()=>UI.closeModal()}]});
  const msg=s=>{const e=m.querySelector('#shMsg');e.hidden=false;e.textContent=s}},
 newDlg(){UI.slip({title:'Neues Level',sub:'Das aktuelle wird vorher gespeichert',body:`<div class="table"><button class="shoprow sk" data-a="48"><b>Leeres Blatt, klein</b><span>48×48</span><span></span></button><button class="shoprow sk" data-a="72"><b>Leeres Blatt, mittel</b><span>72×72</span><span></span></button><button class="shoprow sk" data-a="104"><b>Leeres Blatt, groß</b><span>104×104</span><span></span></button><button class="shoprow sk" data-a="city"><b>Zufallsstadt</b><span>200×200</span><span></span></button></div>`,buttons:[{t:'Abbrechen',fn:()=>UI.closeModal()}]});
  document.querySelectorAll('#modal [data-a]').forEach(b=>b.onclick=async()=>{await this.save(true);const a=b.dataset.a;UI.closeModal();UI.mode='editor';this.open(a==='city'?genCity(irnd(1,99999),pick(['Neustadt','Südstadt','Hafenviertel','Uptown'])):genBlank(+a,+a))})},
 frame(dt){
  const c=this.cam,L=this.L,R=Render,g=R.g,sp=dt*42/c.z*18;
  if(Input.down('KeyW','ArrowUp'))c.y-=sp;if(Input.down('KeyS','ArrowDown'))c.y+=sp;if(Input.down('KeyA','ArrowLeft'))c.x-=sp;if(Input.down('KeyD','ArrowRight'))c.x+=sp;
  c.x=clamp(c.x,-4,L.w+4);c.y=clamp(c.y,-4,L.h+4);
  R.cx=c.x;R.cy=c.y;R.z=c.z;R.sync();
  World.chunks.tick;R.ground(8);R.world();
  R.tags(0);R.shops();R.phones(0);R.pickups(0);
  for(const o of L.obj)if(o.k==='car'&&CARS[o.c]){const k={type:o.c,d:CARS[o.c],color:CARS[o.c].color||CARPAL[0],x:o.x+.5,y:o.y+.5,a:0,z:0,hp:1,maxhp:1};R.car(k,0)}
  R.buildings();R.world();
  /* Start */
  g.fillStyle=GANGS[CREW].color;g.strokeStyle='#fff';g.lineWidth=.06;g.beginPath();g.moveTo(L.spawn.x,L.spawn.y-.5);g.lineTo(L.spawn.x+.42,L.spawn.y+.36);g.lineTo(L.spawn.x-.42,L.spawn.y+.36);g.closePath();g.fill();g.stroke();
  /* Vorschau */
  const h=this.hover;const d=this.drag;
  g.strokeStyle=COPRED;g.lineWidth=.07;
  if(d&&this.shape==='rect'){g.strokeRect(min(d.a.x,d.b.x),min(d.a.y,d.b.y),abs(d.a.x-d.b.x)+1,abs(d.a.y-d.b.y)+1)}
  else if(d&&this.shape==='line'){const s=this.size,o=floor((s-1)/2),hor=abs(d.b.x-d.a.x)>=abs(d.b.y-d.a.y);if(hor)g.strokeRect(min(d.a.x,d.b.x)-o,d.a.y-o,abs(d.a.x-d.b.x)+s,s);else g.strokeRect(d.a.x-o,min(d.a.y,d.b.y)-o,s,abs(d.a.y-d.b.y)+s)}
  else if(h){const s=this.isPaint()?this.size:1,o=floor((s-1)/2);g.strokeRect(h.x-o,h.y-o,s,s)}
  /* Stockwerke */
  if(c.z>26){g.setTransform(1,0,0,1,0,0);g.font=`${c.z*.42}px "Permanent Marker", sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(38,38,42,.55)';const v=R.view;
   for(let y=max(0,floor(v.cy-v.hh));y<=min(L.h-1,ceil(v.cy+v.hh));y++)for(let x=max(0,floor(v.cx-v.hw));x<=min(L.w-1,ceil(v.cx+v.hw));x++){if(L.get(x,y)===T.BUILD&&L.get(x-1,y)!==T.BUILD&&L.get(x,y-1)!==T.BUILD){const[px,py]=R.scr(x+.5,y+.5);g.fillText(L.h_(x,y),px,py)}}}}
};
function genBlank(w,h){const L=new Level(w,h,'Mein Block');L.spawn={x:w/2,y:h/2};return L}
