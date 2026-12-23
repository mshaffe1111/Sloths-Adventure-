"""end.png: the rest, the slope and the arms"""
import sys
from PIL import Image,ImageDraw,ImageFont
F=lambda s,b=0:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
C=52;INK='#3a2f28';RED='#b03322';ST='#8b8375';TOP='#d3ccbb'
im=Image.new('RGB',(1560,560),'#ece5d8');d=ImageDraw.Draw(im)
def box(ox,oy,w,h,t):d.text((ox,oy-30),t,font=F(19,1),fill=INK);d.rectangle((ox,oy,ox+w*C,oy+h*C),fill='#f6f1e6')
def fl(ox,oy,x0,x1,y,b):d.rectangle((ox+x0*C,oy+y*C,ox+x1*C,oy+b*C),fill=ST);d.rectangle((ox+x0*C,oy+y*C,ox+x1*C,oy+y*C+5),fill=TOP)
def little(x,y,g=0):d.ellipse((x-18,y-36,x+18,y),fill=None if g else '#e8954a',outline='#e8954a' if g else INK,width=3)
def big(x,y):d.rounded_rectangle((x-24,y-50,x+24,y),9,fill='#a5805a',outline=INK,width=3)
def pokey(x,y,flat=0):
    if flat:d.ellipse((x-26,y-18,x+14,y),fill='#b3763f',outline=INK,width=2);d.ellipse((x+8,y-22,x+30,y-2),fill='#f1dcb4',outline=INK,width=2)
    else:d.ellipse((x-11,y-34,x+11,y),fill='#b3763f',outline=INK,width=2);d.ellipse((x-12,y-56,x+12,y-32),fill='#f1dcb4',outline=INK,width=2)
def ar(p):
    d.line(p,fill=RED,width=3,joint='curve');(a,b),(q,r)=p[-2:]
    if abs(q-a)>abs(r-b):z=1 if q>a else -1;d.polygon([(q+4*z,r),(q-9*z,r-6),(q-9*z,r+6)],fill=RED)
    else:d.polygon([(q,r+4),(q-6,r-9),(q+6,r-9)],fill=RED)
d.text((60,20),'7-7: the rest, the slope, the arms',font=F(25,1),fill=INK)
ox,oy=60,110;box(ox,oy,8,7,'REST (between 4 and 5)');fl(ox,oy,0,8,6,7);fl(ox,oy,2,6,3,3.5);fl(ox,oy,0,1,3,3.5);big(ox+4.5*C,oy+3*C);d.ellipse((ox+16,oy+3*C-26,ox+38,oy+3*C),fill='#7c5136',outline=INK,width=2);d.ellipse((ox+20,oy+3*C-40,ox+34,oy+3*C-24),fill='#7c5136',outline=INK,width=2)
d.arc((ox+6.4*C,oy+20,ox+7.7*C,oy+2.4*C),0,360,fill='#7a9a5c',width=4);d.text((ox+6.55*C,oy+2.5*C),'the tree',font=F(12),fill=INK);ar([(ox+4*C,oy+2.5*C),(ox+1.5*C,oy+2.5*C),(ox+1.5*C,oy+5.7*C)])
ox=540;box(ox,oy,9,7,'THE SLOPE: he gets away')
for i in range(5):fl(ox,oy,i*1.35,(i+1)*1.35 if i<4 else 9,1.2+i*.95,7)
d.rectangle((ox+8*C,oy+5*C,ox+9*C,oy+6*C),fill='#f6f1e6');d.rectangle((ox+6.2*C,oy+5*C,ox+7.2*C,oy+5*C+8),fill='#f0c23c');pokey(ox+.55*C,oy+1.2*C,1);little(ox+1.9*C,oy+2.15*C);little(ox+6.7*C,oy+5*C,1);pokey(ox+7.6*C,oy+5*C)
ar([(ox+2.35*C,oy+1.75*C),(ox+3.2*C,oy+1.75*C),(ox+3.2*C,oy+2.85*C)]);ar([(ox+3.6*C,oy+2.7*C),(ox+4.6*C,oy+2.7*C),(ox+4.6*C,oy+3.8*C)])
ox=1070;box(ox,oy,8.4,7,'THE ARMS: once more');fl(ox,oy,0,8.4,5,7);little(ox+1.5*C,oy+5*C);pokey(ox+4*C,oy+5*C)
d.rounded_rectangle((ox+6*C,oy+2.2*C,ox+8.3*C,oy+5*C),34,fill='#a19a86',outline=INK,width=3);d.arc((ox+4.7*C,oy+3.3*C,ox+6.9*C,oy+5.3*C),95,275,fill='#a19a86',width=16);little(ox+5.75*C,oy+4.95*C,1);ar([(ox+2*C,oy+4.4*C),(ox+3.4*C,oy+4.4*C)])
for x,t in((60,('One big one, two edges. Left he lies under the shelf: up to','the bear. He may walk by. No words about the tree.')),(540,('He leans, and suddenly there is nothing to lean on: flat on his','nose. Four steps. Over it, past it, and be there: behind the hollow.')),(1070,('He runs ahead, as he just has. And somebody is there already.','A breath. The arms close. NOT.'))):
    for j,w in enumerate(t):d.text((x,oy+7*C+12+j*19),w,font=F(13),fill=INK)
im.save(sys.argv[1] if len(sys.argv)>1 else 'end.png')
