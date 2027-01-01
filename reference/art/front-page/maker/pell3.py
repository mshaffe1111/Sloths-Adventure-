# Pell's saluting hand had four claws: the two thin ones out, one good one in; three, like the whole family
import numpy as np, cv2
from PIL import Image
F='/tmp/claude-0/s/955264230877/scratchpad/fp/fig/'; K=19; X0,Y0,X1,Y1=45,58,105,108
a=np.asarray(Image.open(F+'pell2-four.png').convert('RGBA')).astype(np.float32)/255; p=a[Y0:Y1,X0:X1]; big=cv2.resize(p[...,:3],None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC).clip(0,1); H,W=big.shape[:2]
def put(m,col,b=3): global big; m=cv2.GaussianBlur(m.astype(np.float32),(0,0),b)[...,None]; big=big*(1-m)+np.array(col,np.float32)*m
def poly(q): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(q,np.int32)],1); return m
def claw(a_,c_,b_,w): # a bent claw: thick at the paw, a point at the end
    t=np.linspace(0,1,40)[:,None]; q=(1-t)**2*np.array(a_)+2*t*(1-t)*np.array(c_)+t*t*np.array(b_); d=np.gradient(q,axis=0); n=np.stack([-d[:,1],d[:,0]],1)/np.linalg.norm(d,axis=1)[:,None]; r=(w*(1-t**2.2)**.8)*np.clip(t*9+.45,0,1); return np.vstack([q+n*r,(q-n*r)[::-1]])
FUR=(.36,.285,.245); INK=(.10,.055,.03)
put(poly([(560,575),(700,490),(960,335),(1075,262),(1139,300),(1139,400),(1040,480),(900,590),(800,690),(700,780),(630,800),(560,700)]),FUR,9)   # the two thin ones away
put(poly([(1139,395),(1060,470),(950,565),(905,640),(960,640),(1010,590),(1139,480)]),(.44,.36,.31),11)                       # the pale brow beside them, quieter there
put(poly([(1030,255),(1139,225),(1139,330),(1075,330)]),INK,8)
c=claw((652,668),(800,500),(1068,352),36); o=claw((636,682),(795,500),(1092,338),62); put(poly(o),INK,5); put(poly(c),(.97,.955,.92),4)
put(poly(claw((664,676),(812,520),(1050,372),12)),(.80,.76,.70),6)
r=cv2.resize(big,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA); a[Y0:Y1,X0:X1,:3]=r; Image.fromarray((a*255).round().astype(np.uint8),'RGBA').save(F+'pell2.png')
