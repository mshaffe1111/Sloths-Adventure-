import numpy as np,os,re
from PIL import Image
R='/home/user/Sloths-Adventure-/'; D=R+'reference/art/story-paws/pages/'; os.makedirs(D,exist_ok=True)
for a in(4,5,6):
    o=np.asarray(Image.open(f'cels-{a}.webp').convert('RGBA')).astype(int); nw=Image.open(f'new-{a}.png'); n=np.asarray(nw).astype(int); ch=(np.abs(o-n).max(2)>0); print(a,nw.size,'changed px',ch.sum(),'alpha same',(o[...,3]==n[...,3]).all())
    if not ch.any(): continue
    nw.save(D+f'cels-{a}.webp',quality=90,method=6); e=np.asarray(Image.open(D+f'cels-{a}.webp').convert('RGBA')).astype(int); v=(~ch)&(o[...,3]>200); d=np.abs(o-e)[...,:3].max(2)[v]; print('  kb',os.path.getsize(f'cels-{a}.webp')//1024,'->',os.path.getsize(D+f'cels-{a}.webp')//1024,'elsewhere: mean diff',d.mean().round(2),'p99',np.percentile(d,99),'alpha max diff',np.abs(o-e)[...,3].max())
