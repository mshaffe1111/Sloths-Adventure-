"""sit.py (ART-W6): the sitting pair's picks off their ground (her faint bench keyed out from the outside in, stopped by the ink line)."""
from pick import *
def inkkey(n,rows=(),crop=None):
    a=np.asarray(Image.open(TR+n+'.webp').convert('RGB')).astype(np.float32)/255; l=lum(a); warm=a[...,0]-a[...,2]; ok=(l>.60)|((l>.40)&(np.ptp(a,2)<.16))
    yy=np.mgrid[0:a.shape[0],0:a.shape[1]][0]
    for r0,r1 in rows: ok|=(yy>=r0)&(yy<=r1)&~((l<.27)&(warm>.06))
    lb,_=nd.label(ok); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0]); m=nd.binary_opening(m,iterations=3); l2,_=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m)
    return a,m
def fin(a,m): al=np.clip((blur(nd.binary_erosion(m,iterations=1).astype(np.float32),2.6)-.36)/.28,0,1); w=nd.binary_erosion(m,iterations=3); ix=nd.distance_transform_edt(~w,return_distances=False,return_indices=True); return np.dstack([np.where(w[...,None],a,a[ix[0],ix[1]]),al]).astype(np.float32)
def sitp(n='sp-s2'): # him; the tail the painter gave him goes, his own hip is drawn closed
    a,m=inkkey(n); t=reg(a.shape,[(270,700),(362,722),(396,742),(398,768),(410,796),(430,812),(432,850),(270,850)],.6)>.5; m=m&~t; m=nd.binary_opening(m,iterations=2); p=fin(a,m); z=np.zeros(a.shape[:2],np.uint8); cv2.polylines(z,[np.round(np.vstack([two.cur((399,738),(399,786),(432,813)),two.cur((432,813),(470,838),(496,852))])*8).astype(np.int32)],False,255,9,cv2.LINE_AA,3); z=blur(z.astype(np.float32)/255,.8); p[...,:3]=p[...,:3]*(1-z[...,None])+np.array((.30,.09,.04))*z[...,None]; p[...,3]=np.maximum(p[...,3],z); return p
def sitm(n='sm-s1'): # her; the green stripe of her headband and wristbands back
    a,m=inkkey(n,((738,756),(858,874),(900,918))); p=fin(a,m); h,s_,v=hsv(p); pink=((h>325)|(h<8))&(s_>.30)&(v>.45)
    band=reg(a.shape,np.vstack([two.cur((330,182),(430,120),(560,180)),two.cur((560,180),(620,214),(640,262)),two.cur((634,276),(600,224),(540,200)),two.cur((540,200),(430,152),(336,196))]),1.2)
    g=blur(((pink)&(band>.3)).astype(np.float32),.8)*band; l=lum(p[...,:3])[...,None]; p[...,:3]=p[...,:3]*(1-g[...,None])+(np.array((.42,.66,.50))*(.35+l*1.15))*g[...,None]; return p
if __name__=='__main__':
    p,q=sitp(),sitm(); o=np.zeros((1216,2140,3),np.float32)+np.array((.30,.55,.45)); 
    for z,x in((p,0),(q,1110)): h=pm(z); s_=np.s_[:h.shape[0],x:x+h.shape[1]]; o[s_]=h[...,:3]+o[s_]*(1-h[...,3:])
    Image.fromarray((o*255).clip(0,255).astype(np.uint8)).save(S+'l.png')
