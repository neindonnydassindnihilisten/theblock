/* Figuren-Baukasten: generierte Teile (art/kit/atlas) übereinanderlegen, einfärben und selber draufmalen.
   Ein Look mit .kit wird zu einem Atlas (3 Zellen wie art/figs) zusammengesetzt und als Bildfigur in FIGIMG eingetragen. */
const KITCELL=[150,240],KITW=450,KITH=240,KD=2; /* Malfläche in doppelter Auflösung */
const KITORDER=['shoes','pants','top','jacket','chain','face','beard','hair','hat','acc'];
const KITTINT={hair:1,beard:1,hat:1,top:1,jacket:1,pants:1,shoes:1};
const KITCAT=[['skin','Haut'],['hair','Haare'],['beard','Bart'],['face','Gesicht'],['hat','Kopf'],['top','Oberteil'],['jacket','Jacke'],['pants','Hose'],['shoes','Schuhe'],['chain','Kette'],['acc','Im Mund']];
const KITNAME={hair_flattop:'Flat-Top',hair_fade:'Fade',hair_cornrows:'Cornrows',hair_dreads:'Dreads',hair_afro:'Afro',hair_undercut:'Undercut',hair_mullet:'Vokuhila',hair_quiff:'Zurückgegelt',hair_longband:'Lang mit Stirnband',hair_curtains:'Mittelscheitel',hair_mohawk:'Iro',hair_topknot:'Dutt',
 face_grin:'Grinsen',face_stare:'Harter Blick',face_gold:'Goldzahn',beard_goatee:'Ziegenbart',beard_full:'Vollbart',beard_mustache:'Schnauzer',beard_chinstrap:'Kinnbart',
 jacket_puffer:'Daunenjacke',jacket_satin:'Teamjacke',jacket_leather:'Lederjacke',jacket_windbreaker:'Windbreaker',top_hoodie:'Hoodie',top_jersey:'Trikot',top_tee:'Langes Shirt',
 pants_baggy:'Baggy Jeans',pants_overalls:'Latzhose',pants_track:'Trainingshose',shoes_boots:'Boots',shoes_hightops:'High-Tops',shoes_shelltoe:'Shell-Toes',
 hat_capfwd:'Cap',hat_capback:'Cap rückwärts',hat_bucket:'Bucket Hat',hat_beanie:'Mütze',chain_rope:'Kordelkette',chain_medallion:'Medaillon',acc_cig:'Kippe',acc_joint:'Joint',acc_pipe:'Pfeife'};
