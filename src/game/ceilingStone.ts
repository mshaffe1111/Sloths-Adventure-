/**
 * ceilingStone — THE CEILING THAT STOPS HIS HEAD (7-2; ENG-W6LIGHTS; DIRECT-52's plan, reference/qa-reports/DIRECT-72/PLAN.md). In six worlds he hops up through any floor. Not through these:
 * a row of heavy stones, each its own look from below, and his head meets them. He stands and walks on them as on any floor.
 *
 *   p  plain: it never moves
 *   F  a face, asleep. Knocked on from below by his head, or trodden on from above, it hears him and opens a breath later (faceStone.ts breathNow): up it swings like a lid, and it stays open
 *   o  a hole that is there already
 *   c  cracked (7-6's roof he knocks on; the boss's round 2): knocked on or trodden on, the crack runs, and 1.1 s later the whole stone comes down flat, what lay on it with it, and lies there as a
 *      step. It hurts nobody: under it he is pushed aside, on it he rides it down
 *
 * A hole is 120 wide in a stone of 140: its rims stay. Beside a rim his body is held as by any wall; a rim he only grazes going up lets him by, moved over; and his feet
 * just under the top, his paws have the edge (pawsOn). Pure rules: run by pieces/ceilingPiece.ts, laid by direct/lay.ts Beat.ceilings. No stage, no x of its own.
 */
export const CEIL = {
  /** a stone, the hole in it, how thick (px) */
  w: 140, hole: 120, thick: 30,
  /** floor to floor: he is up through a hole in two hops; from this much it is out of his reach without a step (px; measured, DIRECT-52) */
  storey: 135, high: 210,
  /** his head over his feet, as he is drawn (px): the engine's own body is far shorter, and a head in the stone is no bump */
  tall: 89,
  /** half his body as walls hold him; a rim he overlaps by no more than this going up lets him by (px) */
  half: 19, graze: 14,
  /** THE PAWS (DIRECT-52's, measured): in a hole he has come up by, his feet this little under the top and rising no faster (px, px/s), his paws have the edge */
  lip: 26, lipV: 120,
  /** he can only have come up so far to it (px): from the foot of a high storey his paws find nothing, on Easy too, and he needs the step */
  reach: 150,
  /** a thumb toward a side with floor, or his own drift of this much (px/s): up on it he goes, this far in from the rim (px), so fast (px/s), from no further past the middle the other way (px) */
  drift: 30, rim: 4, haul: 660, past: 27,
  /** no side said, or none to stand on: he hangs, his feet so far under the top (px), this long (s), and drops; what holds him is his weight (px/s a second) */
  hangs: 16, hang: 0.5, weigh: 1900,
  /** with another ceiling low over it, his rise is spent as his feet pass the top: no more than this is left (px/s), and he does not bump his head on the way */
  spent: 120,
  /** he knocks if his head comes up at it at least this fast (px/s) */
  knock: 60,
  /** it swings open (s) */
  swing: 0.3,
  /** a bump shakes it, and a plain one answers with a thud (s) */
  shake: 0.25,
  /** a cracked one: knock to fall (s); how it falls (px/s a second, px/s); how wide it is as it falls, and lying (px): it loses its corners as it
   *  lands, or he, up on it with his head between its neighbours, could not step off it. He is up on it in steps of this (px) */
  crack: 1.1, g: 1500, down: 700, falls: 112, lies: 70, up: 12,
} as const;
export type CeilingKind = 'p' | 'F' | 'o' | 'c';
/** the hole it leaves: a cracked one goes whole, rims and all */
export const holeOf = (k: CeilingKind): number => (k === 'c' ? CEIL.w : CEIL.hole);
/** one floor of such stones: its left end, its top (what he stands on), its stones left to right, one letter each ('Fpp'); `petals`: on top of which stones (from 0) one lies */
export interface CeilingRow { x: number; y: number; stones: string; petals?: readonly number[] }
export const kindsOf = (r: Pick<CeilingRow, 'stones'>): CeilingKind[] => [...r.stones] as CeilingKind[];
export const stoneLeft = (r: Pick<CeilingRow, 'x'>, i: number): number => r.x + i * CEIL.w;

