from him import *
import math
P24=[(262,44),(272,44),(284,38),(296,34),(297,24),(290,14),(300,4),(320,-3),(338,1),(348,12),(343,24),(356,10),(366,0),(384,0),(386,12),(372,38),(362,46),(354,50),(352,74),(362,72),(372,78),(392,82),(403,86),(402,98),(372,98),(352,100),(330,108),(306,113),(292,108),(280,103),(262,104)]
P32=[(212,56),(222,55),(236,58),(250,62),(258,59),(249,48),(256,34),(277,29),(296,34),(302,48),(297,60),(303,62),(316,56),(326,48),(346,50),(347,60),(330,72),(312,80),(312,88),(330,88),(344,84),(347,98),(328,104),(312,112),(296,122),(270,127),(246,126),(226,118),(210,110)]
HEADS={'wide':('roar_024',P24,(276,48),1.62),'ajar':('roar_032',P32,(226,58),1.62)}
ref=np.asarray(cut('crawl_013')).astype(float); rm=ref[45:100,330:400]; rm=rm[rm[...,3]>200][:,:3].mean(0)
def tuned(n,box):
    f=np.asarray(cut(n)).copy(); x0,y0,x1,y1=box; q=f[y0:y1,x0:x1].astype(float); o=(q[...,3]>200)&(q[...,:3].max(-1)<150); k=(rm/q[o][:,:3].mean(0))**.75
    r=f[...,:3].astype(int); sat=r.max(-1)-r.min(-1); skin=(r[...,0]<=r[...,1]+14)&(sat<70); f[...,:3]=np.where(skin[...,None],np.clip(f[...,:3]*k,0,255),f[...,:3]); return big(Image.fromarray(f))
BIG={'wide':tuned('roar_024',(290,70,340,95)),'ajar':tuned('roar_032',(245,90,300,115))}
def head(kind,to,turn=0,flip=False,k=None):
    n,poly,at,k0=HEADS[kind]; return put(BIG[kind],at,to,k or k0,turn,flip,poly,((at[0]-13,0),(1,0),20))
# HIS CROWN, alone (the walking frame's)
def crown(to,turn=0,k=1.45,flip=False): return put(CR,(362,42),to,k,turn,flip)
# THE NECK BENT BACK: his own tail's skin, laid round a bend
TAIL=B
def bend(cx,cy,r0,r1,a0,a1,sx0,sx1):
    r=np.hypot(X-cx,Y-cy); a=np.arctan2(Y-cy,X-cx); t=(a-a0)/(a1-a0); v=(r1-r)/(r1-r0); sx=sx0+(sx1-sx0)*t; top=np.interp(sx,[0,60,100,132,150],[89,90,72,58,46]); low=np.interp(sx,[0,30,60,90,120,150],[98,112,120,121,118,110])
    q=samp(TAIL,sx,top-3+(low-top+4)*np.clip(v,-.1,1.05)); return q*(np.clip(t*9,0,1)*np.clip((1-t)*9,0,1)*(r>r0*.6))[...,None]
LEG=[(300,104),(330,103),(352,104),(420,122),(420,145),(360,145),(318,122)]
def farleg():
    m=np.zeros((146*4,440*4),np.uint8); cv2.fillPoly(m,[np.int32(np.array(LEG,float)*4*16)],255,cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),3); return C*(cv2.remap(m,np.float32(sB*4-.5),np.float32((SP(sB)+Y/KY)*4-.5),cv2.INTER_LINEAR,borderValue=0)/255.)[...,None]
FAR=farleg(); CLEAN=np.clip(1-FAR[...,3:]/255,0,1)
UNDER=C*fold(217,6)*np.where(X[...,None]>150,CLEAN,1); BODY2=C*fold(214,30)*np.where(X[...,None]>150,CLEAN,1); BODY3=C*fold(196,46)*np.where(X[...,None]>150,CLEAN,1)
def draw(kind):
    o=np.zeros((H,W,4),np.float32)
    if kind=='shut': over(o,C); over(o,crown((262,8),4))
    elif kind in('ajar','wide'): over(o,FAR); over(o,UNDER); over(o,head(kind,{'ajar':(196,6),'wide':(196,2)}[kind],{'ajar':3,'wide':6}[kind],k=1.42))
    else: over(o,FAR); over(o,UNDER); over(o,bend(206,44,6,84,-2.1,2.0,62,142)); over(o,BODY3); over(o,head(kind[5:],(232,-14),-6,True))
    return o
if __name__=='__main__':
    P_=[]; 
    for k in ('shut','ajar','wide','back-wide','back-ajar'): im_=out(draw(k)); im_.save('/tmp/'+k+'.png'); P_.append(im_)
    W_=Image.new('RGB',(1720,5*560),(110,140,150))
    for i,o in enumerate(P_): W_.paste(o,(0,i*560-40),o)
    W_.resize((1204,1960),1).save('/tmp/poses.png')
