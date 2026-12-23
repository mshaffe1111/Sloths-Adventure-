import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wall import WALL
from PIL import Image, ImageDraw, ImageFont
F=lambda n,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n)
K=.62; W=int(140*K); INK='#3b3330'
def eyes(d,x,y,open_=False):
    for q in (-11,11):
        if open_: d.ellipse((x+q-5,y-5,x+q+5,y+5),fill='#fff',outline=INK)
        else: d.arc((x+q-6,y-6,x+q+6,y+4),10,170,fill=INK,width=2)
def cork(d,x,y): # its cap stands 80 over the floor whose top is y
    c=int(80*K); d.rounded_rectangle((x-W//2+3,y-c,x+W//2-3,y),6,fill='#c98f5a',outline=INK,width=2); d.rectangle((x-W//2+9,y,x+W//2-9,y+18),fill='#c98f5a',outline=INK,width=2); eyes(d,x,y-c//2)
def beetle(d,x,y,side):
    s=1 if side=='L' else -1; d.ellipse((x-24,y-32,x+24,y),fill='#6d7f6a',outline=INK,width=2); d.ellipse((x+s*18-9,y-22,x+s*18+9,y-4),fill='#6d7f6a',outline=INK,width=2); d.ellipse((x+s*20-3,y-17,x+s*20+3,y-11),fill='#fff',outline=INK)
def petal(d,x,y): d.ellipse((x-7,y-7,x+7,y+7),fill='#e58bb8',outline='#7d2f5a')
def pokey(d,x,y): d.ellipse((x-13,y-int(89*K),x+13,y),fill='#8a5a33',outline=INK,width=2)
def wall(d,X,Y,ks,first):
    y=Y
    d.rectangle((X-10,y,X+3*W+10,y+14),fill='#a89c8c',outline=INK)
    for k in ks:
        act,st,h,beet,pet,what=WALL[k]; top=y-int(h*K)
        d.rectangle((X-14,top,X,y),fill='#cfc5b4'); d.rectangle((X+3*W,top,X+3*W+14,y),fill='#cfc5b4')
        for p in pet: petal(d,X+'ABC'.index(p)*W+W//2,y-20)
        for c,q in enumerate(st):
            b=(X+c*W+1,top,X+(c+1)*W-1,top+18)
            if q=='o': continue
            d.rectangle(b,fill='#e8c98f' if q=='F' else '#8d8478',outline=INK,width=2)
            if q=='F': eyes(d,(b[0]+b[2])//2,top+9)
        below=WALL[k-1] if k else None
        if h>185: c=[q for q in range(3) if st[q]=='F'][0 if k!=7 else 1]; cork(d,X+c*W+W//2,y)
        if beet:
            for s in beet: beetle(d,X-38 if s=='L' else X+3*W+38,top,s)
        d.text((X+3*W+78,top+int(h*K)//2-16),f'{k+1}',font=F(19,True),fill=INK)
        w=what.split(' '); ln=['']
        for q in w:
            if len(ln[-1]+q)>39: ln.append('')
            ln[-1]+=q+' '
        d.text((X+3*W+108,top+int(h*K)//2-8*len(ln)),'\n'.join(ln),font=F(13),fill=INK)
        if h>185: d.text((X-104,top+int(h*K)//2-8),'210 high',font=F(13,True),fill='#b3361f')
        y=top
    return y
im=Image.new('RGB',(1560,1230),'#ece6db'); d=ImageDraw.Draw(im)
d.text((40,16),'7-2 BROWN VINES: the wall, from the same rows the model climbs',font=F(24,True),fill=INK)
d.text((40,48),'Yellow = a face in the ceiling. Gray = plain, never moves. Brown = a cork, 80 px over its floor. Beetle = the Tidy One, at home on the floor above. Every storey 135 px but three.',font=F(13),fill='#5b524c')
X1,X2=150,880; base=1090
d.text((X1,1172),'THE FIRST WALL (floors 1 to 6)',font=F(17,True),fill=INK); d.text((X2,1172),'THE SECOND WALL (floors 7 to 12)',font=F(17,True),fill=INK)
d.text((X1,1196),'below it: the foot, a brown vine with her note, 15 s',font=F(13),fill='#5b524c')
d.text((X2,1196),'on its top: the great stone bird. THE',font=F(13),fill='#5b524c')
t1=wall(d,X1,base,range(0,6),0); t2=wall(d,X2,base,range(6,12),6)
pokey(d,X1+2*W+W//2-24,base)
# the phone, upright
a=(X1-15,base+30-int(990*K),X1-15+int(460*K),base+30); d.rectangle(a,outline='#1b6ca8',width=4); d.text((a[0]+4,a[3]+4),'one phone, upright',font=F(13,True),fill='#1b6ca8')
# the bird
bx=X2+W*3//2; d.polygon([(bx-120,t2-70),(bx-20,t2-50),(bx-16,t2-6),(bx+16,t2-6),(bx+20,t2-50),(bx+120,t2-70),(bx+30,t2-88),(bx-30,t2-88)],fill='#b9ad9c',outline=INK); eyes(d,bx,t2-74)
# outside
d.text((X1,t1-112),'OUTSIDE, 35 s: brown vines up the wall\'s face,\na creep under a low stone, windows with\nsomebody tidying behind them. FLAG',font=F(14,True),fill='#4c6b3a')
for q in (0,60,130): d.line((X1+q,t1-14,X1+q+8,t1-58),fill='#7a5a2e',width=5)
d.line((X1+300,t1-60,X1+480,t1-60),fill='#4c6b3a',width=4); d.polygon([(X1+480,t1-68),(X1+480,t1-52),(X1+498,t1-60)],fill='#4c6b3a'); d.text((X1+505,t1-70),'to the second wall',font=F(13),fill='#4c6b3a')
top=im.crop((0,0,1560,72)); body=im.crop((0,375,1560,1220)); im=Image.new('RGB',(1560,917),'#ece6db'); im.paste(top,(0,0)); im.paste(body,(0,72)); im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'wall.png')); print(im.size,t1,t2,sum(q[2] for q in WALL))
