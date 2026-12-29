"""THORNBARK HIMSELF AGAIN ($0, from our own paint: src/assets/w6to10/props/guardiansfree.webp, frame free-thornbark; W8-PITCH-2, 12-29): the thorns cut off his back, the small holes in his muzzle closed, the white
fringe of the old cut-out darkened. Writes src/assets/bosses/thornbark-free.webp. python3 tools/art/thornbark/free.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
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
# the white fringe
al = Image.fromarray((a[..., 3]).astype('uint8')); rim = np.array(al.filter(ImageFilter.MinFilter(9))) < 128; pale = (a[..., :3].min(-1) > 150) & rim & (yy < 470) & ~((xx > 372) & (xx < 396) & (yy > 24) & (yy < 44)); a[..., :3][pale] = (22, 18, 20)
o = Image.fromarray(a.clip(0, 255).astype('uint8')); line = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); ImageDraw.Draw(line).line([(x * S, y * S) for x, y in back], fill=(20, 16, 18, 255), width=5 * S, joint='curve'); o.alpha_composite(line.resize((W, H), Image.LANCZOS)); o.save('src/assets/bosses/thornbark-free.webp', quality=90, method=6); print(o.size)
