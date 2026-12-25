import json,sys,os
from PIL import Image
"""him and his pieces on one sheet: python3 pack.py <src/assets/w8> <mountain.py's out dir>"""
S=sys.argv[2]+'/'; J=json.load(open(S+'parts.json')); D=J['D']; im={n:Image.open(S+n+'.png') for n in J['at']}; W=im['him'].width; at={}
y=im['him'].height+4; at['him']=[0,0]; at['cloud']=[0,y]; x=im['cloud'].width+4; xx,yy,ih=x,y,0
for n in ('tuft','lid','eye','eyeHalf','lidUp'):
  i=im[n]
  if xx+i.width>W: xx=0 if yy+ih+4>y+im['cloud'].height else x; yy=max(yy+ih+4, 0); ih=0
  if yy>=y+im['cloud'].height+4 or xx: pass
  at[n]=[xx,yy]; xx+=i.width+4; ih=max(ih,i.height)
H=max(at[n][1]+im[n].height for n in at); sheet=Image.new('RGBA',(W,H))
for n in at: sheet.paste(im[n],tuple(at[n]))
O=sys.argv[1]; sheet.save(O+'/mountain.webp',quality=80,method=6,alpha_quality=90); json.dump({n:[*at[n],im[n].width,im[n].height,J['at'][n][0],J['at'][n][1],J['at'][n][2],J['at'][n][3]] for n in at},open(O+'/mountain.json','w'),separators=(',',':')); print(sheet.size,os.path.getsize(O+'/mountain.webp'),at)
