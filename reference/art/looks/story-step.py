from PIL import Image
import numpy as np,glob,sys
hits=[]; F=sorted(glob.glob(sys.argv[1]))
for p in F:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)[:900]; d=a[2:]-a[:-2]; W=a.shape[1]
    b=np.stack([d[:,x:x+16].mean(1) for x in range(0,W-16,16)],1); s=np.abs(b).max(2); med=np.median(s,1); share=(s>3).mean(1); k=int(np.argmax(share*med))
    sg=np.sign(b[k][np.arange(b.shape[1]),np.abs(b[k]).argmax(1)])
    if share[k]>.85 and abs(sg.mean())>.85 and k!=879: hits.append((p[-10:-4],k,round(float(med[k]),1),round(float(share[k]),2)))
print(len(F),len(hits),hits)
