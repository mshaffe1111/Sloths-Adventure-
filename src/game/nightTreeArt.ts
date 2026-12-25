/**
 * nightTreeArt — the look of the tree that won't go to bed (nightTree.ts, ENG-W6LIGHTS): NAMED STAND-INS, code-drawn in gray, till their paint. Night all round; the tree cut open, dark inside; its
 * two sides thick with bark, a hollow in them at the ends of the boughs; the boughs the lightest thing after the animals, so a child sees what to bump. A hollow says what it is from afar: dark and
 * empty, a pillow in it; two eyes, somebody is coming; or somebody asleep under a leaf, and it is shut.
 */
import { NEST } from './cradle.ts';
import type { Pretender } from './pretender.ts';
import { drawSleepingPokey } from './sleepingPokey.ts';
import { BEASTS, boughY, HIS, topOf, TREE, type Beast, type Hollow, type NightTree } from './nightTree.ts';

export const G = { night: '#23252f', star: '#6d7080', moon: '#8d90a0', leaf: '#2d303c', leaf2: '#343846', inside: '#31333f', grain: '#3a3c49', bark: '#555866', bark2: '#626574', barkDark: '#434552', hole: '#14151b', rim: '#7d8090',
  bough: '#a9acb9', boughTop: '#c9ccd6', boughUnder: '#6b6e7d', ground: '#3f424e', groundTop: '#7d8090', edge: '#17181f', eye: '#fff3c4', cream: '#eceef4', blanket: '#7f8a86', blanket2: '#96a19d', log: '#9b9eac', logEnd: '#d5d8e1', root: '#4b4e5b' } as const;
export const FUR: Readonly<Record<Beast['kind'], { body: string; pale: string; dark: string }>> = { tayra: { body: '#9a9dac', pale: '#eceef4', dark: '#5d6070' }, ocelot: { body: '#c3c6d1', pale: '#f0f1f6', dark: '#4a4c5a' }, harpy: { body: '#a6a9b7', pale: '#f0f1f6', dark: '#5d6070' } };
const TAU = Math.PI * 2;
/** the hanging log: bark and sawn wood, gray like all else but a little warm */
const LOG = { bark: '#8d857f', dark: '#4a4542', wood: '#d9cfc0', ring: '#9a8c7a', vine: '#6f8278' } as const;
export type C = CanvasRenderingContext2D;
export const oval = (c: C, x: number, y: number, a: number, b: number, f: string, turn = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), turn, 0, TAU); c.fill(); };
export const line = (c: C, pts: ReadonlyArray<readonly [number, number]>, w: number, s: string) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };

/** how far up the bough of storey `up` is thrown at x now: it jumps where his head hit it, and the jump runs out along it */
export function boughLift(t: NightTree, up: number, x: number): number {
  let h = 0;
  for (const w of t.waves) if (w.up === up && !w.down) { const u = w.t / TREE.wave, d = Math.abs(x - w.x), run = d / 260; if (u > run) h = Math.max(h, 15 * Math.max(0, 1 - d / 190) * Math.sin(Math.PI * Math.min(1, (u - run) * 1.7))); }
  // (she has stamped on it: it bends down, on his head)
  for (const w of t.waves) if (w.up === up && w.down) h -= 27 * Math.max(0, 1 - ((x - w.x) / 105) ** 2) * Math.sin(Math.PI * Math.min(1, w.t / TREE.wave * 1.25));
  return h;
}

/** a z going up, `u` 0..1 */
export function zed(c: C, x: number, y: number, s: number, u: number) {
  c.globalAlpha = Math.max(0, Math.min(1, u * 5, (1 - u) * 2.2)); const q = s * (0.7 + 0.6 * u), X = x + Math.sin(u * 5) * 6 + u * 10, Y = y - u * 46;
  line(c, [[X - q, Y - q], [X + q, Y - q], [X - q, Y + q], [X + q, Y + q]], 3.4, G.cream); c.globalAlpha = 1;
}
/** both eyes at (x, y), `gap` apart: wide open, half, shut, or cross */
export function eyes(c: C, x: number, y: number, gap: number, r: number, open: number, look: number, cross = false) {
  for (const s of [-1, 1]) {
    const X = x + s * gap / 2;
    if (open < 0.15) { line(c, [[X - r, y], [X, y + r * 0.6], [X + r, y]], 2.4, G.edge); continue; }
    oval(c, X, y, r + 1.4, (r + 1.4) * open, G.edge); oval(c, X, y, r, r * open, G.eye); oval(c, X + look * r * 0.4, y, r * 0.42, r * 0.55 * open, G.edge);
    if (cross) line(c, [[X - r * 1.2 * s, y - r * 0.5], [X + r * 1.2 * s, y - r * 1.5]].map(([a, b]) => [a, b] as const), 3, G.edge);
  }
}

/** two friends wear one kind of nightcap, each two their own: that is how he sees they are friends */
export const GREEN = ['#58b39b', '#ffe9c9'] as const;
const CAPS = [['#d9604a', '#ffe9c9'], GREEN] as const;
export const capOf = (t: NightTree, i: number): readonly [string, string] | undefined => { const b = t.beasts[i]; if (!b || b.twin < 0) return undefined; const first = Math.min(i, b.twin); return CAPS[t.beasts.filter((q, k) => k < first && q.twin > k).length % CAPS.length]; };
/** a nightcap on a head whose top is at (x, y), `w` half as wide as that head, its tip hanging back and swinging */
export function cap(c: C, x: number, y: number, w: number, [f, band]: readonly [string, string], t: number, turn = 0) {
  c.save(); c.translate(x, y); c.rotate(turn); const s = Math.sin(t * 5) * 2.5;
  c.fillStyle = G.edge; c.beginPath(); c.moveTo(-w - 2, 4); c.quadraticCurveTo(-w + 1, -23, 3, -23); c.quadraticCurveTo(w + 2, -20, w + 2, 4); c.fill();
  line(c, [[-w * 0.3, -17], [-w - 8, -14 + s], [-w - 13, -3 + s]], 10, G.edge); line(c, [[-w * 0.3, -17], [-w - 8, -14 + s], [-w - 13, -3 + s]], 6.5, f);
  c.fillStyle = f; c.beginPath(); c.moveTo(-w, 3); c.quadraticCurveTo(-w + 3, -21, 3, -21); c.quadraticCurveTo(w, -18, w, 3); c.fill();
  oval(c, -w - 14, 1 + s, 6.4, 6.4, G.edge); oval(c, -w - 14, 1 + s, 4.8, 4.8, band); line(c, [[-w, 3], [w, 3]], 7.5, band); c.restore();
}

