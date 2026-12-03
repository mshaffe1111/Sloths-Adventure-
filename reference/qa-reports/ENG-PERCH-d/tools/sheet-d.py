# ENG-PERCH-d: the mock sheet for one world and orientation: each variant's still cropped round its perch (same world box for all),
# side by side, labelled with k and the frame's height in Pokey heights (48). python3 -I tools/sheet-d.py <world> <ori> <variants...>
import json, sys
from PIL import Image, ImageDraw
w, ori, vs = sys.argv[1], sys.argv[2], sys.argv[3:]
ds = {}
for v in vs:
    l = [x for x in open(f'logs/dump-mock-{w}-{v}-{ori}.txt') if x.startswith('{')]
    ds[v] = json.loads(l[0])
# one crop box in world units covering every variant's frame and Pokey, with a margin
x0 = min(min(d['frameRect'][0], d['pieceX0']) for d in ds.values()) - 60
x1 = max(max(d['frameRect'][0] + d['frameRect'][2], d['pieceX1']) for d in ds.values()) + 60
y0 = min(d['frameRect'][1] for d in ds.values()) - 110
y1 = max(d['frameRect'][1] + d['frameRect'][3] for d in ds.values()) + 60
tiles = []
for v in vs:
    d = ds[v]; cam = d['cam']; im = Image.open(f'stills/mock-{w}-{v}-{ori}.png')
    bx = (max(0, (x0 - cam['x']) * 2), max(0, (y0 - cam['y']) * 2), min(im.width, (x1 - cam['x']) * 2), min(im.height, (y1 - cam['y']) * 2))
    # (sideways the camera draws the world scaled to fit, which the dump does not carry: the whole screen at half size instead)
    t = im.resize((im.width // 2, im.height // 2)) if ori == 'side' else im.crop(tuple(int(b) for b in bx))
    lab = Image.new('RGB', (t.width, 70), (255, 255, 255)); g = ImageDraw.Draw(lab)
    fr = d['frameRect']
    g.text((6, 4), f"{w.upper()} {d['id']} p{d['piece']} {v} {ori}", fill=(0, 0, 0))
    g.text((6, 22), f"k {d['k']}  frame {fr[2]}x{fr[3]} = {fr[3]/48:.2f} Pokey tall", fill=(0, 0, 0))
    g.text((6, 40), f"feet(pl.y) {round(d['playerTop'],1)} = top {round(d['pieceTop'],1)} grounded {d['grounded']}", fill=(0, 0, 0))
    c = Image.new('RGB', (t.width, t.height + 70), (255, 255, 255)); c.paste(lab, (0, 0)); c.paste(t, (0, 70)); tiles.append(c)
W = sum(t.width for t in tiles) + 10 * (len(tiles) - 1); H = max(t.height for t in tiles)
s = Image.new('RGB', (W, H), (40, 40, 40)); x = 0
for t in tiles: s.paste(t, (x, 0)); x += t.width + 10
s.save(f'stills/sheet-{w}-{ori}.png'); print(f'stills/sheet-{w}-{ori}.png', s.size)
