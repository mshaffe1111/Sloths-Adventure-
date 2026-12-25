# film.py dir out.png fromMs toMs stepMs cols scale : a sheet, each picture with its second
import sys, os
from PIL import Image, ImageDraw
d,o,a,b,st,c,sc=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:8]); c=int(c)
fs=sorted((int(f[:-4]),f) for f in os.listdir(d) if f.endswith('.jpg')); pick=[]
t=a
while t<=b:
    f=min(fs,key=lambda q:abs(q[0]-t)); t+=st
    if not pick or pick[-1]!=f: pick.append(f)
im=[Image.open(os.path.join(d,f)).convert('RGB') for _,f in pick]; w,h=int(im[0].width*sc),int(im[0].height*sc)
s=Image.new('RGB',(c*(w+4),((len(im)+c-1)//c)*(h+16)),'white'); q=ImageDraw.Draw(s)
for k,(i,p) in enumerate(zip(im,pick)): x,y=(k%c)*(w+4),(k//c)*(h+16); s.paste(i.resize((w,h)),(x,y+14)); q.text((x+4,y+1),f'{p[0]/1000:.1f}',fill='black')
s.save(o); print(len(im),s.size)
