"""HIS ROOM for 9-10, out of what World 9 has painted already ($0; ENG-W5F, 12-29): ART-W6's beams, slabs, lava and coal (t-eng-w5h src/assets/w9), Pokey's pot and the cup of the story. One small sheet.
python3 tools/art/magmadrake/room.py [folder with w9-stones, w9-ground, w9-ember .webp; else src/assets/w9]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1] if len(sys.argv) > 1 else 'src/assets/w9'; im = lambda p: Image.open(p).convert('RGBA')
st, gr, em = (im(f'{D}/w9-{n}.webp') for n in ('stones', 'ground', 'ember')); A = 'src/assets/story/drake/'; P = {}
def hard(o, cut=150): a = np.array(o); a[..., 3] = np.where(a[..., 3] > cut, a[..., 3], 0); return Image.fromarray(a)
def beam(box, w, legs=()):
    """a beam without its legs and its shadow: what hangs under its lower edge goes, and the edge gets its ink again"""
    o = hard(st.crop(box), 235); a = np.array(o); h = a.shape[0]
    a[h - 10:, :, 3] = 0; o = Image.fromarray(a).crop((0, 0, a.shape[1], h - 6)); d = ImageDraw.Draw(o); xs = np.where(a[h - 14, :, 3] > 0)[0]; d.line([(int(xs[0]) + 4, h - 11), (int(xs[-1]) - 4, h - 11)], fill=(20, 18, 24, 255), width=7)
    return o.resize((w, 54), Image.LANCZOS)
P['beam0'] = beam((385, 5, 587, 84), 216); P['beam1'] = beam((853, 5, 1103, 82), 216, [(36, 84), (176, 226)]); P['beam2'] = beam((295, 239, 635, 316), 216, [(28, 92), (250, 312)]); P['beam3'] = beam((13, 473, 443, 550), 216, [(28, 92), (340, 408)])
P['slab'] = gr.crop((2, 784, 334, 854))
# THE SAME STONE IN ITS TWO STATES (never alike): red all over, its own light and dark kept; and the light that lies round it, which follows its ragged edge
sl = np.array(P['slab']).astype(float); lum = (sl[..., :3] @ [0.3, 0.59, 0.11]) / 255; k = np.clip((lum - 0.08) / 0.4, 0, 1)[..., None]; red = np.concatenate([(1 - k) * np.array([150, 24, 20]) + k * np.array([255, 112, 72]), sl[..., 3:]], 2); ink = (lum < 0.07) & (sl[..., 3] > 120); red[ink, :3] = [58, 10, 14]; P['red'] = Image.fromarray(red.astype('uint8'))
cl = np.array(P['slab']).astype(float); k2 = np.clip((lum - 0.06) / 0.42, 0, 1)[..., None]; cool = np.concatenate([(1 - k2) * np.array([44, 62, 84]) + k2 * np.array([176, 204, 216]), cl[..., 3:]], 2); cool[ink, :3] = [20, 26, 38]; C = Image.new('RGBA', (332, 131), (0, 0, 0, 0)); C.paste(Image.fromarray(cool.astype('uint8')).resize((332, 95), Image.LANCZOS), (0, 36)) # (as high as the black one is drawn: they lie alike in the lava)
for bx, x, y in (((116, 739, 173, 775), 4, 16), ((262, 749, 323, 775), 58, 22), ((9, 743, 60, 775), 226, 18), ((116, 739, 173, 775), 270, 14)): t = np.array(gr.crop(bx)).astype(float); t[..., :3] = np.clip(t[..., :3] * 1.45 + 8, 0, 255); t = Image.fromarray(t.astype('uint8')); C.alpha_composite(t, (x, y + (36 - t.height)))
P['cool'] = C
# STEAM: the first world's painted puff of dust, its tail and its grains off, pale and cold; its own light and dark kept
from PIL import ImageFilter
pf = im('src/assets/w1-matt/w1m-dust-puff.webp').crop((0, 0, 114, 108)); pf = pf.filter(ImageFilter.MedianFilter(9)); pa = np.array(pf).astype(float); pl = (pa[..., :3] @ [0.3, 0.59, 0.11]) / 255; on = pa[..., 3] > 60; lo, hi = np.percentile(pl[on], 4), np.percentile(pl[on], 96); pk = np.clip((pl - lo) / (hi - lo), 0, 1)[..., None]; fade = np.clip((108 - np.arange(108)) / 26, 0, 1)[:, None]
stm = np.concatenate([(1 - pk) * np.array([142, 156, 178]) + pk * np.array([240, 244, 250]), np.clip(pa[..., 3] * 1.5, 0, 255)[..., None] * fade[..., None]], 2); P['steam'] = Image.fromarray(stm.astype('uint8')).resize((171, 162), Image.LANCZOS)
big = Image.new('L', (372, 110), 0); big.paste(P['slab'].split()[3], (20, 20)); from PIL import ImageFilter, ImageChops
rimm = big.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2)); soft = big.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * 0.75)); al = ImageChops.lighter(rimm, soft); gold = Image.new('RGBA', big.size, (255, 222, 130, 0)); gold.putalpha(al); P['gold'] = gold
P['lava'] = gr.crop((0, 0, 480, 260))
for k, b in enumerate(((137, 416, 238, 521), (261, 416, 362, 521))): P[f'coal{k}'] = em.crop(b)
for k, b in enumerate(((136, 252, 364, 369), (648, 252, 876, 369))): P[f'fire{k}'] = em.crop(b)
P['flame'] = em.crop((923, 33, 987, 158))
pot = hard(im(A + 'tea-pottin.webp'), 40); P['pot'] = pot.crop(pot.getbbox()).resize((210, 132), Image.LANCZOS)
# THE CUP: the Drake's own, of his tea at the end (drake-cup.webp), for it is one and the same: the half of it no hand lies on, that half the other way round, and a handle (DIRECT-63, 12-30)
Z = 4; dc = im(A + 'drake-cup.webp').crop((470, 210, 657, 330)); half = Image.new('L', (dc.width * Z, dc.height * Z), 0)
ImageDraw.Draw(half).polygon([(int(x * Z), int(y * Z)) for x, y in ((139, 41.6), (160, 41.8), (174, 43.2), (182, 45.2), (184.8, 47.6), (184.2, 53), (181.6, 64), (177, 77), (170, 90), (161.5, 100.5), (158.4, 103.6), (160.6, 108), (159.4, 110.6), (152, 111.6), (139, 111.8))], fill=255)
r = dc.copy(); r.putalpha(Image.fromarray(np.minimum(np.array(dc.split()[3]), np.array(half.resize(dc.size, Image.LANCZOS))))); r = r.crop((144, 40, 187, 113)); cw, ch = 2 * r.width + 16, r.height; cup = Image.new('RGBA', (cw * Z, ch * Z), (0, 0, 0, 0)); d = ImageDraw.Draw(cup)
for w, col in ((8.4, (20, 24, 21, 255)), (4.2, (240, 243, 243, 255))): d.ellipse([int(v * Z) for v in (72 - w / 2, 15 - w / 2, 97 + w / 2, 44 + w / 2)], outline=col, width=int(w * Z))
cup = cup.resize((cw, ch), Image.LANCZOS); cup.alpha_composite(r, (44, 0)); cup.alpha_composite(r.transpose(Image.FLIP_LEFT_RIGHT), (1, 0)); P['cup'] = cup.resize((cw * 2, ch * 2), Image.LANCZOS)
# THE FLOOR'S EDGE of World 9, pale ash (ENG-W5H's ground-ash): two pieces without a flower, and both again the other way round. And the black pillars where his hall ends for Pokey
ash = im(next(p for p in (f'{D}/w9-ash.webp', f'{D}/ground-ash.webp') if os.path.exists(p))); a1, a2 = ash.crop((1101, 2094, 1247, 2152)), ash.crop((1447, 2094, 1541, 2152)); rim = Image.new('RGBA', (480, 60), (0, 0, 0, 0)); x = 0
for q in (a1, a2, a1.transpose(Image.FLIP_LEFT_RIGHT), a2.transpose(Image.FLIP_LEFT_RIGHT)): rim.paste(q, (x, 2)); x += q.width
ImageDraw.Draw(rim).line([(0, 3), (480, 3)], fill=(58, 50, 50, 255), width=3); P['rim'] = rim
kit = im('src/assets/kits/w9.webp'); P['pillar'] = kit.crop((1325, 0, 1446, 354)).resize((90, 263), Image.LANCZOS)
at, x, y, h = {}, 2, 2, 0
for n in P:
    if x + P[n].width > 1000: x, y, h = 2, y + h + 4, 0
    at[n] = (x, y); x += P[n].width + 4; h = max(h, P[n].height)
o = Image.new('RGBA', (1000, y + h + 2), (0, 0, 0, 0))
for n in P: o.paste(P[n], at[n])
T = 'src/assets/w6to10/bosses/drake-room'; o.save(T + '.webp', quality=88, method=6); json.dump({n: [*at[n], *P[n].size] for n in P}, open(T + '.json', 'w')); print(o.size, os.path.getsize(T + '.webp'))
b = Image.new('RGBA', o.size, (90, 110, 140, 255)); b.alpha_composite(o); os.makedirs('tools/art/magmadrake/out', exist_ok=True); b.convert('RGB').save('tools/art/magmadrake/out/room.png')
