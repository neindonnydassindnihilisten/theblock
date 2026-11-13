"""Waffenblätter (2x2 auf Weiß) in Einzelbilder schneiden: art/weap/src/<blatt>.webp -> art/weap/<waffe>.webp"""
import numpy as np
from PIL import Image
from scipy import ndimage
SHEETS={'a':['revolver','pistole','mp','kalasch'],'b':['sniper','flinte','abgesaegt','rakete'],'c':['flamme','granate','tinte','blitz'],'d':['baseball','messer','schlagring','machete']}
for sh,names in SHEETS.items():
    im=Image.open(f'art/weap/src/{sh}.webp').convert('RGB');a=np.asarray(im).astype(int);H,W=a.shape[:2]
    fg=~((a.min(axis=2)>205)&((a.max(axis=2)-a.min(axis=2))<30))
    fg[:6]=fg[-6:]=False;fg[:,:6]=fg[:,-6:]=False
    fg=ndimage.binary_opening(fg,iterations=1)
    for qi,name in enumerate(names):
        y0,x0=(qi//2)*H//2,(qi%2)*W//2;sub=fg[y0:y0+H//2,x0:x0+W//2]
        lab,n=ndimage.label(ndimage.binary_dilation(sub,iterations=4));sz=ndimage.sum(sub,lab,range(1,n+1))
        keep=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>sz.max()*.04])&ndimage.binary_dilation(sub,iterations=1)
        keep=ndimage.binary_closing(keep,iterations=3)&ndimage.binary_dilation(sub,iterations=4);holes=ndimage.binary_fill_holes(keep)&~keep;hl,hn=ndimage.label(holes)
        if hn:hs=ndimage.sum(holes,hl,range(1,hn+1));keep|=np.isin(hl,[i+1 for i,v in enumerate(hs) if v<700])  # Glanzlichter füllen, große Löcher (Schlagring) bleiben
        ys,xs=np.where(keep);m=4;yy0,yy1,xx0,xx1=max(0,ys.min()-m),min(sub.shape[0],ys.max()+m),max(0,xs.min()-m),min(sub.shape[1],xs.max()+m)
        crop=np.asarray(im)[y0+yy0:y0+yy1,x0+xx0:x0+xx1];al=ndimage.gaussian_filter(keep[yy0:yy1,xx0:xx1].astype(float),.6)
        out=Image.fromarray(np.dstack([crop,np.clip(al*255,0,255).astype(np.uint8)]),'RGBA')
        if out.width>300:out=out.resize((300,round(out.height*300/out.width)),Image.LANCZOS)
        out.save(f'art/weap/{name}.webp',quality=90);print(name,out.size)
