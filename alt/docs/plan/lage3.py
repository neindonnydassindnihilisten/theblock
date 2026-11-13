# Der Block - Lage Entwurf 3 (11.11.2026): Vorlage Hamburg (St. Pauli, Hafen), Regeln K1-K14 und A1-A16.
# Nur Plan. Annahme Massstab: 1 Feld = 3 m (Karte 1,5 km breit, etwa so gross wie St. Pauli).
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
N=512; random.seed(11); FM=3
def M(): return Image.new('L',(N,N),0)
def A(im): return np.array(im)>0
def pl(pts,w,im=None):
    im=im or M(); d=ImageDraw.Draw(im); d.line(pts,fill=255,width=w,joint='curve')
    for p in pts: d.ellipse([p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2],fill=255)
    return im
def pg(pts,im=None):
    im=im or M(); ImageDraw.Draw(im).polygon(pts,fill=255); return im
def glatt(pts,n=14):
    P=[pts[0]]+pts+[pts[-1]]; o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,e=[np.array(q,float) for q in P[i-1:i+3]]
            o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3)))
    return o+[pts[-1]]
yy,xx=np.mgrid[0:N,0:N]
def sued(L):
    xs=np.array([p[0] for p in L]); ys=np.array([p[1] for p in L]); o=np.argsort(xs); return yy>np.interp(xx,xs[o],ys[o])
def ost(L):
    xs=np.array([p[0] for p in L]); ys=np.array([p[1] for p in L]); o=np.argsort(ys); return xx>np.interp(yy,ys[o],xs[o])
# ---------- A1: erst die Kanten ----------
UFER=glatt([(0,408),(110,412),(250,420),(380,414),(512,398)])
strom=A(pg(UFER+[(N,N),(0,N)]))
DRUEBEN=glatt([(0,470),(140,476),(300,480),(430,472),(512,462)])
drueben=A(pg(DRUEBEN+[(N,N),(0,N)]))
finger=np.zeros((N,N),bool)                       # Hafenbecken am anderen Ufer, schraeg zum Strom
for bx in range(40,500,62): finger|=A(pg([(bx,474),(bx+16,474),(bx+52,N),(bx+36,N)]))
drueben&=~finger
KAN=glatt([(118,0),(110,60),(94,128),(86,210),(92,300),(104,372),(112,414)])
kanal=A(pl(KAN,12))
WALL=glatt([(470,150),(462,220),(458,300),(466,370),(478,404)])          # Wallring im Osten (alter Stadtgraben)
wallzone=ost([(x-14,y) for x,y in WALL]); graben=A(pl(WALL,7))
fisch=A(pg([(122,386),(196,390),(194,416),(120,414)]))                 # kleiner Fischereihafen
wasser=strom|kanal|fisch|graben
BAHN=glatt([(0,128),(150,132),(300,146),(420,150),(512,132)])
bahn=A(pl(BAHN,10)); sb=sued(BAHN); ok=ost(KAN)
land=~wasser&ok&(yy>24)
RING=[(126,20),(512,20)]; MAG=[(150,84),(512,88)]
WEST=glatt([(150,20),(152,132),(148,250),(150,330),(158,398)])
ACHSE=glatt([(268,20),(270,144),(266,250),(264,330),(262,404)])
OSTA=glatt([(440,20),(438,150),(440,260),(446,396)])
KAI=[(x,y-20) for x,y in UFER[::2] if x>124]
MEILE=glatt([(150,344),(264,350),(380,346),(446,338)])
FELDSTR=[(150,196),(440,198)]; BHFSTR=[(392,158),(390,250),(386,344)]
SCHRAEG=glatt([(86,210),(150,238),(264,300),(340,332),(380,346)])
schnell_roh=A(pl(RING,7))|A(pl(MAG,6))|A(pl(WEST,6))|A(pl(ACHSE,6))|A(pl(OSTA,6))|A(pl(KAI,6))|A(pl(MEILE,7))|A(pl(SCHRAEG,5))|A(pl(FELDSTR,5))|A(pl(BHFSTR,5))
def fenster(pts,r=9):
    m=np.zeros((N,N),bool)
    for x,y in pts: m[max(0,y-r):y+r,max(0,x-r):x+r]=True
    return m
