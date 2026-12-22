/**
 * mossSlide — THE MOSS SLIDE (ENG-47A piece 1; World 4's mix, 4-7 "Off the Edge": "the speed comes from the ground, not from pressing").
 *
 * A moss RUN is a wet-moss surface laid as a line of points (x rising), every inner joint rounded by an arc, so a slope runs into a dip,
 * a rise, a crest and a lip with no corner. On it he SLIDES: the ground gives the speed (gravity along the slope, a little drag), left
 * and right do nothing on a slope, and he cannot stop on one. A rise slows him; a near-level stretch (a REST POOL's moss) drags him to a
 * stop, and there, stopped, he may walk as on any ground (onto the next slope, where he slides again). A tap jumps (mossJump: up off the
 * slope with the slide's own speed; a jump never takes his speed across). At a crest sharp enough for his speed he leaves the moss on his
 * own (the centripetal pull outgrows gravity's hold): an inner LIP is such a crest, so a lip THROWS him; the run's end may be a lip too.
 * The other kind of end hands him to the floor that meets it at the same height.
 *
 * The run is sampled once into a table of points every MOSS.ds px along its length, and he is placed by his distance along it, so every
 * step is exact and the same on every replay (the game's loop is a fixed 1/30 s). Pure: no canvas, no engine, no stage ids. The engine
 * (engine.ts, the slide branch), the level check, the bots and the tests all step him with `mossStep`.
 */
import { PHYS } from './physics.ts';
import { RUN } from './cameraFollow.ts';

/** one end of a run: 'ground' hands him to the floor that meets it at the same height; 'lip' throws him off into the air */
export type MossEnd = 'ground' | 'lip';

/** a moss run as a stage lays it (direct/lay.ts Beat.moss) */
export interface MossRun {
  /** the surface's points, x rising (world px; y grows downward) */
  pts: ReadonlyArray<{ x: number; y: number }>;
  /** the radius each inner joint is rounded with (px); unset MOSS.r */
  r?: number;
  /** what the left end and the right end are */
  ends: readonly [MossEnd, MossEnd];
  /** the inner joints (indices into pts) that are LIPS: a crest he is thrown from at speed (two roads: no jump rides the low road on) */
  lips?: readonly number[];
  /** ENG-W5D: its look, when it is not moss: 'icing' (w5FeastLook.ts draws it; pieces/mossPiece.ts leaves it) */
  look?: 'icing';
}

/** Dot's line the first time a valley sets him back (the lead's words, 12-15: a warn line) */
export const MOSS_SETBACK_LINE = "Too slow! Let's ride it again.";

export const MOSS = {
  /** the slide's pull along a slope (px/s² at a sheer face; times the slope's sine) */
  g: 1250,
  /** the moss's drag on a slope (px/s²): small, so speed builds; and under the pull of the gentlest slope that is not level (g x flat,
   *  50), so he can never come to rest on one (at 70 he stopped on a 3° slope, and the basin check read that stop as a way on) */
  drag: 45,
  /** the drag where the moss lies near level (a rest pool): he comes to a stop */
  restDrag: 520,
  /** near level: a slope whose sine is under this (about 2.3°) */
  flat: 0.04,
  /** top speed on the moss (px/s), Normal and Easy (Easy softens, x0.85: the lead's ruling, 12-15) */
  top: { normal: 600, easy: 510 },
  /** the steepest a run may be (degrees; the builder's check) */
  steepest: 32,
  /** the default joint radius (px) */
  r: 90,
  /** an inner LIP's joint radius (px): sharp, so it throws him at any speed over about 250 px/s (v² / r past gravity's hold) */
  lipR: 24,
  /** the table's spacing along the run (px) */
  ds: 2,
  /** sub-steps a frame (the step is a fixed 1/30 s; two halves keep a crest's throw exact at the top speed) */
  sub: 2,
  /** a slope he walks into from its ground end, his feet this far under its surface at most, takes him onto it (px) */
  step: 18,
  /** caught from the air: his feet may cross the surface by this much in a frame and still land on it (px) */
  catch: 40,
  /** stopped in a VALLEY (at rest on level moss that rises both ways: no walk leads on) this long, he is set back to the last flag with
   *  nothing lost, as Easy's soft falls do (the lead's ruling (A), 12-15: valleys and up-ramp lips stay legal, ruling (a) holds) */
  stuck: 1.5,
  /** caught from the air only moving into the surface faster than this (px/s, across it) */
  into: 5,
  /** a hurt on the slide (the lead's ruling, 12-15): his speed times this, no knock-back */
  hurtKeep: 0.6,
} as const;

