import show,sheet
from PIL import Image,ImageDraw
D='/home/user/Sloths-Adventure-/reference/art/story-paws/'
for a in(4,6): show.PG[a]=Image.open(D+f'pages/cels-{a}.webp').convert('RGBA')
B=sheet.boxes(); L=[i for i,b in enumerate(B) if b[0].startswith('lp.')]; print(len(L))
o=Image.new('RGB',(1900,1290),(20,24,22)); d=ImageDraw.Draw(o)
for q,i in enumerate(L): X,Y=q%10*190,q//10*205; o.paste(sheet.tile(B[i],186),(X,Y+14)); d.text((X+2,Y+1),f'{i} {B[i][0]} {B[i][1]}',fill=(255,255,0))
o=o.crop((0,0,1900,205*-(-len(L)//10))); o.save(D+'3-pell-after.jpg',quality=90); print(o.size)
