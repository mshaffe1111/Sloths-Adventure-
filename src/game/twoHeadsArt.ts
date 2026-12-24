/**
 * twoHeadsArt: 7-4's two great heads he rides, and the two bodies that wait for them (ART-W6's drawing and picture, reference/art/w7-heads and w7-paint on t-art-w6; here every part comes out of the one
 * picture, src/assets/w7/heads.webp, ENG-W7HEAD).
 *
 * WHO IS WHO, by shape alone:   0  the ROUND one: a ball, honey stone, a wide smile; its body is round and has a round bowl between the shoulders
 *                               1  the THREE-CORNERED one: red stone, a long nose; its body is square-cut and has a notch there that its corner fits
 * The three-cornered stone is a shape of one width: however it is turned it stands exactly 128 high, and once round it has gone as far as the ball. So the engine rolls both alike (HEAD.r 64)
 * and he stands level on both; only its middle goes up and down (`middle`), and it waddles.
 * Units: the game's pixels. A head: (x, y) the middle of the ball, the floor at y + 64, his feet at y - 64. A body: (x, y) the floor under it. Every part lies in the picture at twice its size.
 * The stone turns, the light and the face do not. Pictures only: when and where is the engine's.
 */
import { trackAtlas } from './atlasLoader.ts';
import PARTS from '../assets/w7/heads.json' with { type: 'json' };

export const TWO_HEADS_URL = new URL('../assets/w7/heads.webp', import.meta.url).href;
/** a part: its box in the picture (x, y, w, h), and in the game's px about its own middle */
export const TWO_HEADS_PARTS = PARTS as unknown as Record<string, readonly number[]>;
let sheet: HTMLImageElement | null = null, ready = false;
/** the picture is in (till then the gray heads stand in: headArt.ts) */
export const twoHeadsReady = () => ready;
/** asked as the stage is built (the title card waits for it), and by every draw: whatever let it go, it comes back */
export function loadTwoHeads(): void {
  if (sheet || typeof Image === 'undefined') return;
  sheet = new Image(); const gone = () => { sheet = null; ready = false; };
  trackAtlas(sheet, TWO_HEADS_URL, () => { ready = true; }, gone, gone);
}
/** a part, with its middle at (x, y) */
function at(ctx: C, name: string, x: number, y: number, turn = 0, kx = 1, ky = 1) {
  const p = TWO_HEADS_PARTS[name]; if (!ready || !sheet || !p) return;
  ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); if (kx !== 1 || ky !== 1) ctx.scale(kx, ky); ctx.drawImage(sheet, p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]); ctx.restore();
}

type C = CanvasRenderingContext2D;
export type Kind = 0 | 1;
const clamp = (v: number) => Math.max(0, Math.min(1, v)), mix = (a: number, b: number, u: number) => a + (b - a) * u, ease = (u: number) => u * u * (3 - 2 * u);
const R = 64, TAU = Math.PI * 2, THIRD = TAU / 3;
// ---------------- the two shapes
/** the three-cornered one: its corners `ARM` from its middle, each rounded by `NUB`; the sides are arcs about the corner across */
const NUB = 15, WIDE = 128 - 2 * NUB, ARM = WIDE / Math.sqrt(3);
/** how far its edge is from its middle, toward `a` off a corner (rad) */
const reach = (a: number) => { const q = Math.abs((((a + THIRD / 2) % THIRD) + THIRD) % THIRD - THIRD / 2); return q <= Math.PI / 6 ? ARM * Math.cos(q) + NUB : 128 - ARM * Math.cos(Math.PI / 3 - q) - NUB; };
/** its middle over the ball's middle (px, down is +): so that it stands on the floor, whichever way it is turned */
export const middle = (kind: Kind, turn: number) => (kind ? R - reach(Math.PI - turn) : 0);
/** the turn at which it sits in its body: a corner down */
export const SEAT = [0, Math.PI / 3] as const;
// ---------------- a head
/** the stone that turns: no light on it, or the light would go round with it */
const ball = (kind: Kind) => `roller${kind}`;
/** the moss on it: it turns with the stone, over the light */
const grown = (kind: Kind) => `rollerMoss${kind}`;
/** the light and the line, which stay where they are while the stone turns under them. The three-cornered one's edge moves, so it has eight, each for a piece of a third of a turn */
const LIGHTS = [1, 8] as const;
const light = (kind: Kind, i: number) => `rollerLight${kind}${i}`;
/** an eye: 0 shut, a lid cut in stone; 1 half; 2 open; 3 shut and glad */
const eye = (kind: Kind, k: 0 | 1 | 2 | 3) => `rollerEye${kind}${k}`;
const pupil = () => 'rollerPupil';
const nose = (kind: Kind) => `rollerNose${kind}`;
/** its mouth: round the round one's, short and to one side the other's */
const mouth = (kind: Kind, k: 'calm' | 'oh' | 'glad' | 'sorry') => `rollerMouth${kind}${k}`;
const cheek = () => 'rollerCheek';
const brow = (kind: Kind) => `rollerBrow${kind}`;

