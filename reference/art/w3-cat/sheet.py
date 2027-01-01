"""every body with his head, his tail and his stone, straight from the game's sheet and table: python3 reference/art/w3-cat/sheet.py out.png"""
import re,json,math,sys; from PIL import Image,ImageDraw,ImageFont; import numpy as np,cv2
import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../'); t=open(R+'src/game/lightCatData.ts').read(); P=json.loads(re.search(r'CAT_PARTS = (.*?) as const',t).group(1)); A=Image.open(R+'src/assets/w3-310/light-cat.webp').convert('RGBA'); Z=4
def part(n,sx=1,sy=1): p=P[n]; q=A.crop((p['x'],p['y'],p['x']+p['w'],p['y']+p['h'])); return q.resize((max(1,round(p['w']/2*Z*sx)),max(1,round(p['h']/2*Z*sy))),Image.LANCZOS),(p['ox']*Z*sx,p['oy']*Z*sy)
def lay(W,n,x,y,a=0,sx=1,sy=1):
    q,(ox,oy)=part(n,sx,sy); T=Image.new('RGBA',W.size); T.paste(q,(round(x-ox),round(y-oy))); W.alpha_composite(T.rotate(-math.degrees(a),Image.BICUBIC,center=(x,y)) if a else T)
def tail(W,pts):
    q,_=part('tail'); a=np.asarray(q); L=q.width; b=np.array(pts,float); T=np.linspace(0,1,200); c=((1-T)**3)[:,None]*b[0]+(3*T*(1-T)**2)[:,None]*b[1]+(3*T*T*(1-T))[:,None]*b[2]+(T**3)[:,None]*b[3]; d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; k=d[-1]/L; H,Wd=W.size[1],W.size[0]; yy,xx=np.mgrid[:H,:Wd]; x0,x1=int(c[:,0].min()-60),int(c[:,0].max()+60); y0,y1=int(c[:,1].min()-60),int(c[:,1].max()+60); g=np.stack(np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)),-1).astype(float); D=((g[:,:,None]-c[None,None])**2).sum(-1); i=D.argmin(-1); v=g-c[i]; tg=np.gradient(c,axis=0); tg/=np.hypot(*tg.T)[:,None]; s=tg[i][...,0]*v[...,1]-tg[i][...,1]*v[...,0]; al=(tg[i]*v).sum(-1); u=(d[i]+al)/k
    o=cv2.remap(np.dstack([a[...,:3].astype(np.float32)*(a[...,3:]/255.),a[...,3].astype(np.float32)]).astype(np.float32),u.astype(np.float32),(-s+a.shape[0]/2).astype(np.float32),cv2.INTER_LINEAR,borderValue=0); o[...,:3]/=np.maximum(o[...,3:]/255,1e-3); im=Image.fromarray(o.clip(0,255).astype(np.uint8),'RGBA'); T_=Image.new('RGBA',W.size); T_.paste(im,(x0,y0)); W.alpha_composite(T_)
def cat(n,look=(.4,.1),shut=0,ears=(-16,16)):
    W=Image.new('RGBA',(360*Z,250*Z)); gx,gy=205*Z,240*Z; p=P[n]; tx,ty=gx+p['tail'][0]*Z,gy+p['tail'][1]*Z
    if n.startswith('sit'): tail(W,[(tx+10*Z,ty+2*Z),(tx-26*Z,gy-6*Z),(tx-54*Z,gy-9*Z),(tx-86*Z,gy-24*Z)])
    elif n=='flat': tail(W,[(tx+10*Z,ty),(tx-28*Z,ty+20*Z),(tx-50*Z,gy-8*Z),(tx-76*Z,gy-30*Z)])
    else: tail(W,[(tx+12*Z,ty-2*Z),(tx-40*Z,ty+20*Z),(tx-52*Z,ty-34*Z),(tx-30*Z,ty-72*Z)])
    lay(W,n,gx,gy); hx,hy,ha=p['head']; X,Y=gx+hx*Z,gy+hy*Z; r=lambda x,y:(X+(x*math.cos(ha)-y*math.sin(ha))*Z,Y+(x*math.sin(ha)+y*math.cos(ha))*Z)
    sx,sy=gx+p['stone'][0]*Z,gy+p['stone'][1]*Z; d=ImageDraw.Draw(W); d.polygon([(sx,sy-6*Z),(sx+4.4*Z,sy),(sx,sy+6*Z),(sx-4.4*Z,sy)],fill=(250,104,84),outline=(13,14,27),width=int(1.7*Z))
    x,y=r(76,-4); lay(W,'ear',x,y,ha+math.radians(ears[1]),.82,1); lay(W,'face',X,Y,ha); d=ImageDraw.Draw(W)
    for m,(x,y,rx,ry) in {'far':(77,21.5,8,11),'near':(50,22,12.4,11.8)}.items():
        x,y=r(x,y); e=lambda a,b,c,dx=0,dy=0:d.ellipse([x+dx*Z-a*Z,y+dy*Z-b*Z,x+dx*Z+a*Z,y+dy*Z+b*Z],fill=c)
        if shut: d.arc([x-rx*Z,y-ry*Z*.9,x+rx*Z,y+ry*Z*.6],20,160,fill=(12,13,26),width=int(3.4*Z)); continue
        e(rx+1.9,ry+1.9,(13,14,27)); e(rx,ry,(178,238,130)); e(rx*.55,ry*.75,(11,13,24),look[0]*rx*.3,look[1]*ry*.3); e(ry*.24,ry*.24,(255,255,255),look[0]*rx*.3-2,-ry*.3)
    x,y=r(41,-12); lay(W,'ear',x,y,ha+math.radians(ears[0]))
    if n=='sit1': q=P['sit1']; lay(W,'arm',gx+q['arm'][0]*Z,gy+q['arm'][1]*Z)  # (the arm he washes: over his face)
    return W
if __name__=='__main__':
    N=[n for n in ('sit','sit1','stalk','lifts','leap','flat','walk0','walk1','walk2','walk3','walk4','walk5') if n in P]; c=3; w,h=640,444; O=Image.new('RGB',(c*w,-(-len(N)//c)*(h+4)),(58,68,86)); d=ImageDraw.Draw(O)
    for i,n in enumerate(N): q=cat(n,shut=n in('flat','sit1')).resize((w,h),Image.LANCZOS); O.paste(q,(i%c*w,i//c*(h+4)),q); d.text((i%c*w+8,i//c*(h+4)+h-18),n,fill=(230,230,220))
    O.save(sys.argv[1]); print(O.size)
