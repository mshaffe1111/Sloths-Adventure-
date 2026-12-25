"""python3 reference/art/fur-fill/dress.py: writes src/assets/props/dress-under.webp and src/game/dressUnderData.ts: what lies UNDER the animals and plants of World 1's dressing (dressnew-w1.webp) whose paint was cut away with the
paper (the lead's order, 12-25; ENG-W6MUD). The sheet itself stays byte for byte as it is: this small picture is drawn under the piece (dressUnder.ts). One recipe a piece:
w1Coati  the dark paint of the legs went with the dark paper, and the frame cut the tail's bend off flat. Inside the figure (its own outline, closed over its small breaks; the three gaps between the limbs stay open) the legs take the dark fur
         of its own far foreleg, the tail its own nearest fur, and every other half-clear stroke its own colour whole. Above the frame the bend is closed with the tail's own rings mirrored, a round top and the outline's own dark line.
w1FlowerBush  the white petals of its four big flowers went with the pale paper: white again inside their outlines, a little shaded toward them."""
import re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
P = 12
def disk(r): return np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r + .3
def closed(m, r): return nd.binary_closing(np.pad(m, P), disk(r))[P:-P, P:-P]

def coati(c):
    UP = 26; H, W = c.shape[:2]
    a=np.zeros((H+UP,W,4),np.uint8); a[UP:]=c
    al=a[:,:,3].astype(int); rgb=a[:,:,:3].astype(float); lum=rgb@[.3,.6,.1]
    yy,xx=np.mgrid[-UP:H,0:W]
    solid=al>=128
    body=closed(solid,3); tail=closed(solid,7)&(xx>255)&(yy<160)&(yy>30)
    sil=nd.binary_fill_holes(body|tail)
    # the real gaps: under the chin, between the fore and hind legs, between the hind legs
    lab,k=nd.label(al<=40)
    gaps=np.zeros_like(sil)
    for px,py in ((95,226),(195,216),(236,231)):
        d=np.where(al<=8,np.hypot(xx-px,yy-py),1e9); j=np.unravel_index(d.argmin(),d.shape)
        m=lab==lab[j]
        if m.sum()<1500: gaps|=m&~((xx>243)&(yy>215)&(xx<255))
    sil&=~gaps; sil&=~((xx>50)&(xx<71)&(yy>234)&(yy<248)&(al<=20))
    # never a px beyond the figure's own soft edge: what is inside, less one px
    sil|=(yy<0)&(xx>184)&(xx<270)&(yy>-3)
    ins=nd.binary_erosion(sil,np.ones((3,3)),border_value=1); need=ins&(al<250)&(yy>=0); need=nd.binary_dilation(need,np.ones((3,3)),mask=ins&(yy>=0))
    col=rgb.copy()
    legs=(yy>=195)&(yy<=252)&(((xx>108)&(xx<142)&(yy>208))|((xx>=142)&(xx<184)&(yy>218))|((xx>=184)&(xx<272)&(yy>196)))
    # colours: where enough paint is left, its own; else the nearest whole fur (no outline)
    isleg=legs&(lum<70)&need
    src=(al>=100)&(lum>55)&~legs; idx=nd.distance_transform_edt(~src,return_distances=False,return_indices=True); near=rgb[idx[0],idx[1]]
    weak=need&~isleg&(al<100); col[weak]=near[weak]
    ts=need&(yy<160)&(xx>160)&(lum<60)&(al<250); col[ts]=near[ts]; weak|=ts
    smooth=np.stack([nd.gaussian_filter(col[:,:,i],1.2) for i in range(3)],2); col[weak]=smooth[weak]
    fur=np.median(rgb[(al>=250)&(xx>112)&(xx<140)&(yy>222)&(yy<246)&(lum>20)&(lum<60)],0); col[isleg]=fur
    u=np.zeros((*al.shape,4),np.uint8); u[need]=np.c_[col[need],np.full(need.sum(),255)].clip(0,255).astype(np.uint8)
    # the edge that was lost with the paint: its own dark line again, 1.6 px, where the new fill meets the air
    whole=ins|(al>=128); edge=nd.distance_transform_edt(np.pad(whole,1))[1:-1,1:-1]; e=need&(edge<=2.2)&(al<100)&(yy>=0); u[e,:3]=(24,14,12)
    # the tail's bend above the frame: its own paint mirrored, bent to a round top, with its own dark line
    K=4; Y,X=np.mgrid[0:(UP+3)*K,0:W*K]; Yf=(Y+.5)/K-UP; Xf=(X+.5)/K
    xl,xr=180.5,273.5; t=np.clip((Xf-xl)/(xr-xl),0,1); arch=20*np.sin(np.pi*t**.95)**.6
    f=((Xf+6)%19)/19; arch=np.where((t>.06)&(t<.9),arch+3.0*(1-f)*np.sin(np.pi*t)**.5,arch)   # tufts, lying toward the tip as the tail's own do
    inn=(-Yf<=arch)&((t>0)&(t<1)); dist=nd.distance_transform_edt(np.pad(inn,1))[1:-1,1:-1]/K; ln=inn&(dist<=1.9)
    box=lambda m:m.reshape(UP+3,K,W,K).mean((1,3))
    cov=box(inn.astype(float))[:UP]; lc=box(ln.astype(float))[:UP]
    comp=rgb*(al[:,:,None]/255)+col*(1-al[:,:,None]/255); okc=(comp@[.3,.6,.1]>58)&(yy>=2)&(al>=200)
    ix=nd.distance_transform_edt(~okc,return_distances=False,return_indices=True); clean=comp[ix[0],ix[1]]
    r=np.arange(UP); src=clean[(UP+2+(UP-1-r))][:, :]     # row -1 takes the paint of row 2, row -2 of row 3 ...
    capc=src*(1-np.clip(lc/np.maximum(cov,1e-6),0,1))[:,:,None]+np.array([24,14,12])*np.clip(lc/np.maximum(cov,1e-6),0,1)[:,:,None]
    q=cov>0; u[:UP][q,:3]=capc[q].clip(0,255).astype(np.uint8); u[:UP][q,3]=(cov[q]*255).round().astype(np.uint8)
    # (its paint runs on under the first rows of the frame, so that no seam shows where the two meet)
    j = (yy >= 0) & (yy < 5) & (al >= 200) & nd.binary_erosion(al >= 200, np.ones((3, 3)), border_value=1); j[UP] = (al[UP] >= 200); u[j, :3] = clean[j].clip(0, 255).astype(np.uint8); u[j, 3] = 255
    return u, 0, -UP

