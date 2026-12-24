"""7-3's OLD COURT WALL UNDER ITS HOUR (ENG-W6MUD, 12-24, the lead: "your warm brown shade on the court wall has to go cool with it"): src/assets/w7/court.webp, ART-W6's carving (../w7-court/court.py), with its
brown taken out and its moss left. No shape changes. And of src/assets/w7/chairs.webp the one part `column`, the pillars of the chairs alone.
Run once on ART-W6's pictures: python3 cool.py <their court.webp> <their chairs.webp>"""
import sys, os, json, numpy as np
from PIL import Image
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); 
s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def cool(q):
    c = q[..., :3]; l = (c @ np.array((.3, .59, .11), np.float32))[..., None]; moss = s(10, 26, c[..., 1] - (c[..., 0] + c[..., 2]) / 2)[..., None]; k = c + (l * np.array((.95, 1.02, 1.02), np.float32) - c) * .62
    return np.dstack([np.clip(k + (c - k) * moss, 0, 255), q[..., 3:]])
def go(f, name, boxes=None, quality=88):
    q = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32).copy()
    for x, y, w, h in boxes or [(0, 0, q.shape[1], q.shape[0])]: q[y:y + h, x:x + w] = cool(q[y:y + h, x:x + w])
    Image.fromarray(q.round().astype(np.uint8), 'RGBA').save(f'{R}/src/assets/w7/{name}.webp', quality=quality, method=6, alpha_quality=97)
go(sys.argv[1], 'court'); A = json.load(open(R + '/src/assets/w7/chairs.json')); go(sys.argv[2], 'chairs', [A['column'][:4]], 92)