const KITSAG=34; /* so viele Pixel (von 240) rutscht der Hosenbund höchstens runter */
const KITSKIN=[['m2','#f0c8b4'],['m3','#c99a5a'],['m1','#a8683f'],['m4','#4a2a1c']];
const KITHAIRC=['#1c1612','#3b2618','#6b4425','#a8743c','#d9b36a','#e8e0d0'];
const KITCOLS=['#d12f2b','#ef8a17','#f2c53d','#b4e01e','#1f9d5a','#00a6a6','#7fd3e0','#2a78d6','#8a3fd1','#e0559b','#26262a','#8a8f98','#f4f1e8','#6a4a2a','#3a5a8c'];
const KIT={ok:false,img:{},parts:{},tints:new Map(),draws:new Map(),wait:[],
 def(){return{skin:'m1',hair:'hair_flattop',face:'',beard:'',hat:'',top:'top_hoodie',jacket:'jacket_windbreaker',pants:'pants_baggy',shoes:'shoes_boots',chain:'chain_rope',acc:'',sag:.3,
  c:{hair:'#1c1612',beard:'#1c1612',hat:'#26262a',top:'#f4f1e8',jacket:'#8a3fd1',pants:'#3a5a8c',shoes:'#c99a3e'},draw:null}},
 load(){const src=typeof KIT_SRC!=='undefined'?KIT_SRC:{},meta=typeof KIT_META!=='undefined'?KIT_META:null;if(!meta)return;
  for(const[id,kind]of meta.parts)(this.parts[kind]=this.parts[kind]||[]).push(id);
  const names=Object.keys(src);let n=names.length;if(!n)return;
  for(const k of names){const im=new Image();this.img[k]=im;im.onload=im.onerror=()=>{if(--n===0){this.ok=true;this.apply(Style.look);for(const f of this.wait.splice(0))f()}};imgLoad(im,src[k])}},
 has(){return typeof KIT_META!=='undefined'&&KIT_META.parts.length>0},
 /* Bild einer Ebene, eingefärbt (Multiplizieren, etwas aufgehellt, damit Grau die gewählte Farbe trifft) */
 tinted(id,col){const k=id+col;let c=this.tints.get(k);if(c)return c;const im=this.img[id];if(!im||!im.width)return null;
  c=mk(KITW,KITH);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  if(col){const d=g.getImageData(0,0,KITW,KITH),a=d.data,r=parseInt(col.slice(1,3),16)/255*1.25,gg=parseInt(col.slice(3,5),16)/255*1.25,b=parseInt(col.slice(5,7),16)/255*1.25;
   for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;a[i]=min(255,a[i]*r);a[i+1]=min(255,a[i+1]*gg);a[i+2]=min(255,a[i+2]*b)}g.putImageData(d,0,0)}
  if(this.tints.size>160)this.tints.delete(this.tints.keys().next().value);this.tints.set(k,c);return c},
 drawImg(u){if(!u)return null;let e=this.draws.get(u);if(e)return e.ready?e.img:null;const im=new Image();e={img:im,ready:false};this.draws.set(u,e);
  im.onload=()=>{e.ready=true;for(const[k,L]of this.pend)if(L.kit&&L.kit.draw===u)this.apply(L)};im.src=u;return null},
 pend:new Map(),
 key(K){let h=5381;const s=JSON.stringify([K.skin,K.hair,K.face,K.beard,K.hat,K.top,K.jacket,K.pants,K.shoes,K.chain,K.acc,K.sag||0,K.c,K.draw?K.draw.length+K.draw.slice(-48):'']);for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return 'kit'+h.toString(36)},
 /* Atlas zusammensetzen; live = Malfläche, die gerade bearbeitet wird */
 compose(K,live,noDraw){const c=mk(KITW,KITH),g=c.getContext('2d'),base=this.img['base_'+K.skin]||this.img.base_m1;if(base)g.drawImage(base,0,0);
  for(const cat of KITORDER){const id=K[cat];if(!id||!this.img[id])continue;
   const name=cat==='face'&&K.skin!=='m1'&&this.img[id+'_'+K.skin]?id+'_'+K.skin:id;const t=this.tinted(name,KITTINT[cat]?(K.c&&K.c[cat])||'#8a8f98':'');if(!t)continue;if(cat==='pants'&&K.sag>0)this.sag(g,this.tinted(id+'_fill',(K.c&&K.c.pants)||'#8a8f98')||t,id,K.sag,base);else g.drawImage(t,0,0)}
  if(!noDraw){const d=live||this.drawImg(K.draw);if(d)g.drawImage(d,0,0,KITW,KITH)}
  return c},
 /* Hose hängt: Bund rutscht nach unten, die Beine stauchen sich über den Schuhen (unten bleibt alles, wo es ist) */
 ext:{},
 extent(id){if(this.ext[id])return this.ext[id];const c=this.tinted(id,''),a=c.getContext('2d').getImageData(0,0,KITW,KITH).data,e=[];
  for(let v=0;v<3;v++){let y0=-1,y1=-1;for(let y=0;y<KITH;y++){let on=false;for(let x=v*150;x<v*150+150;x+=2)if(a[(y*KITW+x)*4+3]>60){on=true;break}if(on){if(y0<0)y0=y;y1=y}}e.push([y0,y1])}
  return this.ext[id]=e},
 sag(g,t,id,k,base){const E=this.extent(id),s=round(clamp(k,0,1)*KITSAG);
  for(let v=0;v<3;v++){const[y0,y1]=E[v];if(y0<0)continue;const h=y1-y0+1,top=y0+s,dh=y1-top+1;if(dh<8){g.drawImage(t,v*150,0,150,KITH,v*150,0,150,KITH);continue}
   for(let y=top;y<=y1;y++){const sy=y0+(y-top)*h/dh;g.drawImage(t,v*150,sy,150,1,v*150,y,150,1)}}
  /* Arme und Hände, die vor der Hose waren, wieder drüberlegen */
  const H=this.img[id+'_hole'];if(H&&H.width&&base){const c=this.tmp||(this.tmp=mk(KITW,KITH)),cg=c.getContext('2d');cg.clearRect(0,0,KITW,KITH);cg.globalCompositeOperation='source-over';cg.drawImage(H,0,0);cg.globalCompositeOperation='source-in';cg.drawImage(base,0,0);cg.globalCompositeOperation='source-over';g.drawImage(c,0,0)}},
 apply(L){if(!L||!L.kit)return false;if(!this.ok){this.wait.push(()=>this.apply(L));return false}
  const K=L.kit,k=this.key(K);if(K.draw&&!this.drawImg(K.draw))this.pend.set(k,L);else this.pend.delete(k);
  FIGIMG[k]={img:this.compose(K),ready:true};for(const q of[...figCache.keys()])if(q.startsWith('img|'+k+'|'))figCache.delete(q);L.img=k;return true},
 /* Fremde Looks (Mehrspieler) prüfen: nur bekannte Teile und echte Farben */
 clean(o){if(!o||typeof o!=='object'||!this.has())return undefined;const r={skin:KITSKIN.some(s=>s[0]===o.skin)?o.skin:'m1',c:{},sag:typeof o.sag==='number'&&isFinite(o.sag)?clamp(o.sag,0,1):0};
  for(const[cat]of KITCAT){if(cat==='skin')continue;r[cat]=(this.parts[cat]||[]).includes(o[cat])?o[cat]:''}
  const oc=o.c&&typeof o.c==='object'?o.c:{};for(const k in KITTINT)if(typeof oc[k]==='string'&&/^#[0-9a-fA-F]{6}$/.test(oc[k]))r.c[k]=oc[k];r.draw=null;return r}};
/* Buntstift: viele feine, leicht verwackelte Striche mit Papierkorn */
function pencilLine(g,a,b,col,w,erase){const d=hypot(b.x-a.x,b.y-a.y),n=max(1,ceil(d/1.2));g.save();
 if(erase){g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=w*2.6;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.restore();return}
 g.fillStyle=col;for(let i=0;i<=n;i++){const t=i/n,x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t),k=ceil(w*1.6);
  for(let j=0;j<k;j++){const an=random()*TAU,r=sqrt(random())*w;g.globalAlpha=.22+random()*.5;g.fillRect(x+cos(an)*r,y+sin(an)*r,1.3,1.3)}}
 g.restore()}
/* Figuren-Designer im Notizzettel-Stil */
const KitUI={
 open(done,skip){
  const L=Style.look;if(!L.kit)L.kit=KIT.def();const K=L.kit;let cat='hair',paint=false,view=0,pcol='#1c1612',pw=3,erase=false;
  const D=mk(KITW*KD,KITH*KD),dg=D.getContext('2d');const di=KIT.drawImg(K.draw);if(di)dg.drawImage(di,0,0,D.width,D.height);
  const hist=[],snap=()=>{const c=mk(D.width,D.height);c.getContext('2d').drawImage(D,0,0);hist.push(c);if(hist.length>20)hist.shift()};
  const m=UI.slip({title:'Dein Style',sub:'Zieh dich an, färb ein, mal drauf',wide:true,keep:true,body:`<div class="kitbox">
   <div class="kitstage"><canvas id="kPrev" width="660" height="330" aria-label="Deine Figur von vorn, hinten und der Seite"></canvas>
    <div class="kitpaint" hidden><div class="kitviews" role="group" aria-label="Ansicht">${['Vorn','Hinten','Seite'].map((t,i)=>`<button class="tool" data-v="${i}">${t}</button>`).join('')}</div>
     <canvas id="kDraw" width="${KITCELL[0]*KD}" height="${KITCELL[1]*KD}" aria-label="Malfläche"></canvas></div></div>
   <div class="kitside">
    <div class="kittabs" id="kTabs">${KITCAT.map(([k,t])=>`<button class="tool" data-cat="${k}">${t}</button>`).join('')}</div>
    <div class="kitparts" id="kParts"></div>
    <div class="sw" id="kCols"></div>
    <label class="kitsag" id="kSagRow" hidden>Wie tief hängt die Hose<input type="range" id="kSag" min="0" max="100" step="1"></label>
    <div class="kitpen" id="kPen" hidden>
     <div class="sw">${[...KITHAIRC,...KITCOLS].filter((c,i,a)=>a.indexOf(c)===i).map(c=>`<button class="can small" data-pc="${c}" style="background:${c}" aria-label="Stift ${c}"></button>`).join('')}</div>
     <div class="padrow"><button class="tool" data-pw="1.5">Fein</button><button class="tool" data-pw="3">Mittel</button><button class="tool" data-pw="6">Dick</button><button class="tool" id="kErase">Radierer</button></div>
     <div class="padrow"><button class="tool" id="kUndo">Rückgängig</button><button class="tool" id="kClr">Ansicht leeren</button><button class="tool" id="kCopy">Vorn nach hinten</button></div></div>
    <div class="padrow"><button class="btn sk" id="kPaint">Selber malen</button><button class="tool" id="kRand">Würfeln</button></div>
   </div></div>`,
   buttons:[{t:'Fertig',pri:true,fn:()=>fin()},...(skip?[{t:skip,fn:()=>fin()}]:[])]});
  const $=s=>m.querySelector(s),prev=$('#kPrev'),pg=prev.getContext('2d'),dc=$('#kDraw'),dcg=dc.getContext('2d');
  let atlas=null,dirty=true;const recompose=()=>{atlas=KIT.compose(K,D);dirty=false};
  const drawPrev=()=>{if(dirty)recompose();pg.clearRect(0,0,660,330);[0,2,1].forEach((v,i)=>{const x=110+i*220;pg.fillStyle='rgba(30,32,40,.16)';pg.beginPath();pg.ellipse(x,318,58,11,0,0,TAU);pg.fill();
    pg.drawImage(atlas,v*150,0,150,240,x-150*.66,322-240*1.32,150*1.32,240*1.32)})};
  const drawPaint=()=>{if(dirty)recompose();const w=dc.width,h=dc.height;dcg.clearRect(0,0,w,h);
   const bg=KIT.compose(K,null,true);dcg.globalAlpha=.9;dcg.drawImage(bg,view*150,0,150,240,0,0,w,h);dcg.globalAlpha=1;dcg.drawImage(D,view*150*KD,0,150*KD,240*KD,0,0,w,h)};
  const swatches=()=>{const box=$('#kCols');if(paint||!KITTINT[cat]&&cat!=='skin'){box.innerHTML='';return}
   if(cat==='skin'){box.innerHTML=KITSKIN.map(([k,c])=>`<button class="can" data-skin="${k}" style="background:${c}" aria-label="Hautton" aria-pressed="${K.skin===k}"></button>`).join('')}
   else{const cs=cat==='hair'||cat==='beard'?[...KITHAIRC,...Tausch.kitCols()]:Tausch.kitCols();box.innerHTML=[...new Set(cs)].map(c=>`<button class="can small" data-col="${c}" style="background:${c}" aria-label="Farbe ${c}" aria-pressed="${K.c[cat]===c}"></button>`).join('')}
   box.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{K.skin=b.dataset.skin;dirty=true;refresh()});
   box.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{K.c[cat]=b.dataset.col;dirty=true;refresh()})};
  const thumb=(id)=>{const c=mk(84,id&&/^(hair|face|beard|hat|acc)/.test(id)||!id&&/^(hair|face|beard|hat|acc)$/.test(cat)?84:120),g=c.getContext('2d'),T=Object.assign({},K,{c:K.c,draw:null});
   T[cat]=id;const a=KIT.compose(T,null,true),head=c.height===84;if(head)g.drawImage(a,30,2,90,90,0,0,84,84);else g.drawImage(a,0,0,150,240,4,0,75,120);return c};
  const parts=()=>{const box=$('#kParts');box.innerHTML='';if(paint||cat==='skin')return;
   const list=['',...(KIT.parts[cat]||[])];for(const id of list){const b=document.createElement('button');b.className='kitpart';b.setAttribute('aria-pressed',K[cat]===id);if(id&&!Tausch.kitOk(id)&&K[cat]!==id){b.classList.add('locked');b.disabled=true;b.title='Gibt es in der Tauschbörse'}
    b.appendChild(thumb(id));const s=document.createElement('span');s.textContent=id?KITNAME[id]||id:'Ohne';b.appendChild(s);b.onclick=()=>{K[cat]=id;dirty=true;refresh()};box.appendChild(b)}};
  const refresh=()=>{m.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',!paint&&b.dataset.cat===cat));
   $('#kTabs').hidden=paint;$('.kitpaint').hidden=!paint;prev.hidden=paint;$('#kPen').hidden=!paint;$('#kPaint').textContent=paint?'Fertig gemalt':'Selber malen';$('#kRand').hidden=paint;
   m.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===view));
   m.querySelectorAll('[data-pc]').forEach(b=>b.setAttribute('aria-pressed',!erase&&b.dataset.pc===pcol));
   m.querySelectorAll('[data-pw]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pw===pw));$('#kErase').setAttribute('aria-pressed',erase);
   const sr=$('#kSagRow');sr.hidden=paint||cat!=='pants'||!K.pants;$('#kSag').value=round((K.sag||0)*100);
   parts();swatches();paint?drawPaint():drawPrev()};
  m.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;refresh()});
  m.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{view=+b.dataset.v;refresh()});
  m.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{pcol=b.dataset.pc;erase=false;refresh()});
  m.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{pw=+b.dataset.pw;refresh()});
  $('#kSag').oninput=e=>{K.sag=+e.target.value/100;dirty=true;drawPrev()};
  $('#kErase').onclick=()=>{erase=!erase;refresh()};
  $('#kUndo').onclick=()=>{const c=hist.pop();if(!c)return;dg.clearRect(0,0,D.width,D.height);dg.drawImage(c,0,0);dirty=true;refresh()};
  $('#kClr').onclick=()=>{snap();dg.clearRect(view*150*KD,0,150*KD,240*KD);dirty=true;refresh()};
  $('#kCopy').onclick=()=>{snap();const W=150*KD,H=240*KD,c=mk(W,H);c.getContext('2d').drawImage(D,0,0,W,H,0,0,W,H);dg.clearRect(W,0,W,H);dg.drawImage(c,W,0);dirty=true;view=1;refresh()};
  $('#kPaint').onclick=()=>{paint=!paint;dirty=true;refresh()};
  $('#kRand').onclick=()=>{const P=a=>a[floor(random()*a.length)],opt=(c,p)=>random()<p?P((KIT.parts[c]||['']).filter(id=>Tausch.kitOk(id))):'';
   Object.assign(K,{sag:random(),skin:P(KITSKIN)[0],hair:opt('hair',.85),face:opt('face',.5),beard:opt('beard',.35),hat:opt('hat',.35),top:opt('top',1),jacket:opt('jacket',.55),pants:opt('pants',1),shoes:opt('shoes',1),chain:opt('chain',.5),acc:opt('acc',.15)});
   for(const k in KITTINT)K.c[k]=k==='hair'||k==='beard'?P(KITHAIRC):P(Tausch.kitCols());dirty=true;refresh()};
  /* Malen: Zeiger auf die doppelt aufgelöste Malfläche */
  let down=false,last=null;const pos=e=>{const r=dc.getBoundingClientRect();return{x:view*150*KD+(e.clientX-r.left)*150*KD/r.width,y:(e.clientY-r.top)*240*KD/r.height}};
  const clip=()=>{dg.save();dg.beginPath();dg.rect(view*150*KD,0,150*KD,240*KD);dg.clip()};
  dc.addEventListener('pointerdown',e=>{dc.setPointerCapture(e.pointerId);e.preventDefault();snap();down=true;last=pos(e);clip();pencilLine(dg,last,last,pcol,pw*KD/2,erase);dg.restore();dirty=true;drawPaint()});
  dc.addEventListener('pointermove',e=>{if(!down)return;const p=pos(e);clip();pencilLine(dg,last,p,pcol,pw*KD/2,erase);dg.restore();last=p;dirty=true;drawPaint()});
  const up=()=>{down=false};dc.addEventListener('pointerup',up);dc.addEventListener('pointercancel',up);
  const fin=()=>{let empty=true;try{const d=dg.getImageData(0,0,D.width,D.height).data;for(let i=3;i<d.length;i+=16)if(d[i]){empty=false;break}}catch(e){}
   K.draw=empty?null:D.toDataURL('image/webp',.86);if(K.draw&&K.draw.startsWith('data:image/png'))K.draw=D.toDataURL('image/png');
   if(K.draw){const e={img:D,ready:true};KIT.draws.set(K.draw,e)}
   L.back='tag';KIT.apply(L);Style.hasProfile=true;Store.saveProfile();UI.closeModal();if(done)done()};
  refresh()}};
