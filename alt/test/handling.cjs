const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(500);
await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(200);await p.keyboard.press('Enter');await p.waitForTimeout(200);
const r=await p.evaluate(()=>{const T=__TB,G=T.Game,W=T.World,I=T.Input,L=W.L;const out={};
 // freie Fläche: Testwagen ohne Kollisionen auf riesiger Straße simulieren
 const run=(type,script)=>{const c=W.cars.find(k=>!k.dead&&k!==G.car);if(G.car)G.exitCar();c.driver&&(c.driver.gone=true);c.driver=null;c.pass=[];c.ai=null;c.type=type;c.d=T.CARS[type];c.rad=1;c.hp=c.maxhp=9999;c.x=100;c.y=100;c.a=0;c.vx=c.vy=c.av=0;c.z=0;c.thr=0;c.steer=0;
  const save=L.solidAt;L.solidAt=()=>false;const g=L.get;L.get=()=>1;G.player.x=100;G.player.y=100;G.car=c;c.driver=G.player;G.player.car=c;const rows=[];
  let t=0;for(const [dur,keys,log] of script){I.keys={};for(const k of keys)I.keys[k]=true;const end=t+dur;while(t<end){G.control(1/60);T.World.cars.includes(c);c.dummy=0;stepCarExport(c,1/60);c.steer+=0;t+=1/60;if(Math.floor(t*60)%30===0){const ca=Math.cos(c.a),sa=Math.sin(c.a),vf=c.vx*ca+c.vy*sa,vr=-c.vx*sa+c.vy*ca;rows.push([+t.toFixed(1),+Math.hypot(c.vx,c.vy).toFixed(1),+(Math.atan2(vr,Math.max(.1,vf))*57).toFixed(0),+c.av.toFixed(1)])}}}
  L.solidAt=save;L.get=g;I.keys={};return rows};
 out.kritz=run('kritz',[[3.5,['KeyW']],[1.5,['KeyW','KeyD']],[.8,['KeyW','KeyA']],[1,['KeyW']]]);
 out.hand=run('sport',[[3.5,['KeyW']],[.8,['KeyW','KeyD','Space']],[1.2,['KeyW','KeyA']],[1,['KeyW']]]);
 return out});
for(const k in r){console.log(k);console.log(r[k].map(x=>x.join('\t')).join('\n'))}
console.log(errs.join('\n')||'no errors');await b.close()})()
