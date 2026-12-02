const fs=require('fs'),cp=require('child_process'),path=require('path');
const ROOT='/home/claude/theblock', OUT=ROOT+'/art/karte3/szenen-pruefer-f5/ergebnis.txt';
const V=JSON.parse(fs.readFileSync(ROOT+'/art/karte3/szenen-pruefer-f5/varianten.json','utf8'));
const extra=process.argv.includes('--extra');
let L=extra?[["x1 (Zeile der Datei) Z3 Tempo nach Abbruch nicht zurück","src/k3/szenen.js","if (t && !this.N.r.has(t.nr)) t.v = S.v0[0];",""]]:[["v0 unverändert (Grundlauf)","src/k3/szenen.js","'use strict';","'use strict';"],...V];
const src=fs.readFileSync(ROOT+'/src/k3/szenen.js','utf8');
for(const [n,f,a,b] of L){const fd='/tmp/szpf5/'+n.split(' ')[0]+'.js'; fs.writeFileSync(fd,src.replace(a,()=>b)); const t0=Date.now();
 const r=cp.spawnSync(process.execPath,[ROOT+'/test/k3-szenen.cjs','--mutation','--kern',fd],{encoding:'utf8',maxBuffer:1<<26});
 const o=(r.stdout||'')+(r.stderr||''); const rot=(o.match(/ROT: (.*)/)||[])[1]||''; const e=(o.match(/ERGEBNIS: (.*)/)||[])[1]||o.slice(-200).replace(/\n/g,' ');
 const z=n.split(' ')[0]+' rc='+r.status+' ROT: '+rot+' ERGEBNIS: '+e+' ('+Math.round((Date.now()-t0)/1000)+' s) – '+n; fs.appendFileSync(OUT,z+'\n'); console.log(z);}
if(!extra) fs.appendFileSync(OUT,'FERTIG\n');
