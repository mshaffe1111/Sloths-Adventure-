# the moon, its halo and its light on the water out of w6night's sky and far strips (a World 8 copy): each row carried straight across from both sides
import numpy as np
from PIL import Image, ImageFilter
k=2159/1400; rng=np.random.default_rng(8)
def smooth(v,n):  # along y
    w=np.ones(n)/n; p=np.pad(v,((n//2,n//2),(0,0)),'edge'); return np.stack([np.convolve(p[:,c],w,'valid')[:len(v)] for c in range(3)],1)
def fill(a,x0,x1,y0,y1,soft=60,n=41,grain=1.2,fade=0):
    x0,x1=int(x0*k),int(x1*k); H=a.shape[0]; y1=min(y1,H)
    L=smooth(np.percentile(a[y0:y1,x0-190:x0-4],40,1),n); R=smooth(np.percentile(a[y0:y1,x1+4:x1+190],40,1),n)
    u=np.linspace(0,1,x1-x0)[None,:,None]; u=u*u*(3-2*u); f=L[:,None]*(1-u)+R[:,None]*u; f+=rng.normal(0,grain,f.shape[:2])[...,None]
    m=np.minimum(1,np.minimum(np.arange(x1-x0),np.arange(x1-x0)[::-1])/soft)[None,:,None]; m=m*m*(3-2*m)
    if fade: e=np.minimum(1,np.arange(y1-y0)[::-1]/fade)[:,None,None]; m=m*e*e*(3-2*e)
    a[y0:y1,x0:x1]=a[y0:y1,x0:x1]*(1-m)+f*m
B='src/assets/backdrops/'
s=np.asarray(Image.open(B+'w6night-sky.webp').convert('RGB')).astype(float).copy(); fill(s,640,1190,0,513,soft=120,n=91)
Image.fromarray(np.clip(s,0,255).astype('uint8')).save(B+'w8deep-sky.webp',quality=90)
f=np.asarray(Image.open(B+'w6night-far.webp').convert('RGB')).astype(float).copy()
y=lambda d:int((d-352)*k)
fill(f,640,1160,0,y(590),soft=120,n=91,fade=90); fill(f,640,1130,y(913),1302,soft=40,n=31,grain=0.8)
Image.fromarray(np.clip(f,0,255).astype('uint8')).save(B+'w8deep-far.webp',quality=90)
