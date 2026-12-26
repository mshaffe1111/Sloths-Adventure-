/**
 * troopPaint — 8-3's NIGHT MONKEYS IN PAINT, AND POKEY IN THEIR HANDS (ENG-W5E; the gray is troopArt.ts, the rule troop.ts). One picture, w8/troop.webp, cut out of what we own (reference/art/w8-troop/
 * parts.py): World 4's monkey at night. SHE IS NOT A PAPER DOLL: her body, her arms and her tail are strips laid along a curve, so an elbow and a shoulder bend without a joint; her own weight pulls that
 * curve down wherever she does not hang straight; and hands go exactly where they are told to hold. Her eyes lie BEHIND her face, in two holes with a painted rim, her brow's shadow on them: they look where he
 * will fly, their pupils are wide in the dark and small toward the moon, and they blink. Nothing here is a rule: every place comes from who asks.
 */
import { HER, herWings } from './herShade.ts';
import { glowPic } from './glow.ts';
import { trackAtlas } from './atlasLoader.ts';
import type { MonkeyLook } from './troopArt.ts';
import AT from '../assets/w8/troop.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
export interface Pt { x: number; y: number }
export const TROOP_URL = new URL('../assets/w8/troop.webp', import.meta.url).href;
/** x, y, w, h in the picture; ax, ay the joint in it; k px of the picture for one of the world */
const P = AT as unknown as Record<string, readonly number[]>, EYES = (AT as unknown as { eyes: Record<string, ReadonlyArray<readonly [number, number]>> }).eyes;
let im: HTMLImageElement | null = null, there = false, on = false;
export const TROOP_FAR_URL = new URL('../assets/w8/troop-far.webp', import.meta.url).href, TROOP_LAND_URL = new URL('../assets/w8/troop-land.webp', import.meta.url).href, TROOP_MOON_URL = new URL('../assets/w8/troop-moon.webp', import.meta.url).href;
const nights: Array<HTMLImageElement | null> = [null, null, null], lit = [false, false, false], SKY = [TROOP_FAR_URL, TROOP_MOON_URL, TROOP_LAND_URL];
function night(i: 0 | 1 | 2): HTMLImageElement | null {
  if (!nights[i] && typeof Image !== 'undefined') { const q = (nights[i] = new Image()); trackAtlas(q, SKY[i], () => { lit[i] = true; }, () => { nights[i] = null; }, () => { nights[i] = null; lit[i] = false; }); }
  return lit[i] ? nights[i] : null;
}
/** the page that asks for paint (toy/TroopPaintToyApp.tsx); the gray toy never loads the picture */
export const paintTroop = (yes: boolean): void => { on = yes; if (yes) load(); };
function load(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const i = (im = new Image()); trackAtlas(i, TROOP_URL, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); return there;
}
export const painted = (): boolean => on && load();
/** the moon, for whoever looks toward it (world px), and what a frame needs once */
const sky = { x: 0, y: -1e6, r: 330 }, seen = { x0: -1e9, x1: 1e9, y0: -1e9, y1: 1e9 };
export const moonAt = (x: number, y: number): void => { sky.x = x; sky.y = y; };

