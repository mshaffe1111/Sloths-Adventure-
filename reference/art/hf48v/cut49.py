"""4-9's spire wall and crown band, re-cut seamless with the seam laid where the two ends already agree (the lead, 12-19).

The 12-17 cut (cut789.py) cross-faded each painting's two ends, so stones and vines showed doubled where they blend. Here nothing is
blended: the ends overlap by `ov` px and a minimum-difference path is found through the overlap (each row, or each column, takes its
pixels from one end or the other, never both), so the join runs through mortar and plain stone where the two ends match. Moss, vines
and ferns cost extra, so the path goes round them. A 2 px feather softens the step at the cut itself.

  python3 reference/art/hf48v/cut49.py   (reads hf48v/src, writes hf48v/cut and hf48v/cut/seam-*.jpg, the paths drawn for the lead)
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, CUT = os.path.join(HERE, 'src'), os.path.join(HERE, 'cut')
os.makedirs(CUT, exist_ok=True)


def feature(a):
    """1 where the painting has moss, a vine or a fern (green or dark brown), 0 on plain grey stone and mortar"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = np.clip((g - np.maximum(r, b) - 12) / 30, 0, 1)
    brown = np.clip((r - b - 18) / 30, 0, 1) * (a.mean(-1) < 150)
    return np.maximum(green, brown)


def min_path(cost):
    """the cheapest top-to-bottom path through `cost` (rows x cols), moving at most one column a row: the column for each row"""
    h, w = cost.shape
    acc = cost.copy()
    back = np.zeros((h, w), np.int64)
    for y in range(1, h):
        prev = acc[y - 1]
        cand = np.stack([np.r_[np.inf, prev[:-1]], prev, np.r_[prev[1:], np.inf]])
        k = cand.argmin(0)
        back[y] = k - 1
        acc[y] += cand[k, np.arange(w)]
    path = np.zeros(h, np.int64)
    path[-1] = int(acc[-1].argmin())
    for y in range(h - 1, 0, -1):
        path[y - 1] = path[y] + back[y, path[y]]
    return path


def wrap_x(a, ov, extra=None):
    """a painting (h x w x c) made seamless left to right: (w - ov) wide; the right `ov` columns are laid over the left `ov` along the
    cheapest path. `extra` (h x w) adds cost where the path should not go. Returns the tile and the path (one column per row)"""
    h, w, _ = a.shape
    left, right = a[:, :ov], a[:, w - ov:]
    rgb = slice(0, 3)
    cost = np.sqrt(((left[..., rgb] - right[..., rgb]) ** 2).sum(-1))
    if a.shape[2] == 4:
        cost += np.abs(left[..., 3] - right[..., 3]) * 0.8
    if extra is not None:
        cost += 120 * np.maximum(extra[:, :ov], extra[:, w - ov:])
    # keep the path off the overlap's own two edges (a cut there is a cut at the painting's border)
    edge = np.r_[np.linspace(80, 0, 12), np.zeros(ov - 24), np.linspace(0, 80, 12)]
    path = min_path(cost + edge[None, :])
    out = a[:, :w - ov].copy()
    xs = np.arange(ov)[None, :]
    t = np.clip((xs - path[:, None] + 1.5) / 3.0, 0, 1)[..., None]  # 0 = the right end's pixel, 1 = the left's, a 3 px step at the path
    out[:, :ov] = right * (1 - t) + left * t
    return out, path


def wrap_y(a, ov, extra=None):
    """the same top to bottom: (h - ov) tall; the bottom `ov` rows laid over the top `ov`"""
    t, p = wrap_x(a.transpose(1, 0, 2), ov, None if extra is None else extra.T)
    return t.transpose(1, 0, 2), p


def seam_sheet(img, path, ov, axis, name):
    """the cut tile twice side by side (or stacked) with the path drawn red on one copy: for the lead to look at the join"""
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)[..., :3])
    w, h = im.size
    if axis == 'x':
        sheet = Image.new('RGB', (w * 2, h))
        sheet.paste(im, (0, 0)); sheet.paste(im, (w, 0))
        px = sheet.load()
        for y, x in enumerate(path):
            for dx in (-1, 0):
                px[w + int(x) + dx, y] = (255, 0, 0)
    else:
        sheet = Image.new('RGB', (w, h * 2))
        sheet.paste(im, (0, 0)); sheet.paste(im, (0, h))
        px = sheet.load()
        for x, y in enumerate(path):
            for dy in (-1, 0):
                px[x, h + int(y) + dy] = (255, 0, 0)
    sheet.save(os.path.join(CUT, f'seam-{name}.jpg'), quality=88)


FOOT = (505, 548)  # the crown painting's rows holding its lowest mortar line, where its foot is cut
STONE = (103, 129, 120)  # the crown band's plain stone (median), which the wall is toned to


