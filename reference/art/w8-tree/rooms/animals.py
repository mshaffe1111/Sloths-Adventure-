"""the three as paint8.js takes them: animals.json   python3 animals.py <three.py's folder> <animals.json>"""
import json,base64,io,sys
from PIL import Image, ImageFilter
D=sys.argv[1]+'/'
M={'cat':{'a':(0,88),'b':(1,88),'hit':(2,88),'up':(3,98),'over':(4,54),'bed':(6,64),'door':(7,94)},'monkey':{'a':(0,66),'b':(1,64),'hit':(2,76),'up':(3,84),'over':(4,66),'bed':(5,50),'door':(6,84)},'owl':{'a':(0,92),'b':(1,92),'hit':(2,88),'up':(3,84),'over':(7,62),'bed':(4,44),'door':(6,50)}}
def rim(im,h):
    k=max(1,im.height/(h*3)); im=im.resize((round(im.width/k),round(im.height/k)),Image.LANCZOS); q=Image.new('RGBA',(im.width+12,im.height+12)); q.alpha_composite(im,(6,6)); a=q.getchannel('A'); r=Image.new('RGBA',q.size,(196,220,255,255)); r.putalpha(a.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1)).point(lambda v:int(v*.8))); r.alpha_composite(q); return r
O={}
for who,P in M.items():
    for p,(i,h) in P.items(): im=rim(Image.open(f'{D}{who}-{i}.png').convert('RGBA'),h); b=io.BytesIO(); im.save(b,'WEBP',quality=92); O[f'{who}-{p}']={'u':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),'h':h}
json.dump(O,open(sys.argv[2],'w'))
