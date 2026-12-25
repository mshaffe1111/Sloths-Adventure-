"""8-8's first tree with pictures we own ($0, nothing made, nothing drawn): writes a script that is put into the gray toy's page and paints the tree, the night and the two who will not go to bed over the
gray ones, at the size and the place the toy gives them. Nothing in the game or in the toy changes. A trial for a still, not art for the game.   python3 paint.py <out.js>   (from the repo's root)"""
import base64, io, json, re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
def url(im): b = io.BytesIO(); im.save(b, 'WEBP', quality=92); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def cut(path, x, y, w, h): return Image.open(f'src/assets/{path}').convert('RGBA').crop((x, y, x + w, y + h))
def moon(im, lift, wide=7):
    """moonlight on it: its darks lifted into blue, and a thin pale rim, as ENG-W6HERD's seven have"""
    pad = 10; q = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad)); q.alpha_composite(im, (pad, pad)); a = q.getchannel('A')
    lit = ImageChops.screen(q.convert('RGB'), Image.new('RGB', q.size, lift)).convert('RGBA'); lit.putalpha(a)
    rim = Image.new('RGBA', q.size, (196, 220, 255, 255)); rim.putalpha(a.filter(ImageFilter.MaxFilter(wide)).filter(ImageFilter.GaussianBlur(1.1)).point(lambda v: int(v * .9))); rim.alpha_composite(lit); return rim
def frames(ts): return {k: json.loads(v) for k, v in re.findall(r'"(\w+)": (\{"x"[^}]*\})', open(f'src/game/{ts}').read())}
P, A = {}, {}
for kind, ts, names in (('tayra', 'tayraAtlasData.ts', ['walk_1', 'walk_4', 'alert_a', 'alert_b', 'settle', 'dead_back', 'dead_curl']), ('ocelot', 'ocelotAtlasData.ts', ['walk_0', 'walk_2', 'gather', 'rise', 'tumble', 'knock']), ('harpy', 'harpyAtlasData.ts', ['walkB', 'tense', 'crouch', 'tumble', 'stomp2', 'slideShut'])):
    F = frames(ts)
    for n in names:
        f = F[n]; P[f'{kind}-{n}'] = url(moon(cut(f'enemies/{kind}-atlas.webp', f['x'], f['y'], f['w'], f['h']), (58, 63, 100) if kind == 'tayra' else (26, 32, 56) if kind == 'ocelot' else (44, 50, 86))); A[f'{kind}-{n}'] = [f['ax'] + 10, f['ay'] + 10]
