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
export type LightMood = 'gold' | 'dusk' | 'lamps' | 'hall' | 'evening' | 'moon' | 'candles';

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
  /** px of steady light after a stop before the next passage may begin */
  settle: 400,
  /** THE FOREST CHANGES AT A PLACE: the first tree of a stop's forest passes HIM at the stop's x. It scrolls at a fifth of his walk
   *  (scenery.ts, the middle strip), so sideways on the widest phone it comes in at the right edge `before` px sooner, and the last of the
   *  old forest leaves at the left within `turn` px after: there the backdrop behind him is let go and the next one asked for (`back`
   *  px back it is asked for again, so a walk to and fro there loads nothing), and it has `load` px to come in */
  before: 3900, turn: 2500, back: 100, load: 500,
  /** the shown light follows his place with this time constant (s): a hop or a knock back never flickers it */
  ease: 0.7,
  /** a jump of more than this many stops (a restart, the tests' harness) is shown at once: there was no walk to show */
  snap: 1,
} as const;

/**
 * a mood's painted backdrop (paintedBackdrops.ts strip set), the ONE place it is named. `hall` and `candles` are STAND-INS until their own
 * strips are painted (reference/art/w5-light/STRIPS-HALL-CANDLES.md: 'w5hall', 'w5candles'): the new set's name goes here and nothing else
 */
export const LIGHT_STEM: Record<LightMood, string> = {
  gold: 'w5', dusk: 'w5dusk1', lamps: 'w5dusk2', evening: 'w5twi2', moon: 'w5night', hall: 'w5twi2', candles: 'w5twi2',
};

/** the light's moments: other rows may wait for one (w5Play.ts moment) */
export type LightMoment = `light:${LightMood}`;
export const lightMoment = (m: LightMood): LightMoment => `light:${m}`;

/** how long the passage into stop `i` is (px); 0 for the first */
export function passOver(row: readonly LightStop[], i: number): number {
  if (i <= 0) return 0;
  return row[i].over ?? Math.min(LIGHT.over, row[i].x - row[i - 1].x - LIGHT.settle);
}

/** the light a tree at `x` stands in: its place's own, as the painted trees' is (a set's trees begin at its stop), wherever he is */
export function moodAt(row: readonly LightStop[], x: number): LightMood {
  let m = row[0].mood;
  for (const q of row) if (q.x <= x) m = q.mood;
  return m;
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
  /** the first stop whose backdrop is held, and whether the next one's is too (HOLD) */
  pair: number;
  two: boolean;
  /** s that one of the two held has not been needed (HOLD.wait) */
  idle: number;
  /** the moods he has walked into, in order (the first stop's too) */
  seen: LightMoment[];
}

export const newLight = (row: readonly LightStop[], x: number, at?: LightPlace): LightState => ({ s: lightAt(row, x), ...holdAt(row, x, { pair: 0, two: false }, at), idle: 0, seen: reached(row, x) });

/** the moods whose stop he has reached at x */
function reached(row: readonly LightStop[], x: number): LightMoment[] {
  return [...new Set(row.filter((q, i) => i === 0 || x >= q.x).map((q) => lightMoment(q.mood)))];
}

/** what the camera shows now (world px: its left edge and its width), and the flag he would come back at */
export interface LightPlace { camX: number; vw: number; flag?: number }

/**
 * ONE BACKDROP IS HELD, TWO ONLY AROUND A TURN (a set is about 52 MB of strips and up to 50 of their fitted copies; the set behind him used
 * to stay to the end of the level, and the next one was held from its start). A set is held while its forest, or the sky's passage into
 * it, is within some px of walking of what the camera really shows, upright or sideways; and while the flag he would come back at shows it.
 */
