/**
 * ceilingStone — THE CEILING THAT STOPS HIS HEAD (7-2; ENG-W6LIGHTS; DIRECT-52's plan, reference/qa-reports/DIRECT-72/PLAN.md). In six worlds he hops up through any floor. Not through these:
 * a row of heavy stones, each its own look from below, and his head meets them. He stands and walks on them as on any floor.
 *
 *   p  plain: it never moves
 *   F  a face, asleep. Knocked on from below by his head, or trodden on from above, it hears him and opens a breath later (faceStone.ts breathNow): up it swings like a lid, and it stays open
 *   o  a hole that is there already
 *
 * A hole is 120 wide in a stone of 140: its rims stay. Beside a rim his body is held as by any wall; a rim he only grazes going up lets him by, moved over; and his feet just under the top, he
 * is on it. Pure rules: run by pieces/ceilingPiece.ts, laid by direct/lay.ts Beat.ceilings. No stage, no x of its own.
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
  /** his feet this little under the top, not rising fast: he is on it (px, px/s) */
  lip: 20, lipV: 140,
  /** he knocks if his head comes up at it at least this fast (px/s) */
  knock: 60,
  /** it swings open (s) */
  swing: 0.3,
  /** a bump shakes it, and a plain one answers with a thud (s) */
  shake: 0.25,
} as const;
export type CeilingKind = 'p' | 'F' | 'o';
/** one floor of such stones: its left end, its top (what he stands on), its stones left to right, one letter each ('Fpp') */
export interface CeilingRow { x: number; y: number; stones: string }
export const kindsOf = (r: Pick<CeilingRow, 'stones'>): CeilingKind[] => [...r.stones] as CeilingKind[];
export const stoneLeft = (r: Pick<CeilingRow, 'x'>, i: number): number => r.x + i * CEIL.w;

export type CeilingPhase = 'shut' | 'breath' | 'swing' | 'open';
export interface CeilingStone { kind: CeilingKind; phase: CeilingPhase; /** in this phase (s) */ t: number; /** since a bump (s), or -1 */ bump: number; /** a blink: asked again while it breathes (s) */ blink: number }
export const newStone = (kind: CeilingKind): CeilingStone => ({ kind, phase: kind === 'o' ? 'open' : 'shut', t: 0, bump: -1, blink: 0 });
/** is there stone in the middle of it (its rims always are) */
export const isShut = (s: CeilingStone): boolean => s.phase === 'shut' || s.phase === 'breath';
export type CeilingEvent = 'bump' | 'heard' | 'blink' | 'open' | null;
/** one step: `asked`: his head has just knocked on it, or he has just trodden on it. What happened */
export function stepStone(s: CeilingStone, dt: number, asked: 'knock' | 'tread' | null, breath: number): CeilingEvent {
  s.t += dt;
  s.blink = Math.max(0, s.blink - dt);
  if (s.bump >= 0 && (s.bump += dt) > CEIL.shake) s.bump = -1;
  if (asked === 'knock' && isShut(s)) s.bump = 0;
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
  stones.forEach((s, i) => { const x = stoneLeft(r, i); if (isShut(s)) out.push({ x0: x, x1: x + CEIL.w, of: i }); else out.push({ x0: x, x1: x + rim, of: i }, { x0: x + CEIL.w - rim, x1: x + CEIL.w, of: i }); });
  return out;
}
export interface Him { x: number; y: number; vx: number; vy: number }
/** WHAT THE STONE DOES TO HIM this step, `was` where he was a step ago: his new place and speed, and the stone his head knocked on (-1: none). null: nothing */
export function holdHim(r: CeilingRow, stones: readonly CeilingStone[], p: Him, was: { x: number; y: number }): (Him & { knocked: number }) | null {
  const under = r.y + CEIL.thick, h = CEIL.half, head = p.y - CEIL.tall;
  // (over it, or on it a step ago: that is a floor's to say; or his head not up to it)
  if (p.y <= r.y + 0.5 || was.y <= r.y + 0.5 || head >= under) return null;
  const slabs = slabsOf(r, stones), hit = slabs.filter((s) => p.x + h > s.x0 && p.x - h < s.x1);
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
  // in the hole, against its side: his feet just under the top, he is up; else held
  if (p.y - r.y <= CEIL.lip && p.vy >= -CEIL.lipV && (side < 0 ? p.vx > 5 : p.vx < -5)) { out.y = r.y; out.vy = 0; out.x = side < 0 ? Math.max(p.x, x0 - h + 12) : Math.min(p.x, x1 + h - 12); return out; }
  out.x = side < 0 ? x0 - h : x1 + h;
  if (side < 0 ? p.vx > 0 : p.vx < 0) out.vx = 0;
  return out;
}

/** what is wrong with a row, in words (direct/lay.ts throws them). `floors`: the level's own; `rows`: all of the level's ceilings */
export function ceilingFaults(r: CeilingRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>, rows: readonly CeilingRow[]): string[] {
  const bad: string[] = [], at = `the ceiling at x ${r.x}, y ${r.y}`, w = r.stones.length * CEIL.w;
  if (!r.stones || /[^pFo]/.test(r.stones)) { bad.push(`${at}: stones '${r.stones}': one letter each, p plain, F a face, o a hole`); return bad; }
  // (what he knocks from: the floor under each stone)
  for (let i = 0; i < r.stones.length; i++) {
    const x = stoneLeft(r, i) + CEIL.w / 2, ys = [...floors.filter((q) => q.y > r.y && x > q.x0 && x < q.x1).map((q) => q.y), ...rows.filter((q) => q !== r && q.y > r.y && x > q.x && x < q.x + q.stones.length * CEIL.w).map((q) => q.y)];
    if (!ys.length) { bad.push(`${at}: nothing under stone ${i + 1}: he falls through its hole and out of the world`); continue; }
    const deep = Math.min(...ys) - r.y;
    if (deep - CEIL.thick < 100) bad.push(`${at}: ${deep} over the floor under stone ${i + 1}: his head is at the stone before he hops (${CEIL.storey} is a storey)`);
    else if (deep > 150 && deep < CEIL.high) bad.push(`${at}: ${deep} over the floor under stone ${i + 1}: neither in his reach nor out of it: ${CEIL.storey}, or ${CEIL.high} where he needs a step`);
  }
  if (floors.some((q) => q.y >= r.y - 1 && q.y < r.y + CEIL.thick && q.x0 < r.x + w - 1 && q.x1 > r.x + 1)) bad.push(`${at}: another floor lies in it: it would hold him where a hole is open`);
  return bad;
}
