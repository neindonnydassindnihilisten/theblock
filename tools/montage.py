"""Mehrere Screenshots zu einem Übersichtsbild zusammenlegen: python3 tools/montage.py aus.png a.png b.png ... (2 Spalten, halbe Größe)"""
import sys
from PIL import Image
out,fs=sys.argv[1],sys.argv[2:]
ims=[Image.open(f).convert('RGB') for f in fs];w,h=ims[0].size;s=.5;W,H=int(w*s),int(h*s);cols=2;rows=(len(ims)+1)//2
M=Image.new('RGB',(W*cols,H*rows),'white')
for i,im in enumerate(ims):M.paste(im.resize((W,H),Image.LANCZOS),((i%cols)*W,(i//cols)*H))
M.save(out)
