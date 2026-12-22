/**
 * w5LightRow — THE LIGHT OF WORLD 5 AS A DATA ROW, BY X (ENG-LIGHT, 2026-12-22). A direct level's `light` (direct/lay.ts DirectLayout.light)
 * is a list of stops: at a stop's x the light IS its mood, and it arrives over the last LIGHT.over px of walking before that x. It is tied
 * to HIS x: walking back brings the afternoon back. She walked this road in one evening and so does he.
 *
 * Pure: no pictures here. The passage is one number, `s`: the stop he is at (0, 1, 2, ...) plus how far he is into the passage to the next
 * (0..1). w5Play.ts steps it, w5LightLook.ts and scenery.ts draw it.
 *
 * A room or a respawn never restarts the light: it reads his x and nothing else.
 */

/** the moods that are built (a row naming any other is refused) */
export type LightMood = 'gold' | 'dusk';

export interface LightStop {
  x: number;
  mood: LightMood;
  /** how many px of walking before `x` the light takes to arrive (LIGHT.over when not given, less where the stop before is nearer) */
  over?: number;
}

export const LIGHT = {
  /** the walk a passage takes (px), and the least it may take: under this he sees a switch */
  over: 1600,
  min: 1200,
  /** px of steady light after a stop before the next passage may begin: the backdrop after it loads there */
  settle: 400,
  /** he is this far past a stop before the backdrop behind him is let go and the next one asked for (inside `settle`; coming back over the
   *  stop itself asks for it again), so a hop to and fro at a stop loads nothing */
  turn: 200,
  /** the shown light follows his place with this time constant (s): a hop or a knock back never flickers it */
  ease: 0.7,
  /** a jump of more than this many stops (a restart, the tests' harness) is shown at once: there was no walk to show */
  snap: 1,
} as const;

/** a mood's painted backdrop (paintedBackdrops.ts strip set) */
export const LIGHT_STEM: Record<LightMood, string> = { gold: 'w5', dusk: 'w5dusk1' };

/** the light's moments: other rows may wait for one (w5Play.ts moment) */
export type LightMoment = `light:${LightMood}`;
export const lightMoment = (m: LightMood): LightMoment => `light:${m}`;

/** how long the passage into stop `i` is (px); 0 for the first */
export function passOver(row: readonly LightStop[], i: number): number {
  if (i <= 0) return 0;
  return row[i].over ?? Math.min(LIGHT.over, row[i].x - row[i - 1].x - LIGHT.settle);
}

/** where the light is for a place x: the stop, plus how far into the passage to the next */
export function lightAt(row: readonly LightStop[], x: number): number {
  let s = 0;
  for (let i = 1; i < row.length; i++) {
    const over = passOver(row, i);
    const u = (x - (row[i].x - over)) / over;
    if (u <= 0) break;
    s = i - 1 + Math.min(1, u);
    if (u < 1) break;
  }
  return s;
}

export interface LightState {
  /** the light shown (it follows lightAt his x, eased) */
  s: number;
  /** the pair of stops whose backdrops are held: this one and the next */
  pair: number;
  /** the moods he has walked into, in order (the first stop's too) */
  seen: LightMoment[];
}

export const newLight = (row: readonly LightStop[], x: number): LightState => ({ s: lightAt(row, x), pair: pairAt(row, x, 0), seen: reached(row, x) });

/** the moods whose stop he has reached at x */
function reached(row: readonly LightStop[], x: number): LightMoment[] {
  return [...new Set(row.filter((q, i) => i === 0 || x >= q.x).map((q) => lightMoment(q.mood)))];
}

/** the pair to hold at x, coming from `was`: on once he is LIGHT.turn past a stop, back once he is short of it again */
function pairAt(row: readonly LightStop[], x: number, was: number): number {
  const last = Math.max(0, row.length - 2);
  let p = Math.min(was, last);
  while (p < last && x >= row[p + 1].x + LIGHT.turn) p++;
  while (p > 0 && x < row[p].x) p--;
  return p;
}

export function stepLight(row: readonly LightStop[], st: LightState, x: number, dt: number): LightState {
  const want = lightAt(row, x);
  let s = Math.abs(want - st.s) > LIGHT.snap ? want : st.s + (want - st.s) * (1 - Math.exp(-dt / LIGHT.ease));
  if (Math.abs(want - s) < 0.001) s = want;
  const now = reached(row, x), fresh = now.filter((m) => !st.seen.includes(m));
  return { s, pair: pairAt(row, x, st.pair), seen: fresh.length ? [...st.seen, ...fresh] : st.seen };
}

/** the light shown as two moods and how far it is from the first to the second */
export function lightMix(row: readonly LightStop[], s: number): { a: LightMood; b: LightMood; k: number } {
  const i = Math.min(Math.floor(s), row.length - 1);
  const b = row[Math.min(i + 1, row.length - 1)];
  return { a: row[i].mood, b: b.mood, k: s - i };
}

/**
 * THE PASSAGE'S ORDER. One thing changes at a time, so no frame of it carries more full-screen layers than the gold afternoon does by
 * itself (PERFORMANCE-RULES): the sun and its beams go down first, then the far sky passes, then the middle trees, then the near strip.
 * (Coming the other way, the same in reverse.) Each is a window of the passage's 0..1.
 */
export const PASS = { sun: [0, 0.28], far: [0.28, 0.54], mid: [0.54, 0.78], near: [0.78, 1] } as const;
export type PassPart = keyof typeof PASS;
/** how far one part of the passage is through at `k`, smooth at both ends */
export function passPart(part: PassPart, k: number): number {
  const [a, b] = PASS[part];
  const u = Math.min(1, Math.max(0, (k - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
/** a cut-out strip's passage: the new one comes in whole over the old, then the old goes, so the trees are never see-through */
export const overThenOut = (u: number): { a: number; b: number } => ({ a: Math.min(1, 2 * (1 - u)), b: Math.min(1, 2 * u) });

/**
 * What is wrong with a light row (none: it may be laid): its first stop at the world's start; its stops in order, inside the world; two
 * neighbours never the same mood; each passage at least LIGHT.min px of walking with LIGHT.settle px of steady light before it; only
 * moods that are built; and only on World 5, whose backdrops they are.
 */
export function lightFaults(row: readonly LightStop[], L: { width: number; world: number }): string[] {
  const out: string[] = [];
  if (L.world !== 5) out.push(`World ${L.world} has none of the light's backdrops (World 5's)`);
  if (!row.length) return [...out, 'no stops'];
  if (row[0].x !== 0) out.push(`the first stop is at ${row[0].x}, not at the start (0)`);
  row.forEach((q, i) => {
    if (!(q.mood in LIGHT_STEM)) out.push(`no mood '${q.mood}' (${Object.keys(LIGHT_STEM).join(', ')})`);
    if (q.x < 0 || q.x > L.width) out.push(`the stop at ${q.x} is outside the world (0..${L.width})`);
    if (!i) return;
    const p = row[i - 1], over = passOver(row, i);
    if (q.mood === p.mood) out.push(`the stops at ${p.x} and ${q.x} are both '${q.mood}'`);
    if (over < LIGHT.min) out.push(`the light turns from '${p.mood}' to '${q.mood}' in ${over} px, under ${LIGHT.min}: he would see a switch`);
    if (q.x - over - p.x < LIGHT.settle) out.push(`only ${q.x - over - p.x} px of steady '${p.mood}' after ${p.x}, under ${LIGHT.settle}: the next backdrop has no time to load`);
  });
  return out;
}
