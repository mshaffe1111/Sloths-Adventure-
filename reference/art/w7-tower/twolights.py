"""ART-W6's ways.webp (his friend's stone, the spot, the faces, his floors, the tile, the shutter) in the two lights of 7-8: python3 twolights.py <out dir>  -> ways-sun.webp, ways-room.webp, laid out as ways.json says"""
import sys, os, json
import tower as T
from tower import *
O = sys.argv[1]; im_ = Image.open(os.path.join(HERE, '../../../src/assets/w7/ways.webp')).convert('RGBA'); a = np.asarray(im_).astype(np.float32); C = a[..., :3]; sat = (C.max(-1) - C.min(-1)) / np.maximum(C.max(-1), 1); own = smooth(.42, .6, sat)[..., None]
AT = json.load(open(os.path.join(HERE, '../../../src/assets/w7/ways.json'))); Q = {}
# (what the two of them use is rubbed bright: lighter than the stone round it, the worn spot and his friend's stone most of all)
G_ = np.full(C.shape[:2], 1.22, np.float32)
for n, g in (('spot', 1.5), ('friend', 1.42), ('shutter', 1.0), ('crack', 1.1)): x, y, w, h = AT[n][:4]; G_[y:y + h, x:x + w] = g
for n, ramp, keep in (('ways-sun', SUN, .3), ('ways-room', ROOM, .3)): q = tone(C * (G_ if ramp is SUN else np.where(G_ > 1.45, 1.16, np.where(G_ > 1.3, 1.24, G_)))[..., None], ramp, keep, 1.); Q[n] = lerp(q, C * (np.array((1.05, .97, .86)) if ramp is SUN else np.array((.86, .88, 1.02))), own * .8)
# (the shutter stands in the thick wall, warm on the one side and cold on the other, as the wall is)
x, y, w, h = AT['shutter'][:4]; u = smooth(w * .72, w * .28, np.arange(w, dtype=np.float32))[None, :, None]; Q['ways-sun'][y:y + h, x:x + w] = Q['ways-room'][y:y + h, x:x + w] = Q['ways-room'][y:y + h, x:x + w] * (1 - u) + Q['ways-sun'][y:y + h, x:x + w] * u
# (what his lift hangs on is plain old cord, brown in the evening and gray-brown inside, never green: green is what he climbs; the lead, 12-24)
x, y, w, h = AT['rope'][:4]; L_ = C[y:y + h, x:x + w].max(-1) / 255.
for n, r in (('ways-sun', hexes('#1c1014', '#5a3f33', '#94735a', '#c9a784')), ('ways-room', hexes('#110c17', '#3b323c', '#6d6066', '#a09396'))): Q[n][y:y + h, x:x + w] = np.dstack([np.interp(L_, (.08, .3, .46, .62), r[:, i]) for i in range(3)])
for n, q in Q.items(): im2 = Image.fromarray(np.dstack([np.clip(q, 0, 255), a[..., 3]]).astype(np.uint8)); im2.save(f'{O}/{n}.webp', quality=88, method=6, alpha_quality=95); print(n, im2.size, os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
