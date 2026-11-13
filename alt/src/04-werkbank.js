/* Winziges Werkzeug zum Entwickeln (ersetzt das abgeschaltete Dev-Menü, 10.11.): F8 öffnet eine Liste.
   Nur was zum Prüfen nötig ist – springen, Uhrzeit, Auto, und zwei Sichtbarmacher für die Kollision. */
const Werkbank={offen:false,el:null,kol:false,
 orte(){const L=World.L,o=[];if(!L)return o;
  for(const q of L.obj||[])if(q.k==='shop')o.push([q.s,q.x,q.y]);
  o.push(['Start',L.spawn.x|0,L.spawn.y|0],['Mitte',L.w>>1,L.h>>1]);return o},
 bau(){const d=document.createElement('div');d.id='wbk';d.style.cssText='position:fixed;left:8px;top:8px;z-index:9999;background:#fffdf5;border:2px solid #222;border-radius:6px;padding:8px 10px;font:12px/1.5 monospace;max-height:86vh;overflow:auto;box-shadow:3px 3px 0 rgba(0,0,0,.3)';
  const k=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='display:block;width:100%;text-align:left;margin:1px 0;padding:2px 6px;border:1px solid #bbb;background:#fff;cursor:pointer;font:inherit';b.onclick=e=>{e.stopPropagation();f()};d.appendChild(b);return b};
  const t=x=>{const h=document.createElement('div');h.textContent=x;h.style.cssText='margin:6px 0 2px;font-weight:bold';d.appendChild(h)};
  t('Springen');for(const[n,x,y]of this.orte())k(`${n}  ${x},${y}`,()=>{const P=Game.player;P.x=x+.5;P.y=y+.5;P.vx=P.vy=0;if(Game.car){Game.car.x=P.x;Game.car.y=P.y}Render.snap()});
  t('Uhrzeit');for(const h of [8,13,19,23])k(`${h}:00`,()=>{Game.clock=h});
  /* V58: Blick wie GTA 2 zum Ausprobieren – Kamerahöhe und Stockwerkshöhe live verstellen */
  t('Blick (3D-Häuser)');const st=document.createElement('div');d.appendChild(st);
  const zeig=()=>{st.textContent=`Kamera ${Stadt3D.D} Felder · Stockwerk ${Stadt3D.F.toFixed(2)}`};zeig();
  for(const D of[9,13,16,19,28])k(`Kamera ${D} Felder hoch`,()=>{Stadt3D.D=D;zeig()});
  k('Stockwerke niedriger',()=>{Stadt3D.F=max(.5,+(Stadt3D.F-.15).toFixed(2));zeig()});
  k('Stockwerke höher',()=>{Stadt3D.F=min(1.6,+(Stadt3D.F+.15).toFixed(2));zeig()});
  k('3D-Häuser aus/an',()=>{Stadt3D.an=!Stadt3D.an});
  k('Baukasten-Probe neu/alt',()=>{FPFAS.probe=!FPFAS.probe;if(FP.ok&&FP.gl)FP.refreshAtlas();else{FPA.day=null;FPA.build()}});
  t('Welt');
  k('Auto herzaubern',()=>{const P=Game.player,c=spawnCar(P.x+1.5,P.y,0);if(c){c.locked=false}});
  k('Kollision zeigen (aus/an)',()=>{this.kol=!this.kol});
  k('Heilen + Jacke',()=>{Game.hp=100;Game.armor=100});
  k('Schließen',()=>this.zu());
  document.body.appendChild(d);this.el=d},
 auf(){if(this.offen)return;this.offen=true;this.bau()},
 zu(){this.offen=false;if(this.el)this.el.remove();this.el=null},
 /* rote Lasur über alles, was fest ist – die Wahrheit, gegen die man läuft */
 draw(g,px,py,z,v){if(!this.kol||!World.L||!World.L.kiez)return;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=.34;g.fillStyle='#ff0030';
  const H=World.L.kiez.haus;
  for(const h of H){if(h.bb[2]<v.cx-v.hw||h.bb[0]>v.cx+v.hw||h.bb[3]<v.cy-v.hh||h.bb[1]>v.cy+v.hh)continue;
   g.beginPath();h.p.forEach((q,i)=>{const X=px(q[0],0),Y=py(q[1],0);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fill()}
  g.globalAlpha=1}};
addEventListener('keydown',e=>{if(e.code==='F8'){e.preventDefault();Werkbank.offen?Werkbank.zu():Werkbank.auf()}});
