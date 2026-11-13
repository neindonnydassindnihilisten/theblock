/* Ampeln (V69, 11.11., Stufe 3 des Umbaus): Der Verkehr hält an roten Ampeln.
   Takt wie in GTA 2 (TrafficLights im Nachbau, Dauer dort in Spielticks 100/24/24/100/24/24/150/80):
   Nord-Süd grün, gelb, alles rot, Ost-West grün, gelb, alles rot, Fußgänger, alles rot. Bei uns in Sekunden (unsere Kreuzungen sind größer),
   die Fußgängerphase kürzer. Jede Kreuzung läuft um ein Stück versetzt, damit nicht die ganze Stadt gleichzeitig schaltet.
   Welche Kreuzung eine Ampel hat, steht in der Karte (Karte.netz.knoten[].ampel). Haltepunkt = letzter Spurknoten vor der Kreuzung.
   Aus mit ?ampelaus. */
const Ampel={an:!/[?&]ampelaus/.test(location.search),K:[],HP:[],DAUER:[6,1.5,1.3,6,1.5,1.3,4,1.2],
 init(L){this.K=[];this.HP=[];this.sum=this.DAUER.reduce((a,b)=>a+b,0);const N=Karte.netz&&Karte.netz.knoten,W=World.lanes;if(!N||!W||!W.map)return;
  if(!(L.kiez&&L.kiez.bahn))return;   /* nur in Der Block – der alte Kiez bleibt, wie er ist */
  this.K=N.filter(k=>k.ampel);for(const k of this.K)k.hp=[];
  for(const n of W.map.values()){const p=n.p,a=n.a;if(a===undefined)continue;
   for(const k of this.K){const dx=k.x-p.x,dy=k.y-p.y,d=hypot(dx,dy);if(d<k.w/2+.8||d>k.w/2+2.6)continue;if((dx*cos(a)+dy*sin(a))/d<.6)continue;
    n.hp={k,a:abs(cos(a))>abs(sin(a))?1:0,x:p.x,y:p.y,w:a};this.mastPlatz(L,n.hp);n.hp.dopp=k.hp.some(q=>hypot(q.mx-n.hp.mx,q.my-n.hp.my)<1.8);k.hp.push(n.hp);this.HP.push(n.hp);break}}},
 /* V75: Mast rechts der Zufahrt auf dem Gehweg, knapp vor der Haltelinie. Vom Haltepunkt (Mitte der Spur) nach rechts gehen,
    bis Gehweg kommt; dort 0,45 Felder hinter die Bordsteinkante. Kein Gehweg in Reichweite: wie bisher geschätzt. */
 mastPlatz(L,h){const rx=-sin(h.w),ry=cos(h.w),bx=h.x-cos(h.w)*.6,by=h.y-sin(h.w)*.6;
  for(let d=.5;d<9;d+=.25){const x=bx+rx*d,y=by+ry*d,t=L.get(floor(x),floor(y));
   if(t===T.WALK){h.mx=x+rx*.45;h.my=y+ry*.45;h.arm=d+.45;return}
   if(t!==T.ROAD&&t!==T.BRIDGE&&t!==undefined&&d>1)break}
  const R=h.k.w/4+1.15;h.mx=h.x-sin(h.w)*R+cos(h.w)*.9;h.my=h.y+cos(h.w)*R+sin(h.w)*.9;h.arm=R},
 /* V82: Hat der Knoten eigene Grünzeiten aus der Karte (k.gruen = [Nord-Süd, Ost-West] in Sekunden), gelten die; sonst der feste Takt. */
 phase(k){const D=k.gruen?(k.D||(k.D=[k.gruen[0],1.5,1.3,k.gruen[1],1.5,1.3,4,1.2])):this.DAUER,sum=k.gruen?(k.Ds||(k.Ds=D.reduce((a,b)=>a+b,0))):this.sum;
  let t=(World.t+k.id*7.3)%sum;for(let i=0;i<D.length;i++){if(t<D[i])return i;t-=D[i]}return 7},
 /* 2 grün, 1 gelb, 0 rot für eine Zufahrt */
 licht(hp){const ph=this.phase(hp.k),g=hp.a===0?0:3;return ph===g?2:ph===g+1?1:0},
 fuss(k){return this.phase(k)===6},
 /* Abstand zum nächsten roten Haltepunkt auf dem Weg des Autos, sonst -1 */
 halt(c){let h=null;for(let i=0;i<3&&i<c.path.length;i++)if(c.path[i].hp){h=c.path[i].hp;break}
  /* der Wegpunkt wird schon vor der Haltelinie abgehakt – deshalb merkt sich das Auto seinen Haltepunkt, bis es drüber ist */
  if(h)c.hpL=h;else h=c.hpL;if(!h)return-1;
  const d=-((c.x-h.x)*cos(h.w)+(c.y-h.y)*sin(h.w))-c.d.len*.5;if(d<-.9||hypot(c.x-h.x,c.y-h.y)>14){c.hpL=null;return-1}
  const li=this.licht(h);if(li===2)return-1;if(li===1&&d<1.5)return-1;return max(0,d)},
 /* Signale von oben: an jeder Zufahrt rechts am Bordstein ein kleiner Kasten mit dem Licht, das gerade brennt */
 draw(g,cx,cy,rx,ry){if(!this.an)return;const F=['#ff3020','#ffc21a','#35e04a'];
  /* mit 3D-Stadt stehen die Ampeln als Masten in der 3D-Schicht (Stadt3D.beweg); hier nur ihr Schatten am Boden */
  if(typeof Stadt3D!=='undefined'&&Stadt3D.aktiv){g.save();g.strokeStyle='rgba(22,24,36,.28)';g.lineWidth=.09;g.lineCap='round';g.beginPath();const H=2.8*.34;
   for(const k of this.K){if(abs(k.x-cx)>rx+10||abs(k.y-cy)>ry+10)continue;for(const h of k.hp){if(h.dopp)continue;g.moveTo(h.mx,h.my);g.lineTo(h.mx+H*.75,h.my+H)}}g.stroke();g.restore();return}
  for(const k of this.K){if(abs(k.x-cx)>rx+10||abs(k.y-cy)>ry+10)continue;
   for(const h of k.hp){const li=this.licht(h),ox=h.mx,oy=h.my;
    g.save();g.translate(ox,oy);g.rotate(h.w);g.fillStyle='#1c1d21';g.fillRect(-.42,-.2,.84,.4);
    for(let i=0;i<3;i++){g.fillStyle=i===li?F[i]:'#3a3b40';g.beginPath();g.arc(-.26+i*.26,0,.105,0,TAU);g.fill()}
    if(li!==undefined){g.globalAlpha=.25;g.fillStyle=F[li];g.beginPath();g.arc(-.26+li*.26,0,.3,0,TAU);g.fill()}g.restore()}}}};