/** a pickup over a moss run he comes onto is in his reach from this far under its surface to this far over it (px): a jump off the slope's
 *  face rises about 108 px (levelCheck.ts JUMP_RISE) and a little; the level check and flowerReach judge a pickup over a run by this */
export const MOSS_PICK = { over: 130, under: 5 } as const;

/** is (x, y) a pickup over this run within his reach of its surface (MOSS_PICK)? */
export function mossPickup(m: MossPath, x: number, y: number): boolean {
  if (x < m.x0 || x > m.x1) return false;
  const sy = mossAt(m, mossS(m, x)).y;
  return y <= sy + MOSS_PICK.under && y >= sy - MOSS_PICK.over;
}

/** a run made ready: its table along the length */
export interface MossPath {
  run: MossRun;
  /** the length along the surface (px) */
  len: number;
  /** per table row (every MOSS.ds px): x, y, the slope's angle (radians, y down: >0 falls to the right), its curvature (dθ/ds, >0 a crest) */
  x: Float64Array;
  y: Float64Array;
  a: Float64Array;
  k: Float64Array;
  /** the x span */
  x0: number;
  x1: number;
}

const segAng = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.atan2(q.y - p.y, q.x - p.x);

/** lay the run out: straight lines between the points, each inner joint rounded by an arc (shrunk where the lines are short) */
export function mossPath(run: MossRun): MossPath {
  const P = run.pts;
  const R = run.r ?? MOSS.r;
  type El = { kind: 'line'; ax: number; ay: number; bx: number; by: number; len: number } | { kind: 'arc'; cx: number; cy: number; r: number; a0: number; turn: number; len: number };
  const els: El[] = [];
  let sx = P[0].x, sy = P[0].y;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i];
    if (i === P.length - 1) {
      els.push({ kind: 'line', ax: sx, ay: sy, bx: b.x, by: b.y, len: Math.hypot(b.x - sx, b.y - sy) });
      break;
    }
    const c = P[i + 1];
    const t0 = segAng(a, b), t1 = segAng(b, c);
    const turn = t1 - t0;
    const lenIn = Math.hypot(b.x - a.x, b.y - a.y), lenOut = Math.hypot(c.x - b.x, c.y - b.y);
    // (the arc's tangent points sit this far either side of the joint; never more than 45% of either line)
    let r = run.lips?.includes(i) ? MOSS.lipR : R;
    let tl = Math.abs(Math.tan(turn / 2)) * r;
    const room = 0.45 * Math.min(lenIn, lenOut);
    if (tl > room) { r = r * (room / tl); tl = room; }
    const px = b.x - Math.cos(t0) * tl, py = b.y - Math.sin(t0) * tl;
    const qx = b.x + Math.cos(t1) * tl, qy = b.y + Math.sin(t1) * tl;
    els.push({ kind: 'line', ax: sx, ay: sy, bx: px, by: py, len: Math.hypot(px - sx, py - sy) });
    if (Math.abs(turn) > 1e-6 && tl > 1e-6) {
      // (the centre is r off the tangent point, on the side the line turns to)
      const sgn = Math.sign(turn);
      const cx = px - Math.sin(t0) * r * sgn, cy = py + Math.cos(t0) * r * sgn;
      els.push({ kind: 'arc', cx, cy, r, a0: Math.atan2(py - cy, px - cx), turn, len: Math.abs(turn) * r });
    }
    sx = qx; sy = qy;
  }
  const len = els.reduce((s, e) => s + e.len, 0);
  const n = Math.max(2, Math.ceil(len / MOSS.ds) + 1);
  const x = new Float64Array(n), y = new Float64Array(n), a = new Float64Array(n), k = new Float64Array(n);
  let ei = 0, base = 0;
  for (let j = 0; j < n; j++) {
    const s = Math.min(len, j * MOSS.ds);
    while (ei < els.length - 1 && s > base + els[ei].len) { base += els[ei].len; ei++; }
    const e = els[ei];
    const u = e.len > 0 ? Math.max(0, Math.min(1, (s - base) / e.len)) : 0;
    if (e.kind === 'line') {
      x[j] = e.ax + (e.bx - e.ax) * u;
      y[j] = e.ay + (e.by - e.ay) * u;
      a[j] = Math.atan2(e.by - e.ay, e.bx - e.ax);
      k[j] = 0;
    } else {
      const sgn = Math.sign(e.turn);
      const ang = e.a0 + e.turn * u;
      x[j] = e.cx + Math.cos(ang) * e.r;
      y[j] = e.cy + Math.sin(ang) * e.r;
      a[j] = ang + (sgn * Math.PI) / 2;
      k[j] = e.turn / e.len;
    }
  }
  // (the ends are the run's own points, exactly: a ground end hands him to the floor at its height, mossStep)
  x[0] = P[0].x; y[0] = P[0].y;
  x[n - 1] = P[P.length - 1].x; y[n - 1] = P[P.length - 1].y;
  return { run, len, x, y, a, k, x0: P[0].x, x1: P[P.length - 1].x };
}

