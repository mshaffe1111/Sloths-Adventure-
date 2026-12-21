import json,sys
from PIL import Image, ImageDraw
data=json.load(open(sys.argv[1])); out=sys.argv[2]
tiles=[]
for d in data:
    X0,Y0,X1,Y1=d['box']; s=0.4
    W=int((X1-X0)*s); H=int((Y1-Y0)*s)
    im=Image.new('RGB',(W,H+40),(235,240,245)); g=ImageDraw.Draw(im)
    f=lambda x,y:((x-X0)*s,(y-Y0)*s+40)
    for p in d['plats']:
        wall=p['type']=='solid' and p['h']>=50
        col=(90,90,100) if wall else ((170,120,60) if p['type']=='solid' else (200,160,220))
        x0,y0=f(p['x'],p['y']); x1,y1=f(p['x']+p['w'],p['y']+p['h'])
        g.rectangle([x0,y0,x1,min(y1,H+40)],fill=col,outline=(30,30,30))
        g.text((x0+2,y0+2),f"p{p['id']}",fill=(255,255,255) if wall else (0,0,0))
    t=d['target']; x0,y0=f(t['x'],t['y']); x1,y1=f(t['x']+t['w'],t['y']+t['h'])
    g.rectangle([x0,y0,x1,y1],outline=(230,20,20),width=4); g.text((x0,y0-12),f"p{t['id']} (lost)",fill=(230,20,20))
    for v in d['vines']:
        a=f(v['x'],v['top']); b=f(v['x'],v['bot']); g.line([a,b],fill=(20,150,40),width=3); g.text((a[0]+3,a[1]),f"v{v['id']}",fill=(20,120,40))
    g.rectangle([0,0,W,38],fill=(255,255,255)); g.text((6,4),d['case']+"   (grey: wall 50+ px; brown: ledge; red: the piece the head no longer reaches)",fill=(0,0,0))
    tiles.append(im)
Wm=max(i.width for i in tiles); Ht=sum(i.height+10 for i in tiles)
sheet=Image.new('RGB',(Wm,Ht),'white'); y=0
for i in tiles: sheet.paste(i,(0,y)); y+=i.height+10
sheet.save(out); print(out, sheet.size)