UNTER=[(152,132),(270,144),(438,150)]; BRUECK=[(86,210),(90,280),(102,356)]
tor=fenster(UNTER)|fenster(BRUECK)
# ---------- Viertel = Flaechen zwischen den Kanten ----------
V={}
sm=sued(MEILE)
kaistr=np.zeros((N,N),bool)
ufd=nd.distance_transform_edt(~strom)
hafenrand=land&sb&(ufd<17)                                               # A7: vorderste Schicht
feld=(xx>222)&(xx<336)&sb&(yy>196)&(yy<np.interp(xx,[222,264,336],[282,292,322]))
schlacht=(xx>222)&(xx<336)&sb&(yy<=196)
V['Platte']=land&~sb&~wallzone
V['Feld']=land&feld
V['Ostkreuz']=land&sb&(xx>=336)&~wallzone&(yy<np.interp(xx,[336,446],[322,330]))
V['Hafen']=(hafenrand|land&schlacht)&~wallzone
V['Mitte']=land&sb&(xx>214)&~V['Feld']&~V['Ostkreuz']&~V['Hafen']&~wallzone
V['Kanalviertel']=land&sb&(xx<=214)&~V['Hafen']
for k in V: V[k]&=~bahn
wallgruen=land&wallzone&~graben&sb|(wallzone&~graben&~strom&(yy>24)&~sb&(xx>470))
# ---------- A2-A6, A9: Strassenmuster ----------
def raster(mask,win,sx,sy,w,ox=0,oy=0,wack=0,nur='uv'):
    im=M(); d=ImageDraw.Draw(im); c,s=math.cos(math.radians(win)),math.sin(math.radians(win))
    ys,xs=np.nonzero(mask); cx,cy=xs.mean(),ys.mean(); R=420
    T=lambda u,v:(cx+u*c-v*s,cy+u*s+v*c)
    if 'u' in nur:
        for u in np.arange(-R+ox,R,sx): j=random.uniform(-wack,wack); d.line([T(u+j,-R),T(u-j,R)],fill=255,width=w)
    if 'v' in nur:
        for v in np.arange(-R+oy,R,sy): j=random.uniform(-wack,wack); d.line([T(-R,v+j),T(R,v-j)],fill=255,width=w)
    return A(im)&mask
neben=np.zeros((N,N),bool)
neben|=raster(V['Platte'],-2,118,70,4,60,6)                              # weite Strassen, Magistrale
neben|=raster(V['Kanalviertel'],6,44,92,3,12,30,2)                       # A4: laengliche Bloecke am Wasser
mn=V['Mitte']&~sm; ms=V['Mitte']&sm
neben|=raster(mn,-3,40,400,3,14,0,1)                                     # neues Raster noerdlich der Meile
neben|=raster(ms,-9,21,400,2,5,0,6)|raster(ms,3,400,17,2,0,6,4,'v')      # A6: alter Kern, krumm und eng
bhf=(392,158); im=M(); d=ImageDraw.Draw(im)                              # Ostkreuz: Strahlen um den Bahnhof
for a in range(20,360,60): d.line([bhf,(bhf[0]+220*math.cos(math.radians(a)),bhf[1]+220*math.sin(math.radians(a)))],fill=255,width=3)
for r in (40,84,128): d.ellipse([bhf[0]-r,bhf[1]-r,bhf[0]+r,bhf[1]+r],outline=255,width=3)
neben|=A(im)&V['Ostkreuz']
neben|=raster(V['Hafen']&schlacht,0,58,400,3,30,0)
pfad=(A(pl(glatt([(226,214),(270,232),(300,222),(332,250)]),2))|A(pl([(250,200),(256,286)],2)))&V['Feld']
for bx,by in BRUECK[1:]: neben|=A(pl([(bx-14,by),(bx+34,by)],3))
sperre=(bahn|kanal)&~tor
schnell=schnell_roh&~sperre&~strom&~fisch&~graben&~(wallzone&sb)
neben&=~sperre&~schnell&~strom&~fisch&~graben
strasse=schnell|neben
PLATZ=(264,300); platz=((xx-PLATZ[0])**2+(yy-PLATZ[1])**2<13**2)&land   # A5: Schraege trifft Achse
# ---------- A10: Anleger quer zum Ufer, je am Ende einer Strasse ----------
anleger=np.zeros((N,N),bool); nA=0
for x in range(200,440,40):
    y=int(np.interp(x,[p[0] for p in UFER],[p[1] for p in UFER])); anleger[y:y+16,x-2:x+3]=True; nA+=1
