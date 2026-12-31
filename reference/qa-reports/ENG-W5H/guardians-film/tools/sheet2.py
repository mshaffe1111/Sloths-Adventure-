import sys,os
from PIL import Image
d,pre,o,a,b,cols=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]); I=[]
for q in sys.argv[7].split(','):
    p=f'{d}/{pre}-{q}.jpg'
    if os.path.exists(p):
        i=Image.open(p); w=i.width//4
        for k in (1,2): I.append(i.crop((k*w,a,(k+1)*w,b)))
W,H=I[0].size; c=Image.new('RGB',(W*cols,H*(-(-len(I)//cols))))
for k,i in enumerate(I): c.paste(i,((k%cols)*W,(k//cols)*H))
c.thumbnail((2000,2000)); c.save(f'v/{o}.jpg',quality=85); print(c.size)
