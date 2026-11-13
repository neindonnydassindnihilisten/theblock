/* Malboden (V56): Kacheln eines Bereichs aus der Stadt holen -> art/malboden/<name>.json
   Aufruf: node tools/malboden-dump.cjs kiez [x0 y0 n]  (ohne x0/y0: sucht im Viertel die beste 3x3-Probe, an 16 ausgerichtet) */
const {chromium}=require('playwright');const fs=require('fs');const[,,vk,ax,ay,an]=process.argv;(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(500);
const r=await p.evaluate(([vk,ax,ay,an])=>{const L=__TB.World.L,T=__TB.T,S=16,n=an?+an:3;let best=null,bs=-1;
 const inV=(x,y)=>{const v=Viertel.at(x,y);return v&&v.k===vk};
 if(ax!==undefined)best={x:+ax,y:+ay};else for(let y=0;y+S*n<=L.h;y+=S)for(let x=0;x+S*n<=L.w;x+=S){let ok=0,road=0,walk=0,b=0,hof=0;
  for(let yy=y;yy<y+S*n;yy+=2)for(let xx=x;xx<x+S*n;xx+=2){if(inV(xx,yy))ok++;const t=L.get(xx,yy);if(t===T.ROAD)road++;else if(t===T.WALK)walk++;else if(t===T.BUILD)b++;else if(t===T.HOF||t===T.GRASS)hof++}
  const tot=(S*n/2)**2;if(ok<tot*.95)continue;const s=Math.min(road,walk)+hof*.3-Math.abs(b-tot*.3)*.2;if(s>bs){bs=s;best={x,y}}}
 const x0=best.x-1,y0=best.y-1,N=S*n+2,t=[],st=[],ht=[];for(let y=y0;y<y0+N;y++)for(let x=x0;x<x0+N;x++){t.push(L.get(x,y));st.push(L.st[y*L.w+x]||0);ht.push(L.ht[y*L.w+x]||0)}
 return{x:best.x,y:best.y,n,S,x0,y0,N,t,st,ht,T}},[vk,ax,ay,an]);
fs.writeFileSync(`art/malboden/${vk}.json`,JSON.stringify(r));console.log(vk,r.x,r.y,r.n);await b.close()})();
