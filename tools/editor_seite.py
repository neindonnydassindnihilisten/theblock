#!/usr/bin/env python3
# THE BLOCK – Charaktereditor, Probeseite (Stufe 6, erste Stufe, 12.11.)
# Baut dist/editor-probe.html aus daten/editor/teile.json und den Ebenen in art/editor/teile/ (alles eingebettet, ohne Server).
# Das Zusammensetzen und Umfärben läuft im Browser mit derselben Rechnung wie tools/editor_teile.py (Lab: Helligkeit mal, Farbe plus).
import os, json, base64
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
S = json.load(open('daten/editor/teile.json')); I = json.load(open('art/editor/teile.json'))
A = 'art/editor/teile/'


def b64(p):
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()


bilder = {}
for k in S['koerper']:
    bilder['koerper_' + k] = b64(A + 'koerper_%s.png' % k); bilder['haut_' + k] = b64(A + 'haut_%s.png' % k)
for t in S['teile']:
    bilder[t['id']] = b64(A + t['id'] + '.png')
    for z in ['haut_' + t['id']]:
        if os.path.exists(A + z + '.png'): bilder[z] = b64(A + z + '.png')
daten = dict(koerper=S['koerper'], teile=S['teile'], presets=S['presets'], hauttoene=S['hauttoene'], vorbereitet=S['vorbereitet'], info=I)
for k in daten['koerper'].values():
    for f in ['bild', 'url', 'waesche', 'waesche_url']: k.pop(f, None)
for t in daten['teile']:
    for f in ['bild', 'url']: t.pop(f, None)