export type CeilingPhase = 'shut' | 'breath' | 'swing' | 'open';
export interface CeilingStone { kind: CeilingKind; phase: CeilingPhase; /** in this phase (s) */ t: number; /** since a bump (s), or -1 */ bump: number; /** a blink: asked again while it breathes (s) */ blink: number; /** a cracked one coming down: its top, how fast, the floor it goes to, and whether it lies there */ fall?: { y: number; v: number; to: number; lies: boolean } }
export const newStone = (kind: CeilingKind): CeilingStone => ({ kind, phase: kind === 'o' ? 'open' : 'shut', t: 0, bump: -1, blink: 0 });
/** is there stone in the middle of it (its rims always are) */
export const isShut = (s: CeilingStone): boolean => s.phase === 'shut' || s.phase === 'breath';
export type CeilingEvent = 'bump' | 'heard' | 'blink' | 'open' | 'cracks' | 'falls' | 'lies' | null;
/** one step: `asked`: his head has just knocked on it, or he has just trodden on it. What happened */
export function stepStone(s: CeilingStone, dt: number, asked: 'knock' | 'tread' | null, breath: number): CeilingEvent {
  s.t += dt;
  s.blink = Math.max(0, s.blink - dt);
  if (s.bump >= 0 && (s.bump += dt) > CEIL.shake) s.bump = -1;
  if (asked === 'knock' && isShut(s)) s.bump = 0;
  if (s.kind === 'c') {
    if (s.phase === 'breath' && s.t >= CEIL.crack - dt * 0.01) { s.phase = 'open'; s.t = 0; return 'falls'; }
    if (asked && s.phase === 'shut') { s.phase = 'breath'; s.t = 0; return 'cracks'; }
    return null;
  }
  if (s.phase === 'breath' && s.t >= breath - dt * 0.01) { s.phase = 'swing'; s.t = 0; return 'open'; }
  if (s.phase === 'swing' && s.t >= CEIL.swing) { s.phase = 'open'; s.t = 0; }
  if (!asked) return null;
  if (s.kind === 'F' && s.phase === 'shut') { s.phase = 'breath'; s.t = 0; return 'heard'; }
  // (it never starts over: it heard him, one blink)
  if (s.phase === 'breath') { s.blink = 0.16; return 'blink'; }
  return asked === 'knock' && s.phase === 'shut' ? 'bump' : null;
}

/** a piece of stone he cannot go through, and which stone of the row it is of */
export interface Slab { x0: number; x1: number; of: number }
/** the row's stone now: shut ones whole, open ones their rims, joined where they touch */
export function slabsOf(r: CeilingRow, stones: readonly CeilingStone[]): Slab[] {
  const out: Slab[] = [], rim = (CEIL.w - CEIL.hole) / 2;
  stones.forEach((s, i) => { const x = stoneLeft(r, i); if (isShut(s)) out.push({ x0: x, x1: x + CEIL.w, of: i }); else if (s.kind !== 'c') out.push({ x0: x, x1: x + rim, of: i }, { x0: x + CEIL.w - rim, x1: x + CEIL.w, of: i }); });
  return out;
}
export interface Him { x: number; y: number; vx: number; vy: number }
/** WHAT THE STONE DOES TO HIM this step, `was` where he was a step ago: his new place and speed, and the stone his head knocked on (-1: none). null: nothing */
export const holdHim = (r: CeilingRow, stones: readonly CeilingStone[], p: Him, was: { x: number; y: number }) => holdUnder(r.y, CEIL.thick, slabsOf(r, stones), p, was);
/** the same for any slabs of one height, their top at `y`, so thick (nightTree.ts: a bough over his head) */
export function holdUnder(y: number, thick: number, slabs: readonly Slab[], p: Him, was: { x: number; y: number }): (Him & { knocked: number }) | null {
  const under = y + thick, h = CEIL.half, head = p.y - CEIL.tall;
  // (over it, or on it a step ago: that is a floor's to say; or his head not up to it)
  if (p.y <= y + 0.5 || was.y <= y + 0.5 || head >= under) return null;
  const hit = slabs.filter((s) => p.x + h > s.x0 && p.x - h < s.x1);
  if (!hit.length) return null;
  // (joined: rims beside shut stones are one piece)
  const whole = (at: number): [number, number] => { let a = at, b = at; for (let go = true; go; ) { go = false; for (const s of slabs) { if (s.x0 < a && s.x1 >= a - 0.5) { a = s.x0; go = true; } if (s.x1 > b && s.x0 <= b + 0.5) { b = s.x1; go = true; } } } return [a, b]; };
  const out = { ...p, knocked: -1 }, mid = hit.reduce((m, s) => (Math.min(p.x + h, s.x1) - Math.max(p.x - h, s.x0) > Math.min(p.x + h, m.x1) - Math.max(p.x - h, m.x0) ? s : m), hit[0]);
  const [x0, x1] = whole((mid.x0 + mid.x1) / 2), left = p.x + h - x0, right = x1 - (p.x - h), side = left < right ? -1 : 1, over = Math.min(left, right);
  if (was.y - CEIL.tall >= under - 1) {
    // his head comes up at it. A rim he only grazes: by it he goes
    if (over <= CEIL.graze && slabs.every((s) => { const x = side < 0 ? x0 - h : x1 + h; return x + h <= s.x0 + 0.5 || x - h >= s.x1 - 0.5; })) { out.x = side < 0 ? x0 - h : x1 + h; return out; }
    out.y = under + CEIL.tall;
    if (p.vy < -CEIL.knock) out.knocked = slabs.find((s) => p.x >= s.x0 && p.x <= s.x1)?.of ?? mid.of;
    out.vy = Math.max(0, p.vy);
    return out;
  }
  // in the hole, against its side: held
  out.x = side < 0 ? x0 - h : x1 + h;
  if (side < 0 ? p.vx > 0 : p.vx < 0) out.vx = 0;
  return out;
}