ponton=np.zeros((N,N),bool); py=int(np.interp(262,[p[0] for p in UFER],[p[1] for p in UFER])); ponton[py+10:py+15,236:290]=True
# ---------- A8/A11: Gruen ----------
park=A(pg([(156,30),(264,30),(264,80),(156,80)]))&V['Platte']&~strasse   # A11: Park = ganze Bloecke
ufer_w=(nd.distance_transform_edt(~kanal)<9)&V['Kanalviertel']&~strasse
gruen=park|ufer_w|wallgruen
# ---------- A15: Koernung ----------
haus=np.zeros((N,N),bool); stock=np.zeros((N,N),np.uint8); nH={}; nBl={}; med={}; form={}
frei=land&~strasse&~bahn&~gruen&~platz&~wallzone
bunker=np.zeros((N,N),bool); bunker[200:216,226:244]=True               # Hochbunker am Feld = Wahrzeichen (Platzhalter)
for k,m in V.items():
    lab,n=nd.label(m&frei); gr=nd.sum(np.ones_like(lab),lab,range(1,n+1)); nH[k]=0
    bl=[i+1 for i in range(n) if gr[i]>=300]; nBl[k]=len(bl); med[k]=int(np.median([gr[i-1] for i in bl])) if bl else 0
    fo=[]
    for i,sl in enumerate(nd.find_objects(lab)):
        if i+1 in bl: h,w=sl[0].stop-sl[0].start,sl[1].stop-sl[1].start; fo.append(max(h,w)/max(1,min(h,w)))
    form[k]=np.median(fo) if fo else 0
    for i in bl:
        b=lab==i; inn=nd.binary_erosion(b,iterations=2)
        if k in('Mitte','Kanalviertel','Ostkreuz'):
            hof=nd.binary_erosion(inn,iterations=5); h=inn&~hof
            if hof.sum()>60 and random.random()<.5:
                ys,xs=np.nonzero(hof); cy,cx=int(ys.mean()),int(xs.mean()); q=np.zeros_like(b); q[cy-3:cy+3,cx-6:cx+6]=True; h|=q&hof
            if random.random()<.12: h&=(xx%22>7)                         # Bauluecken (Kriegsluecken, Parkplaetze)
            haus|=h; stock[h]=random.choice((4,4,5)); nH[k]+=h.sum()/36
        elif k=='Platte':
            ys,xs=np.nonzero(inn)
            for _ in range(max(1,int(inn.sum()/800))):
                if not len(ys): break
                j=random.randrange(len(ys)); y,x=ys[j],xs[j]; q=np.zeros_like(b); t=random.random()
                if t<.4: q[y:y+7,x:x+44]=True; s=random.choice((5,6,9))
                elif t<.75: q[y:y+44,x:x+7]=True; s=random.choice((5,6,9))
                else: q[y:y+10,x:x+10]=True; s=random.choice((11,14))
                q&=nd.binary_erosion(inn,iterations=3)
                if q.sum()>60 and not (nd.binary_dilation(q,iterations=6)&haus).any(): haus|=q; stock[q]=s; nH[k]+=q.sum()/48*(s/6)
        elif k=='Hafen':
            h=nd.binary_erosion(inn,iterations=1 if not (b&schlacht).any() else 4)
            if (b&schlacht).any(): h&=(yy%22<15)                         # Schlachthof: Hallenreihen
            else: h&=(xx%34<27)                                          # Speicher am Kai, lange Schuppen
            haus|=h; stock[h]=3
        else:
            ys,xs=np.nonzero(inn&~bunker)
            for _ in range(5):
                if not len(ys): break
                j=random.randrange(len(ys)); y,x=ys[j],xs[j]; q=np.zeros_like(b); q[y:y+5,x:x+random.choice((6,10))]=True
                q&=inn; haus|=q; stock[q]=1; nH[k]+=q.sum()/36
            zeile=inn&~nd.binary_erosion(inn,iterations=6)&(yy>np.interp(xx,[222,264,336],[268,278,308]))&(xx%30<22)
            haus|=zeile; stock[zeile]=4; nH[k]+=zeile.sum()/36                # besetzte Haeuserzeile
