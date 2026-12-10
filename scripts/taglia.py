# Taglia uno screenshot lungo in pezzi leggibili: python scripts/taglia.py file.png altezza_pezzo
import sys
from PIL import Image
f=sys.argv[1]; h=int(sys.argv[2]) if len(sys.argv)>2 else 1800
im=Image.open(f); W,H=im.size
n=0
for y in range(0,H,h):
    p=im.crop((0,y,W,min(H,y+h)))
    out=f.replace('.png',f'-p{n}.png'); p.save(out); print(out,p.size); n+=1
