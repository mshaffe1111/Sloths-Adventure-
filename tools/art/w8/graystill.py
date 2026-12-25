"""8-9 in paint, one still: cuts and tints what we own (monkeys of World 4, Dot asleep, the leaf nest, World 8's planks and ground) into a scratch folder. Nothing it makes ships. $0.
     python3 tools/art/w8/graystill.py <scratch folder>      then: node tools/art/w8/graystill.cjs <scratch folder> <out folder> [moth]   (a vite dev server on PORT, 5250)"""
import sys, os
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
from scipy import ndimage
A='src/assets/'; O=os.path.join(sys.argv[1],''); os.makedirs(O,exist_ok=True)
lum=lambda a:(a[...,0]*.3+a[...,1]*.59+a[...,2]*.11)/255
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def ramp(L,st): xs=[s[0] for s in st]; c=np.array([hx(s[1]) for s in st]); return np.stack([np.interp(L,xs,c[:,i]) for i in range(3)],-1)
sheet=Image.open(A+'props/w4-props.webp').convert('RGBA')
def one(a,n=1):
    lab,k=ndimage.label(a[...,3]>60); z=ndimage.sum(np.ones(lab.shape),lab,range(1,k+1)); a[...,3][lab!=1+int(np.argmax(z))]=0; return a
CREAM=[(0,'#2a1a18'),(.07,'#3a2622'),(.13,'#8a6a50'),(.19,'#cfae80'),(.3,'#ecd3a6'),(.5,'#fbeccb'),(1,'#ffffff')]
ORANGE=[(0,'#2a1512'),(.07,'#43211a'),(.13,'#9a4f22'),(.19,'#df8330'),(.3,'#f6a44c'),(.5,'#ffcf8c'),(1,'#ffffff')]
def monkey(box,st,name):
    x,y,w,h=box; a=one(np.array(sheet.crop((x,y,x+w,y+h))).astype(float)); al=a[...,3]
    # the key-out has eaten the light bellies: whatever is see-through and shut in on all sides is belly again, in the face's own cream
    out=ndimage.label(al<128)[0]; edge=set(np.unique(np.concatenate([out[0],out[-1],out[:,0],out[:,-1]]))); hole=(out>0)&~np.isin(out,list(edge)); sz=ndimage.sum(np.ones(out.shape),out,range(out.max()+1)); hole&=(sz[out]>60); lb,nb=ndimage.label(hole); hole=(lb==1+int(np.argmax(ndimage.sum(np.ones(lb.shape),lb,range(1,nb+1))))) if nb else hole
    k=ndimage.gaussian_filter(hole.astype(float),1.2); k=np.maximum(k,hole)[...,None]; yy=np.linspace(1,.86,h)[:,None,None]; a[...,:3]=a[...,:3]*(1-k)+hx('#f8e6c2')*yy*k; al=np.maximum(al,255*(k[...,0]>.3)); a[...,3]=al
    fr=((a[...,2]>a[...,0]+4)&(lum(a)>.3))[...,None]; a[...,:3]=np.where(fr,hx('#e9d2a8')*(lum(a)[...,None]*.5+.5),a[...,:3]) # (what is left of the key's blue round the neck)
    L=lum(a); mx,mn=a[...,:3].max(-1),a[...,:3].min(-1); fur=np.clip((.36-L)/.08,0,1)*np.clip((70-(mx-mn))/25,0,1); fur=ndimage.gaussian_filter(fur,.6)[...,None]
    # (eyes and lines stay ink: only the broad dark is fur)
    big=ndimage.binary_opening((L<.33)&(al>200),iterations=2); big=ndimage.binary_dilation(big,iterations=3); lab,n=ndimage.label(big); sizes=ndimage.sum(np.ones(lab.shape),lab,range(1,n+1)) if n else []; keep=np.isin(lab,[i+1 for i,z in enumerate(sizes) if z>260]); fur*=ndimage.gaussian_filter(keep.astype(float),.8)[...,None]
    a[...,:3]=a[...,:3]*(1-fur)+ramp(L,st)*fur; im=Image.fromarray(a.clip(0,255).astype('uint8')); im.save(O+name+'.png'); print(name,im.size,'belly px',int(hole.sum())); return im
M=[monkey((1124,880,151,148),ORANGE,'run'),monkey((829,1186,108,128),CREAM,'wait'),monkey((1513,1186,124,125),CREAM,'sit'),monkey((1343,1186,166,125),ORANGE,'walk')]
hd=Image.open(A+'story/hd/dot-0.webp').convert('RGBA').crop((840,1255,1200,1455)); d=one(np.array(hd).astype(float)); d=Image.fromarray(d.astype('uint8')); d=d.crop(d.getbbox()); d.save(O+'dot.png'); print('dot',d.size)
m=Image.open(A+'w8/lantern.webp').convert('RGBA').crop((130,0,302,100)); m=Image.fromarray(one(np.array(m).astype(float)).astype('uint8')); m=m.crop(m.getbbox()); m=m.resize((m.width*2,m.height*2),Image.LANCZOS); m.save(O+'moth.png'); print('moth',m.size)
def slate(im,k,lo='#1c2033',mid='#565f7c',hi='#c3cad6'):
    a=np.array(im.convert('RGBA')).astype(float); L=lum(a); a[...,:3]=a[...,:3]*(1-k)+ramp(L,[(0,'#0f111d'),(.12,lo),(.45,mid),(.85,hi),(1,'#f2f2ee')])*k; return Image.fromarray(a.clip(0,255).astype('uint8'))
b=Image.open(A+'w1-1111/N-10-a.png').convert('RGBA'); b=b.crop(b.getbbox()); b=b.resize((420,150),Image.LANCZOS); slate(b,.62,'#23303a','#6d8088','#d5dccb').save(O+'bed.png')
n=Image.open(A+'w1-1109/M-07-c.png').convert('RGBA'); n=n.crop(n.getbbox()); n=n.resize((560,round(560*n.height/n.width)),Image.LANCZOS); n=slate(n,.55,'#232c3a','#66788a','#cfd8c6'); n.save(O+'nest.png'); W_,H_=n.size
# (its near rim, drawn again over who sits in it)
q=np.array(n).astype(float); yy,xx=np.mgrid[0:H_,0:W_]; k=np.clip((yy-(H_*.47+H_*.16*np.sqrt(np.clip(1-((xx-W_*.5)/(W_*.30))**2,0,1))))/7,0,1); q[...,3]*=k; Image.fromarray(q.clip(0,255).astype('uint8')).save(O+'nestFront.png'); print('nest',n.size)
slate(Image.open(A+'kits/w8.webp'),.8).save(O+'kit.webp',quality=92); slate(Image.open(A+'ground/w8.webp'),.8).save(O+'ground.webp',quality=92)
o=Image.new('RGBA',(1500,760),(100,112,142,255)); x=0
for q,k in zip(M,(3,3,3,3)): o.alpha_composite(q.resize((q.width*2,q.height*2),Image.LANCZOS),(x,0)); x+=q.width*2+10
o.alpha_composite(d,(0,310)); o.alpha_composite(m,(380,310)); o.alpha_composite(Image.open(O+'bed.png'),(920,340)); o.convert('RGB').save(O+'sheet.png')
