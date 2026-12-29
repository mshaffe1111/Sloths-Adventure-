/**
 * canopyPaint: 9-3 IN PAINT (ART-W6, 12-27; reference/art/w9-stick; the lead's yes to the insect, 12-27): the walking stick with its faces and its leaf, the branches an ember burns black, the roof of leaves and the bough in it, Pokey with
 * the pot over his head. On a stage that is not gray the two pieces of 9-3 (emberBranchPiece.ts, stickInsectPiece.ts) draw these in the same places; till the sheet is in, their plain shapes. The rules know nothing of it. One sheet, two dots a px.
 * How two become one: the lower of two twigs has its round end whole, the upper lies over it with an open one: so a knee is a thicker place in the wood, at any angle, and no pin.
 */
import { trackAtlas } from './atlasLoader.ts';
import { CANOPY_ART } from './canopyPaintData.ts';
import type { ClawRoot, StiltRoot } from './clawRoot.ts';
import type { Bark } from './emberBranch.ts';
import { bones, kneeOf, POSE, type StickLook } from './stickPose.ts';

type G = CanvasRenderingContext2D;
type Name = keyof typeof CANOPY_ART;
let im: HTMLImageElement | null = null, there = false, painted = false;
function load(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-canopy.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
/** (said by its pieces as a stage starts) */
export const wearCanopy = (paint: boolean): void => { painted = paint; if (paint) load(); };
export const inCanopy = (): boolean => painted && load();
/** a picture with its own point (canopyPaintData.ts) at x, y, so many times as wide and high */
function stamp(g: G, n: Name, x: number, y: number, kx = 1, ky = 1): void { const [sx, sy, sw, sh, px, py] = CANOPY_ART[n]; g.drawImage(im!, sx, sy, sw, sh, x - px * kx, y - py * ky, (sw / 2) * kx, (sh / 2) * ky); }
/** ... turned (radians) about that point */
function turned(g: G, n: Name, x: number, y: number, a: number, kx = 1, ky = 1): void { g.save(); g.translate(x, y); g.rotate(a); stamp(g, n, 0, 0, kx, ky); g.restore(); }
/** only a part of a picture: from `u` px on, `du` wide, and from `v` px down, `dv` high; its left upper corner at x, y, drawn `w` wide */
function cut(g: G, n: Name, x: number, y: number, u: number, du: number, v: number, dv: number, w = du): void { const [sx, sy] = CANOPY_ART[n], k = n === 'roof-mass' || n === 'deep-0' || n === 'deep-1' ? 1 : 2; g.drawImage(im!, sx + u * k, sy + v * k, du * k, dv * k, x, y, w, dv); }

// ───────────── the walking stick ─────────────
/** a thigh and a shin are painted this long, for the low leaves and for the high ones (px); their ends, this far in, keep their shape, and only what lies between is drawn out */
const LONG = { thigh: { s: 78, l: 128 }, shin: { s: 82, l: 144 } } as const, KEEP = 20;
/** a twig from its upper joint to its lower one; `down`: its lit side would look to the ground, so it is turned over */
function twig(g: G, part: 'thigh' | 'shin', far: boolean, a: readonly [number, number], b: readonly [number, number], down: boolean): void {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), size = d > (LONG[part].s + LONG[part].l) / 2 ? 'l' : 's', n = `${part}-${size}${far ? 1 : 0}` as Name, [sx, sy, sw, sh, px, py] = CANOPY_ART[n], L = LONG[part][size], w = sw / 2, h = sh / 2, a0 = px + KEEP, b0 = px + L - KEEP, k = Math.max(0.05, (d - 2 * KEEP) / (L - 2 * KEEP));
  g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); if (down) g.scale(1, -1);
  if (Math.abs(k - 1) < 0.04) g.drawImage(im!, sx, sy, sw, sh, -px, -py, w, h);
  else { // (three pieces, each a hair over the next)
    g.drawImage(im!, sx + a0 * 2, sy, (b0 - a0) * 2, sh, KEEP - 0.3, -py, (b0 - a0) * k + 0.6, h);
    g.drawImage(im!, sx, sy, a0 * 2, sh, -px, -py, a0, h); g.drawImage(im!, sx + b0 * 2, sy, sw - b0 * 2, sh, d - KEEP, -py, w - b0, h);
  }
  g.restore();
}
type Look = { lids: Name; mouth: Name; pupil?: Name; whites?: true; turn: number };
const brave = (e: number): Look => ({ lids: e < 0.36 ? 'lids-open1' : e < 0.6 ? 'lids-open2' : e < 0.86 ? 'lids-open3' : 'lids-open4', mouth: e < 0.62 ? 'mouth-wavy' : 'mouth-smile', pupil: 'pupil', turn: 0.07 * (1 - e) });
const FACES: Record<Exclude<StickLook['face'], 'brave'>, Look> = {
  asleep: { lids: 'lids-shut', mouth: 'mouth-wavy', turn: 0.1 }, wide: { lids: 'lids-wide', mouth: 'mouth-o', pupil: 'pupil-small', whites: true, turn: -0.15 }, hides: { lids: 'lids-peep', mouth: 'mouth-wavy', pupil: 'pupil', turn: 0.2 },
  winces: { lids: 'lids-wince', mouth: 'mouth-grit', turn: 0.08 }, glad: { lids: 'lids-glad', mouth: 'mouth-glad', pupil: 'pupil-glad', turn: -0.11 },
};
const EYES = [[-6.5, -3.5], [15, -3.8]] as const;
/** its feet hold the MIDDLE of the bough, its ankle is so far under that (px) */
const ANKLE = 22;
/** one side of its legs; the far one stands behind its body */
function legs(g: G, q: StickLook, far: boolean): void {
  for (const l of q.legs) {
    if (l.far !== far) continue;
    const [fx, fy] = l.foot, ankle = [fx, fy + ANKLE] as const, { thigh, shin } = bones(q.y - POSE.sinks * q.hides - (fy - POSE.lifts * l.up) - POSE.bough.in), knee = kneeOf(l.hip, ankle, thigh, shin, l.way), down = l.way < 0;
    stamp(g, far ? 'foot-1' : 'foot-0', fx, fy + ANKLE); twig(g, 'shin', far, knee, ankle, down); twig(g, 'thigh', far, l.hip, knee, down);
  }
}
/** all of it (stickInsectPiece.ts `look`), but its leaf when that is open (paintBrolly) */
export function paintStick(g: G, q: StickLook, t: number): void {
  const k = (q.x1 - q.x0) / POSE.long, was = g.globalAlpha;
  legs(g, q, true); stamp(g, 'body', q.x0, q.y, k, 1);
  for (const [n, at, a] of [['sprig-1', 62, -0.17], ['sprig-0', 152, 0], ['sprig-1', 288, 0.07]] as const) turned(g, n, q.x0 + at * k, q.y + 2.5, a + (q.wind ? -0.85 + 0.12 * Math.sin(t * 26 + at) : 0.05 * Math.sin(t * 1.7 + at)));
  for (const m of q.marks) { const x = q.x0 + m.at, y = m.side > 0 ? q.y + 5 : q.y + q.thick - 5; g.globalAlpha = was * q.marked; stamp(g, 'mark', x, y, 1, m.side); const hot = Math.max(0, 1 - m.t / 1.1); if (hot > 0) { g.globalAlpha = was * q.marked * hot; stamp(g, 'mark-hot', x, y, 1, m.side); } g.globalAlpha = was; }
  legs(g, q, false);
  const f = q.face === 'brave' ? brave(q.brave) : FACES[q.face], flat = q.hides > 0.5 || q.face === 'asleep', [hx, hy] = q.head, up = q.face === 'hides' ? 0.45 : -0.3;
  g.save(); g.translate(hx, hy); g.rotate(f.turn);
  if (!flat) { turned(g, 'feeler-up', 6, -18, -0.21 + 0.06 * Math.sin(t * 3)); turned(g, 'feeler-up', 16, -14, 0.24 + 0.06 * Math.sin(t * 3 + 2)); }
  stamp(g, 'head', 0, 0); if (f.whites) stamp(g, 'eyes-wide', 0, 0);
  if (f.pupil) for (const [x, y] of EYES) stamp(g, f.pupil, x + 3.1 * q.looks, y + 2.2 * up);
  stamp(g, f.lids, 0, 0); stamp(g, f.mouth, 0, 0);
  if (flat) for (const [x, y, a] of [[-2, -23, 0.17], [8, -24, 0.05]] as const) { g.save(); g.translate(x, y); g.rotate(a); g.scale(-1, 1); stamp(g, 'feeler-flat', 0, 0); g.restore(); }
  if (q.leaf === 'down') stamp(g, 'hood', 0, 0); else if (q.leaf === 'hat' && q.open <= 0.02) q.face === 'wide' ? turned(g, 'hat', 6, -44, -0.42) : turned(g, 'hat', 1, -24, -0.16 + 0.03 * Math.sin(t * 2));
  g.restore();
}
/** its leaf, open over them both or over its tail end: from `cx - half` to `cx + half`, its edge at `cy`; the stalk from its head at hx, hy. `open` 0..1 */
export function paintBrolly(g: G, hx: number, hy: number, cx: number, cy: number, half: number, open: number, tail: boolean): void {
  const end = cx + half * 0.42, path = () => { g.beginPath(); g.moveTo(hx - 4, hy - 20); if (tail) g.bezierCurveTo(hx - 6, hy - 60 - 60 * open, end + 90 * open, cy - 46 * open, end, cy - 4); else g.bezierCurveTo(hx + 22 * open, hy - 30, end + 40 * open, cy + 30 * open, end, cy - 4); };
  g.lineCap = 'round'; path(); g.strokeStyle = '#26401f'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#7e9e4c'; g.lineWidth = 4; g.stroke(); g.save(); g.translate(-0.8, -0.8); path(); g.strokeStyle = '#a9c46c'; g.lineWidth = 1.3; g.stroke(); g.restore();
  stamp(g, 'leaf', cx, cy + 1, half / 93, 0.55 + 0.45 * Math.min(1, open * 1.4) * Math.min(1, half / 80));
}

