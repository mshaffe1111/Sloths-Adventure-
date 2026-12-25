import glob,sys
from PIL import Image,ImageDraw
S='/tmp/hands/'; d=sys.argv[1]; box=[float(v) for v in sys.argv[2].split(',')]; W=int(sys.argv[3]); c=int(sys.argv[4]); i=[]
for p in sys.argv[5:]:
    f=sorted(glob.glob(f'{S}{d}/*-{p}.png'))
    if not f: continue
    a=Image.open(f[-1]).convert('RGB'); w,h=a.size; a=a.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h))); a=a.resize((W,int(a.height*W/a.width))); ImageDraw.Draw(a).text((4,4),p,fill=(255,0,0)); i.append(a)
o=Image.new('RGB',(W*c,i[0].height*-(-len(i)//c)))
for j,a in enumerate(i): o.paste(a,(j%c*W,j//c*i[0].height))
o.save(S+d+'/g.jpg',quality=88)
