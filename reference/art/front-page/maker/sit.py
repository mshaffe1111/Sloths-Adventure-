"""sit.py (ART-W6): the sitting pair's picks off their ground (her faint bench keyed out from the outside in, stopped by the ink line)."""
from pick import *
def inkkey(n,rows=(),crop=None):
    a=np.asarray(Image.open(TR+n+'.webp').convert('RGB')).astype(np.float32)/255; l=lum(a); warm=a[...,0]-a[...,2]; ok=(l>.60)|((l>.40)&(np.ptp(a,2)<.16))
    yy=np.mgrid[0:a.shape[0],0:a.shape[1]][0]
    for r0,r1 in rows: ok|=(yy>=r0)&(yy<=r1)&~((l<.27)&(warm>.06))
    lb,_=nd.label(ok); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0]); m=nd.binary_opening(m,iterations=3); l2,_=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m)
    return a,m
def fin(a,m): al=np.clip((blur(nd.binary_erosion(m,iterations=1).astype(np.float32),2.6)-.36)/.28,0,1); w=nd.binary_erosion(m,iterations=3); ix=nd.distance_transform_edt(~w,return_distances=False,return_indices=True); return np.dstack([np.where(w[...,None],a,a[ix[0],ix[1]]),al]).astype(np.float32)
def sitp0(n='sp-s2'): # him; the tail the painter gave him goes, his own hip is drawn closed
    a,m=inkkey(n); t=reg(a.shape,[(270,700),(362,722),(396,742),(398,768),(410,796),(430,812),(432,850),(270,850)],.6)>.5; m=m&~t; m=nd.binary_opening(m,iterations=2); p=fin(a,m); z=np.zeros(a.shape[:2],np.uint8); cv2.polylines(z,[np.round(np.vstack([two.cur((399,738),(399,786),(432,813)),two.cur((432,813),(470,838),(496,852))])*8).astype(np.int32)],False,255,9,cv2.LINE_AA,3); z=blur(z.astype(np.float32)/255,.8); p[...,:3]=p[...,:3]*(1-z[...,None])+np.array((.30,.09,.04))*z[...,None]; p[...,3]=np.maximum(p[...,3],z); return p
def wrist(p): # her wristbands, outlined by hand: green toward the arm, pink toward the hand, as on the hanging picture
    B=[([(383,722),(385,707),(396,689),(415,678),(435,675),(444,676)],[(389,731),(393,714),(404,698),(420,688),(440,685),(450,686)],[(397,741),(401,723),(412,707),(426,699),(445,695),(457,695)]),
       ([(535,680),(552,691),(566,708),(573,725),(575,742)],[(525,686),(539,698),(552,714),(560,731),(565,747)],[(512,693),(526,705),(540,722),(549,739),(554,752)])]
    for o,m_,i in B:
        for A_,C_,col in((o,m_,(.36,.62,.46)),(m_,i,(.93,.42,.53))): c=p[...,:3]; l=lum(c); m=(reg(p.shape,A_+C_[::-1],.7)*np.clip((l-.27)/.10,0,1))[...,None]; p[...,:3]=c*(1-m)+(np.array(col,np.float32)*(.42+1.05*l[...,None])).clip(0,1)*m
def sitp(n='sp-s2'): # his resting paw has three claws, as every paw of his: the fourth one goes
    from hands import draw
    p=sitp0(n)
    if n!='sp-s2': return p
    m,put_,xx,yy=draw(p); col=np.median(p[788:795,835:858,:3].reshape(-1,3),0); k=m(np.vstack([two.cur((811,800),(826,788),(868,800)),two.cur((868,800),(872,806),(864,811)),two.cur((864,811),(838,816.5),(811,815.5))]),0,.8); put_(k,col); put_(m(np.vstack([two.cur((811,806),(838,804),(866,804)),two.cur((864,811),(838,817),(811,816))]),0,1.6)*.35,col*.78)
    p[...,3][(yy>820.5)&(xx>811)&(xx<864)&(yy<835)]=0; put_(m(two.cur((809,818.5),(838,819),(868,811)),5),(.30,.09,.04)); return p
def sitm(n='sm-s1'): # her; the green stripe of her headband and wristbands back
    a,m=inkkey(n,((738,756),(858,874),(900,918))); m=m|(reg(a.shape,[(345,690),(360,711.5),(344,721),(332,730),(326.5,738),(323.5,747),(324,755),(318,762),(330,775),(400,775),(400,700)],.5)>.5); p=fin(a,m); c=p[...,:3]; yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32)
    pink=(c[...,0]>.60)&(c[...,0]-c[...,1]>.22)&(c[...,2]-c[...,1]>-.02)
    def stripe(region,line): # the upper part of a pink band, measured column by column
        q=pink&(region>.5); top=np.where(q.any(0),q.argmax(0),0).astype(np.float32); bot=np.where(q.any(0),q.shape[0]-1-q[::-1].argmax(0),0).astype(np.float32); ok=(bot-top)>12; X=np.arange(q.shape[1]); k=np.polyfit(X[ok],top[ok],4); k2=np.polyfit(X[ok],bot[ok],4); mid=np.polyval(k,X)+(np.polyval(k2,X)-np.polyval(k,X))*line; lo,hi=X[ok].min(),X[ok].max(); inn=(yy>np.polyval(k,X)[None]-5)&(xx>=lo-6)&(xx<=hi+6)&(c[...,0]>.42)&(c[...,0]-c[...,1]>.12)&(region>.5); inn=nd.binary_closing(inn,iterations=2); return np.clip(mid[None]-yy,0,1)*blur(inn.astype(np.float32),.8)
    g=stripe(reg(a.shape,[(318,140),(660,140),(660,310),(318,215)],.6),.42)[...,None]; l=lum(c)[...,None]; g_=np.array((.36,.60,.45))*(.30+l*1.25); p[...,:3]=c*(1-g)+g_*g; wrist(p); e=(np.clip(1-np.abs(g-.5)*2,0,1))*.0; return p.clip(0,1).astype(np.float32)
if __name__=='__main__':
    p,q=sitp(),sitm(); o=np.zeros((1216,2140,3),np.float32)+np.array((.30,.55,.45)); 
    for z,x in((p,0),(q,1110)): h=pm(z); s_=np.s_[:h.shape[0],x:x+h.shape[1]]; o[s_]=h[...,:3]+o[s_]*(1-h[...,3:])
    Image.fromarray((o*255).clip(0,255).astype(np.uint8)).save(S+'l.png')
