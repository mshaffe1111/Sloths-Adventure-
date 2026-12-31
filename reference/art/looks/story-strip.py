import glob,numpy as np,sys
from PIL import Image
S='/tmp/claude-0/s/955264230877/scratchpad'; f=sorted(glob.glob(S+'/allp2/all-up-*.jpg')); bad=[]
for p in f:
    a=np.array(Image.open(p).convert('L')).astype(float); w=a.shape[1]; r=a[:, int(w*.45):int(w*.6)].mean(1); d=np.diff(r[:260]); y=int(np.argmax(d))
    if d[y]>14 and r[:y].max()<26: bad.append((p[-10:-4],y,round(d[y])))
print(len(f),'pictures, strips:',len(bad),bad[:20])
