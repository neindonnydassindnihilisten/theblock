# Skizze der neuen Lage von "Der Block" (Entwurf 1, 11.11.2026) - nur Plan, kein Spielinhalt
from PIL import Image, ImageDraw, ImageFont
S=2; W=512*S
im=Image.new('RGB',(W,W+90),'#e9e4d6'); d=ImageDraw.Draw(im)
def F(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        try: return ImageFont.truetype(p,n)
        except: pass
    return ImageFont.load_default()
f1,f2,f3=F(26),F(17),F(14)
P=lambda pts:[(x*S,y*S) for x,y in pts]
def poly(pts,c,o=None): d.polygon(P(pts),fill=c,outline=o)
def line(pts,c,w): d.line(P(pts),fill=c,width=int(w*S),joint='curve')
def txt(x,y,s,f=f2,c='#1c1c1c'):
    for i,l in enumerate(s.split('\n')):
        w=d.textlength(l,font=f); d.text((x*S-w/2,y*S+i*(f.size+3)),l,font=f,fill=c)
WAS='#8fb3c9'; GRUEN='#a9c48a'
# Wasser: Strom im Sueden, Bucht im Suedosten, Kanal im Westen
poly([(0,418),(120,424),(250,432),(330,428),(392,400),(430,352),(470,318),(512,300),(512,512),(0,512)],WAS)
poly([(0,470),(512,470),(512,512),(0,512)],'#7aa2bb')
# andere Seite (spaeter)
poly([(0,478),(110,484),(260,490),(400,480),(512,455),(512,512),(0,512)],'#cfcabb')
# Kanal
line([(96,0),(88,70),(70,150),(74,240),(92,330),(104,424)],WAS,13)
# hinter dem Kanal (Westen, spaeter: der alte Kiez)
poly([(0,0),(84,0),(78,70),(60,150),(64,240),(82,330),(94,418),(0,414)],'#d8d3c4')
# Viertel
V={'Platte':('#d9a79a',[(110,34),(430,34),(446,150),(300,128),(96,138)]),
   'Kanalviertel':('#e3c98f',[(84,178),(200,196),(206,300),(196,420),(112,420),(100,330),(82,240)]),
   'Brache':('#c9bfa6',[(206,166),(338,176),(332,246),(210,242)]),
   'Mitte':('#e8b77c',[(210,250),(332,254),(340,330),(326,424),(204,426),(212,300)]),
   'Ostkreuz':('#cfa3c2',[(346,180),(470,198),(466,286),(342,280)]),
   'Gewerbehof':('#b9b9b2',[(346,288),(512,288),(512,296),(468,314),(428,348),(394,392),(344,400)]),}
for k,(c,p) in V.items(): poly(p,c,'#6b6558')
# Hafenbecken und Kais
for x in (372,402,432): poly([(x,356+(x-372)*-.5),(x+14,348+(x-372)*-.5),(x+26,392+(x-372)*-.9),(x+12,400+(x-372)*-.9)],WAS)
# Gruen
poly([(120,44),(190,44),(186,96),(118,100)],GRUEN)      # Volkspark an der Platte
poly([(100,330),(112,420),(196,420),(196,404),(120,398),(110,330)],GRUEN) # Uferwiese
poly([(246,196),(292,200),(288,228),(244,224)],'#b7b08f') # Sandflaeche Brache
poly([(96,0),(512,0),(512,14),(96,14)],'#c7d1ad')           # Felder hinter dem Stadtring
# Bahndamm (Fernbahn + Gueter), Gleisfeld
line([(0,140),(100,146),(300,140),(420,160),(512,176)],'#5b5145',9)
line([(0,140),(100,146),(300,140),(420,160),(512,176)],'#8a7f70',3)
poly([(208,150),(338,158),(338,172),(206,164)],'#8a7f70')
# schnelle Strassen: Stadtring, Achse, Kaistrasse, Schraege
G='#3a3a3a'
line([(96,22),(512,22)],G,7)                                  # Stadtring (Nord)
line([(270,22),(272,140),(268,250),(266,330),(262,432)],G,6)  # Nord-Sued-Achse
line([(104,412),(200,416),(330,414),(388,384),(426,334),(512,292)],G,6) # Kaistrasse
line([(84,196),(206,246),(340,284),(512,284)],G,5)            # Ost-West mit Schraege
line([(408,22),(404,160),(400,286)],G,5)                      # Ost-Achse
line([(150,34),(152,146),(148,250),(150,416)],'#555',3.5)
line([(110,90),(440,96)],'#555',3.5); line([(206,330),(340,332)],'#555',3.5); line([(90,300),(206,300)],'#555',3.5)
# Hochbahn
HB=[(40,236),(84,240),(150,262),(240,286),(300,292),(380,250),(404,180),(396,100),(330,70),(240,66)]
line(HB,'#c0392b',4)
for x,y in [(84,240),(150,262),(268,290),(380,250),(404,170),(330,70)]: d.ellipse([x*S-9,y*S-9,x*S+9,y*S+9],fill='#fff',outline='#c0392b',width=4)
# Uebergaenge: Unterfuehrungen (Bahn), Bruecken (Kanal), Baustelle (Strom)
for x,y in [(152,144),(272,140),(404,158)]: d.rectangle([x*S-12,y*S-12,x*S+12,y*S+12],fill='#f4d03f',outline='#222',width=2)
for x,y in [(80,196),(76,240),(92,300)]: d.rectangle([x*S-14,y*S-8,x*S+14,y*S+8],fill='#fff',outline='#222',width=2)
line([(262,432),(260,458)],'#e67e22',6); line([(260,462),(259,476)],'#e67e22',2)
# Ausfahrten
def pfeil(x,y,dx,dy):
    line([(x,y),(x+dx*16,y+dy*16)],'#1a5fb4',4)
    d.polygon(P([(x+dx*22,y+dy*22),(x+dx*12-dy*7,y+dy*12+dx*7),(x+dx*12+dy*7,y+dy*12-dx*7)]),fill='#1a5fb4')
pfeil(498,22,1,0); pfeil(110,22,-1,0); pfeil(270,14,0,-1); pfeil(498,284,1,0); pfeil(58,196,-1,0); pfeil(8,140,-1,0); pfeil(500,176,1,0)
# Wahrzeichen (Platzhalter)
d.ellipse([356*S-16,404*S-16,356*S+16,404*S+16],fill='#222'); txt(356,395,'W',f2,'#fff')
# Beschriftung
txt(290,104,'PLATTE',f1); txt(290,118,'arm · 130 Benannte · die eine Crew',f3)
txt(146,330,'KANAL-\nVIERTEL',f1); txt(146,366,'einfach · 70',f3)
txt(272,180,'BRACHE',f1); txt(272,230,'altes Gleisfeld · 25',f3)
txt(300,350,'MITTE',f1); txt(300,366,'einfach · 85 · Start',f3)
txt(430,214,'OSTKREUZ',f1); txt(430,230,'einfach · 70',f3)
txt(440,300,'GEWERBEHOF',f2); txt(350,330,'HAFEN',f2); txt(402,312,'20',f3)
txt(180,446,'S T R O M',f1,'#2f5a73'); txt(470,410,'BUCHT',f2,'#2f5a73'); txt(470,424,'offenes\nMeer',f3,'#2f5a73')
txt(250,492,'ANDERES UFER – der zweite Stadtteil (später)',f2,'#6b6558')
txt(34,60,'später:\nder alte\nKiez',f3,'#6b6558'); txt(300,1,'Felder · Stadtring',f3,'#4d5a2c')
txt(262,446,'Brücke im Bau',f3,'#a04000')
# Legende
y=W+10
d.rectangle([0,W,W,W+90],fill='#fff')
L=[('#3a3a3a','schnelle Straße'),('#c0392b','Hochbahn'),('#5b5145','Bahndamm'),('#f4d03f','Unterführung'),('#ffffff','Kanalbrücke'),('#1a5fb4','Ausfahrt (Pendler)'),('#222222','W = Wahrzeichen')]
x=14
for c,s in L:
    d.rectangle([x,y+6,x+26,y+24],fill=c,outline='#222'); d.text((x+34,y+5),s,font=f3,fill='#111'); x+=int(d.textlength(s,font=f3))+62
d.text((14,y+42),'Der Block – neue Lage, Entwurf 1 (512 × 512 Felder). Zahlen = benannte Personen. Nur Skizze, noch nichts gebaut.',font=f3,fill='#333')
im.save('lage-entwurf1.png'); print(im.size)
