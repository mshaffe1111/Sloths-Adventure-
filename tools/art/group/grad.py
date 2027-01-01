from comp import *
# one light for still and clip: two 'source-atop' gradients along the line from upper left to lower right of his box: 'multiply' cool on the far side, 'screen' warm on the near side
def g2(a,warm,cool,wo,co):
    h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; t=np.clip((xx/w*.72+yy/h*.38),0,1)[...,None]; r=a.copy(); c=r[...,:3]; m=np.clip((t-.45)/.55,0,1)*co; c=c*(1-m+m*np.array(cool)); s=np.clip((.42-t)/.42,0,1)*wo; c=1-(1-c)*(1-np.array(warm)*s); r[...,:3]=c; return r
S0=[]
for n in('pokeyidle','meeca'):
    a=load(F+n+'.png'); bb=Image.fromarray((a*255).astype(np.uint8),'RGBA').getbbox(); a=a[bb[1]:bb[3],bb[0]:bb[2]]; h=450; a=size(pm(a),h*a.shape[1]/a.shape[0],h); a[...,:3]/=np.maximum(a[...,3:],1e-3); a=a.clip(0,1).astype(np.float32)
    S0+=[a,light(a,.75,.7),g2(a,(1.,.78,.42),(.58,.60,.86),.34,.75),g2(a,(1.,.95,.85),(.72,.77,.92),.14,.55)]
W=sum(a.shape[1]+10 for a in S0); s=Image.new('RGB',(W,460),(140,150,120)); x=0
for a in S0: i=Image.fromarray((a*255).astype(np.uint8),'RGBA'); s.paste(i,(x,5),i); x+=i.width+10
s.save(S+'l.png')
