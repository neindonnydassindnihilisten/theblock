#!/usr/bin/env python3
# THE BLOCK – Messgitter über ein Vorbildbild (Auswertung der Hamburger Karten, 15.11.2026). Vorbild: SB2–SB6 (Messwerkzeug, keine Bauregel)
# Aufruf: python3 -I gitter.py bild m_je_px x0 y0 x1 y1 schritt_m ausgabe [zoom]
import sys
from PIL import Image, ImageDraw
f,mpp,x0,y0,x1,y1,st,out=sys.argv[1:9]; zoom=float(sys.argv[9]) if len(sys.argv)>9 else 1
mpp=float(mpp);x0,y0,x1,y1=map(int,(x0,y0,x1,y1));st=float(st)
im=Image.open(f).convert('RGB').crop((x0,y0,x1,y1))
im=im.resize((int(im.width*zoom),int(im.height*zoom)))
d=ImageDraw.Draw(im)
step=st/mpp*zoom
i=0;x=0.0
while x<im.width:
    d.line([(x,0),(x,im.height)],fill=(0,160,255) if i%5 else (255,0,0),width=1)
    d.text((x+2,2),f"{int(i*st)}",fill=(255,0,0)); x+=step;i+=1
i=0;y=0.0
while y<im.height:
    d.line([(0,y),(im.width,y)],fill=(0,160,255) if i%5 else (255,0,0),width=1)
    d.text((2,y+2),f"{int(i*st)}",fill=(255,0,0)); y+=step;i+=1
im.save(out)
