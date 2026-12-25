"""go.py <port> <moves>: send, print the answer, and lay this turn's pictures side by side in <out>/strip.jpg"""
import sys,re,urllib.request
from PIL import Image,ImageDraw
port,moves=sys.argv[1:3]; h=int(sys.argv[3]) if len(sys.argv)>3 else 700
a=urllib.request.urlopen(f'http://127.0.0.1:{port}',data=moves.encode(),timeout=110).read().decode()
f=re.findall(r'picture (\S+)',a); print(re.sub(r'  picture \S+\n','',a).strip())
if f:
    ims=[Image.open(x).convert('RGB') for x in f]; w=round(ims[0].width*h/ims[0].height); row=max(1,1900//(w+4)); rows=-(-len(ims)//row)
    o=Image.new('RGB',(min(row,len(ims))*(w+4),rows*(h+16)),'#222'); d=ImageDraw.Draw(o)
    for k,(i,n) in enumerate(zip(ims,f)): x,y=k%row*(w+4),k//row*(h+16); o.paste(i.resize((w,h)),(x,y+16)); d.text((x+2,y+2),n.split('/')[-1][:-4],fill='white')
    p=f[0].rsplit('/',1)[0]+'/strip.jpg'; o.save(p,quality=85); print(p,o.size)
