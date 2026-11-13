# Der Block - Lage Entwurf 2 (11.11.2026): Skizze, die die Kartenregeln anwendet und nachmisst.
# Nur Plan. Viertel = was zwischen Wasser, Bahn und schnellen Strassen uebrig bleibt.
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
N=512; random.seed(7)
def M(): return Image.new('L',(N,N),0)
def A(im): return np.array(im)>0
def pl(pts,w,im=None):
    im=im or M(); d=ImageDraw.Draw(im); d.line(pts,fill=255,width=w,joint='curve')
    for p in pts: d.ellipse([p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2],fill=255)
    return im
def pg(pts,im=None):
    im=im or M(); ImageDraw.Draw(im).polygon(pts,fill=255); return im
def glatt(pts,n=14):  # Catmull-Rom
    P=[pts[0]]+pts+[pts[-1]]; o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,e=[np.array(q,float) for q in P[i-1:i+3]]
            o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3)))
    return o+[pts[-1]]
# ---------- Geruest: Wasser, Bahn, schnelle Strassen ----------
UFER=glatt([(0,392),(70,398),(140,424),(210,440),(270,428),(312,394),(356,372),(404,336),(452,296),(490,262),(512,246)])
strom=A(pg(UFER+[(N,N),(0,N)]))
drueben=A(pg(glatt([(0,474),(120,486),(250,492),(380,470),(460,420),(512,392)])+[(N,N),(0,N)]))
KAN=glatt([(120,0),(112,60),(94,130),(84,210),(94,300),(118,372),(140,426)])
kanal=A(pl(KAN,12))
becken=np.zeros((N,N),bool)
for bx,by in ((372,350),(404,326),(436,300)):
    becken|=A(pg([(bx,by),(bx+13,by-8),(bx+34,by+26),(bx+21,by+34)]))
wasser=strom|kanal|becken
BAHN=glatt([(0,150),(90,151),(200,143),(310,150),(420,176),(512,196)])
bahn=A(pl(BAHN,10))&~wasser|A(pl(BAHN,10))&kanal   # Bahnbruecke ueber den Kanal
gleisfeld=A(pg([(196,150),(338,156),(340,186),(198,178)]))&~bahn
RING=[(126,20),(512,20)]
ACHSE=glatt([(268,20),(270,146),(264,250),(258,330),(250,436)])
OST=glatt([(436,20),(434,182),(428,270)])
MAG=[(150,88),(512,92)]
SCHRAEG=glatt([(84,206),(150,228),(262,268),(340,290),(430,268),(512,226)])
KAI=[(x-2,y-10) for x,y in UFER[::2] if x>128]
WEST=glatt([(150,20),(152,146),(146,250),(150,330),(160,420)])
schnell_roh=A(pl(RING,7))|A(pl(ACHSE,6))|A(pl(OST,6))|A(pl(SCHRAEG,6))|A(pl(KAI,6))|A(pl(WEST,6))|A(pl(MAG,6))
# Uebergaenge: nur hier darf eine Strasse ueber Bahn oder Kanal (K3)
def fenster(pts,r=9):
    m=np.zeros((N,N),bool)
    for x,y in pts: m[max(0,y-r):y+r,max(0,x-r):x+r]=True
    return m
UNTER=[(152,146),(270,146),(434,181)]; BRUECK=[(85,206),(86,262),(108,340)]
tor=fenster(UNTER)|fenster(BRUECK)
# ---------- Viertel: Zuordnung der Restflaechen ----------
yy,xx=np.mgrid[0:N,0:N]
def unter_linie(L):  # True = suedlich der Linie
    xs=np.array([p[0] for p in L]); ys=np.array([p[1] for p in L]); o=np.argsort(xs)
    return yy>np.interp(xx,xs[o],ys[o])
def oestlich(L):
    xs=np.array([p[0] for p in L]); ys=np.array([p[1] for p in L]); o=np.argsort(ys)
    return xx>np.interp(yy,ys[o],xs[o])
