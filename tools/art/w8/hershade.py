"""THE MONARCH'S OUTLINE, once for all of World 8 ($0): traced round DIRECT-62's own paint of her (8-10: src/assets/w8/monarch.webp + .json), so that a shadow of her in 8-3 or 8-6 is the one who hangs there in 8-10.
     python3 tools/art/w8/hershade.py <monarch.webp> <monarch.json>   -> the tables of src/game/herShade.ts, on stdout
Her own px, her feet at (0, 0), her head up; one side of a wing, the other is its mirror."""
import sys, json; import numpy as np, cv2; from PIL import Image
S = Image.open(sys.argv[1]).convert('RGBA'); A = json.load(open(sys.argv[2])); W, H, OX, OY = 720, 620, 360, 520
def lay(parts):
    o = Image.new('RGBA', (W, H))
    for n, s, tx, ty, down in parts:
        x, y, w, h, ox, oy = A[n][:6]; p = S.crop((x, y, x + w, y + h)); ox += tx; oy += ty
        if s < 0: p = p.transpose(Image.FLIP_LEFT_RIGHT); ox = -(ox + w)
        if down: p = p.transpose(Image.FLIP_TOP_BOTTOM); oy = -(oy + h)
        o.alpha_composite(p, (round(OX + ox), round(OY + oy)))
    return np.asarray(o)[..., 3]
def trace(a, eps):
    m = cv2.GaussianBlur((a > 110).astype(np.uint8) * 255, (0, 0), 2.2); m = (m > 127).astype(np.uint8); c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    q = cv2.approxPolyDP(c, eps, True)[:, 0, :]; return [[int(x - OX), int(y - OY)] for x, y in q]
ears = [('ear-u', 1, 38.5, -310, 0), ('ear-u', -1, 38.5, -310, 0)]
earsH = [('ear-h', 1, -38.5, 310, 1), ('ear-h', -1, -38.5, 310, 1)]
print('export const BODY = ' + json.dumps(trace(lay([('body-u', 1, 0, 0, 0)] + ears), 1.6)) + ' as const;')
print('export const WING = ' + json.dumps(trace(lay([('spread-u', 1, 0, 0, 0)]), 1.6)) + ' as const;')
print('export const WRAPPED = ' + json.dumps(trace(lay([('wrap', 1, 0, 0, 1)] + earsH), 1.6)) + ' as const;')