/** a fat star, going round a head that has had one: to be seen at phone size */
export function star(c: C, x: number, y: number, r: number, turn: number) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = turn + k * Math.PI / 5, q = k % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = G.edge; c.lineWidth = 4; c.stroke(); c.fillStyle = '#ffe28a'; c.fill(); }
/** one of them, its feet at (0, 0), going right. `leg` its step, `k` how it feels */
function beast(c: C, b: Beast, t: number, set: 'normal' | 'easy', hat?: readonly [string, string], sly?: Pretender | null) {
  const f = FUR[b.kind], over = b.mode === 'over', calls = b.becks > 0.8 ? Math.sin(Math.PI * Math.min(1, (b.becks - 0.8) / 0.9)) : 0, walk = Math.sin(t * (b.climb ? 26 : 6 + b.quick * 3 + b.times * 3)) * (b.climb ? 1.4 : b.up >= 0 && b.mode === 'stroll' && b.yawn < 0 && b.sits <= 0 ? 1 : 0), cross = b.hits > 0 || b.times > 0 || (b.start >= 0 && !over), yawn = calls || (sly && sly.yawn >= 0 ? Math.sin(Math.PI * Math.min(1, sly.yawn)) : 0) || (b.yawn >= 0 ? Math.sin(Math.PI * Math.min(1, b.yawn / 0.8)) : 0);
  // (she looks at the nest: her head goes with it, and her lids come down)
  const peer = b.peer > 0 && b.up >= 0 && b.hop < 0 && !over ? Math.min(1, (TREE.peers - b.peer) * 9 + 0.1, b.peer * 8) : !over && b.up >= 0 && b.hop < 0 && b.look <= 0 && b.glare > 0.04 ? b.glare * 0.85 : 0, blinks = b.glare > 0.3 && b.peer <= 0 ? (t % 0.95 < 0.16 || (t % 3.8 > 3.3 && t % 3.8 < 3.48) ? 0.05 : 0.5) : 1, seen = b.look > 0 && !over && !peer ? Math.min(1, b.look / (b.wings ? NEST.hers : NEST.lulls)[set]) : 0, look = seen ? b.gaze * b.d : 1, lids = seen ? 1 - 0.8 * seen * seen : 1;
  c.save(); c.translate(b.x, b.y);
  if (over) {
    // (on its back: rolling as it goes, else rocking; near the end its legs are going)
    const late = b.t < TREE.kick, rolls = Math.abs(b.vx) > 30, swing = late ? Math.sin(t * 26) * 0.5 : Math.sin(t * 4) * 0.16;
    if (rolls) { c.translate(0, -21); c.rotate(b.x / 21); oval(c, 0, 0, 25, 21, f.body); oval(c, 0, 0, 14, 12, f.pale); for (const k of [0, 1, 2, 3]) { const a = k * TAU / 4; oval(c, Math.cos(a) * 21, Math.sin(a) * 18, 7, 6, f.dark); } oval(c, 14, -9, 10, 9, f.pale); line(c, [[10, -10], [14, -8]], 2.4, G.edge); line(c, [[17, -10], [21, -8]], 2.4, G.edge); if (hat) cap(c, 19, -16, 9, hat, t, 0.8); c.restore(); return; }
    c.scale(b.d, 1); c.translate(0, -15); c.rotate(Math.sin(t * 3) * 0.06);
    line(c, [[-28, 4], [-44, 2 + Math.sin(t * 5) * 5], [-52, -8]], 9, f.body);
    oval(c, 0, 0, 31, 15, f.body); oval(c, 0, -5, 22, 9, f.pale);
    for (const [i, x] of [-18, -8, 9, 18].entries()) { const a = swing * (i % 2 ? 1 : -1); line(c, [[x, -10], [x + Math.sin(a) * 16, -25 - Math.cos(a) * 3]], 7, f.dark); }
    oval(c, 35, 1, 15, 13, f.pale);
    // (its eyes go round)
    const dozes = b.dozes && !late;
    if (dozes) { for (const s of [-1, 1]) line(c, [[35 + s * 6 - 4, 0], [35 + s * 6, 3], [35 + s * 6 + 4, 0]], 2.4, G.edge); c.save(); c.scale(b.d, 1); for (const k of [0, 0.5]) zed(c, 40 * b.d, -16, 6, (t * 0.4 + k) % 1); c.restore(); }
    else for (const s of [-1, 1]) { const X = 35 + s * 6; oval(c, X, 0, 5.4, 5.4, G.edge); oval(c, X, 0, 4.2, 4.2, G.eye); oval(c, X + Math.cos(t * 9 + s) * 1.9, Math.sin(t * 9 + s) * 1.9, 1.8, 1.8, G.edge); }
    if (b.kind === 'harpy') line(c, [[46, -1], [55, 3], [46, 6]], 4, f.dark);
    if (hat) cap(c, 36, -10, 11, hat, t, -0.15);
    c.restore(); return;
  }
  // (up the bark she goes, belly to it, all legs)
  if (b.climb) { const e = -b.d; c.translate(e * 14, 0); c.scale(e, 1); c.rotate(-Math.PI / 2); c.translate(36, 0); }
  else { c.scale(b.d, 1); if (b.again >= 0) c.translate(Math.sin(b.again * 60) * 3, 0); }
  // (HIT, and not over: she reels, on legs that go every way)
  const reel = b.reels > 0 && b.up >= 0 ? Math.min(1, b.reels * 1.6) : 0; if (b.hits > 0 && b.reels > 0) c.rotate(b.up < 0 ? -0.34 : Math.sin(t * 13) * 0.3 * reel);
  // (she stamps: gathers herself, up, and down with both paws)
  if (b.stamp >= 0) { const S = TREE.stamp, u = b.stamp < S.wind ? b.stamp / S.wind : Math.max(0, 1 - (b.stamp - S.wind) / 0.07), hit = b.stamp >= S.wind ? Math.max(0, 1 - (b.stamp - S.wind) / 0.3) : 0; c.translate(-14, 0); c.rotate(-0.5 * Math.sin(u * Math.PI / 2)); c.translate(14, -8 * u); c.scale(1 + 0.1 * hit, 1 - 0.16 * hit); }
  // (and sits there, getting her breath)
  if (seen) c.scale(1 + 0.05 * seen, 1 - 0.14 * seen);
  // (so sleepy that she will be over in a moment: z's, to be seen from the other end of the tree)
  if (b.nods && b.up >= 0) { c.save(); c.scale(b.d, 1); for (const k of [0, 0.5]) zed(c, 18 * b.d, -78, 11, (t * 0.6 + k) % 1); c.restore(); }
  if (b.sits > 0 && b.up >= 0) c.scale(1 + Math.sin(t * 11) * 0.03, 0.86 + Math.sin(t * 11) * 0.05);
  if (b.kind === 'harpy') {
    const air = b.hop >= 0 || b.up < 0, w = air ? Math.sin(t * 24) * 20 : 0;
    for (const x of [-6, 7]) line(c, [[x, -14], [x + 1, -2], [x + 7, 0]], 4.5, f.dark);
    line(c, [[-14, -20], [-32, -8]], 12, f.dark);
    oval(c, 0, -30, 21, 21, f.body); oval(c, 7, -28, 13, 16, f.pale);
    c.fillStyle = f.dark; c.beginPath(); c.moveTo(-2, -38); c.quadraticCurveTo(-34, -44 - w, -40, -22 - w * 1.5); c.quadraticCurveTo(-20, -14, -2, -22); c.fill();
    // (she looks at the nest, up there)
    c.save(); if (seen || peer) { c.translate(4, -46); /* (her head goes with it: after it as it swings away, back on her neck as it comes) */ const go = Math.min(1, seen * 8); if (!peer) c.translate(look * 7 * go, -3 * Math.abs(look) * go); c.rotate(-(peer ? 0.62 * peer : (0.4 - 0.42 * look) * go)); c.translate(-4, 46); }
    oval(c, 9, -58, 16, 14, f.pale); for (const a of [-0.9, -0.3, 0.3]) line(c, [[2 + a * 8, -68], [-4 + a * 18 - (cross ? 5 : 0), -83 + (cross ? 5 : 0)]], 5, f.dark);
    eyes(c, 13, -60, 13, peer ? 5.6 : 4.6, peer ? blinks : (b.drowsy ? 0.42 : 1) * (1 - yawn) * lids, look, cross && !peer); c.fillStyle = f.dark; c.beginPath(); c.moveTo(20, -58); c.lineTo(32, -52 + yawn * 3); c.lineTo(20, -50); c.fill(); if (yawn) oval(c, 22, -47, 6 * yawn, 7 * yawn, G.edge); if (hat) cap(c, 8, -70, 12, hat, t); c.restore();
    c.restore(); return;
  }
  // (SHE ONLY PRETENDS: on tiptoe, her back up, each paw lifted high; and as he looks, she stands as she was, one paw in the air, eyes shut, her head on her chest)
  const tip = sly?.phase === 'out', froze = !!tip && sly!.seen, gives = sly?.phase === 'goes' && sly.yawn < 0, step = sly && !froze ? sly.feet * Math.PI : 0;
  if (tip) { const u = sly!.back >= 0 ? Math.sin(Math.PI * Math.min(1, sly!.back / 0.7)) : 0; c.translate(0, -u * 9 - (froze ? 0 : 3)); c.rotate(froze ? Math.sin(t * 2.4) * 0.05 - u * 0.12 : 0.04); if (froze) { c.save(); c.scale(b.d, 1); for (const k of [0, 0.5]) zed(c, 26 * b.d, -78, 10, (t * 0.5 + k) % 1); c.restore(); } }
  // (the second time: under her leaf. He looks, and it is a leaf, and her tail and her paws stick out)
  if (tip && sly!.round) {
    const low = froze ? Math.min(1, sly!.still * 8) : 0, q = Math.abs(Math.sin(step)) * 5, br = froze ? Math.sin(t * 2.4) * 1.6 : 0, H = 62 - 26 * low + br;
    line(c, [[-30, -12], [-46, -10], [-56, -20 + Math.sin(t * (froze ? 1.5 : 6)) * 5]], 8, f.body); oval(c, -56, -20 + Math.sin(t * (froze ? 1.5 : 6)) * 5, 5, 5, f.dark);
    for (const [i, x] of [-22, -10, 12, 24].entries()) oval(c, x, -4 - (i % 2 ? q : 5 - q) * (1 - low), 7, 5, i % 2 ? f.body : f.dark);
    if (!froze) { oval(c, 0, -26, 28, 16, f.body); oval(c, 30, -30, 15, 13, f.pale); eyes(c, 32, -31, 13, 6, 1, Math.sin(t * 5)); oval(c, 35, -23, 3.4, 2.4, G.edge); }
    c.save(); c.translate(froze ? 2 : 0, 0); c.fillStyle = G.edge; c.beginPath(); c.moveTo(-41, -5 - q); c.quadraticCurveTo(-34, -H - 3, 6, -H - 5); c.quadraticCurveTo(40, -H + 2, 51, -6 - 24 * (1 - low)); c.quadraticCurveTo(10, -14 - 20 * (1 - low), -41, -5 - q); c.fill();
    c.fillStyle = '#7fa08a'; c.beginPath(); c.moveTo(-37, -7 - q); c.quadraticCurveTo(-31, -H, 6, -H - 2); c.quadraticCurveTo(37, -H + 4, 47, -8 - 24 * (1 - low)); c.quadraticCurveTo(10, -17 - 20 * (1 - low), -37, -7 - q); c.fill();
    line(c, [[-34, -9 - q], [-4, -H * 0.62], [44, -10 - 23 * (1 - low)]], 2.6, '#a9c2ae'); for (const [a, e, g] of [[-14, 0.9, 6], [4, 0.94, 8], [20, 0.86, 9]] as const) line(c, [[a, -H * 0.58], [a + g, -H * e]], 2, '#a9c2ae'); c.restore();
    if (froze) for (const s of [-1, 1]) { c.fillStyle = f.body; c.beginPath(); c.moveTo(10 + s * 9 - 6, -H + 1); c.lineTo(10 + s * 11, -H - 17); c.lineTo(10 + s * 9 + 6, -H + 2); c.fill(); }
    c.restore(); return;
  }
  const cat = b.kind === 'ocelot', len = cat ? 27 : 32, h = cat ? 34 : 27;
  line(c, cat ? [[-len + 2, -h], [-len - 14, -h - 4], [-len - 18, -h - 24 + Math.sin(t * 4) * 4]] : [[-len + 2, -h + 2], [-len - 18, -h + 8], [-len - 30, -h - 2 + Math.sin(t * 4) * 4]], cat ? 8 : 11, f.body);
  for (const [i, x] of [-len + 9, -len + 17, len - 15, len - 7].entries()) if (sly) { const q = froze ? (i === 3 ? 1 : 0) : Math.max(0, Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI))), up = q * (froze ? 17 : 14), y1 = -2 - up; line(c, [[x, -h + 12], [x + (i > 1 ? 5 : 2) + q * 9, (-h + 12 + y1) / 2 - up * 0.3], [x + q * 13, y1]], 8, i % 2 ? f.body : f.dark); } else line(c, [[x, -h + 12], [x + walk * (i % 2 ? 8 : -8), -2]], 8, i % 2 ? f.body : f.dark);
  oval(c, 0, -h, len, cat ? 15 : 13, f.body);
  if (cat) for (const [x, y] of [[-17, -4], [-8, 3], [-3, -7], [6, 1], [12, -7], [-20, 4]]) { oval(c, x, -h + y, 4.4, 3.2, f.dark); oval(c, x, -h + y, 1.8, 1.2, f.body); }
  // (at an edge she puts her head down and looks where she will go)
  const becks = b.becks > 0 ? Math.min(1, b.becks * 5, (TREE.becks - b.becks) * 5) : 0, down = b.peek > 0 ? Math.min(1, (TREE.peeks - b.peek) * 6) : becks;
  const nods = froze ? Math.min(1, sly!.still * 9) : 0, hx = len + 6 + down * 6 - nods * 3 + (seen ? look * 11 : 0), hy = -h - (cat ? 14 : 8) - yawn * 5 + down * 26 + nods * (7 + Math.sin(t * 2.4) * 2) + (seen ? 9 * seen * seen - 5 * Math.abs(look) - 4 : 0), r = cat ? 17 : 15;
  if (!cat) for (const s of [-1, 1]) { const flat = cross ? 0.45 : 1; c.fillStyle = f.dark; c.beginPath(); c.ellipse(hx + s * 10, hy - 11 * flat - 1, 5.5, 5.5 * flat + 1, 0, 0, TAU); c.fill(); }
  oval(c, hx, hy, r, r * 0.88, f.pale); if (cat) for (const q of [-4, 0, 4]) line(c, [[hx + q, hy - 14], [hx + q * 1.2, hy - 9]], 2, f.dark); else oval(c, hx, hy - 9, 11, 4, f.body);
  // (the cat's ears say how many bumps it takes yet: two up, two; one hanging, one. DIRECT-64 knew it in the second game only)
  if (cat) for (const s of [-1, 1]) {
    const hangs = s < 0 && (b.hits > 0 || b.drowsy), ear = (k: number) => { c.beginPath(); if (hangs) { c.moveTo(hx - 3, hy - 16 + k); c.quadraticCurveTo(hx - 35 + k, hy - 33 + k * 1.6, hx - 34 + k * 0.6, hy + 20 - k * 2.4); c.quadraticCurveTo(hx - 17 - k * 0.6, hy + 9, hx - 12 - k * 0.3, hy - 4); } else { c.moveTo(hx + s * (16 - k * 0.8), hy - 6 - k * 0.6); c.lineTo(hx + s * (17 - k * 0.5), hy - 36 + k * 2.2); c.lineTo(hx + s * (2 + k), hy - 13 - k * 0.4); } c.closePath(); };
    c.lineJoin = 'round'; c.strokeStyle = G.edge; c.lineWidth = 3.4; ear(0); c.stroke(); c.fillStyle = f.body; c.fill(); c.fillStyle = f.dark; ear(4); c.fill();
  }
  if (froze || gives) for (const s of [-1, 1]) line(c, [[hx + 2 + s * 6.5 - 4.5, hy - 2], [hx + 2 + s * 6.5, hy + 1.5], [hx + 2 + s * 6.5 + 4.5, hy - 2]], 2.8, G.edge); else eyes(c, hx + 2, hy - 1, tip ? 14 : 13, tip ? 6.2 : 4.8, (b.drowsy ? 0.42 : 1) * (1 - yawn) * lids, tip ? Math.sin(t * 5) : look, cross);
  oval(c, hx + 4, hy + 6, 3.4, 2.4, G.edge); if (yawn > 0.1) oval(c, hx + 4, hy + 10, 6 * yawn, 7 * yawn, G.edge); else if (cross) line(c, [[hx - 1, hy + 12], [hx + 4, hy + 10], [hx + 9, hy + 12]], 2, G.edge);
  // (the first of two bumps is in its head: a star goes round it)
  if (b.hits) for (const k of [0, 1, 2]) { const a = t * 5 + k * TAU / 3; star(c, hx + 1 + Math.cos(a) * 27, hy - 32 + Math.sin(a) * 7, 8.5 + Math.sin(a) * 1.5, t * 2 + k); }
  if (hat) cap(c, hx - 1, hy - r * 0.62, 11, hat, t, -0.08);
  void set; c.restore();
}