/** the distance along the run of table row j (every MOSS.ds px; the LAST row is the run's end, nearer than MOSS.ds when the run's length
 *  is not a whole number of rows) */
const rowS = (m: MossPath, j: number) => Math.min(m.len, j * MOSS.ds);

/** the table row at s, and how far to the next (for the lerp); the short last row read as it is (ENG-MOSSEND: read as a whole MOSS.ds
 *  row, the run's end came out short of its last point, on a slope a fraction of a px over the floor there, and the floor never took him) */
function at(m: MossPath, s: number): { i: number; f: number } {
  const n = m.x.length;
  const c = Math.max(0, Math.min(m.len, s));
  const i = Math.min(n - 2, Math.floor(c / MOSS.ds));
  const s0 = rowS(m, i), s1 = rowS(m, i + 1);
  return { i, f: s1 > s0 ? Math.min(1, (c - s0) / (s1 - s0)) : 0 };
}
const lerp = (arr: Float64Array, i: number, f: number) => (f >= 1 ? arr[i + 1] : arr[i] + (arr[i + 1] - arr[i]) * f);

/** where he is at s along the run: x, y (his feet), the slope's angle and curvature there */
export function mossAt(m: MossPath, s: number): { x: number; y: number; a: number; k: number } {
  const { i, f } = at(m, s);
  return { x: lerp(m.x, i, f), y: lerp(m.y, i, f), a: lerp(m.a, i, f), k: f < 0.5 ? m.k[i] : m.k[i + 1] };
}

/** the distance along the run of the surface at x (x inside the run's span), by bisection on the table (x rises along it) */
export function mossS(m: MossPath, x: number): number {
  let lo = 0, hi = m.x.length - 1;
  if (x <= m.x[0]) return 0;
  if (x >= m.x[hi]) return m.len;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (m.x[mid] <= x) lo = mid; else hi = mid;
  }
  const f = (x - m.x[lo]) / Math.max(1e-9, m.x[hi] - m.x[lo]);
  return Math.min(m.len, rowS(m, lo) + f * (rowS(m, hi) - rowS(m, lo)));
}

/** the surface's height at x, or NaN outside the run */
export function mossY(m: MossPath, x: number): number {
  if (x < m.x0 || x > m.x1) return NaN;
  return mossAt(m, mossS(m, x)).y;
}

