// Falscher Erzeuger: kein Obergeschoss. Räume "geschoss 1..n-1" sind 1-m-Kammern im EG auf Straßenhöhe; keine Treppe; Türen und Fenster 1 cm breit.
const M=require('/home/user/theblock/test/lib/h0-muster.cjs'),G=require('/home/user/theblock/test/lib/h0-geo.cjs');
module.exports={erstelle(S,mut){const B=M.erstelle(S,'treppe'),idx={};for(const h of S.haeuser)idx[h.nr]=h;
 return{haus(nr){const H=B.haus(nr);if(!H)return H;const h=idx[nr],P=h.p,xs=P.map(q=>q[0]),zs=P.map(q=>q[1]),pts=[];
  for(let x=Math.min(...xs);x<=Math.max(...xs);x+=1.5)for(let z=Math.min(...zs);z<=Math.max(...zs);z+=1.5)if(G.drin(P,x,z)&&G.randAbst(P,x,z)>=1)pts.push([x,z]);
  const R=[];for(let g=1;g<h.geschosse;g++){const p=pts[Math.floor(g*pts.length/h.geschosse)];if(!p)break;R.push({id:nr+'-G'+g,geschoss:g,y:h.z,poly:[[p[0]-.5,p[1]-.5],[p[0]+.5,p[1]-.5],[p[0]+.5,p[1]+.5],[p[0]-.5,p[1]+.5]]})}
  R.push({id:nr+'-G0',geschoss:0,y:h.z,poly:P});H.raeume=R;H.oeffnungen.forEach(o=>o.b=0.01);H.treppen=[];return H},
  boden(nr,x,z,y){const h=idx[nr];if(!h||!G.drin(h.p,x,z))return null;return h.z<=y+0.45?h.z:null},
  frei:B.frei.bind(B), strahl:B.strahl.bind(B)}}};
