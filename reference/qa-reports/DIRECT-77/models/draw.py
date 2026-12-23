"""rooms.png from the rooms the solver plays (lev.py)"""
import sys
from PIL import Image, ImageDraw, ImageFont
from lev import LEVEL, traps
F=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
C=52;GX=60;BG='#ece5d8';ST='#8b8375';TOP='#d3ccbb';INK='#3a2f28';RED='#b03322'
WORDS={'1 TWO EDGES':('One stone, two edges. Down there he can be pushed, but he never comes','up again. Right: he lies against the wall, and nobody gets behind him.'),
'2 A FLOOR':('The hole swallows him. So the big one first: he is a floor.','What a child tries: the little one first, he goes straight into the hole.'),
'3 ON HIS BACK':('THE TURN. 1 and 2: the big one into the corner hole. Now POKEY has something','to stand on, and pushes the little one back under the ledge he came from.'),
'4 HE GOES ALONE':('Three floors, no help. Two edges on each floor, and one of them is right.','What a child tries: the short way, right, straight to the bottom.'),
'5 THE OTHER WAY':('Two holes. The near one first; the second big one goes off the OTHER edge','and all the way back, over the first one\'s back. The little one last.'),
'6 THE WHOLE ROAD':('THE HARD ONE. Each big one goes the road before him. The far hole is','filled by the one from the top. He comes last, floor by floor.')}
rows=[LEVEL[:3],LEVEL[3:6]];Y=110;hs=[max(r.h for r in R)*C for R in rows]
W=GX+3*(8*C+GX);H=Y+sum(hs)+2*130+20
im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im);d.text((GX,24),'7-7 HEAVY SLEEPER, with edges: he leans, and nothing ever comes up again',font=F(27,1),fill=INK)
d.text((GX,62),'Drawn from the rooms the solver plays. Orange: the little one. Brown: the big ones. Gold: the hollow. Red: the right rows, in order. One cell is 80 px, a room 640.',font=F(14),fill='#6d6156')
def stone(x,y,k,ghost=0):
    a,b=x+4,y+4
    if k=='L':d.ellipse((x+8,y+16,x+C-8,y+C),fill=None if ghost else '#e8954a',outline=INK if not ghost else '#e8954a',width=3)
    else:d.rounded_rectangle((x+3,y+3,x+C-3,y+C),9,fill=None if ghost else '#a5805a',outline=INK if not ghost else '#a5805a',width=3)
    if not ghost:
        for q in(-9,9):d.arc((x+C/2+q-5,y+C/2-1,x+C/2+q+5,y+C/2+8),10,170,fill=INK,width=2)
for R,hh in zip(rows,hs):
    for i,r in enumerate(R):
        ox=GX+i*(8*C+GX);oy=Y+42+(hh-r.h*C);P=lambda x,y:(ox+x*C,oy+(r.h-1-y)*C)
        d.text((ox,oy-32),r.name,font=F(19,1),fill=INK);d.rectangle((ox,oy,ox+8*C,oy+r.h*C),fill='#f6f1e6')
        for x,y in r.wall:
            a,b=P(x,y);low=y<=1 and (all(((q,y) in r.wall or y==1 or (q,0) in r.wall) for q in range(8)));thin=(not low) and not r.solid(x,y-1)
            h=C//2 if thin else C;d.rectangle((a,b,a+C,b+h),fill=ST)
            if not r.solid(x,y+1) or y+1>=r.h:d.rectangle((a,b,a+C,b+5),fill=TOP)
        gx,gy=P(*r.go);d.rectangle((gx+2,gy+C,gx+C-2,gy+C+8),fill='#f0c23c');stone(gx,gy,'L',1)
        for k,x,y in r.st:stone(*P(x,y),k)
        q=r.solve();n=0;used={};now=r.st
        for m in q['path']:
            n+=1;k,x,y,dd,cx,cy,fell,_=m;
            # the way it goes: along, down over the edge, one on
            a=P(x,y);e=P(cx,cy);o=(n*7)%22-8
            if fell:
                # where it leaves its floor (stones that lie in a hole are floor)
                ex=x;oc={(u,v) for _,u,v in now if (u,v)!=(x,y)}
                while 0<=ex<=7 and (r.solid(ex,y-1) or (ex,y-1) in oc):ex+=dd
                ex=max(0,min(7,ex));m0=P(ex,y);pts=[(a[0]+C/2+dd*20,a[1]+30+o),(m0[0]+C/2,m0[1]+30+o)]
                if ex==cx:pts.append((e[0]+C/2,e[1]+C/2-6))
                else:pts+=[(m0[0]+C/2,e[1]+30+o),(e[0]+C/2,e[1]+30+o)]
            else:pts=[(a[0]+C/2+dd*20,a[1]+30+o),(e[0]+C/2,e[1]+30+o)]
            d.line(pts,fill=RED,width=3,joint='curve');(px,py),(qx,qy)=pts[-2:];s=9
            if abs(qx-px)>abs(qy-py):z=1 if qx>px else -1;d.polygon([(qx+z*4,qy),(qx-z*s,qy-6),(qx-z*s,qy+6)],fill=RED)
            else:z=1 if qy>py else -1;d.polygon([(qx,qy+z*4),(qx-6,qy-z*s),(qx+6,qy-z*s)],fill=RED)
            tx,ty=pts[0][0]-dd*6,pts[0][1]-22-(6 if k=='S' else 0);
            while any(abs(z[0]-tx)<20 and abs(z[1]-ty)<20 for z in used):tx+=22
            used[(tx,ty)]=1;d.ellipse((tx-10,ty-10,tx+10,ty+10),fill=RED);d.text((tx,ty),str(n),font=F(14,1),fill='white',anchor='mm')
            now=[z for g,z in q['E'][now] if g==m][0]
        d.rectangle((ox,oy,ox+8*C,oy+r.h*C),outline='#1f62a8',width=3)
        for j,w in enumerate(WORDS[r.name]):d.text((ox,oy+r.h*C+10+j*19),w,font=F(11),fill=INK)
    Y+=hh+120
im.crop((0,0,W,Y+10)).save(sys.argv[1] if len(sys.argv)>1 else 'rooms.png');print(im.size)