/** a small leaf, to sleep under; its stalk at (x, y) */
export function leaf(c: C, x: number, y: number, turn: number, k = 1) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); for (const [q, f] of [[2, G.edge], [0, '#7fa08a']] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-17 - q, -1); c.quadraticCurveTo(-13, -17 - q, 1, -15 - q); c.quadraticCurveTo(16, -13 - q, 19 + q, 3); c.quadraticCurveTo(9, 13 + q, -4, 10 + q); c.quadraticCurveTo(-14, 8 + q, -17 - q, -1); c.fill(); } line(c, [[-15, -1], [14, 2]], 1.8, '#a9c2ae'); for (const [a, b] of [[-6, -8], [3, -8], [-3, 7], [6, 7]]) line(c, [[a - 4, 0], [a, b]], 1.4, '#a9c2ae'); c.restore(); }
/** a feather, its quill at (x, y) */
export function feather(c: C, x: number, y: number, turn: number) { c.save(); c.translate(x, y); c.rotate(turn); oval(c, 0, -13, 6.6, 14.6, G.edge); oval(c, 0, -13, 5, 13, G.cream); line(c, [[0, 1], [0, -23]], 1.8, FUR.harpy.dark); for (const k of [-8, -14]) line(c, [[0, k], [4, k - 4]], 1.4, FUR.harpy.dark); c.restore(); }
/** the mouth of a hollow, from its middle: a hole in the bark */
const mouth = (c: C, h: Pick<Hollow, 'x' | 'y' | 'end'>, grow = 0) => { const m = h.x + h.end * 27; c.beginPath(); c.moveTo(m - 29 - grow, h.y); c.lineTo(m - 29 - grow, h.y - 50); c.quadraticCurveTo(m - 27 - grow, h.y - 96 - grow, m, h.y - 98 - grow); c.quadraticCurveTo(m + 27 + grow, h.y - 96 - grow, m + 29 + grow, h.y - 50); c.lineTo(m + 29 + grow, h.y); c.closePath(); };

