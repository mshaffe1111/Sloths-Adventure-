# ENG-SPIREFOOT 2: the spire's climb, the braided vine ladder (src/assets/w1-1111/N-12-a.png, ours) cut for the turning tower at 2x:
# scaled so one rung's pitch is a whole 78 px, its loose half-clear fringe taken off, and lifted a little brighter than the wall it hangs on.
#   python3 tools/art/spire/climb-ladder.py      -> src/assets/w4-49/climb-ladder.webp (168 x 516; spire/spireClimb.ts has its rows)
from PIL import Image, ImageEnhance
import numpy as np
im = Image.open('src/assets/w1-1111/N-12-a.png').convert('RGBA')
k = 78 / 203.8  # the rungs stand 203.8 px apart in the painting
a = np.array(im).astype(float)
al = a[..., 3]; al[al < 110] = 0; al[al > 200] = 255
# (premultiplied through the shrink, so no fringe colour comes in from the clear px)
pm = np.dstack([a[..., i] * al / 255 for i in range(3)] + [al])
chan = [Image.fromarray(pm[..., i].astype('float32')).resize((round(im.width * k), round(im.height * k)), Image.LANCZOS) for i in range(4)]
q = np.dstack([np.array(c) for c in chan]); A = np.clip(q[..., 3], 0, 255)
rgb = np.where(A[..., None] > 1, q[..., :3] * 255 / np.maximum(A[..., None], 1), 0)
out = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), A]).astype('uint8'), 'RGBA')
r, g, b, al2 = out.split(); c = ImageEnhance.Color(ImageEnhance.Brightness(Image.merge('RGB', (r, g, b))).enhance(1.28)).enhance(1.12)
out = Image.merge('RGBA', (*c.split(), al2)); out.save('src/assets/w4-49/climb-ladder.webp', quality=92, method=6); print(out.size)