export const HOLD = {
  /** the widest view (world px) LIGHT.before and LIGHT.turn were laid out for */
  wide: 1200,
  /** px of walking before a set comes into view that it is asked for: about 3.5 s at his run */
  ahead: 1000,
  /** px of walking past the last of the old forest that its set is needed, and asked for again on a walk back: about 2.5 s at his run */
  behind: 700,
  /** s a set must have been needed by nothing before it is let go: the camera zooms out and in again over a gap or a climb (440 px of view to
   *  690 upright), and a set at the edge of being needed was let go and asked for again with it */
  wait: 3,
} as const;
/** the two strips that change at a place (the shares of his walk they scroll at: scenery.ts) */
const PARS = [0.2, 0.42] as const;
/** the camera's left edge as the first tree of the stop at `x` comes in at the view's right edge, and as it goes out at its left */
export const seamIn = (x: number, vw: number): number => Math.min(...PARS.map((par) => x - vw * HE_STANDS - (vw * (1 - HE_STANDS)) / par));
export const seamOut = (x: number, vw: number): number => Math.max(...PARS.map((par) => x - vw * HE_STANDS + (vw * HE_STANDS) / par));

/** which stops' backdrops to hold at x, coming from `was` */
function holdAt(row: readonly LightStop[], x: number, was: { pair: number; two: boolean }, at: LightPlace = { camX: x - HOLD.wide * HE_STANDS, vw: HOLD.wide }): { pair: number; two: boolean } {
  const last = row.length - 1, { camX, vw, flag } = at;
  /** stop n's set is needed within `m` px of walking on */
  const coming = (n: number, m: number) => n <= last && (camX >= seamIn(row[n].x, vw) - m || x >= row[n].x - passOver(row, n) - m);
  /** the set before stop n is needed still: some of it is in the view, or was `m` px of walking ago */
  const seen = (n: number, m: number) => camX <= seamOut(row[n].x, vw) + m || x < row[n].x;
  /** or it shows at the flag (which keeps a set, and never asks for one: coming back there, the view itself does) */
  const atFlag = (n: number) => flag !== undefined && flag - vw * HE_STANDS <= seamOut(row[n].x, vw);
  // (three are never held: where two turns are near each other the first set goes, and the third is asked for, as late as the row's own
  //  rule allows (lightFaults `apart`), when the first is out of view)
  const late = LIGHT.before + LIGHT.load - ((1 - HE_STANDS) / PARS[0]) * HOLD.wide;
  let p = Math.min(was.pair, last);
  while (p < last && ((!seen(p + 1, HOLD.behind) && !atFlag(p + 1)) || coming(p + 2, late))) p++;
  while (p > 0 && seen(p, HOLD.behind) && !coming(p + 1, late + LIGHT.back)) p--;
  return { pair: p, two: p < last && coming(p + 1, HOLD.ahead) };
}

export function stepLight(row: readonly LightStop[], st: LightState, x: number, dt: number, at?: LightPlace): LightState {
  const want = lightAt(row, x);
  let s = Math.abs(want - st.s) > LIGHT.snap ? want : st.s + (want - st.s) * (1 - Math.exp(-dt / LIGHT.ease));
  if (Math.abs(want - s) < 0.001) s = want;
  const now = reached(row, x), fresh = now.filter((m) => !st.seen.includes(m));
  const need = holdAt(row, x, st, at), idle = st.two && !need.two && (need.pair === st.pair || need.pair === st.pair + 1) ? st.idle + dt : 0;
  const hold = idle > 0 && idle < HOLD.wait ? { pair: st.pair, two: true } : need;
  return { s, ...hold, idle: hold === need ? 0 : idle, seen: fresh.length ? [...st.seen, ...fresh] : st.seen };
}

/** the light shown as two moods and how far it is from the first to the second */
export function lightMix(row: readonly LightStop[], s: number): { a: LightMood; b: LightMood; k: number } {
  const i = Math.min(Math.floor(s), row.length - 1);
  const b = row[Math.min(i + 1, row.length - 1)];
  return { a: row[i].mood, b: b.mood, k: s - i };
}

/**
 * THE PASSAGE'S ORDER. The sun and its beams go down first, then the far sky passes from one painting to the other, so no frame of it
 * carries more full-screen layers than the gold afternoon does by itself (PERFORMANCE-RULES). Each is a window of the passage's 0..1.
 * The middle trees and the near strip never fade: they change at a place (LIGHT.before), each column of them drawn once.
 */
