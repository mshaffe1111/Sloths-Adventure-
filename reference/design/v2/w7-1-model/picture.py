# 7-1's gray sketch (DIRECT-62, 12-23): python3 picture.py ../w7-1-picture.png
import sys
from PIL import Image, ImageDraw, ImageFont
K=2; W,H=1500*K//2*1, 1130
im=Image.new('RGB',(1500,1130),'#f4f2ec'); d=ImageDraw.Draw(im)
f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s); fb=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
ST,DK,LT='#8f8b82','#4a4843','#cfcbc0'
def face(x,y,w=84,h=34,open_=False,big=1):
    d.rounded_rectangle((x-w/2,y,x+w/2,y+h),6,fill='#a7a399',outline=DK,width=2)
    for s in(-1,1):
        ex=x+s*w*.22; ey=y+h*.42
        if open_: d.ellipse((ex-7*big,ey-6*big,ex+7*big,ey+6*big),fill='white',outline=DK,width=2); d.ellipse((ex-2*big,ey-3*big,ex+3*big,ey+3*big),fill=DK)
        else: d.arc((ex-8*big,ey-5*big,ex+8*big,ey+5*big),20,160,fill=DK,width=3)
def sloth(x,y,flip=False,s=1.0):
    c='#b0703c'; d.ellipse((x-17*s,y-52*s,x+17*s,y),fill=c,outline=DK,width=2); d.ellipse((x-19*s,y-88*s,x+19*s,y-50*s),fill=c,outline=DK,width=2); q=-5*s if flip else 5*s; d.ellipse((x-12*s+q,y-80*s,x+12*s+q,y-56*s),fill='#ead2ae'); d.ellipse((x+q-7,y-72*s,x+q-3,y-67*s),fill=DK); d.ellipse((x+q+3,y-72*s,x+q+7,y-67*s),fill=DK)
def petal(x,y): d.ellipse((x-11,y-11,x+11,y+11),fill='#f7e3a0'); d.ellipse((x-7,y-8,x+7,y+8),fill='#c2456e')
def tile(x0,x1,y,name=None):
    d.rectangle((x0,y,x1,y+20),fill='#c4b79b',outline=DK,width=2); m=(x0+x1)/2
    d.line((m-26,y+2,m-12,y+9,m-16,y+18),fill=DK,width=2); d.line((m+8,y+1,m+16,y+10,m+30,y+18),fill=DK,width=2)
    if name: d.text((x0+5,y+22),name,font=fb(15),fill='#7a3b10')