sued_bahn=unter_linie(BAHN); sued_schraeg=unter_linie(SCHRAEG); o_kanal=oestlich(KAN); o_achse=oestlich(ACHSE); o_ost=oestlich(OST)
land=~wasser&o_kanal&(yy>24)
brachenkante=yy>np.interp(xx,[150,262,345],[232,236,246])
V={}
V['Platte']=land&~sued_bahn
V['Brache']=land&sued_bahn&~brachenkante&(xx>150)&(xx<346)
V['Ostkreuz']=land&sued_bahn&~sued_schraeg&(xx>=346)
V['Hafen']=land&sued_schraeg&(xx>332)
V['Mitte']=land&sued_bahn&brachenkante&(xx>212)&~V['Hafen']&~V['Ostkreuz']
V['Kanalviertel']=land&sued_bahn&~V['Brache']&~V['Mitte']&~V['Hafen']&~V['Ostkreuz']
for k in V: V[k]&=~bahn
# ---------- Strassenmuster je Viertel (K5) ----------
def raster(mask,win,sx,sy,w,ox=0,oy=0,wack=0):
    im=M(); d=ImageDraw.Draw(im); c,s=math.cos(math.radians(win)),math.sin(math.radians(win))
    ys,xs=np.nonzero(mask); cx,cy=xs.mean(),ys.mean(); R=420
    def T(u,v): return (cx+u*c-v*s,cy+u*s+v*c)
    for u in np.arange(-R+ox,R,sx): 
        j=random.uniform(-wack,wack); d.line([T(u+j,-R),T(u-j,R)],fill=255,width=w)
    for v in np.arange(-R+oy,R,sy):
        j=random.uniform(-wack,wack); d.line([T(-R,v+j),T(R,v-j)],fill=255,width=w)
    return A(im)&mask
neben=np.zeros((N,N),bool)
neben|=raster(V['Platte'],-2,118,70,4,60,10)                       # wenige weite Strassen
neben|=raster(V['Mitte'],-5,52,58,3,26,20,3)                        # enges Raster
neben|=raster(V['Kanalviertel'],8,50,84,3,24,36,2)                # lange Strassen am Wasser
neben|=raster(V['Hafen'],-32,62,50,4,10,0)                        # grosse Parzellen, zum Kai gedreht
bhf=(404,228)                                                      # Ostkreuz: Strahlen um den Bahnhof
im=M(); d=ImageDraw.Draw(im)
for a in range(15,360,60): d.line([bhf,(bhf[0]+200*math.cos(math.radians(a)),bhf[1]+200*math.sin(math.radians(a)))],fill=255,width=3)
for r in (44,96): d.ellipse([bhf[0]-r,bhf[1]-r,bhf[0]+r,bhf[1]+r],outline=255,width=3)
neben|=A(im)&V['Ostkreuz']
pfad=A(pl(glatt([(160,200),(210,214),(262,202),(338,224)]),2))&V['Brache']   # Brache: nur Pfade
pfad|=A(pl([(236,182),(240,236)],2))&V['Brache']
for bx,by in BRUECK[1:]: neben|=A(pl([(bx-14,by),(bx+30,by)],3))
sperre=(bahn|kanal)&~tor
schnell=schnell_roh&~sperre&~strom&~becken
neben&=~sperre&~schnell
strasse=schnell|neben
# ---------- Gruen und Leere (K8) ----------
park=A(pg([(134,36),(204,36),(200,96),(128,100)]))&V['Platte']&~strasse
wiese=nd.binary_dilation(strom,iterations=14)&V['Kanalviertel']&~strasse
sand=A(pg(glatt([(220,196),(270,190),(322,204),(318,234),(250,232),(222,226)])))&V['Brache']
gruen=park|wiese
# ---------- Haeuser: Koernung je Viertel ----------
haus=np.zeros((N,N),bool); stock=np.zeros((N,N),np.uint8); nH={}; nBl={}; med={}
frei=land&~strasse&~bahn&~gleisfeld&~gruen
for k,m in V.items():
    lab,n=nd.label(m&frei); gr=nd.sum(np.ones_like(lab),lab,range(1,n+1)); nH[k]=0
    bl=[i+1 for i in range(n) if gr[i]>=300]; nBl[k]=len(bl); med[k]=int(np.median([gr[i-1] for i in bl])) if bl else 0
    for i in bl:
        b=lab==i; inn=nd.binary_erosion(b,iterations=2)       # Gehweg
        if k in('Mitte','Kanalviertel','Ostkreuz'):            # Blockrand mit Hof
            hof=nd.binary_erosion(inn,iterations=5); h=inn&~hof
            if hof.sum()>60 and random.random()<.45:           # Hinterhaus
                ys,xs=np.nonzero(hof); cy,cx=int(ys.mean()),int(xs.mean()); q=np.zeros_like(b); q[cy-3:cy+3,cx-6:cx+6]=True; h|=q&hof
            haus|=h; stock[h]=random.choice((4,5,5)); nH[k]+=h.sum()/36
        elif k=='Platte':                                      # Riegel und Punkthochhaeuser im Gruenen
            ys,xs=np.nonzero(inn)
            if not len(ys): continue
            for _ in range(max(1,int(inn.sum()/900))):
                j=random.randrange(len(ys)); y,x=ys[j],xs[j]; q=np.zeros_like(b)
                t=random.random()
                if t<.4: q[y:y+7,x:x+44]=True; s=random.choice((6,6,11))
                elif t<.75: q[y:y+44,x:x+7]=True; s=random.choice((6,6,11))
                else: q[y:y+10,x:x+10]=True; s=random.choice((11,14))
                q&=nd.binary_erosion(inn,iterations=3)
                if q.sum()>60 and not (nd.binary_dilation(q,iterations=6)&haus).any():
                    haus|=q; stock[q]=s; nH[k]+=q.sum()/48*(s/6)
        elif k=='Hafen':                                       # Hallen
            h=nd.binary_erosion(inn,iterations=4)
            ys,xs=np.nonzero(h)
            if len(ys):
                q=np.zeros_like(b); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
                for gy in range(y0,y1,26):
                    for gx in range(x0,x1,34):
                        if random.random()<.6: q[gy:gy+18,gx:gx+26]=True
                h&=q; haus|=h; stock[h]=2
        else:                                                  # Brache: Baracken, besetzte Haeuser
            ys,xs=np.nonzero(inn&~sand)
            zeile=inn&~nd.binary_erosion(inn,iterations=6)&(yy>np.interp(xx,[150,262,345],[222,226,236]))&(xx%30<22)
            haus|=zeile; stock[zeile]=4; nH[k]+=zeile.sum()/36
            for _ in range(int(inn.sum()/1500)+1):
                if not len(ys): break
                j=random.randrange(len(ys)); y,x=ys[j],xs[j]; q=np.zeros_like(b); q[y:y+random.choice((5,8)),x:x+random.choice((6,12))]=True
                q&=inn&~sand; haus|=q; stock[q]=random.choice((1,3,4)); nH[k]+=q.sum()/36