/** his paws on a hole's edge since he last stood: how long he has hung (s), and where he is being taken (x), or null */
export interface Paws { hung: number; to: number | null }
export const newPaws = (): Paws => ({ hung: 0, to: null });
/**
 * WHAT A HOLE'S EDGE DOES FOR HIM as he comes up by it (he last stood under this floor, a low storey at most: one who walks into a hole falls, as into any). `steer` his thumb; `low` another ceiling is low over this
 * one here; `ends` there is floor to stand on beyond the row's ends. His new place and speed, or null
 */
export function pawsOn(r: CeilingRow, stones: readonly CeilingStone[], p: Him, was: { x: number; y: number }, paws: Paws, dt: number, now: { steer: number; low: boolean; ends: readonly [boolean, boolean] }): Him | null {
  // (being taken up: over the edge and in, a few steps of it, whatever his thumb says now)
  if (paws.to !== null) {
    const d = paws.to - was.x, go = CEIL.haul * dt, x = Math.abs(d) <= go ? paws.to : was.x + Math.sign(d) * go;
    if (x === paws.to) paws.to = null;
    return { x, y: r.y, vx: 0, vy: 0 };
  }
  const i = Math.floor((p.x - r.x) / CEIL.w), s = stones[i], mid = stoneLeft(r, i) + CEIL.w / 2;
  if (!s || isShut(s) || Math.abs(p.x - mid) >= holeOf(s.kind) / 2) return null;
  if (now.low && was.y > r.y + 0.5 && p.y <= r.y && p.vy < -CEIL.spent) return { ...p, vy: -CEIL.spent };
  if ((p.y <= r.y && !paws.hung) || p.y > r.y + CEIL.lip || p.vy < -CEIL.lipV) return null;
  const w = now.steer || (Math.abs(p.vx) > CEIL.drift ? Math.sign(p.vx) : 0), j = i + w, floor = w !== 0 && (j < 0 ? now.ends[0] : j >= stones.length ? now.ends[1] : isShut(stones[j]));
  if (floor && (p.x - mid) * w > -CEIL.past) { paws.to = mid + w * (holeOf(s.kind) / 2 + CEIL.rim); return pawsOn(r, stones, p, was, paws, dt, now); }
  if (paws.hung >= CEIL.hang) return null;
  paws.hung += dt;
  // (held against his own weight, a step of it: falling, a thumb still down would open his leaf in the hole)
  return { x: p.x, y: was.y + Math.max(-6, Math.min(3, r.y + CEIL.hangs - was.y)), vx: p.vx, vy: -CEIL.weigh * dt };
}

