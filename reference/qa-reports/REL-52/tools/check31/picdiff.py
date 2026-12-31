import sys,glob,os,numpy as np; from PIL import Image
A,B=sys.argv[1:3]
for f in sorted(glob.glob(A+'/*.png')):
    g=B+'/'+os.path.basename(f)
    if not os.path.exists(g): print(os.path.basename(f),'missing'); continue
    a,b=[np.asarray(Image.open(q).convert('RGB')).astype(int) for q in (f,g)]; d=np.abs(a-b).max(2); m=d>24; ys,xs=np.where(m)
    print(os.path.basename(f),'%.2f%% of the screen differs'%(100*m.mean()),('box x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max())) if m.any() else '')
