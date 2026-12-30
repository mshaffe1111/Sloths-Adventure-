"""THORNBARK HIMSELF AGAIN ($0, from our own paint: src/assets/w6to10/props/guardiansfree.webp, frame free-thornbark; W8-PITCH-2, 12-29): the thorns cut off his back, the small holes in his muzzle closed, the white
fringe of the old cut-out darkened. Writes src/assets/bosses/thornbark-free.webp. python3 tools/art/thornbark/free.py"""
import io, subprocess
import numpy as np
from PIL import ImageEnhance, Image, ImageDraw, ImageFilter
g = Image.open('src/assets/w6to10/props/guardiansfree.webp').convert('RGBA').crop((473, 522, 989, 1042)); a = np.array(g).astype(float); H, W = a.shape[:2]
# holes inside him: filled from their rim inwards
yy, xx = np.mgrid[0:H, 0:W]
gap = (a[..., :3].min(-1) > 225) & (yy > 425) & (xx > 235) & (xx < 310); a[..., 3][gap] = 0 # (white left between his leg, his arm and the bone: air)
solid = a[..., 3] > 200; lab = Image.new('L', (W + 2, H + 2), 255); lab.paste(Image.fromarray(((~solid) * 255).astype('uint8')), (1, 1)); ImageDraw.floodfill(lab, (0, 0), 128); hole = (np.array(lab)[1:-1, 1:-1] == 255) & ~((yy > 425) & (xx > 235) & (xx < 310))
known = solid.copy(); todo = hole.copy(); rgb = a[..., :3].copy()
for _ in range(60):
    if not todo.any(): break
    s = np.zeros_like(rgb); n = np.zeros((H, W))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): k = np.roll(known, (dy, dx), (0, 1)); s += np.roll(rgb, (dy, dx), (0, 1)) * k[..., None]; n += k
    f = todo & (n > 0); rgb[f] = s[f] / n[f][:, None]; known |= f; todo &= ~f