// ───────────── the branches ─────────────
const UNIT = 92, STRIP = 736, SPROUTS = 124;
/** what holds a branch, a great trunk behind it, from the top of the view down to the fire */
export function paintTrunk(g: G, s: Pick<StiltRoot, 'x' | 'w'>, y0: number, y1: number): void { const [, , , h] = CANOPY_ART['branch-trunk'], L = h / 2, k = s.w / 60; for (let y = Math.floor(y0 / L) * L; y < y1; y += L) { const b = Math.min(L, y1 - y); cut(g, 'branch-trunk', s.x - 40 * k, y, 0, 80, 0, b, 80 * k); } }
/** one branch: whole bark, black where an ember has rolled, open and glowing where he stands on it, and a hole where a piece fell; `wind`: the breath before an ember comes. `hold`: the pale leaves on it */
export function paintBranch(g: G, r: ClawRoot, bark: readonly Bark[], holds: number, x0: number, x1: number, t: number, wind: boolean, /** where other wood or a rock begins or ends, level with it */ close: ReadonlyArray<{ x: number; rock: boolean }>, /** the trunks (x) */ through: readonly number[]): void {
  const n = Math.max(1, Math.round((r.x1 - r.x0) / UNIT)), k = (r.x1 - r.x0) / n / UNIT, gone = bark.filter((b) => b.gone);
  // (the whole wood between its scars: from a scar's end to the next one's beginning)
  // (it goes on before the trunk that holds it, for he walks there: the trunk swells out round it, behind; and where the next wood lies close it goes on to that)
  for (const q of r.grown ?? []) { if (q.on !== 'stilt') continue; const x = q.x - q.end * (q.w / 2) - q.end * 74; if (Math.abs(x - (x0 + x1) / 2) > (x1 - x0) / 2 + 120) continue; g.save(); g.translate(x, r.y); g.scale(q.end, 1); stamp(g, 'branch-arm', 0, 0); g.restore(); }
  const L = STRIP * k, [sx, sy, , sh, px, py] = CANOPY_ART['branch-strip'], end = (e: -1 | 1) => { const at = e < 0 ? r.x0 : r.x1, near = close.find((q) => (e < 0 ? at - q.x : q.x - at) >= 0 && Math.abs(at - q.x) < 24); return near ?? null; }, l = end(-1), m = end(1), a0 = l ? l.x - (l.rock ? 2 : 0) : r.x0, b0 = m ? m.x + (m.rock ? 2 : 0) : r.x1; let from = a0;
  for (const b of [...gone, { x0: b0, x1: b0 }]) {
    for (let i = Math.floor((Math.max(from, x0) - r.x0) / L); r.x0 + i * L < Math.min(b.x0, x1); i++) { const at = r.x0 + i * L, p = Math.max(from, at), q = Math.min(b.x0, at + L); if (q - p > 0.05) g.drawImage(im!, sx + ((p - at) / k + px) * 2, sy, ((q - p) / k) * 2, sh, p, r.y - py, q - p + 0.6, sh / 2); }
    from = Math.max(from, b.x1);
  }
  // (on a rock its torn end lies on the rock's shoulder)
  if (!m || m.rock) stamp(g, 'branch-cap', b0 - 0.7, r.y); if (!l || l.rock) { g.save(); g.translate(a0 + 0.7, r.y); g.scale(-1, 1); stamp(g, 'branch-cap', 0, 0); g.restore(); }
  for (const x of through) if (x > a0 - 8 && x < b0 + 8 && x > x0 - 30 && x < x1 + 30) stamp(g, 'branch-wrap', Math.max(a0 + 4, Math.min(b0 - 4, x)), r.y); // (its trunk has grown over it there)
  bark.forEach((b, i) => {
    if (b.x1 < x0 || b.x0 > x1) return; const kx = (b.x1 - b.x0) / UNIT, v = i % 3;
    if (b.gone) { // (a hole: the land shows through; at either end the wood burnt off, and along the belly the one thin fibre that still holds a hand)
      const [sx, sy, , sh, px, py] = CANOPY_ART[`branch-strand-${i % 2}` as Name]; g.drawImage(im!, sx + px * 2, sy, UNIT * 2, sh, b.x0, r.y - py, b.x1 - b.x0, sh / 2); return;
    } if (!b.black) return;
    const u = Math.min(1, b.stood / holds), j = u > 0 ? Math.sin(t * 60 + i) * 1.1 : 0; stamp(g, `branch-black-${v}` as Name, b.x0 + j, r.y, kx);
    if (u > 0) { const a = g.globalAlpha; g.globalAlpha = a * (0.45 + 0.55 * u); stamp(g, `branch-glow-${v}` as Name, b.x0 + j, r.y, kx); g.globalAlpha = a; }
  });
  for (const b of gone) { if (!gone.some((q) => Math.abs(q.x1 - b.x0) < 2)) stamp(g, 'branch-char', b.x0 - 0.7, r.y); if (!gone.some((q) => Math.abs(q.x0 - b.x1) < 2)) { g.save(); g.translate(b.x1 + 0.7, r.y); g.scale(-1, 1); stamp(g, 'branch-char', 0, 0); g.restore(); } }
  for (const q of r.stumps ?? []) if (q.x1 > x0 - 70 && q.x0 < x1 + 70) stamp(g, 'branch-stump', q.x0, r.y, (q.x1 - q.x0) / 56, 1);
  let i = 0; for (let x = r.x0 + 60; x < r.x1 - 20; x += SPROUTS, i++) { if (x < x0 || x > x1 || gone.some((b) => x > b.x0 - 4 && x < b.x1 + 4) || (r.stumps ?? []).some((q) => x > q.x0 - 60 && x < q.x1 + 60)) continue; turned(g, `branch-sprout-${i % 2}` as Name, x, r.y + 2, wind ? -1.02 + 0.13 * Math.sin(t * 26 + x) : 0.1 * Math.sin(t * 1.7 + x)); }
}
/** the breath before an ember comes, where it will come out: `k` 0 to about 1 as the moment nears. The ember's own orange with a dark line about it, for a light alone was lost on the pale sky (READ-2, 12-27) */
export function paintWarn(g: G, x: number, y: number, k: number, t: number): void { const u = Math.max(0, Math.min(1.1, k)), z = (0.34 + 0.62 * u) * (1 + 0.07 * Math.sin(t * 21)); turned(g, Math.floor(t * 9) % 2 ? 'branch-warn-1' : 'branch-warn-0', x, y, 0.12 * Math.sin(t * 13), z, z); }
/** a piece of its bark on its way down */
export function paintBits(g: G, x: number, y: number, w: number): void { const k = w / UNIT; stamp(g, 'branch-bit-0', x, y, k, 1); stamp(g, 'branch-bit-1', x + w * 0.52, y + 9, k, 1); }
/** the stub of a branch from x0, its top at y, that comes out of what stands at its right: out of there at `root` */
export function paintStub(g: G, x0: number, root: number, y: number): void { g.save(); g.translate(root, y); g.scale(-1, 1); stamp(g, 'branch-stub', 0, 0, (root - x0) / 84, 1); g.restore(); }
/** a thin twig out of the leaves, from a to b, on which the small flame hangs */
export function paintSwing(g: G, ax: number, ay: number, bx: number, by: number): void { const p = () => { g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax - 6 + (bx - ax) * 0.2, (ay + by) / 2 + 12, bx, by); }; g.lineCap = 'round'; p(); g.strokeStyle = '#26190f'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#8c6a4c'; g.lineWidth = 3.8; g.stroke(); }

