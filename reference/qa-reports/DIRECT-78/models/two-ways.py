"""7-8: two ways up one tower, cut open (DIRECT-54, 12-23). What all three ideas share."""
import sys
from PIL import Image,ImageDraw,ImageFont
F=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
K=.41;INK='#33262a';im=Image.new('RGB',(1170,1480),'#f1e6df');d=ImageDraw.Draw(im)
d.text((40,22),'7-8 THE UPPER TEMPLE: two ways up, both in one picture',font=F(26,1),fill=INK)
d.text((40,58),'The tower cut open. Left the outside, in the evening; right the inside, in the dark. What fills the storeys waits for the idea Matt picks.',font=F(14),fill='#75605f')
OX,BOT=300,1440;X=lambda x:OX+x*K;Y=lambda h:BOT-h*K
W=640;ST=320;LA=160;NS=[2,3,2]
# heights: foot 200, leg 640, landing 160, leg 640, landing 160, leg 640, top 320
h=200;legs=[];land=[]
for i in range(3):
    legs.append(h);h+=NS[i]*ST
    if i<2:land.append(h);h+=LA
TOP=h
sky=[(247,196,140),(214,110,96),(110,58,96)]
for yy in range(int(Y(TOP+330)),BOT):
    t=(BOT-yy)/(BOT-Y(TOP+330));a,b,u=(sky[0],sky[1],t*2) if t<.5 else (sky[1],sky[2],t*2-1);d.line((X(0),yy,X(300),yy),fill=tuple(int(p+(q-p)*u) for p,q in zip(a,b)))
d.rectangle((X(340),Y(TOP),X(640),BOT),fill='#33303c');d.rectangle((X(300),Y(TOP),X(340),BOT),fill='#877c78')
d.rectangle((X(0),Y(TOP+330),X(640),Y(TOP)),fill='#6e3a60')
def ledge(x0,x1,y,c='#b7aaa2'):d.rectangle((X(x0),Y(y),X(x1),Y(y)+8),fill=c)
def pok(x,y,s=1):
    a,b=X(x),Y(y);d.ellipse((a-7,b-22,a+7,b),fill='#b3763f',outline=INK);d.ellipse((a-8,b-36,a+8,b-20),fill='#f1dcb4',outline=INK)
def sen(x,y):
    a,b=X(x),Y(y);d.rectangle((a-7,b-26,a+7,b),fill='#97a1b0',outline=INK);d.rectangle((a-7,b-40,a+7,b-27),fill='#aab3c0',outline=INK);d.pieslice((a-9,b-46,a+9,b-34),180,360,fill='#7a9a4c',outline=INK);d.ellipse((a+2,b-50,a+8,b-44),fill='white',outline=INK);d.line((a+13,b,a+13,b-52),fill='#5a6270',width=3)
def friend(x,y,c):
    a,b=X(x),Y(y);d.ellipse((a-9,b-20,a+9,b),outline=c,width=3);d.ellipse((a-6,b-33,a+6,b-20),outline=c,width=3)
petal=lambda x,y:d.ellipse((X(x)-4,Y(y)-4,X(x)+4,Y(y)+4),fill='#ffd34d',outline='#8a6414')
d.rectangle((X(0),Y(0),X(640),Y(0)+14),fill='#877c78')
# foot
d.rectangle((X(300),Y(200),X(340),Y(0)),fill='#877c78');d.pieslice((X(200),Y(190),X(290),Y(60)),180,360,fill='#ffe9b5');d.rectangle((X(200),Y(125),X(290),Y(0)),fill='#ffe9b5');d.pieslice((X(350),Y(190),X(440),Y(60)),180,360,fill='#0f0e14');d.rectangle((X(350),Y(125),X(440),Y(0)),fill='#0f0e14')
pok(120,0);sen(320,0)
Z=[(20,150),(110,250),(150,290),(40,170)];R=[(350,470),(470,620),(520,630),(360,500)]
for n,b in enumerate(legs):
    for s in range(NS[n]):
        for j,(z,r) in enumerate(zip(Z,R)):
            y=b+s*ST+j*80
            if (s,j)==(0,0):continue
            ledge(*z,y,'#e6d2c2');ledge(*r,y,'#6d6878')
    for s in range(NS[n]):
        if (n,s) in((2,1),(1,1)):continue
        y=b+s*ST+120;d.rectangle((X(294),Y(y+120),X(346),Y(y)),fill='#f3d58d',outline=INK,width=2)
        friend(262,y+10,'#fff4dc');friend(378,y+10,'#f3d58d')