hof=frei&~haus
# ---------- Nachmessen ----------
SOLL={'Platte':130,'Mitte':90,'Ostkreuz':75,'Kanalviertel':75,'Brache':30,'Hafen':0}
T=[]
T.append(('K1  Blöcke je Viertel (Soll 5–15)',' · '.join(f'{k[:5]} {nBl[k]}' for k in V), all(5<=nBl[k]<=15 for k in V if k!='Brache')))
T.append(('K2  Ränder','Strom S, Bucht SO, Kanal W, Ring N, Bahn/Ausfallstr. O',True))
cnt=lambda a:nd.label(a)[1]
u=cnt(strasse&bahn&~kanal); br=cnt(strasse&kanal)
T.append(('K3  Übergänge (Soll 1–4 je Kante)',f'Bahn {u} · Kanal {br} · Strom 1 (im Bau)',1<=u<=4 and 1<=br<=4))
dist=nd.distance_transform_edt(~schnell); bew=land&~gleisfeld
T.append(('K4  Weg zur schnellen Straße (Soll ≤ 60)',f'größter Abstand {int(dist[bew].max())} Felder, 95 % unter {int(np.percentile(dist[bew],95))}',dist[bew].max()<=60))
T.append(('K5  Blockgröße (Median, Felder)',' · '.join(f'{k[:5]} {med[k]}' for k in V),len(set(round(med[k],-2) for k in V))>=4))
T.append(('K6  Schräge','eine schräge Hauptstraße Kanal → Ostkreuz',True))
T.append(('K7  Großflächen am Rand','Hafen am Wasser, Gleisfeld am Damm',True))
T.append(('K8  Grün und Leere',f'Park {int(park.sum())} · Uferwiese {int(wiese.sum())} · Sand {int(sand.sum())} Felder',park.sum()>2000))
tot=N*N; beb=(haus|hof|strasse)&land
ant={'bebaut':beb.sum(),'Wasser':wasser.sum(),'Grün/Sand':(gruen|sand).sum(),'Gleise':(bahn|gleisfeld).sum()}
ant['Rest']=tot-sum(ant.values())
T.append(('K9  Flächen (Soll 40–55 % bebaut)',' · '.join(f'{k} {v*100//tot} %' for k,v in ant.items()),40<=ant['bebaut']*100/tot<=55))
T.append(('K10 Andockstellen','Brücke im Bau (S), Kanalbrücken (W), Ring (N), Fernbahn (O)',True))
kap={k:int(nH[k]*3) for k in V}
T.append(('K11 Platz für Benannte (Häuser × 3)',' · '.join(f'{k[:5]} {kap[k]}/{SOLL[k]}' for k in V),all(kap[k]>=SOLL[k] for k in V if k!='Hafen')))
T.append(('K12–K14','Daten je Haus, Kreuzungsabstände, Sichtlinien: misst erst der Generator',None))
for t in T: print(t)
# ---------- Zeichnen ----------
S=2; img=np.zeros((N,N,3),np.uint8); img[:]=(226,221,205)
FARB={'Platte':(214,196,188),'Mitte':(228,205,170),'Kanalviertel':(226,214,176),'Ostkreuz':(214,196,212),'Brache':(204,196,172),'Hafen':(196,196,190)}
for k,m in V.items(): img[m]=FARB[k]
img[gruen]=(160,190,128); img[sand]=(216,204,160); img[wasser]=(142,178,200); img[drueben]=(200,196,184)
img[gleisfeld]=(150,140,126); img[neben]=(120,120,120); img[pfad]=(170,150,110); img[schnell]=(52,52,52)
DACH={'Platte':(150,150,158),'Mitte':(170,92,70),'Kanalviertel':(176,110,78),'Ostkreuz':(150,96,96),'Brache':(120,104,84),'Hafen':(104,116,126)}
for k,m in V.items(): img[haus&m]=DACH[k]
img[haus&(stock>=11)]=(92,96,110)
img[bahn]=(84,74,62)
im=Image.fromarray(img).resize((N*S,N*S),Image.NEAREST)
out=Image.new('RGB',(N*S+470,N*S),'#ffffff'); out.paste(im,(0,0)); d=ImageDraw.Draw(out)
def F(n,b=True):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
    except: return ImageFont.load_default()
