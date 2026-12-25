"""THE HOLLOW TRUNK of 8-1 from inside, from World 8's own trunk (the kit's, as crown.py cuts it; ENG-W5T): ribs of old wood round a room, a window that is a hole in it (the evening behind it is the real one), a way in
   low on the left and a way out high on the right, each with a worn lip. Two rows: in the shade, with the sun on it. No picture is bought.
   python3 tools/art/w8/hollow.py <out file>
   1.5 px to a world px. The room (sunHarness.ts HOLLOW, REST) is 610 x 616 world px and lies 40 in from each side and 10 under the top of a row; a row goes on 40 px under it, and its last 100 world px run on into themselves."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, 'tools/art/w8')
from crown import tone, INK
K = Image.open('src/assets/kits/w8.webp').convert('RGBA'); Z = 1.5; RW, RH = 610, 616; W, H = int((RW + 80) * Z), int((RH + 150) * Z)
rng = np.random.RandomState(5)
def ribs():
    """old wood, rib by rib: the trunk's bark, each rib another width, another stretch of it"""
    out = np.zeros((H, W, 4)); x = 0; k = 0
    while x < W:
        w = rng.randint(92, 150); t = K.crop((548, 4, 660, 404)); t = t.transpose(Image.FLIP_LEFT_RIGHT) if k % 2 else t; t = np.array(t.resize((w, 760), Image.LANCZOS)).astype(float); o = rng.randint(0, 760); t = np.vstack([t, t[::-1], t, t[::-1]])[o:o + H]
        t[..., :3] *= (0.72 + 0.4 * np.sin(np.pi * np.linspace(0.04, 0.96, w)))[None, :, None]; e = min(w, W - x); out[:, x:x + e] = t[:, :e]; x += w; k += 1
    out[..., 3] = 255; return out
def wob(n, amp, seed): r = np.random.RandomState(seed); v = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 14), r.uniform(-amp, amp, 14)); return v
def poly(points): im = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(im).polygon([(a * Z * 2, b * Z * 2) for a, b in points], fill=255); return np.array(im.resize((W, H), Image.LANCZOS)).astype(float) / 255
def oval(cx, cy, rx, ry, seed, n=60): r = 1 + wob(n, 0.07, seed); r[-1] = r[0]; a = np.linspace(0, 2 * np.pi, n); return poly([(cx + np.cos(t) * rx * q, cy + np.sin(t) * ry * q) for t, q in zip(a, r)])
grow = lambda m, r: np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(2 * int(r * Z / 2) + 1))).astype(float) / 255
soft = lambda m, r: np.array(Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * Z))).astype(float) / 255
def round_(m, r):
    """the same shape, its corners worn round"""
    p = int(r * Z * 3); q = np.pad(m, p, 'edge'); return np.clip((soft(q, r)[p:-p, p:-p] - 0.5) * r * 1.3 + 0.5, 0, 1)
# (world px in the row: the room begins at 40, 10)
X, Y = 40, 10; FLOOR, UP = Y + 590, Y + 260                                        # the low floor, and the high one
n = 40; ys = np.linspace(0, H / Z, n); L, R = 26 + wob(n, 9, 1), RW + 54 + wob(n, 9, 2)
L[-6:], R[-6:] = L[-6], R[-6]                                                       # (its foot runs on into itself)
body = poly([(a, b) for a, b in zip(L, ys)] + [(a, b) for a, b in zip(R[::-1], ys[::-1])])
win = oval(X + 424, UP - 170, 64, 54, 7); below = np.arange(H)[:, None] < (FLOOR + 6) * Z
a = np.linspace(np.pi, 2 * np.pi, 30); top = [(X + 305 + np.cos(t) * 272, Y + 250 + np.sin(t) * 232) for t in a]
inn = round_(poly(top + [(X + 577, UP + 20), (X + 512, UP + 60), (X + 506, FLOOR + 60), (X + 30, FLOOR + 60)]), 12) * below
door = round_(poly([(-60, FLOOR - 196), (70, FLOOR - 196), (112, FLOOR - 160), (120, FLOOR + 60), (-60, FLOOR + 60)]), 14) * below
out = round_(poly([(X + 548, UP + 60), (X + 548, UP - 150), (X + 580, UP - 172), (X + RW + 90, UP - 172), (X + RW + 90, UP + 60)]), 14) * (np.arange(H)[:, None] < (UP + 6) * Z)
wood = ribs(); yy, xx = np.mgrid[0:H, 0:W] / Z
S = Image.new('RGBA', (W, 2 * H))
for r, light in enumerate(('shade', 'sun')):
    front = tone(wood, light, True)[..., :3]; back = tone(wood, 'dim' if r else 'shade', True)[..., :3] * (0.62 if r else 0.5)
    glow = np.exp(-(((xx - X - 440) / 190) ** 2 + ((yy - UP + 120) / 190) ** 2)); warm = np.array([255, 186, 92.]); back = back * (1 + 0.9 * glow[..., None]) + warm * 0.2 * glow[..., None]
    edge = 1 - soft(inn, 26); back = back * (1 - 0.55 * np.clip(edge * 1.6, 0, 1))[..., None]                                        # (it is deep: dark where the walls bend away)
    cut = np.maximum(door, out); hole = np.maximum(win, cut); rgb = front * (1 - inn[..., None]) + back * inn[..., None]
    lip = np.clip(np.maximum(grow(inn, 7) - inn, (grow(cut, 9) - cut)), 0, 1) * (yy < FLOOR + 4); rgb = rgb * (1 - lip[..., None]) + (front * 1.25 + 14) * lip[..., None]
    wl = np.clip(grow(win, 13) - win, 0, 1); rgb = rgb * (1 - wl[..., None]) + (tone(wood, light if r else 'dim', True)[..., :3] * 1.15 + 18) * wl[..., None]
    shape = body * (1 - win) * (1 - cut); line = np.clip(np.maximum.reduce([body - (1 - grow(1 - body, 3)), grow(win, 3) - win, (grow(cut, 3) - cut), np.clip(grow(cut, 11) - grow(cut, 9), 0, 1) * inn, np.clip(grow(win, 15) - grow(win, 13), 0, 1), np.clip(grow(inn, 9) - grow(inn, 7), 0, 1) * (yy < FLOOR), np.clip(inn - (1 - grow(1 - inn, 2)), 0, 1) * (yy < FLOOR)]), 0, 1)
    rgb = rgb * (1 - line[..., None]) + INK * line[..., None]
    S.paste(Image.fromarray(np.dstack([rgb, shape * 255]).clip(0, 255).astype('uint8')), (0, r * H))
S.save(sys.argv[1], quality=84, method=6); print(S.size)
