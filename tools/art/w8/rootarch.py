"""World 8's ground: the roots that rise from its top lip ran on out of the strip and were cut off flat in the game. Each pair is closed into a round arch under the strip's edge, in its own wood and its own ink.
   python3 tools/art/w8/rootarch.py <the sheet as it was> <out.webp>     ($0, nothing generated; the strips keep their size and their place, their ends stay alike)
   python3 tools/art/w8/rootarch.py --check     every world: does any lip run out through its strip's top edge?"""
import sys, json, re
from PIL import Image, ImageDraw
import numpy as np
if sys.argv[1]=='--check':
    bad=0
    for w,g in json.loads(re.search(r'GROUND_FRAMES[^=]*= (\{.*\});?',open('src/game/groundAtlasData.ts').read()).group(1)).items():
        q=np.array(Image.open(f'src/assets/ground/w{w}.webp').convert('RGBA'))
        for l in g.get('lips') or [g['lip']]:
            n=int((q[l['y'],l['x']:l['x']+l['w'],3]>128).sum())
            if n: bad+=1; print(f"World {w}: the lip at {l['x']},{l['y']} is cut off flat over {n} px")
    print('every lip ends under its edge' if not bad else f'{bad} lips cut'); sys.exit(bool(bad))
a=np.array(Image.open(sys.argv[1]).convert('RGBA')); src=open('src/game/groundAtlasData.ts').read(); G=json.loads(re.search(r'GROUND_FRAMES[^=]*= (\{.*\});?',src).group(1))['8']; K=4; ROW,TOP=20,3
def runs(line):
    r=[]; on=False
    for i,v in enumerate(list(line)+[0]):
        if v>128 and not on: s=i; on=True
        elif v<=128 and on: r.append((s,i-1)); on=False
    return r
def side(strip,c,d):
    """the root on this side of the middle, at ROW: its inner and its outer edge, away from the middle"""
    w=strip.shape[1]; col=[(c+d*k) for k in range(0,90)]; line=[strip[ROW,x,3] if 0<=x<w else 0 for x in col]; r=[q for q in runs(line) if q[1]-q[0]>4]; return r[0] if r else None
for L in G['lips']:
    x0,y0,w,h=(L[k] for k in 'xywh'); s=a[y0:y0+h,x0:x0+w]; was=s.copy()
    for c in (0,512,w):
        for d in (-1,1):
            if (c==0 and d<0) or (c==w and d>0): continue
            base=c if d>0 else c-1; q=side(was,base,d); assert q,(L,c,d); inn,out=q; th=min(11,max(8,(out-inn)*.66)); wood=np.median(was[ROW-2:ROW+4][:, [base+d*k for k in range(inn+4,max(inn+5,out-3))]].reshape(-1,4)[:,:3],axis=0); ink=(62,42,44)
            for k in range(0,out+7):
                x=base+d*k
                if 0<=x<w: s[:ROW,x,3]=0
            W=out+12; im=Image.new('RGBA',(W*K,(ROW+30)*K)); g=ImageDraw.Draw(im); bez=lambda p0,p1,p2:[((1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]) for t in np.linspace(0,1,24)]
            O=bez((-2,TOP),(out*.55,TOP),(out+.5,ROW+.5)); I=bez((inn+.5,ROW+.5),(inn*.6,TOP+th),(-2,TOP+th)); P=[(x*K,y*K) for x,y in O+I]; g.polygon(P,fill=(*map(int,wood),255)); g.line([(x*K,(y+.6)*K) for x,y in O],fill=(*ink,255),width=int(2.2*K),joint='curve'); g.line([(x*K,(y-.4)*K) for x,y in I],fill=(*ink,255),width=int(1.8*K),joint='curve'); t=np.array(im.resize((W,ROW+30),Image.LANCZOS)).astype(float)
            for k in range(W):
                x=base+d*k
                if not 0<=x<w: continue
                for y in range(ROW+30):
                    al=t[y,k,3]/255
                    if al<=.01 or (y>=ROW and was[y,x,3]>128): continue
                    b=s[y,x].astype(float); A=al+b[3]/255*(1-al); s[y,x,:3]=np.clip((t[y,k,:3]*al+b[:3]*(b[3]/255)*(1-al))/A,0,255); s[y,x,3]=round(255*A)
    print(L['x'],L['y'],'top row now',int((s[0,:,3]>8).sum()),'was',int((was[0,:,3]>8).sum()))
Image.fromarray(a).save(sys.argv[2],quality=82,method=6,alpha_quality=100,exact=True)
