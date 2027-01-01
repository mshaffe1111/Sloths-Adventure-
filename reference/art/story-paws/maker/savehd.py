import os,glob,numpy as np
from PIL import Image
D='/home/user/Sloths-Adventure-/reference/art/story-paws/pages-hd/'; os.makedirs(D,exist_ok=True)
for f in sorted(glob.glob('hdnew/*.png')):
    n=os.path.basename(f)[:-4]; i=Image.open(f); i.save(D+n+'.webp',quality=90,method=6); o=np.asarray(Image.open(f'hd/{n}.webp').convert('RGBA')).astype(int); e=np.asarray(Image.open(D+n+'.webp').convert('RGBA')).astype(int); s=np.asarray(i).astype(int); same=(o==s).all(2)&(o[...,3]>200)
    print(n,i.size,os.path.getsize(f'hd/{n}.webp')//1024,'->',os.path.getsize(D+n+'.webp')//1024,'KB; untouched px mean diff',np.abs(o-e)[...,:3].max(2)[same].mean().round(2))
