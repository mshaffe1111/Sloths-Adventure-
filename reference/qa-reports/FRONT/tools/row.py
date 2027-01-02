# row.py <out.jpg> <height> <png...>: pictures side by side
import sys;from PIL import Image
o,H=sys.argv[1],int(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:]];I=[i.resize((round(i.width*H/i.height),H),Image.LANCZOS) for i in I]
S=Image.new('RGB',(sum(i.width+8 for i in I),H));x=0
for i in I: S.paste(i,(x,0));x+=i.width+8
S.save(o,quality=84);print(S.size)
