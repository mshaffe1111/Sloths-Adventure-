"""w8-far.webp, its moon taken out of it with its own sky, and the moon with its light and clouds as a piece of its own. Nothing made new."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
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
# 2. the moon as a piece: what stands over that sky, soft at its edge. Where a rock stood before its light, the light of the other side, turned round
g=f.copy(); r2=np.asarray(Image.fromarray((rock*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(3))).astype(float)/255; r2=np.clip(r2*1.6,0,1)
mir=f[:,np.clip(2*cx-np.arange(W),0,W-1)]; r2=(r2*(xx<cx))[...,None]; g=g*(1-r2)+mir*r2
d2=np.hypot((xx-cx)/1.35,yy-cy); a=np.clip((400-d2)/150,0,1); a=a*a*(3-2*a)*np.clip(yy/70,0,1); disk=np.clip((230-np.hypot(xx-cx,yy-cy))/2,0,1); a=np.maximum(a,disk); q=np.dstack([g,a*255]).astype(np.uint8)[0:720,270:1366]; Image.fromarray(q,'RGBA').save(O+'moon-piece.png'); print(q.shape)
# 3. the land by itself (rocks and wood), to stand before that moon: all that is darker than its own row of sky, no speck of it
dark=np.clip((pure[:,None,:]-no).mean(-1)/7-.6,0,1)*(yy>300)
b=Image.fromarray((dark*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)); land=np.asarray(b).astype(float)/255; solid=land.copy(); solid[900:]=1
for y in range(860,900): solid[y]=np.maximum(solid[y],(y-860)/40)
hard=Image.fromarray(((solid>.5)*255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9)); 
for q in ((0,0,W,336),(0,0,100,704),(0,0,132,622),(0,0,192,592),(2262,0,2342,750),(2212,0,2262,480)): ImageDraw.Draw(hard).rectangle(q,fill=0)  # (cloud and a darker sky, no land)
ImageDraw.floodfill(hard,(5,5),128); soft=np.asarray(Image.fromarray(((np.asarray(hard)!=128)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(float)
Image.fromarray(np.dstack([np.clip(no,0,255),soft]).astype(np.uint8),'RGBA').save(O+'far-land.png')
