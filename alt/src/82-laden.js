/* Läden von innen: Blick über die Theke, Waren auf dem Tresen, Detailkarte (V44) */
/* Verkäufer, Namen und Sprüche: Vorschlag, wartet auf Freigabe des Projektinhabers */
const LADEN_WER={
 bude:{wer:'Erna',spruch:'Na, Kleiner? Kippen oder Zeitung?'},
 waffen:{wer:'Tacho',spruch:'Hab nix gesehen, du hast nix gekauft.'},
 lack:{wer:'Rudi',spruch:'Neue Farbe, neues Leben.'},
 presse:{wer:'Paule',spruch:'Was reingeht, kommt als Würfel raus.'},
 kopier:{wer:'Tina',spruch:'Nimm auf, bevor\'s dich erwischt.'},
 klinik:{wer:'Doc Gips',spruch:'Nicht bewegen. Und nicht auf den Teppich bluten.'},
 wache:{wer:'Wachtmeister Krause',spruch:'Setzen. Das dauert.'},
 bombe:{wer:'Funken-Fritz',spruch:'Rot an Rot. Meistens.'},
 autos:{wer:'Kalle Karosse',spruch:'Fährt sich wie Butter, Ehrenwort.'},
 tuner:{wer:'Schrauber-Deniz',spruch:'Stell\'s rein. Ich mach dir was draus.'},            /* Platzhalter */
 baumarkt:{wer:'Herr Wobbe',spruch:'Wofür brauchen Sie das denn? ... Schon gut, ich will\'s nicht wissen.'}};  /* Platzhalter */