def wall():
    a = np.asarray(Image.open(os.path.join(SRC, 'spire-wall-s37.webp')).convert('RGB')).astype(np.float32)
    f = feature(a)
    tx, px = wrap_x(a, 200, f)
    seam_sheet(tx, px, 200, 'x', 'wall-x')
    # top to bottom: from the mortar line at y 114 to the one at y 848 (four courses), the 80 rows under it laid over the top
    # Two bands of four courses: A, then A turned half way round (B), so the ferns do not stand in one column ring over ring. Each band
    # keeps the 80 rows painted under it; each join (A onto B, B onto A at the wrap) is laid along its own cheapest path.
    y0, H, ov = 114, 734, 80
    A_full = tx[y0:y0 + H + ov]
    B_full = np.roll(A_full, A_full.shape[1] // 2, axis=1)

    def join(upper_full, lower_band):
        """the lower band's top `ov` rows with the upper band's painted continuation laid over them along the cheapest path"""
        cont, top = upper_full[H:H + ov], lower_band[:ov]
        f = np.maximum(feature(cont), feature(top))
        cost = np.sqrt(((cont - top) ** 2).sum(-1)) + 120 * f
        edge = np.r_[np.linspace(80, 0, 12), np.zeros(ov - 24), np.linspace(0, 80, 12)]
        path = min_path((cost + edge[:, None]).T)  # one row per column
        ys = np.arange(ov)[:, None]
        t = np.clip((ys - path[None, :] + 1.5) / 3.0, 0, 1)[..., None]
        out = lower_band.copy()
        out[:ov] = cont * (1 - t) + top * t
        return out, path

    A, B = A_full[:H].copy(), B_full[:H].copy()
    B2, p1 = join(A_full, B)
    A2, p2 = join(B_full, A)
    t = np.concatenate([A2, B2], 0)
    # the two joins, the path drawn red, for the lead to look at
    for name, up, lo, p in (('AB', A2, B2, p1), ('BA', B2, A2, p2)):
        im = Image.fromarray(np.clip(np.concatenate([up[-160:], lo[:160]], 0), 0, 255).astype(np.uint8))
        px = im.load()
        for x, y in enumerate(p):
            px[x, 160 + int(y)] = (255, 0, 0)
        im.save(os.path.join(CUT, f'seam-wall-{name}.jpg'), quality=88)
    # eight courses, 90 px each (2x the spire's 45 px courses: spireArt.ts draws its strip at 2x)
    hh = 720
    ww = round(t.shape[1] * hh / t.shape[0])
    # its tone brought to the crown band's stone (the 4-9 paintings' shared grey-teal: crown 103,129,120, the ledge lip 115,128,125,
    # 4-8's far spire 83,106,102); the wall came out warm and light (145,157,132), a gain per channel on the median plain stone
    plain = t[feature(t) < 0.05]
    t = t * (np.array(STONE, np.float32) / np.median(plain, 0))[None, None, :]
    im = Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)).resize((ww, hh), Image.LANCZOS)
    im.save(os.path.join(CUT, 'spire-wall.webp'), quality=90, method=6)
    # the cut tiled 3 x 3, for the lead to look for repeats and seams
    big = Image.new('RGB', (ww * 3, hh * 3))
    for i in range(3):
        for j in range(3):
            big.paste(im, (i * ww, j * hh))
    big.save(os.path.join(CUT, 'look-wall-3x3.jpg'), quality=85)
    return im.size


def crown():
    src = Image.open(os.path.join(SRC, 'crown-band-s11.webp')).convert('RGB')
    a = np.asarray(src).astype(np.float32)
    bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[:, :4].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    al = np.clip((d - 38) / (110 - 38), 0, 1)
    m = al[..., None]
    c = np.where(m > 0.04, (a - (1 - m) * bg) / np.maximum(m, 0.04), a)
    sp = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None) * 0.8  # the magenta cast out of the edges
    c[..., 0] -= sp; c[..., 2] -= sp
    rgba = np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.float32)
    f = feature(c) * al
    t, p = wrap_x(rgba, 240, f)
    seam_sheet(t, p, 240, 'x', 'crown-x')
    # trimmed to its stones (no clear rows above the tallest), then scaled so its courses match the wall's 90 px
    rows = np.where((t[..., 3] > 24).sum(1) >= 3)[0]
    t = t[int(rows[0]):]
    # its foot cut along its lowest mortar line (painted at y 521-532), the path through the darkest joint, so it ends on a whole course
    # and stands on the wall's own top mortar line (the wall tile starts on one): a horizontal joint, never faded bricks over bricks
    lo, hi = FOOT[0] - int(rows[0]), FOOT[1] - int(rows[0])
    win = t[lo:hi]
    cost = win[..., :3].mean(-1) + 120 * feature(win[..., :3])
    foot = lo + min_path(cost.T)  # the foot's row in each column
    ys = np.arange(t.shape[0])[:, None]
    t[..., 3] *= np.clip(foot[None, :] + 3 - ys, 0, 1)
    t = t[:int(foot.max()) + 3]
    im = Image.fromarray(np.clip(t, 0, 255).astype(np.uint8), 'RGBA')
    im.save(os.path.join(CUT, 'crown-band.webp'), quality=90, method=6)
    look = Image.new('RGBA', (im.width * 2, im.height), (90, 100, 110, 255))
    look.alpha_composite(im, (0, 0)); look.alpha_composite(im, (im.width, 0))
    look.convert('RGB').save(os.path.join(CUT, 'look-crown-2x.jpg'), quality=85)
    return im.size


if __name__ == '__main__':
    print('spire-wall', wall())
    print('crown-band', crown())