/** he is on a run: which one, how far along, his speed along it (px/s, + toward the run's right end) */
export interface MossRide {
  run: number;
  s: number;
  v: number;
}

/** what a step did: still on the run, or off it (thrown at a crest or a lip end, handed to the ground at a ground end) */
export type MossOut =
  | { kind: 'on' }
  | { kind: 'air'; x: number; y: number; vx: number; vy: number; lip: boolean }
  | { kind: 'ground'; x: number; y: number; vx: number };

export interface MossInput {
  /** -1, 0 or 1: walking, read only where the moss lies near level and he is nearly stopped */
  dir: -1 | 0 | 1;
  easy: boolean;
}

/** the top speed on this setting */
export const mossTop = (easy: boolean) => (easy ? MOSS.top.easy : MOSS.top.normal);

/**
 * One fixed step of the slide (dt the game's 1/30 s; MOSS.sub halves inside). Moves `r` along its run and says whether he is still on it.
 * Gravity along the slope, the moss's drag (a rest pool's near-level moss drags him to a stop), the top speed; walking only where the
 * moss is near level and he is at walking pace or under; a crest he is going too fast for throws him (v²·k over gravity's hold).
 */
export function mossStep(paths: readonly MossPath[], r: MossRide, inp: MossInput, dt: number): MossOut {
  const m = paths[r.run];
  const h = dt / MOSS.sub;
  const top = mossTop(inp.easy);
  for (let n = 0; n < MOSS.sub; n++) {
    const here = mossAt(m, r.s);
    const sin = Math.sin(here.a), cos = Math.cos(here.a);
    // a crest too sharp for his speed: he leaves the moss along it (a lip throws him; so does any crest he takes fast enough)
    if (here.k > 0 && r.v * r.v * here.k > PHYS.gravDown * cos) return off(m, r, here, true);
    const level = Math.abs(sin) < MOSS.flat;
    let acc = MOSS.g * sin;
    const drag = level ? MOSS.restDrag : MOSS.drag;
    // (walking on level moss at a stop: as on the ground, never past his run)
    if (level && inp.dir !== 0 && Math.abs(r.v) <= PHYS.maxRun) {
      acc += inp.dir * PHYS.groundAcc;
      r.v += acc * h;
      r.v = Math.max(-PHYS.maxRun, Math.min(PHYS.maxRun, r.v));
    } else {
      r.v += acc * h;
      if (Math.abs(r.v) <= drag * h && level) r.v = 0;
      else r.v -= Math.sign(r.v) * drag * h;
    }
    r.v = Math.max(-top, Math.min(top, r.v));
    r.s += r.v * h;
    if (r.s <= 0 || r.s >= m.len) {
      const end = r.s <= 0 ? 0 : 1;
      r.s = end === 0 ? 0 : m.len;
      const e = mossAt(m, r.s);
      if (m.run.ends[end] === 'lip') return off(m, r, e, true);
      return { kind: 'ground', x: e.x, y: e.y, vx: r.v * Math.cos(e.a) };
    }
  }
  return { kind: 'on' };
}

function off(m: MossPath, r: MossRide, here: { x: number; y: number; a: number }, lip: boolean): MossOut {
  void m;
  return { kind: 'air', x: here.x, y: here.y, vx: r.v * Math.cos(here.a), vy: r.v * Math.sin(here.a), lip };
}

/**
 * A jump off the moss: the slide's own speed along the slope, and the jump straight up, its push the share the slope's face gives
 * (jumpV x cos): over the surface he rises as a jump off its face does (about 0.8 of a level jump's height at 26°), and the jump NEVER
 * takes his speed across. (Off its face proper, an up-ramp's lip turned 180 px/s of a 300 px/s run backward: a tap at the lip, the
 * move the lip is for, dropped him short into the gap on Easy; ENG-47A piece 3's camera test.)
 */
export function mossJump(paths: readonly MossPath[], r: MossRide, jumpV: number): { vx: number; vy: number } {
  const here = mossAt(paths[r.run], r.s);
  const sin = Math.sin(here.a), cos = Math.cos(here.a);
  return { vx: r.v * cos, vy: r.v * sin - jumpV * cos };
}