/** a part of hers, or of the pale one's */
const of = (n: string, pale: string): string => (pale ? n + pale : n);
const put = (c: G, n: string, x: number, y: number, a = 0, sx = 1, sy = 1): void => {
  const p = P[n], k = p[6]; c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(sx / k, sy / k); c.drawImage(im!, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]); c.restore();
};
/** a strip of the picture (its joint at the top) along the curve A, B, C: its length goes from A to C, `over` px of it stand out at each end; so many pieces as it bends; fewer where the picture stands far off, as by the chains: there an arm is a few px wide */
function strip(c: G, n: string, A: Pt, B: Pt, C: Pt, long: number, wide = 1, end = 1): void {
  const p = P[n], k = p[6], bend = Math.abs(turn(A, B, C)), wid = seen.x1 < 1e8 ? seen.x1 - seen.x0 : 0, N = Math.max(1, Math.min(wid > 1300 ? 4 : 6, Math.ceil(bend / (wid > 1300 ? 0.34 : 0.24)))), y0 = p[5], y1 = p[5] + long * k, at = (u: number): Pt => ({ x: (1 - u) ** 2 * A.x + 2 * u * (1 - u) * B.x + u * u * C.x, y: (1 - u) ** 2 * A.y + 2 * u * (1 - u) * B.y + u * u * C.y });
  let q = at(0);
  for (let i = 0; i < N; i++) {
    const r = at((i + 1) / N), dx = r.x - q.x, dy = r.y - q.y, l = Math.hypot(dx, dy) || 1, sy = (l * N * k) / (y1 - y0), up = i === 0 ? y0 : 1.6, dn = i === N - 1 ? (p[3] - y1) * end : 1.6, s0 = y0 + ((y1 - y0) * i) / N, h = (y1 - y0) / N;
    c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(dy, dx) - Math.PI / 2); c.scale(wide / k, sy / k);
    c.drawImage(im!, p[0], p[1] + s0 - up, p[2], h + up + dn, -p[4], -up, p[2], h + up + dn); c.restore(); q = r;
  }
}
const turn = (A: Pt, B: Pt, C: Pt): number => { let a = Math.atan2(C.y - B.y, C.x - B.x) - Math.atan2(B.y - A.y, B.x - A.x); while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/** the elbow: out to side `s` of the way from A to C, as far as an arm so long has to go there; a little always */
function elbow(A: Pt, C: Pt, L: number, s: number, down: Pt): Pt {
  const dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy) || 1, out = Math.sqrt(Math.max(0, (Math.min(L, d * 1.13) / 2) ** 2 - (d / 2) ** 2)) * 1.25 + 1.5;
  return { x: (A.x + C.x) / 2 + (s * out * dy) / d + down.x, y: (A.y + C.y) / 2 - (s * out * dx) / d + down.y };
}
/** what each of them carries on from one picture to the next: how she hung, how fast she turns, where her tail is */
interface Mind { t: number; a: number; va: number; tail: number; vt: number; pup: number }
const minds = new Map<string, Mind>();
function mind(key: string, t: number, a: number): Mind {
  let m = minds.get(key); if (!m || t < m.t || t - m.t > 0.4) { m = { t, a, va: 0, tail: 0, vt: 0, pup: 0.5 }; minds.set(key, m); if (minds.size > 60) minds.delete(minds.keys().next().value!); return m; }
  const dt = t - m.t; if (dt <= 0) return m;
  m.va += ((a - m.a) / dt - m.va) * Math.min(1, dt * 14); m.a = a; m.t = t;
  // (the tail: a weight on a soft spring, always after her)
  const want = Math.max(-0.95, Math.min(0.95, -m.va * 0.26)); for (let k = Math.ceil(dt / 0.02), h = dt / k; k > 0; k--) { m.vt += ((want - m.tail) * 60 - m.vt * 6.5) * h; m.tail += m.vt * h; }
  return m;
}
const ARM = 98;
/** what paint knows more than the gray: who she is (to keep her tail's swing), where in the world she is, and the feet or paws she holds (in her own px: from her own feet, unturned) */
export interface Grip { key?: string; wx?: number; wy?: number; hold?: readonly [Pt, Pt]; hands?: false }
/** her hands' places as she hangs, in her own turned px: the gray's own numbers, a little wider where she has him */
export function handsOf(o: MonkeyLook): [Pt, Pt] {
  const c = Math.cos(o.a), s = Math.sin(o.a), ox = o.ox ?? 0, oy = o.oy ?? 0, rx = ox * c - oy * s, ry = ox * s + oy * c, hx = o.has ? 13 : 9 + 15 * o.up, hy = 144 + (o.open ? o.rest * (1 - o.up) : -34) + (o.long ?? 0);
  return [{ x: -hx + rx, y: hy + ry }, { x: hx + rx, y: hy + ry }];
}
export function paintMonkey(ctx: G, m: Pt, o: MonkeyLook & Grip): void {
  const pale = o.back ? 'P' : '', a = o.a, q = mind(o.key ?? `m${o.i}`, o.t, a), ha = o.laughs ?? 0, c = Math.cos(a), s = Math.sin(a);
  // (one whom nobody sees is not painted: from her feet she reaches no farther than this, whichever way she hangs)
  { const x = o.wx ?? m.x, y = o.wy ?? m.y; if (x < seen.x0 - 210 || x > seen.x1 + 210 || y < seen.y0 - 210 || y > seen.y1 + 210) return; }
  ctx.save(); ctx.translate(m.x + ha * 4 * Math.sin(o.t * 34), m.y + ha * 3 * Math.abs(Math.sin(o.t * 17))); ctx.rotate(-a);
  // (in her own px, her feet at 0, 0: where down is, and how far her weight pulls her out of the straight line)
  const gx = -s, gy = c, give = Math.min(1, Math.abs(s) * 1.1), sag = { x: gx * 9 * give, y: gy * 3 * give }, late = Math.max(-7, Math.min(7, -q.va * 1.5));
  // (what is too far for her arms she does not reach by rubber arms: her feet let go, and she lets herself down by her tail)
  const to = o.hold ?? handsOf(o), low = o.bare ? 0 : Math.max(0, Math.min(118, (((to[0].y + to[1].y) / 2 - 158) * 0.85))), aside = low ? Math.min(1, low / 66) * Math.max(-26, Math.min(26, ((to[0].x + to[1].x) / 2) * 0.35)) : 0;
  const hip = { x: sag.x * 0.45 + aside * 0.6, y: 20 + low + sag.y * 0.3 }, chest = { x: sag.x + late * 0.5 + aside, y: 62 + low + sag.y * 0.6 }, face = { x: sag.x * 1.1 + late + aside * 1.15, y: 83 + low + sag.y + (o.has ? 1.5 : 0) + Math.sin(o.t * 1.7 + o.i * 2) * 0.7 };
  // her tail, from the hip, after her
  const d = o.i % 2 ? 1 : -1, ta = q.tail - a + 0.16 * d + 0.1 * Math.sin(o.t * 1.4 + o.i), tx = Math.sin(ta), ty = Math.cos(ta), t0 = { x: hip.x + d * 12, y: hip.y + 6 }, curl = d * (26 + 9 * Math.sin(o.t * 0.9 + o.i * 2.1)) - q.tail * 14;
  if (low > 6) { const w = Math.min(1, (low - 6) / 20), up = { x: d * 20, y: -15 }; strip(ctx, of('tail', pale), { x: hip.x + d * 7, y: hip.y + 8 }, { x: d * (6 + 26 * w), y: hip.y * 0.45 }, up, 90, 0.9); }
  else strip(ctx, of('tail', pale), t0, { x: t0.x + tx * 64 - ty * d * 3, y: t0.y + ty * 64 + tx * d * 3 }, { x: t0.x + tx * 66 + ty * curl, y: t0.y + ty * 66 - tx * curl }, 90, 0.85);
  // her legs: feet stay where they hold
  for (const e of [-1, 1]) { const f = { x: e * (9 + low * 0.1) + aside * 0.5, y: -5 + low * 0.92 }, h = { x: hip.x + e * 8, y: hip.y + 15 }, l = Math.hypot(h.x - f.x, h.y - f.y); put(ctx, of('leg', pale), f.x, f.y, Math.atan2(h.y - f.y, h.x - f.x) - Math.PI / 2, -e, l / 42); }
  // her arms, from under her head to exactly there
  const one = ha === 1, none = ha >= 2, sh = (e: number): Pt => ({ x: chest.x + e * 15, y: chest.y - 7 });
  [-1, 1].forEach((e, i) => {
    if (none || (one && e > 0)) { const A = sh(e), C = { x: face.x + e * 11, y: face.y - 14 }; strip(ctx, of('arm', pale), A, { x: A.x + e * 34, y: A.y + 24 }, C, 88, 0.95, 0); return; }
    const A = sh(e), H = to[i], w = { x: H.x, y: H.y }, dx = w.x - A.x, dy = w.y - A.y, l = Math.hypot(dx, dy) || 1, C = { x: w.x - (dx / l) * 9, y: w.y - (dy / l) * 9 }; strip(ctx, of('arm', pale), A, elbow(A, C, ARM - 9, e, { x: gx * 5 * give, y: gy * 5 * give }), C, 88);
  });
  // her body over them, bent the same way
  strip(ctx, of('body', pale), { x: aside * 0.3, y: low }, { x: hip.x * 1.2, y: 36 + low }, { x: chest.x, y: chest.y + 4 }, 66);
  // her face: the eyes behind, the holes over them
  const face0 = ha === 1 ? 'giggle' : ha >= 2 ? 'helpless' : o.up > 0.6 && !o.has ? 'joy' : 'calm', tilt = Math.max(-0.22, Math.min(0.22, -late * 0.02 + (chest.x - hip.x) * -0.012)), n = Math.hypot(o.lx, o.ly) || 1, lx = (o.lx * c - o.ly * s) / n, ly = (o.lx * s + o.ly * c) / n;
  ctx.translate(face.x, face.y); if (tilt) ctx.rotate(tilt);
  // (small toward the moon, wide in the dark; wider still when she calls)
  const wx = o.wx ?? 0, wy = o.wy ?? 0, md = Math.hypot(sky.x - wx, sky.y - wy), toward = md < 1100 ? Math.max(0, ((sky.x - wx) * o.lx + (sky.y - wy) * o.ly) / (md * n)) * Math.min(1, (1100 - md) / 500) : 0; q.pup += (0.62 + 0.1 * o.up - 0.3 * toward - q.pup) * 0.12;
  // (a blink every few seconds, each at her own time; asleep they are shut)
  const b = (o.t + o.i * 1.37) % (3.1 + (o.i % 3) * 0.7), shut = !o.open ? 1 : b < 0.16 && !(o.up > 0.6 && !o.has) ? Math.sin((b / 0.16) * Math.PI) : 0;
  put(ctx, (shut > 0.5 ? 'shut' : face0) + pale, 0, 0); if (shut <= 0.5) pupils(ctx, face0, lx, ly, q.pup, a - tilt);
  if (tilt) ctx.rotate(-tilt); ctx.translate(-face.x, -face.y);
  if (o.hands !== false) for (const [i, e] of [[0, -1], [1, 1]] as const) if (!none && !(one && e > 0)) paintHand(ctx, sh(e), to[i], e, pale);
  ctx.restore();
}
/** her two pupils, where she looks (lx, ly in her own px), never over the edge of her eyes; `up`: how far the picture is turned, for the light in them comes from above */
function pupils(c: G, face: string, lx: number, ly: number, size: number, up: number): void { const g = size * 1.32, r = Math.min(3.7, 10 - 8 * g); for (const [ex, ey] of EYES[face]) put(c, 'pupil', ex + lx * r, ey + ly * r, up, g, g); }
/** a hand, shut on what it holds: from the shoulder's side */
function paintHand(c: G, from: Pt, at: Pt, e: number, pale: string): void { put(c, of('hand', pale), at.x - ((at.x - from.x) / 94) * 10, at.y - 10, Math.atan2(at.y - from.y, at.x - from.x) - Math.PI / 2, e, 1); }
/** her own small bough, her feet over it */
export function paintBough(c: G, x: number, y: number, wide = 1): void { const h = Math.abs(Math.round(x / 41) + Math.round(y / 29)); put(c, BOUGHS[h % 3], x, y - 13, 0, h % 2 ? -wide : wide, wide); }
/** so far from the middle his paws are, where she holds him (her own px) */
export const HOLDS = 17;
/**
 * POKEY, held by both paws at `at` (between them), hanging out by `a`, his paws `half` apart from the middle: his arms go to his paws, and the rest of him comes after, by his own weight.
 * `low`: pulled at, his arms so much longer (px). `spin`: in the air and nobody has him (rad); `way`: where he looks.
 */
