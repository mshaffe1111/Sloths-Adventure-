# sheet.py out.jpg cols(secs) ids.. : before above, after below, for each level, at so many seconds after he stands
import sys,re,os
from PIL import Image,ImageDraw,ImageFont
S='/tmp/first-view'; out,secs,bd,ad,*ids=sys.argv[1:]; secs=[float(q) for q in secs.split(',')]
W,H=195,422; rows=[]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def shots(d,i):
  o=open(f'{S}/{d}/{i}.log').read(); t=[float(q) for q in re.search(r'shots at ([\d. ]+)',o)[1].split()]; return t,re.search(r'standing ([\d.]+)',o)[1]
n=len(ids); im=Image.new('RGB',(n*(len(secs)*W+14),2*(H+24)),'#111'); d=ImageDraw.Draw(im)
for k,i in enumerate(ids):
  for r,(dd,nm) in enumerate(((bd,'before'),(ad,'after'))):
    t,card=shots(dd,i); y=r*(H+24)
    for c,s in enumerate(secs):
      j=min(range(len(t)),key=lambda q:abs(t[q]-s)); x=k*(len(secs)*W+14)+c*W
      im.paste(Image.open(f'{S}/{dd}/{i}-{j:02d}.jpg').resize((W,H)),(x,y+24)); d.text((x+4,y+4),f'{i} {nm} {t[j]:.0f} s',fill='#fff',font=F)
im.save(out,quality=80); print(im.size)