/** he is under the stretch where a bump would wake who sleeps in it: its ear goes up */
export const stirs = (t: NightTree, h: Hollow, him: { x: number; y: number }): boolean => him.y > h.y + 1 && him.y < h.y + TREE.storey + 6 && t.hears(h.up, him.x).includes(h);
/** a line that bends softly through its points */
const soft = (c: C, p: ReadonlyArray<readonly [number, number]>, w: number, s: string) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(p[p.length - 1][0], p[p.length - 1][1]); c.stroke(); };
/** how far a bump would wake it: ITS TAIL hangs along under the bough, that far, where his head would hit; the tip twitches in its sleep. Under it, or its one eye open, and the tail is all bristles. (It was a blue
 *  fringe with z's: DIRECT-64, cold, never understood it) */
function tailUnder(c: C, t: NightTree, h: Hollow, i: number, time: number, up: boolean) {
  const me = t.beasts[h.full!], pal = t.beasts[me.twin], two = pal?.mode === 'bed' && t.hollows[pal.hollow] === h, awake = up || h.eye > 0, R = t.reach(h);
  for (const [k, b] of (two ? [pal, me] : [me]).entries()) {
    const f = FUR[b.kind], far = two && !k ? R * 0.62 : R, n = 9, X = (u: number) => h.x + h.end * 20 - h.end * (far + 20) * u, own = i * 1.7 + k * 2, w = awake ? 15 : 11, sway = Math.sin(time * 1.6 + own) * 4, flick = Math.max(0, Math.sin(time * 0.9 + own) - 0.8) * 30;
    // (out of its door, over the front of the bough, along under it, and the end hangs)
    const at = (u: number): [number, number] => { const x = X(u), v = Math.min(1, u / 0.42), y = u < 0.42 ? h.y - 14 + (TREE.thick + 18) * v * v * (3 - 2 * v) : h.y + TREE.thick + 4 + Math.sin(u * 9 + time * 1.4 + own) * 1.6 + (k ? 0 : two ? 5 : 0); return [x, y - boughLift(t, h.up, x)]; };
    const pts = Array.from({ length: n + 1 }, (_, q) => at(q / n)), [ex, ey] = pts[n], e = h.end, tip: Array<[number, number]> = awake ? [[ex - e * 5, ey - 1], [ex - e * 9, ey + 4]] : [[ex - e * 6, ey + 7], [ex - e * (7 - sway * 0.6 + flick * 0.3), ey + 17 - flick * 0.4], [ex - e * (1 - sway - flick * 0.5), ey + 27 - flick]];
    const all = [...pts, ...tip]; soft(c, all, w + 4.5, G.edge); soft(c, all, w, f.body);
    if (b.kind !== 'tayra') { c.strokeStyle = f.dark; c.lineWidth = b.kind === 'ocelot' ? 4.5 : 7; c.lineCap = 'butt'; c.beginPath(); for (let q = 5; q <= n; q += b.kind === 'ocelot' ? 1 : 2) { const [x, y] = pts[q]; c.moveTo(x, y - w / 2); c.lineTo(x, y + w / 2); } c.stroke(); }
    if (awake) { c.strokeStyle = G.edge; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let q = 3; q <= n; q++) { const [x, y] = pts[q]; c.moveTo(x, y + w / 2); c.lineTo(x - e * 3, y + w / 2 + 7); } c.stroke(); }
    const [tx, ty] = tip[tip.length - 1]; oval(c, tx, ty, w * 0.72 + 2, w * 0.72 + 2, G.edge); oval(c, tx, ty, w * 0.72, w * 0.72, b.kind === 'tayra' ? f.pale : f.dark);
  }
}