/**
 * Does a body in the air land on a run this frame? Its feet went from (px0, fy0) to (px, fy): it lands where its feet crossed the surface
 * from above (or are just under it, by MOSS.catch). On the ground (`walking`), feet up to MOSS.step under a slope's surface step onto it
 * (he walked into a slope from its ground end). Returns the ride, his speed along the slope (his velocity's share along it), or null.
 */
export function mossLand(paths: readonly MossPath[], px0: number, fy0: number, px: number, fy: number, vx: number, vy: number, walking: boolean): MossRide | null {
  let best: MossRide | null = null, bestY = Infinity;
  for (let i = 0; i < paths.length; i++) {
    const m = paths[i];
    if (px < m.x0 || px > m.x1) continue;
    const s = mossS(m, px);
    const here = mossAt(m, s);
    const before = px0 >= m.x0 && px0 <= m.x1 ? mossY(m, px0) : here.y;
    // (from the air only moving INTO the surface: a body thrown off it along its own line is not caught back on the spot)
    // (and by a margin: thrown at a crest he leaves along the surface's own line, and a rounding hair "into" it caught him back on
    //  the same spot, thrown and caught every frame, frozen on the two-roads toy's lip)
    const into = vy * Math.cos(here.a) - vx * Math.sin(here.a) > MOSS.into;
    const crossed = fy >= here.y && (walking ? fy <= here.y + MOSS.step : into && fy0 <= before + 1 && fy <= here.y + MOSS.catch);
    if (!crossed || here.y >= bestY) continue;
    const v = vx * Math.cos(here.a) + vy * Math.sin(here.a);
    best = { run: i, s: Math.max(0.01, Math.min(m.len - 0.01, s)), v };
    bestY = here.y;
  }
  return best;
}

// ───────────────────────── the builder's check ─────────────────────────

/**
 * What is wrong with a run, if anything (direct/lay.ts refuses a stage that lays one): its points must rise in x; no stretch steeper than
 * MOSS.steepest; a ground end must have a floor meeting it (`floorAt(x, y)`); and no closed BASIN he could be trapped in: a valley he
 * can stop in with no walk on is a way on only because the engine sets him back from it (MOSS.stuck; `setBack: false` is that rule
 * taken away, the plant: then every such valley is a fault); and no run whose own WAY IN ends in a valley (entryFaults: the half-pipe).
 */
export function mossFaults(runs: readonly MossRun[], floorAt: (x: number, y: number) => boolean, o: { setBack?: boolean } = {}): string[] {
  const out: string[] = [];
  runs.forEach((run, i) => {
    const P = run.pts;
    const name = `moss run ${i} (x ${Math.round(P[0]?.x ?? 0)})`;
    if (P.length < 2) { out.push(`${name}: fewer than two points`); return; }
    for (let j = 1; j < P.length; j++) {
      if (!(P[j].x > P[j - 1].x)) { out.push(`${name}: its points must rise in x (point ${j})`); return; }
      const deg = (Math.abs(segAng(P[j - 1], P[j])) * 180) / Math.PI;
      if (deg > MOSS.steepest + 1e-9) out.push(`${name}: the stretch from point ${j - 1} to ${j} is ${deg.toFixed(1)}° steep, over ${MOSS.steepest}°`);
    }
    run.ends.forEach((e, end) => {
      const p = end === 0 ? P[0] : P[P.length - 1];
      if (e === 'ground' && !floorAt(p.x, p.y)) out.push(`${name}: its ${end === 0 ? 'left' : 'right'} end is a ground end with no floor meeting it at (${p.x}, ${p.y})`);
    });
    for (const j of run.lips ?? []) if (!(j > 0 && j < P.length - 1)) out.push(`${name}: lip ${j} is not an inner joint`);
    const m = mossPath(run);
    out.push(...basinFaults(m, name, o.setBack ?? true));
    out.push(...entryFaults(m, name));
  });
  return out;
}

