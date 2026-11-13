/* Kohle (Bargeld), lose Scheine buendeln, Tontraeger zum Sammeln und die Tauschboerse */
/* Kohle wird in Texten mit ¤ markiert; im HTML wird daraus ein gezeichnetes Buendel (i.kohle), auf der Leinwand auch */
const Kohle={
 init(){const skip=new Set(['OPTION','TEXTAREA','SCRIPT','STYLE','TITLE']);
  const conv=root=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),hit=[];let n;
   while((n=w.nextNode())){const p=n.parentNode;if(n.nodeValue.includes('¤')&&p&&!skip.has(p.nodeName)&&!(p.classList&&p.classList.contains('kohle')))hit.push(n)}
   for(const t of hit){const f=document.createDocumentFragment();t.nodeValue.split('¤').forEach((s,i)=>{if(i){const e=document.createElement('i');e.className='kohle';e.textContent='¤';f.appendChild(e)}if(s)f.appendChild(document.createTextNode(s))});t.parentNode.replaceChild(f,t)}};
  conv(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){const t=m.target;if(t.nodeValue&&t.nodeValue.includes('¤'))conv(t.parentNode)}
   else for(const a of m.addedNodes){if(a.nodeType===3){if(a.nodeValue.includes('¤'))conv(a.parentNode)}else if(a.nodeType===1&&a.textContent.includes('¤'))conv(a)}}}).observe(document.body,{subtree:true,childList:true,characterData:true})},
 /* Buendel auf der Leinwand: Mitte x,y, Breite w */
 draw(g,x,y,w){if(FUND.has('geld')){g.save();g.translate(x,y);g.rotate(-.06);FUND.fit(g,'geld',0,0,w*1.15);g.restore();return}const h=w*.58;g.save();g.translate(x,y);g.rotate(-.06);g.lineJoin='round';g.lineWidth=max(1,w*.09);g.strokeStyle=INK;
  g.fillStyle='#bfe3b4';g.fillRect(-w/2+w*.08,-h/2-w*.08,w,h);g.strokeRect(-w/2+w*.08,-h/2-w*.08,w,h);
  g.fillStyle='#9fd18f';g.fillRect(-w/2,-h/2,w,h);g.strokeRect(-w/2,-h/2,w,h);
  g.fillStyle='#d12f2b';g.fillRect(-w*.12,-h/2-1,w*.24,h+2);g.restore()},
 /* Text mit ¤ auf die Leinwand schreiben (fuer schwebende Texte) */
 fillText(g,s,x,y,stroke){if(!s.includes('¤')){if(stroke)g.strokeText(s,x,y);g.fillText(s,x,y);return}
  const parts=s.split('¤'),fs=parseFloat(g.font)||12,iw=fs*.95,al=g.textAlign;let tw=0;for(const p of parts)tw+=g.measureText(p).width;tw+=(parts.length-1)*(iw+fs*.12);
  let cx=al==='center'?x-tw/2:al==='right'||al==='end'?x-tw:x;g.textAlign='left';
  parts.forEach((p,i)=>{if(i){const a=g.globalAlpha;this.draw(g,cx+iw/2,y-fs*.32,iw);g.globalAlpha=a;cx+=iw+fs*.12}if(p){if(stroke)g.strokeText(p,cx,y);g.fillText(p,cx,y);cx+=g.measureText(p).width}});g.textAlign=al}};