a[..., :3] = rgb; a[..., 3][hole] = 255
# the thorns: all that is outside the line of his back goes, and the line is drawn
S = 4; back = [(196, 80), (186, 88), (177, 98), (169, 110), (158, 124), (146, 137), (134, 149), (122, 163), (114, 177), (106, 191), (97, 205), (90, 217), (82, 238), (74, 260), (67, 277), (61, 292)]
m = Image.new('L', (W * S, H * S), 255); d = ImageDraw.Draw(m); d.polygon([(x * S, y * S) for x, y in back] + [(0, 292 * S), (0, 0), (196 * S, 0)], fill=0); cut = np.array(m.resize((W, H), Image.LANCZOS)) / 255.; a[..., 3] *= cut
# the white fringe of the old cut-out: every pale, colourless pixel near his edge is dark, as his outline is; his face, his claws and the bone keep their own. And nothing inside him is half there
al = Image.fromarray((a[..., 3]).astype('uint8')); near = np.array(al.filter(ImageFilter.MinFilter(17))) < 128; lo, hi = a[..., :3].min(-1), a[..., :3].max(-1)
face = (xx > 322) & (xx < 422) & (yy > 26) & (yy < 128) & ~((xx > 398) & (yy < 60) & (lo > 170)); hand = (yy > 440) & (xx > 215); bone = (yy > 398) & ((xx < 118) | (xx > 352)); pale = (lo > 88) & (hi - lo < 46) & near & ~face & ~hand & ~bone; a[..., :3][pale] = (22, 18, 20)
white = (lo > 178) & (hi - lo < 26) & near & ~hand & (yy > 395); a[..., :3][white] = (22, 18, 20) # (three tufts by the bone)
# (the last specks: anything nearly white and colourless that is not his face, wherever it stands; round the gap by his hand the rim goes dark, his claws there are warm and stay)
speck = (lo > 150) & (hi - lo < 30) & ((yy > 395) | ((xx > 388) & (yy > 108))) & (a[..., 3] > 0); a[..., :3][speck] = (22, 18, 20)
rim = (lo > 120) & (np.array(al.filter(ImageFilter.MinFilter(5))) < 60) & (xx > 235) & (xx < 312) & (yy > 425) & (yy < 492); a[..., :3][rim] = (22, 18, 20)
nose = (lo > 95) & (xx > 385) & (yy < 128) & (np.array(al.filter(ImageFilter.MinFilter(9))) < 128); a[..., :3][nose] = (18, 15, 17)
ring = (np.array(al.filter(ImageFilter.MinFilter(5))) < 128) & (a[..., 3] > 0) & ~hand & ~bone; a[..., :3][ring] = (18, 15, 17)
low = (np.array(al.filter(ImageFilter.MinFilter(5))) < 128) & (a[..., 3] > 0) & (hand | bone); a[..., :3][low] = (18, 15, 17) # (the bone and his claws have an ink line there too)
med = np.array(Image.fromarray(a[..., :3].clip(0, 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))).astype(float); lone = (a[..., :3].mean(-1) > med.mean(-1) + 26) & (np.array(al.filter(ImageFilter.MinFilter(25))) < 128) & ~hand & ~bone; a[..., :3][lone] = med[lone]
core = np.array(al.filter(ImageFilter.MinFilter(5))) > 60; a[..., 3][core] = 255; a[..., :3][(a[..., 3] < 250) & (a[..., 3] > 0) & ~hand & ~bone] = (18, 15, 17)
# one step lighter, and warm from the side he looks to (the lead, 12-29): the ink stays ink, the fur takes the light, most of all where nothing stands between him and it
A8 = a[..., 3] / 255.; soft = np.array(Image.fromarray((A8 * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(16))) / 255.; open_side = np.clip(np.roll(soft, 0, 1) - np.pad(soft, ((0, 0), (0, 34)))[:, 34:], 0, 1); lum = a[..., :3].mean(-1) / 255.; fur = np.clip((lum - 0.10) / 0.22, 0, 1) * (1 - 0.8 * np.clip((lum - 0.5) / 0.25, 0, 1))
side = np.clip((xx - 60) / 360., 0, 1) * np.clip(1.15 - yy / 620., 0, 1); k = fur * (0.10 + 0.26 * side + 0.85 * open_side); a[..., :3] = a[..., :3] * (1 + 0.16 * fur[..., None]) + k[..., None] * np.array([96, 66, 30]); a[..., :3] = np.minimum(a[..., :3], 250)
# the big bone he sat on: its front end goes (S-1's hole showed it cut off, and under his lifted arm it looked like the arm's own: SCOUT-W7, 12-29). What it hid, his far hand, is drawn
front = ((xx > 383) & (yy > 392)) | ((yy > 440) & (xx > np.interp(yy, [440, 446, 478, 498, 520], [366, 366, 361, 342, 338]))); a[..., 3][front] = 0
# and all the rest of it (the lead, 12-30: "if you ask yourself what it is, it goes"): cut away along his own back, his leg and his arm; he sits on a flat old stone instead, one of ours
def off(p): m = Image.new('L', (W * 4, H * 4), 0); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in p], fill=255); a[..., 3] = a[..., 3] * (1 - np.array(m.resize((W, H), Image.LANCZOS)) / 255.)
BUM = [(66, 422), (74, 435), (90, 446), (108, 456), (126, 463), (156, 466)]; TUFT = [(259, 442), (266, 433), (272, 440), (280, 431), (287, 439), (294, 432), (303, 441)]
off([(0, 400), (50, 404), (59, 412)] + BUM + [(152, 478), (146, 494), (0, 520)]); LEG = [(258, 440), (253, 454), (246, 468), (238, 478)]; ARM = [(303, 440), (306, 456), (307, 474), (306, 482)]
off(TUFT + ARM[1:] + [(290, 484), (272, 478), (262, 482)] + LEG[::-1]); off([(357, 448), (366, 448), (364, 482), (350, 484)]); off([(351.5, 479), (359, 479), (359, 489), (351.5, 489)])
ln = Image.new('RGBA', (W * 4, H * 4), (0, 0, 0, 0)); [ImageDraw.Draw(ln).line([(x * 4, y * 4) for x, y in L], fill=(18, 15, 17, 255), width=15, joint='curve') for L in (BUM, LEG, ARM, TUFT)]; a = np.array(Image.alpha_composite(Image.fromarray(a.clip(0, 255).astype('uint8')), ln.resize((W, H), Image.LANCZOS))).astype(float)
hl = Image.new('RGBA', (W * 4, H * 4), (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
for cx, cy in ((364, 488), (373, 486), (381, 482)): hd.polygon([(q * 4) for p in ((cx - 5, cy - 16), (cx + 4, cy - 16), (cx + 5, cy + 6), (cx + 1, cy + 18), (cx - 3, cy + 6)) for q in p], fill=(196, 178, 146, 255), outline=(18, 15, 17, 255), width=8)
hd.ellipse((348 * 4, 418 * 4, 388 * 4, 478 * 4), fill=(18, 15, 17, 255)); hd.ellipse((351 * 4, 420 * 4, 385 * 4, 475 * 4), fill=(58, 49, 48, 255))
for k in range(5): hd.line(((356 + k * 6) * 4, (436 + k * 3) * 4, (360 + k * 5) * 4, (462 + k) * 4), fill=(34, 28, 29, 255), width=7)
under = Image.alpha_composite(hl.resize((W, H), Image.LANCZOS), Image.fromarray(a.clip(0, 255).astype('uint8'))); a = np.array(under).astype(float)
q = Image.open(io.BytesIO(subprocess.run(['git', 'show', 'origin/art-director:reference/art/cut/w1-rock-slabs-low.png'], capture_output=True).stdout)).convert('RGBA').resize((316, 84), Image.LANCZOS); qa = q.split()[3]
q = ImageEnhance.Brightness(ImageEnhance.Color(q.convert('RGB')).enhance(0.55)).enhance(0.86).convert('RGBA'); ink = Image.new('RGBA', (W, H), (18, 15, 17, 0)); m = Image.new('L', (W, H), 0); m.paste(qa, (6, 428)); ink.putalpha(m.filter(ImageFilter.MaxFilter(5))); q.putalpha(qa); ink.alpha_composite(q, (6, 428)); a = np.array(Image.alpha_composite(ink, Image.fromarray(a.clip(0, 255).astype('uint8')))).astype(float)
o = Image.fromarray(a.clip(0, 255).astype('uint8')); line = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); ImageDraw.Draw(line).line([(x * S, y * S) for x, y in back], fill=(20, 16, 18, 255), width=5 * S, joint='curve'); o.alpha_composite(line.resize((W, H), Image.LANCZOS)); o.save('src/assets/bosses/thornbark-free.webp', quality=90, method=6); print(o.size)