/**
 * THE WAY IN (ENG-47A, the half-pipe, the lead's ruling 12-15 9:29 PM ET): a ride in from a ground end, as he comes off its floor (at his
 * run, and at a slow walk), must leave the run (thrown off a lip or a crest, or handed to a floor) or come to rest where a walk leads on:
 * never rock back and forth in a valley and stop there, where only the set-back (MOSS.stuck) gets him out. A valley is legal (ruling A),
 * but a clean ride never needs the set-back, so a run whose own way in ends in one is a builder's fault: a HALF-PIPE must throw him out on
 * its first pass, over its far lip or onto a flat. (At the top speed, 600 px/s, a wall takes him up v²/2g, about 144 px; 104 on Easy.)
 */
function entryFaults(m: MossPath, name: string): string[] {
  const out: string[] = [];
  m.run.ends.forEach((e, end) => {
    if (e !== 'ground') return;
    for (const easy of [false, true]) for (const v0 of [PHYS.maxRun, 60]) {
      const r: MossRide = { run: 0, s: end === 0 ? 1 : m.len - 1, v: end === 0 ? v0 : -v0 };
      let rocks = 0, last = Math.sign(r.v), left = false;
      for (let t = 0; t < 120 * 30 && !left; t++) {
        if (mossStep([m], r, { dir: 0, easy }, 1 / 30).kind !== 'on') left = true;
        else if (r.v === 0) break;
        else if (Math.sign(r.v) !== last) { rocks++; last = Math.sign(r.v); }
      }
      if (left || (r.v === 0 && walksOn(m, r.s))) continue;
      const x = Math.round(mossAt(m, r.s).x);
      out.push(`${name}: a ride in from its ${end === 0 ? 'left' : 'right'} end${easy ? ' (Easy)' : ''} ${r.v === 0 ? `rocks back and forth ${rocks} times and stops in a valley at x ${x}` : 'rocks for ever'}: only the set-back gets him out (a half-pipe must throw him out on its first pass, over its far lip or onto a flat)`);
      return;
    }
  });
  return out;
}

/**
 * A BASIN: from rest anywhere high on the run (beside each crest, at each end) he slides with no input and stops where no walk leads on:
 * on level moss whose level stretch ends in a rise both ways (a pit he cannot climb out of: he may walk on level moss, never up a slope).
 * A stop is fine where the level stretch runs to an end of the run or to a slope that falls away (the way on); so is leaving the run.
 * Flown with mossStep itself, so the check and the game agree.
 */
function basinFaults(m: MossPath, name: string, setBack: boolean): string[] {
  const starts: number[] = [6, m.len - 6];
  for (let j = 1; j < m.y.length - 1; j++) if (m.y[j] <= m.y[j - 1] && m.y[j] < m.y[j + 1]) starts.push(j * MOSS.ds - 6, j * MOSS.ds + 6);
  for (const s0 of starts) {
    if (s0 <= 0 || s0 >= m.len) continue;
    for (const easy of [false, true]) {
      const r: MossRide = { run: 0, s: s0, v: 0 };
      let end: 'off' | 'rest' | 'rocks' = 'rocks';
      for (let t = 0; t < 120 * 30; t++) {
        const o = mossStep([m], r, { dir: 0, easy }, 1 / 30);
        if (o.kind !== 'on') { end = 'off'; break; }
        if (r.v === 0) { end = 'rest'; break; }
      }
      const x = Math.round(mossAt(m, r.s).x);
      if (end === 'rocks') return [`${name}: a slide from rest at ${Math.round(mossAt(m, s0).x)} rocks for ever${easy ? ' (Easy)' : ''}`];
      if (end === 'rest' && !walksOn(m, r.s) && !setBack) return [`${name}: a slide from rest at ${Math.round(mossAt(m, s0).x)} stops in a basin at x ${x}, rises both ways${easy ? ' (Easy)' : ''}`];
    }
  }
  return [];
}

