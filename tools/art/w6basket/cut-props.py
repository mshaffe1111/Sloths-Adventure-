"""ENG-W6BASKET: the mooring post and the stake lantern (lit, dim), cut from pictures the game has, into src/assets/w6/basket-props.webp.
The lantern's painted glow and the puddle under it are taken away: the game lays its own glow, and the stake stands on ground or on a post.
  python3 tools/art/w6basket/cut-props.py"""
from PIL import Image
import numpy as np
from scipy import ndimage as nd
P=Image.open('src/assets/w6to10/props-made/w6c.webp').convert('RGBA').crop((1500,0,1786,390))
L=np.asarray(Image.open('src/assets/props/dressnew-w6.webp').convert('RGBA').crop((0,934,239,1251))).astype(float)
a=L[...,3]/255; r,g,b=L[...,0],L[...,1],L[...,2]
# the glow: soft, and round the lamp only; what is solid stays
solid=nd.binary_opening(a>0.93,iterations=1); lab,n=nd.label(solid); sz=nd.sum(solid,lab,range(1,n+1)); big=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>120])
keep=nd.binary_dilation(big,iterations=1)
yy,xx=np.mgrid[0:L.shape[0],0:L.shape[1]]
pink=(xx<172)&(yy>60)&(yy<185)&((r>g+6)&(b>g-40))&(r<250)&~((r>200)&(g>170))
pud=(yy>300)&(b>r+20)&(g>r+20)
keep&=~pud
# (round the lamp only the lamp itself: the arm is over it, the stake to its right)
wire=(L[...,:3].mean(-1)<95)&(a>0.6)&(yy<90)&(xx>66)
keep&=~((yy>62)&(yy<185)&(xx<76)&~wire)
keep&=~(pink&((xx<80)|(xx>124)))
keep&=~((r>200)&(b>120)&(yy>60)&(yy<185)&(xx>124))
A=np.where(keep,a,0); A[302:]=0
lit=np.dstack([L[...,:3],A*255]).clip(0,255).astype('uint8')
glass=(r>165)&(g>150)&(b<190)&(xx>75)&(xx<140)&(yy>80)&(yy<170)
glass=nd.binary_dilation(glass,iterations=2)&(yy>84)&(yy<166)&(xx>82)&(xx<130)
D=L[...,:3].copy(); lum=D.mean(-1,keepdims=True)
D=np.where(glass[...,None],lum*np.array([.34,.36,.36]),D*np.array([.82,.85,.86]))
dim=np.dstack([D,A*255]).clip(0,255).astype('uint8')
def fit(im,w,h): return im.resize((w,h),Image.LANCZOS)
o=Image.new('RGBA',(272+2*194,372))
o.paste(fit(P,272,371),(0,1))
for i,m in enumerate((dim,lit)): o.paste(fit(Image.fromarray(m,'RGBA').crop((0,0,239,302)),194,245),(272+i*194,372-245))
o.save('src/assets/w6/basket-props.webp',quality=90,method=6); print(o.size)