def whole(im):
    """the leaves alone: the moths that fly by themselves over them go"""
    m = im.getchannel('A').point(lambda v: 255 if v > 40 else 0); ImageDraw.floodfill(m, (im.width // 2, im.height - 2), 128); keep = m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5)); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), keep)); return q
def soft(im):
    """a tuft of moss out of the long strip: its ends round, its foot gone into the bark"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((4, -50, im.width - 4, im.height - 4), fill=255); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), m.filter(ImageFilter.GaussianBlur(4)))); return q
night = lambda im, c: (lambda m: (m.putalpha(im.getchannel('A')), m)[1])(ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, c)).convert('RGBA'))
P |= {'far': url(Image.open('src/assets/backdrops/w8night-far.webp')), 'near': url(whole(Image.open('src/assets/backdrops/w8night-near.webp').convert('RGBA').crop((0, 1130, 2850, 1736)))), 'side': url(cut('kits/w8.webp', 196, 6, 268, 318)), 'foot': url(cut('kits/w8.webp', 140, 300, 376, 305)),
  'bough': url(cut('kits/w8.webp', 851, 617, 578, 198)), 'trunk': url(cut('kits/w8.webp', 1742, 0, 218, 292)), 'fill': url(cut('ground/w8.webp', 0, 0, 1024, 1024)), 'lip': url(cut('ground/w8.webp', 0, 2048, 1024, 160)), 'hollow': url(night(cut('w6to10/props-made/w8c.webp', 0, 484, 395, 481), (150, 178, 255))),
  'log': url(night(cut('w1to4art/w1-new.webp', 1506, 424, 446, 218), (178, 200, 255))), 'liana': url(cut('w6to10/props/props.webp', 1002, 0, 71, 420)), 'moss': url(soft(cut('kits/w8.webp', 1111, 868, 190, 84)))}
JS = r"""
(async () => { const P = %P%, A = %A%, I = {}; for (const k in P) { I[k] = new Image(); I[k].src = P[k]; await I[k].decode(); }
const e = window.__toy.engine(), T0 = e.pieces.find((q) => q.kind === 'nightTree'), pr = Object.getPrototypeOf(T0), STOREY = 155, THICKB = 26;
const canvas = (w, h) => { const q = document.createElement('canvas'); q.width = Math.ceil(w); q.height = Math.ceil(h); return [q, q.getContext('2d')]; }, made = new Map(), once = (key, f) => { if (!made.has(key)) made.set(key, f()); return made.get(key); }, rnd = (n) => { let a = (n | 0) * 2654435761 >>> 0; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); };
// (the bough, the bark's rims and the hole are cut as ENG-W6HERD cut them for 8-7: reference/art/w8-sleepers/still.py)
const LEAF = [[52, 0, 62, 57, 1], [328, 20, 82, 37, 1], [460, 0, 94, 57, 1], [54, 143, 92, 55, 0], [403, 141, 62, 47, 0]], TOP = 53, THICK = 95, Aa = 90, B = 488;
const bough = (L, seed, few) => once(`b${Math.round(L)}/${seed}`, () => { L = Math.round(L); const R = rnd(seed), [q, c] = canvas(L, 198), [e, d] = canvas(200, 198), blend = Math.min(110, L / 3), end = Math.min(90, L / 3), flip = R() < .5; if (flip) { c.translate(L, 0); c.scale(-1, 1); }
  let x = 0; const first = Math.min(B, L); c.drawImage(I.bough, 0, TOP, first, THICK, 0, TOP, first, THICK); x = first; for (let back = true; x < L; back = !back) { const w = Math.min(B - Aa, L - x); c.save(); if (back) { c.translate(x, 0); c.scale(-1, 1); c.drawImage(I.bough, B - w, TOP, w, THICK, -w, TOP, w + .5, THICK); } else c.drawImage(I.bough, Aa, TOP, w, THICK, x - .5, TOP, w + .5, THICK); c.restore(); x += w; }
  const W = blend + end; d.drawImage(I.bough, 578 - W, TOP, W, THICK, 0, TOP, W, THICK); d.globalCompositeOperation = 'destination-out'; const g1 = d.createLinearGradient(0, 0, blend, 0); g1.addColorStop(0, '#000'); g1.addColorStop(1, 'transparent'); d.fillStyle = g1; d.fillRect(0, 0, blend, 198); c.clearRect(L - end * .5, 0, end, 198); c.drawImage(e, L - W, 0);
  const n = Math.max(1, Math.round(L / 420)); for (let k = 0; k < n * 2; k++) { const l = LEAF[3 + Math.floor(R() * 2)], at = 24 + (k + .15 + R() * .7) / (n * 2) * (L - 48) - l[2] / 2; c.save(); c.translate(at + l[2] / 2, 0); if (R() < .5) c.scale(-1, 1); c.drawImage(I.bough, l[0], l[1], l[2], l[3], -l[2] / 2, l[1] - 2, l[2], l[3]); c.restore(); } return q; });
const rim = (left, h, wide) => once(`r${left}${Math.round(h)}`, () => { const K = 2, w = 134, H = 318, [q, c] = canvas(wide * K, h * K), s = wide * K / w, step = H * s; for (let y = 0, k = 0; y < h * K; y += step, k++) { c.save(); c.translate(0, k % 2 ? y + step : y); c.scale(1, k % 2 ? -1 : 1); c.drawImage(I.side, left ? 0 : 268 - w, 0, w, H, 0, 0, wide * K, step + 1); c.restore(); }
  c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(left ? 0 : wide * K, 0, left ? wide * K : 0, 0); g.addColorStop(0, 'rgba(10,16,48,0)'); g.addColorStop(.7, 'rgba(10,16,48,.12)'); g.addColorStop(1, 'rgba(10,16,48,.72)'); c.fillStyle = g; c.fillRect(0, 0, q.width, q.height); return q; });
const foot = (left) => once('f' + left, () => { const [q, c] = canvas(160, 305); c.drawImage(I.foot, left ? 0 : 216, 0, 160, 305, 0, 0, 160, 305); c.globalCompositeOperation = 'source-atop'; const s = c.createLinearGradient(left ? 60 : 100, 0, left ? 160 : 0, 0); s.addColorStop(0, 'rgba(10,16,48,0)'); s.addColorStop(1, 'rgba(10,16,48,.6)'); c.fillStyle = s; c.fillRect(0, 0, 160, 305); c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, 160, 130); return q; });
const hole = () => once('hole', () => { const [q, c] = canvas(210, 290); c.drawImage(I.hollow, 135, 73, 210, 290, 0, 0, 210, 290); c.globalCompositeOperation = 'destination-in'; c.translate(105, 145); c.scale(1, 1.38); const g0 = c.createRadialGradient(0, 0, 72, 0, 0, 104); g0.addColorStop(0, '#000'); g0.addColorStop(1, 'transparent'); c.fillStyle = g0; c.fillRect(-105, -145, 210, 290); return q; });
const tile = (c, im, x, y, w, h, k) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const W = im.width * k, H = im.height * k; for (let X = Math.floor(x / W) * W; X < x + w; X += W) for (let Y = Math.floor(y / H) * H; Y < y + h; Y += H) { const fx = Math.round(X / W) & 1, fy = Math.round(Y / H) & 1; c.save(); c.translate(X + (fx ? W : 0), Y + (fy ? H : 0)); c.scale(fx ? -1 : 1, fy ? -1 : 1); c.drawImage(im, -.3, -.3, W + .6, H + .6); c.restore(); } c.restore(); };
const lift = (t, up, x) => { let h = 0; for (const w of t.waves) if (w.up === up && w.down) h -= 27 * Math.max(0, 1 - ((x - w.x) / 105) ** 2) * Math.sin(Math.PI * Math.min(1, w.t / .5 * 1.25)); return h; };
const put = (c, n, x, y, d, k, turn = 0) => { const im = I[n], [ax, ay] = A[n]; c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(turn); c.drawImage(im, -ax * k, -ay * k, im.width * k, im.height * k); c.restore(); };
const SIZE = { tayra: .44, ocelot: .45, harpy: .5 };
const who = (c, b, t, up) => { const K = SIZE[b.kind], y = b.y - (b.up > 0 ? lift(t, b.up, b.x) : 0), step = Math.floor(b.x / 14) & 1;
  if (b.mode === 'over') { if (b.kind === 'ocelot') put(c, 'ocelot-tumble', b.x, y + 3, b.d, K * .96); else if (b.kind === 'tayra') put(c, 'tayra-dead_back', b.x, y, b.d, K); else put(c, 'harpy-tumble', b.x, y, b.d, K); return; }
  if (b.stamp >= 0 || b.shows) { put(c, b.kind === 'ocelot' ? 'ocelot-rise' : b.kind === 'tayra' ? 'tayra-alert_a' : 'harpy-stomp2', b.x + b.d * 6, y, b.d, K); return; }
  put(c, b.kind === 'tayra' ? (step ? 'tayra-walk_1' : 'tayra-walk_4') : b.kind === 'ocelot' ? (step ? 'ocelot-walk_0' : 'ocelot-walk_2') : 'harpy-walkB', b.x, y, b.d, K); };
pr.draw = function (c, layer, host) {
  if (layer !== 'world') return; const t = this.tree, r = t.r, v = host.view, w = v.w / v.zoom + 80, h = v.h / v.zoom + 80, x0 = v.x - 40, y0 = v.y - 40, l = r.x, R = r.x + r.w, F = r.floor, S = 62, top = F - 155 * Math.max(...r.boughs.map((b) => b.up));
  const k = Math.max(w / I.far.width, h / I.far.height) * 1.0, W = I.far.width * k; c.drawImage(I.far, x0 - (W - w) * .72, y0, W, I.far.height * k);
  // the tree cut open: its inside dark, its two sides thick, its foot spread
  const lo = Math.min(y0, top - 420); { const wi = r.w + 8, w0 = wi / 3, h0 = w0 * 292 / 218; for (let q = 0; q < 3; q++) for (let n = Math.floor(lo / h0); n * h0 < F; n++) { c.save(); c.translate(l - 4 + (q & 1 ? (q + 1) * w0 : q * w0), (n & 1 ? n + 1 : n) * h0); c.scale(q & 1 ? -1 : 1, n & 1 ? -1 : 1); c.drawImage(I.trunk, -.3, -.4, w0 + .6, h0 + .8); c.restore(); } c.fillStyle = 'rgba(9,14,44,.74)'; c.fillRect(l - 6, lo, r.w + 12, F - lo); }
  for (const left of [true, false]) { const fh = 116; c.save(); c.drawImage(rim(left, F - lo, S), left ? l - S : R, lo, S, F - lo); c.drawImage(foot(left), left ? l - S - 34 : R + S + 34 - 96, F - fh * 1.55 + 4, 96, fh * 1.55); c.restore(); }
  { const nw = r.w + 420, nk = nw / 1700, nh = 606 * nk, y1 = top - 104; for (let n = 0; y1 - n * nh * .3 > lo; n++) { c.save(); c.translate(0, y1 - n * nh * .3); c.scale(n & 1 ? -1 : 1, -1); const X = n & 1 ? -(l - 210) - nw : l - 210; c.drawImage(I.near, 60 + (n % 3) * 380, 0, 1700, 606, X, 0, nw, nh); c.restore(); } }
  // the ground
  tile(c, I.fill, x0, F + 14, w, Math.max(0, y0 + h - F), .5); c.fillStyle = 'rgba(8,12,34,.35)'; c.fillRect(x0, F + 14, w, Math.max(0, y0 + h - F)); for (let X = Math.floor(x0 / 370) * 370; X < x0 + w; X += 370) c.drawImage(I.lip, X, F - 49 * .37, 371, 160 * .37);
  // the hollows, a bed of moss in each; who is in bed lies there
  for (const o of t.hollows) { const m = o.x + o.end * 27; c.save(); c.beginPath(); c.rect(l - S + 3, lo, r.w + 2 * S - 6, F + 4 - lo); c.clip(); c.drawImage(hole(), m - 60, o.y - 122, 120, 158); c.restore();  if (o.full !== null && t.beasts[o.full]?.kind === 'tayra') put(c, 'tayra-dead_curl', m - o.end * 1, o.y - 9, -o.end, .35); c.drawImage(I.moss, m - 29, o.y - 17, 58, 58 * 84 / 190); }
  // the log on its two vines
  if (r.log && t.log.left > 0) { const L = r.log, x = l + L.x, y = F - L.over; for (const q of [-24, 25]) { const a = F - STOREY + 18, z = y - 26; c.save(); c.beginPath(); c.rect(x + q - 8, a, 16, z - a + 8); c.clip(); c.drawImage(I.liana, 0, 120, 71, 160, x + q - 6, a, 12, z - a + 8); c.restore(); } c.drawImage(I.log, x - L.w / 2 - 5, y - 41, L.w + 10, 45); }
  for (const b of r.boughs) { const y = F - b.up * STOREY, a = l + b.x0 - (b.x0 <= .5 ? 9 : 0), z = l + b.x1 + (b.x1 >= r.w - .5 ? 9 : 0), K = .32, im = bough((z - a) / K, Math.round(b.x0 * 3 + b.up * 71)), wv = t.waves.some((q) => q.up === b.up && q.down); if (!wv) c.drawImage(im, a, y - 56 * K, z - a, 198 * K); else for (let X = a; X < z; X += .5) { const u = Math.min(.5, z - X); c.drawImage(im, (X - a) / K, 0, u / K, 198, X, y - 56 * K - lift(t, b.up, X), u + .4, 198 * K); } }
  for (const b of t.beasts) if (b.mode === 'stroll' || b.mode === 'over') who(c, b, t);
};
})();
"""
open(sys.argv[1], 'w').write(JS.replace('%P%', json.dumps(P)).replace('%A%', json.dumps(A))); print(sys.argv[1], sum(map(len, P.values())) // 1024, 'KB')
