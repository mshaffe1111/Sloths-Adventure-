import sys,glob
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/955264230877/scratchpad'; pats=sys.argv[2].split(','); c=int(sys.argv[3]); w=int(sys.argv[4]); lo,hi=map(int,(sys.argv[5] if len(sys.argv)>5 else '0:999').split(':'))
f=[p for q in pats for p in sorted(glob.glob(f'{S}/allp/all-{q}-*.jpg'))]
# drop near-duplicates
from PIL import ImageChops,ImageStat
out=[];last=None
for p in f:
    i=Image.open(p).convert('RGB'); sm=i.resize((60,60 if i.height>i.width else 30)); 
    if last is not None and last.size==sm.size and sum(ImageStat.Stat(ImageChops.difference(sm,last)).mean)<float(sys.argv[6] if len(sys.argv)>6 else 4): continue
    last=sm; out.append((p,i))
print(len(f),len(out)); out=out[lo:hi]
if out:
    h=round(w*out[0][1].height/out[0][1].width); s=Image.new('RGB',(c*(w+4),-(-len(out)//c)*(h+4))); d=ImageDraw.Draw(s)
    for k,(p,i) in enumerate(out): x,y=(k%c)*(w+4),(k//c)*(h+4); s.paste(i.resize((w,h),Image.LANCZOS),(x,y)); d.text((x+3,y+h-12),p[-10:-4],fill='yellow')
    s.save(f'{S}/{sys.argv[1]}.png'); print(s.size)
