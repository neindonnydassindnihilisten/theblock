// THE BLOCK – Prüft alle Mutationslisten (test/*-mutationen.cjs und die Listen MU der Gesamtprüfungen): jede Stelle genau einmal im Ziel (LA13, LA18; Ausbau A Lauf 8). Mehrfach-Stellen (JSON-Listen) der Immobilien werden als „P V“ ausgewiesen. Aufruf: node test/k3-stellen-einmal.cjs
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
let schlecht=0,n=0;
for(const f of fs.readdirSync(R+'/test').filter(x=>x.endsWith('.cjs'))){
  const s=fs.readFileSync(R+'/test/'+f,'utf8');
  let liste=null, ziel=null;
  if(f.endsWith('-mutationen.cjs')){ try{ liste=require(R+'/test/'+f);}catch(e){console.log('LÄDT NICHT',f,e.message);continue;} }
  else { const i=s.indexOf('const MU = ['); if(i<0) continue; const j=s.indexOf('\n];',i); try{ liste=new Function('return '+s.slice(i+11,j+2))(); }catch(e){console.log('PARSE',f,e.message);continue;} ziel='src/k3/gesamt.js'; }
  if(!Array.isArray(liste)) continue;
  for(const e of liste){ if(!Array.isArray(e)) {console.log('LOCH',f); schlecht++; continue;}
    let datei,alt; if(e.length===4){datei=e[1];alt=e[2];} else if(e.length===3){datei=ziel;alt=e[1];} else continue;
    if(!datei||!fs.existsSync(R+'/'+datei)) continue; n++;
    const c=fs.readFileSync(R+'/'+datei,'utf8').split(alt).length-1; if(c!==1){schlecht++;console.log(f,'|',e[0],'|',datei,c+'×');} }
}
console.log('Einträge',n,'nicht genau einmal',schlecht);