/** in a hollow: light falls in from above on its rungs, he can climb on */
export function wayUp(c: C, h: Pick<Hollow, 'x' | 'y' | 'end'>) {
  const m = h.x + h.end * 27; c.save(); mouth(c, h); c.clip(); c.fillStyle = '#5d6076'; c.beginPath(); c.moveTo(m - 13, h.y - 100); c.lineTo(m + 13, h.y - 100); c.lineTo(m + 27, h.y); c.lineTo(m - 27, h.y); c.fill();
  c.fillStyle = '#8f93aa'; c.beginPath(); c.moveTo(m - 6, h.y - 100); c.lineTo(m + 6, h.y - 100); c.lineTo(m + 12, h.y); c.lineTo(m - 12, h.y); c.fill(); for (const k of [0, 1, 2, 3]) line(c, [[m - 13, h.y - 16 - k * 23], [m + 13, h.y - 19 - k * 23]], 6, G.bark); c.restore();
}
/** the hole in the bark by itself, its middle at x */
export function bareHole(c: C, x: number, y: number, rim: string, lit: boolean) { const h = { x: x - 27, y, end: 1 as const }; c.fillStyle = rim; mouth(c, h, 7); c.fill(); c.fillStyle = G.hole; mouth(c, h); c.fill(); if (lit) wayUp(c, h); }

