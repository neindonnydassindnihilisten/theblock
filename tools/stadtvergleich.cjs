/* Vergleicht zwei Spielstände der Stadt (alte und neue test.html): Verstecke, Immobilien, Blöcke, Besitzer, Telefone, Läden, Bäume.
   Bleibt alles außer Bäumen „gleich“, passen alte Spielstände weiter.
   Aufruf: node tools/stadtvergleich.cjs /pfad/alt/dist/test.html /pfad/neu/dist/test.html
   Eine alte test.html baut man so: Projekt kopieren, src/ durch docs/basis/ ersetzen, dort node build.mjs. */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=[];
for(const f of process.argv.slice(2)){const p=await b.newPage();await p.goto('file://'+f);await p.waitForTimeout(2500);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{const W=__TB.World,S=__figs.Street,G=__TB.Game;return {sec:S.secrets.map(s=>s.x+','+s.y).join(' '),est:S.estates.map(e=>e.x+','+e.y+e.type).join(' '),blocks:W.blocks.list.length,own:W.blocks.list.map(b=>b.owner).join(''),phones:G.phones.length,shops:G.shops.map(s=>s.x+','+s.y).join(' '),trees:(()=>{let n=0;const L=W.L;for(let i=0;i<L.t.length;i++)if(L.t[i]===7)n++;return n})(),t:(()=>{const t0=performance.now();return 0})()}});
 out.push(r);await p.close()}
const [a,c]=out;for(const k of Object.keys(a))console.log(k,a[k]===c[k]?'gleich':'ANDERS',k==='trees'||k==='blocks'||k==='phones'?a[k]+' / '+c[k]:'');await b.close()})();
