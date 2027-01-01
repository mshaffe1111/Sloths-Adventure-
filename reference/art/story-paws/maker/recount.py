import sys,show,sheet,final
from PIL import Image,ImageDraw
from count import W,U
D='/home/user/Sloths-Adventure-/reference/art/story-paws/'; import os
B=sheet.boxes(); RN=sys.argv[1] if len(sys.argv)>1 else '1'; R1={'1':('mc','mb','mx','pk','face','da','db','hug'),'2':('gr',),'3':('gv','gn','gy','gc')}[RN]; ix=[i for i,b in enumerate(B) if b[0].split('.')[0] in R1]; old={i:sheet.tile(B[i],200) for i in ix}
for a in range(7):
    if os.path.exists(D+f'pages/cels-{a}.webp'): show.PG[a]=Image.open(D+f'pages/cels-{a}.webp').convert('RGBA')
F=final.F
def pairs(ix,fn,nc=6,sz=150):
    nr=-(-len(ix)//nc); o=Image.new('RGB',(nc*(2*sz+12),nr*(sz+24)),(20,24,22)); d=ImageDraw.Draw(o)
    for q,i in enumerate(ix): X,Y=q%nc*(2*sz+12),q//nc*(sz+24); o.paste(old[i].resize((sz,sz),1),(X,Y+20)); o.paste(sheet.tile(B[i],sz),(X+sz+2,Y+20)); d.text((X+2,Y+2),f'{i} {B[i][0]} {B[i][1]}',font=F(13),fill=(235,230,210))
    o.save(fn,quality=88); print(fn,o.size)
if __name__=='__main__':
    pairs([i for i in ix if i in W or i in U],D+{'1':'4-round1','2':'7-round2','3':'9-round3'}[RN]+'-paws-before-after.jpg')
    n=72
    for s in range(0,len(ix),n):
        o=Image.new('RGB',(1900,1300)); d=ImageDraw.Draw(o)
        for q,i in enumerate(ix[s:s+n]): X,Y=q%12*158,q//12*216; t=sheet.tile(B[i],156); o.paste(t,(X,Y+14)); d.text((X+1,Y+1),f'{i} {B[i][0]}',fill=(255,255,0))
        o.save(f'rc{RN}-{s//n}.png')