def gate(x,y0,y1,name): d.rectangle((x-13,y0,x+13,y1),fill='#a7a399',outline=DK,width=2); [d.arc((x-9,y0+18,x-1,y0+26),20,160,fill=DK,width=2),d.arc((x+1,y0+18,x+9,y0+26),20,160,fill=DK,width=2)]; d.text((x+17,(y0+y1)/2-10),name,font=fb(17),fill='#1f4d6b')
# --- left: the first door, upright, 440 px of world
ox,oy=30,70; sc=1.0
d.text((ox,18),'1  THE FIRST DOOR, 2.0 s after he trod',font=fb(19),fill=DK); d.rectangle((ox,oy,ox+440,oy+952),fill='#e6e0d2',outline=DK,width=3)
d.rectangle((ox,oy+640,ox+440,oy+952),fill=ST)
d.rounded_rectangle((ox+292,oy+300,ox+440,oy+640),30,fill='#a7a399',outline=DK,width=3)
d.ellipse((ox+318,oy+390,ox+358,oy+424),fill='white',outline=DK,width=3); d.ellipse((ox+320,oy+398,ox+336,oy+416),fill=DK); d.arc((ox+384,oy+394,ox+428,oy+420),20,160,fill=DK,width=4)
d.polygon([(ox+366,oy+430),(ox+350,oy+490),(ox+386,oy+490)],outline=DK,width=3); d.rounded_rectangle((ox+320,oy+530,ox+430,oy+560),14,fill='#3a3833')
d.rounded_rectangle((ox+232,oy+618,ox+300,oy+642),12,fill='#bdb8ac',outline=DK,width=3); d.text((ox+226,oy+650),'the doorstep, a toe',font=f(15),fill='white')
sloth(ox+72,oy+640,True); petal(ox+44,oy+600)
d.line((ox+266,oy+700,ox+72,oy+700),fill='white',width=2); d.text((ox+118,oy+706),'200 px, 0.7 s',font=f(16),fill='white')
d.text((ox+20,oy+120),'He gave up and went for the petal.\nBehind him ONE eye has opened.\nThe view holds him AND the eye,\nthough he looks the other way.',font=f(17),fill=DK,spacing=6)
# --- right: the hard room, 620 px wide, 630 tall (second drawing: rises, not gaps)
ox,oy=520,70; d.text((ox,18),'9  THE HARD PLACE, whole, upright (620 wide, as wide as 4-7)',font=fb(19),fill=DK)
S=1.36; X=lambda v:ox+v*S; Y=lambda v:oy+868-v*S
d.rectangle((X(0),Y(638),X(620),Y(-50)),fill='#dcd6c7',outline=DK,width=3)
def slab(x0,x1,y,h=20,c=ST): d.rectangle((X(x0),Y(y),X(x1),Y(y-h)),fill=c,outline=DK,width=2)
slab(0,620,0,50); slab(282,300,230,230)
slab(280,340,250); slab(457,500,250); slab(600,620,250); slab(0,180,500)
tile(X(180),X(280),Y(125),'T1'); tile(X(340),X(457),Y(250),'T2'); tile(X(500),X(600),Y(250),'T4'); tile(X(180),X(280),Y(375),'T3')
d.rectangle((X(452),Y(638),X(476),Y(400)),fill='#8a7a5c',outline=DK,width=2)
gate(X(464),Y(400),Y(252),'A'); gate(X(110),Y(638),Y(502),'B')
face(X(398),Y(0),w=130,h=36); d.text((X(364),Y(0)+40),'face A',font=fb(16),fill='white'); face(X(550),Y(0),w=130,h=36); d.text((X(516),Y(0)+40),'face B',font=fb(16),fill='white')
sloth(X(70),Y(0)); d.line((X(24),Y(0),X(24),Y(72)),fill=DK,width=4); d.polygon([(X(24),Y(72)),(X(50),Y(62)),(X(24),Y(52))],fill='#d9a72c')
petal(X(398),Y(330)); petal(X(566),Y(330)); petal(X(312),Y(400)); petal(X(230),Y(440)); petal(X(230),Y(190))
for (x,y0,y1) in((398,222,14),(550,222,14)): d.line((X(x),Y(y0),X(x),Y(y1)),fill='#b5541c',width=3); d.polygon([(X(x)-7,Y(y1)-10),(X(x)+7,Y(y1)-10),(X(x),Y(y1))],fill='#b5541c')
d.text((X(6),Y(560)),'out',font=fb(17),fill=DK); d.text((X(500),Y(110)),'round to\nthe flag  >',font=f(15),fill=DK)
d.text((X(8),Y(300)),'each road 250\nover the last:\nhe gets up 194,\nEasy 214',font=f(15),fill=DK)
d.text((ox,oy+950),'T1 ON.   T2: on it and BACK, it falls on face A, gate A stays open.   Over the hole, through A.',font=f(15),fill=DK)
d.text((ox,oy+974),'T4: on it and BACK, it falls on face B, gate B stays open.   Back.   T3 ON.   Out.',font=f(15),fill=DK)
d.text((ox,oy+1002),'Waits on T2 for the gate: he goes down with it.   T3 before T4: in front of a shut gate.',font=f(15),fill='#7a3b10')
im.save(sys.argv[1])
