'use strict';
/* Sicherheitsnetz (V52): eine leere Zeichenfläche (Breite oder Höhe 0, z. B. wenn das Fenster kurz auf null schrumpft
   oder ein Bild noch nicht geladen ist) wird still übersprungen statt das Spiel abstürzen zu lassen. */
if(typeof CanvasRenderingContext2D!=='undefined'){const di=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(s,...a){if(s&&s.width===0&&(s instanceof HTMLCanvasElement||s instanceof HTMLImageElement))return;if(s&&s.height===0&&s instanceof HTMLCanvasElement)return;return di.call(this,s,...a)}}
/* THE BLOCK – Stadt auf Karopapier. Kern: Helfer, Eingabe, Konstanten. */
const PI=Math.PI,TAU=PI*2;
const {abs,sin,cos,atan2,hypot,min,max,floor,ceil,round,sqrt,exp,sign,random}=Math;
/* Bilder laden: eingebettet (data:) oder als eigene Datei neben der Seite (Web-Fassung). Bei http(s) mit crossOrigin, damit Zeichenflächen lesbar bleiben (sonst lieber gar kein Bild als ein gesperrtes) */
const imgLoad=(i,src)=>{if(src&&!/^data:/.test(src)&&/^https?:$/.test(location.protocol))i.crossOrigin='anonymous';i.src=src;return i};
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a);
const irnd=(a,b)=>floor(rnd(a,b+1));
const pick=a=>a[floor(random()*a.length)];
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const $=s=>document.querySelector(s);
const REDUCED=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Weiches Rauschen: daraus entstehen durchgehende Pfade quer durchs Gruen */
const hsh=(a,b)=>{let t=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B)^Math.imul((b|0)^0xC2B2AE35,0x27D4EB2F);t^=t>>>15;t=Math.imul(t,0x2545F491);return((t>>>0)/4294967296)*2-1};
function pnoise(x,y){const xi=floor(x),yi=floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=hsh(xi,yi),b=hsh(xi+1,yi),c=hsh(xi,yi+1),d=hsh(xi+1,yi+1);
 return (a+(b-a)*u)+((c+(d-c)*u)-(a+(b-a)*u))*v}
const isPath=(x,y)=>abs(pnoise(x*.16+11.3,y*.16+4.7))<.06;
function RNG(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* Tontraeger sind seit V18 Sammelzeug (TT in 69-kohle.js); die Werte bleiben fuer alte Stellen */
const TAPEV=20,LPV=TAPEV*5,CDV=TAPEV*25;
const money3=v=>{let t=max(0,round(v/TAPEV));const cd=floor(t/25);t-=cd*25;const lp=floor(t/5);return{cd,lp,ta:t-lp*5}};
/* Seit V18: Bezahlt wird in Kohle (¤ wird im HTML und auf der Leinwand zum gezeichneten Buendel, siehe Kohle in 69-kohle.js) */
const fmt=n=>'¤'+fmtPlain(n);
/* Beträge in D-Mark: ganze Mark ohne Komma, sonst mit Pfennig (4,80) */
const fmtPlain=n=>{n=Math.round(n*100)/100;const neg=n<0;n=Math.abs(n);const m=Math.floor(n+1e-9),pf=Math.round((n-m)*100),s=m.toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');return(neg?'-':'')+s+(pf?','+String(pf).padStart(2,'0'):'')};

/* Teams */
const KULI=0,FILZ=1,LEUCHT=2,CREW=3,COP=4,NONE=-1;
/* --- Farbtheme: die Oberfläche nimmt die Farbe der eigenen Crew an --- */
const THEME_DEF={crew:'#8f2ee8',note:'#ffe14f',grid:'#b7d2ea',desk:'#2f3f5c',paper:'#fdfcf4',ink:'#22222a',rot:'#e81f18'};
/* Je Crew ein eigener Grundton: Schreibtisch, Karo und Textmarker ziehen mit */
const THEME_GANG=[
 {crew:'#0f6ae0',note:'#ffe14f',grid:'#a8cdf2',desk:'#1d3356',paper:'#fbfcff'},
 {crew:'#0b9b4c',note:'#eaf24f',grid:'#a8e2c0',desk:'#17402c',paper:'#fbfff9'},
 {crew:'#ff8400',note:'#ffd24f',grid:'#f2d2a8',desk:'#4a2a14',paper:'#fffcf3'},
 {crew:'#8f2ee8',note:'#ffe14f',grid:'#b7d2ea',desk:'#2f3f5c',paper:'#fdfcf4'}];
const Theme={cur:{...THEME_DEF},team:3,custom:{},
 /* team: 0..3, danach wirken die eigenen Änderungen aus dem Dev-Menü */
 apply(team){
  if(team!==undefined&&team!==null)this.team=team;
  const base=THEME_GANG[this.team]||THEME_GANG[3];
  this.cur={...THEME_DEF,...base,...this.custom};
  const r=document.documentElement.style;
  for(const k of Object.keys(THEME_DEF))r.setProperty('--'+k,this.cur[k]);
  if(typeof Hud!=='undefined'&&Hud)Hud.dirty=true;
  return this.cur},
 set(key,val){this.custom[key]=val;this.apply()},
 clear(){this.custom={};this.apply()},
 color(){return this.cur.crew}};
const GANGS=[
 {id:KULI,name:'Uptown Kings',short:'Kings',color:'#0f6ae0',dark:'#0b4694',tint:'#b4d7fc',boss:'MC Beton',radio:1,car:'kuli',tag:'KINGS'},
 {id:FILZ,name:'Yard Dogs',short:'Dogs',color:'#0b9b4c',dark:'#07632f',tint:'#aaeec4',boss:'DJ Moos',radio:2,car:'filz',tag:'DOGS'},
 {id:LEUCHT,name:'Hafen Bombers',short:'Bombers',color:'#ff8400',dark:'#b55a00',tint:'#ffd9a2',boss:'Lady Fatcap',radio:0,car:'leucht',tag:'BOMB'},
 {id:CREW,name:'Deine Crew',short:'Crew',color:'#8f2ee8',dark:'#58169f',tint:'#dcc2fb',boss:'',radio:3,car:'crew',tag:'CREW'}
];
const COPRED='#e81f18',INK='#22222a',GRAPHITE='#5e6168',PAPER='#fdfbf1',GRID='#8fbce6',KARO_HELL='#e4eaee';
const RIVAL=[FILZ,LEUCHT,KULI]; /* wen man hasst */

/* Eingabe */
const Input={keys:Object.create(null),hit:Object.create(null),mx:0,my:0,mdown:false,mhit:false,mouseAge:99,wheel:0,
 stick:{on:false,x:0,y:0},tfire:false,tbrake:false,touch:false,
 down(...c){return c.some(k=>this.keys[k])},
 took(...c){for(const k of c)if(this.hit[k]){this.hit[k]=false;return true}return false},
 flush(){this.hit=Object.create(null);this.mhit=false;this.wheel=0}};
addEventListener('keydown',e=>{
 if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
 if(!e.repeat)Input.hit[e.code]=true;Input.keys[e.code]=true});
addEventListener('keyup',e=>{Input.keys[e.code]=false});
addEventListener('blur',()=>{Input.keys=Object.create(null);Input.mdown=false;Input.mright=false;if(typeof Wheel!=='undefined'&&Wheel.on)Wheel.close(false)});
