const ROOT=process.argv[2]||'/home/claude/theblock';
const V3=require(ROOT+'/src/k3/verkehr.js'); globalThis.K3={Verkehr3:V3};
const LW=require(ROOT+'/src/k3/lieferwagen.js');
const N=require(ROOT+'/art/karte3/spurnetz.json'), WD=require(ROOT+'/art/karte3/wirtschaft.json');
const V=new V3.Verkehr(N,{});
const lw=new LW.Lieferwagen({wirtschaft:{lieferungen:[]},verkehr:V,daten:WD});
const LKW=new Set(['kaufhalle','supermarkt','discounter','getraenke','getraenkemarkt','baumarkt']);
let n=0,nur=0; const zeilen=[];
for(const L of WD.laeden.filter(l=>LKW.has(l.art))){ const k=lw.kandidaten(L); const kl=k.map(pp=>pp.map(p=>p.kl).join('+'));
  const gut=k.filter(pp=>pp.every(p=>p.kl!=='wohn')).length; n++; if(!gut) nur++;
  zeilen.push([L.id,L.art,L.viertel,'kand',k.length,'nicht_wohn',gut, [...new Set(kl)].join(',')].join(' '));}
console.log(zeilen.join('\n')); console.log('Lkw-Läden',n,'ohne Platzpaar außerhalb Wohnstraße',nur);
