import numpy as np, cv2, sys; from scipy import ndimage as nd; from PIL import Image
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from fr import cut
U=8; Z=4  # dots a px: source, canvas
def big(im):
    a=np.asarray(im).astype(np.float32).copy(); w=a[...,:3].min(-1); a[...,3]=np.where(a[...,3]<40,0,a[...,3]); 
    lb,n=nd.label((w>165)&(a[...,3]>0)&(np.ptp(a[...,:3],-1)<40)); 
    a[...,:3]*=a[...,3:]/255; b=cv2.resize(a,None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(b,(0,0),2.2); b=b+1.5*(b-cv2.GaussianBlur(b,(0,0),6.)); al=np.clip((b[...,3:]-128)*2.6+128,0,255); b[...,:3]=np.clip(b[...,:3],0,None)*np.where(b[...,3:]>1,al/np.maximum(b[...,3:],1),0); b[...,3:]=al; b[...,:3]=np.minimum(b[...,:3],al); return b
def topline(im,x0,x1):
    a=np.asarray(im)[...,3]>120; t=np.array([np.argmax(a[:,x]) if a[:,x].any() else np.nan for x in range(a.shape[1])],float); return t
def samp(b,sx,sy): return cv2.remap(b,np.float32(sx*U-.5),np.float32(sy*U-.5),cv2.INTER_LINEAR,borderValue=0)
X0,X1,Y0,Y1=-500,360,-130,190; W,H=(X1-X0)*Z,(Y1-Y0)*Z; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=(xx+.5)/Z+X0; Y=(yy+.5)/Z+Y0
def over(C,q): C[:]=q+C*(1-q[...,3:]/255)
def out(C,k=2):
    o=cv2.resize(C,None,fx=k/Z,fy=k/Z,interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:]/255,1e-3); return Image.fromarray(np.clip(o,0,255).round().astype(np.uint8),'RGBA')
