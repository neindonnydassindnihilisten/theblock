// THE BLOCK – Strang H, Vorprüfung WH27 (Lauf H 7, 09.12.2026): Ladentüren der Karte, deren Tür im Erzeuger nicht in einer offenen Achse (T, H, L, S, D) liegt; Rollen der Wand, Raster-Laden ja/nein.
// Aufruf: node tools/karte3/h1_ladenecke.cjs (liest art/karte3/h-innen/soll.json und src/k3/innen_gen.js)
const S=JSON.parse(require("fs").readFileSync("art/karte3/h-innen/soll.json"));
const {InnenGen}=require(process.cwd()+"/src/k3/innen_gen.js");
const Gen=InnenGen.erstelle(S);
const abst=(x,z,A,B)=>{const dx=B[0]-A[0],dz=B[1]-A[1],l=dx*dx+dz*dz||1;let t=((x-A[0])*dx+(z-A[1])*dz)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(A[0]+dx*t-x,A[1]+dz*t-z)};
const rA=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++)m=Math.min(m,abst(x,z,P[i],P[(i+1)%P.length]));return m};
const LT={};for(const t of S.tueren){let b=null,m=.6;for(const h of S.haeuser){if(Math.abs(h.p[0][0]-t[0])>120||Math.abs(h.p[0][1]-t[1])>120)continue;const e=rA(h.p,t[0],t[1]);if(e<m){m=e;b=h}}if(b)(LT[b.nr]=LT[b.nr]||[]).push(t)}
const idx={};for(const h of S.haeuser)idx[h.nr]=h;
let n=0;
for(const nr in LT){const h=idx[nr];const G=Gen.haus(+nr);for(const t of LT[nr]){let bi=0,bm=1e9;for(let i=0;i<h.p.length;i++){const e=abst(t[0],t[1],h.p[i],h.p[(i+1)%h.p.length]);if(e<bm){bm=e;bi=i}}
 const W=h.waende.find(w=>w.i===bi);const A=h.p[bi],B=h.p[(bi+1)%h.p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L];const u=(t[0]-A[0])*d[0]+(t[1]-A[1])*d[1];
 if(!W)continue; const ax=W.achsen.map(a=>({r:a.r,b:a.b,u:(a.c[0]-A[0])*d[0]+(a.c[1]-A[1])*d[1]}));
 // Türöffnungen des Erzeugers auf dieser Wand nahe dem Punkt
 const doors=G.oeffnungen.filter(o=>o.art==='tuer'&&abst(o.c[0],o.c[1],A,B)<0.05).map(o=>({u:(o.c[0]-A[0])*d[0]+(o.c[1]-A[1])*d[1],b:o.b}));
 const cov=doors.find(o=>Math.abs(o.u-u)<=o.b/2+0.5);
 if(!cov){console.log(nr,t[2],'KEINE Tür am Punkt');continue}
 const inAx=ax.find(a=>/^[THLSD]$/.test(a.r)&&cov.u-cov.b/2>=a.u-a.b/2-0.01&&cov.u+cov.b/2<=a.u+a.b/2+0.01);
 if(!inAx){n++;const off=ax.filter(a=>/^[THLSD]$/.test(a.r)).map(a=>a.r+'@'+a.u.toFixed(1)+'/'+a.b.toFixed(1)).join(' ');const R=S.haeuser.some(k=>(k.laeden||[]).some(q=>q.id===t[2]));console.log(nr,h.art,t[2],R?'Raster-Laden':'ohne Raster (Türbild am Punkt)','Tür u',cov.u.toFixed(2),'b',cov.b,'Punkt u',u.toFixed(2),'L',L.toFixed(1),'| Rollen',ax.map(a=>a.r+'@'+a.u.toFixed(1)).join(' '))}
}}
console.log("Ladentüren außerhalb offener Achse:",n);
