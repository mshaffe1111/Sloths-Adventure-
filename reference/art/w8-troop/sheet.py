import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from puppet import *
from PIL import ImageFont
O=os.environ['TROOP_OUT']+'/'; KIT=Image.open(A+'roost.webp').convert('RGBA'); LAN=Image.open(A+'lantern.webp').convert('RGBA')
W,H=1800,1250; im=Image.open(A+'w8-far.webp').convert('RGB').crop((1300,250,2200,875)).resize((W,H),Image.BICUBIC).convert('RGBA'); im=Image.blend(im,Image.new('RGBA',(W,H),(52,84,128,255)),.55); d=ImageDraw.Draw(im)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',21)
def say(x,y,t): d.text((x,y),t,font=F,fill=(255,250,232),anchor='mm',stroke_width=2,stroke_fill=(20,26,44))
def puppet(x,y,t,k=2.2,bough=True,**kw):
    R=4; m=rim(monkey(R,**kw),R); w=int(260*k); m=m.resize((w,w),Image.LANCZOS)
    if bough: b=KIT.crop((0,0,480,150)); q=int(170*k/2.2*1.05); b=b.resize((q,int(150*q/480)),Image.LANCZOS); im.alpha_composite(b,(int(x-q/2),int(y-13*k)))
    im.alpha_composite(m,(int(x-130*k),int(y-40*k))); say(x,y+172*k if k>2 else y+172*k,t)
def stand(x,y,t,name,eyes,h,flip=False,extra=None,**kw):
    K=4; c=pose(name,eyes,K=K,**kw); c=extra(c,K) if extra else c; c=c.transpose(Image.FLIP_LEFT_RIGHT) if flip else c; c=rim(c,K); k=h/c.height; c=c.resize((int(c.width*k),int(h)),Image.LANCZOS); im.alpha_composite(c,(int(x-c.width/2),int(y-c.height))); say(x,y+24,t)
X=[150,440,730,1020,1310,1610]
puppet(X[0],95,'hangs'); puppet(X[1],95,'"now!"',head='joy',spread=17,look=(.8,.6)); puppet(X[2],95,'asleep',shut=True,arm=128); puppet(X[3],95,'the pale one reaches',pale=True,head='giggle',laugh=1,look=(-.9,.4)); puppet(X[4],95,'she can no more',pale=True,head='helpless',laugh=2,look=(0,1)); puppet(X[5],95,'the pale thief',pale=True,head='joy',spread=17,look=(-.8,.6))
def jar(c,K):  # the orange out of his hands, her light in: the jar of 8-4
    j=LAN.crop((0,0,64,112)); q=ImageDraw.Draw(c); k=.62*K; w=int(64*k); j=j.resize((w,int(112*k)),Image.LANCZOS); c.alpha_composite(j,(int(19*K-w/2),int(76*K-j.height*.62))); return c
y=790
stand(120,y,'a baby, thrown','capStartled',[(51.5,34),(69,34)],100,rr=10.5,look=(.8,-.5)); stand(330,y,'caught','capWorried',[(65,34),(84,33)],92,look=(0,-1)); stand(560,y,'the smallest, her jar','capEat',[(35,34),(53,35)],120,extra=jar,look=(-.6,.6)); stand(800,y,'"there"','capPoint',[(68,32),(87,32)],120,look=(1,-.2)); stand(1040,y,'sleep: cheek on hands','capWorried',[(65,34),(84,33)],120,shut=True)
stand(1590,y,'the old one calls','capScreech',[(39.5,33.5),(60.5,30)],160,look=(.9,-.4))
im.convert('RGB').save(O+'sheet.jpg',quality=90)
# Pokey, and the two skies
im=Image.open(O+'sheet.jpg').convert('RGBA'); d=ImageDraw.Draw(im); HD=Image.open(A+'hd.png').convert('RGBA'); k=2.2*.2525*1.06
def pok(x,y,turn,t,yy):
    p=HD.resize((int(HD.width*k),int(HD.height*k)),Image.LANCZOS).rotate(turn,expand=True); im.alpha_composite(p,(int(x-p.width/2),int(y))); say(x,yy,t)
b=KIT.crop((0,0,480,150)); q=230; b=b.resize((q,int(150*q/480)),Image.LANCZOS); im.alpha_composite(b,(130,862)); pok(245,880,180,'his turn: he hangs by his feet',1130)
c=pose('capStartled',[(51.5,34),(69,34)],K=4,look=(.8,-.5),rr=10.5); c=rim(c,4).resize((92,90),Image.LANCZOS).rotate(-35,expand=True,resample=Image.BICUBIC); im.alpha_composite(c,(395,985))
f=Image.open(O+'far-no-moon.png').crop((0,0,2639,1040)); f=f.resize((560,int(1040*560/2639)),Image.LANCZOS); im.paste(f,(580,880)); say(860,1130,"the far wood without its moon")
m=Image.open(O+'moon-piece.png'); m=m.resize((560,int(m.height*560/m.width)),Image.LANCZOS); im.alpha_composite(m,(1200,868)); say(1480,1240,'the moon, a piece of its own')
im.convert('RGB').save(O+'sheet.jpg',quality=90)
