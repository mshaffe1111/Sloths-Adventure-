"""THE PLANK WALK (6-1's main; src/game/plankWalk.ts): three old planks, 74 by 28 px at 2.2 times that, cut from the game's own iron-bound board
(src/assets/w6to10/gemini/w9w10-bridges.webp, plank-hanging), turned level, its iron left out, its ends broken; two lashings of the rope they lie on.
  python3 tools/art/w6planks/cut.py"""
from PIL import Image, ImageDraw, ImageFilter
import json, random
import numpy as np
d=json.load(open('src/assets/w6to10/gemini/w9w10-bridges.json'))['frames']['plank-hanging']
b=Image.open('src/assets/w6to10/gemini/w9w10-bridges.webp').convert('RGBA').crop((int(d['x']),int(d['y']),int(d['x']+d['w']),int(d['y']+d['h'])))
r=b.rotate(-44.5,expand=True,resample=Image.BICUBIC)
W,H=163,62
# (between the irons: the two boards nearest us and their front edge)
box=(98,133,214,206)
src=r.crop(box); K=3
o=Image.new('RGBA',(3*170,70)); random.seed(6)
for i in range(3):
    m=src.transpose(Image.FLIP_LEFT_RIGHT) if i==1 else src
    m=m.crop((0,[14,18,10][i],m.width,m.height)).resize((W,H),Image.LANCZOS)
    a=np.asarray(m).astype(float)
    a[...,:3]=np.clip((a[...,:3]-20)*[1.28,1.36,1.18][i]+[26,20,34][i]*np.array([1,.93,.82]),0,255)
    m=Image.fromarray(a.astype('uint8'),'RGBA')
    # its outline: ends splintered, a bite or two out of its far edge
    mask=Image.new('L',(W*K,H*K),0); dr=ImageDraw.Draw(mask); P=[]
    x=4
    while x<W-4: P.append((x,3+random.uniform(0,3)+(5 if random.random()<.14 else 0))); x+=random.uniform(9,17)
    y=3
    while y<H-5: P.append((W-2-random.uniform(0,7),y)); y+=random.uniform(6,11)
    x=W-4
    while x>4: P.append((x,H-3-random.uniform(0,2))); x-=random.uniform(16,26)
    y=H-5
    while y>4: P.append((2+random.uniform(0,7),y)); y-=random.uniform(6,11)
    dr.polygon([(px*K,py*K) for px,py in P],fill=255)
    mask=mask.resize((W,H),Image.LANCZOS)
    ink=mask.filter(ImageFilter.MaxFilter(5))
    c=Image.new('RGBA',(170,70)); c.paste(Image.new('RGBA',(W,H),(38,24,22,255)),(3,4),ink); q=Image.new('RGBA',(W,H)); q.paste(m,(0,0)); q.putalpha(Image.fromarray(np.minimum(np.asarray(mask),np.asarray(m)[...,3])))
    c.alpha_composite(q,(3,4)); o.paste(c,(i*170,0))
o.save('src/assets/w6/planks.webp',quality=90,method=6); print(o.size)
# his two looks, down at the boards and up at us, from his own story sheet (a sheet of their own: his coat is laid over the whole of it)
h=Image.open('src/assets/hero/hero-story.webp').convert('RGBA'); f=Image.new('RGBA',(300,206))
f.paste(h.crop((0,1218,127,1405)),(2,17)); f.paste(h.crop((492,220,655,422)),(134,2))
f.save('src/assets/w6/plank-looks.webp',quality=92,method=6)
