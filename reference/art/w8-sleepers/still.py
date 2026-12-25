"""One still of 8-7 with pictures we own ($0): writes a script that is put into the gray toy's page (tools/testlink/sleepplay.mjs --with <file>) and draws the night of World 8,
its boughs, trunk and ground, and the little ones of lids.py in place of the gray ones, at the size and the place the toy gives them. Nothing in the game or in the toy changes.
Still gray in it: Pokey as the bridge, Dot, the pegs' shape.   python3 still.py <folder lids.py wrote> <out.js>"""
import base64, io, json, sys
from PIL import Image
who, out = sys.argv[1:3]
def url(im):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=92); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def cut(path, x, y, w, h): return Image.open(f'src/assets/{path}').convert('RGBA').crop((x, y, x + w, y + h))
P = {f'{n}-{f}': url(Image.open(f'{who}/{n}-{f}.png')) for n in ('duck-1', 'duck-2', 'otter-1', 'otter-2', 'capy-1', 'capy-2', 'pup') for f in 'AB'}
P |= {'far': url(Image.open('src/assets/backdrops/w8night-far.webp')), 'bough': url(cut('kits/w8.webp', 851, 617, 578, 198)), 'trunk': url(cut('kits/w8.webp', 1742, 0, 218, 292)), 'fill': url(cut('ground/w8.webp', 0, 0, 1024, 1024)),
      'lip': url(cut('ground/w8.webp', 0, 2048, 1024, 160)), 'nest': url(cut('w6to10/props-made/w8c.webp', 962, 0, 312, 377)), 'hollow': url(cut('w6to10/props-made/w8c.webp', 0, 484, 395, 481))}