export interface HeadState {
  /** each eye: 0 shut .. 1 open */ open?: readonly [number, number]; /** the way it means to go (-1..1) */ look?: number; /** how flat a landing has it (0..1) */ press?: number; /** its mouth, open (0..1) */ oh?: number;
  /** it bumped its nose (0..1) */ sorry?: number; /** it has its body again (0..1) */ glad?: number; /** how it leans on its body, asleep against its friend (rad) */ tilt?: number;
}
/** a head as it is now: (x, y) as the engine's ball has it, `turn` how far round it has gone (rad) */
export function drawRoller(ctx: C, kind: Kind, x: number, y: number, turn: number, s: HeadState = {}) {
  const press = s.press ?? 0, look = s.look ?? 0, glad = clamp(s.glad ?? 0), sorry = clamp(s.sorry ?? 0), open = s.open ?? [0, 0], oh = s.oh ?? 0, m = middle(kind, turn);
  ctx.save(); ctx.translate(x, y + R); if (s.tilt) ctx.rotate(s.tilt); ctx.scale(1 + 0.05 * press, 1 - 0.05 * press); ctx.translate(0, m - R);
  at(ctx, ball(kind), 0, 0, turn);
  if (kind) { const step = THIRD / LIGHTS[1], u = ((turn % THIRD) + THIRD) % THIRD, i = Math.round(u / step); at(ctx, light(1, i % LIGHTS[1]), 0, 0, u - i * step); } else at(ctx, light(0, 0), 0, 0);
  at(ctx, grown(kind), 0, 0, turn);
  // the face stays upright, and slides over to the side it looks
  const f = look * 10, sit = kind ? 20 : 22, ey = kind ? -9 : -11; ctx.translate(f, 0);
  if (!kind) for (const d of [-1, 1]) at(ctx, cheek(), d * 31, 10);
  for (const i of [0, 1] as const) {
    const ex = (i ? sit : -sit), o = open[i], k = glad > 0.4 ? 3 : o < 0.06 ? 0 : o < 0.7 ? 1 : 2, d = i ? 1 : -1;
    at(ctx, eye(kind, k), ex, ey);
    if (k === 1 || k === 2) at(ctx, pupil(), ex + look * 5, ey + (k === 1 ? 4.5 : -0.5), 0, 1, k === 1 ? 0.72 : 1);
    if (k) at(ctx, brow(kind), ex, ey - 18 - (oh + glad) * 2 + sorry * 2, d * (sorry * 0.42 + (kind ? 0.1 : 0) - glad * 0.1), d, 1);
  }
  at(ctx, nose(kind), look * 2, kind ? 6 : 4);
  at(ctx, mouth(kind, glad > 0.4 ? 'glad' : oh > 0.35 ? 'oh' : sorry > 0.4 ? 'sorry' : 'calm'), kind ? look * 2 + (glad > 0.4 || oh > 0.35 ? 0 : 3) : 0, kind ? 32 : 26);
  ctx.restore();
}

