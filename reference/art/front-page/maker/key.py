"""key.py (ART-W6): a figure off its flat ground (blue or magenta), edge clean, no colour of the ground left in it. python3 key.py <in.png> <out.png>"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; b=np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3),a[:,:12].reshape(-1,3),a[:,-12:].reshape(-1,3)]); g=np.median(b,0)
    k=np.median(np.abs(b-g),0).max(); d=np.linalg.norm(a-g,axis=2); hue=lambda c:c-c.mean(-1,keepdims=True); gh=hue(g[None,None])[0,0]; gh/=np.linalg.norm(gh); s=(hue(a)@gh)/max((hue(g[None,None])@gh).item(),1e-6) # how much of the ground's colour
    bg=(d<.20)|(s>.72); lb,n=nd.label(bg); ed=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); sz=np.bincount(lb.ravel()); keep=np.isin(lb,ed[ed>0])|((sz[lb]>14)&bg) # the ground and its islands between arms
    al=1-np.clip(s/.80,0,1); near=cv2.dilate(keep.astype(np.uint8),np.ones((9,9)))>0; al=np.where(keep,0,np.where(near,al,1)).astype(np.float32); al=np.clip((al-.12)/.76,0,1)
    fg=a.copy(); e=near&(al<.999); solid=(al>.995)&~near; ix=nd.distance_transform_edt(~((al>.995)),return_distances=False,return_indices=True); near_c=a[ix[0],ix[1]]; un=(a-g*(1-al[...,None]))/np.maximum(al[...,None],.25); m=(al[...,None]*.55).clip(0,1); fg[e]=(un*m+near_c*(1-m))[e] # edge colour: the figure's own line, not the ground
    sp=np.clip((hue(fg)@gh)-.02,0,None)*(cv2.dilate(near.astype(np.uint8),np.ones((15,15)))>0); fg=fg-sp[...,None]*gh*.9
    o=np.dstack([fg.clip(0,1),al]); return o,g,k
if __name__=='__main__':
    o,g,k=key(Image.open(sys.argv[1])); Image.fromarray((o*255).round().astype(np.uint8),'RGBA').save(sys.argv[2]); ys,xs=np.nonzero(o[...,3]>.5); print('ground',g.round(2),'even to',round(float(k),3),'box',xs.min(),ys.min(),xs.max(),ys.max())
