from PIL import Image, ImageDraw, ImageFont, ImageChops
S='SCRATCH/lairs/'; Q='/home/user/Sloths-Adventure-/reference/qa-reports/ENG-LAIRDRAW/stills/'
f=ImageFont.load_default(size=30); L=['%d-10'%i for i in range(1,11)]; N={'1-10':'Broodmother','4-10':'Sky Sovereign'}
def sheet(o,w,h,per):
    T=44; rows=(10+per-1)//per; W=Image.new('RGB',(per*4*w+(per-1)*24,rows*(h+T)),'black'); d=ImageDraw.Draw(W)
    for i,l in enumerate(L):
        x0=(i%per)*(4*w+24); y=(i//per)*(h+T)
        for c,(n,b) in enumerate([('calm','before'),('calm','after'),('rage','before'),('rage','after')]):
            im=Image.open(f'{S}{b}-{o}-{l}-{n}.png').convert('RGB').resize((w,h),Image.LANCZOS); W.paste(im,(x0+c*w,y+T)); d.text((x0+c*w+10,y+5),f'{l} {n} {b.upper()}',fill='white' if b=='before' else (255,220,90),font=f)
    W.save(f'{Q}ten-lairs-{ "sideways" if o=="land" else "upright"}.jpg',quality=86); print(o,W.size)
sheet('land',844,390,1); sheet('port',390,844,2)
import numpy as np
for o in ('land','port'):
    for l in L:
        for n in ('calm','rage'):
            a=np.asarray(Image.open(f'{S}before-{o}-{l}-{n}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'{S}after-{o}-{l}-{n}.png').convert('RGB')).astype(int); D=np.abs(a-b).max(axis=2); print(o,l,n,'largest',D.max(),'over 8: %.2f%%'%(100*(D>8).mean()),'over 30: %.2f%%'%(100*(D>30).mean()))
