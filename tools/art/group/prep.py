# the collars off (for the still), the eagle with her chick without the ledge, Pokey, Meeca, Dot out of the title's own sheets
from comp import *
def poly(h,w,p,s=.7): m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.round(np.array(p)*8).astype(np.int32)],255,cv2.LINE_AA,3); return blur(m.astype(np.float32)/255,s)
def save(n,a): bb=Image.fromarray((a.clip(0,1)*255).round().astype(np.uint8),'RGBA'); bb.crop(bb.getbbox()).save(F+n+'.png')
a=load(F+'cat-sits.png'); h,w=a.shape[:2]; m=poly(h,w,[(240,170),(262,152),(281,156),(288,172),(305,188),(334,201),(331,212),(305,214),(285,222),(268,216),(248,204)],.3)>.5; al=a[...,3]>.5
rgb=(a[...,:3]*255).astype(np.uint8)[...,::-1].copy(); r=cv2.inpaint(rgb,(m&al).astype(np.uint8),9,cv2.INPAINT_TELEA)[...,::-1]/255.; fur=np.array([.30,.31,.49]); yy=np.clip((np.mgrid[0:h,0:w][1]-250)/90,0,1)[...,None]; f=fur*(1.08-.35*yy); k=blur((m&al).astype(np.float32),1.5)[...,None]; a[...,:3]=a[...,:3]*(1-k)+(r*.25+f*.75)*k
line=np.zeros((h,w),np.uint8); cv2.polylines(line,[np.round(np.array([(278,160),(288,172),(305,188),(334,201)])*8).astype(np.int32)],False,255,3,cv2.LINE_AA,3); cv2.polylines(line,[np.round(np.array([(236,182),(248,178),(262,170),(272,162),(279,158)])*8).astype(np.int32)],False,255,3,cv2.LINE_AA,3); l=line[...,None]/255.; a[...,:3]=a[...,:3]*(1-l)+np.array([.05,.06,.12])*l; save('cat',a)
a=load(F+'venom-calm.png'); h,w=a.shape[:2]; al=a[...,3]
g=poly(h,w,[(186,108),(190,84),(206,58),(214,70),(236,92),(254,104),(262,108),(246,122),(236,130),(222,138),(206,134),(186,130)]); c=poly(h,w,[(262,106),(280,110),(266,128),(256,138),(240,150),(224,150),(236,128),(247,118)])
for m,col in((g,(.28,.57,.43)),(c,(.91,.82,.66))): k=(m*al)[...,None]; a[...,:3]=a[...,:3]*(1-k)+np.array(col)*k
line=np.zeros((h,w),np.uint8)
for p in([(182,128),(187,104),(194,84),(207,62)],[(222,80),(226,90),(240,101),(262,108),(276,110)],[(226,148),(234,132),(250,116)],[(238,146),(252,138),(264,128),(276,112)]): cv2.polylines(line,[np.round(np.array(p)*8).astype(np.int32)],False,255,3,cv2.LINE_AA,3)
l=line[...,None]/255.*al[...,None]; a[...,:3]=a[...,:3]*(1-l)+np.array([.12,.07,.05])*l
cut=poly(h,w,[(266,130),(282,110),(290,112),(276,140)],.4)*(c<.3); a[...,3]*=1-cut; save('venom',a)
e=load(A+'w4-410/her-small.webp')[:,1629:2389]; Image.fromarray((e*255).astype(np.uint8),'RGBA').save(F+'eagle-nest.png')
p=load(A+'title/clip-pokey-idle.webp'); print(p.shape); m=load(A+'title/clip-meeca-idle.webp'); u=load(A+'title/under-meeca.webp'); print(m.shape,u.shape)
d=load(A+'characters/dot-perch-atlas.webp'); save('dot',d[210:420,264:528])
save('log',load(A+'title/log.webp'))
import re,json
a=load(F+'cat.png'); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; red=np.clip((a[...,0]-a[...,2]*.86)/.12,0,1)*((x>215)&(x<345)&(y>140)&(y<240)); t=a[...,:3].mean(2,keepdims=True); a[...,:3]=a[...,:3]*(1-red[...,None])+(t*np.array([.80,.84,1.36]))*red[...,None]; save('cat',a)
e=load(F+'eagle-nest.png'); h,w=e.shape[:2]; g=(e[...,1]>e[...,0]*1.06)&(e[...,1]>e[...,2]*1.25); y,x=np.mgrid[0:h,0:w]; keep=np.clip((203-y)/3.,0,1)*(1-np.clip((y-196)/2,0,1)*(x<60)); e[...,3]*=keep; e[...,3]*=1-(g&(y>188)&(x<620)); save('eagle',e)
save('pokey',p[0:453,0:276]); m0=m[0:393,0:358]; t=open(S+'fr/src/components/title/meecaUnderData.ts').read(); P=json.loads(re.search(r'idle: \[\s*(\[\[.*?\]\]),',t,re.S).group(1)); un=np.zeros_like(m0)
for X,Y,W,H,dx,dy in P: un[dy:dy+H,dx:dx+W]=np.maximum(un[dy:dy+H,dx:dx+W],u[Y:Y+H,X:X+W])
al=m0[...,3:]; ua=un[...,3:]*(1-al); oa=al+ua; rgb=(m0[...,:3]*al+un[...,:3]*ua)/np.maximum(oa,1e-4); save('meeca',np.dstack([rgb,oa]))
k=load(A+'title/clip-pokey-look.webp'); L0=[k[j//14*459:(j//14+1)*459,(j%14)*291:(j%14+1)*291] for j in range(31)]
s=np.concatenate([L0[j] for j in range(0,31,3)],1); Image.fromarray((s*255).astype(np.uint8),'RGBA').save(S+'fp/looks.png'); save('pokey',L0[0])
for j in(18,24,27,30): save(f'pokey{j}',L0[j])
q=load(A+'w6to10/gemini/story18-squirrels.webp'); save('sq-kids',q[0:178,901:1394]); save('sq-laugh',q[0:291,286:551])
e=load(F+'eagle.png'); h,w=e.shape[:2]; m=poly(h,w,[(398,92),(432,92),(436,150),(424,200),(398,200),(402,150)],1)*e[...,3]; fe=np.array([.74,.75,.80])*(1-.25*np.linspace(0,1,h)[:,None,None]); e[...,:3]=e[...,:3]*(1-m[...,None])+fe*m[...,None]; save('eagle',e)
a=load(F+'crocus-calm.png'); a[...,:3]=np.clip(a[...,:3],0,1)**.64*np.array([1.02,1.04,.84]); save('crocus',a)