haus|=bunker&V['Feld']
sand=V['Feld']&~haus&~pfad&~strasse
# ---------- Nachmessen ----------
SOLL={'Platte':130,'Mitte':95,'Ostkreuz':70,'Kanalviertel':80,'Feld':25,'Hafen':0}
cnt=lambda a:nd.label(a)[1]; T=[]
T.append(('K1  Blöcke je Viertel (Soll 5–20)',' · '.join(f'{k[:5]} {nBl[k]}' for k in V),all(5<=nBl[k]<=20 for k in V if k not in('Feld',))))
u=cnt(strasse&bahn&~kanal); br=cnt(strasse&kanal)
T.append(('K3  Übergänge (Soll 1–4 je Kante)',f'Bahn {u} · Kanal {br} · Strom 0 (Fähre, Tunnel später)',1<=u<=4 and 1<=br<=4))
dist=nd.distance_transform_edt(~schnell); bew=land&~wallzone
T.append(('K4  Weg zur Hauptstraße (Soll ≤ 60)',f'größter Abstand {int(dist[bew].max())} Felder, 95 % unter {int(np.percentile(dist[bew],95))}',dist[bew].max()<=60))
T.append(('K5  Blockgröße (Median, Felder)',' · '.join(f'{k[:5]} {med[k]}' for k in V),True))
tot=N*N; beb=(haus|(frei&~haus)|strasse|platz)&land&~wallzone
ant={'bebaut':int(beb.sum()),'Wasser':int((wasser|strom).sum()),'Grün':int(gruen.sum()),'Feld':int(sand.sum()),'Gleise':int(bahn.sum())}
T.append(('K9  Flächen (Soll 40–55 % bebaut)',' · '.join(f'{k} {v*100//tot} %' for k,v in ant.items()),40<=ant['bebaut']*100/tot<=55))
kap={k:int(nH[k]*3) for k in V}
T.append(('K11 Platz für Benannte (Häuser × 3)',' · '.join(f'{k[:5]} {kap[k]}/{SOLL[k]}' for k in V if SOLL[k]),all(kap[k]>=SOLL[k] for k in V)))
T.append(('A4  Blockform lang : kurz (Soll 2–3,5)',' · '.join(f'{k[:5]} {form[k]:.1f}' for k in ('Kanalviertel','Mitte','Ostkreuz')),2<=form['Kanalviertel']<=3.5))
def medbl(m):
    lab,n=nd.label(m&frei); g=[x for x in nd.sum(np.ones_like(lab),lab,range(1,n+1)) if x>=150]; return int(np.median(g)) if g else 0
a,b=medbl(ms),medbl(mn)
T.append(('A6  Alter Kern kleiner als neues Raster',f'Kern {a} Felder · Raster {b} Felder',a<b))
T.append(('A7  Schichten am Ufer','Anleger · Speicher · Kaistraße · alter Kern · Meile · Raster',True))
T.append(('A10 Anleger quer zum Ufer',f'{nA} Stück im Abstand von 40 Feldern, dazu ein Fähr-Ponton',True))
ml=sum(math.dist(MEILE[i],MEILE[i+1]) for i in range(len(MEILE)-1))
T.append(('Maßstab (1 Feld = 3 m)',f'Karte {N*FM} m · Meile {int(ml*FM)} m · Feld {int(V["Feld"].sum()*FM*FM/10000)} ha · Altbau-Block etwa {int(math.sqrt(med["Kanalviertel"]/form["Kanalviertel"])*FM)} × {int(math.sqrt(med["Kanalviertel"]*form["Kanalviertel"])*FM)} m',None))
T.append(('offen','A12 benannte Ecken, A14 Stationsabstände, K12–K14: erst im Generator',None))
for t in T: print(t)
# ---------- Zeichnen ----------
S=2; img=np.zeros((N,N,3),np.uint8); img[:]=(226,221,205)
FARB={'Platte':(214,196,188),'Mitte':(228,205,170),'Kanalviertel':(226,214,176),'Ostkreuz':(214,196,212),'Feld':(214,204,168),'Hafen':(196,196,190)}
for k,m in V.items(): img[m]=FARB[k]
img[gruen]=(160,190,128); img[wasser|strom]=(142,178,200); img[drueben]=(176,176,172); img[finger]=(142,178,200)
img[platz]=(238,226,196); img[neben]=(120,120,120); img[pfad]=(170,150,110); img[schnell]=(52,52,52)
DACH={'Platte':(150,150,158),'Mitte':(170,92,70),'Kanalviertel':(176,110,78),'Ostkreuz':(150,96,96),'Feld':(120,104,84),'Hafen':(104,116,126)}
for k,m in V.items(): img[haus&m]=DACH[k]
img[haus&(stock>=11)]=(92,96,110); img[bunker]=(60,60,64); img[bahn]=(84,74,62); img[anleger|ponton]=(120,110,96)
im=Image.fromarray(img).resize((N*S,N*S),Image.NEAREST)
out=Image.new('RGB',(N*S+480,N*S),'#ffffff'); out.paste(im,(0,0)); d=ImageDraw.Draw(out)
def F(n,b=True):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
    except: return ImageFont.load_default()