for q in land+[legs[0]]:
    if q in land:
        d.rectangle((X(300),Y(q+LA),X(340),Y(q)),fill='#f3d58d');ledge(0,640,q,'#fff0d8')
ledge(0,640,TOP,'#fff0d8')
# the petals' road that changes sides twice
for i in range(12):petal(*((60+(i%4)*55,legs[0]+60+i*52)))
for i in range(5):petal(300+i*30-60,land[0]+50)
for i in range(18):petal(*((380+(i%4)*55,legs[1]+60+i*51)))
for i in range(5):petal(380-i*30,land[1]+50)
for i in range(12):petal(*((60+(i%4)*55,legs[2]+40+i*48)))
pok(170,legs[0]+160);sen(560,legs[0]+80)
# top: the table
cx,cy=X(320),Y(TOP+70);d.ellipse((X(120),cy-16,X(520),cy+20),outline='#ffe2a6',width=4)
for i,x in enumerate((75,130,185,240,400,455,510,565)):friend(x,TOP+(110 if 0<i<7 else 60),'#ffe2a6')
friend(215,TOP+10,'#ffe2a6');friend(425,TOP+10,'#ffe2a6');pok(320,TOP);
T=[(TOP+240,'THE TOP','Both ways come out at the two ends of one bench. Now both','halves of the wall are one picture: ten friends round a table,','all talking, and a gap. He stands in it. He turns to tell','somebody. And the sentry is there. A breath. The moss goes up. VERY.'),
(legs[2]+470,'LEG 3, the hard one','All of it in view from the crossing.','The last storey has no window: here he is alone.'),
(land[1]+100,'CROSSING 2','Again. Now he knows both.'),
(legs[1]+470,'LEG 2, three storeys','Now each way needs something from the other.'),
(land[0]+100,'CROSSING 1','Stay, or change. The sentry comes through too, and lifts','his moss. From here both next legs are in view, whole.'),
(legs[0]+470,'LEG 1','Each way teaches its one thing.','THE WINDOWS: he sees the sentry on the other way, the petals','over there, and the other half of the picture on the wall:','out here one friend points, in there is what he points at.'),
(110,'THE FOOT','Two doors. A leaf blows out of one, the other is dark.','He takes one; a breath later the sentry takes the other.')]
for hh,t,*w in T:
    y=Y(hh);d.text((640,y),t,font=F(18,1),fill=INK)
    for i,l in enumerate(w):d.text((640,y+25+i*19),l,font=F(14),fill=INK)
d.text((X(0),Y(TOP+330)-24),'OUTSIDE 300',font=F(13,1),fill=INK);d.text((X(400),Y(TOP+330)-24),'INSIDE 300',font=F(13,1),fill=INK)
# what a phone sees
def view(x0,y0,x1,y1,c):d.rectangle((X(x0),Y(y1),X(x1),Y(y0)),outline=c,width=4)
view(-8,land[0]-36,648,land[0]+1350,'#1f62a8');d.text((60,Y(land[0]+1090)),'Upright, from',font=F(14,1),fill='#1f62a8');d.text((60,Y(land[0]+1090)+19),'the crossing: the',font=F(14),fill='#1f62a8');d.text((60,Y(land[0]+1090)+38),'whole next leg,',font=F(14),fill='#1f62a8');d.text((60,Y(land[0]+1090)+57),'both ways. The top',font=F(14),fill='#1f62a8');d.text((60,Y(land[0]+1090)+76),'part is under the',font=F(14),fill='#1f62a8')
d.text((60,Y(land[0]+1090)+95),'hearts',font=F(14),fill='#1f62a8')
ys=Y(land[0]+140);d.text((60,ys),'Dots: a road of',font=F(14,1),fill='#8a6414');d.text((60,ys+19),'petals that',font=F(14),fill='#8a6414');d.text((60,ys+38),'changes sides',font=F(14),fill='#8a6414');d.text((60,ys+57),'at both crossings',font=F(14),fill='#8a6414')
im.save(sys.argv[1]);print(TOP,Y(TOP+330))
