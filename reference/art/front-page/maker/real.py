"""real.py (ART-W6): our best whole real drawings of the two near the moment's poses, each alone on white, 1000 px high: reference/art/front-page/order/real-*.png"""
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R='/home/user/Sloths-Adventure-/'; A='reference/animation-sheets/'; G='src/assets/story/hd/'; FR='/tmp/claude-0/s/955264230877/scratchpad/fr/'
L=[('real-pokey-one-arm-up',A+'slomatt/standard-set/07_slide-roll-ledge.jpg',(38,500,236,772)),('real-pokey-both-arms-hang',A+'slomatt/standard-set/07_slide-roll-ledge.jpg',(312,494,458,772)),
('real-pokey-hangs-on-rope',A+'slomatt/standard-set-v2/04_vine-crossing-branch-crawl-swing.jpg',(74,18,184,250)),('real-pokey-face-content',G+'pokey-3.webp',None,(440,170)),('real-pokey-face-at-us',G+'pokey-3.webp',None,(770,170)),
('real-meeca-flying-arms-up',G+'meeca-1.webp',None,(800,1100)),('real-meeca-jump-open-mouth',G+'meeca-1.webp',None,(715,1550)),('real-meeca-jump-glad',A+'story/02_pokey-emotion-poses.jpg',(40,20,232,256)),
('real-meeca-shouts',A+'story/02_pokey-emotion-poses.jpg',(808,280,1010,510)),('real-meeca-loses-balance',A+'story/02_pokey-emotion-poses.jpg',(284,772,488,1012)),('real-meeca-screams-arms-up',A+'story/03_pokey-action-poses.jpg',(26,284,236,508))]
out=[]; rows=[]
for n,p,box,*at in L:
    im=Image.open((FR if p.startswith('src') else R)+p)
    if box is None:
        a=np.asarray(im.convert('RGBA')).astype(np.float32)/255; lb,_=nd.label(a[...,3]>.3); x,y=at[0]; w=lb[y-60:y+60,x-60:x+60]; k=np.bincount(w[w>0]).argmax(); m=lb==k; ys,xs=np.nonzero(m); box=(int(xs.min())-6,int(ys.min())-6,int(xs.max())+7,int(ys.max())+7); box=(max(0,box[0]),max(0,box[1]),box[2],box[3]); s=np.s_[box[1]:box[3],box[0]:box[2]]; q=a[s].copy(); q[...,3]*=nd.binary_dilation(m,iterations=3)[s]; al=nd.binary_fill_holes(q[...,3]>.5); q[...,3]=np.maximum(q[...,3],nd.binary_erosion(al,iterations=2)); rgb=q[...,:3]*q[...,3:]+1-q[...,3:]
    else:
        a=np.asarray(im.convert('RGB')).astype(np.float32)/255; q=a[box[1]:box[3],box[0]:box[2]]; g=np.median(np.concatenate([q[0],q[-1],q[:,0],q[:,-1]]),0); d=np.abs(q-g).max(2); bg=d<.10; lb,_=nd.label(bg); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0]); l2,c=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m); al=cv2.GaussianBlur(nd.binary_erosion(m,iterations=1).astype(np.float32),(0,0),.7)[...,None]; rgb=q*al+1-al
    k=1000/rgb.shape[0]; z=cv2.resize(rgb.astype(np.float32),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); z=z+(z-cv2.GaussianBlur(z,(0,0),3))*.8; i=Image.fromarray((z.clip(0,1)*255).astype(np.uint8)); c=Image.new('RGB',(i.width+80,1080),'white'); c.paste(i,(40,40)); c.save(R+f'reference/art/front-page/order/{n}.png',optimize=True); out.append((n,c)); rows.append(f'| {n}.png | {p} | {box} | {box[2]-box[0]} x {box[3]-box[1]} |')
open(R+'reference/art/front-page/order/REAL.md','w').write('# The real two, whole, near the poses of the moment (all from our own sheets)\n\n| picture (1000 px high, on white) | where from | crop box x0 y0 x1 y1 | real size there |\n|---|---|---|---|\n'+'\n'.join(rows)+'\n')
o=Image.new('RGB',(1950,1100),'white'); d=ImageDraw.Draw(o); x=y=0
for n,c in out:
    t=c.copy(); t.thumbnail((400,530)); 
    if x+t.width>1950: x=0; y+=550
    o.paste(t,(x,y+14)); d.text((x+4,y),n,fill=(200,0,0)); x+=t.width+4
o.save('/tmp/claude-0/s/955264230877/scratchpad/l.png')