export const PASS = { sun: [0, 0.3], far: [0.3, 1] } as const;
export type PassPart = keyof typeof PASS;
/** how far one part of the passage is through at `k`, smooth at both ends */
export function passPart(part: PassPart, k: number): number {
  const [a, b] = PASS[part];
  const u = Math.min(1, Math.max(0, (k - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
/** where he stands in the view, a share of its width from the left (the camera's own framing, near enough for a tree far behind him) */
export const HE_STANDS = 0.36;
/** where the first tree of the stop at `x` is in the view now (view px from its left; `par`: its strip's share of the camera's walk) */
export const seamAt = (x: number, camX: number, vw: number, par: number): number => vw * HE_STANDS + (x - vw * HE_STANDS - camX) * par;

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
    // (a third forest never comes in while the first is still in view: three sets would be in memory at once)
    const apart = LIGHT.turn + LIGHT.load + LIGHT.before;
    if (i > 1 && q.x - p.x < apart) out.push(`the stops at ${p.x} and ${q.x} are ${q.x - p.x} px apart, under ${apart}: three forests would be in view or in memory at once`);
    if (q.x - over - p.x < LIGHT.settle) out.push(`only ${q.x - over - p.x} px of steady '${p.mood}' after ${p.x}, under ${LIGHT.settle}`);
  });
  return out;
}

// ───────────────────────────── lamps, lanterns, candles ─────────────────────────────

export type LightKind = 'lamp' | 'lantern' | 'candle';
/** a light standing at x, its foot at y (a floor's top, or a table's or a post's: `up` in the row) */
export interface LightSource { kind: LightKind; x: number; y: number }
/** each light: its painted piece (w5PropsData.ts) and how tall it is drawn (Pokey 89), where its flame is over its foot (a share of that
 *  height), how far its light reaches (px) and how strong it is at its middle in a full-dark mood. The candle is a STAND-IN: World 5 has
 *  no painted candle (the strips' page lists it); the small stone lantern stands for it, at a candle's size */
export const LIGHT_KIND: Record<LightKind, { piece: 'lantern' | 'lantern2'; h: number; flame: number; reach: number; a: number }> = {
  lamp: { piece: 'lantern2', h: 104, flame: 0.52, reach: 170, a: 0.5 },
  lantern: { piece: 'lantern', h: 84, flame: 0.5, reach: 260, a: 0.62 },
  candle: { piece: 'lantern2', h: 34, flame: 0.52, reach: 95, a: 0.46 },
};
/** the most light a phone's view may hold (the lights' reach squares over the sideways view, which is the shorter: 1100 x 508 world px): less
 *  than the gold afternoon's own sun, which a mood with lights in it does not have */
export const LIGHT_LOAD = { view: 1100, area: 1100 * 508, most: 1 } as const;

/** what is wrong with a level's lights: each foot on something at its x, and never more of them in one view than the frame can carry */
export function lightSourceFaults(rows: readonly (LightSource & { floor: number })[], platforms: readonly { x: number; y: number; width: number }[]): string[] {
  const out: string[] = [];
  for (const q of rows) if (!platforms.some((p) => Math.abs(p.y - q.floor) < 1 && q.x >= p.x && q.x <= p.x + p.width)) out.push(`the ${q.kind} at ${q.x} has no floor under it at ${q.floor}`);
  const load = (q: LightSource) => (2 * LIGHT_KIND[q.kind].reach) ** 2 / LIGHT_LOAD.area;
  for (const q of rows) {
    const sum = rows.filter((r) => r.x >= q.x && r.x < q.x + LIGHT_LOAD.view).reduce((n, r) => n + load(r), 0);
    if (sum > LIGHT_LOAD.most) { out.push(`the lights from ${q.x} to ${q.x + LIGHT_LOAD.view} are too many for one view (${sum.toFixed(2)} of ${LIGHT_LOAD.most})`); break; }
  }
  return out;
}