// ---------------- a body
/** sitting it is 228 to its rim and 356 with its head on; it gets up by `rise`; its arms: shoulder, elbow, palm */
export const KEEPER = { rise: 100, seat: 228, upper: 100, fore: 104, palm: 84 } as const;
/** `fist`: the hand is shut round a vine there, not held out flat */
export interface At { x: number; y: number; fist?: boolean }
export interface KeeperPose { /** 0 sits .. 1 stands */ up?: number; /** its left and its right hand (as we see them): where the middle of the palm's flat top is; none: on its knee */ hands?: readonly [At | null, At | null]; /** its breath (s) */ t?: number }
const DEPTH = [30, 46] as const; // (how deep the hollow between its shoulders is)
/** the foot of its head, seated, under the height it sits at (px) */
export const KEEPER_DEEP = [0, 16] as const;
const torso = (kind: Kind) => `keeperBody${kind}`;
/** the head's shade on its own chest */
const chin = () => 'keeperChin';
/** shin and foot, the knee at the top: (0, 0) on the floor */
const leg = (kind: Kind) => `keeperLeg${kind}`;
/** what shows of its thigh once it stands, behind the body: from the knee (0, 0) up */
const thigh = (kind: Kind) => `keeperThigh${kind}`;
/** the upper arm and the forearm: from (0, 0) down */
const upper = (kind: Kind) => `keeperUpper${kind}`;
const fore = (kind: Kind) => `keeperFore${kind}`;
/** its hand on its knee, from the front; the right one */
const paw = (kind: Kind) => `keeperPaw${kind}`;
/** its hand laid on the floor, palm up, a low step: (0, 0) the middle of its flat top, the floor 16 to 18 px under it; the wrist comes in at the left, the fingers curl up at the right */
const lay = (kind: Kind) => `keeperLay${kind}`;
/** its open palm, a thing to stand on: (0, 0) the middle of its flat top, `KEEPER.palm` wide; the thumb on the side of its head */
const palm = (kind: Kind) => `keeperPalm${kind}`;

/** a fist round a vine: (0, 0) its middle, the vine goes up and down behind it, the wrist below */
const fist = (kind: Kind) => `keeperFist${kind}`;
/** where things are on it now: the lowest point of its hollow, its head's ball, a shoulder (d -1 left, 1 right), a hand on its knee, how far its palm can go from the shoulder */
export function keeperAt(kind: Kind, x: number, y: number, s: KeeperPose = {}) {
  const up = ease(clamp(s.up ?? 0)), sigh = Math.sin((s.t ?? 0) * 1.5) * 1.4, rest = y - KEEPER.seat - KEEPER.rise * up + DEPTH[kind] - 30 + sigh;
  return { /** the head's ball: its middle, and how it is turned */ head: { x, y: rest - R, turn: SEAT[kind] }, rest, shoulder: (d: 1 | -1): At => ({ x: x + d * 100, y: rest + 14 }), knee: (d: 1 | -1): At => ({ x: x + d * 60, y: y - 116 }), far: KEEPER.upper + KEEPER.fore - 6 };
}
/** a hand on its way from the knee (u 0) to `to` (u 1): out and round, never through its own belly. Under 0.3 give the pose no hand at all: it still lies on the knee */
export function keeperHand(kind: Kind, x: number, y: number, s: KeeperPose, d: 1 | -1, to: At, u: number): At | null {
  if (u < 0.3) return null;
  const a = keeperAt(kind, x, y, s).knee(d), k = ease((u - 0.3) / 0.7), side = Math.sign(to.x - x) || d; return { x: mix(a.x + d * 44, to.x, k) + side * 46 * Math.sin(k * Math.PI), y: mix(a.y - 10, to.y, k) };
}
/** its trunk and its legs; (x, y) the floor under it, `rest` the lowest point of its hollow. `up` how far it stands (0..1). `head`: draw it now, over the hollow */
export function drawTrunk(ctx: C, kind: Kind, x: number, y: number, rest: number, up: number, head?: () => void) {
  // (sitting, its knees are before its belly; once it stands the belly hangs over them)
  const stands = up > 0.9, legs = () => { for (const d of [-1, 1] as const) at(ctx, leg(kind), x + d * 54, y, 0, d, 1); };
  if (up > 0.05) for (const d of [-1, 1] as const) at(ctx, thigh(kind), x + d * 54, y - 96, 0, d, 1);
  if (stands) legs();
  at(ctx, torso(kind), x, rest);
  if (head) { at(ctx, chin(), x, rest); head(); }
  if (!stands) legs();
}
/** an arm from the shoulder (sx, sy) to the wrist (wx, wy); its elbow out and down, the way elbows hang. `free` 0 the hand lies on the knee .. 1 it holds something; `tuck` 0..1 its elbow is
 *  at its waist, the hand held out to the side; `under` 0..1 its elbow is under its hand, which is held up to us */
