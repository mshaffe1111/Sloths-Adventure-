# the sheet: python3 mk58.py <folder of sheet58.mjs> <out prefix>
import json,sys; from PIL import Image, ImageDraw, ImageFont
d,o=sys.argv[1:]; R={(j['i'],j['how']):j for j in map(json.loads,open(d+'/seconds.jsonl'))}; n=max(i for i,_ in R)+1; B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F=ImageFont.truetype(B,15); G=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
f=lambda x:'-' if x is None else '%.1f s'%x
def sheet(how,w,h,cols,part,items):
    T=58; rows=(len(items)+cols-1)//cols; m=Image.new('RGB',(cols*(w+10)+10,rows*(h+T+10)+10),'white'); q=ImageDraw.Draw(m)
    for k,i in enumerate(items):
        j=R[(i,how)]; x=10+(k%cols)*(w+10); y=10+(k//cols)*(h+T+10); m.paste(Image.open(d+'/'+j['file']).convert('RGB').resize((w,h)),(x,y+T)); q.text((x,y),j['n'],fill='black',font=F); late=(j['there'] or 0)
        q.text((x,y+19),'painting '+f(j['paint']),fill='#060' if (j['paint'] or 99)<=5 else '#a00',font=G); q.text((x,y+37),('everybody '+f(j['there'])) if j['people'] else 'nobody of the cast',fill='#060' if late<=10 else '#a00',font=G)
    m.save(f'{o}-{how}-{part}.jpg',quality=82); print(f'{o}-{how}-{part}.jpg',m.size)
half=(n+1)//2
for p,it in ((1,range(0,half)),(2,range(half,n))): sheet('upright',195,422,10,p,list(it)); sheet('sideways',380,176,5,p,list(it))
