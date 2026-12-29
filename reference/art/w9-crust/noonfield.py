"""9-5's NOON, laid anew (ART-W6, 12-29), $0, out of 9-6's ash field (tools/art/w9/ashfield.py): the mountain stands whole, its plume ends in rounds, no stones hang in the air; everything bleached gold under a white sun. Before
(noon.py) held upright there was no mountain in the picture at all, and the plume was cut off with a ruler.   python3 noonfield.py <folder of w9field-*.webp> <repo or tree> [picture to look at]   -> w9noon-far, -sky, -mid.webp"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
F, repo = sys.argv[1:3]; O = repo + '/src/assets/backdrops/w9noon-'; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); L = lambda n: np.array(Image.open(f'{F}/w9field-{n}.webp').convert('RGBA')).astype(np.float32)
far, sky, mid = L('far'), L('sky'), L('mid'); FH, W = far.shape[:2]; H = sky.shape[0]; J = H - int(FH * .05); T = np.concatenate([sky[:J], far], 0); y, x = np.mgrid[0:T.shape[0], 0:W].astype(np.float32); LINE = 652 * W / 1400
R = np.array([(0, 92, 60, 44), (70, 124, 82, 58), (120, 164, 114, 76), (160, 200, 150, 100), (190, 224, 180, 124), (214, 242, 208, 150), (232, 252, 228, 176), (255, 255, 246, 214)], np.float32)
def noon(a, pale):
    l = a[..., :3].mean(-1); own = a[..., :3] - l[..., None]; c = np.stack([np.interp(l, R[:, 0], R[:, i]) for i in (1, 2, 3)], -1) + own * .22; hot = nd.gaussian_filter(ss((a[..., 0] - a[..., 2] - 74) / 40) * ss((a[..., 0] - 150) / 40) * (l < 205), 1.)[..., None]; c = c * (1 - hot) + (a[..., :3] * .55 + np.array((255, 214, 120.)) * .5) * hot
    return c * (1 - pale) + np.array((252, 228, 178.)) * pale
up = np.clip((LINE - y) / LINE, 0, 1)[..., None]; P = noon(T, (.30 * ss((y - LINE + 120) / 120) * (1 - ss((y - LINE - 40) / 420)) + .06)[..., None])
# (deep gold high up, so that the white plume and what flies there is seen; the sun's own light, wide and soft, over the mountain's left shoulder)
P = P * (1 - .24 * up ** 1.3) + np.array((226, 160, 92.)) * .24 * up ** 1.3; d = np.minimum(np.abs(x - W * .42), W - np.abs(x - W * .42)) / (W * .30); g = (np.clip(1 - np.hypot(d, (y - 330 * W / 1400) / (420 * W / 1400)), 0, 1) ** 1.4)[..., None]; P = P * (1 - g * .72) + np.array((255, 250, 226.)) * g * .72
P = np.clip(P, 0, 255); Image.fromarray(P[J:].round().astype(np.uint8)).save(O + 'far.webp', quality=82, method=6); Image.fromarray(np.dstack([P[:H], sky[..., 3]]).round().astype(np.uint8)).save(O + 'sky.webp', quality=86, method=6)
q = np.clip(noon(mid, .04) * np.array((.80, .74, .70)), 0, 255); Image.fromarray(np.dstack([q, mid[..., 3]]).round().astype(np.uint8)).save(O + 'mid.webp', quality=86, method=6)
if len(sys.argv) > 3: Image.fromarray(P.round().astype(np.uint8)).resize((1300, round(P.shape[0] * 1300 / W))).save(sys.argv[3])
