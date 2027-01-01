import sys,os,show
from PIL import Image,ImageDraw
from count import W,U
import sheet,final
D='/home/user/Sloths-Adventure-/reference/art/story-paws/'; B=sheet.boxes()
def run(pre,extra,fn,nc=6,w=150,h=200):
    K=[k for k in show.K if k.split('.')[0] in pre and (k in extra or (any(B[i][0]==k for i in list(W)+list(U)) if len(sys.argv)<2 or k[:3] in('gr.','gv.','gn.','gy.','gc.') else False))]
    old={k:show.cel(k) for k in K}
    for a in range(7):
        p=D+f'pages/cels-{a}.webp'
        if os.path.exists(p): show.PG[a]=Image.open(p).convert('RGBA')
    nr=-(-len(K)//nc); o=Image.new('RGB',(nc*(2*w+14),nr*(h+24)),(20,24,22)); d=ImageDraw.Draw(o)
    for q,k in enumerate(K):
        X,Y=q%nc*(2*w+14),q//nc*(h+24); d.text((X+2,Y+2),k,font=final.F(14),fill=(235,230,210))
        for j,i in enumerate((old[k],show.cel(k))): i=i.copy(); i.thumbnail((w,h),1); o.paste(i,(X+j*(w+2),Y+21))
    o.save(fn,quality=90); print(len(K),fn,o.size)
if __name__=='__main__' and sys.argv[1:]==['3']: run(('gv','gn','gy','gc'),(),D+'8-round3-whole-before-after.jpg',5,185,210)
elif __name__=='__main__' and len(sys.argv)>1: run(('gr','mc','pk','hug'),('mc.idle','mc.grip_wall','pk.fume','hug.sit_hug'),D+'6-round2-whole-before-after.jpg',3,300,390)
elif __name__=='__main__': run(('mc','mb','mx','pk','face','da','db','hug'),('face.beam','face.drowsy','da.reach_slump','hug.hug_b','hug.hug_c','hug.cheek_glad','hug.heart_hands','hug.arm_around','pk.box_sit_smile','mc.run_a'),D+'5-round1-whole-before-after.jpg')
