"""fills the see-through stripes of Meeca's bands and trim (the cut-out took them for paper) with the stripe's own gray green; real air between limbs stays"""
import numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
STR=np.array((.45,.50,.45),np.float32) # measured: the stripe where it is whole, set in main()
def fill(v,col,maxw=5.,keep=(),close=False): # v: one frame, rgba float; keep: boxes (x0,y0,x1,y1) that are real air
    t=v[...,3]<.97; solid=~t; s_=nd.binary_closing(np.pad(v[...,3]>=.5,6),iterations=3)[6:-6,6:-6] if close else v[...,3]>=.5; L,n=nd.label((v[...,3]<.5) if not close else (v[...,3]<.5)&nd.binary_erosion(np.pad(nd.binary_closing(np.pad(v[...,3]>=.5,12),structure=nd.generate_binary_structure(2,2),iterations=5)[12:-12,12:-12],0),iterations=1)); edge=set(np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]])); c=0
    for j in range(1,n+1):
        m=L==j
        if j in edge or m.sum()<(40 if close else 3): continue
        cy,cx=nd.center_of_mass(m)
        if any(x0<=cx<=x1 and y0<=cy<=y1 for x0,y0,x1,y1 in keep): continue
        r=nd.binary_dilation(m,iterations=4)&~nd.binary_dilation(m,iterations=1)&(v[...,3]>.9); q=v[r][:,:3]
        pink=((q[:,0]-q[:,1]>.16)&(q[:,2]-q[:,1]>.03)).mean() if len(q) else 0; w=nd.distance_transform_edt(np.pad(m,1)).max()
        if pink<.12 or w>maxw: continue
        z=nd.binary_dilation(m,iterations=3); a=v[...,3:]; f=np.where(z[...,None],1-a,0); v[...,:3]=v[...,:3]*(1-f)+col*f; v[...,3]=np.where(z&nd.binary_dilation(m,iterations=2),1,np.maximum(v[...,3],0)); c+=1
    return c
if __name__=='__main__':
    import lv,cvg
    for n,F in(('meeca-standard',lv.F),('meeca-carve',cvg.R)):
        a=np.asarray(Image.open(f'hdnext/{n}.png')).astype(np.float32)/255; o=a.copy()
        # the stripe's own colour: opaque, greenish gray, right above pink, in the headbands
        px=[]
        for k,(x,y,w,h) in F.items():
            v=a[y:y+int(h*.25),x:x+w]; p=(v[...,0]-v[...,1]>.16)&(v[...,2]-v[...,1]>.03)&(v[...,3]>.95); ab=np.zeros_like(p); 
            for s in range(3,7): ab[:-s]|=p[s:]
            g=ab&~p&(v[...,3]>.97)&(v[...,1]>v[...,0]-.03)&(v[...,:3].max(2)>.33); px.append(v[g][:,:3])
        px=np.vstack(px); col=np.median(px,0) if len(px)>30 else STR; print(n,'stripe',len(px),col.round(2)); c=0
        for k,(x,y,w,h) in F.items():
            c+=fill(a[y:y+h,x:x+w],col.astype(np.float32),maxw=6.5)
            if k in('walk_1','walk_3','walk_6','walk_2','walk_5','walk_7','walk_0','walk_4'): c+=fill(a[y:y+int(h*.2),x:x+w],col.astype(np.float32),maxw=6.5,close=True)
        print('filled',c); Image.fromarray((a*255).round().clip(0,255).astype(np.uint8),'RGBA').save(f'hdnext/{n}-full.png')
    o=Image.new('RGB',(1900,1290),(255,0,0)); i=Image.open('hdnext/meeca-standard-full.png'); g=Image.new('RGBA',i.size,(255,0,0,255)); g.alpha_composite(i); g=g.convert('RGB'); o.paste(g.crop((0,0,1100,900)).resize((1046,856),1),(0,0)); i=Image.open('hdnext/meeca-carve-full.png'); g=Image.new('RGBA',i.size,(255,0,0,255)); g.alpha_composite(i); g=g.convert('RGB'); o.paste(g.crop((0,0,410,206)).resize((850,427),3),(1050,0)); o.paste(g.crop((540,0,965,206)).resize((850,412),3),(1050,435)); o.save('red.png')
