"""8-9's gray hour, a still (sideways, and upright beside it), all from our own paint: python3 reference/qa-reports/ENG-W89/greyhour.py
The wood is w8-mid: the fade in its alpha is undone (the paint under it is whole), and the straight cut at its top is covered with one leaf clump of its own, turned and stretched. The far trees are the same wood, small and pale."""
from PIL import Image, ImageOps, ImageFilter
import numpy as np, os
H=720; HERE=os.path.dirname(os.path.abspath(__file__)); B=os.path.join(HERE,'../../../src/assets/backdrops/')
def L(n,l,h=H):
    im=Image.open(f'{B}{n}-{l}.webp').convert('RGBA'); return im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
def tint(im,lo,hi,k):
    a=im.getchannel('A'); c=ImageOps.colorize(ImageOps.grayscale(im.convert('RGB')),lo,hi); r=Image.blend(im.convert('RGB'),c,k).convert('RGBA'); r.putalpha(a); return r
def sky(W):
    ys=[0,.25,.44,.56,.63,1]; cs=[(88,102,134),(130,143,166),(190,196,196),(232,231,216),(226,224,212),(140,146,164)]
    t=np.linspace(0,1,H); g=np.stack([np.interp(t,ys,[c[i] for c in cs]) for i in range(3)],1); g=np.repeat(g[:,None,:],W,axis=1)+np.random.default_rng(1).uniform(-.8,.8,(H,W,1)); return Image.fromarray(g.clip(0,255).astype('uint8')).convert('RGBA')
def fog(W,mid,wide,k,c=(200,204,210)):
    yy=np.arange(H)[:,None]/H; f=np.zeros((H,W,4),'uint8'); f[...,:3]=c; f[...,3]=(k*np.clip(1-np.abs(yy-mid)/wide,0,1)**1.3*np.ones((1,W))).astype('uint8'); return Image.fromarray(f)
def whole(h=H):
    im=L('w8','mid',h); a=np.array(im).astype(float); m=a[...,3].max(axis=1)/255; top=int(.262*h); ramp=np.where(m<.02,1,m)[:,None]; end=int(.41*h)
    al=a[...,3].copy(); al[:end]=np.clip(al[:end]/np.maximum(ramp[:end],.02),0,255); al[:top]=0; a[...,3]=al; return Image.fromarray(a.astype('uint8'))
from PIL import ImageDraw
def cut(im,pts):
    x0=min(p[0] for p in pts); y0=min(p[1] for p in pts); x1=max(p[0] for p in pts); y1=max(p[1] for p in pts); m=Image.new('L',(im.width*2,im.height*2)); ImageDraw.Draw(m).polygon([(a*2,b*2) for a,b in pts],fill=255); m=m.resize(im.size,Image.LANCZOS)
    c=im.copy(); a=np.array(im)[...,3].astype(float)*np.array(m)/255; c.putalpha(Image.fromarray(a.astype('uint8'))); return c.crop((x0,y0,x1,y1))
def one(c):
    '''only the biggest piece of it: no scraps in the air'''
    a=np.array(c); on=a[...,3]>90; h,w=on.shape; lab=np.zeros((h,w),int); best=(0,0); n=0
    for y in range(h):
        for x in range(w):
            if on[y,x] and not lab[y,x]:
                n+=1; st=[(y,x)]; lab[y,x]=n; k=0
                while st:
                    p,q=st.pop(); k+=1
                    for d,e in((p+1,q),(p-1,q),(p,q+1),(p,q-1)):
                        if 0<=d<h and 0<=e<w and on[d,e] and not lab[d,e]: lab[d,e]=n; st.append((d,e))
                best=max(best,(k,n))
    keep=Image.fromarray(((lab==best[1])*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)); a[...,3]=np.minimum(a[...,3],np.array(keep)); return Image.fromarray(a)
def soft(c,bottom=.5,left=0,right=0):
    a=np.array(c).astype(float); h,w=a.shape[:2]; y=np.linspace(1,0,h)[:,None]; x=np.arange(w)[None,:]; k=np.clip(y/bottom,0,1); k=k*k*(3-2*k)*np.ones((1,w))
    if left: k=k*np.clip(x/left,0,1)
    if right: k=k*np.clip((w-1-x)/right,0,1)
    a[...,3]*=k; return Image.fromarray(a.astype('uint8'))
