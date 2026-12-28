"""The plate 'tea-four' (the ending, "Tea at four"): the arena painting with the head chair and its one full cup (backdrops/w5arena-webs, the right 1554 of its 2048), and over it, for an upright phone, the canopy
of our own tea painting (reference/art/story-plates/tea.webp, a plate itself till 12-24), brought to the same dusk. Both ours; nothing drawn. 12-24 (DIRECT-62). Run: python3 tools/story-delivery/tea_at_four.py"""
import numpy as np
from PIL import Image, ImageFilter
W, H, B = 2560, 2720, 1430
low = Image.open('src/assets/backdrops/w5arena-webs.webp').convert('RGB').crop((494, 0, 2048, 868)).resize((W, B), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 70, 2))
top = Image.open('reference/art/story-plates/tea.webp').convert('RGB').crop((0, 0, W, H - B + 460))
L = np.asarray(low).astype(float); T = np.asarray(top).astype(float)
# the canopy into the arena's dusk: its darks up to the arena's own, its colour toward its lilac
hi = np.array([172., 150., 214.]); lo = np.array([44., 38., 62.]); g = np.clip((T.mean(2) - 12) / 118, 0, 1)[..., None] ** 0.8
T = (lo + (hi - lo) * g) * 0.72 + (T * 1.25 + 14) * 0.28
out = np.zeros((H, W, 3)); out[:T.shape[0]] = T
y0 = H - B; over = T.shape[0] - y0
a = np.ones(B); a[:over] = (1 - np.cos(np.pi * np.arange(over) / over)) / 2
a = a[:, None, None]; under = np.zeros_like(L); under[:over] = T[y0:]
out[y0:] = L * a + under * (1 - a)
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save('src/assets/story/plates/tea-four.webp', quality=84, method=6)