/* Tontraeger: Sammelzeug. Wert in Kassetten: Platte = 5, CD = 25 */
const TT_V={ka:1,lp:5,cd:25},TT_NAME={ka:['Kassette','Kassetten'],lp:['Platte','Platten'],cd:['CD','CDs']};
const TT={
 get(){return Game.tt||(Game.tt={ka:0,lp:0,cd:0})},
 add(k,n=1){const t=this.get();t[k]=(t[k]||0)+n;Hud.dirty=true},
 value(){const t=this.get();return t.ka+t.lp*5+t.cd*25},
 /* Preis (in Kassetten) als kurzer Text, z. B. "1 CD 2 Platten" */
 txt(v){const cd=floor(v/25),lp=floor(v%25/5),ka=v%5,p=[];if(cd)p.push(cd+' '+TT_NAME.cd[cd>1?1:0]);if(lp)p.push(lp+' '+TT_NAME.lp[lp>1?1:0]);if(ka||!p.length)p.push(ka+' '+TT_NAME.ka[ka===1?0:1]);return p.join(' ')},
 /* bezahlen: erst Kassetten, dann Platten, dann CDs anbrechen (Wechselgeld in Kassetten bzw. Platten) */
 pay(v){if(this.value()<v)return false;const t=this.get();let need=v;
  const use=k=>{const n=min(t[k],floor(need/TT_V[k]));t[k]-=n;need-=n*TT_V[k]};use('cd');use('lp');use('ka');
  while(need>0){if(t.ka>0){t.ka--;need--}else if(t.lp>0){t.lp--;t.ka+=5}else if(t.cd>0){t.cd--;t.lp+=5}else break}
  Hud.dirty=true;return need<=0},
 save(){const t=this.get();return{ka:t.ka|0,lp:t.lp|0,cd:t.cd|0}},
 load(o){Game.tt={ka:0,lp:0,cd:0};if(o&&typeof o==='object')for(const k in TT_V)Game.tt[k]=max(0,o[k]|0)}};

/* Tauschboerse im Mixtape-Laden. Namen und Preise (in Kassetten) sind Platzhalter */
const TAUSCH=[
 ['radio','Radio',[['r_dub','Sender: Dub Keller',15,'Neuer Radiosender, langsam und tief'],['r_jungle','Sender: Jungle 95',30,'Neuer Radiosender, schnelle Breaks']]],
 ['dose','Sprühdosen',[['c_gold','Dose Gold',10],['c_chrom','Dose Chrom',10],['c_neongruen','Dose Neongrün',8],['c_neonpink','Dose Neonpink',8]]],
 ['lack','Lacke und Felgen',[['l_gold','Lack Gold',25],['l_chrom','Lack Chrom',25],['l_perl','Lack Perlmutt',15],['l_matt','Lack Mattschwarz',12],['m_streifen','Muster Rallyestreifen',12],['m_karo','Muster Karo',20],['m_flammen','Muster Flammen',30],['f_gold','Felgen Gold',15],['f_chrom','Felgen Chrom',15],['f_neon','Felgen Neon',10]]],
 ['kit','Klamotten',[['k_jacket_satin','',20],['k_chain_medallion','',25],['k_face_gold','',30],['k_hat_bucket','',12],['k_shoes_shelltoe','',15],['k_top_jersey','',12],['kc_gold','Klamottenfarbe Gold',20],['kc_silber','Klamottenfarbe Silber',15],['kc_neon','Klamottenfarbe Neon',10]]]];
