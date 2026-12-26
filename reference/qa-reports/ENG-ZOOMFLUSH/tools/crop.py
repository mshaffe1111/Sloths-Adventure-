# ENG-ZOOMFLUSH: Pokey's part of two same-moment stills (a box round the screen point given), side by side at 2x, base left, head right. python3 crop.py <base> <head> <cx> <cy> <half-size> <out>
import sys
from PIL import Image
a=Image.open(sys.argv[1]); b=Image.open(sys.argv[2]); cx,cy,r=map(int,sys.argv[3:6])
box=(cx-r,cy-r,cx+r,cy+r); A=a.crop(box).resize((4*r,4*r),Image.NEAREST); B=b.crop(box).resize((4*r,4*r),Image.NEAREST)
o=Image.new('RGB',(8*r+16,4*r),(255,255,255)); o.paste(A,(0,0)); o.paste(B,(4*r+16,0)); o.save(sys.argv[6]); print(sys.argv[6])
