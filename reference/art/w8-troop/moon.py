"""w8-far.webp, its moon taken out of it with its own sky, and the moon with its light and clouds as a piece of its own. Nothing made new."""
import os
import numpy as np
from PIL import Image, ImageFilter
A=os.environ['TROOP_IN']+'/'; O=os.environ['TROOP_OUT']+'/'
f=np.asarray(Image.open(A+'w8-far.webp').convert('RGB')).astype(float); H,W=f.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; cx,cy=818,317
# 1. without it: the sky's own colour, row by row, from where there is no moon (x 1560 to 1900), with that sky's own stars laid back
pure=np.median(f[:,1500:1680],1); pure[700:]=pure[700]
k=np.ones(41)/41; pure=np.stack([np.convolve(np.pad(pure[:,c],20,'edge'),k,'valid') for c in range(3)],1)
src=np.roll(f,(-0,-742),(0,1)); stars=np.clip(src-np.asarray(Image.fromarray(src.astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(float),0,255)*(yy<330)[...,None]
sky=pure[:,None,:]+stars
d=np.hypot((xx-cx)/1.5,(yy-cy)/1.0); m=np.clip((430-d)/170,0,1); m=m*m*(3-2*m); L=f.mean(-1)
rock=(L<62)&(yy>430); rock=np.asarray(Image.fromarray((rock*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255; m=(m*(1-rock))[...,None]
no=f*(1-m)+sky*m; Image.fromarray(np.clip(no,0,255).astype(np.uint8)).save(O+'far-no-moon.png')
# 2. the moon as a piece: what stands over that sky, soft at its edge
d2=np.hypot((xx-cx)/1.35,yy-cy); a=np.clip((400-d2)/150,0,1); a=a*a*(3-2*a)*np.clip(yy/70,0,1); disk=np.clip((230-np.hypot(xx-cx,yy-cy))/2,0,1); a=np.maximum(a,disk)*(1-rock); q=np.dstack([f,a*255]).astype(np.uint8)[0:720,270:1366]; Image.fromarray(q,'RGBA').save(O+'moon-piece.png'); print(q.shape)