/* was die Freischaltungen bewirken */
const RARE_CANS={'#d4af37':'c_gold','#c9ced6':'c_chrom','#39ff14':'c_neongruen','#ff2fd0':'c_neonpink'};
const RARE_LACK={l_gold:'#d4af37',l_chrom:'#c9ced6',l_perl:'#efe9f2',l_matt:'#2b2b2e'},METAL=['#d4af37','#c9ced6'];
const RARE_PAT={m_streifen:'streifen',m_karo:'karo',m_flammen:'flammen'},RARE_RIM={f_gold:'#d4af37',f_chrom:'#e6eaef',f_neon:'#39ff14'};
const RARE_KIT={jacket_satin:'k_jacket_satin',chain_medallion:'k_chain_medallion',face_gold:'k_face_gold',hat_bucket:'k_hat_bucket',shoes_shelltoe:'k_shoes_shelltoe',top_jersey:'k_top_jersey'};
const RARE_KITC={kc_gold:'#d4af37',kc_silber:'#c9ced6',kc_neon:'#39ff14'};
const Tausch={
 has(id){return!id||(Style.unl||[]).includes(id)},
 name(it){return it[1]||KITNAME[it[0].slice(2)]||it[0]},
 cans(){return CANS.filter(c=>this.has(RARE_CANS[c]))},
 kitCols(){return[...KITCOLS,...Object.keys(RARE_KITC).filter(k=>this.has(k)).map(k=>RARE_KITC[k])]},
 kitOk(id){return this.has(RARE_KIT[id])},
 dlg(){if(Net.client){Game.say('Tauschen geht nur beim Gastgeber.');return}const t=TT.get();
  const body=TAUSCH.map(([k,title,items])=>`<h3 class="slipH">${esc(title)}</h3><div class="table">${items.map(it=>{const own=this.has(it[0]);
   return`<button class="shoprow sk${own?' owned':''}" data-u="${it[0]}" ${own||TT.value()<it[2]?'disabled':''}><b>${esc(this.name(it))}</b><span>${own?'gehört dir':esc(it[3]||'')}</span><span>${esc(TT.txt(it[2]))}</span></button>`}).join('')}</div>`).join('');
  const m=UI.slip({title:'Tauschbörse',sub:`Deine Sammlung: ${t.cd} ${TT_NAME.cd[t.cd===1?0:1]} · ${t.lp} ${TT_NAME.lp[t.lp===1?0:1]} · ${t.ka} ${TT_NAME.ka[t.ka===1?0:1]}`,wide:true,body,buttons:[{t:'Tschüss',pri:true,fn:()=>UI.closeModal()}]});
  m.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const id=b.dataset.u,it=TAUSCH.flatMap(c=>c[2]).find(q=>q[0]===id);if(!it||this.has(id)||!TT.pay(it[2]))return;
   Style.unl=[...(Style.unl||[]),id];Store.saveProfile();Snd.play('cash');UI.closeModal();Hud.banner('GETAUSCHT',this.name(it));Game.autosave();
   if(id.startsWith('k'))Game.say('Im Designer „Dein Style“ freigeschaltet (Titelbild).');else if(id.startsWith('r_'))Game.say('Im Auto mit B durchschalten.');else if(id.startsWith('c_'))Game.say('Mit V die Dose wechseln.');else Game.say('Beim Lackierer auswählen.')})},
 /* Lackierer mit Freischaltungen: Auswahl statt Zufall */
 lackDlg(c,done){const lk=Object.keys(RARE_LACK).filter(k=>this.has(k)),pt=Object.keys(RARE_PAT).filter(k=>this.has(k)),rm=Object.keys(RARE_RIM).filter(k=>this.has(k));
  const row=(arr,kind,none)=>`<div class="padrow">${none?`<button class="tool" data-${kind}="">${none}</button>`:''}${arr.map(k=>`<button class="tool" data-${kind}="${k}">${esc(this.name(TAUSCH.flatMap(q=>q[2]).find(q=>q[0]===k)))}</button>`).join('')}</div>`;
  let pick={col:null,pat:c.pat||'',rim:c.rim||''};
  const m=UI.slip({title:'Lackierer',sub:`Kasse: ${fmt(Game.money)} · Lackieren kostet ${fmt(500)}, repariert und die Fahndung ist weg`,wide:true,
   body:`<h3 class="slipH">Lack</h3>${row(lk,'l','Zufällige Farbe')}${pt.length?`<h3 class="slipH">Muster</h3>${row(pt,'p','Ohne')}`:''}${rm.length?`<h3 class="slipH">Felgen</h3>${row(rm,'r','Normal')}`:''}`,
   buttons:[{t:'Lackieren',pri:true,fn:()=>{UI.closeModal();done(pick)}},{t:'Lieber nicht',fn:()=>UI.closeModal()}]});
  const mark=()=>{m.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',(pick.col||'')===(b.dataset.l?RARE_LACK[b.dataset.l]:'')));
   m.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',pick.pat===(RARE_PAT[b.dataset.p]||'')));m.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',pick.rim===(RARE_RIM[b.dataset.r]||'')))};
  m.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{pick.col=b.dataset.l?RARE_LACK[b.dataset.l]:null;mark()});
  m.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pick.pat=RARE_PAT[b.dataset.p]||'';mark()});
  m.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{pick.rim=RARE_RIM[b.dataset.r]||'';mark()});mark()},
 lackAny(){return Object.keys(RARE_LACK).concat(Object.keys(RARE_PAT),Object.keys(RARE_RIM)).some(k=>this.has(k))}};