def lobes(im):
    B=cut(im,[(806,300),(806,256),(842,232),(872,209),(912,209),(912,300)]); A=cut(im,[(602,229),(660,229),(735,270),(735,318),(602,318)]); C=cut(im,[(26,268),(45,259),(68,247),(86,258),(104,274),(146,284),(146,322),(26,322)])
    w=B.width+A.width-26; m=Image.new('RGBA',(w,112)); t=Image.new('RGBA',m.size); t.paste(soft(A,.01,22),(B.width-26,0)); m.paste(B,(0,8)); m=Image.alpha_composite(m,t); m=one(m.crop((0,0,w,92)))
    return [soft(m,.38)]
def crowned(seed=3):
    im=whole(H); top=int(.262*H)+1; W=im.width; al=np.array(im)[top+1,:,3]>100; r=np.random.default_rng(seed); ls=lobes(im); o=im.copy(); runs=[]; s=None
    for x in range(W+1):
        on=x<W and al[x]
        if on and s is None: s=x
        if not on and s is not None: runs.append((s,x)); s=None
    # (one crown goes on where the picture begins again)
    if len(runs)>1 and runs[0][0]==0 and runs[-1][1]==W: a=runs.pop(); runs[0]=(a[0]-W,runs[0][1])
    js=[]; 
    for a,b in runs:
        if js and a-js[-1][1]<46: js[-1]=(js[-1][0],b)
        else: js.append((a,b))
    def stamp(x,y,k,flip,q):
        nonlocal o
        q=q.rotate(r.uniform(-9,9),Image.BICUBIC,expand=True); w,hh=int(q.width*k*r.uniform(.92,1.25)),int(q.height*k*r.uniform(.85,1.1)); q=q.resize((w,hh),Image.LANCZOS); q=ImageOps.mirror(q) if flip else q
        for ox in(0,W,-W):
            px=int(x-w/2)+ox
            if -w<px<W: t=Image.new('RGBA',o.size); t.paste(q,(px,int(y))); o=Image.alpha_composite(o,t)
    for a,b in js:
        L0=b-a
        if L0<60: stamp((a+b)/2,top-14,.42,r.random()<.5,ls[0]); continue
        rise=min(40,L0*.1)
        for row in(1,0):
            step=84; n=max(1,round((L0-40*row)/step)); 
            for i in range(n):
                u=(i+.5+(r.random()-.5)*.3)/n; x=a+20*row+u*(L0-40*row); dome=1-(2*(x-a)/L0-1)**2; k=.8+.5*dome*(.4+.6*r.random())+.2*r.random(); q=ls[0]
                y=top+2-rise*dome*row-(12+18*dome+8*r.random()); stamp(x,y,k,r.random()<.5,q)
    return o
def across(im,x0,W):
    o=Image.new('RGBA',(W,im.height)); x=-(x0%im.width)
    while x<W: o.paste(im,(x,0)); x+=im.width
    return o
def put(c,im,y): t=Image.new('RGBA',c.size); t.paste(im,(0,y)); c.alpha_composite(t)
wd=crowned()
def pic(W,x0):
    c=sky(W)
    for k,lo,hi,base,x,f in [(.40,(158,168,186),(186,193,205),.73,300,.0),(.58,(118,127,152),(160,168,184),.80,900,.0)]:
        s=wd.resize((int(wd.width*k),int(H*k)),Image.LANCZOS); s=ImageOps.mirror(s) if k>.5 else s; s=tint(across(s,int(x+x0*k),W),lo,hi,.97); put(c,s,int(H*base-H*k)); 
        g=Image.new('RGBA',(W,H-int(H*base)+6),tuple(int(v) for v in np.array(s)[-3].mean(axis=0)[:3])+(255,)); put(c,g,int(H*base)-3); c.alpha_composite(fog(W,base-.02,.13,150))
    c.alpha_composite(tint(across(wd,x0,W),(44,47,68),(194,200,209),.84)); c.alpha_composite(fog(W,.74,.16,70))
    c.alpha_composite(tint(across(L('w8','near'),x0,W),(24,26,38),(214,218,214),.7)); return c.convert('RGB')
if __name__=='__main__':
    a=pic(1280,60); b=pic(340,900); o=Image.new('RGB',(1630,H),'white'); o.paste(a,(0,0)); o.paste(b,(1290,0)); o.save(os.path.join(HERE,'greyhour-2.webp'),quality=88)
