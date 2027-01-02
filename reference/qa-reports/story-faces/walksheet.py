import json,sys,textwrap
from PIL import Image, ImageDraw, ImageFont
D,out,v,C=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12);F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
L=json.load(open(D+'/list.json')); w=1880//C; im0=Image.open(f'{D}/000-{v}.jpg'); h=int(im0.height*(w-4)/im0.width); H=h+48; s=Image.new('RGB',(C*w,-(-len(L)//C)*H),'white'); d=ImageDraw.Draw(s)
for i,q in enumerate(L):
    x,y=i%C*w,i//C*H; s.paste(Image.open(f'{D}/{i:03d}-{v}.jpg').resize((w-4,h),3),(x,y+16)); d.text((x+2,y+1),f"{q['who']} {q['f']} · {q['id']} {q['i']} · {q['s']} s",fill='#a00',font=B)
    for j,l in enumerate(textwrap.wrap(q['text'],w//6)[:2]): d.text((x+2,y+18+h+j*13),l,fill='black',font=F)
s.save(out); print(len(L),s.size)
