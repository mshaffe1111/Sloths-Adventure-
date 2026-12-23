"""ENG-W6BASKET: six otters from Matt's own sheet into src/assets/w6/basket-otters.webp: python3 tools/art/w6basket/cut-otters.py <folder for a look at it>"""
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as nd
im=np.asarray(Image.open('reference/prop-sheets/w6/runners.jpg').convert('RGB')).astype(float)
r,g,b=im[...,0],im[...,1],im[...,2]
mag=np.minimum(r,b)-g            # how magenta
alpha=np.clip(1-(mag-40)/110,0,1)
rgb=im.copy()
spill=np.clip(np.minimum(r,b)-g-8,0,None)
rgb[...,0]-=spill; rgb[...,2]-=spill
cells={'idle':(1,1),'ears':(1,0),'look':(1,3),'caught':(3,0),'sleep':(3,1),'blush':(3,3)}
H=[(210,440),(780,990)]
out=[];C=256
info={}
sheet=Image.new('RGBA',(C*len(cells),C))
for i,(n,(rr,cc)) in enumerate(cells.items()):
    y0,y1=(222,440) if rr==1 else (784,985)
    xs={ (1,0):(15,258),(1,1):(265,500),(1,3):(815,1015),(3,0):(18,235),(3,1):(268,495),(3,3):(812,970)}[(rr,cc)]
    a=alpha[y0:y1,xs[0]:xs[1]].copy(); c=rgb[y0:y1,xs[0]:xs[1]].copy()
    lab,k=nd.label(a>0.35,structure=np.ones((3,3)))
    sz=nd.sum(a>0.35,lab,range(1,k+1)); keep=int(np.argmax(sz))+1
    m=lab==keep
    if n=='caught':   # his dropped spear and the start marks go with him
        m=(lab>0)
    m=nd.binary_dilation(m,iterations=1)
    a=a*m
    # ground shadow line: thin purple below feet is removed by the largest-piece rule
    ys,xx=np.where(a>0.35); bx=(xx.min(),ys.min(),xx.max()+1,ys.max()+1)
    a=a[bx[1]:bx[3],bx[0]:bx[2]]; c=c[bx[1]:bx[3],bx[0]:bx[2]]
    arr=np.dstack([np.clip(c,0,255),a*255]).astype('uint8')
    p=Image.fromarray(arr,'RGBA')
    # a light rim round it (as the rings' otter has), so it shows on dark trees
    big=Image.new('RGBA',(p.width+8,p.height+8)); big.paste(p,(4,4))
    A=np.asarray(big)[...,3]/255.
    rim=nd.gaussian_filter(nd.grey_dilation(A,size=(5,5)),0.7)
    base=np.zeros((big.height,big.width,4),'uint8'); base[...,0:3]=(214,226,220); base[...,3]=(np.clip(rim,0,1)*215).astype('uint8')
    p=Image.alpha_composite(Image.fromarray(base,'RGBA'),big)
    assert p.width<=C and p.height<=C,(n,p.size)
    # feet on the cell's bottom, body centred by its foot half
    F=np.asarray(p)[int(p.height*.75):,:,3]>128; fx=int(np.where(F.any(0))[0].mean())
    info[n]=(p.size,fx)
    ox=max(0,min(C-p.width,C//2-fx)); sheet.paste(p,(i*C+ox,C-p.height))
    print(n,p.size,'foot x',ox+fx)
sheet.save('src/assets/w6/basket-otters.webp',quality=90,method=6)
bg=Image.new('RGBA',sheet.size,(60,84,78,255)); Image.alpha_composite(bg,sheet).convert('RGB').save(f'{__import__("sys").argv[1]}/sheet.png')