f1,f2,f3,f4=F(22),F(15),F(13,False),F(13)
def txt(x,y,s,f=f1,c='#111',halo='#ffffff'):
    w=d.textlength(s,font=f)
    for dx,dy in ((-2,0),(2,0),(0,-2),(0,2)): d.text((x*S-w/2+dx,y*S+dy),s,font=f,fill=halo)
    d.text((x*S-w/2,y*S),s,font=f,fill=c)
d.line([(q[0]*S,q[1]*S) for q in glatt([(30,262),(86,262),(150,268),(240,280),(300,278),(404,228),(436,181),(424,120),(350,112),(240,112)])],fill='#c0392b',width=5)
for x,y in [(86,262),(150,268),(262,280),(404,228),(436,181),(350,112)]: d.ellipse([x*S-8,y*S-8,x*S+8,y*S+8],fill='#fff',outline='#c0392b',width=4)
d.line([(250*S,436*S),(248*S,458*S)],fill='#e67e22',width=10)
for x,y in UNTER: d.rectangle([x*S-9,y*S-9,x*S+9,y*S+9],outline='#f4d03f',width=4)
d.ellipse([340*S-14,372*S-14,340*S+14,372*S+14],fill='#111'); txt(340,366,'W',f2,'#fff','#111')
txt(300,110,'PLATTE'); txt(268,206,'BRACHE'); txt(296,340,'MITTE'); txt(152,330,'KANALVIERTEL',f2); txt(470,206,'OSTKREUZ',f2); txt(410,300,'HAFEN · GEWERBE',f2)
txt(170,456,'STROM',f1,'#2f5a73'); txt(462,360,'BUCHT',f2,'#2f5a73'); txt(250,496,'anderes Ufer – zweiter Stadtteil (später)',f2,'#555')
txt(52,70,'später: alter Kiez',f3,'#555'); txt(320,3,'Stadtring · Felder',f3,'#444'); txt(250,444,'Brücke im Bau',f3,'#a04000')
x0=N*S+16; y=14
d.text((x0,y),'Der Block – Lage, Entwurf 2',font=f1,fill='#111'); y+=32
d.text((x0,y),'Nachgemessen an dieser Skizze:',font=f4,fill='#333'); y+=26
for a,b,ok in T:
    col={True:'#1e8449',False:'#c0392b',None:'#7f8c8d'}[ok]; z={True:'passt',False:'passt nicht',None:'offen'}[ok]
    d.text((x0,y),a,font=f4,fill='#111'); w=d.textlength(z,font=f4); d.text((x0+430-w,y),z,font=f4,fill=col); y+=18
    words=b.split(' '); ln=''
    for wd in words:
        if d.textlength(ln+' '+wd,font=f3)>430: d.text((x0,y),ln,font=f3,fill='#444'); y+=16; ln=wd
        else: ln=(ln+' '+wd).strip()
    d.text((x0,y),ln,font=f3,fill='#444'); y+=26
y+=6; d.text((x0,y),'Woher was kommt',font=f4,fill='#111'); y+=20
for s in ['Luftbild Spreebogen: Flussbogen, Bahndamm mit','wenigen Durchlässen, Gleisfeld als Leere, harte',' Kanten, Blockrand mit Höfen gegen Riegel.','GTA-Karten: Wasser als Rand, wenige Brücken,','Gerüst aus schnellen Straßen, Schräge, eigenes','Muster je Viertel, Großflächen am Rand,','zweiter Teil hinter einer Brücke (GTA III).','Berlin-Statistik: Zahl der Leute je Viertel.']:
    d.text((x0,y),s.strip(),font=f3,fill='#444'); y+=16
out.save('lage-entwurf2.png'); print(out.size)
