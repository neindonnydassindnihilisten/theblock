// Lauf H 13: zwei Erzeuger-Stände Körper für Körper vergleichen (ganzes Haus als JSON, Ladenarten wie das Spiel). node test/k3-innen-gleich.cjs <alt innen_gen.js> <neu innen_gen.js> [laden]
// Alt gegen neu: jedes Haus (alle Körper) als JSON gleich?  node gleich.cjs <alt-gen> <alt-laden-dir?> 
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
const S=JSON.parse(fs.readFileSync(ROOT+'/art/karte3/h-innen/soll.json','utf8'));
const WI=JSON.parse(fs.readFileSync(ROOT+'/art/karte3/wirtschaft.json','utf8'));S.ladenArt={};for(const l of WI.laeden)S.ladenArt[l.id]=l.art;
const lade=f=>{const m=require(path.resolve(f)),K=m.InnenGen||(m.K3&&m.K3.InnenGen)||m;return K.erstelle(JSON.parse(JSON.stringify(S)),'')};
const A=lade(process.argv[2]),B=lade(process.argv[3]);
let nur=process.argv[4]==='laden'?S.haeuser.filter(h=>(h.laeden||[]).length||h.waende.some(W=>W.achsen.some(a=>a.r==='L'))):S.haeuser;
let gl=0,an=[];for(const h of nur){let a,b;try{a=JSON.stringify(A.haus(h.nr))}catch(e){a='F'+e}try{b=JSON.stringify(B.haus(h.nr))}catch(e){b='F'+e}if(a===b)gl++;else an.push(h.nr);A.vergiss(h.nr);B.vergiss(h.nr);}
console.log('gleich',gl,'von',nur.length,'anders',an.length,an.slice(0,20).join(','));if(process.argv.includes('--liste'))console.log('liste',an.join(','));
