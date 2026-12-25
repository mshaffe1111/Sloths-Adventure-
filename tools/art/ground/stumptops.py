"""Worlds 6 and 7: the tree trunks on the ground's top lip ran on out of the strip and were cut off flat in the game. Each gets a stump's top: rings, a bark rim, moss on one edge, one lit side; cut from
our own stump (src/assets/w1-*/P-06-b.png), in the colours of that world's own wood. No taller than before: the top lies just under the strip's edge. The strips keep their size and place, and at their
ends the same top is laid in all of them, so any one still runs on from any other. $0, nothing generated.
   python3 tools/art/ground/stumptops.py <6|7> <the sheet as it was> <out.webp>"""
import sys, json, re, glob
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
W=sys.argv[1]; a=np.array(Image.open(sys.argv[2]).convert('RGBA')); G=json.loads(re.search(r'GROUND_FRAMES[^=]*= (\{.*\});?',open('src/game/groundAtlasData.ts').read()).group(1))[W]; K=6
# dark and light of the sawn wood, the ink, the moss
LOOK={'6':((66,44,36),(146,112,84),(38,24,22),(84,98,42)),'7':((92,80,66),(178,160,130),(48,42,36),(112,120,70))}[W]
P=Image.open(sorted(glob.glob('src/assets/**/P-06-b.png',recursive=True))[0]).convert('RGBA'); p=np.array(P).astype(float)
# the sawn face: the pale wood of the stump, and nothing else of it
face=(p[...,3]>200)&(p[...,0]>150)&(p[...,0]-p[...,2]>30); ys,xs=np.nonzero(face); x0,x1,y0,y1=np.percentile(xs,.2),np.percentile(xs,99.8),np.percentile(ys,.2),np.percentile(ys,99.5); F=P.crop((round(x0),round(y0),round(x1),round(y1)))
def top(w,ry):
    """a sawn top w wide and 2*ry high, on K times its size"""
    X,Y=round(w*K),round(2*ry*K); f=np.array(F.convert('RGB').resize((X,Y),Image.LANCZOS)).astype(float); L=(f@[.3,.59,.11])/255; lo,hi=np.percentile(L,4),np.percentile(L,96); t=np.clip((L-lo)/(hi-lo),0,1)*.75+.25*np.linspace(1,0,X)[None,:]  # (lit from the left)
    c=np.array(LOOK[0])*(1-t[...,None])+np.array(LOOK[1])*t[...,None]; im=Image.fromarray(c.clip(0,255).astype('uint8')).convert('RGBA'); m=Image.new('L',(X,Y),0); ImageDraw.Draw(m).ellipse((0,0,X-1,Y-1),fill=255); im.putalpha(m); d=ImageDraw.Draw(im)
    for k,al in ((.74,150),(.46,130),(.2,150)): d.ellipse((X/2*(1-k),Y/2*(1-k),X/2*(1+k),Y/2*(1+k)),outline=(*LOOK[0],al),width=max(2,K//3))
    g=Image.new('RGBA',(X,Y)); e=ImageDraw.Draw(g)
    for i,(u,v,r) in enumerate(((.80,.30,.11),(.90,.52,.12),(.72,.14,.08),(.86,.74,.08))): e.ellipse((X*(u-r),Y*(v-r*1.6),X*(u+r),Y*(v+r*1.6)),fill=(*[round(q*(.86+.1*i)) for q in LOOK[3]],255))
    g.putalpha(Image.fromarray(np.minimum(np.array(g.getchannel('A')),np.array(m)))); im.alpha_composite(g); d.ellipse((0,0,X-1,Y-1),outline=(*LOOK[2],255),width=round(1.7*K)); return im
def runs(l):
    r=[]; s=None
    for i,v in enumerate([*l,0]):
        if v>128 and s is None: s=i
        elif v<=128 and s is not None: r.append((s,i-1)); s=None
    return r
L=G['lips']; w=L[0]['w']; cut=[]; LV=9
for k,l in enumerate(L):
    s=a[l['y']:l['y']+l['h'],l['x']:l['x']+w]; r=[]
    for q in runs(s[0,:,3]):
        if r and q[0]-r[-1][1]<14: r[-1]=(r[-1][0],q[1])
        else: r.append(q)
    cut.append(r); print('strip',k,'cut at',r)
# (the same trunk stands in every strip, one cut half through, one torn: every one of them gets its top)
mids=[]
for q in sorted(q for r in cut for q in r if q[0]!=0 and q[1]!=w-1):
    if mids and q[0]<=mids[-1][1]+8: mids[-1]=(min(mids[-1][0],q[0]),max(mids[-1][1],q[1]))
    else: mids.append(q)
print('trunks inside',mids)
def width(s,q):
    """how wide the trunk is a little below its cut"""
    c=(q[0]+q[1])//2; z=[t for t in runs(s[LV,:,3]) if t[0]<=q[1]+3 and t[1]>=q[0]-3]; l,r=min(t[0] for t in z),max(t[1] for t in z); return max(l,q[0]-6),min(r,q[1]+6)
seam=[(width(a[l['y']:l['y']+l['h'],l['x']:l['x']+w],q),q) for l,r in zip(L,cut) for q in r if q[0]==0 or q[1]==w-1]; left=[w-t[0] for t,q in seam if q[1]==w-1]; right=[t[1]+1 for t,q in seam if q[0]==0]; S=(-round(np.mean(left)),round(np.mean(right))) if seam else None; print('across the ends',S)
def lay(s,l,r):
    """a top from l to r (they may lie past the strip's ends)"""
    n=r-l; ry=max(4.2,n*.135); t=top(n+1,ry); q=np.array(t.resize((round(n+1),round(2*ry)),Image.LANCZOS)).astype(float); cy=1+ry
    for i in range(q.shape[1]+4):
        x=l-3+i
        if not 0<=x<w: continue
        u=(x+.5-(l+r)/2)/((n+1)/2); edge=cy-ry*np.sqrt(max(0,1-u*u)); s[:int(np.ceil(cy if abs(u)>=1 else edge)),x,3]=0
    for j in range(q.shape[0]):
        for i in range(q.shape[1]):
            x=l-1+i; y=1+j
            if not 0<=x<w: continue
            al=q[j,i,3]/255; b=s[y,x].astype(float); A=al+b[3]/255*(1-al)
            if A>0: s[y,x,:3]=np.clip((q[j,i,:3]*al+b[:3]*(b[3]/255)*(1-al))/A,0,255); s[y,x,3]=round(255*A)
for l,r in zip(L,cut):
    s=a[l['y']:l['y']+l['h'],l['x']:l['x']+w]; was=s.copy()
    if S: lay(s,S[0],S[1]); lay(s,w+S[0],w+S[1])
    for q in mids: lay(s,*width(was,q))
    print('left on the edge',int((s[0,:,3]>128).sum()))
Image.fromarray(a).save(sys.argv[3],quality=82,method=6,exact=True)
