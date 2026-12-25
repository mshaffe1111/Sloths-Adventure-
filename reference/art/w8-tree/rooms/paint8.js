// 8-8's rooms painted over the gray toy ($0: pieces.json, from cut8.py). Put into the toy's page after art8.js: PIECES is set there. The animals stay gray (ART: nightTreeArt.ts and tiptoeArt.ts themselves, without their gray rooms).
(async () => { const I = {}; for (const k in PIECES) { I[k] = new Image(); I[k].src = PIECES[k]; await I[k].decode(); }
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

const TAU = Math.PI * 2, S = 62;
// (window.ANIMALS: the three from our own pictures instead of the gray ones: animals.json, from three.py)
const AN = {}; if (window.ANIMALS) for (const k in ANIMALS) { const im = new Image(); im.src = ANIMALS[k].u; await im.decode(); AN[k] = { im, h: ANIMALS[k].h }; }
const WHO = { tayra: 'monkey', ocelot: 'cat', harpy: 'owl' };
const an = (c, n, x, y, d, turn = 0, k = 1) => { const { im, h } = AN[n], q = h * k / (im.height - 12); c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(turn); c.drawImage(im, -im.width / 2 * q, -(im.height - 6) * q, im.width * q, im.height * q); c.restore(); };
function painted(c, b, t, hat) {
  const w = WHO[b.kind], air = b.hop >= 0 || b.up < 0;
  if (b.mode === 'over') { an(c, `${w}-over`, b.x, b.y + 2, b.d, Math.sin(t * 3) * .04); if (hat) { c.save(); c.translate(b.x, b.y); c.scale(b.d, 1); if (w === 'monkey') { c.translate(-34, -17); c.rotate(-1.9); c.scale(.8, .8); } else c.translate(38, -40); ART.cap(c, 0, 0, 11, hat, t, 0); c.restore(); } return; }
  const p = b.stamp >= 0 && b.stamp < .42 ? 'up' : b.reels > 0 || b.hits > 0 ? 'hit' : w === 'owl' && air ? 'hit' : Math.floor(b.x / 15) & 1 ? 'a' : 'b', reel = b.reels > 0 ? Math.sin(t * 13) * .22 * Math.min(1, b.reels * 1.6) : 0; an(c, `${w}-${p}`, b.x, b.y + 1, b.d, reel); if (hat && p !== 'up') ART.cap(c, b.x + b.d * (w === 'monkey' ? 18 : 16), b.y - AN[`${w}-${p}`].h + 5, 11, hat, t);
}
// ---------------------------------------------------------------- what every room has: the night, the trunk cut open, its sides, its foot, the crown of leaves, the earth with the great roots
// (it never moves, and nor does the view: baked once at the screen's own size, one picture a frame. window.NOBAKE: drawn anew every frame)
let baked = null;
function room(c, v, l, wide, F, top, leaves) {
  if (window.NOBAKE) { rawRoom(c, v, l, wide, F, top, leaves); return; }
  const m = c.getTransform(), key = [l, v.x, v.y, v.w, v.h, m.a, m.e, m.f, c.canvas.width, c.canvas.height].map((q) => Math.round(q * 100)).join();
  if (baked?.key !== key) { const [q, d] = canvas(c.canvas.width, c.canvas.height); d.imageSmoothingQuality = 'high'; d.setTransform(m); rawRoom(d, v, l, wide, F, top, leaves); baked = { key, q }; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(baked.q, 0, 0); c.restore();
}
function rawRoom(c, v, l, wide, F, top, leaves) {
  const w = v.w + 80, h = v.h + 80, x0 = v.x - 40, y0 = v.y - 40, R = l + wide, k = Math.max(w * 1.2 / I.far.width, h / I.far.height), W = I.far.width * k, lo = Math.min(y0, top - 420);
  c.drawImage(I.far, x0 - Math.max(0, Math.min(W - w, W * .71 - w * .88)), y0, W, I.far.height * k);
  { const wi = wide + 8, w0 = wi / 3, h0 = w0 * 292 / 218; for (let q = 0; q < 3; q++) for (let n = Math.floor(lo / h0); n * h0 < F; n++) { c.save(); c.translate(l - 4 + (q & 1 ? (q + 1) * w0 : q * w0), (n & 1 ? n + 1 : n) * h0); c.scale(q & 1 ? -1 : 1, n & 1 ? -1 : 1); c.drawImage(I.trunk, -.3, -.4, w0 + .6, h0 + .8); c.restore(); } c.fillStyle = 'rgba(6,10,33,.86)'; c.fillRect(l - 6, lo, wide + 12, F - lo); }
  // the earth: dark, darker further down; the tree's great roots in it, a second row of them behind
  const E = Math.max(0, y0 + h - F); tile(c, I.fill, x0, F + 14, w, E, .5); { const g = c.createLinearGradient(0, F, 0, F + 420); g.addColorStop(0, 'rgba(7,11,32,.62)'); g.addColorStop(.35, 'rgba(5,8,26,.86)'); g.addColorStop(1, 'rgba(3,5,17,.96)'); c.fillStyle = g; c.fillRect(x0, F + 14, w, E); }
  if (E > 90) { const m = l + wide / 2, rw = wide + 2 * S + 150, rh = rw * 269 / 600; c.save(); c.beginPath(); c.rect(x0, F + 16, w, E); c.clip(); c.globalAlpha = .4; for (const e of [-1, 1]) { c.save(); c.translate(m + e * wide * .36, F + 24); c.scale(e * .62, .78); c.drawImage(I.roots, -rw / 2, 0, rw, rh); c.restore(); } c.globalAlpha = 1; c.drawImage(I.roots, m - rw / 2, F - 6, rw, rh * 1.12); c.restore(); }
  for (const left of [true, false]) { const fh = 116; c.drawImage(rim(left, F - lo, S), left ? l - S : R, lo, S, F - lo); c.drawImage(foot(left), left ? l - S - 34 : R + S + 34 - 96, F - fh * 1.55 + 4, 96, fh * 1.55); }
  { const nw = wide + 420, nk = nw / 1700, nh = 606 * nk; for (let n = 0; leaves - n * nh * .3 > lo; n++) { c.save(); c.translate(0, leaves - n * nh * .3); c.scale(n & 1 ? -1 : 1, -1); const X = n & 1 ? -(l - 210) - nw : l - 210; c.drawImage(I.near, 60 + (n % 3) * 380, 0, 1700, 606, X, 0, nw, nh); c.restore(); } }
  for (let X = Math.floor(x0 / 370) * 370; X < x0 + w; X += 370) c.drawImage(I.lip, X, F - 49 * .37, 371, 160 * .37);
}
// a knothole: its dark is `a` wide and `b` high, its foot at y. `lit` 0 to 1: the light is IN it, warm on its moss and on the bark round it
const warmMoss = () => once('wm', () => { const [q, c] = canvas(190, 84); c.drawImage(I.moss, 0, 0); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, 84); g.addColorStop(0, 'rgba(255,222,140,.62)'); g.addColorStop(1, 'rgba(214,120,40,.3)'); c.fillStyle = g; c.fillRect(0, 0, 190, 84); return q; });
function knot(c, m, y, a, b, lit, clip, under = 4) {
  const kx = a / 97, ky = b / 150, x = m - 105 * kx, Y = y - 6 - 219 * ky, mid = Y + 143 * ky; c.save(); c.beginPath(); c.rect(clip[0], y - 400, clip[1] - clip[0], 400 + under); c.clip(); c.drawImage(hole(), x, Y, 210 * kx, 290 * ky);
  if (lit > 0) {
    c.globalAlpha = lit; c.save(); c.beginPath(); c.moveTo(m, mid - b * .54); c.bezierCurveTo(m + a * .62, mid - b * .3, m + a * .56, mid + b * .34, m, mid + b * .53); c.bezierCurveTo(m - a * .56, mid + b * .34, m - a * .62, mid - b * .3, m, mid - b * .54); c.clip();
    const g = c.createRadialGradient(m, y - 4, 2, m, y - 12, b * 1.02); g.addColorStop(0, '#ffe2a0'); g.addColorStop(.22, '#f7b45a'); g.addColorStop(.48, '#b1632b'); g.addColorStop(.78, '#4c2519'); g.addColorStop(1, '#1d1118'); c.fillStyle = g; c.fillRect(m - a, y - b * 1.4, a * 2, b * 1.6); c.restore();
    c.globalCompositeOperation = 'lighter'; c.save(); c.translate(m, mid); c.scale(a / b * 1.05, 1); const h = c.createRadialGradient(0, 0, b * .46, 0, 0, b * 1.12); h.addColorStop(0, 'rgba(255,170,70,0)'); h.addColorStop(.1, 'rgba(255,172,74,.62)'); h.addColorStop(.42, 'rgba(255,146,54,.24)'); h.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = h; c.fillRect(-b * 1.4, -b * 1.2, b * 2.8, b * 2.4); c.restore(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  } c.restore();
}
const moss = (c, m, y, wide, lit) => { const h = wide * 84 / 190; c.drawImage(lit ? warmMoss() : I.moss, m - wide / 2, y - h * .62, wide, h); };
// a shelf from a to z, its top at y; `up(x)`: how far it is thrown up there now
function shelf(c, a, z, y, seed, up, K = .32) { const im = bough((z - a) / K, seed); if (!up) { c.drawImage(im, a, y - 56 * K, z - a, 198 * K); return; } /* (slanted pieces, each joined to the next) */ for (let X = a; X < z; X += 8) { const u = Math.min(8, z - X), y0 = up(X), y1 = up(X + u); if (Math.abs(y0) + Math.abs(y1) < .05 && X > a) { let e = X + u; while (e < z && Math.abs(up(Math.min(z, e + 8))) < .05) e += 8; e = Math.min(e, z); c.drawImage(im, (X - a) / K, 0, (e - X) / K, 198, X, y - 56 * K, e - X + .4, 198 * K); X = e - 8; continue; } c.save(); c.transform(1, -(y1 - y0) / u, 0, 1, X, y - y0); c.drawImage(im, (X - a) / K, 0, u / K, 198, 0, -56 * K, u + .4, 198 * K); c.restore(); } }
const twine = (c, x, y0, y1, w = 12) => { const k = w / 71, seg = 250 * k; c.save(); c.beginPath(); c.rect(x - w, y0, w * 2, y1 - y0); c.clip(); for (let y = y0, n = 0; y < y1; y += seg, n++) { c.save(); c.translate(0, n & 1 ? y + seg : y); c.scale(1, n & 1 ? -1 : 1); c.drawImage(I.liana, 0, 90, 71, 250, x - w / 2, 0, w, seg + .4); c.restore(); } c.restore(); };
// the seven of 8-7 in their nest: middle of its rim at (0, 0). `six`: one place is free; `pup`: how she sits in it
const NEST7 = [['capy1', -38, -3, 36, .1], ['duck1', 0, -9, 34, 0], ['capy2', 38, -3, 35, -.1, 1], ['otter1', -22, 4, 33, .06], ['otter2', 25, 4, 32, -.06, 1], ['duck2', 46, 7, 25, -.1, 1]];
function nest7(c, time, roll, pup, front) {
  const k = .345; c.drawImage(I.nest, -156 * k, -30, 312 * k, 187 * k); NEST7.forEach(([n, x, y, h, a, f], i) => { const im = I[n], q = roll(i), w = im.width * h / im.height; c.save(); c.translate(x * .8 + q * 7, y + Math.sin(time * 1.7 + i) * .7); c.rotate(a + q * .12); c.scale(f ? -1 : 1, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); });
  if (pup) pup(); c.drawImage(I.nestF, -156 * k, -30, 312 * k, 187 * k); if (front) front();
}
// the smallest, the pangolin pup, `L` long, its feet at (0, 0), looking right
const pupAt = (c, x, y, L, f, turn = 0) => { const k = L / I.pup.width; c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(turn); c.drawImage(I.pup, -L / 2, -I.pup.height * k, L, I.pup.height * k); c.restore(); };
window.PUP8 = pupAt;
// her friend's nightcap on her small head
const small = (c, x, y, time) => { c.save(); c.translate(x, y); c.scale(.55, .55); ART.cap(c, 0, 0, 11, ART.GREEN, time * .3, .35); c.restore(); };
// ---------------------------------------------------------------- a tree
const e = window.__toy.engine(), T0 = e.pieces.find((q) => q.kind === 'nightTree'), pr = Object.getPrototypeOf(T0), gray = pr.draw;
function tree(c, t, host) {
  const r = t.r, l = r.x, R = l + r.w, F = r.floor, top = F - 155 * Math.max(...r.boughs.map((b) => b.up)), lift = (up) => (t.waves.some((q) => q.up === up) ? (x) => ART.boughLift(t, up, x) : null), clip = [l - S + 3, R + S - 3];
  room(c, host.view, l, r.w, F, top, top - (r.nest ? 128 : 104));
  t.hollows.forEach((o, i) => { const m = o.x + o.end * 27, his = t.calm >= 0 && o.full === null, lit = his ? 1 : Math.min(1, o.glow * 3); knot(c, m, o.y, 55, 80, lit, clip); const who = o.full !== null && o.full >= 0 ? t.beasts[o.full] : null;
    if (window.ANIMALS && who) { const pal = t.beasts[who.twin], two = pal?.mode === 'bed' && t.hollows[pal.hollow] === o, hat = ART.capOf(t, o.full), br = Math.sin(host.t * 1.9 + i) * .02; if (two) { an(c, `${WHO[pal.kind]}-bed`, m + o.end * 9, o.y - 20, -o.end, 0, .82); if (hat) ART.cap(c, m + o.end * 9, o.y - 58, 9, hat, host.t * .3); } an(c, `${WHO[who.kind]}-bed`, m - o.end * 2, o.y - 3, -o.end, 0, 1 + br); if (hat) ART.cap(c, m - o.end * 2, o.y - 48, 11, hat, host.t * .3); }
    else { c.save(); ART.hollow(c, t, o, i, host.t, false, false); c.restore(); } moss(c, m, o.y + (o.full === null ? 0 : 5), 58, lit > .5); });
  // the log hangs a hand lower than its shelf, both ends to be seen; split, its halves swing on their lianas
  if (r.log) { const L = r.log, x = l + L.x, y = F - L.over + 5, W = L.w + 4, H = 31, u = F - 155 + 14; if (t.log.left > 0) { const j = t.log.t >= 0 && t.log.t < .5 ? Math.sin(t.log.t * 40) * 5 * (1 - t.log.t * 2) : 0; for (const q of [-23, 24]) twine(c, x + q, u, y - H - j + 6, 10); c.drawImage(I.log, x - W / 2, y - H - j, W, H); for (const q of [-23, 24]) twine(c, x + q, y - H - j - 3, y - j + 2, 10); }
    else for (const s of [-1, 1]) { const a = -s * (.92 + .1 * Math.sin(host.t * 2 + s)) * Math.min(1, t.log.t * 4), px = x + s * 23; twine(c, px, u, F - 155 + 34, 10); c.save(); c.translate(px, F - 155 + 32); c.rotate(-a); c.drawImage(s < 0 ? I.logL : I.logR, s < 0 ? -35 : -10, 0, 45, 31); c.restore(); twine(c, px, F - 155 + 30, F - 155 + 40, 10); } }
  for (const b of r.boughs) shelf(c, l + b.x0 - (b.x0 <= .5 ? 9 : 0), l + b.x1 + (b.x1 >= r.w - .5 ? 9 : 0), F - b.up * 155, Math.round(b.x0 * 3 + b.up * 71), lift(b.up));
  if (r.light && !window.ANIMALS) t.hollows.forEach((o, i) => { if (o.full !== null && o.up > 0 && t.hears(o.up, o.x).includes(o)) ART.tailUnder(c, t, o, i, host.t, false); });
  for (const b of t.beasts) if (b.mode === 'stroll' || b.mode === 'over') { const y = b.y; if (b.up > 0) b.y = y - ART.boughLift(t, b.up, b.x); (window.ANIMALS ? painted(c, b, host.t, ART.capOf(t, t.beasts.indexOf(b))) : ART.beast(c, b, host.t, t.set, ART.capOf(t, t.beasts.indexOf(b)))); b.y = y; }
  if (t.nest) { const n = t.nest, at = n.at, w = t.worn, time = host.t; if (n.shines && t.beasts.some((b) => b.wings && b.mode === 'stroll')) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(at.x, at.y, 10, at.x, at.y, 118); g.addColorStop(0, 'rgba(255,190,96,.5)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(at.x - 120, at.y - 120, 240, 240); c.restore(); }
    c.save(); c.translate(at.x, at.y); c.rotate(-n.th); twine(c, 0, -230, -48, 11); for (const s of [-1, 1]) { c.save(); c.translate(0, -50); c.rotate(-s * .78); twine(c, 0, 0, 62, 8); c.restore(); }
    const roll = (k) => Math.max(-1, Math.min(1, n.th * 3.4 - n.om * .09 * (1 + k * .25) + n.leans * 1.15)); nest7(c, time, roll, () => { const q = roll(5) * 8; if (w?.feather) ART.feather(c, 9 + q, -4, .35); pupAt(c, q, 13, 50, 1); if (w?.cap) small(c, 13 + q, -9, time); }, () => { if (w?.leaf) ART.leaf(c, 0, 20, .05, .9); }); c.restore(); }
}
// ---------------------------------------------------------------- the three doors
window.NEST8 = function (c, t, time) { const r = t.row, n = r.doors.length, ty = (k) => r.y - k * 178, nx = t.nestX, ny = ty(n - 1) - 40, inn = t.babe === 'nest', sway = inn ? Math.sin(t.since * 3.3) * .12 * Math.exp(-t.since / 2.2) : 0; c.save(); c.translate(nx, ny); c.rotate(-sway); twine(c, 0, ty(n) + 20 - ny, -48, 11); for (const s of [-1, 1]) { c.save(); c.translate(0, -50); c.rotate(-s * .78); twine(c, 0, 0, 62, 8); c.restore(); }
  const w = t.worn; nest7(c, time, () => 0, inn ? () => { const d = -20 * Math.max(0, 1 - t.since * 3); if (w.feather) ART.feather(c, 9, -4 + d, .35); pupAt(c, 0, 13 + d, 50, 1); if (w.cap) small(c, 13, -9 + d, time); } : null, inn && w.leaf ? () => ART.leaf(c, 0, 20, .05, .9) : null); c.restore(); };
function doors(c, q, host) {
  const t = q.run, r = t.row, a = r.x0, b = r.x1, n = r.doors.length, ty = (k) => r.y - k * 178, dir = (k) => (k % 2 ? -1 : 1), tx = (k, at) => (dir(k) > 0 ? a + at : b - at), clip = [a - S + 3, b + S - 3];
  room(c, host.view, a, b - a, r.y, ty(n), ty(n) + 2);
  for (let k = 0; k < n; k++) { if (k < n - 1 || t.on) knot(c, tx(k, b - a - 34), ty(k), 58, 92, t.open(k) && t.at <= k ? 1 : 0, clip); if (k) knot(c, tx(k, 34), ty(k), 58, 92, 0, clip); }
  r.doors.forEach((d, k) => { if (d.over) knot(c, t.doorX(k), ty(k) - 84, 84, 74, 0, clip, 60); else knot(c, t.doorX(k), ty(k), 88, 124, 0, clip); });
  for (let k = 1; k <= n; k++) shelf(c, a - 9, b + 9, ty(k), 40 + k * 13);
  ART.tipRest(c, t, host.view, host.t, host.player); r.doors.forEach((d, k) => { if (!d.over) moss(c, t.doorX(k), ty(k) + 6, 92, false); });
}
pr.draw = function (c, layer, host) { if (layer !== 'world') { if (this.doors) ART.drawTipFront(c, this.doors.run, host.t, host.player); else gray.call(this, c, layer, host); return; } if (this.doors) doors(c, this.doors, host); else tree(c, this.tree, host); };
window.PAINTED = true;
})();