// ───────────── the roof ─────────────
/** a stretch of the roof: x0 to x1, its underside at y; `wood`: an insect hangs there, so there is a bough */
export interface RoofSeen { x0: number; x1: number; y: number; wood: boolean }
const EDGE = 130, UNDER = 172, RUN = 552, MASS = 276, OUT = 62;
/** the whole roof, as much of it as is seen: over its underside dark leaves, up out of the picture; a round end where nothing goes on beside it */
export function paintRoof(g: G, roofs: readonly RoofSeen[], v: { x0: number; x1: number; y0: number; y1: number }): void {
  for (const r of roofs) {
    if (r.x1 < v.x0 - OUT || r.x0 > v.x1 + OUT || r.y + 50 < v.y0) continue;
    const beside = (e: -1 | 1) => { const q = roofs.find((o) => o !== r && Math.abs((e < 0 ? o.x1 : o.x0) - (e < 0 ? r.x0 : r.x1)) < 5); return q ? q.y : -Infinity; }, a = Math.max(r.x0, v.x0), b = Math.min(r.x1, v.x1), low = r.y - EDGE + 62;
    for (let y = Math.floor(v.y0 / MASS) * MASS; y < low; y += MASS) for (let x = Math.floor(a / MASS) * MASS; x < b; x += MASS) { const p = Math.max(a, x), q = Math.min(b, x + MASS), c = Math.max(v.y0, y), d = Math.min(low, y + MASS); if (q > p && d > c) { const [mx, my] = CANOPY_ART['roof-mass'], w = q - p, h = d - c; g.drawImage(im!, mx + p - x, my + c - y, w, h, p, c, w + 0.7, h + 0.7); } }
    const n: Name = r.wood ? 'roof-bough' : 'roof-low', ends = [-1, 1].map((e) => beside(e as -1 | 1) < r.y - 8) as [boolean, boolean], l = Math.max(a, r.x0 + (ends[0] ? 96 : 0)), m = Math.min(b, r.x1 - (ends[1] ? 96 : 0));
    for (let x = Math.floor(l / RUN) * RUN; x < m; x += RUN) { const p = Math.max(l, x), q = Math.min(m, x + RUN); if (q > p) cut(g, n, p, r.y - EDGE, p - x, q - p, 0, UNDER, q - p + 0.5); }
    for (const e of [-1, 1] as const) {
      const at = e < 0 ? r.x0 : r.x1, top = Math.max(v.y0 - 4, beside(e) - 40); if (!ends[e < 0 ? 0 : 1] || at < v.x0 - 180 || at > v.x1 + 180) continue;
      // (no ruler cut it: bunches of leaves stand out of its end, each by its own place, and thin boughs look out; one bunch lies over every joint)
      const own = (n: number) => { const q = Math.sin(at * 0.137 + n * 74.7) * 43758.5; return q - Math.floor(q); }, joint = r.y - EDGE + 6; g.save(); g.translate(at, 0); g.scale(-e, 1); // (painted for its left end)
      for (let i = 0, y = joint - 176 - 60 * own(9); y > top + 70; i++, y -= 270 + 120 * own(i + 20)) if (y < v.y1 + 60) stamp(g, i % 2 ? 'roof-spray-1' : 'roof-spray-0', 6, y);
      for (let y = Math.floor(top / MASS) * MASS; y < r.y - EDGE + 14; y += MASS) { const c = Math.max(top, y), d = Math.min(r.y - EDGE + 14, y + MASS); if (d > c) cut(g, 'roof-side', -OUT, c, 0, 110, c - y, d - c); }
      stamp(g, 'roof-corner', 0, r.y);
      for (let i = 0, y = joint; y > top - 60; i++, y -= 104 + 58 * own(i + 1)) if (y < v.y1 + 90) stamp(g, own(i + 40) < 0.5 ? 'roof-clump-0' : 'roof-clump-1', 12 - (i % 2 ? 26 : 6) * (0.5 + own(i + 60)), y, 0.78 + 0.34 * own(i + 80));
      if (beside(e) > -Infinity) stamp(g, 'roof-clump-1', 16, beside(e) - 34, 1.1, 0.9);
      if (r.wood) stamp(g, 'roof-wood', 14, r.y); g.restore(); // (an insect's bough looks out there)
    }
  }
}

