import sys
from PIL import Image
D,out,k=sys.argv[1],sys.argv[2],int(sys.argv[3]); W=Image.new('RGBA',(1600,1000),(96,140,120,255)); x=y=h=0
for n in sys.argv[4:]:
    i=Image.open(f'{D}/{n}.png'); i=i.resize((i.width*k,i.height*k),Image.LANCZOS)
    if x+i.width>1600: x=0;y+=h+8;h=0
    W.alpha_composite(i,(x,y)); x+=i.width+12; h=max(h,i.height)
W.convert('RGB').save(out,quality=90)
