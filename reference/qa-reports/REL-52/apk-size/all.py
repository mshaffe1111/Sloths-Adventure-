import io,json,math,subprocess,os,collections,sys,tempfile
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
import rec
def pic(x):
    s,p=x; k=rec.cat(p); i=Image.open(rec.R+p); i.load(); al=i.mode in('RGBA','LA','P'); i=i.convert('RGBA' if al else 'RGB'); o=[k,s,p]
    for q in (82,75):
        f=io.BytesIO(); i.save(f,'WEBP',quality=q,method=4,alpha_quality=90); o.append(min(s,len(f.getvalue())))
    for q in (65,50):
        f=io.BytesIO(); i.save(f,'AVIF',quality=q,speed=8); o.append(min(s,len(f.getvalue())))
    return o
def snd(x):
    s,p=x; o=['music',s,p]; mono='.boss' in p or '.drive' in p
    for b in ((40,32,24) if mono else (64,56,48)):
        t=tempfile.mktemp(suffix='.webm'); subprocess.run(['ffmpeg','-v','error','-y','-i',rec.R+p,'-c:a','libopus','-b:a',f'{b}k','-vbr','on',t],check=True); o.append(min(s,os.path.getsize(t))); os.unlink(t)
    return o
if __name__=='__main__':
    rows=json.load(open('rows.json')); W=[r for r in rows if r[1].endswith('.webp')]; M=[r for r in rows if r[1].endswith('.webm')]
    with ProcessPoolExecutor(4) as e:
        m=list(e.map(snd,M)); T=[sum(x[i] for x in m)/1e6 for i in (1,3,4,5)]; print('music now %.1f MB, 64k %.1f, 56k %.1f, 48k %.1f'%tuple(T),flush=True)
        r=list(e.map(pic,W,chunksize=4)); json.dump(r,open('all.json','w'))
    for k in list(rec.g)+['all']:
        q=[x for x in r if k in(x[0],'all')]; print(k,len(q),'now %.1f | webp82 %.1f | webp75 %.1f | avif65 %.1f | avif50 %.1f'%tuple(sum(x[i] for x in q)/1e6 for i in (1,3,4,5,6)),flush=True)
