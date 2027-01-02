import re,numpy as np,cv2,sys
from PIL import Image,ImageDraw
t=open('/home/user/Sloths-Adventure-/src/game/meecaStandardData.ts').read()
F={k:tuple(map(int,v)) for k,*v in re.findall(r"(\w+): \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+)",t)}
K=['scared','shiver','look_l','sad','dwalk_a','dwalk_b']
# the shorts, in px of the frame
P={'scared':[(14,128),(38,137),(62,137),(86,129),(88,166),(12,166)],'shiver':[(0,118),(24,127),(50,129),(76,121),(80,152),(0,152)],'look_l':[(10,128),(34,136),(62,136),(84,127),(92,164),(10,164)],
'sad':[(25,139),(40,140),(64,140),(86,138),(88,166),(23,166)],'dwalk_a':[(50,126),(62,127),(82,124),(85,134),(88,156),(47,154),(47,142)],'dwalk_b':[(54,124),(70,125),(87,122),(90,136),(94,154),(50,150),(53,140)]}
WHITE={'scared':(44,154,62,172),'dwalk_a':(82,125,98,156),'dwalk_b':(50,138,64,150)} # a white rest of the paper between the legs, or hand and shorts: open air
def green(a,k): # the same shorts as on her other drawings: her own green of the walk
    x,y,w,h=F[k]; v=a[y:y+h,x:x+w]; m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array(P[k],np.int32)],255); m=m>0; r,g,b,al=[v[...,j] for j in range(4)]; l=r*.5+g*.3+b*.2
    if k in WHITE: a0,b0,a1,b1=WHITE[k]; z=v[b0:b1,a0:a1]; w_=np.clip((z[...,:3].min(2)-.62)/.12,0,1); w_=np.maximum(w_,cv2.GaussianBlur(w_,(0,0),.6)); z[...,3]*=1-w_
    pink=np.clip((r-g-.035)/.05,0,1)*np.clip((b-g+.05)/.05,0,1)*m; top=np.percentile(l[pink>.8],75); G=np.array((.28,.58,.48),np.float32); v[...,:3]=v[...,:3]*(1-pink[...,None])+np.clip(G*(l/top)[...,None],0,1)*pink[...,None]
def view(a,k): x,y,w,h=F[k]; i=Image.fromarray((a[y:y+h,x:x+w]*255).round().clip(0,255).astype(np.uint8),'RGBA'); b=Image.new('RGBA',i.size,(120,165,190,255)); b.alpha_composite(i); return b.convert('RGB')
if __name__=='__main__':
    i=Image.open('hd/meeca-standard.webp').convert('RGBA'); o=np.asarray(i).astype(np.float32)/255; n=o.copy(); [green(n,k) for k in K]
    q=Image.new('RGB',(1900,1200)); d=ImageDraw.Draw(q)
    for j,k in enumerate(K):
        for s,a in enumerate((o,n)): t_=view(a,k); q.paste(t_.resize((t_.width*3-t_.width//4,t_.height*3-t_.height//4),3),(j%6*316,s*600))
        for X in range(0,140,20): d.text((j*316+X*2.75,2),str(X),fill=(255,255,0))
        for Y in range(0,200,20): d.text((j*316,Y*2.75),str(Y),fill=(0,255,255))
    q.save('lv.png'); Image.fromarray((n*255).round().clip(0,255).astype(np.uint8),'RGBA').save('hdnext/meeca-standard.png'); c=np.median(o[F['walk_0'][1]+130:F['walk_0'][1]+150,F['walk_0'][0]+60:F['walk_0'][0]+80,:3].reshape(-1,3),0); print(c)
