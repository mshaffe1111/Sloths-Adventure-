"""8-8's MIDDLE TREE with paint we own ($0, nothing made): writes a script that is put into the gray toy's page and paints the tree and the night over the gray ones, at the size and the place the toy gives
them. The animals stay gray: nightTreeArt.ts draws them itself, over the paint. Nothing in the game or in the toy changes. The tree is cut as in paint.py (tree one, 12-24).
  python3 middle.py <art.js, from middle-art.mjs> <out.js>   (from the repo's root)"""
import base64, io, json, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
def url(im): b = io.BytesIO(); im.save(b, 'WEBP', quality=92); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def cut(path, x, y, w, h): return Image.open(f'src/assets/{path}').convert('RGBA').crop((x, y, x + w, y + h))
P = {}
def whole(im):
    """the leaves alone: the moths that fly by themselves over them go"""
    m = im.getchannel('A').point(lambda v: 255 if v > 40 else 0); ImageDraw.floodfill(m, (im.width // 2, im.height - 2), 128); keep = m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5)); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), keep))
    # (and the two that sit on them and glow: a patch of the same leaf over each. No glowing leaves in World 8)
    for (x, y), (u, v), n in (((1368, 402), (1262, 372), 40), ((244, 508), (150, 462), 44)):
        spot = Image.new('L', (2 * n, 2 * n), 0); ImageDraw.Draw(spot).ellipse((7, 7, 2 * n - 7, 2 * n - 7), fill=255); q.paste(q.crop((u - n, v - n, u + n, v + n)), (x - n, y - n), spot.filter(ImageFilter.GaussianBlur(4)))
    return q
def soft(im):
    """a tuft of moss out of the long strip: its ends round, its foot gone into the bark"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((4, -50, im.width - 4, im.height - 4), fill=255); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), m.filter(ImageFilter.GaussianBlur(4)))); return q
def sawn():
    """World 2's short log, its sawn end at both ends: the half with the rings, and the same turned round"""
    q = cut('props/w2-props.webp', 158, 2035 + 25, 142, 106); m = Image.new('RGBA', (284, 106)); m.alpha_composite(q, (142, 0)); m.alpha_composite(q.transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
    bark = night(m, (190, 200, 250)); ends = Image.new('L', m.size, 0); d = ImageDraw.Draw(ends); d.rectangle((0, 0, 27, 106), fill=255); d.rectangle((257, 0, 284, 106), fill=255); q = ImageChops.screen(m.convert('RGB'), Image.new('RGB', m.size, (40, 44, 60))).convert('RGBA'); q.putalpha(m.getchannel('A')); return Image.composite(q, bark, ends)
def moonlit(im, top, deep):
    """moonlight along its top edge, `deep` px down into the bark, and its underside in the shade: it stands out from the trunk behind"""
    a = im.getchannel('A'); up = Image.new('L', im.size, 0); d = ImageDraw.Draw(up)
    for y in range(top - 6, top + deep): d.line((0, y, im.width, y), fill=int(235 * (1 - max(0, y - top) / deep) ** 1.2))
    im = ImageChops.screen(im.convert('RGB'), Image.new('RGB', im.size, (34, 36, 44))).convert('RGBA'); lit = Image.composite(ImageChops.screen(im.convert('RGB'), Image.new('RGB', im.size, (176, 190, 216))), im.convert('RGB'), up); low = Image.new('L', im.size, 0); d = ImageDraw.Draw(low)
    for y in range(top + 45, top + 100): d.line((0, y, im.width, y), fill=int(120 * min(1, (y - top - 45) / 45)))
    lit = Image.composite(ImageChops.multiply(lit, Image.new('RGB', im.size, (120, 122, 176))), lit, low).convert('RGBA'); lit.putalpha(a); return lit
night = lambda im, c: (lambda m: (m.putalpha(im.getchannel('A')), m)[1])(ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, c)).convert('RGBA'))
P |= {'far': url(Image.open('src/assets/backdrops/w8night-far.webp')), 'near': url(whole(Image.open('src/assets/backdrops/w8night-near.webp').convert('RGBA').crop((0, 1130, 2850, 1736)))), 'side': url(cut('kits/w8.webp', 196, 6, 268, 318)), 'foot': url(cut('kits/w8.webp', 140, 300, 376, 305)),
  'bough': url(moonlit(cut('kits/w8.webp', 851, 617, 578, 198), 53, 46)), 'trunk': url(cut('kits/w8.webp', 1742, 0, 218, 292)), 'fill': url(cut('ground/w8.webp', 0, 0, 1024, 1024)), 'lip': url(cut('ground/w8.webp', 0, 2048, 1024, 160)), 'hollow': url(night(cut('w6to10/props-made/w8c.webp', 0, 484, 395, 481), (150, 178, 255))),
  'log': url(sawn()), 'liana': url(cut('w6to10/props/props.webp', 1002, 0, 71, 420)), 'moss': url(soft(cut('kits/w8.webp', 1111, 868, 190, 84)))}
JS = r"""
%ART%
(async () => { const P = %P%, I = {}; for (const k in P) { I[k] = new Image(); I[k].src = P[k]; await I[k].decode(); }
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
const lift = (t, up, x) => ART.boughLift(t, up, x);
pr.draw = function (c, layer, host) {
  if (layer !== 'world') return; const t = this.tree, r = t.r, v = host.view, w = v.w + 80, h = v.h + 80, x0 = v.x - 40, y0 = v.y - 40, l = r.x, R = r.x + r.w, F = r.floor, S = 62, top = F - 155 * Math.max(...r.boughs.map((b) => b.up));
  const k = Math.max(w * 1.2 / I.far.width, h / I.far.height), W = I.far.width * k; c.drawImage(I.far, x0 - Math.max(0, Math.min(W - w, W * .71 - w * .88)), y0, W, I.far.height * k);
  // the tree cut open: its inside dark, its two sides thick, its foot spread
  const lo = Math.min(y0, top - 420); { const wi = r.w + 8, w0 = wi / 3, h0 = w0 * 292 / 218; for (let q = 0; q < 3; q++) for (let n = Math.floor(lo / h0); n * h0 < F; n++) { c.save(); c.translate(l - 4 + (q & 1 ? (q + 1) * w0 : q * w0), (n & 1 ? n + 1 : n) * h0); c.scale(q & 1 ? -1 : 1, n & 1 ? -1 : 1); c.drawImage(I.trunk, -.3, -.4, w0 + .6, h0 + .8); c.restore(); } c.fillStyle = 'rgba(6,10,33,.86)'; c.fillRect(l - 6, lo, r.w + 12, F - lo); }
  for (const left of [true, false]) { const fh = 116; c.save(); c.drawImage(rim(left, F - lo, S), left ? l - S : R, lo, S, F - lo); c.drawImage(foot(left), left ? l - S - 34 : R + S + 34 - 96, F - fh * 1.55 + 4, 96, fh * 1.55); c.restore(); }
  { const nw = r.w + 420, nk = nw / 1700, nh = 606 * nk, y1 = top - 104; for (let n = 0; y1 - n * nh * .3 > lo; n++) { c.save(); c.translate(0, y1 - n * nh * .3); c.scale(n & 1 ? -1 : 1, -1); const X = n & 1 ? -(l - 210) - nw : l - 210; c.drawImage(I.near, 60 + (n % 3) * 380, 0, 1700, 606, X, 0, nw, nh); c.restore(); } }
  // the ground
  tile(c, I.fill, x0, F + 14, w, Math.max(0, y0 + h - F), .5); c.fillStyle = 'rgba(8,12,34,.35)'; c.fillRect(x0, F + 14, w, Math.max(0, y0 + h - F)); for (let X = Math.floor(x0 / 370) * 370; X < x0 + w; X += 370) c.drawImage(I.lip, X, F - 49 * .37, 371, 160 * .37);
  // the hollows: knotholes in the bark, a bed of moss in each; gold round the ones with room, as the toy has them; who is in bed is gray
  t.hollows.forEach((o, i) => { const m = o.x + o.end * 27; c.save(); c.beginPath(); c.rect(l - S + 3, lo, r.w + 2 * S - 6, F + 4 - lo); c.clip(); c.drawImage(hole(), m - 60, o.y - 122, 120, 158); if (o.glow > 0) { c.shadowColor = '#ffd479'; c.shadowBlur = 26; c.strokeStyle = '#ffe3a0'; c.lineWidth = 6; c.beginPath(); c.ellipse(m, o.y - 41, 31, 47, 0, 0, 7); c.stroke(); c.stroke(); c.shadowBlur = 0; } c.restore(); c.save(); ART.hollow(c, t, o, i, host.t, false, false); c.restore(); if (o.full === null) c.drawImage(I.moss, m - 29, o.y - 17, 58, 58 * 84 / 190); else { c.save(); c.globalAlpha = 1; c.drawImage(I.moss, m - 29, o.y - 11, 58, 58 * 84 / 190); c.restore(); } });
  // the log in its two lianas
  if (r.log && t.log.left > 0) { const L = r.log, x = l + L.x, y = F - L.over; c.drawImage(I.log, x - L.w / 2 - 3, y - 37, L.w + 6, 40); for (const q of [-22, 23]) { c.save(); c.beginPath(); c.rect(x + q - 7, y - 60, 14, 64); c.clip(); c.drawImage(I.liana, 0, 120, 71, 190, x + q - 6.5, y - 60, 13, 64); c.restore(); } }
  for (const b of r.boughs) { const y = F - b.up * STOREY, a = l + b.x0 - (b.x0 <= .5 ? 9 : 0), z = l + b.x1 + (b.x1 >= r.w - .5 ? 9 : 0), K = .32, im = bough((z - a) / K, Math.round(b.x0 * 3 + b.up * 71)), wv = t.waves.some((q) => q.up === b.up && q.down); if (!wv) c.drawImage(im, a, y - 56 * K, z - a, 198 * K); else for (let X = a; X < z; X += .5) { const u = Math.min(.5, z - X); c.drawImage(im, (X - a) / K, 0, u / K, 198, X, y - 56 * K - lift(t, b.up, X), u + .4, 198 * K); } }
  // they: gray, as the toy draws them
  if (r.light) t.hollows.forEach((o, i) => { if (o.full !== null && o.up > 0 && t.hears(o.up, o.x).includes(o)) ART.tailUnder(c, t, o, i, host.t, false); });
  for (const b of t.beasts) if (b.mode === 'stroll' || b.mode === 'over') { const y = b.y; if (b.up > 0) b.y = y - lift(t, b.up, b.x); ART.beast(c, b, host.t, t.set, ART.capOf(t, t.beasts.indexOf(b))); b.y = y; }
};
})();
"""
open(sys.argv[2], 'w').write(JS.replace('%ART%', open(sys.argv[1]).read()).replace('%P%', json.dumps(P))); print(sys.argv[2], sum(map(len, P.values())) // 1024, 'KB')
