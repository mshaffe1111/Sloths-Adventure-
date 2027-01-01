# strip.py <dir> <out.jpg> [tileheight] [cols]: one contact sheet, a frame only when it differs from the last
import sys,glob,os
from PIL import Image,ImageDraw,ImageChops,ImageStat
d,o=sys.argv[1:3];H=int(sys.argv[3]) if len(sys.argv)>3 else 440;C=int(sys.argv[4]) if len(sys.argv)>4 else 9
fs=sorted(glob.glob(d+'/0*.jpg'));keep=[];last=None
for f in fs:
    im=Image.open(f).convert('RGB');s=im.resize((60,60))
    if last is None or max(ImageStat.Stat(ImageChops.difference(s,last)).mean)>1.1: keep.append((f,im));last=s
keep=keep[:45]
w=int(keep[0][1].width*H/keep[0][1].height);R=-(-len(keep)//C);S=Image.new('RGB',(C*(w+6),R*(H+18)));dr=ImageDraw.Draw(S)
for i,(f,im) in enumerate(keep):
    x,y=i%C*(w+6),i//C*(H+18);S.paste(im.resize((w,H)),(x,y+16));dr.text((x+3,y+2),os.path.basename(f)[:-4],fill='white')
S.save(o,quality=72);print(len(fs),len(keep),S.size)
