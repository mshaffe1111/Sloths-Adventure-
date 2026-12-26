# ENG-ZOOMFLUSH: two stills side by side (base left, head right) with a thin gap, and how many pixels differ. python3 pair.py <base.png> <head.png> <out.png>
import sys
from PIL import Image, ImageChops
a=Image.open(sys.argv[1]).convert('RGB'); b=Image.open(sys.argv[2]).convert('RGB')
d=ImageChops.difference(a,b); box=d.getbbox(); n=sum(1 for p in d.getdata() if p!=(0,0,0))
o=Image.new('RGB',(a.width+b.width+16,max(a.height,b.height)),(255,255,255)); o.paste(a,(0,0)); o.paste(b,(a.width+16,0)); o.save(sys.argv[3])
print(f'{sys.argv[3]}: {n} of {a.width*a.height} pixels differ, box {box}')
