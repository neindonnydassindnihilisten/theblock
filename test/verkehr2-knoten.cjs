/* Einen Knoten im neuen Verkehr ansehen: wer wartet dort worauf? Aufruf: node test/verkehr2-knoten.cjs <knoten,…> [Dichte] [Minuten] [spurnetz.json] */
const fs=require('fs'),path=require('path');const {Sim}=require(path.join(__dirname,'../src/v2/verkehr2.js'));
const KN=(process.argv[2]||'45').split(',').map(Number),d=+(process.argv[3]||8),MIN=+(process.argv[4]||5);
const netz=JSON.parse(fs.readFileSync(process.argv[5]||'art/karte2/spurnetz.json','utf8'));const sim=new Sim(netz,{saat:1});sim.fuellen(d);
const gr={};for(const k of KN)gr[k]={};
for(let i=0;i<MIN*600;i++){sim.schritt(0.1);if(i%10===0)for(const c of sim.autos){if(c.bi>=0||c.v>0.05)continue;const r=sim.R[c.ri];if(!(r.zu in gr)||r.len-c.s>1.5)continue;const g=(c.grund||(c.plan<0?'kein plan':'?'))+' '+(c.dreh||'');gr[r.zu][g]=(gr[r.zu][g]||0)+1}}
for(const k of KN){const kn=sim.KN[k];console.log('== Knoten',k,'@',kn.x,kn.y,kn.regel,kn.art,kn.umlauf?('Umlauf '+kn.umlauf+' s: '+kn.phasen.map(p=>p.art+(p.achse!==undefined?p.achse:'')+' '+p.d).join(', ')):'');
 console.log('  Wartesekunden an der Linie nach Grund:',JSON.stringify(gr[k]));
 for(const r of sim.R){if(r.zu!==k)continue;console.log('  Zufahrt',r.id,r.n||r.kl,r.kl,'Länge',r.len,'Spuren',r.spuren.map(s=>s.darf+(s.tasche?'(T)':'')).join('|'),'Autos',r.autos.map(L=>L.length).join('|'));
  r.autos.forEach((L,si)=>{const c=L[L.length-1];if(c)console.log('     vorn Spur',si,'rest',(r.len-c.s).toFixed(1),'v',c.v.toFixed(2),'wartet',c.warte.toFixed(0),'Grund',c.grund,'will',c.dreh,'Plan',c.plan,c.plan>=0?('→ Richtung '+sim.B[c.plan].zu[0]+' Autos dort '+sim.R[sim.B[c.plan].zu[0]].autos[sim.B[c.plan].zu[1]].length+' erstes bei '+(sim.R[sim.B[c.plan].zu[0]].autos[sim.B[c.plan].zu[1]][0]||{s:-1}).s.toFixed(1)):'')})}
 console.log('  Autos auf Bögen:',sim.B.filter(b=>b.kn===k&&b.autos.length).map(b=>b.id+b.dreh+':'+b.autos.map(c=>c.s.toFixed(1)+'/'+b.len+' v'+c.v.toFixed(1)).join(',')).join(' '))}
