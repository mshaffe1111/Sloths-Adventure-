import sys,glob
from PIL import Image,ImageDraw
d,out,w,c,per=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
F=[f for f in sorted(glob.glob(d+'/f*.jpg'))]+sorted(glob.glob(d+'/last*.jpg'))+sorted(glob.glob(d+'/after*.jpg'))
for s in range(0,len(F),per):
  I=[]
  for f in F[s:s+per]:
    i=Image.open(f).convert('RGB');i=i.resize((w,int(i.height*w/i.width)));ImageDraw.Draw(i).text((4,i.height-14),f.split('/')[-1][:-4],fill='white',stroke_width=2,stroke_fill='black');I.append(i)
  h=I[0].height;o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
  for k,i in enumerate(I):o.paste(i,(w*(k%c),h*(k//c)))
  o.save(f'{out}-{s//per+1}.jpg',quality=85);print(f'{out}-{s//per+1}.jpg',o.size)
