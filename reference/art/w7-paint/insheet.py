# the before/now sheet from the stills in the scratch folder: python3 insheet.py <stills> <out.jpg>
from PIL import Image, ImageDraw, ImageFont
import sys
S=sys.argv[1]+'/'; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30); f=lambda q: Image.open(S+q+'.png').convert('RGB')
def row(L,box):
    q=[(t,i.crop(box)) for t,i in L]; h=box[3]-box[1]; W=Image.new('RGB',(sum(i.width+10 for _,i in q),h+44),'white'); d=ImageDraw.Draw(W); x=0
    for t,i in q: d.text((x+4,4),t,fill='black',font=F); W.paste(i,(x,44)); x+=i.width+10
    return W
A=row([('Matt sent back',f('s0/nose-up')),('my first drawing',f('s1/nose-up')),('now: asleep',f('p3/n1asleep-up')),('now: awake',f('p1/noseon-up')),('now: the sneeze (small face)',f('p2/smalltight-up'))],(0,180,824,1300))
B=row([('Matt sent back',f('s0/stones2-up')),('my first drawing',f('s1/stones2-up')),('now',f('p1/stones2-up')),('now: one goes back in',f('p2/squarewarn-up')),('now: the sleepy one',f('p2/sleepy-up'))],(0,400,824,1250))
C=row([('now, sideways',f('p1/stones2-side')),('now, sideways',f('p3/n1asleep-side'))],(0,0,1830,824)); C=C.resize((A.width,C.height*A.width//C.width),Image.LANCZOS)
o=Image.new('RGB',(A.width,A.height+B.height+C.height),'white'); y=0
for i in (A,B,C): o.paste(i,(0,y)); y+=i.height
o.resize((o.width*3//5,o.height*3//5),Image.LANCZOS).save(sys.argv[2],quality=88)
