import fs from 'fs';import vm from 'vm';
const code=fs.readFileSync('src/00-core.js','utf8').replace("'use strict';",'')+fs.readFileSync('src/10-level.js','utf8');
const ctx={document:{},addEventListener(){},matchMedia:()=>({matches:false}),TextEncoder,TextDecoder,console,Math};
vm.createContext(ctx);vm.runInContext(code+`
const L=genCity(7);const b=computeBlocks(L);const c=computeLanes(L);
const cl=b.list.filter(x=>x.claim);
console.log('claim',cl.length,'owners',[0,1,2,-1].map(g=>cl.filter(x=>x.owner===g).length));
console.log('lanes',c.keys.length,'dead',c.keys.filter(k=>!c.map.get(k).nx.some(n=>c.map.has(n.to))).length);
console.log('objs',L.obj.reduce((a,o)=>(a[o.k]=(a[o.k]||0)+1,a),{}));
const e=encodeLevel(L);console.log('code',e.length);const D=decodeLevel(e);console.log('same',D.t.every((v,i)=>v===L.t[i]),D.ht.every((v,i)=>v===L.ht[i]),D.obj.length);
let s='';const CH='.=-,~#xT_+nesw';for(let y=0;y<4;y+=2){for(let x=0;x<4;x++)s+=CH[L.t[y*400+x]];s+='\\n'}console.log(s);
`,ctx);