def bush(c):
    H, W = c.shape[:2]; al = c[:, :, 3].astype(int); yy, xx = np.mgrid[0:H, 0:W]
    # where a petal's outline has a break, a line of my own closes it (nothing of it is drawn); then each petal is the clear spot its point lies in
    wall = Image.new('L', (W, H)); d = ImageDraw.Draw(wall)
    for l in ([(184, 22), (186, 12), (191, 9), (200, 14), (208, 21), (211, 30), (210, 42), (207, 46)], [(276, 108), (280, 118), (276, 128), (264, 137)], [(80, 42), (86, 25), (96, 21), (105, 26)], [(108, 28), (116, 11), (126, 8), (133, 17)]): d.line(l, fill=255, width=1)
    shade = Image.new('L', (W, H)); d = ImageDraw.Draw(shade)   # the petals that kept a half-clear shade
    for l in ([(162, 18), (175, 15), (185, 25), (186, 45), (177, 59), (166, 40)], [(109, 30), (117, 12), (130, 11), (133, 23), (121, 33), (111, 38)]): d.polygon(l, fill=255)
    ink = nd.binary_closing(np.pad(al >= 60, P), disk(1))[P:-P, P:-P] | (np.array(wall) > 0); lab, _ = nd.label(~ink); pet = np.array(shade) > 0
    for px, py in ((62, 82), (99, 87), (50, 122), (105, 125), (75, 147), (197, 20), (160, 52), (210, 57), (187, 72), (237, 97), (207, 124), (265, 115), (224, 160), (257, 152), (90, 32), (136, 89)):
        assert lab[py, px] and (lab == lab[py, px]).sum() < 9000, (px, py, int((lab == lab[py, px]).sum())); pet |= lab == lab[py, px]
    # (and the stamens and specks each flower holds)
    lines = np.array(wall) > 0; near = nd.binary_dilation(pet, disk(2)); pet = nd.binary_fill_holes(closed(pet, 5) & nd.binary_dilation(pet | (al >= 60), np.ones((3, 3)))) & ~(lines & ~pet)
    need = nd.binary_dilation(pet, disk(2), mask=pet | (al >= 50))
    e = nd.distance_transform_edt(pet & (al < 200)); k = np.clip(e / 6, 0, 1)[:, :, None]; col = np.array([222, 208, 206]) * (1 - k) + np.array([253, 250, 245]) * k
    u = np.zeros((H, W, 4), np.uint8); u[need, :3] = col[need].astype(np.uint8); u[need, 3] = 255
    # (the outline's breaks closed in its own dark red)
    r = nd.binary_dilation(lines, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]])) & near; u[r] = [104, 44, 40, 255]
    return u, 0, 0

RECIPES = {'w1Coati': coati, 'w1FlowerBush': bush}

def main():
    A = np.array(Image.open('src/assets/props/dressnew-w1.webp').convert('RGBA')); T = open('src/game/dressNewData.ts').read()
    F = {m[0]: tuple(map(int, m[1:])) for m in re.findall(r'"(w1\w+)": \{\s*"x": (\d+),\s*"y": (\d+),\s*"w": (\d+),\s*"h": (\d+)', T)}; cut = []
    for n, f in RECIPES.items():
        x, y, w, h = F[n]; u, dx, dy = f(A[y:y + h, x:x + w]); ys, xs = np.where(u[:, :, 3] > 0); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        cut.append((n, int(dx + x0), int(dy + y0), u[y0:y1, x0:x1])); print(n, int((u[:, :, 3] > 0).sum()), 'px laid under it')
    S = np.zeros((max(q.shape[0] for *_, q in cut), sum(q.shape[1] + 2 for *_, q in cut), 4), np.uint8); X = 0; rows = []
    for n, dx, dy, q in cut: S[:q.shape[0], X:X + q.shape[1]] = q; rows.append(f'  {n}: {{ x: {X}, y: 0, w: {q.shape[1]}, h: {q.shape[0]}, dx: {dx}, dy: {dy} }},'); X += q.shape[1] + 2
    Image.fromarray(S).save('src/assets/props/dress-under.webp', quality=90, alpha_quality=100, method=6); print('sheet', S.shape)
    open('src/game/dressUnderData.ts', 'w').write('// generated by reference/art/fur-fill/dress.py: where each patch lies in dress-under.webp, and dx, dy in its piece\'s own frame (dressNewData.ts)\nexport const DRESS_UNDER: Partial<Record<string, { x: number; y: number; w: number; h: number; dx: number; dy: number }>> = {\n' + '\n'.join(rows) + '\n};\n')
if __name__ == '__main__': main()
