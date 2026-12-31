from heads import *
from fr import R as ROOT; R=ROOT+'src/assets/'
hs=Image.open(R+'hero/hero-standard.webp').convert('RGBA')
def pok(box,h=75,flip=False):
    f=1918/900; q=hs.crop(tuple(int(v*f) for v in box)); a=np.asarray(q).copy(); lb,n=nd.label(a[...,3]>30); k=np.bincount(lb.ravel())[1:].argmax()+1; a[...,3]=np.where(lb==k,a[...,3],0); q=Image.fromarray(a); q=q.crop(q.getbbox()); q=q.resize((round(q.width*h*2/q.height),h*2),Image.LANCZOS); return q.transpose(0) if flip else q
IDLE=(326,224,392,324); RUN=(560,524,632,617)
SW,SH=1500,640
def back():
    c=Image.new('RGBA',(SW,SH),(170,205,205,255))
    for f,y in (('sky',0),('far',0),('mid',0)):
        q=Image.open(R+f'backdrops/w2-{f}.webp').convert('RGBA'); k=900/q.height; q=q.resize((round(q.width*k),900)); c.alpha_composite(q.crop((300,200,300+SW,200+SH)))
    return c
def lift(im,g=.76):
    a=np.asarray(im).astype(np.float32).copy(); r=a[...,:3]; l=r.max(-1); skin=1-np.clip((r[...,0]-r[...,1]-10)/20,0,1); k=np.where(l>1,((np.maximum(l,1)/255)**g*255)/np.maximum(l,1),1); k=1+(k-1)*skin*np.clip((l-26)/30,0,1); a[...,:3]=np.clip(r*k[...,None],0,255); return Image.fromarray(a.astype(np.uint8),'RGBA')
def scene(kind,tip,hx,box,flip,wy=100,lit=True):
    """2 dots a px; his middle at 760, 360"""
    c=back(); him=out(draw(kind)); him=lift(him) if lit else him; cx,cy=760,360; m=Image.new('RGBA',(SW,SH)); m.alpha_composite(him,(max(0,cx+2*X0),0)) if 0 else m.paste(him,(cx+2*X0,cy+2*Y0),him); m=m.rotate(-tip,Image.BICUBIC,center=(cx,cy)); c.alpha_composite(m)
    p=pok(box,flip=flip); x=cx+2*hx; y=cy+2*hx*math.tan(math.radians(tip)); c.alpha_composite(p,(round(x-p.width/2),round(y-p.height+6)))
    w=Image.new('RGBA',(SW,SH)); from PIL import ImageDraw; D=ImageDraw.Draw(w); D.polygon([(0,SH)]+[(i,cy+2*wy+6*math.sin(i*.015)) for i in range(0,SW+1,10)]+[(SW,SH)],fill=(74,128,134,205)); D.line([(i,cy+2*wy+6*math.sin(i*.015)) for i in range(0,SW+1,10)],fill=(214,236,232,255),width=4); c.alpha_composite(w); return c
if __name__=='__main__':
    L=[scene('shut',0,-60,IDLE,False,lit=False),scene('shut',0,-60,IDLE,False),scene('back-ajar',4,-40,IDLE,False),scene('back-wide',13,-70,RUN,True)]
    W_=Image.new('RGB',(SW*2+10,SH*2+10),'white'); [W_.paste(q.convert('RGB'),((i%2)*(SW+10),(i//2)*(SH+10))) for i,q in enumerate(L)]; W_=W_.resize((1600,round(1600*W_.height/W_.width)),1); W_.save(ROOT+'reference/qa-reports/DIRECT-64/2-10-ferry/5-painted-first.jpg',quality=88)