/** deep in the fire, from y down to y1: its layers go on, each darker, with slabs of crust that glow at their rims; they slide slowly, and the light over them a little faster, the other way */
export function paintDeep(g: G, x0: number, x1: number, y: number, y1: number, t: number): void {
  const [, , w, h] = CANOPY_ART['deep-0'], high = Math.min(h, y1 - y); if (high <= 0) return; if (y1 > y + h) { g.fillStyle = '#420b14'; g.fillRect(x0, y + h - 1, x1 - x0, y1 - y - h + 1); }
  for (const [n, slip] of [['deep-0', t * 5], ['deep-1', -t * 9]] as const) for (let x = Math.floor((x0 - slip) / w) * w + slip; x < x1; x += w) { const p = Math.max(x0, x), q = Math.min(x1, x + w); if (q > p) cut(g, n, p, y, p - x, q - p, 0, high, q - p + 0.5); }
}

/** a bare bough from one roof to the next, where an insect goes between them: its middle from (x0, y0) to (x1, y1) */
export function paintBough(g: G, x0: number, y0: number, x1: number, y1: number): void {
  const long = Math.hypot(x1 - x0, y1 - y0) + 24, [sx, sy, , sh, , py] = CANOPY_ART['roof-stick']; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); for (let x = -12; x < long - 12; x += RUN) { const w = Math.min(RUN, long - 12 - x); g.drawImage(im!, sx, sy, w * 2, sh, x, -py, w + 0.5, sh / 2); } g.restore();
}

// ───────────── the pot ─────────────
/** he holds it up over his head, `k` 0..1 how far; the lid is on his head. His feet at x, y; the pot's rim is then 121 px over them */
export function paintPotUp(g: G, x: number, y: number, k: number, shut: boolean): void { const s = 1 - k; stamp(g, 'pot', x + (shut ? 0.8 : 0), y - 93.5 + 14 * s); stamp(g, shut ? 'hold-shut' : 'hold-look', x, y, 1 + 0.03 * s, 1 - 0.07 * s); turned(g, 'lid', x + 0.7, y - 84 + 6 * s, 0.14); }