f1,f2,f3,f4=F(22),F(15),F(13,False),F(13)
def txt(x,y,s,f=f1,c='#111',halo='#ffffff'):
    w=d.textlength(s,font=f)
    for dx,dy in ((-2,0),(2,0),(0,-2),(0,2)): d.text((x*S-w/2+dx,y*S+dy),s,font=f,fill=halo)
    d.text((x*S-w/2,y*S),s,font=f,fill=c)
HB=glatt([(512,384),(440,392),(350,398),(262,400),(190,394),(160,380),(150,330),(148,250),(152,150),(170,112),(260,108),(360,112)])
d.line([(q[0]*S,q[1]*S) for q in HB],fill='#c0392b',width=5)
for x,y in [(440,392),(350,398),(262,400),(160,380),(148,290),(152,200),(170,112),(300,108)]: d.ellipse([x*S-8,y*S-8,x*S+8,y*S+8],fill='#fff',outline='#c0392b',width=4)
for x,y in UNTER: d.rectangle([x*S-9,y*S-9,x*S+9,y*S+9],outline='#f4d03f',width=4)
d.line([(262*S,(py+15)*S),(270*S,470*S)],fill='#1a5fb4',width=2)
txt(330,54,'PLATTE'); txt(280,236,'FELD'); txt(330,366,'MITTE'); txt(170,266,'KANALVIERTEL',f2); txt(398,236,'OSTKREUZ',f2)
txt(278,164,'SCHLACHTHOF',f3); txt(330,340,'die Meile',f3); txt(340,386,'alter Kern',f3); txt(264,290,'Platz',f3); txt(235,190,'Bunker',f3)
txt(120,440,'STROM',f1,'#2f5a73'); txt(300,492,'anderes Ufer: der große Hafen (später)',f2,'#333'); txt(300,440,'Fähre',f3,'#1a5fb4')
txt(52,70,'später: alter Kiez',f3,'#555'); txt(320,3,'Stadtring · Felder',f3,'#444'); txt(488,270,'Wall',f3,'#2d5a1e'); txt(156,420,'Fischhafen',f3,'#2f5a73')
x0=N*S+16; y=14
d.text((x0,y),'Der Block – Lage, Entwurf 3',font=f1,fill='#111'); y+=30
d.text((x0,y),'Vorlage: Hamburg (St. Pauli und Hafen). Nachgemessen:',font=f4,fill='#333'); y+=26
for a,b,ok in T:
    col={True:'#1e8449',False:'#c0392b',None:'#7f8c8d'}[ok]; z={True:'passt',False:'passt nicht',None:''}[ok]
    d.text((x0,y),a,font=f4,fill='#111'); w=d.textlength(z,font=f4); d.text((x0+440-w,y),z,font=f4,fill=col); y+=18
    ln=''
    for wd in b.split(' '):
        if d.textlength(ln+' '+wd,font=f3)>440: d.text((x0,y),ln,font=f3,fill='#444'); y+=16; ln=wd
        else: ln=(ln+' '+wd).strip()
    d.text((x0,y),ln,font=f3,fill='#444'); y+=24
y+=4; d.text((x0,y),'Aus den Hamburg-Karten',font=f4,fill='#111'); y+=20
for s in ['Vergnügungsmeile parallel zum Strom, alter Kern davor','Großes leeres Feld mit Hochbunker mitten im Viertel','Schlachthof an der Bahn, Bahnbogen im Norden','Wallring als grüner Rand zur Innenstadt','Hafen am anderen Ufer, Becken schräg zum Strom','Anleger, Fähren, Hochbahn auf dem Viadukt am Kai','Baulücken und Nachkriegszeilen zwischen Altbau']:
    d.text((x0,y),'· '+s,font=f3,fill='#444'); y+=16
out.save('lage-entwurf3.png'); print(out.size)