/* Lose Scheine: Beute aus Ticken, Ueberfaellen, Verstecken und Heists. Erst gebuendelt ist es Kohle */
const Lose={
 add(v){v=round(v);if(Net.client||v<=0)return 0;Game.lose=(Game.lose||0)+v;Hud.dirty=true;return v},
 why(){if(!(Game.lose>0))return'Keine losen Scheine.';if(Game.car)return'Erst aussteigen.';if(Game.wanted>0)return'Nicht mit den Bullen im Nacken.';if(UI.modalOpen)return'';return null},
 ask(){const w=this.why();if(w){if(w)Game.say(w);return}const v=Game.lose;
  UI.slip({title:'Lose Scheine',sub:`${fmt(v)} lose in der Tasche`,body:`<p>Zählen und bündeln: Leertaste, Klick oder Tippen, wenn der Schein über dem Stapel liegt. Sauber und schnell gibt bis zu 15 % drauf, daneben fliegen Scheine weg.</p>`,
   buttons:[{t:'Bündeln',pri:true,fn:()=>{UI.closeModal();this.play()}},{t:`Schnell einstecken (−10 %)`,fn:()=>{UI.closeModal();this.done(.9,0,0)}},{t:'Später',fn:()=>UI.closeModal()}]})},
 done(k,hits,n){const v=Game.lose||0;Game.lose=0;const got=round(v*k);Game.money+=got;Hud.dirty=true;Snd.play('cash');
  Hud.banner('GEBÜNDELT',`+${fmt(got)}${k>1?` · ${round((k-1)*100)} % mehr`:k<1?` · ${round((1-k)*100)} % weg`:''}`);if(n)Game.say(`${hits} von ${n} Scheinen sauber gezählt.`);Game.autosave()},
 /* Minispiel: Scheine rutschen vom Haufen ueber den Stapel, im richtigen Moment druecken */
 play(){const total=Game.lose||0,N=clamp(round(total/120),10,40);UI.modalOpen=true;Game.paused=true;Input.flush();
  const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="slip wide rollwrap"><h2>Bündeln <small>Schein 1 von ${N}</small></h2><canvas width="960" height="540" id="lsCv"></canvas><p class="hint">Leertaste, E, Klick oder Tippen, wenn der Schein über dem Stapel liegt.</p></div>`;
  const cv=$('#lsCv'),g=cv.getContext('2d'),sub=m.querySelector('h2 small');const S={i:0,x:-200,v:430,hits:0,miss:0,fly:[],stack:0,band:[],t:0,flash:0,end:0};
  /* gezeichneter Schein und Küchentisch (art/fund), sonst die alten */
  const ld=k=>{if(typeof FUND_SRC==='undefined'||!FUND_SRC[k])return null;const i=new Image();imgLoad(i,FUND_SRC[k]);return i},SCH=ld('schein'),TI=ld('tisch'),ok=i=>i&&i.complete&&i.naturalWidth;
  const ZX=640,ZW=150,note=(x,y,a,al=1)=>{if(ok(SCH)){g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(a);g.shadowColor='rgba(0,0,0,.25)';g.shadowOffsetY=2;g.drawImage(SCH,-92,-50,184,100);g.restore();return}g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(a);g.fillStyle='#a8d99a';g.strokeStyle=INK;g.lineWidth=3;g.fillRect(-90,-45,180,90);g.strokeRect(-90,-45,180,90);
   g.strokeStyle='#4e8b45';g.lineWidth=2;g.strokeRect(-80,-35,160,70);g.beginPath();g.ellipse(0,0,24,28,0,0,TAU);g.stroke();g.fillStyle='#4e8b45';g.font='bold 22px "Permanent Marker",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('100',-52,-18);g.fillText('100',52,18);g.restore()};
  const hit=()=>{if(S.end)return;const inZ=abs(S.x-ZX)<ZW/2;if(inZ){S.hits++;S.stack++;Snd.play('pick',.5);if(S.stack%10===0){S.band.push(S.stack);Snd.play('rattle',.4)}}else{S.miss++;S.fly.push({x:S.x,y:250,vx:rnd(-200,200),vy:-rnd(120,260),a:0,va:rnd(-6,6),t:1.2});Snd.play('fail',.3)}
   S.flash=inZ?.25:-.25;S.i++;S.x=-200;S.v=min(950,430+S.i*14);if(S.i>=N){S.end=.9}sub.textContent=`Schein ${min(N,S.i+1)} von ${N}`};
  const key=e=>{if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){e.preventDefault();hit()}};window.addEventListener('keydown',key);cv.onpointerdown=e=>{e.preventDefault();hit()};
  let last=performance.now();const loop=now=>{const dt=min(.05,(now-last)/1000);last=now;S.t+=dt;
   if(!S.end){S.x+=S.v*dt;if(S.x>1100){S.miss++;S.fly.push({x:1000,y:250,vx:200,vy:-150,a:0,va:3,t:1});S.i++;S.x=-200;S.v=min(950,430+S.i*14);if(S.i>=N)S.end=.9;sub.textContent=`Schein ${min(N,S.i+1)} von ${N}`}}
   else{S.end-=dt;if(S.end<=0){window.removeEventListener('keydown',key);m.hidden=true;m.innerHTML='';UI.modalOpen=false;Game.paused=false;Input.flush();
    const acc=S.hits/N,tf=clamp(1-(S.t-N*1.05)/(N*1.2),0,1),k=round((.9+acc*.2+acc*tf*.05)*100)/100;this.done(min(1.15,k),S.hits,N);return}}
   /* Tisch */
   if(ok(TI))g.drawImage(TI,0,0,960,540);else{g.fillStyle='#d9c7a2';g.fillRect(0,0,960,540)}if(!ok(TI)){g.strokeStyle='rgba(120,90,50,.25)';g.lineWidth=2;for(let y=20;y<540;y+=38){g.beginPath();g.moveTo(0,y+sin(y)*6);g.bezierCurveTo(300,y+12,600,y-12,960,y+sin(y*1.7)*6);g.stroke()}}
   /* Haufen links */
   for(let k=0;k<min(14,N-S.i);k++)note(110+((k*37)%60)-30,330-k*5,(k%5-2)*.18);
   /* Ziel und Stapel */
   g.save();g.strokeStyle=S.flash>0?'#1f9d5a':S.flash<0?'#d12f2b':'rgba(38,38,42,.45)';g.lineWidth=5;g.setLineDash([14,10]);g.strokeRect(ZX-ZW/2-20,180,ZW+40,140);g.restore();S.flash*=.9;
   const sh=min(S.stack,40);for(let k=0;k<sh;k++)note(ZX+((k*13)%9)-4,300-k*2.2,((k*7)%5-2)*.02);
   for(const b of S.band){const y=300-(b-5)*2.2;g.fillStyle='#d12f2b';g.fillRect(ZX-14,y-48,28,96)}
   /* rutschender Schein */
   if(!S.end)note(S.x,250,sin(S.t*8)*.05);
   for(const f of S.fly){f.t-=dt;f.vy+=420*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt;if(f.t>0)note(f.x,f.y,f.a,clamp(f.t,0,1))}
   g.fillStyle=INK;g.font='28px "Permanent Marker",sans-serif';g.textAlign='left';g.fillText(`sauber: ${S.hits}`,30,50);g.fillStyle='#d12f2b';g.fillText(`weg: ${S.miss}`,30,88);
   g.textAlign='right';g.fillStyle=INK;g.fillText(fmtPlain(total),930,50);
   requestAnimationFrame(loop)};requestAnimationFrame(loop)}};