JS = r"""
(async () => { const P = %s, I = {}; for (const k in P) { I[k] = new Image(); I[k].src = P[k]; await I[k].decode(); }
const NAME = ['duck-1', 'otter-1', 'pup', 'capy-1', 'duck-2', 'otter-2', 'capy-2'], BIG = 1.25, PAD = 60, FOOT = { duck: 249, otter: 262, capy: 254, pup: 114 };
const e = window.__toy.engine(), S = e.pieces.find((q) => q.kind === 'sleepwalk'), Gr = e.pieces.find((q) => q.kind === 'gray'), s = Object.getPrototypeOf(S), g = Object.getPrototypeOf(Gr);
const tile = (c, im, x, y, w, h, k) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const W = im.width * k, H = im.height * k; for (let X = Math.floor(x / W) * W; X < x + w; X += W) for (let Y = Math.floor(y / H) * H; Y < y + h; Y += H) c.drawImage(im, X, Y, W + .5, H + .5); c.restore(); };
g.draw = function (c, _l, host) {
  const v = host.view, w = v.w / v.zoom + 80, h = v.h / v.zoom + 80, x0 = v.x - 40, y0 = v.y - 40, k = Math.max(w / I.far.width, h / I.far.height), W = I.far.width * k; c.drawImage(I.far, x0 - (W - w) * .62, y0, W, I.far.height * k);
  const row = S.root.ground?.up ?? S.root, T = row.tree, plats = host.platforms.filter((q) => !q.broken && q.x < x0 + w && q.x + q.width > x0 && q.y < y0 + h), foot = Math.max(...host.platforms.filter((q) => q.height > 200 && q.width > 300).map((q) => q.y), -1e9);
  if (T) { const top = row.nest.y - 330; c.save(); tile(c, I.trunk, T.x0, top, T.x1 - T.x0, (foot > 0 ? foot + 700 : row.nest.y + 2100) - top, 1.1); c.fillStyle = 'rgba(10,16,48,.68)'; c.fillRect(T.x0, top, T.x1 - T.x0, 3000); c.restore(); }
  for (const q of plats) {
    if (q.height > 200 && q.width > 60) { tile(c, I.fill, q.x, q.y + 14, q.width, Math.min(q.height, y0 + h - q.y), .5); c.fillStyle = 'rgba(8,12,34,.35)'; c.fillRect(q.x, q.y + 14, q.width, q.height); c.save(); c.beginPath(); c.rect(q.x, q.y - 30, q.width, 90); c.clip(); for (let X = q.x; X < q.x + q.width; X += 370) c.drawImage(I.lip, X, q.y - 49 * .37, 371, 160 * .37); c.restore(); }
    else if (q.height > q.width) tile(c, I.trunk, q.x - 5, q.y, q.width + 10, q.height, .22);
    else { const K = .3, y = q.y - 55 * K, H = 198 * K, end = Math.min(70, q.width / 2 / K); c.save(); c.beginPath(); c.rect(q.x - 3, y, q.width + 6, H); c.clip(); for (let X = q.x + end * K; X < q.x + q.width - end * K; X += 430 * K) { const W = Math.min(430, (q.x + q.width - end * K - X) / K); c.drawImage(I.bough, 80, 0, W, 198, X - .4, y, W * K + .8, H); } c.drawImage(I.bough, 0, 0, end, 198, q.x - 2, y, end * K + 2, H); c.drawImage(I.bough, 578 - end, 0, end, 198, q.x + q.width - end * K, y, end * K + 2, H); c.restore(); }
  }
  for (const q of this.vines) { c.strokeStyle = '#3f7a5a'; c.lineWidth = 6; c.beginPath(); c.moveTo(q.x, q.topY); c.lineTo(q.x, q.bottomY); c.stroke(); c.fillStyle = '#5da878'; for (let y = q.topY + 14, d = 1; y < q.bottomY - 6; y += 34, d = -d) { c.beginPath(); c.ellipse(q.x + d * 12, y, 11, 5, d * -.4, 0, 7); c.fill(); } }
  for (const d of row.dens) if (!row.meets?.includes(d.y)) c.drawImage(I.hollow, 135, 80, 210, 260, d.x - 44, d.y - 96, 88, 104);
  const N = row.nest; c.drawImage(I.nest, N.x - 62, N.y + 8 - 377 * .4, 124, 377 * .4);
};
const draw = s.draw; s.draw = function (c, layer, host) { const fill = c.fill, stroke = c.stroke; c.fill = function (...a) { const f = this.fillStyle; if (f === '#3a3a42') return; if (f === '#8a7358') this.fillStyle = '#e8c48c'; fill.apply(this, a); this.fillStyle = f; }; c.stroke = function (...a) { if (this.strokeStyle === '#6b5a48') return; stroke.apply(this, a); }; try { draw.call(this, c, layer, host); } finally { delete c.fill; delete c.stroke; } };
const pic = (n, f) => { const kind = n.split('-')[0], im = I[`${n}-${f}`], k = (kind === 'pup' ? 47 / 210 : kind === 'duck' ? 45 / 249 : 46 / 254); return { im, k, foot: (PAD + FOOT[kind]) * k, mid: im.width / 2 * k }; };
s.little = function (c, w, i, t) {
  const L = w.how === 'climbs' ? this.run.row.ladders?.[w.ladder] ?? this.tree?.run.row.ladders?.[w.ladder] : undefined, off = this.beside_.get(w) ?? 0, to = L && w.den >= 0 ? (L.dir ? 0 : w.den ? 25 : -25) + (this.place(w) %% 2 ? 11 : -11) : 0, now = off + Math.max(-1.6, Math.min(1.6, to - off)); this.beside_.set(w, now);
  const moves = w.how === 'walks' && !w.turn && !w.teeters && !w.nap, q = pic(NAME[i %% 7], moves && Math.sin(w.way / 5.5 + i) > 0 ? 'A' : 'B'), up = moves ? Math.abs(Math.sin(w.way / 5.5 + i)) * 3 : 0, sits = w.how === 'sits' && w.t > .4;
  c.save(); c.translate(w.x + now, w.y - up); if (this.asleep?.dozer === w) { c.translate(0, -8); c.rotate(w.dir * 1.45 * Math.min(1, this.asleep.dozing / .45)); }
  if (w.turn > 0) { const k = .7 + Math.exp(-w.turn * 6) * Math.cos(w.turn * 22) * .2; c.scale(k, 1.12); } if (w.teeters) c.rotate(Math.sin(t * 15) * .1 + w.dir * .1); if (sits) c.scale(1.05, .86); c.scale(w.dir, 1); c.rotate(moves ? .06 : 0); c.drawImage(q.im, -q.mid, -q.foot, q.im.width * q.k, q.im.height * q.k); c.restore();
};
s.head = function (c, x, y, i, dir) { const q = pic(NAME[i %% 7], 'B'), h = NAME[i %% 7] === 'pup' ? q.im.height : PAD + 105; c.save(); c.translate(x, y); c.scale(dir < 0 ? -1 : 1, 1); c.drawImage(q.im, 0, 0, q.im.width, h, -q.mid, -q.k * h + 13, q.im.width * q.k, h * q.k); c.restore(); };
})();
"""
open(out, 'w').write(JS.replace('%%', '%').replace('%s', json.dumps(P), 1)); print(out, sum(map(len, P.values())) // 1024, 'KB')
