/* Lack-Umfärben: ein Auto (Seite) in allen Verkehrsfarben, als Bild test/lack.png */
const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(3000);await p.evaluate(()=>FPSHEET.load());await p.waitForTimeout(1500);
const types=(process.argv[2]||'kritz,limo,sport').split(',');
for(const soft of [false,true]){const url=await p.evaluate(([types,soft])=>{FPSHEET.soft=soft;FPSHEET.cache.clear();const cols=['#ffb400','#00b3a7','#ff2f78','#b4581a','#4d7fa8','#dde4ea','#2d3340','#ff6a00','#3b53e8','#7ad400','#c42bd6','#00a0e8'];
 const cw=220,ch=80,out=document.createElement('canvas');out.width=cw*cols.length/2;out.height=ch*2*types.length;const g=out.getContext('2d');g.fillStyle='#e9e6dc';g.fillRect(0,0,out.width,out.height);
 types.forEach((t,ti)=>cols.forEach((col,i)=>{const e=FPSHEET.get({type:t,color:col});if(!e)return;const u=e.uv.side,W=e.cv.width,H=e.cv.height,sw=(u[2]-u[0])*W,sh=(u[3]-u[1])*H,s=Math.min((cw-10)/sw,(ch-6)/sh);
  g.drawImage(e.cv,u[0]*W,u[1]*H,sw,sh,(i%6)*cw+5,(ti*2+(i/6|0))*ch+3,sw*s,sh*s)}));return out.toDataURL()},[types,soft]);
require('fs').writeFileSync(soft?'test/lack-neu.png':'test/lack-alt.png',Buffer.from(url.split(',')[1],'base64'))}console.log(errs.length?errs:'no errors');await b.close()})();