/** how wide it is now */
export const fallWide = (s: CeilingStone): number => (s.fall?.lies ? CEIL.lies : CEIL.falls);
/** a cracked stone on its way: one step of its fall, no lower than `least` (his head under it holds it while he is pushed out). True as it comes to lie */
export function stepFall(s: CeilingStone, dt: number, least = Infinity): boolean {
  const f = s.fall;
  if (!f || f.lies) return false;
  f.v = Math.min(CEIL.down, f.v + CEIL.g * dt);
  const y = Math.min(f.y + f.v * dt, f.to - CEIL.thick, Math.max(f.y, least));
  if (y <= f.y + 0.01 && least < f.to - CEIL.thick) f.v = 0;
  f.y = y;
  if (f.y < f.to - CEIL.thick - 0.01) return false;
  f.lies = true; s.t = 0;
  return true;
}

/** what is wrong with a row, in words (direct/lay.ts throws them). `floors`: the level's own; `rows`: all of the level's ceilings */
export function ceilingFaults(r: CeilingRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>, rows: readonly CeilingRow[]): string[] {
  const bad: string[] = [], at = `the ceiling at x ${r.x}, y ${r.y}`, w = r.stones.length * CEIL.w;
  if (!r.stones || /[^pFoc]/.test(r.stones)) { bad.push(`${at}: stones '${r.stones}': one letter each, p plain, F a face, o a hole, c cracked`); return bad; }
  if (r.petals?.some((i) => r.stones[i] === undefined || r.stones[i] === 'o')) bad.push(`${at}: a petal on stone ${r.petals.find((i) => r.stones[i] === undefined || r.stones[i] === 'o')! + 1}: there is no stone`);
  // (cracked ones may stand side by side, and all come down: beside them something must hold, or there is no floor to come up on)
  for (const m of r.stones.matchAll(/[cFo]*c[cFo]*/g)) {
    const a = stoneLeft(r, m.index), b = stoneLeft(r, m.index + m[0].length), holds = (x: number) => floors.some((q) => Math.abs(q.y - r.y) < 6 && x > q.x0 && x < q.x1) || rows.some((q) => q !== r && q.y === r.y && x > q.x && x < q.x + q.stones.length * CEIL.w && q.stones[Math.floor((x - q.x) / CEIL.w)] === 'p');
    if (m.index === 0 && m.index + m[0].length === r.stones.length && !holds(a - 12) && !holds(b + 12)) bad.push(`${at}: every stone can come down and no floor beside them: nothing to come up on`);
  }
  // (DIRECT-52's rule: both open, he would stand on the sliver between them, and his paws would have no side to take him to)
  const two = r.stones.search(/[Fo][Fo]/);
  if (two >= 0) bad.push(`${at}: stones ${two + 1} and ${two + 2} both open: a plain one between them, or there is no floor to come up on`);
  // (what he knocks from: the floor under each stone)
  for (let i = 0; i < r.stones.length; i++) {
    const x = stoneLeft(r, i) + CEIL.w / 2, ys = [...floors.filter((q) => q.y > r.y && x > q.x0 && x < q.x1).map((q) => q.y), ...rows.filter((q) => q !== r && q.y > r.y && x > q.x && x < q.x + q.stones.length * CEIL.w).map((q) => q.y)];
    if (!ys.length) { bad.push(`${at}: nothing under stone ${i + 1}: he falls through its hole and out of the world`); continue; }
    const deep = Math.min(...ys) - r.y;
    if (deep - CEIL.thick < 100) bad.push(`${at}: ${deep} over the floor under stone ${i + 1}: his head is at the stone before he hops (${CEIL.storey} is a storey)`);
    else if (deep > CEIL.reach && deep < CEIL.high) bad.push(`${at}: ${deep} over the floor under stone ${i + 1}: neither in his reach nor out of it: ${CEIL.storey}, or ${CEIL.high} where he needs a step`);
  }
  if (floors.some((q) => q.y >= r.y - 1 && q.y < r.y + CEIL.thick && q.x0 < r.x + w - 1 && q.x1 > r.x + 1)) bad.push(`${at}: another floor lies in it: it would hold him where a hole is open`);
  return bad;
}