/** stopped at s: is this a VALLEY (no walk on either way: the engine sets him back after MOSS.stuck) */
export const mossValley = (m: MossPath, s: number): boolean => !walksOn(m, s);

/** from a stop at s on level moss: does the level stretch run, either way, to an end of the run or to a slope falling away? */
function walksOn(m: MossPath, s: number): boolean {
  // (from the rows either side of s, never the nearest: the stop lies between two rows, and the nearer one, a hair past level on a dip's
  //  arc, read as a slope falling away, so 4-95's foot passed as a way on)
  for (const d of [1, -1]) {
    let j = d > 0 ? Math.ceil(s / MOSS.ds) : Math.floor(s / MOSS.ds);
    while (j > 0 && j < m.a.length - 1 && Math.abs(Math.sin(m.a[j])) < MOSS.flat) j += d;
    if (j <= 0 || j >= m.a.length - 1) return true;
    if (d * Math.sin(m.a[j]) > 0) return true;
  }
  return false;
}

// ───────────────────────── the speed camera ─────────────────────────

/**
 * THE SPEED CAMERA (ENG-47A piece 3): at speed on the moss, and through a throw or a jump off it until he is down, the view is FRAMED
 * (the engine's frame rule, PieceHost.frame: it eases wider as far as a readable Pokey allows, bossCamera.ts GIANT_FRAME.max, and keeps
 * the box across and in the clear height) round him and where he will be MOSS_CAM.aim seconds on (so at least `seen` is in view): the
 * point his speed carries him to,
 * at the ground there (the moss surface, else the highest floor under that point, else a fall's depth under him). So the view leads
 * ahead AND down a slope, and off a lip it shows the landing. Under MOSS_CAM.from of his run it lets go, and the view eases back.
 */
export const MOSS_CAM = {
  /** how far ahead the view shows, in seconds of his speed (both settings: Easy is slower, so it shows less ground for the same time) */
  seen: 1.0,
  /** … and how far ahead the framed box reaches (s): past `seen`, because the view eases out behind a growing box (GIANT_FRAME.rateOut)
   *  and he gathers speed as it does; where the box is wider than the widest readable view, his end of it is kept (the engine's rule) */
  aim: 1.5,
  /** framed only at this share of his run (PHYS.maxRun) or faster */
  from: 0.9,
  /** with nothing under the point ahead: the box goes this far under him (px), so a drop reads as a drop */
  drop: 260,
} as const;

/** the box to frame: his body and the ground where he will be in MOSS_CAM.seen s; `groundAt(x, above)` is the highest floor at x under
 *  `above` (NaN for none) */
export function mossCamBox(paths: readonly MossPath[], x: number, y: number, vx: number, groundAt: (x: number, above: number) => number): { x0: number; x1: number; y0: number; y1: number } {
  const ax = x + vx * MOSS_CAM.aim;
  let gy = NaN;
  for (const m of paths) {
    const sy = mossY(m, ax);
    if (Number.isFinite(sy) && sy > y - 200 && !(sy >= gy)) gy = sy;
  }
  const fy = groundAt(ax, y - 200);
  if (Number.isFinite(fy) && !(fy >= gy)) gy = fy;
  if (!Number.isFinite(gy)) gy = y + MOSS_CAM.drop;
  // (his own box as the engine frames him, cameraFollow.ts focusHero: 30 either side, his head over his feet, a little under them; its
  //  back edge moved on by the view's own trail at his speed (the eased camera follows its aim at RUN.follow a second, so at a steady
  //  speed it sits |vx| / RUN.follow behind it: framed without this, he sat 150 px into an upright view, not 70, and the rock ahead came
  //  into view 0.97 s before he reached it, mossRocks.test.ts)
  const lag = Math.abs(vx) / RUN.follow;
  const x0 = vx >= 0 ? x - 30 + lag : Math.min(x - 30, ax - 30), x1 = vx >= 0 ? Math.max(x + 30, ax + 30) : x + 30 - lag;
  return { x0, x1, y0: Math.min(y - 104, gy - 104), y1: Math.max(y + 12, gy + 12) };
}