export function drawArm(ctx: C, kind: Kind, sx: number, sy: number, wx: number, wy: number, d: 1 | -1, free: number, tuck = 0, under = 0) {
  const dx = wx - sx, dy = wy - sy, L = Math.hypot(dx, dy),
    // (a near hand: the elbow comes toward us, and the arm looks shorter; it never sticks out like a wing)
    near = Math.max(0.66, Math.min(1, (L / (KEEPER.upper + KEEPER.fore)) * 1.3)), U = KEEPER.upper * near, F = (KEEPER.fore - 4) * near, far = Math.min(U + F - 0.5, Math.max(Math.abs(U - F) + 1, L)), way = Math.atan2(dy, dx), bend = Math.acos(Math.max(-1, Math.min(1, (U * U + far * far - F * F) / (2 * U * far))));
  let u = 0, other = 0, best = -Infinity; for (const b of [-bend, bend]) { const v = (-0.4 + 1.4 * free) * Math.sin(way + b) + 0.9 * d * Math.cos(way + b); if (v > best) { best = v; u = way + b; other = way - b; } }
  let ex = sx + Math.cos(u) * U, ey = sy + Math.sin(u) * U;
  if (tuck > 0) { ex = mix(ex, sx + Math.cos(other) * U, tuck); ey = mix(ey, sy + Math.sin(other) * U, tuck); }
  if (under > 0) { let a = 0.1; const at0 = (q: number) => [sx + d * Math.sin(q) * KEEPER.upper, sy + Math.cos(q) * KEEPER.upper] as const; while (a < 2.6 && Math.hypot(at0(a)[0] - wx, at0(a)[1] - wy) > KEEPER.fore - 4) a += 0.02; const [qx, qy] = at0(a); ex = mix(ex, qx, under); ey = mix(ey, qy, under); }
  const up = Math.hypot(ex - sx, ey - sy) / KEEPER.upper, on = Math.max(0.3, Math.hypot(wx - ex, wy - ey) / (KEEPER.fore - 4));
  at(ctx, fore(kind), ex, ey, Math.atan2(wy - ey, wx - ex) - Math.PI / 2, d, on); at(ctx, upper(kind), sx, sy, Math.atan2(ey - sy, ex - sx) - Math.PI / 2, d, up);
}
/** where the wrist of a hand is. `knee`: on its knee (x, y the knuckles), or patting; `lay`: palm up on the floor; `palm`: palm up in the air (x, y the middle of its flat top); `fist`: round a vine (x, y its middle). `f` the way the fingers point, 1 right */
export type HandKind = 'knee' | 'lay' | 'palm' | 'fist';
export const wristOf = (h: HandKind, x: number, y: number, f: 1 | -1): At => (h === 'lay' ? { x: x - f * 42, y: y - 4 } : { x, y: y + (h === 'palm' ? 43 : h === 'fist' ? 42 : 6) });
export function drawHand(ctx: C, kind: Kind, h: HandKind, x: number, y: number, f: 1 | -1) { at(ctx, h === 'lay' ? lay(kind) : h === 'palm' ? palm(kind) : h === 'fist' ? fist(kind) : paw(kind), x, y, 0, f, 1); }
/** the body as it is now, in one go. `head`: draw it between (the arms go in front of it); it gets the ball's middle and turn */
export function drawKeeper(ctx: C, kind: Kind, x: number, y: number, s: KeeperPose = {}, head?: (x: number, y: number, turn: number) => void) {
  const q = keeperAt(kind, x, y, s);
  drawTrunk(ctx, kind, x, y, q.rest, s.up ?? 0, head && (() => head(q.head.x, q.head.y, q.head.turn)));
  for (const d of [-1, 1] as const) {
    const to = s.hands?.[d < 0 ? 0 : 1] ?? null, a = q.shoulder(d), h = to ?? q.knee(d), what: HandKind = !to ? 'knee' : to.fist ? 'fist' : y - h.y < 40 ? 'lay' : 'palm', f = (what === 'knee' ? d : h.x > x ? 1 : -1) as 1 | -1, w = wristOf(what, h.x, h.y, f);
    drawArm(ctx, kind, a.x, a.y, w.x, w.y, d, to ? 1 : 0, what === 'lay' ? 1 : 0, what === 'palm' ? 1 : 0); drawHand(ctx, kind, what, h.x, h.y, f);
  }
}
/** a run of the green vine (it repeats, 210 px), laid along a way from its end up, a slice to each step. A point's third number: how thick it is there (1 whole): with it the stem goes bare, for a bend */
const RUN = 210;
let dryVine: HTMLCanvasElement | null = null, dryOf: HTMLImageElement | null = null;
/** the same vine withered, gray and brown: green is what he can climb, and curled up it is not yet (the lead, 12-24) */
function dried(): HTMLCanvasElement | null {
  if (dryOf === sheet && dryVine) return dryVine; if (!sheet || typeof document === 'undefined') return null;
  const p = TWO_HEADS_PARTS.twoVine, c = document.createElement('canvas'), q = c.getContext('2d'); if (!q) return null; c.width = p[2]; c.height = p[3];
  q.drawImage(sheet, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); q.globalCompositeOperation = 'color'; q.fillStyle = '#7d7466'; q.fillRect(0, 0, p[2], p[3]); q.globalCompositeOperation = 'destination-in'; q.drawImage(sheet, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]);
  dryOf = sheet; return (dryVine = c);
}
/** `dry`: how withered it is (1 gray .. 0 green) */
export function drawVineRun(ctx: C, way: ReadonlyArray<readonly [number, number, number?]>, dry = 0) {
  const gray = dry > 0.01 ? dried() : null, was = ctx.globalAlpha;
  if (!gray || dry < 0.99) vineRun(ctx, way);
  if (gray) { ctx.globalAlpha = was * dry; vineRun(ctx, way, gray); ctx.globalAlpha = was; }
}
function vineRun(ctx: C, way: ReadonlyArray<readonly [number, number, number?]>, other?: HTMLCanvasElement) {
  const q = TWO_HEADS_PARTS.twoVine, p = other ? [0, 0, ...q.slice(2)] : q, k = p[2] / p[6], im = other ?? sheet; if (!ready || !im) return; let done = 0;
  for (let i = 1; i < way.length; i++) {
    const [ax, ay] = way[i - 1], [bx, by] = way[i], L = Math.hypot(bx - ax, by - ay); if (L < 0.01) continue;
    let from = RUN - (done % RUN) - L; if (from < 0) { done += RUN - (done % RUN); from = RUN - L; }
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax) + Math.PI / 2); const z = way[i][2]; if (z === undefined) ctx.drawImage(im, p[0], p[1] + from * k, p[2], L * k, p[4], -L - 0.4, p[6], L + 0.8); else ctx.drawImage(im, p[0] + (-p[4] - 8) * k, p[1] + from * k, 16 * k, L * k, -8 * z, -L - 1.2, 16 * z, L + 2.4); ctx.restore(); done += L;
  }
}
