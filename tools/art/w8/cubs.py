"""8-9's little ones, tried with the jaguar cub of 3-9 ($0, nothing generated): its iron collar painted out, its worried brows off, a small smile; who waits is paler than who runs. A trial for one still, not art for the game.
     python3 tools/art/w8/cubs.py <the same scratch folder as graystill.py>"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy import ndimage
A='src/assets/w3-39/'; O=os.path.join(sys.argv[1],''); os.makedirs(O,exist_ok=True); S=O
def collar(a):
    r,g,b,al=[a[...,i].astype(float) for i in range(4)]; mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
    gray=(al>120)&(mx-mn<26)&(mx>52)&(mx<205)&(b>=r-14)
    lab,n=ndimage.label(ndimage.binary_dilation(gray,iterations=1)); sz=ndimage.sum(np.ones(lab.shape),lab,range(1,n+1)); m=lab==1+int(np.argmax(sz)); return m
# ---- without the collar, without the worry
K=4
def disk(r): y,x=np.mgrid[-r:r+1,-r:r+1]; return x*x+y*y<=r*r
def bare(n,spots):
    a=np.array(Image.open(A+f'cub-{n}.webp').convert('RGBA')).astype(float); m=collar(a); al=a[...,3]>120; near=ndimage.binary_dilation(m,disk(9)); wide=ndimage.binary_dilation(m,disk(3))&al
    sil=np.where(near,ndimage.binary_opening(al,disk(7)),al) ; sil=ndimage.binary_opening(sil,disk(1))|(al&~near)
    lum=a[...,:3].max(-1); fur=al&~ndimage.binary_dilation(m,disk(4))&(lum>150); idx=ndimage.distance_transform_edt(~fur,return_distances=False,return_indices=True); fill=a[...,:3][idx[0],idx[1]]; w=wide.astype(float)
    sm=np.stack([ndimage.gaussian_filter(fill[...,i],1.1) for i in range(3)],-1); k=ndimage.gaussian_filter(w,.8)[...,None]; k=np.maximum(k,w[...,None]); a[...,:3]=a[...,:3]*(1-k)+sm*k
    # (the neck's outline, drawn smooth: at four times the size, then small again)
    B=ndimage.zoom(ndimage.gaussian_filter(sil.astype(float),1.6),K,order=1); on=B>.5; ink=on&(ndimage.distance_transform_edt(on)<3.1*K); sm4=lambda q:np.array(Image.fromarray((q*255).astype('uint8')).resize((a.shape[1],a.shape[0]),Image.LANCZOS)).astype(float)/255
    A4,I4=sm4(on),sm4(ink); zone=np.clip(ndimage.gaussian_filter((ndimage.binary_dilation(m,disk(6))).astype(float),1.2)*1.6,0,1); a[...,:3]=a[...,:3]*(1-(I4*zone)[...,None])+np.array([14,10,10])*(I4*zone)[...,None]; a[...,3]=a[...,3]*(1-zone)+255*A4*zone
    im=Image.fromarray(a.clip(0,255).astype('uint8')); big=Image.new('RGBA',(im.width*K,im.height*K)); d=ImageDraw.Draw(big)
    for x,y,p,q,t in spots:
        e=Image.new('RGBA',big.size); ImageDraw.Draw(e).ellipse(((x-p)*K,(y-q)*K,(x+p)*K,(y+q)*K),fill=(42,26,24,255)); big.alpha_composite(e.rotate(t,center=(x*K,y*K),resample=Image.BICUBIC))
    im.alpha_composite(big.resize(im.size,Image.LANCZOS)); return im
def patch(im,x,y,p,q,frm):
    c=im.getpixel(frm)[:3]+(255,); m=Image.new('L',im.size,0); ImageDraw.Draw(m).ellipse((x-p,y-q,x+p,y+q),fill=255); m=m.filter(ImageFilter.GaussianBlur(.9)); im.paste(Image.new('RGBA',im.size,c),(0,0),m)
def draw(im,f):
    b=Image.new('RGBA',(im.width*K,im.height*K)); f(ImageDraw.Draw(b)); im.alpha_composite(b.resize(im.size,Image.LANCZOS))
INK=(28,18,18,255)
def lid(im,x,y,p,q,frm,shut=.55):
    """the upper part of the eye under a lid of its own fur"""
    c=im.getpixel(frm)[:3]+(255,); m=Image.new('L',(im.width*K,im.height*K),0); d=ImageDraw.Draw(m); d.ellipse(((x-p-1)*K,(y-q-1)*K,(x+p+1)*K,(y+q+1)*K),fill=255); cut=y-q+2*q*shut; e=Image.new('L',m.size,0); ImageDraw.Draw(e).polygon([(0,0),(m.width,0),(m.width,cut*K)]+[((x+p*1.3*np.cos(t))*K,(cut+3.2*np.sin(t))*K) for t in np.linspace(0,np.pi,16)]+[(0,cut*K)],fill=255)
    from PIL import ImageChops
    im.paste(Image.new('RGBA',im.size,c),(0,0),ImageChops.multiply(m,e).resize(im.size,Image.LANCZOS)); draw(im,lambda d:d.line([((x+(p+1.5)*np.cos(t))*K,(cut+3.2*np.sin(t))*K) for t in np.linspace(0,np.pi,20)],fill=INK,width=int(3*K),joint='curve'))
def smile(im,x,y,w,frm):
    patch(im,x,y,w+1,4,frm); draw(im,lambda d:(d.arc(((x-w)*K,(y-7)*K,(x+.4)*K,(y+2.5)*K),35,165,fill=INK,width=int(1.9*K)),d.arc(((x-.4)*K,(y-7)*K,(x+w*.8)*K,(y+2.5)*K),15,145,fill=INK,width=int(1.9*K))))
sit=bare('sit',[(104,84,4,6,20),(122,92,4,3,0)]); patch(sit,141,28,9,6,(130,36)); smile(sit,165,71,8,(150,78))
run=bare('pounce',[(134,104,3,5,-20),(142,128,4,3,-40)]); patch(run,179,86,8,6,(168,92));
lie=bare('lie',[(141,58,3,5,0),(147,78,3,4,-20)])
st=bare('stride',[(156,86,4,6,15),(180,104,5,4,-10),(196,112,4,3,0)]); patch(st,206,32,10,7,(192,42)); smile(st,235,82,9,(216,90))
smile(run,200,133,8,(188,124))
def clean(im):
    a=np.array(im); lab,n=ndimage.label(ndimage.binary_dilation(a[...,3]>70,iterations=1)); z=ndimage.sum(np.ones(lab.shape),lab,range(1,n+1)); a[...,3][lab!=1+int(np.argmax(z))]=0; return Image.fromarray(a)
def pale(im,k=.42):
    """who waits is paler than who runs (ruled for the gray toy: cream and orange)"""
    a=np.array(im).astype(float); L=(a[...,:3]@[.3,.59,.11])[...,None]/255; c=np.array([246,226,186.])*np.clip(L*1.25,0,1); w=np.clip((L-.25)/.2,0,1)*k; a[...,:3]=a[...,:3]*(1-w)+c*w; return Image.fromarray(a.clip(0,255).astype('uint8'))
sit,run,lie,st=pale(clean(sit)),clean(run),pale(clean(lie),.3),clean(st)
im=Image.new('RGB',(1650,1250),(92,104,134))
for (n,q),(x,y) in zip((('cubSit',sit),('cubRun',run),('cubLie',lie),('cubWalk',st)),((0,0),(800,0),(0,640),(820,640))): q.save(O+n+'.png'); q=q.resize((q.width*3,q.height*3),Image.LANCZOS); im.paste(q,(x,y),q)
im.save(S+'cub2.png')
