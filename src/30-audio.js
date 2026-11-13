/* Ton: alles synthetisch. Effekte, Motor, Sirene und vier Radiosender. */
const Snd={ctx:null,on:true,station:-1,nextT:0,step:0,bar:0,
 init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=this.ctx=new AC();
   this.master=c.createGain();this.master.gain.value=.8;
   const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;this.master.connect(comp);comp.connect(c.destination);
   this.sfx=c.createGain();this.sfx.gain.value=.75;this.sfx.connect(this.master);
   this.radio=c.createGain();this.radio.gain.value=0;
   const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4800;
   this.radio.connect(hp);hp.connect(lp);lp.connect(this.master);
   const n=c.sampleRate*1.2|0,b=this.noise=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=random()*2-1;
   /* Motor */
   const eg=this.engG=c.createGain();eg.gain.value=0;const f=this.engF=c.createBiquadFilter();f.type='lowpass';f.frequency.value=500;
   const o1=this.eng1=c.createOscillator(),o2=this.eng2=c.createOscillator();o1.type='sawtooth';o2.type='square';o1.connect(f);o2.connect(f);f.connect(eg);eg.connect(this.sfx);o1.start();o2.start();
   /* Reifen */
   const sn=c.createBufferSource();sn.buffer=b;sn.loop=true;const sb=c.createBiquadFilter();sb.type='bandpass';sb.frequency.value=1500;sb.Q.value=7;const sg=this.scrG=c.createGain();sg.gain.value=0;sn.connect(sb);sb.connect(sg);sg.connect(this.sfx);sn.start();
   /* Sirene */
   const so=this.sirO=c.createOscillator();so.type='triangle';const sq=this.sirG=c.createGain();sq.gain.value=0;so.connect(sq);sq.connect(this.sfx);so.start();
   setInterval(()=>this.tick(),60)}catch(e){this.ctx=null}},
 toggle(){this.on=!this.on;if(this.master)this.master.gain.value=this.on?.8:0;return this.on},
 tone(type,f0,f1,t,vol,dest,start){const c=this.ctx;if(!c||!this.on)return;const o=c.createOscillator(),g=c.createGain(),T0=start||c.currentTime;o.type=type;o.frequency.setValueAtTime(f0,T0);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(max(20,f1),T0+t);
  g.gain.setValueAtTime(vol,T0);g.gain.exponentialRampToValueAtTime(.0008,T0+t);o.connect(g);g.connect(dest||this.sfx);o.start(T0);o.stop(T0+t+.02)},
 hiss(t,vol,freq,q=1,type='lowpass',dest,start){const c=this.ctx;if(!c||!this.on)return;const s=c.createBufferSource();s.buffer=this.noise;s.loop=true;const T0=start||c.currentTime;const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=c.createGain();
  g.gain.setValueAtTime(vol,T0);g.gain.exponentialRampToValueAtTime(.0008,T0+t);s.connect(f);f.connect(g);g.connect(dest||this.sfx);s.start(T0,random());s.stop(T0+t+.02)},
 play(n,v=1){if(!this.ctx||!this.on)return;v=clamp(v,0,1.2);
  switch(n){
   case'shot':this.hiss(.09,.5*v,1800,1,'bandpass');this.tone('square',420,90,.07,.2*v);break;
   case'mp':this.hiss(.05,.35*v,2600,1,'bandpass');this.tone('square',300,120,.04,.12*v);break;
   case'flinte':this.hiss(.18,.7*v,900);this.tone('sawtooth',160,50,.14,.3*v);break;
   case'blitz':this.tone('sawtooth',1800,120,.18,.2*v);this.hiss(.16,.2*v,5000,1,'highpass');break;
   case'flamme':this.hiss(.12,.12*v,700);break;
   case'rakete':this.hiss(.4,.3*v,600);this.tone('sawtooth',200,600,.3,.1*v);break;
   case'boom':this.hiss(.9,1*v,420);this.tone('sine',110,28,.7,.8*v);break;
   case'crash':this.hiss(.16,.55*v,1200,.8);this.tone('square',170,60,.1,.2*v);break;
   case'punch':this.hiss(.05,.3*v,700);this.tone('sine',160,70,.08,.35*v);break;
   case'splat':this.hiss(.09,.25*v,500);this.tone('sine',220,60,.12,.25*v);break;
   case'pick':this.tone('triangle',660,660,.08,.25*v);this.tone('triangle',990,990,.16,.2*v,0,this.ctx.currentTime+.07);break;
   case'glass':for(let i=0;i<5;i++)this.tone('triangle',2400+random()*2600,1800+random()*1500,.05+random()*.12,.11*v,0,this.ctx.currentTime+i*.025+random()*.03);this.hiss(.12,.35*v,5200,1.5,'highpass');break;
   case'swing':this.hiss(.12,.22*v,900,1.2,'bandpass');break;
   case'rip':for(let i=0;i<7;i++)this.hiss(.05+random()*.05,(.3+random()*.25)*v,1400+i*420+random()*600,2.2,'bandpass',undefined,this.ctx.currentTime+i*.045+random()*.02);break;
   case'cash':[880,1175,1480].forEach((f,i)=>this.tone('triangle',f,f,.14,.2*v,0,this.ctx.currentTime+i*.06));break;
   case'door':this.hiss(.05,.2*v,900);this.tone('square',110,70,.05,.16*v);break;
   case'horn':this.tone('square',392,392,.3,.14*v);this.tone('square',311,311,.3,.14*v);break;
   case'phone':for(let i=0;i<2;i++){const t=this.ctx.currentTime+i*.17;this.tone('square',1300,1300,.13,.09*v,0,t);this.tone('square',1040,1040,.13,.07*v,0,t)}break;
   case'mission':[523,659,784,1046].forEach((f,i)=>this.tone('triangle',f,f,.22,.24*v,0,this.ctx.currentTime+i*.1));break;
   case'fail':[392,330,262].forEach((f,i)=>this.tone('sawtooth',f,f*.97,.26,.16*v,0,this.ctx.currentTime+i*.17));break;
   case'shift':this.tone('sawtooth',170,90,.09,.12*v);this.hiss(.06,.1*v,1600);break;
   case'turbo':this.hiss(.5,.3*v,2600,.7,'bandpass');this.tone('sawtooth',260,720,.42,.1*v);break;
   case'whoosh':this.hiss(.22,.26*v,1500,1.4,'bandpass');break;
   case'tag':this.hiss(.5,.3*v,4400,1,'highpass');break;
   case'rattle':for(let i=0;i<4;i++)this.tone('square',2600+random()*600,2300,.025,.08*v,0,this.ctx.currentTime+i*.075);break;
   case'splash':this.hiss(.5,.5*v,1300);break;
   case'alarm':for(let i=0;i<3;i++)this.tone('square',880,660,.16,.14*v,0,this.ctx.currentTime+i*.2);break;
  }},
 setEngine(on,rpm,thr,pitch=1){if(!this.ctx)return;const c=this.ctx.currentTime;const f=(44+rpm*74+thr*8)*pitch;this.eng1.frequency.setTargetAtTime(f,c,.035);this.eng2.frequency.setTargetAtTime(f*.5,c,.035);this.engF.frequency.setTargetAtTime(280+rpm*900+thr*420,c,.05);this.engG.gain.setTargetAtTime(on&&this.on?.075+.06*thr:0,c,.06)},
 setScreech(v){if(this.ctx)this.scrG.gain.setTargetAtTime(this.on?clamp(v,0,.16):0,this.ctx.currentTime,.05)},
 setSiren(v,t){if(!this.ctx)return;const c=this.ctx.currentTime;this.sirG.gain.setTargetAtTime(this.on?clamp(v,0,.05):0,c,.1);this.sirO.frequency.setTargetAtTime(((t*1.6|0)%2)?660:880,c,.06)},
 spray(on){if(!this.ctx)return;if(!this.spG){const c=this.ctx,sn=c.createBufferSource();sn.buffer=this.noise;sn.loop=true;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=3200;const g=this.spG=c.createGain();g.gain.value=0;sn.connect(f);f.connect(g);g.connect(this.sfx);sn.start()}this.spG.gain.setTargetAtTime(on&&this.on?.11:0,this.ctx.currentTime,.03)},
 setStation(i){this.station=i;if(!this.ctx)return;this.radio.gain.setTargetAtTime(i>=0&&this.on?.42:0,this.ctx.currentTime,.05);if(i>=0){this.nextT=this.ctx.currentTime+.05;this.step=0}},
 tick(){const c=this.ctx;if(!c||this.station<0||!this.on)return;const st=STATIONS[this.station];const d=60/st.bpm/4;
  if(this.nextT<c.currentTime)this.nextT=c.currentTime+.02;
  while(this.nextT<c.currentTime+.18){st.step(this,this.step%16,(this.step/16|0)%st.loop,this.nextT,d);this.nextT+=d;this.step++}}
};
const midi=n=>440*2**((n-69)/12);
const kick=(S,t,v=.9)=>S.tone('sine',130,42,.17,v,S.radio,t);
const snare=(S,t,v=.5)=>{S.hiss(.13,v,2200,.7,'bandpass',S.radio,t);S.tone('triangle',230,160,.08,v*.5,S.radio,t)};
const hat=(S,t,v=.13)=>S.hiss(.035,v,7500,.7,'highpass',S.radio,t);
const STATIONS=[
 {name:'Boom Bap FM',sub:'Kopfnicker aus dem Keller',bpm:86,loop:4,step(S,s,b,t,d){
  const sw=s%2?d*.18:0;t+=sw;
  if([0,7,10].includes(s)||(b===3&&s===14))kick(S,t);if(s===4||s===12)snare(S,t);if(s%2===0)hat(S,t,s%4?.08:.13);
  const roots=[45,45,41,43];const r=roots[b];
  if([0,3,6,10,11].includes(s))S.tone('sawtooth',midi(r-12),midi(r-12),d*2,.26,S.radio,t);
  if(s===0||s===8){for(const n of[0,3,7,10])S.tone('triangle',midi(r+12+n),midi(r+12+n),d*3.5,.09,S.radio,t)}
  if(b%2&&s===14)S.tone('triangle',midi(r+24),midi(r+22),d*2,.07,S.radio,t);
  if(b===3&&s>=12&&s%2===0){S.hiss(.09,.2,s%4?2600:1500,5,'bandpass',S.radio,t)}}},
 {name:'Rave 94',sub:'Bässe bis die Boxen brechen',bpm:132,loop:4,step(S,s,b,t,d){
  if(s%4===0)kick(S,t,1);if(s%4===2)hat(S,t,.2);if(s===4||s===12)S.hiss(.1,.22,3000,.8,'bandpass',S.radio,t);
  const seq=[33,33,45,33,36,33,43,33,33,45,33,48,36,33,40,43],o=[0,0,3,-2][b],n=seq[s]+o;
  S.tone('sawtooth',midi(n+12),midi(n+12),d*.9,.14,S.radio,t);
  if(b===3&&s>=8)S.tone('square',midi(69+s%4*5),midi(69+s%4*5),d*.7,.05,S.radio,t)}},
 {name:'Yard Riddim',sub:'Reggae aus dem Stadtpark',bpm:76,loop:2,step(S,s,b,t,d){
  if(s===8)kick(S,t);if(s===8)snare(S,t,.3);if(s%2===0)hat(S,t,.06);
  const roots=b?[48,48,43,43]:[45,45,41,41],r=roots[s/4|0];
  if(s===2||s===6||s===10||s===14)for(const n of[0,4,7])S.tone('square',midi(r+12+n),midi(r+12+n),d*.9,.05,S.radio,t);
  if([0,3,4,8,11,12].includes(s))S.tone('sine',midi(r-12+[0,0,7,0,5,7][[0,3,4,8,11,12].indexOf(s)]),midi(r-12),d*1.8,.36,S.radio,t)}},
 {name:'Electro 83',sub:'Breakbeats für die Pappe',bpm:118,loop:4,step(S,s,b,t,d){
  if([0,6,10].includes(s)||(b%2&&s===14))kick(S,t,1);if(s===4||s===12)S.hiss(.09,.42,2600,.8,'bandpass',S.radio,t);if(s%2===0)hat(S,t,.1);if(s===7||s===15)S.tone('square',560,540,.05,.1,S.radio,t);
  const r=[40,40,43,38][b];if([0,3,6,8,11,14].includes(s))S.tone('square',midi(r-5+(s%8===6?12:0)),midi(r-5),d*1.7,.15,S.radio,t);
  if(s===0||s===8)for(const n of[12,15,19])S.tone('sawtooth',midi(r+12+n),midi(r+12+n),d*2.2,.035,S.radio,t);
  if(b===3&&s>=12)S.tone('sawtooth',midi(r+24+(s-12)*3),midi(r+24+(s-12)*3),d,.05,S.radio,t)}},
 /* Bonus-Sender aus der Tauschboerse (lock = Freischaltung); Namen sind Platzhalter */
 {name:'Dub Keller',sub:'Bonus-Sender aus der Tauschbörse',lock:'r_dub',bpm:70,loop:4,step(S,s,b,t,d){
  if(s===0||s===10)kick(S,t,.95);if(s===8)S.hiss(.16,.3,1800,.6,'bandpass',S.radio,t);if(s%4===2)hat(S,t,.07);
  const r=[38,38,43,41][b];if([0,3,6,11].includes(s))S.tone('sine',midi(r-12),midi(r-12),d*2.6,.42,S.radio,t);
  if(s%4===2)for(const n of[12,15,19])S.tone('square',midi(r+n),midi(r+n),d*.45,.035,S.radio,t);
  if(s%4===2&&b%2)for(const n of[12,15,19])S.tone('square',midi(r+n),midi(r+n),d*.4,.016,S.radio,t+d*3)}},
 {name:'Jungle 95',sub:'Bonus-Sender aus der Tauschbörse',lock:'r_jungle',bpm:164,loop:4,step(S,s,b,t,d){
  if(s===0||s===10||(b%2&&s===7))kick(S,t,1);if(s===4||s===12||(b===3&&s===14)||(b===1&&s===9))snare(S,t,.55);if(s%2===1)hat(S,t,.09);
  const r=[36,36,39,34][b];if(s===0||s===8)S.tone('sine',midi(r-12),midi(r-14),d*7,.5,S.radio,t);
  if(b%2===0&&s===2)for(const n of[0,3,7])S.tone('triangle',midi(r+24+n),midi(r+24+n),d*6,.04,S.radio,t)}}
];