/* Ladenschild über der Tür (gezeichnet in art/laden/front_*) */
const LADEN_SCHILD={bude:'KIOSK',waffen:'AN- & VERKAUF',lack:'LACKIEREREI',presse:'SCHROTT',kopier:'MIXTAPES',klinik:'PRAXIS',wache:'WACHE',bombe:'ELEKTRO-BASTLER',autos:'AUTOHAUS',tuner:'WERKSTATT',baumarkt:'BAUMARKT'};
const Laden={el:null,s:null,build:null,tab:0,sel:0,page:0,cfg:null,
 has(k){return typeof LADEN_SRC!=='undefined'&&!!LADEN_SRC['innen_'+k]},
 img(k){return typeof LADEN_SRC!=='undefined'&&LADEN_SRC[k]||''},
 weap(k){return typeof WEAP_SRC!=='undefined'&&WEAP_SRC[k]||''},
 car(t){return typeof FPCAR_SRC!=='undefined'&&FPCAR_SRC[(FPCAR_TYPE[t]||t)+'_side']||''},
 /* build() liefert {tabs:[{t,items}],buttons,sub}; item: {name,img,tint,price,gain,info,stats,btn,off,have,buy()} – buy() gibt true zurück, wenn der Laden zugehen soll */
 open(s,build){this.s=s;this.build=build;this.tab=0;this.sel=0;this.page=0;
  UI.modalOpen=true;Game.paused=true;Input.keys=Object.create(null);Input.mdown=false;UI.defaultKey=null;UI.onClose=()=>this.close();
  if(!this.el){this.el=document.createElement('div');this.el.id='laden';document.body.appendChild(this.el);
   addEventListener('keydown',e=>{if(!this.el||this.el.hidden)return;const k=e.code;
    if(k==='ArrowRight'||k==='KeyD'){this.move(1);e.preventDefault();e.stopPropagation()}
    else if(k==='ArrowLeft'||k==='KeyA'){this.move(-1);e.preventDefault();e.stopPropagation()}
    else if(k==='Tab'||k==='ArrowDown'||k==='ArrowUp'){const n=this.cfg.tabs.length;if(n>1){this.tab=(this.tab+(k==='ArrowUp'||e.shiftKey?n-1:1))%n;this.sel=0;this.page=0;this.render()}e.preventDefault();e.stopPropagation()}
    else if(k==='Enter'||k==='KeyE'||k==='Space'){this.buy();e.preventDefault();e.stopPropagation()}},true)}
  this.el.hidden=false;this._ht='';this.render();Snd.play('door',.5);if(!this._rz){this._rz=1;addEventListener('resize',()=>{if(this.el&&!this.el.hidden){this._ht='';this.aim()}})}},
 close(){if(this.el){this.el.hidden=true;this.el.innerHTML=''}UI.modalOpen=false;UI.onClose=null;UI.defaultKey=null;if(UI.mode!=='editor')Game.paused=false;Input.flush();this.s=null},
 items(){const t=this.cfg.tabs[this.tab];return t?t.items:[]},
 per(){return innerWidth<700||innerWidth<innerHeight?8:12},
 /* Plätze an der Wand (Mitte in % der Szene), links und rechts vom Verkäufer; Reihenfolge: oben links → oben rechts → unten */
 slots(n){const big=n>8,X=big?[8,19.5,31,69,80.5,92]:[12,29,71,88],Y=big?[29,50]:[33,58],out=[];for(const y of Y)for(const x of X)out.push([x,y]);return out},
 move(d){const it=this.items();if(!it.length)return;this.sel=(this.sel+d+it.length)%it.length;this.page=floor(this.sel/this.per());this.render()},
 buy(){const it=this.items()[this.sel];if(!it||!it.buy||it.off)return;
  const p=it.price||0;if(p>Game.money){this.flash('Dafür reicht die Kohle nicht.');return}
  if(p){Game.money=PREIS.r(Game.money-p);Snd.play('cash');Hud.dirty=true}
  const shut=it.buy();if(shut){this.close();return}
  this.flash(it.done||'Gekauft.');this.render()},
 flash(t){const b=this.el.querySelector('.ldMsg');if(!b)return;b.textContent=t;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')},
 pic(it,big){const tint=it.tint?`<i class="ldBlob" style="background:${esc(it.tint)}"></i>`:'';
  return `<span class="ldPic${big?' big':''}${it.car?' car':''}">${tint}${it.img?`<img src="${esc(it.img)}" alt="" draggable="false">`:''}</span>`},
 /* die eigene Hand (Ego-Bild „tippen“: Hautton, Ärmelfarbe, Dreck wie in der Ego-Sicht), Ärmel nach unten verlängert */
 hand(){if(typeof FPH==='undefined')return null;if(!FPH.loaded)FPH.load();if(!FPH.has('tippen'))return null;
  const[skin,sl]=FPH.colors(),key=skin+'|'+sl+'|'+round((FPH.dreck||0)*10);if(this._hk===key)return this._h;
  const M=FPH_META.tippen,img=FPH.get('tippen',skin,sl);if(!img||!img.width)return null;const w=img.width,h=img.height,H=round(h*1.3),c=mk(w,H),g=c.getContext('2d');
  FP.drawExt(g,img,0,0,w,h,w,H);let url='';try{url=c.toDataURL('image/webp',.85)}catch(e){return null}
  this._hk=key;return this._h={url,tx:M.mx,ty:M.my*h/H,ar:w/H,a0:atan2(H-M.my*h,w*.82-M.mx*w)}},
 /* Hand so drehen und schieben, dass die Fingerspitze unter der gewählten Ware sitzt; der Arm kommt von unten rechts */
 aim(){const H=this.el&&this.el.querySelector('.ldHand'),st=this.el&&this.el.querySelector('.ldWall'),it=this.el&&this.el.querySelector('.ldSlot.on'),h=this._h;if(!H||!st||!h)return;
  if(!it){H.style.opacity=0;return}H.style.opacity=1;const R=st.getBoundingClientRect(),I=it.getBoundingClientRect(),cd=this.el.querySelector('.ldCard'),C=cd&&cd.getBoundingClientRect();
  const tx=I.left+I.width*.5-R.left,ty=I.top+I.height*.8-R.top,px=R.width*.8,py=R.height*1.35,a1=atan2(py-ty,px-tx);
  const rot=clamp(a1-h.a0,-.75,.6),
   /* so groß, dass der gezeichnete Ärmel bis hinter den Zettel reicht (sonst müsste er weit verlängert werden) */
   D=(C&&C.top>R.top+ty?C.top-R.top:R.height)-ty+R.width*.02,hw=clamp(D*1.18/((1-h.ty)*max(.5,cos(rot)))*h.ar,R.width*.2,R.width*.44),hh=hw/h.ar;H.style.width=hw.toFixed(1)+'px';
  const x=tx-h.tx*hw,y=ty-h.ty*hh;const t=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(3)}rad)`;
  if(this._ht&&this._ht!==t){H.style.transition='none';H.style.transform=this._ht;void H.offsetWidth;H.style.transition=''}H.style.transform=t;this._ht=t},
 render(){const s=this.s,k=s.s,w=LADEN_WER[k]||{},cfg=this.cfg=this.build();if(this.tab>=cfg.tabs.length)this.tab=0;
  const it=this.items();if(this.sel>=it.length)this.sel=max(0,it.length-1);const per=this.per(),pages=max(1,ceil(it.length/per));if(this.page>=pages)this.page=pages-1;
  const vis=it.slice(this.page*per,this.page*per+per),cur=it[this.sel],S=this.slots(per),hd=this.hand();
  const tag=x=>x.gain?`+${fmt(x.gain)}`:x.price?fmt(x.price):(x.tagT||'');
  const stats=cur&&cur.stats?`<div class="ldStats">${cur.stats.map(([l,v,t])=>`<div><span>${esc(l)}</span><b><i style="width:${round(clamp(v,0,1)*100)}%"></i></b><em>${esc(t||'')}</em></div>`).join('')}</div>`:'<div></div>';
  const card=cur?`<div class="ldCard"><div class="ldTape"></div>${this.pic(cur,true)}<div class="ldTxt"><h3>${esc(cur.name)}</h3>${cur.have?`<p class="ldHave">${esc(cur.have)}</p>`:''}<p>${esc(cur.info||'')}</p></div>${stats}
    <div class="ldBuy"><span class="ldPrice">${cur.gain?'+'+fmt(cur.gain):cur.price?fmt(cur.price):''}</span>${cur.buy?`<button class="btn sk pri" id="ldBuy" ${cur.off||(cur.price||0)>Game.money?'disabled':''}>${esc(cur.btn||'Kaufen')}</button>`:''}
    ${cur.off?`<p class="ldOff">${esc(cur.off)}</p>`:(cur.price||0)>Game.money?'<p class="ldOff">Reicht nicht.</p>':''}</div></div>`:'';
  /* leichte, feste Schräglage je Ware, damit es nicht wie ein Raster aussieht */
  const slot=(x,j)=>{const i=this.page*per+j,[sx,sy]=S[j],r=((i*37+k.length*11)%9-4)*.9;
   return`<button class="ldSlot${i===this.sel?' on':''}${x.off?' off':''}" data-i="${i}" title="${esc(x.name)}" style="left:${sx}%;top:${sy}%;--r:${r}deg">${this.pic(x)}<span class="ldTag">${tag(x)}</span></button>`};
  const html=`<div class="ldStage" style="--bg:url('${esc(this.img('innen_'+k))}')">
   <div class="ldScene"><div class="ldWall">${vis.map(slot).join('')}${hd?`<img class="ldHand" src="${hd.url}" alt="" draggable="false" style="--tx:${(hd.tx*100).toFixed(1)}%;--ty:${(hd.ty*100).toFixed(1)}%;${this._ht?`transform:${this._ht}`:'opacity:0'}">`:''}</div></div>
   <div class="ldSign">${esc(LADEN_SCHILD[k]||SHOPS[k].name)}</div>
   <div class="ldSay"><b>${esc(w.wer||'')}</b>${esc(cfg.say||w.spruch||'')}</div>
   ${cfg.tabs.length>1?`<div class="ldTabs">${cfg.tabs.map((t,i)=>`<button class="ldTab${i===this.tab?' on':''}" data-t="${i}">${esc(t.t)}</button>`).join('')}</div>`:''}
   ${pages>1?`<div class="ldPgs"><button class="ldPg" data-p="-1" aria-label="zurück">‹</button><button class="ldPg" data-p="1" aria-label="weiter">›</button></div>`:''}
   ${card}<div class="ldMsg"></div></div>
  <div class="ldBar"><span class="ldCash">Kasse ${fmt(Game.money)}${cfg.sub?` · ${esc(cfg.sub)}`:''}</span><span class="ldBtns"></span></div>`;
  this.el.innerHTML=html;
  const row=this.el.querySelector('.ldBtns');
  for(const b of[...(cfg.buttons||[]),{t:'Tschüss',pri:true,fn:()=>this.close()}]){const e=document.createElement('button');e.className='btn sk'+(b.pri?' pri':'');e.textContent=b.t;e.onclick=()=>{Snd.init();b.fn()};row.appendChild(e)}
  const fine=matchMedia('(hover:hover)').matches;
  this.el.querySelectorAll('.ldSlot').forEach(b=>{const i=+b.dataset.i;b.onclick=()=>{if(i===this.sel)this.buy();else{this.sel=i;this.render()}};
   if(fine)b.onmouseenter=()=>{if(i!==this.sel){this.sel=i;this.render()}}});
  this.el.querySelectorAll('.ldTab').forEach(b=>b.onclick=()=>{this.tab=+b.dataset.t;this.sel=0;this.page=0;this.render()});
  this.el.querySelectorAll('.ldPg').forEach(b=>b.onclick=()=>{this.page=(this.page+ +b.dataset.p+pages)%pages;this.sel=this.page*per;this.render()});
  const bb=this.el.querySelector('#ldBuy');if(bb)bb.onclick=()=>this.buy();
  const hi=this.el.querySelector('.ldHand');if(hi){if(hi.complete)this.aim();else hi.onload=()=>this.aim()}
  /* Hand-Bild kommt erst, wenn die Ego-Hände geladen sind: dann einmal nachziehen */
  if(!hd&&!this._wait){this._wait=setTimeout(()=>{this._wait=0;if(this.el&&!this.el.hidden&&this.hand())this.render()},400)}},

 /* ---------- die einzelnen Läden ---------- */
 shop(s){const k=s.s;if(!this.has(k))return false;
  const f=this['b_'+k];if(!f)return false;const b=f.call(this,s);if(!b)return true;this.open(s,b);return true},
 wStats(w){if(w.melee)return[['Schaden',w.dmg/32,w.dmg+''],['Tempo',1-w.rate/.7],['Reichweite',(w.range||.8)/1.1]];
  if(w.thrown)return[['Schaden',w.thrown==='granate'?1:.75],['Wurfweite',.55],['Menge',min(1,w.ammo/10),w.ammo+' Stück']];
  const dmg=w.flame?.5:w.rocket?1:w.bolt?.6:(w.dmg*(w.pellets||1))/80;
  return[['Schaden',dmg],['Feuertempo',1-min(1,w.rate/1.4)],['Reichweite',min(1,(w.speed||20)*(w.life||.6)/32)],['Munition',min(1,w.ammo/160),w.ammo+' Schuss']]},
 b_waffen(s){return()=>{const W=(k,info)=>{const w=WEAPONS[k],own=Game.inv[k]>0;return{name:w.name,img:this.weap(k),price:own&&!w.melee?w.muni:w.price,info:info||(w.melee?'Nahkampf. Bleibt für immer.':w.thrown?'Zum Werfen.':'Schusswaffe mit Munition.'),
    have:own?(w.melee?'Hast du schon.':`Hast du: ${Game.inv[k]} ${w.thrown?'Stück':'Schuss'}`):'',stats:this.wStats(w),btn:own&&!w.melee?'Munition kaufen':'Kaufen',off:own&&w.melee?'Hast du schon.':'',
    buy:()=>{if(Net.client)Net.act('b',k);Game.inv[k]=w.melee?1:(Game.inv[k]||0)+w.ammo;Game.wp=k}}};
   const X=(id,name,img,p,info,fn,have)=>({name,img:this.img('ware_'+img),price:p,info,have,buy:()=>{if(Net.client)Net.act('b',id);fn()}});
   const ware=WARE_ORDER.map(k=>{const w=WARE[k],di=typeof DROGEN_SRC!=='undefined'&&DROGEN_SRC[k];return{name:w.name,img:di||this.img('ware_tuete'),tint:di?null:w.col,price:w.buy,info:`${w.info}. ${KONSUM_WIE[w.how]}. Preis je ${w.unit}, auf der Straße um ${fmt(w.street)}.`,have:Game.ware[k]?`Hast du: ${Game.ware[k]}`:'',
    buy:()=>{if(Net.client)Net.act('b','w_'+k);Game.ware[k]=(Game.ware[k]||0)+1}}});
   return{tabs:[{t:'Nahkampf',items:['messer','schlagring','baseball','machete'].map(k=>W(k))},
    {t:'Knarren',items:['pistole','revolver','mp','abgesaegt','flinte','kalasch','sniper'].map(k=>W(k))},
    {t:'Schweres',items:['tinte','granate','flamme','rakete','blitz'].map(k=>W(k))},
    {t:'Kram',items:[X('armor','Bomberjacke','jacke',PREIS.jacke,'Volle Jacke: fängt Treffer ab.',()=>{Game.player.armor=100},Game.player.armor>0?`Jacke: ${round(Game.player.armor)} %`:''),
     X('heal','Pflaster','pflaster',PREIS.verband,'Wieder ganz gesund.',()=>{Game.player.hp=100}),
     X('dose','Sprühdosen','dose',PREIS.dosen,'Volle Farbe für die Wand.',()=>{Game.paint=100}),
     X('zettel','Kautionsschein','kaution',PREIS.kaution,'Hält dich einer fest, kommst du damit frei.',()=>{Game.zettel++},Game.zettel?`Hast du: ${Game.zettel}`:'')]},
    {t:'Ware',items:ware}],
   buttons:!Net.client?[{t:'Großes Ding',fn:()=>{this.close();Heist.menu()}}]:[]}}},
 b_bude(s){return()=>{const idx=(s.n|0)%ZEITUNGEN.length,have=Game.papers.includes(idx);
   const I=(id,name,img,p,info,fn,extra)=>Object.assign({name,img:this.img('ware_'+img),price:p,info,buy:()=>{fn();return false}},extra||{});
   return{sub:`Zeitungen ${Game.papers.length}/10`,tabs:[{t:'Kiosk',items:[
    I('kippe','Schachtel Kippen','kippe',PREIS.kippen,'Puste füllt sich doppelt so schnell, dazu 5 Kippen zum Ziehen (K halten).',()=>{Game.kippe=120;Game.stam=1;for(let i=0;i<5;i++)Game.rolled.push({kind:'kippe',ware:null,q:.6,drags:4});Game.say('Eine geraucht, 5 eingesteckt. K halten zum Ziehen.')}),
    I('dreh','Tabak und Blättchen','dreh',PREIS.dreh,'5× Drehzeug: selbst drehen mit K.',()=>{Game.dreh=(Game.dreh||0)+5},{have:Game.dreh?`Hast du: ${Game.dreh}`:''}),
    I('schnaps','Flachmann','flachmann',PREIS.flachmann,'30 Gesundheit und wieder Luft.',()=>{Game.player.hp=min(100,Game.player.hp+30);Game.stam=1;Game.say('Brennt. Hilft.')}),
    I('dose','Sprühdosen','dose',PREIS.dosen,'Farbe für die Wand.',()=>{Game.paint=min(100,Game.paint+60);Snd.play('rattle')}),
    I('zeitung',ZEITUNGEN[idx],'zeitung',PREIS.zeitung,have?'Hast du schon.':'Sammelstück '+(Game.papers.length+1)+' von 10.',()=>{Game.buyPaper(idx)},{off:have?'Hast du schon.':''})]}],
    buttons:[...(!Net.client&&!Jobs.job&&!Game.car?[{t:'Kurier-Job',fn:()=>{this.close();Jobs.startKurier(s)}}]:[]),...(Game.isArmed()&&!Net.client?[{t:'Überfallen',fn:()=>{this.close();Street.startRob(s,PREIS.ueberfall.kiosk)}}]:[])]}}},
 b_kopier(s){if(Net.on){if(Net.host){Tausch.dlg();return null}Game.say('Beim Zusammenspielen wird nicht gespeichert.');return null}
  return()=>({sub:`Tauschwert ${TT.value?TT.value():0}`,tabs:[{t:'Tapes',items:[
   {name:'Aufnehmen',img:this.img('ware_kassette'),price:PREIS.aufnehmen,btn:'Aufnehmen',info:'Nimmt deinen Stand aufs Tape. Die Seite wird abgerissen. Erledigte Aufträge und eroberte Blöcke speichern auch von selbst.',
    buy:()=>{setTimeout(()=>Tear.rip(()=>{Game.tears=(Game.tears||0)+1;Game.autosave();Tear.stubs();Game.say('Gespeichert. Seite abgerissen.')}),60);return true}},
   {name:'Tauschbörse',img:this.img('ware_platten'),tagT:'tauschen',btn:'Zur Tauschbörse',info:'Kassetten, Platten und CDs gegen Radio, Dosen, Lacke, Felgen und Klamotten.',buy:()=>{setTimeout(()=>Tausch.dlg(),60);return true}}]}]})},
 b_klinik(s){return()=>({tabs:[{t:'Praxis',items:[{name:'Behandlung',img:this.img('ware_arzttasche'),price:PREIS.praxis,btn:'Behandeln',info:'Komplett zusammenflicken.',have:`Gesundheit: ${round(Game.player.hp)} %`,
   off:Game.player.hp>=100?'Dir fehlt nichts.':'',done:'Wird schon wieder.',buy:()=>{Game.player.hp=100;Snd.play('pick');if(Net.client)Net.act('b','klinik')}}]}]})},
 b_wache(s){return()=>({tabs:[{t:'Wache',items:[{name:'Dein Steckbrief',img:this.img('ware_kaution'),info:Game.wanted?`Fahndung: ${Game.wanted} ✗. Hier landest du, wenn sie dich einbuchten.`:'Nichts gegen dich. Noch nicht. Hier landest du, wenn sie dich einbuchten.',
   have:Game.zettel?`Kautionsscheine: ${Game.zettel}`:'Kein Kautionsschein dabei.',tagT:'ansehen'}]}]})},
 /* Läden fürs Auto: Lackierer, Schrottpresse, Bastler. Zu Fuß nur ansehen. */
 carHere(s){const c=Game.car;return c&&Game.seat!=='pass'&&dist(s,c)<1.6?c:null},
 b_lack(s){return()=>{const c=this.carHere(s);return{tabs:[{t:'Lack',items:[{name:'Neu lackieren',img:this.img('ware_farbe'),price:PREIS.lack,btn:'Lackieren',
   info:'Neue Farbe, repariert, Fahndung weg.'+(Tausch.lackAny&&Tausch.lackAny()?' Lacke, Muster und Felgen aus der Tauschbörse stehen zur Wahl.':''),off:c?'':'Fahr mit dem Auto aufs Feld vor dem Laden.',
   buy:()=>{Game.money+=PREIS.lack;setTimeout(()=>Game.lackDo(c),60);return true}}]}]}}},
 b_presse(s){return()=>{const c=this.carHere(s),v=c?round(c.d.val*(c.hp/c.maxhp)):0;return{tabs:[{t:'Presse',items:[{name:c?c.d.name+' pressen':'Auto pressen',img:this.img('ware_wuerfel'),gain:v,btn:'Pressen',
   info:c?`Bringt ${fmt(v)} je nach Zustand.${c.gid!==undefined?' Das ist dein eigenes Auto aus der Garage.':''}`:'Bring ein Auto her und stell dich aufs Feld.',off:!c?'Fahr mit dem Auto aufs Feld vor dem Laden.':c.type==='panzer'?'Der Panzer passt nicht in die Presse.':'',
   buy:()=>{setTimeout(()=>Game.presseDo(c),60);return true}}]}]}}},
 b_bombe(s){return()=>{const c=this.carHere(s);return{tabs:[{t:'Bastelkram',items:[{name:'Autobombe',img:this.img('ware_bombe'),price:PREIS.autobombe,btn:'Einbauen',
   info:'Beim nächsten Aussteigen läuft sie 4 Sekunden.',off:!c?'Fahr mit dem Auto aufs Feld vor dem Laden.':c.bomb?'Ist schon eine drin.':'',
   buy:()=>{c.bomb=true;Snd.play('tag');Game.say('Autobombe drin. Beim nächsten Aussteigen läuft sie 4 Sekunden.');return true}}]}]}}},
 /* Werkstatt (V56): Tuning in Stufen am Auto auf dem Feld, Reparatur. Eigene Autos aus der Garage behalten das Tuning. */
 b_tuner(s){if(Net.client){Game.say('Tunen geht nur beim Gastgeber.');return null}return()=>{const c=this.carHere(s),t=c&&c.tune||{};const off=!c?'Fahr mit dem Auto aufs Feld vor der Werkstatt.':'';
   const tabs=TUNING_ORDER.map(k=>{const T=TUNING[k],have=t[k]|0;return{t:T.name,items:T.stufen.map(([name,img,info],i)=>{const n=i+1,done=have>=n,next=have===n-1,nitroHas=k==='nitro'&&c&&CARS[c.type].nitro;
    return{name,img:this.img('ware_'+img),price:done||nitroHas?0:Tuning.price(k,n),tagT:done?'drin':nitroHas?'ab Werk':'',info:info+(c&&c.gid===undefined?' Nur in diesem Auto – klaust du ein neues, ist es weg. Eigene Autos (Autohaus) behalten alles.':''),
     have:c?`${CARS[c.type].name}: Stufe ${have} von ${T.stufen.length}`:'',btn:'Einbauen',off:off||(done?'Ist schon drin.':nitroHas?'Hat das Auto schon ab Werk.':!next?`Erst Stufe ${have+1}.`:''),
     stats:c?[['Spitze',c.d.top/3.4,round(c.d.top*10)+''],['Zug',c.d.acc/18],['Bremse',c.d.brake/26],['Grip',c.d.grip/10],['Schutz',min(1,c.maxhp/300)]]:null,
     buy:()=>{const nt=Object.assign({},c.tune||{});nt[k]=n;Tuning.apply(c,nt);if(c.gid!==undefined&&Game.garage[c.gid])Game.garage[c.gid].tune=Tuning.clean(nt);Snd.play('tag');Fx.confetti(c.x,c.y,8);Game.autosave();return false}}})}});
   const rep=c?Tuning.repair(c):0;tabs.push({t:'Reparatur',items:[{name:'Ausbeulen und Schweißen',img:this.img('ware_bremse'),price:rep,btn:'Reparieren',info:'Bringt das Auto wieder auf volle Gesundheit. Preis nach Schaden.',have:c?`Zustand: ${round(c.hp/c.maxhp*100)} %`:'',off:off||(c&&c.hp>=c.maxhp-.5?'Da ist nichts kaputt.':''),
    buy:()=>{c.hp=c.maxhp;c.burn=0;Snd.play('pick');Hud.dirty=true;return false}}]});
   return{sub:c&&Tuning.any(c.tune)?'getunt: '+TUNING_ORDER.filter(k=>t[k]).map(k=>TUNING[k].name+' '+t[k]).join(', '):'',tabs}}},
 /* Baumarkt (V56): Werkzeug fürs Vorbereiten von Jobs und Heists */
 b_baumarkt(s){return()=>({tabs:[{t:'Werkzeug',items:WERKZEUG_ORDER.map(k=>{const W=WERKZEUG[k],n=Werkzeug.get()[k]|0,perm=!W.n;return{name:W.name,img:this.img('ware_'+k),price:PREIS.baumarkt[k],info:W.info,
   have:n?(perm?'Hast du schon.':`Hast du: ${n}`):'',off:perm&&n?'Hast du schon.':'',btn:W.n?`${W.n} Stück kaufen`:'Kaufen',buy:()=>{if(Net.client)Net.act('b','wz_'+k);Werkzeug.add(k);return false}}})}]})},
 b_autos(s){if(Net.client){Game.say('Autos kaufen geht nur beim Gastgeber.');return null}Garage.sync();
  return()=>{const G=Game.garage=Game.garage||[];
   const buy=AUTOS.map(([k,p])=>{const d=CARS[k];return{name:d.name,img:this.car(k),car:true,price:p,info:(d.nitro?'Mit Nitro. ':'')+'Gehört dir, steht vor dem Laden, verschwindet nicht.',
    have:G.some(e=>e.type===k)?'Hast du schon einen.':'',stats:[['Spitze',d.top/3.4,round(d.top*10)+''],['Schutz',min(1,d.hp/300)],['Nitro',d.nitro?1:0,d.nitro?'ja':'nein']],off:G.length>=12?'Garage voll (12).':'',
    buy:()=>{G.push({type:k,color:d.color||pick(CARPAL),broken:false});setTimeout(()=>{Garage.spawnAt(s,G.length-1);Hud.banner(d.name.toUpperCase(),'Gehört dir. Steht vor dem Laden.');Game.autosave()},60);return true}}});
   const own=G.map((e,i)=>{const c=Garage.out[i],here=c&&!c.dead,f=Garage.fix(e);return{name:CARS[e.type].name,img:this.car(e.type),car:true,price:e.broken?f:0,tagT:e.broken?'':'holen',btn:e.broken?'Reparieren und holen':'Holen',
    info:e.broken?'Kaputt. Wird repariert und vor den Laden gestellt.':here?'Steht irgendwo in der Stadt. Holen stellt es vor den Laden.':'In der Garage.',
    buy:()=>{if(e.broken)e.broken=false;setTimeout(()=>{if(Garage.spawnAt(s,i))Game.say(`${CARS[e.type].name} steht vor dem Laden.`)},60);return true}}});
   return{sub:`Garage ${G.length}/12`,tabs:[{t:'Kaufen',items:buy},...(own.length?[{t:'Deine Garage',items:own}]:[])]}}}};
