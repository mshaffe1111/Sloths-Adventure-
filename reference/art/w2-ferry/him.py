from body import *
ss=lambda t:(lambda v:v*v*(3-2*v))(np.clip(t,0,1))
# HIS BODY WITHOUT A HEAD: it ends behind the jaw, along the fold of his neck
def fold(x0,soft): return ss((x0-14*np.sin((Y+10)/60)-X)/soft+.5)[...,None]
sB_=sB; BODY=C*fold(222,14); HEADF=C*(1-fold(206,22))   # (they lie over each other by some px)
# a piece of any picture laid down: its point `at` on `to`, k times as large, turned, mirrored
def put(b,at,to,k,turn=0,flip=False,cut=None,fade=None):
    c,s=np.cos(np.radians(turn)),np.sin(np.radians(turn)); u,v=(X-to[0])/k,(Y-to[1])/k; u=-u if flip else u; sx,sy=u*c+v*s+at[0],-u*s+v*c+at[1]; q=samp(b,sx,sy)
    if cut is not None: m=np.zeros((b.shape[0]//2,b.shape[1]//2),np.uint8); cv2.fillPoly(m,[np.int32(np.array(cut,float)*4*16)],255,cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),2); q=q*(cv2.remap(m,np.float32(sx*4-.5),np.float32(sy*4-.5),cv2.INTER_LINEAR,borderValue=0)/255.)[...,None]
    if fade: (fx,fy),(dx,dy),l=fade; n=np.hypot(dx,dy); q=q*ss(((sx-fx)*dx+(sy-fy)*dy)/n/l)[...,None]
    return q
def head_src(n):  # a frame without its crown; (its own light brought to the walking one's)
    f=np.asarray(cut(n)).copy(); r=f[...,:3].astype(int); sat=r.max(-1)-r.min(-1); pink=(sat>70)&(r[...,0]>150)&(r[...,0]-r[...,1]>25); yy_,xx_=np.nonzero(pink&(f[...,3]>100)&(np.arange(f.shape[0])[:,None]<55)&(np.arange(f.shape[1])[None]>f.shape[1]*.5)); return f,(xx_.min(),xx_.max(),yy_.min(),yy_.max())
if __name__=='__main__':
    for n in ('roar_032','roar_028','roar_024','roar_020'): f,b=head_src(n); print(n,f.shape,b)
    W_=Image.new('RGB',(1720,1300),(110,140,150))
    for i,(n,q) in enumerate({'body':BODY,'head':HEADF}.items()): o=out(q); W_.paste(o,(0,i*640),o)
    W_.save('parts.png')
    for i,n in enumerate(('roar_032','roar_024')):
        f=cut(n); q=f.crop((f.width-200,0,f.width,f.height)); q=q.resize((q.width*5,q.height*5),1); b=Image.new('RGB',q.size,(110,140,150)); b.paste(q,(0,0),q); D=__import__('PIL.ImageDraw',fromlist=['x']).Draw(b)
        for g in range(0,200,20): D.text((g*5,0),str(f.width-200+g),fill='white'); D.text((0,g*5),str(g),fill='white')
        b.save(n+'.png')
