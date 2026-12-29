"""9-7, THE WHOLE DAY FROM UP THERE (ART-W6, 12-29), $0: python3 day.py <repo or tree> <out>   -> day-<n>.png (1.7 dots a px), added to <out>/at.json. What he sees far below is he himself in the six places he came through: each level's own
picture out of the built page, small, in a cloud of the dusk's haze. A cloud with a picture in it is no floor: nobody jumps for it"""
import sys, os, json, numpy as np, cv2; from PIL import Image; from smoke import heap, ss
R, out = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/', sys.argv[2]; D = 1.7; W, H = 300, 200; A = {}
P = {'1': ('w9-mood/9-1-pink-dawn.webp', (0, 690, 780, 1210)), '2': ('w9-rise/piece-1-sideways.webp', (290, 655, 850, 1026)), '3': ('w9-stick/the-insect-test.webp', (700, 914, 1600, 1514)), '4': ('w9-mood/9-4-doorstep.webp', (0, 850, 780, 1400)), '5': ('w9-crust/9-5-sideways.webp', (560, 60, 1360, 600)), '6': ('w9-bent/9-6-lifted.webp', (0, 0, 342, 228))}
for k, (f, (x0, y0, x1, y1)) in P.items():
    w, h = round(W * D), round(H * D); i = Image.open(R + f).convert('RGB').crop((x0, y0, x1, y1)); q = max(w / i.width, h / i.height); i = i.resize((round(i.width * q), round(i.height * q)), Image.LANCZOS); l, t = (i.width - w) // 2, (i.height - h) // 2; a = np.asarray(i.crop((l, t, l + w, t + h))).astype(np.float32)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); u, v = (x - w / 2) / (w / 2), (y - h / 2) / (h / 2); r = (np.abs(u) ** 2.5 + np.abs(v) ** 2.5) ** .4; d, sh = heap((r < .84).astype(np.float32), 17, 36, 30 + int(k), .9); lit = ss((sh + .8) / 1.2)[..., None]
    puff = np.array((168, 128, 158.)) * (1 - lit) + np.array((250, 222, 214.)) * lit; own = (1 - ss((r + (.05 * np.sin(np.arctan2(v, u) * 7 + int(k)))) / .1 - 6.1))[..., None]; a = a * .9 + np.array((216, 160, 160.)) * .1; a = a * (1.12 if k == '4' else 1); c = puff * (1 - own) + np.clip(a, 0, 255) * own
    al = np.clip(d / 3.5, 0, 1); p = np.dstack([c * al[..., None], al * 255]); im = Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA'); im.save(f'{out}/day-{k}.png'); A['day-' + k] = (W / 2, H / 2, W, H)
k = Image.open(sys.argv[1] + '/src/assets/kits/w9.webp').convert('RGBA').crop((1024, 794, 1592, 924)); m = np.asarray(k)[..., 3]; q, lab, st, _ = cv2.connectedComponentsWithStats((m > 5).astype(np.uint8)); k.putalpha(Image.fromarray(np.where(lab == 1 + np.argmax(st[1:, 4]), m, 0).astype(np.uint8))); k = k.crop(k.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox()); k.save(out + '/day-slab.png'); A['day-slab'] = (k.width / 2 / D, 0, k.width / D, k.height / D)  # (the engine's own ledge)
J = json.load(open(out + '/at.json')); J = {k: v for k, v in J.items() if not k.startswith('day-')}; J.update(A); json.dump(J, open(out + '/at.json', 'w'))
S = Image.new('RGB', (1560, 700), (96, 62, 92))
for n, k in enumerate(P): i = Image.open(f'{out}/day-{k}.png'); S.paste(i, (n % 3 * 520, n // 3 * 350), i)
S.save(out + '/_day.png')
