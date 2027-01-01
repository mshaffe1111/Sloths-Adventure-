"""name2.py (ART-W6, 1-1): the name as two pictures for the page: the bare log is namelog.webp; the letters alone on clear ground, 900 x 450, cut into wood, no glow, on the page's own strokes (src/front/name.ts strokesAt, dumped to strokes.json). python3 name2.py <strokes.json> <out.webp>"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'group'))
from comp import *
import json
J=json.load(open(sys.argv[1])); K=2; W,H=900*K,450*K; r=np.random.default_rng(5)
over_=lambda o,col,al: np.dstack([np.array(col,np.float32)*al[...,None]+o[...,:3]*(1-al[...,None]) if np.ndim(col)==1 else col*al[...,None]+o[...,:3]*(1-al[...,None]),al+o[...,3]*(1-al)]).astype(np.float32) # premultiplied
o=np.zeros((H,W,4),np.float32)
for row,(thin,up) in zip(J['rows'],((.80,.24),(.62,.44))):
    w=row['width']*thin; q=3; m=np.zeros((H*q//K*1,W*q//K*1),np.uint8); s=q*1.0
    for st in row['lines']:
        p=np.array(st,float).reshape(-1,2); cv2.polylines(m,[np.round(p*s*8).astype(np.int32)],False,255,max(1,int(round(w*s))),cv2.LINE_AA,3)
        for a,b in((p[0],p[1]),(p[-1],p[-2])): d=(a-b)/np.linalg.norm(a-b); n=np.array([-d[1],d[0]]); cv2.fillPoly(m,[np.round(np.array([a+n*w*.5,a+d*w*.55,a-n*w*.5,b*.2+a*.8])*s*8).astype(np.int32)],255,cv2.LINE_AA,3)
    w*=K; d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/s*K; d=cv2.resize(d,(W,H),interpolation=cv2.INTER_AREA); a=cv2.resize(m.astype(np.float32)/255,(W,H),interpolation=cv2.INTER_AREA)
    z=-np.minimum(d,w*.5); zb=blur(z,1.); gx=cv2.Sobel(zb,cv2.CV_32F,1,0)/8; gy=cv2.Sobel(zb,cv2.CV_32F,0,1)/8; t=gx*.62+gy*.60
    f=np.clip(d/(w*.5),0,1)[...,None]; g=cv2.resize(r.random((H//3,W//30)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)[...,None]
    t=t if w>20*K else blur(t,1.4)*.5
    lit=np.clip(.5+up+t*1.9,0,1)[...,None]; sh,wall=np.array([.20,.085,.035]),np.array([1.,.84,.50]); c=sh+(wall-sh)*lit; c=c*(.92+.16*g)*(1-f**3*.22)
    far=blur(a,w*.26); lip=np.clip(np.roll(np.roll(a,int(round(w*.10)),1),int(round(w*.13)),0)-a,0,1); e=np.clip(cv2.dilate(a,np.ones((3,3)))-a,0,1)
    o=over_(o,(.10,.05,.03),(np.clip(far*1.5,0,1)*(1-a)*.72).astype(np.float32)); o=over_(o,(1.,.86,.64),(lip*.62).astype(np.float32)); o=over_(o,(.10,.05,.03),(e*.8).astype(np.float32)); o=over_(o,c.clip(0,1).astype(np.float32),a)
O=unp=o.copy(); O[...,:3]/=np.maximum(O[...,3:],1e-3); big=cv2.resize(o,(900,450),interpolation=cv2.INTER_AREA); O=big.copy(); O[...,:3]/=np.maximum(O[...,3:],1e-3)
Image.fromarray((O.clip(0,1)*255).round().astype(np.uint8),'RGBA').save(sys.argv[2],quality=60,method=6,alpha_quality=64); print(os.path.getsize(sys.argv[2]))