/**
 * A FLAG ON A RUN (ENG-MOSSBODY job 4; the lead's ruling 12-19: 4-7's runs are longer than the flags' spacing, so a flag may stand on a
 * run). Put back at a flag on a run, he comes back RIDING, with the speed a ride from the run's top has at that point, so what comes
 * after it (a crest, a lip's throw) goes as it does on the way down. The ride: walked onto the higher ground end at walking pace (as the
 * level check's entries are), nothing pressed on the slopes, walking on (the run's way) after a stop on level moss; to the flag's x.
 * Null where that ride never reaches it on the moss: past a throw (a lip, a crest taken fast), off a ground end, or stopped in a valley
 * (the level check refuses a flag there). The ride's speed along the run, + toward its right end.
 */
export function mossFlagRide(m: MossPath, x: number, easy: boolean): { s: number; v: number } | null {
  if (x < m.x0 || x > m.x1) return null;
  const E = m.run.ends, P = m.run.pts;
  // (from the higher ground end; a run with one ground end, from that one)
  const from: 0 | 1 = E[0] !== 'ground' ? 1 : E[1] !== 'ground' ? 0 : P[0].y <= P[P.length - 1].y ? 0 : 1;
  if (E[from] !== 'ground') return null;
  const dir: -1 | 1 = from === 0 ? 1 : -1;
  const target = mossS(m, x);
  const r: MossRide = { run: 0, s: from === 0 ? 0 : m.len, v: dir * PHYS.maxRun * Math.cos(mossAt(m, from === 0 ? 0 : m.len).a) };
  if ((target - r.s) * dir <= 0) return { s: target, v: r.v };
  let walk: -1 | 0 | 1 = 0;
  for (let t = 0; t < 600 * 30; t++) {
    const s0 = r.s, v0 = r.v;
    const o = mossStep([m], r, { dir: walk, easy }, 1 / 30);
    if (o.kind !== 'on') return null;
    if ((r.s - target) * dir >= 0) {
      // (crossed the flag this step: his speed there, between the step's two)
      const u = Math.abs(r.s - s0) > 1e-9 ? (target - s0) / (r.s - s0) : 1;
      return { s: target, v: v0 + (r.v - v0) * u };
    }
    if (r.v === 0) {
      if (mossValley(m, r.s)) return null;
      walk = dir;
    } else if (Math.abs(r.v) > PHYS.maxRun) walk = 0;
  }
  return null;
}

/**
 * Why a flag on a run is refused (the level check, levelCheck.ts checkpoints; null: it stands): a flag in a VALLEY (stopped there, the
 * set-back would put him back where he stops again), one the ride from the run's top never reaches on the moss (past a throw, off a
 * ground end, stopped in a valley before it: mossFlagRide), and one whose ride ON from it stops in a valley (put back there, set back
 * there, for ever).
 */
export function mossFlagFault(m: MossPath, x: number, easy: boolean): string | null {
  const f = mossFlagRide(m, x, easy);
  if (!f) return 'the ride from the run\'s top never reaches it on the moss (past a throw, or stopped in a valley before it)';
  if (Math.abs(f.v) < 1e-6 && mossValley(m, f.s)) return 'it stands in a valley';
  const r: MossRide = { run: 0, s: f.s, v: f.v };
  const dir = Math.sign(f.v) || 1;
  let walk: -1 | 0 | 1 = 0;
  for (let t = 0; t < 600 * 30; t++) {
    const o = mossStep([m], r, { dir: walk, easy }, 1 / 30);
    if (o.kind !== 'on') return null;
    if (r.v === 0) {
      if (mossValley(m, r.s)) return `its ride on stops in a valley at x ${Math.round(mossAt(m, r.s).x)}`;
      walk = dir > 0 ? 1 : -1;
    } else if (Math.abs(r.v) > PHYS.maxRun) walk = 0;
  }
  return 'its ride on never leaves the run';
}
