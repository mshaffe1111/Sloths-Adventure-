# croc.py port run: sees the jaws in the picture (dark mouth), baits, runs back under the vine, hands off
import sys,json,urllib.request,glob,time
from PIL import Image
P,RUN=sys.argv[1],sys.argv[2]
def do(c):
    r=json.loads(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{P}',data=('!'+c).encode()),timeout=100).read()); r['n']=r['shot']; return r
def mouth(r):
    im=Image.open(f'J/{RUN}/now{r["n"]:03d}.jpg').convert('RGB').resize((390,844)); n=0
    for y in range(440,600,3):
        for x in range(150,390,3):
            a,b,c=im.getpixel((x,y)); n+= abs(a-58)<12 and abs(b-46)<12 and abs(c-50)<12
    return n
def lamps(r):
    im=Image.open(f'J/{RUN}/now{r["n"]:03d}.jpg').convert('RGB').resize((390,844)); return sum(1 for x in range(140,295,2) if im.getpixel((x,65))[0]>235 and im.getpixel((x,65))[2]<170)
