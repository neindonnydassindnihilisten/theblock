/* Läden von innen: jeden Laden öffnen, Bild machen; Hehler auch auf dem Handy und mit Kauf */
const {chromium}=require('playwright');const ks=(process.argv[2]||'bude,waffen,lack,presse,kopier,klinik,wache,bombe,autos').split(',');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [vw,vh,tag] of [[1280,760,''],[390,800,'-handy']]){
const p=await b.newPage({viewport:{width:vw,height:vh}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/theblock/alt/dist/test.html');await p.waitForTimeout(2000);await p.evaluate(()=>{__TB.Style.hasProfile=true});await p.click('#bPlay');await p.waitForTimeout(300);await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.evaluate(()=>{__TB.Game.money=20000;__TB.Game.player.hp=60});
for(const k of (tag?['waffen','bude']:ks)){
 const ok=await p.evaluate(k=>{const s=__TB.Game.shops.find(s=>s.s===k);if(!s)return false;const P=__TB.Game.player;P.x=s.x;P.y=s.y+.6;__TB.UI.shop(s);return true},k);
 if(!ok){console.log('kein Laden',k);continue}
 await p.waitForTimeout(700);
 if(k==='waffen'){await p.keyboard.press('Tab');await p.waitForTimeout(150);await p.keyboard.press('ArrowRight');await p.waitForTimeout(300)}
 await p.screenshot({path:`test/laden-${k}${tag}.png`,fullPage:false});
 if(k==='waffen'&&!tag){await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.screenshot({path:`test/laden-waffen-kauf.png`});console.log('inv',await p.evaluate(()=>JSON.stringify(__TB.Game.inv)),await p.evaluate(()=>__TB.Game.money))}
 await p.evaluate(()=>Laden.close());await p.waitForTimeout(200)}
console.log(tag||'desktop',errs.length?errs:'no errors');await p.close()}
await b.close()})();