export function paintHis(ctx: G, at: Pt, a: number, half: number, t: number, way: 1 | -1, spin?: number, low = 0): void {
  const q = mind('his', t, a), free = spin !== undefined, b = free ? 0 : a - Math.max(-0.34, Math.min(0.34, q.va * 0.075)), dn = free ? 0 : Math.min(2.5, Math.abs(q.va) * 0.9) + low;
  ctx.save(); ctx.translate(at.x, at.y); if (free) { ctx.translate(0, 45); ctx.rotate(spin); ctx.translate(0, -45); } else ctx.rotate(-b); if (way < 0) ctx.scale(-1, 1);
  const d = (b - a) * way, paw = (e: number): Pt => (free ? { x: e * 19, y: 2 + 3 * Math.sin(t * 9 + e) } : { x: e * half * Math.cos(d), y: -e * half * Math.sin(d) });
  put(ctx, 'hisBody', 0, dn);
  for (const e of [-1, 1]) { const S = { x: e * 9.5, y: 33 + dn }, H = paw(e), l = Math.hypot(H.x - S.x, H.y - S.y) || 1; ctx.save(); if (e > 0) ctx.scale(-1, 1); const s = { x: -Math.abs(S.x), y: S.y }, h = { x: (e > 0 ? -H.x : H.x) + 2.5, y: H.y + 5 }; strip(ctx, 'hisArm', s, { x: (s.x + h.x) / 2 - Math.max(7, 15 - (l - 33) * 0.8), y: (s.y + h.y) / 2 + 3 }, h, 35, 1.05); ctx.restore(); }
  put(ctx, 'hisHead', 0, dn + 1, Math.max(-0.16, Math.min(0.16, -d * 0.5))); ctx.restore();
}
/** the old one: he sits, grey in the beard, his mouth shut, and holds up both arms when he may come (`up`) */
export function paintSitter(ctx: G, x: number, y: number, up: number, look: Pt, t: number, i: number, k = 1, who: { young?: boolean; asleep?: boolean; pale?: boolean } = {}): void {
  if (x < seen.x0 - 140 || x > seen.x1 + 140 || y < seen.y0 - 40 || y > seen.y1 + 200) return;
  const P_ = who.pale ? 'P' : '';
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); const br = Math.sin(t * 1.5 + i) * 0.7;
  for (const e of [-1, 1]) { const S = { x: e * 14, y: -38 + br }, H = { x: e * (30 - 4 * up), y: -14 - (84 + 5 * Math.sin(t * 9 + e)) * up }, B = { x: e * (38 + 8 * up), y: -34 - 18 * up }; if (up > 0.04 || e > 0) { strip(ctx, of('arm', P_), S, B, H, 88, 0.95); put(ctx, of('hand', P_), H.x, H.y, Math.atan2(H.y - B.y, H.x - B.x) - Math.PI / 2, e, 1); } }
  put(ctx, of('sit', P_), 0, 1); ctx.translate(who.asleep ? -4 : 0, (who.asleep ? -56 : -62) + br); if (who.asleep) ctx.rotate(-0.16 + 0.03 * Math.sin(t * 0.8 + i)); ctx.rotate(Math.PI);
  const n = Math.hypot(look.x, look.y) || 1, lx = -look.x / n, ly = -look.y / n, shut = who.asleep || (t + i * 1.9) % 4.3 < 0.12, face = who.young ? 'calm' : 'old';
  put(ctx, (shut ? 'shut' : face) + P_, 0, 0); if (!shut) pupils(ctx, 'calm', lx, ly, 0.6, Math.PI); if (!who.young) { ctx.rotate(Math.PI); put(ctx, 'beard', -2, 19); } ctx.restore();
}
/** a little one, curled up in the air or in somebody's arms, her middle at x, y; `up`: both hands up (0..1), or only the one at `side` */
export function paintBaby(ctx: G, x: number, y: number, turn: number, lx: number, ly: number, up = 0, side = 0): void {
  if (x < seen.x0 - 60 || x > seen.x1 + 60 || y < seen.y0 - 60 || y > seen.y1 + 60) return;
  const c = Math.cos(turn), s = Math.sin(turn), n = Math.hypot(lx, ly) || 1, u = (lx * c + ly * s) / n, w = (-lx * s + ly * c) / n; ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  for (const e of [-1, 1]) if (up > 0.03 && (!side || side === e)) { const S = { x: e * 7, y: 4 }, H = { x: e * (15 + 3 * up), y: 8 - 34 * up }, B = { x: e * (20 + 3 * up), y: 2 - 8 * up }; strip(ctx, 'arm', S, B, H, 88, 0.5); put(ctx, 'hand', H.x, H.y, Math.atan2(H.y - B.y, H.x - B.x) - Math.PI / 2, e * 0.62, 0.62); }
  put(ctx, 'sit', 0, 21, 0, 0.56, 0.56);
  ctx.translate(0, -9); ctx.rotate(Math.PI); ctx.scale(0.66, 0.66); put(ctx, 'calm', 0, 0); pupils(ctx, 'calm', -u, -w, 0.72, Math.PI - turn); ctx.restore();
}
/** only her eyes, in the dark, `open` (0..1) */
export function paintGaze(ctx: G, x: number, y: number, k: number, open: number, look: Pt, t: number, i: number): void {
  const n = Math.hypot(look.x, look.y) || 1, b = (t + i * 0.83) % (2.9 + (i % 4) * 0.5), o = open * (b < 0.13 ? 0.08 : 1); ctx.save(); ctx.translate(x, y); ctx.scale(k * 1.15, k * 1.15 * Math.max(0.06, o)); put(ctx, 'gaze', 0, 0);
  const g = 0.66 * 1.32; for (const [ex, ey] of EYES.calm) put(ctx, 'pupil', -ex + (look.x / n) * 1.7, -ey + (look.y / n) * 1.7, 0, g, g); ctx.restore();
}
/** a dark trunk behind the way, from its roots at x, y up past `top` */
export function paintTrunk(ctx: G, x: number, y: number, top: number, foot = y): void {
  const p = P.root, k = p[6], cut = 10, up = 430, h = up / k, at0 = y + 8 - (p[5] - cut) / k;
  if (at0 < foot) ctx.drawImage(im!, p[0], p[1] + cut, p[2], p[3] - cut, x - p[4] / k, at0, p[2] / k, (p[3] - cut) / k);
  // (only what is in the picture: `top` to `foot`)
  for (let i = Math.max(0, Math.floor((at0 - foot) / (h - 0.5))), at = at0 - i * (h - 0.5); at > top; at -= h - 0.5, i++) { ctx.save(); ctx.translate(x - p[4] / k, at + 0.5); if (i % 2 === 0) ctx.scale(1, -1); else ctx.translate(0, -h); ctx.drawImage(im!, p[0], p[1] + cut, p[2], up, 0, 0, p[2] / k, h); ctx.restore(); }
}
export const paintJar = (ctx: G, x: number, y: number, k: number): void => put(ctx, 'jar', x, y, 0, k, k);
/** warm light round a place, so far across */
export function paintGlow(ctx: G, x: number, y: number, across: number, a = 0.5): void { const was = ctx.globalAlpha; ctx.globalAlpha = was * a; ctx.drawImage(glowPic('#ffdf8a'), x - across / 2, y - across / 2, across, across); ctx.globalAlpha = was; }
export function paintFly(ctx: G, x: number, y: number, a: number): void { const was = ctx.globalAlpha; ctx.globalAlpha = was * a; ctx.drawImage(glowPic('#ffe9a0', 'fly'), x - 17, y - 17, 34, 34); ctx.globalAlpha = was; }
/** the great bough of a chain, and a floor of the wood: the log, whole, one after another, its ends its own */
export function paintLog(ctx: G, x0: number, x1: number, y: number): void {
  // (three cuts of it, never two alike side by side)
  const n = Math.max(1, Math.round((x1 - x0) / 460)), w = (x1 - x0) / n, h = Math.abs(Math.round(x0 / 37) + Math.round(y / 53));
  for (let i = 0; i < n; i++) { const p = P[LOGS[(h + i) % 3]], f = (h + i) % 2 ? -1 : 1; ctx.save(); ctx.translate(x0 + w * (i + 0.5), y); ctx.scale((f * (w + 8)) / p[2], 1 / p[6]); ctx.drawImage(im!, p[0], p[1], p[2], p[3], -p[2] / 2, -p[5], p[2], p[3]); ctx.restore(); }
}
const LOGS = ['log', 'logC', 'logB'] as const, BOUGHS = ['bough', 'boughB', 'boughC'] as const;
/** a bank: the ground's own strip, whose rock goes away into the dark (parts.py), and that dark below it */
export function paintBank(ctx: G, x0: number, x1: number, y: number): void {
  const p = P.bank, k = p[6], w = p[2] / k, foot = y + (p[3] - p[5]) / k; ctx.fillStyle = '#0b1526'; ctx.fillRect(x0, foot - 1, x1 - x0, 480);
  for (let x = x0; x < x1; x += w) { const l = Math.min(w, x1 - x); if (x < seen.x1 && x + l > seen.x0) ctx.drawImage(im!, p[0], p[1], l * k, p[3], x, y - p[5] / k, l + 0.5, p[3] / k); }
}
const NEAR = ['crown_ceiba', 'crown_mangrove', 'crown_fig', 'crown_bush'] as const, FAR = ['far_ceiba', 'far_mangrove', 'far_fig', 'far_bush'] as const;
/** the wood far below, at `y`: ART-W6's crowns in three rows, the lower the nearer; always the same ones at the same place */
export function paintWood(ctx: G, v: { x: number; y: number; w: number; h: number }, y: number, from = -1e9): void {
    for (const [r, dy, step, k, names] of [[0, 0, 290, 1.35, FAR], [1, 120, 330, 1.45, NEAR], [2, 270, 370, 1.6, NEAR]] as const) {
    if (y + dy > v.y + v.h) return;
    for (let i = Math.floor((v.x - 420) / step); i * step < v.x + v.w + 420; i++) { const d = Math.imul(i * 7 + r * 31 + 5, 2654435761) >>> 0, n = names[d % 4], x = i * step + (d >>> 8) % 90, top = y + dy + ((d >>> 16) % 60), half = ((P[n][2] / P[n][6]) * k) / 2 + 4; if (x < from || x + half < v.x || x - half > v.x + v.w || top > v.y + v.h) continue; put(ctx, n, x, top, 0, (d & 16 ? -1 : 1) * k, k); }
  }
}
/** something very great goes by before the stars, `u` (0..1) of its way: a shape, soft, and gone */
export function paintShade(ctx: G, v: { x: number; y: number; w: number; h: number }, u: number): void {
  if (u >= 1.25) return; const k = Math.min((v.w / 640) * 0.95, (v.h / 640) * 0.72), x = v.x + v.w * (-0.45 + 1.9 * (u / 1.25)), y = v.y + v.h * (0.34 + 0.06 * Math.sin(u * 5)), was = ctx.globalAlpha, q = herSoft(Math.round((Math.sin(u * 13) + 1) * (HER_BEATS - 1) / 2)); if (!q) return;
  ctx.save(); ctx.globalAlpha = was * 0.6 * Math.min(1, u * 6, (1.25 - u) * 6); ctx.translate(x, y); ctx.rotate(0.5); ctx.drawImage(q, -HER.wide * 0.62 * k, -HER.wide * 0.62 * k, HER.wide * 1.24 * k, HER.wide * 1.24 * k); ctx.restore();
}
/** the Monarch's own shadow (herShade.ts: one outline for all of World 8), its edge soft: baked once for each beat of her wings, never blurred in a frame */
const HER_BEATS = 7, herPics: Array<HTMLCanvasElement | undefined> = [];
function herSoft(i: number): HTMLCanvasElement | null {
  const had = herPics[i]; if (had) return had; if (typeof document === 'undefined') return null;
  const n = 256, k = n / (HER.wide * 1.24), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); if (!g) return null;
  // (only the shadow of the shape falls into the picture: the shape itself stands outside it)
  g.shadowColor = '#070e20'; g.shadowBlur = 5; g.shadowOffsetX = n * 2; g.fillStyle = '#000'; g.translate(n / 2 - n * 2, n / 2); g.scale(k, k); herWings(g, 1, (i / (HER_BEATS - 1)) * 2 - 1); g.fill(); herPics[i] = c; return c;
}
/** is all of the view under our own night by now: then nothing of the world's is painted beneath it */
export const nightStands = (): boolean => painted() && !!night(0);
/** the night behind it all, as high as the picture and always a little higher; it hardly moves. And the moon, a thing of its own at `m`, `r` great */
export function paintNight(ctx: G, v: { x: number; y: number; w: number; h: number }, m?: { x: number; y: number; r: number }): void {
  seen.x0 = v.x; seen.x1 = v.x + v.w; seen.y0 = v.y; seen.y1 = v.y + v.h; const f = night(0); if (!f) { ctx.fillStyle = '#17305a'; ctx.fillRect(v.x - 2, v.y - 2, v.w + 4, v.h + 4); return; }
  // (where the moon is, the open sky between the rocks)
  const k = Math.max((v.h * 1.02) / f.height, (v.w * 0.5) / f.width), w = f.width * k, off = m ? 950 * k - v.w / 2 + (v.x + v.w / 2 - m.x) * 0.06 : v.x * 0.06, top = v.y - v.h * 0.01;
  // (so much of it as the view, or the box x0, x1, y0, y1 in it, has: cut out of the picture, so nothing is laid that nobody sees)
  const lay = (p: HTMLImageElement, x0: number, x1: number, y0: number, y1: number): void => {
    for (let i = Math.floor((off + x0 - v.x) / w); i * w < off + x1 - v.x; i++) { const at = v.x - off + i * w, a = Math.max(0, Math.floor((x0 - at) / k)), b = Math.min(p.width, Math.ceil((x1 - at) / k)), c = Math.max(0, Math.floor((y0 - top) / k)), d = Math.min(p.height, Math.ceil((y1 - top) / k)); if (b > a && d > c) ctx.drawImage(p, a, c, b - a, d - c, at + a * k, top + c * k, (b - a) * k + (b === p.width ? 0.6 : 0), (d - c) * k); }
  };
  lay(f, v.x, v.x + v.w, v.y, v.y + v.h); if (!m) return;
  // (the moon stands behind the far rocks: where it is in the picture, they are laid once more, before it)
  moonAt(m.x, m.y); const q = night(1), l = night(2), r = m.r / 228.5, x0 = Math.max(v.x, m.x - 548 * r), x1 = Math.min(v.x + v.w, m.x + 548 * r), y1 = Math.min(v.y + v.h, m.y + 403 * r); if (!q || !l || x0 >= x1 || y1 <= v.y) return;
  ctx.drawImage(q, m.x - 548 * r, m.y - 317 * r, q.width * r, q.height * r); lay(l, x0, x1, Math.max(v.y, top + 336 * k), y1);
}
