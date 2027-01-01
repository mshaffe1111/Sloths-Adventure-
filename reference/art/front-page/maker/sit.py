"""sit.py (ART-W6): the sitting pair's picks off their ground (her faint bench keyed out from the outside in, stopped by the ink line)."""
from pick import *
def inkkey(n,rows=(),crop=None):
    a=np.asarray(Image.open(TR+n+'.webp').convert('RGB')).astype(np.float32)/255; l=lum(a); warm=a[...,0]-a[...,2]; ok=(l>.60)|((l>.40)&(np.ptp(a,2)<.16))
    yy=np.mgrid[0:a.shape[0],0:a.shape[1]][0]
    for r0,r1 in rows: ok|=(yy>=r0)&(yy<=r1)&~((l<.27)&(warm>.06))
    lb,_=nd.label(ok); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0]); m=nd.binary_opening(m,iterations=3); l2,_=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m)
    return a,m
def fin(a,m): al=np.clip((blur(nd.binary_erosion(m,iterations=1).astype(np.float32),2.6)-.36)/.28,0,1); w=nd.binary_erosion(m,iterations=3); ix=nd.distance_transform_edt(~w,return_distances=False,return_indices=True); return np.dstack([np.where(w[...,None],a,a[ix[0],ix[1]]),al]).astype(np.float32)
def sitp(n='sp-s1'): a,m=inkkey(n); return fin(a,m)
def sitm(n='sm-s1'): a,m=inkkey(n,((738,756),(858,874),(900,918))); return fin(a,m)
if __name__=='__main__':
    p,q=sitp(),sitm(); o=np.zeros((1216,2140,3),np.float32)+np.array((.30,.55,.45)); 
    for z,x in((p,0),(q,1110)): h=pm(z); s_=np.s_[:h.shape[0],x:x+h.shape[1]]; o[s_]=h[...,:3]+o[s_]*(1-h[...,3:])
    Image.fromarray((o*255).clip(0,255).astype(np.uint8)).save(S+'l.png')
