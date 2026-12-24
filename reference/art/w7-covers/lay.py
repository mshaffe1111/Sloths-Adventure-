"""lay the covers of 12-23 on the strips as they are today: only where a cover stands is anything changed"""
import subprocess,io,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R='/home/user/Sloths-Adventure-'; D='src/assets/backdrops/'
g=lambda r,f: np.asarray(Image.open(io.BytesIO(subprocess.run(['git','-C',R,'show',f'{r}:{D}{f}.webp'],capture_output=True).stdout)).convert('RGBA')).astype(float)
for f in ('w7-far','w7-mid','w7-near','w7court-mid','w7dawn-far','w7dawn-mid','w7dusk-mid'):
    old=g('b57459dd3~1',f); im=Image.open(D+f+'.webp'); cur=np.asarray(im.convert('RGBA')).astype(float); cov=np.asarray(Image.open(f'{R}/reference/art/w7-covers/strips/{f}.webp').convert('RGBA')).astype(float)
    d=np.abs(cov*[1,1,1,1]-old).max(-1); d[(old[...,3]<8)&(cov[...,3]<8)]=0; m=d>26; m=nd.binary_opening(m,iterations=1); m=nd.binary_closing(np.pad(m,40),iterations=18)[40:-40,40:-40]; m=nd.binary_fill_holes(m); l,n=nd.label(m); s=nd.sum(m,l,range(1,n+1)); m=np.isin(l,1+np.where(s>900)[0]); m=nd.binary_dilation(m,iterations=7)
    k=np.clip(nd.gaussian_filter(m.astype(float),2)*1.6-.3,0,1)[...,None]; k[:, :8]=0; k[:, -8:]=0
    A=cur[...,3:]*(1-k)+cov[...,3:]*k; rgb=(cur[...,:3]*cur[...,3:]*(1-k)+cov[...,:3]*cov[...,3:]*k)/np.maximum(A,1e-3); out=np.dstack([np.where(A>0.5,rgb,0),A]); l,n=nd.label(m)
    b=[(q[1].start,q[0].start,q[1].stop,q[0].stop) for q in nd.find_objects(l)]
    o=Image.fromarray(np.clip(out,0,255).round().astype('uint8')); o=o.convert('RGB') if im.mode=='RGB' else o; o.save(D+f+'.webp',quality=92,method=6); print(f,im.mode,im.size,len(b),b[:4],round(m.mean(),4))