HTML = r'''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Charaktereditor – Probe</title>
<style>
:root{--papier:#efe9dc;--tinte:#2b2620;--grau:#7a7266;--rot:#a33a22;--leiste:#1d1a16}
*{box-sizing:border-box}body{margin:0;background:var(--leiste);color:#eee;font:15px/1.4 Georgia,serif}
header{padding:12px 18px;border-bottom:1px solid #3a342c}h1{margin:0;font-size:20px;letter-spacing:.04em}h1 small{color:#a99f8e;font-size:13px;margin-left:8px}
main{display:grid;grid-template-columns:300px 1fr;min-height:calc(100vh - 50px)}
aside{padding:14px 16px;border-right:1px solid #3a342c;overflow:auto}
section{margin-bottom:16px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:#c9bca4;margin:0 0 6px}
.knoepfe{display:flex;flex-wrap:wrap;gap:6px}button,select{font:inherit;font-size:14px}
button{background:#2e2923;color:#eee;border:1px solid #514839;border-radius:4px;padding:5px 9px;cursor:pointer}button:hover{border-color:#a99f8e}
button.an{background:var(--papier);color:var(--tinte);border-color:var(--papier)}
button:disabled{opacity:.35;cursor:not-allowed}
select{width:100%;background:#2e2923;color:#eee;border:1px solid #514839;border-radius:4px;padding:5px}
label{display:block;margin:3px 0;cursor:pointer}label.aus{opacity:.4;cursor:not-allowed}
.hinweis{color:#a99f8e;font-size:12.5px;margin-top:4px}.warn{color:#e0a07a}
.spaeter span{display:inline-block;margin:2px 4px 2px 0;padding:2px 7px;border:1px dashed #514839;border-radius:10px;color:#8d8475;font-size:12.5px}
#buehne{background:var(--papier);display:flex;align-items:center;justify-content:center;padding:10px}
canvas{max-width:100%;height:auto;image-rendering:auto}
@media (max-width:800px){main{grid-template-columns:1fr}aside{border-right:0;border-bottom:1px solid #3a342c}}
</style></head><body>
<header><h1>THE BLOCK · Charaktereditor <small>Probe, erste Stufe – 3 Presets zum Mischen</small></h1></header>
<main><aside>
<section><h2>Presets</h2><div class="knoepfe" id="presets"></div><div class="hinweis">Aus dem Charaktersheet. Jedes Teil lässt sich einzeln tauschen.</div></section>
<section><h2>Körper</h2><select id="koerper"></select></section>
<section><h2>Kopf</h2><select id="kopf"></select></section>
<section><h2>Kleidung</h2><div id="kleidung"></div><div class="hinweis">Kleidung passt nur auf Körper derselben Passform.</div></section>
<section><h2>Zubehör</h2><div id="zubehoer"></div><div class="hinweis" id="zhinweis"></div></section>
<section><h2>Hautton</h2><div class="knoepfe" id="haut"></div><div class="hinweis">„Kopf“: Körper nimmt den Ton des Kopfes an.</div></section>
<section class="spaeter"><h2>Vorbereitet, kommt später</h2><div id="spaeter"></div></section>
</aside><div id="buehne"><canvas id="c" width="768" height="512"></canvas></div></main>
<script>
const D=__DATEN__, B=__BILDER__;
const W=D.info.groesse[0],H=D.info.groesse[1];
const wahl={};const img={};
function lade(){return Promise.all(Object.entries(B).map(([k,s])=>new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(i,0,0);img[k]=x.getImageData(0,0,W,H);r()};i.src=s})))}
// Lab-Umrechnung (D65), wie skimage
function f(t){return t>0.008856?Math.cbrt(t):7.787*t+16/116}function fi(t){const t3=t*t*t;return t3>0.008856?t3:(t-16/116)/7.787}
function lin(c){return c>0.04045?Math.pow((c+0.055)/1.055,2.4):c/12.92}function gam(c){return c>0.0031308?1.055*Math.pow(c,1/2.4)-0.055:12.92*c}
function rgb2lab(r,g,b){r=lin(r);g=lin(g);b=lin(b);const X=(0.4124*r+0.3576*g+0.1805*b)/0.95047,Y=0.2126*r+0.7152*g+0.0722*b,Z=(0.0193*r+0.1192*g+0.9505*b)/1.08883;const fx=f(X),fy=f(Y),fz=f(Z);return[116*fy-16,500*(fx-fy),200*(fy-fz)]}
function lab2rgb(L,a,b){const fy=(L+16)/116,fx=fy+a/500,fz=fy-b/200;const X=fi(fx)*0.95047,Y=fi(fy),Z=fi(fz)*1.08883;const r=3.2406*X-1.5372*Y-0.4986*Z,g=-0.9689*X+1.8758*Y+0.0415*Z,bb=0.0557*X-0.2040*Y+1.0570*Z;return[gam(r),gam(g),gam(bb)].map(v=>Math.min(1,Math.max(0,v)))}
function umfaerben(id,maske,q,z){const s=img[id],m=img[maske];const o=new ImageData(new Uint8ClampedArray(s.data),W,H);if(!m)return o;const d=o.data;
 for(let i=0;i<d.length;i+=4){const w=m.data[i]/255;if(w<0.02||d[i+3]===0)continue;const[L,a,b]=rgb2lab(d[i]/255,d[i+1]/255,d[i+2]/255);
  const nL=L*(z[0]/Math.max(q[0],1)),na=a+(z[1]-q[1]),nb=b+(z[2]-q[2]);const[r,g,bb]=lab2rgb(L*(1-w)+nL*w,a*(1-w)+na*w,b*(1-w)+nb*w);d[i]=r*255;d[i+1]=g*255;d[i+2]=bb*255}return o}
function zeichne(){const c=document.getElementById('c'),x=c.getContext('2d');x.fillStyle='#efe9dc';x.fillRect(0,0,W,H);
 const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');
 const drauf=(id,off)=>{tx.clearRect(0,0,W,H);tx.putImageData(id,0,0);if(!off){x.drawImage(t,0,0);return}
  for(const[v,x0]of[['vorn',0],['seite',256],['hinten',512]]){const[dx,dy]=off[v];x.drawImage(t,x0,0,256,H,x0+dx,dy,256,H)}};
 const versatz=(von,nach)=>{const a=D.info.koerper[von],b=D.info.koerper[nach],o={};for(const v of['vorn','seite','hinten'])o[v]=[b.hals_x[v]-a.hals_x[v],b.hals[v]-a.hals[v]];return o};
 const teil=id=>D.teile.find(t=>t.id===id);
 const kopf=wahl.kopf?D.info.teile[wahl.kopf]:null;let ziel=null;
 if(wahl.haut&&wahl.haut!=='kopf')ziel=D.hauttoene[wahl.haut];else if(kopf)ziel=kopf.haut_lab;
 const K=D.info.koerper[wahl.koerper];
 drauf(ziel?umfaerben('koerper_'+wahl.koerper,'haut_'+wahl.koerper,K.haut_lab,ziel):img['koerper_'+wahl.koerper]);
 for(const k of wahl.kleidung){const g=D.teile.find(t=>t.id===k).grund;drauf(ziel?umfaerben(k,'haut_'+k,D.info.koerper[g].haut_lab,ziel):img[k])}
 if(wahl.kopf){const hz=wahl.haut&&wahl.haut!=='kopf'?ziel:null;drauf(hz?umfaerben(wahl.kopf,'haut_'+wahl.kopf,kopf.haut_lab,hz):img[wahl.kopf],versatz(teil(wahl.kopf).grund,wahl.koerper))}
 for(const z of wahl.zubehoer){const T=teil(z);const kopfnah=(T.anker||[]).some(a=>['mund','ohr','hals'].includes(a));drauf(img[z],kopfnah?versatz(T.grund,wahl.koerper):null)}ui()}
function passt(t){return t.passform===D.koerper[wahl.koerper].passform}
function ui(){
 document.querySelectorAll('#presets button').forEach(b=>b.classList.toggle('an',b.dataset.p===wahl.preset));
 document.getElementById('koerper').value=wahl.koerper;document.getElementById('kopf').value=wahl.kopf||'';
 document.querySelectorAll('#kleidung input').forEach(i=>{const t=D.teile.find(t=>t.id===i.value);i.checked=wahl.kleidung.includes(i.value);i.disabled=!passt(t);i.parentNode.classList.toggle('aus',!passt(t))});
 document.querySelectorAll('#zubehoer input').forEach(i=>i.checked=wahl.zubehoer.includes(i.value));
 const fremd=wahl.zubehoer.filter(z=>{const T=D.teile.find(t=>t.id===z);return T.grund!==wahl.koerper&&(T.anker||[]).some(a=>a.startsWith('hand'))});
 document.getElementById('zhinweis').innerHTML=fremd.length?'<span class="warn">Zubehör in der Hand von einem anderen Körperbau sitzt evtl. daneben (Hand-Ankerpunkte kommen mit der Gelenkfigur).</span>':'';
 document.querySelectorAll('#haut button').forEach(b=>b.classList.toggle('an',b.dataset.h===(wahl.haut||'kopf')))}
function preset(p){const P=D.presets[p];Object.assign(wahl,{preset:p,koerper:P.koerper,kopf:P.kopf,kleidung:[...P.kleidung],zubehoer:[...P.zubehoer],haut:'kopf'});zeichne()}
function aufbau(){
 const pr=document.getElementById('presets');for(const[p,P]of Object.entries(D.presets)){const b=document.createElement('button');b.textContent=P.name;b.dataset.p=p;b.onclick=()=>preset(p);pr.append(b)}
 const ko=document.getElementById('koerper');for(const[k,K]of Object.entries(D.koerper)){ko.add(new Option(K.name+' ('+K.passform+')',k))}
 ko.onchange=()=>{wahl.koerper=ko.value;wahl.preset=null;wahl.kleidung=wahl.kleidung.filter(k=>passt(D.teile.find(t=>t.id===k)));zeichne()};
 const kp=document.getElementById('kopf');kp.add(new Option('– ohne (Grundkopf fehlt) –',''));for(const t of D.teile.filter(t=>t.ebene==='kopf'))kp.add(new Option(t.name,t.id));
 kp.onchange=()=>{wahl.kopf=kp.value||null;wahl.preset=null;zeichne()};
 for(const[ebene,ziel]of[['kleidung','kleidung'],['zubehoer','zubehoer']]){const box=document.getElementById(ziel);for(const t of D.teile.filter(t=>t.ebene===ebene)){const l=document.createElement('label');l.innerHTML=`<input type="checkbox" value="${t.id}"> ${t.name}`+(t.passform?` <small>(${t.passform})</small>`:'');l.querySelector('input').onchange=e=>{const a=wahl[ebene];e.target.checked?a.push(t.id):a.splice(a.indexOf(t.id),1);wahl.preset=null;zeichne()};box.append(l)}}
 const hb=document.getElementById('haut');for(const h of['kopf',...Object.keys(D.hauttoene)]){const b=document.createElement('button');b.textContent=h==='kopf'?'Kopf':h;b.dataset.h=h;b.onclick=()=>{wahl.haut=h;zeichne()};hb.append(b)}
 const sp=document.getElementById('spaeter');const v=D.vorbereitet;sp.innerHTML=[...v.regler,...v.bau.fehlen,...v.bau.liegen_vor].map(x=>'<span>'+x+'</span>').join('')}
lade().then(()=>{aufbau();preset(Object.keys(D.presets)[0])});
</script></body></html>'''
html = HTML.replace('__DATEN__', json.dumps(daten, ensure_ascii=False)).replace('__BILDER__', json.dumps(bilder))
os.makedirs('dist', exist_ok=True); open('dist/editor-probe.html', 'w').write(html)
print('dist/editor-probe.html', round(len(html) / 1e6, 2), 'MB')