/** in bed each keeps her own head (READ-1): a tayra's round ears, a cat's pointed ones and the stripes on her brow, a harpy's beak and crest. `up`: she has heard him, 0 or about 1; under a nightcap no crest and no stripes */
function bedHead(c: C, kind: Beast['kind'], x: number, y: number, up: number, end: number, hat: boolean, k = 1) {
  const f = FUR[kind]; c.save(); c.translate(x, y); c.scale(k, k);
  if (kind === 'tayra') for (const s of [-1, 1]) if (up) oval(c, s * 13, -21, 5.5, 13 * up, f.dark, s * 0.18); else oval(c, s * 12, -12, 5, 6, f.dark);
  else if (kind === 'ocelot') { for (const s of [-1, 1]) for (const [q, col] of [[2, G.edge], [0, f.body], [-3.4, f.dark]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(s * (16.5 + q * 0.7), -4 + q * 0.4); c.lineTo(s * (17 + q * 0.4), -27 - 9 * up - q * 1.5); c.lineTo(s * (3 - q * 0.8), -12 + q * 0.2); c.closePath(); c.fill(); } if (!hat) for (const q of [-4, 0, 4]) line(c, [[q, -12.5], [q * 1.2, -7.5]], 2, f.dark); }
  else { if (!hat) for (const a of [-1, 0, 1]) line(c, [[a * 5, -11], [a * (9 + 2 * up) - end * (1 - up) * 5, -21 - 7 * up]], 4.6, f.dark); c.fillStyle = f.dark; c.beginPath(); c.moveTo(-5.5, 3); c.lineTo(5.5, 3); c.lineTo(0, 12); c.fill(); }
  c.restore();
}

function hollow(c: C, t: NightTree, h: Hollow, i: number, time: number, up = false, room = false, him = 0) {
  const m = h.x + h.end * 27, shake = h.knock >= 0 ? Math.sin(h.knock * 60) * 4 * (1 - h.knock / 0.6) : 0, his = t.calm >= 0 && h.full === null, told = Math.min(1, h.glow * 2), glow = told ? 3.2 * told : /* (his own, now it is his turn: as gold as theirs) */ his ? 2.6 + 0.6 * Math.sin(time * 3) : room ? 0.6 + 0.6 * Math.sin(time * 2.6) : 0;
  c.fillStyle = told || his ? '#ffe9b0' : room ? '#a9b6c9' : h.full === null ? G.rim : G.bark2; mouth(c, h, 7 + glow * 3); c.fill();
  c.fillStyle = his ? '#3c3b33' : G.hole; mouth(c, h); c.fill();
  // (everybody in bed, and another tree to come: no bed for him yet but the way up, light falling in from above, and he climbs. He sleeps once, at the very end: the lead, 12-24)
  const on = !!t.r.next && t.calm >= 0 && (h.full === null || h.full === HIS);
  if (on) { wayUp(c, h); return; }
  // (a pillow: this is a bed)
  oval(c, m, h.y - 7, 23, 8, h.full === null ? '#5f6270' : G.blanket);
  const who = t.beasts.findIndex((b) => b.mode === 'home' && b.t < TREE.eyes && t.hollows[b.hollow] === h);
  if (who >= 0 && h.full === null) { const b = t.beasts[who], u = Math.min(1, (TREE.eyes - b.t) * 6), blink = b.stays ? Math.max(0, Math.min(1, (b.t - 0.15) / 0.7)) : b.t > 0.35 && b.t < 0.45 ? 0.1 : 1; if (u > 0.2) eyes(c, m, h.y - 40, 19, 7.5, u * blink, -h.end); }
  if (h.full === null || (h.full === HIS && t.r.next)) return;
  const br = Math.sin(time * 1.9 + i * 1.7), f = h.full === HIS ? { body: '#a08a72', pale: '#e8d9c0', dark: '#5c4b3a' } : FUR[t.beasts[h.full].kind], u = Math.min(1, h.t * 5);
  const deaf = t.deaf(h) || h.leaf > 0, me = h.full === HIS ? undefined : t.beasts[h.full], pal = me ? t.beasts[me.twin] : undefined, two = pal?.mode === 'bed' && t.hollows[pal.hollow] === h, hat = me && capOf(t, h.full);
  c.save(); c.translate(m + shake, h.y); c.scale(1, 0.4 + 0.6 * u);
  const own = h.full === HIS && drawSleepingPokey(c, 0, -5, 60, -h.end as -1 | 1, br);
  if (!own) {
  // (her friend behind her, in the same bed)
  if (two) { const q = FUR[pal!.kind], X = h.end * 7, b2 = Math.sin(time * 1.9 + i * 1.7 + 1.6), Y = -58 - b2 * 0.8; oval(c, X, Y + 14, 18, 16, q.body); oval(c, X, Y, 14.5, 12, q.pale); bedHead(c, pal!.kind, X, Y, 0, h.end, true, 0.85); for (const s of [-1, 1]) line(c, [[X + s * 6 - 3.5, Y - 1], [X + s * 6, Y + 1.5], [X + s * 6 + 3.5, Y - 1]], 2.2, G.edge); if (hat) { c.save(); c.scale(h.end, 1); cap(c, X * h.end, Y - 9, 9.5, hat, time * 0.3); c.restore(); } }
  oval(c, 2, -24 - br, 25, 19 + br, f.body); oval(c, -h.end * 5, -35 - br * 0.6, 17, 14, f.pale);
  if (me) bedHead(c, me.kind, -h.end * 5, -35 - br * 0.6, up || (t.r.sly === h.full && t.sly?.phase === 'eye') ? 1 + Math.sin(time * 20) * 0.05 : 0, h.end, !!hat && !deaf); else for (const s of [-1, 1]) oval(c, -h.end * 5 + s * 7, -36 - br * 0.6, 5, 3.4, f.dark);
  // (one of them is not asleep: a big eye, and it looks left, and right, and at him)
  const sly = me && t.r.sly === h.full && t.sly?.phase === 'eye' ? t.sly : null;
  if (sly) { const o = Math.min(1, sly.t * 7), X = -h.end * 12, Y = -38 - br * 0.6, to = sly.t < 1.1 ? Math.sin(sly.t * 7.5) : Math.sign(him - m); oval(c, X, Y, 12, 11.5 * o, G.edge); oval(c, X, Y, 10, 9.6 * o, '#fff3c4'); oval(c, X + to * 4, Y + 0.6, 4.6, 6 * o, G.edge); oval(c, X + to * 4 - 1.4, Y - 2, 1.5, 1.7 * o, '#fff'); }
  const eye = h.eye > 0 || !!sly;
  if (eye && !sly) { const X = -h.end * 5 - h.end * 7; oval(c, X, -37, 6.4, 5.4, G.edge); oval(c, X, -37, 5, 4, G.eye); oval(c, X - h.end * 1.5, -35.5, 2.2, 2.6, G.edge); }
  for (const s of eye ? [h.end] : [-1, 1]) line(c, [[-h.end * 5 + s * 7 - 4, -36], [-h.end * 5 + s * 7, -33.5], [-h.end * 5 + s * 7 + 4, -36]], 2.4, G.edge);
  if (hat && !deaf) { c.save(); c.scale(h.end, 1); cap(c, -5, -45 - br * 0.6, 11, hat, time * 0.3); c.restore(); }
  // (woken too often: a leaf over its ears as well)
  if (deaf) { c.fillStyle = G.blanket2; c.beginPath(); c.moveTo(-h.end * 5 - 23, -34); c.quadraticCurveTo(-h.end * 5 - 20, -62 - br, -h.end * 5, -62 - br); c.quadraticCurveTo(-h.end * 5 + 20, -62 - br, -h.end * 5 + 23, -34); c.quadraticCurveTo(-h.end * 5, -47, -h.end * 5 - 23, -34); c.fill(); line(c, [[-h.end * 5, -61 - br], [-h.end * 5, -43]], 2.4, G.blanket); }
  // (he: himself, curled up, his cheek on his paws; the leaf is over his feet only)
  }
  // (the leaf over it)
  if (own) c.scale(1, 0.62); c.fillStyle = G.blanket; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(-27, -24 - br, 0, -24 - br); c.quadraticCurveTo(27, -24 - br, 28, 0); c.closePath(); c.fill(); line(c, [[-26, -3], [0, -22 - br], [26, -3]], 2, G.blanket2); line(c, [[0, -22 - br], [0, -2]], 2.4, G.blanket2);
  c.restore();
}

/** crumbs of bark: from under her where she stamps; and as she looks over an edge, down to where she will land */
export function drawTreeCrumbs(c: C, t: NightTree) {
  const r = t.r;
  // (she looks over an edge: crumbs of bark run down to where she will land)
  for (const b of t.beasts) if (b.mode === 'stroll' && b.peek > 0) { const to = t.below(b), x = b.x + b.d * 24; c.fillStyle = G.cream; for (let k = 0; k < 7; k++) { const u = ((TREE.peeks - b.peek) * 2.2 + k * 0.143) % 1; if (u < (TREE.peeks - b.peek) * 2.2) c.fillRect(x + ((k * 7) % 17) - 8, b.y + 6 + (to - b.y - 10) * u * u, 4, 4); } c.globalAlpha = 0.5; oval(c, x, to - 1, 26, 4, G.cream); c.globalAlpha = 1; }
  for (const w of t.waves) if (w.down) { const y = boughY(r, w.up) + TREE.thick, u = w.t / TREE.wave; c.fillStyle = G.cream; c.globalAlpha = 1 - u * u; for (let k = 0; k < 11; k++) c.fillRect(w.x + (k * 17 % 54) - 27, y + 24 + 34 * u + (k * 7 % 13), 5, 5); c.globalAlpha = 1; }
}
export function drawNightTree(c: C, t: NightTree, v: { x: number; y: number; w: number; h: number; zoom: number }, time: number, him: { x: number; y: number }) {
  const r = t.r, l = r.x, R = r.x + r.w, F = r.floor, top = boughY(r, topOf(r)), vw = v.w, vh = v.h, S = TREE.side;
  c.fillStyle = G.night; c.fillRect(v.x - 40, v.y - 40, vw + 80, vh + 80);
  // the night: stars, and the moon; the wood far behind
  c.fillStyle = G.star; c.beginPath();
  for (let i = 0; i < 46; i++) { const x = l - 620 + ((i * 397) % 1800), y = top - 520 + ((i * 263) % 900), q = 1.6 + (i % 3); c.rect(x, y, q, q); }
  c.fill();
  oval(c, R + 330, top - 40, 62, 62, G.moon); oval(c, R + 352, top - 52, 54, 54, G.night);
  c.fillStyle = G.leaf; c.beginPath(); for (let i = 0; i < 15; i++) { const x = l - 740 + i * 150; if (x < l - 60 || x > R) { c.moveTo(x + 120, F); c.quadraticCurveTo(x + 60, F - 150 - (i * 71 % 130), x, F); } } c.fill();
  // the tree: its roots, inside, the grain
  c.fillStyle = G.bark; c.beginPath(); c.moveTo(l - S - 70, F + 4); c.quadraticCurveTo(l - S - 6, F - 30, l - S, F - 170); c.lineTo(R + S, F - 170); c.quadraticCurveTo(R + S + 6, F - 30, R + S + 70, F + 4); c.closePath(); c.fill();
  const y0 = Math.min(v.y - 40, top - 400);
  c.fillStyle = G.inside; c.fillRect(l - 8, y0, r.w + 16, F - y0);
  c.strokeStyle = G.grain; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 9; i++) { const x = l + 28 + i * (r.w - 56) / 8, k = (i % 2 ? 9 : -9); c.moveTo(x, top - 220); c.bezierCurveTo(x + k, top + 60, x - k, F - 220, x + k, F); } c.stroke();
  // its two sides
  for (const e of [-1, 1]) {
    const x = e < 0 ? l - S : R; c.fillStyle = G.bark; c.fillRect(x, y0, S, F - y0); c.fillStyle = G.barkDark; c.fillRect(e < 0 ? l - 5 : R, y0, 5, F - y0);
    c.strokeStyle = G.barkDark; c.lineWidth = 4; c.beginPath(); for (let k = 0; k * 74 + y0 < F - 20; k++) { const y = y0 + k * 74, X = x + 14 + (k * 29 % 34); c.moveTo(X, y); c.lineTo(X + (k % 2 ? 5 : -5), y + 44); } c.stroke();
  }
  // its leaves, over the top bough
  c.fillStyle = G.leaf2; c.beginPath(); for (let i = 0; i < 13; i++) { const x = l - 150 + i * (r.w + 300) / 12, y = top - 236 - (i * 37 % 50); c.moveTo(x + 92, y); c.arc(x, y, 92, 0, TAU); } c.fill();
  c.fillRect(l - 240, y0, r.w + 480, Math.max(0, top - 240 - y0));
  c.fillStyle = G.leaf; c.beginPath(); for (let i = 0; i < 34; i++) { const x = l - 130 + (i * 149) % (r.w + 260), y = top - 262 - (i * 97) % 420; c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - 22, x + 52, y); c.quadraticCurveTo(x + 24, y + 22, x, y); } c.fill();
  // the ground
  c.fillStyle = G.ground; c.fillRect(v.x - 40, F, vw + 80, v.y + vh + 80 - F); c.fillStyle = G.groundTop; c.fillRect(v.x - 40, F, vw + 80, 6);
  // (its roots go down in it)
  c.strokeStyle = G.root; c.lineCap = 'round'; c.beginPath(); c.lineWidth = 16;
  for (const [a, dx, dy] of [[-30, -150, 120], [40, -60, 210], [150, -30, 170], [280, 20, 260], [410, 40, 160], [520, 70, 220], [r.w + 30, 150, 130]]) { c.moveTo(l + a, F + 14); c.quadraticCurveTo(l + a + dx * 0.2, F + dy * 0.6, l + a + dx, F + dy); }
  c.stroke(); c.beginPath(); c.lineWidth = 8;
  for (const [a, dx, dy] of [[10, -90, 330], [215, 60, 400], [345, -50, 350], [500, 120, 380]]) { c.moveTo(l + a, F + 30); c.bezierCurveTo(l + a + 20, F + dy * 0.4, l + a - 30 + dx, F + dy * 0.6, l + a + dx, F + dy); }
  c.stroke();
  t.hollows.forEach((h, i) => hollow(c, t, h, i, time, stirs(t, h, him), t.breathes(h, him), him.x));
  // the log, on two lianas from the lowest bough; split, its halves hang
  if (r.log) {
    const L = r.log, x = l + L.x, y = F - L.over, h = 34, hit = t.log.t >= 0 && t.log.t < 0.5 ? Math.sin(t.log.t * 40) * 6 * (1 - t.log.t * 2) : 0;
    // (a log: rough bark, a stub, both ends sawn, their rings to be seen; it hangs in two lianas. It read as a flashlight: READ-2, 12-24)
    if (t.log.left > 0) {
      const y1 = y - Math.abs(hit), m = y1 - h / 2, a = x - L.w / 2 + 8, z = x + L.w / 2 - 8, top = F - TREE.storey + TREE.thick - 2;
      for (const k of [-20, 22]) { line(c, [[x + k - 5, top], [x + k - 1, y1 - h]], 4, LOG.vine); line(c, [[x + k + 6, top], [x + k + 2, y1 - h]], 4, LOG.vine); }
      line(c, [[x + 6, y1 - h + 6], [x + 13, y1 - h - 9]], 11, LOG.dark); line(c, [[x + 6, y1 - h + 6], [x + 12, y1 - h - 7]], 7, LOG.bark); oval(c, x + 13, y1 - h - 9, 4.6, 2.8, LOG.wood, 0.4);
      c.fillStyle = LOG.dark; c.beginPath(); c.moveTo(a, y1 - h - 2); for (let k = 1; k <= 8; k++) c.lineTo(a + (z - a) * k / 8, y1 - h - 2 + (k * 7 % 4)); c.lineTo(z, y1 + 2); for (let k = 7; k >= 0; k--) c.lineTo(a + (z - a) * k / 8, y1 + 2 - (k * 5 % 4)); c.closePath(); c.fill();
      c.fillStyle = LOG.bark; c.fillRect(a, y1 - h + 3, z - a, h - 6);
      for (const [u, v, w] of [[0.16, 0.24, 0.3], [0.52, 0.2, 0.34], [0.2, 0.46, 0.22], [0.5, 0.5, 0.3], [0.18, 0.74, 0.36], [0.62, 0.77, 0.24]]) line(c, [[a + (z - a) * u, y1 - h * (1 - v)], [a + (z - a) * (u + w * 0.5), y1 - h * (1 - v) + 2], [a + (z - a) * (u + w), y1 - h * (1 - v) - 1]], 2.6, LOG.dark);
      for (const e of [a, z]) { oval(c, e, m, 9.5, h / 2 + 2.5, LOG.dark); oval(c, e, m, 7.6, h / 2, LOG.wood); for (const q of [0.68, 0.38]) { c.strokeStyle = LOG.ring; c.lineWidth = 1.8; c.beginPath(); c.ellipse(e, m, 7.6 * q, h / 2 * q, 0, 0, TAU); c.stroke(); } oval(c, e, m, 1.2, 2.2, LOG.ring); }
      for (const k of [-20, 22]) { line(c, [[x + k - 1, y1 - h - 2], [x + k - 4, m], [x + k - 1, y1 + 3]], 5, LOG.vine); line(c, [[x + k + 3, y1 - h - 1], [x + k + 9, y1 - h - 7]], 3.4, LOG.vine); }
      for (let k = 0; k < L.bumps - t.log.left; k++) line(c, [[x - 4 + k * 18, y1], [x + 2 + k * 18, y1 - 12], [x - 3 + k * 18, y1 - 20], [x + 3 + k * 18, y1 - h + 4]], 3, G.edge);
    } else for (const s of [-1, 1]) { const a = s * (0.9 + 0.12 * Math.sin(time * 2 + s)) * Math.min(1, t.log.t * 4); c.save(); c.translate(x + s * L.w / 2, F - TREE.storey + TREE.thick - 4); c.rotate(-a); c.fillStyle = LOG.dark; c.fillRect(s < 0 ? -1 : -L.w / 2 + 1, -1, L.w / 2, 22); c.fillStyle = LOG.bark; c.fillRect(s < 0 ? 1 : -L.w / 2 + 3, 1, L.w / 2 - 4, 18); const e = s < 0 ? L.w / 2 - 2 : -L.w / 2 + 2; oval(c, e, 10, 6, 11.5, LOG.dark); oval(c, e, 10, 4.4, 9.8, LOG.wood); oval(c, e, 10, 1.6, 4, LOG.ring); c.restore(); }
  }
  // the boughs: they jump where they are hit
  for (const b of r.boughs) {
    const y = boughY(r, b.up), a = l + b.x0 - (b.x0 <= 0.5 ? 4 : 0), z = l + b.x1 + (b.x1 >= r.w - 0.5 ? 4 : 0), n = Math.max(2, Math.ceil((z - a) / 24)), up = (x: number) => boughLift(t, b.up, x), live = t.waves.some((w) => w.up === b.up), at = live ? Array.from({ length: n + 1 }, (_, i) => a + (z - a) * i / n) : [a, z];
    const lift = at.map(up), endL = b.x0 > 0.5 ? 8 : 0, endR = b.x1 < r.w - 0.5 ? 8 : 0;
    const strip = (o0: number, o1: number, f: string, inn: number) => { c.fillStyle = f; c.beginPath(); at.forEach((x, i) => { const X = i === 0 ? x + (endL ? inn : 0) : i === at.length - 1 ? x - (endR ? inn : 0) : x; if (i) c.lineTo(X, y + o0 - lift[i]); else c.moveTo(X, y + o0 - lift[i]); }); for (let i = at.length - 1; i >= 0; i--) { const X = i === 0 ? at[i] + (endL ? inn : 0) : i === at.length - 1 ? at[i] - (endR ? inn : 0) : at[i]; c.lineTo(X, y + o1 - lift[i]); } c.closePath(); c.fill(); };
    strip(0, TREE.thick, G.boughUnder, 5); strip(0, TREE.thick - 8, G.bough, 1); strip(0, 5, G.boughTop, 0);
  }
  if (r.light) t.hollows.forEach((h, i) => { if (h.full !== null && h.up > 0 && t.hears(h.up, h.x).includes(h)) tailUnder(c, t, h, i, time, stirs(t, h, him)); });
  drawTreeCrumbs(c, t);
  for (const b of t.beasts) if (b.mode === 'stroll' || b.mode === 'over') { const y = b.y, d = b.d; if (b.up > 0) b.y = y - boughLift(t, b.up, b.x); /* (she cannot take her eyes off the light, whichever way she hops) */ if (t.nest && b.wings && b.mode === 'stroll' && b.up > 0 && !b.climb && !b.nods && t.nest.shines) b.d = t.nest.x < b.x ? -1 : 1; beast(c, b, time, t.set, capOf(t, t.beasts.indexOf(b))); b.y = y; b.d = d; }
  if (t.nest) cradle(c, t, time);
  // (snores)
  for (const [i, h] of t.hollows.entries()) if (h.full !== null && !(h.full === HIS && r.next) && !(t.sly?.phase === 'eye' && h.full === r.sly)) for (const k of [0, 0.5]) zed(c, h.x + h.end * 20, h.y - 62, 6, (time * 0.36 + i * 0.37 + k) % 1);
}
/** THE NEST on its liana, seven in it, asleep: their heads loll over the rim with it, left, right, each a breath after the one before */
function cradle(c: C, t: NightTree, time: number) {
  const n = t.nest!, at = n.at, a = n.th;
  if (n.shines && t.beasts.some((b) => b.wings && b.mode === 'stroll')) { const k = n.lit * (0.85 + 0.15 * Math.sin(time * 4)); for (const [q, al] of [[118, 0.05], [106, 0.06], [94, 0.07], [82, 0.09], [70, 0.12], [58, 0.17]]) { c.globalAlpha = al * k; oval(c, at.x, at.y - 4, q, q * 0.86, '#ffe3a1'); } c.globalAlpha = 1; }
  line(c, [[n.x - Math.sin(a) * 200, n.y - Math.cos(a) * 200], [at.x - Math.sin(a) * 26, at.y - Math.cos(a) * 34]], 6, '#7f8a86');
  c.save(); c.translate(at.x, at.y); c.rotate(-a);
  for (const s of [-1, 1]) line(c, [[0, -36], [s * NEST.wide * 0.94, -2]], 4, '#7f8a86');
  // (the far row of four, then the near three, then the rim over them)
  const asks = n.asks >= 0, roll = (k: number) => Math.max(-1, Math.min(1, n.th * 3.4 - n.om * 0.09 * (1 + k * 0.25) + n.leans * 1.15)), breath = (k: number) => Math.sin(time * 1.7 + k) * 0.8;
  const head = (k: number, x: number, y: number, r: number) => {
    const says = n.says > 0 && n.who === k, q = roll(k), X = x + q * 11, Y = y - (says ? 9 : 0) - (asks ? 3 * Math.min(1, Math.abs(n.leans) * 2) : 0) + Math.abs(q) * 3 + breath(k);
    for (const s of [-1, 1]) oval(c, X + s * r * 0.92, Y - r * 0.35, r * 0.34, r * 0.4, k % 2 ? '#6d5a49' : '#7a6653');
    oval(c, X, Y, r, r * 0.92, k % 2 ? '#a08a72' : '#b39c82'); oval(c, X + q * r * 0.34, Y + r * 0.16, r * 0.7, r * 0.6, '#efe2cb');
    for (const s of [-1, 1]) { const ex = X + q * r * 0.4 + s * r * 0.34, ey = Y + r * 0.02; if (says || asks) { oval(c, ex, ey, r * 0.24, r * 0.27, G.edge); oval(c, ex + 0.8, ey - 1, r * 0.09, r * 0.09, G.cream); } else line(c, [[ex - r * 0.2, ey], [ex, ey + r * 0.14], [ex + r * 0.2, ey]], 1.9, G.edge); }
    if (says) oval(c, X + q * r * 0.4, Y + r * 0.45, r * 0.2, r * 0.24, G.edge);
  };
  [-27, -9, 9, 27].forEach((x, k) => head(k, x, -13, 11.5));
  const w = t.worn, mx = roll(5) * 11, my = -3 - (w?.cap ? 4 : 0) - (n.says > 0 && n.who === 5 ? 9 : 0); if (w?.feather) feather(c, mx + (w.cap ? 7 : 3), my - (w.cap ? 21 : 12), w.cap ? 0.3 : -0.35);
  [-19, 0, 19].forEach((x, k) => head(k + 4, x, k === 1 && w?.cap ? -7 : -3, 12)); if (w?.cap) cap(c, mx, my - 7, 9, GREEN, time * 0.3);
  c.fillStyle = '#8d7a5f'; c.beginPath(); c.moveTo(-NEST.wide - 4, 2); c.quadraticCurveTo(-NEST.wide + 4, NEST.tall + 7, 0, NEST.tall + 8); c.quadraticCurveTo(NEST.wide - 4, NEST.tall + 7, NEST.wide + 4, 2); c.quadraticCurveTo(0, 13, -NEST.wide - 4, 2); c.closePath(); c.fill();
  for (const [x0, y0, x1, y1] of [[-36, 8, -8, 24], [-24, 11, 14, 27], [-4, 12, 30, 19], [-40, 3, -20, 19], [16, 10, 38, 6], [-14, 26, 20, 25]]) line(c, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + 3], [x1, y1]], 2.4, '#6b5a43');
  line(c, [[-NEST.wide - 4, 2], [0, 10], [NEST.wide + 4, 2]], 5, '#a8926f');
  // (the one he has carried up: her leaf over the rim)
  if (w?.leaf) leaf(c, mx * 0.5, 18, 0.05, 1);
  c.restore();
  if (n.says > 0) { const u = Math.min(1, (NEST.says - n.says) * 8, n.says * 5), x = at.x, y = at.y - 74; c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = '#fffbe8'; c.beginPath(); c.roundRect(-40, -17, 80, 34, 12); c.fill(); c.beginPath(); c.moveTo(-6, 15); c.lineTo(8, 15); c.lineTo(0, 28); c.fill(); c.fillStyle = G.edge; c.font = "700 20px 'Outfit', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Again!', 0, 1); c.restore(); }
}
/** over him: a hollow he has just gone in at, or is about to come out of, closes dark over him */
/** the one who only pretends, before him: her face is what he plays with */
export function drawSly(c: C, t: NightTree, time: number) { for (const b of t.beasts) if (b.mode === 'sly') { const y = b.y; if (b.up > 0) b.y = y - boughLift(t, b.up, b.x); beast(c, b, time, t.set, undefined, t.sly); b.y = y; } }
export function drawTreeFront(c: C, t: NightTree, _time: number) {
  const me = t.him;
  if (me.to < 0) return;
  const h = t.hollows[me.to], u = 1 - me.via / TREE.through;
  if (u > 0.45) eyes(c, h.x + h.end * 27, h.y - 56, 13, 5, 1, -h.end);
}
void BEASTS;
