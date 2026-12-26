/**
 * stickInsect — THE BRANCH HAS KNEES (ENG-W9FIRE; World 9, 9-3's second half). A marked branch (clawRoot.ts `tap`, `alive`) over the lava that is held up by nothing: it is a stick insect as long as a
 * tree, hanging by its long legs from the leaves above, stiff with fright. Embers come along it, over or under, as along every branch; he gets out of their way as he has learned to. ONE THAT RUNS PAST HIM TO ITS TAIL TICKLES
 * IT: it giggles, and takes a step, with him on it. One that has him goes out on him: no giggle, no step, and no heart: the step is what it costs. So he crosses by playing well. It is never burnt, and it opens its eyes a little wider with every step.
 * Whoever gets off too soon is fetched: it walks back for him. One may `come` later, let itself down out of the leaves where there is no way on, and be the way: nothing to do, nothing to lose. It is one he has ridden: that one
 * climbs into its leaves behind him first, so there are never two of it.
 * Pure (no canvas, no engine, no stage): run by pieces/stickInsectPiece.ts, laid by direct/lay.ts Beat.sticks.
 */
import { PHYS } from './physics.ts';

/** where he has to be as one comes */
export type Side = 'over' | 'under';
export interface StickRow {
  /** which of the level's marked branches it is */
  branch: number;
  /** a step for each: over, and it comes from below; under, and it comes on top */
  steps: Side[];
  /** how far one step goes (px) */
  stride?: number;
  /** a leaf on its head: he knows it again */
  leaf?: true;
  /** it is not there at first: it lets itself down out of the leaves once this moment has come, and once the row `was`, the same one, is up in its own */
  comes?: { on: string; was: number };
}
export const STICK = {
  stride: 112,
  /** he is on it: the first comes after this, and each next one so long after its step (s) */
  first: 0.55, rest: 0.25,
  /** an ember comes out so far past its head (px), so fast (px/s) */
  ahead: 112, speed: 262,
  /** it giggles so long, then it steps so long (s); the next one sets off as it steps, and where it runs on the same side as the last, at once, with no glow: nobody waits, and he is out of its way already */
  giggles: 0.15, step: 0.5,
  /** hit twice in a row: the next one glows so much longer (s); three times: none comes, it goes by itself */
  kind: 2, wait: 0.7, lets: 3,
  /** he is off it so long, on the side it came from, before it goes back for him (s), a step in so long */
  fetch: 1.1, back: 0.28,
  /** a hop on it is not off it: off it is longer than this (s) */
  gone: 0.75,
  /** from the ground to its tail, and from its head to the ground at last, no more than this (px): he runs over it, and no hop is asked */
  gap: 24,
  /** the leaves it hangs from are so high over its back, and it is out of sight in them so high over its place (px); it climbs up when he is so far past its head (px), in so long (s), and lets itself down in so long (s) */
  leaves: 112, up: 210, past: 90, climb: 0.8, down: 1,
} as const;
export interface Stick { k: number; phase: 'waits' | 'ember' | 'giggles' | 'steps' | 'back' | 'home' | 'climbs' | 'up' | 'down'; t: number; hits: number; /** px it has gone from where it was laid */ dx: number; from: number; /** px it hangs over its place */ lift: number; /** he has been off it so long (s) */ off: number }
export const newStick = (r: StickRow): Stick => ({ k: 0, phase: r.comes ? 'up' : r.steps.length ? 'waits' : 'home', t: 0, hits: 0, dx: 0, from: 0, lift: r.comes ? STICK.up : 0, off: 9 });
const smooth = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
export type StickEvent = 'send' | 'giggles' | 'step' | 'home' | 'climbs' | 'comes' | 'down' | 'back';
/** one step in time. `on`: he is on it, or hangs from it; `behind`: he is on the side it came from, off it; `ember`: what became of the one it sent: gone by him ('past'), gone out on him ('touch'); `come`: its moment is here; `go`: he is past it, and it is wanted elsewhere */
export function stepStick(s: Stick, r: StickRow, dt: number, on: boolean, behind: boolean, ember: 'past' | 'touch' | null, come: boolean, leave = false): StickEvent | null {
  const stride = r.stride ?? STICK.stride;
  s.t += dt;
  s.off = on ? 0 : s.off + dt;
  const go = (phase: Stick['phase']) => { s.phase = phase; s.t = 0; };
  switch (s.phase) {
    case 'up': if (come && r.comes) { go('down'); return 'comes'; } return null;
    case 'down': s.lift = STICK.up * (1 - smooth(s.t / STICK.down)); if (s.t >= STICK.down) { s.lift = 0; go('home'); return 'down'; } return null;
    case 'home': if (leave && s.off > STICK.gone) { go('climbs'); return 'climbs'; } return null;
    case 'climbs': s.lift = STICK.up * smooth(s.t / STICK.climb); if (s.t >= STICK.climb) { s.lift = STICK.up; go('up'); } return null;
    case 'waits':
      if (!on) { if (behind && s.k > 0 && s.t > STICK.fetch) { s.k--; s.from = s.dx; go('back'); return 'back'; } if (!behind) s.t = Math.min(s.t, STICK.fetch); return null; }
      if (s.t < (s.k || s.hits ? STICK.rest : STICK.first)) return null;
      if (s.hits >= STICK.lets) { s.hits = 0; go('giggles'); return 'giggles'; }
      go('ember'); return 'send';
    case 'ember':
      if (ember === 'touch') { s.hits++; go('waits'); return null; }
      if (ember === 'past' && s.off <= STICK.gone) { s.hits = 0; go('giggles'); return 'giggles'; }
      // (he has got off: one that goes by him there tickles nobody, and nothing waits for it. A hop is not off)
      if (s.off > STICK.gone || s.t > 6) go('waits');
      return null;
    case 'giggles': if (s.t >= STICK.giggles) { s.from = s.dx; go('steps'); return 'step'; } return null;
    case 'steps': case 'back': {
      const T = s.phase === 'back' ? STICK.back : STICK.step, way = s.phase === 'back' ? -1 : 1;
      s.dx = s.from + way * stride * smooth(s.t / T);
      if (s.t < T) return null;
      s.dx = s.from + way * stride;
      if (way > 0) { s.k++; if (s.k >= r.steps.length) { go('home'); return 'home'; } }
      if (way > 0) go('ember'); else { go('waits'); s.t = STICK.fetch; } // (back step after step, till it is with him)
      return null;
    }
  }
}
/** the side its ember for step `k` runs on; and does it follow the last one at once */
export const sideOf = (r: StickRow, k: number): 1 | -1 => (r.steps[k] === 'under' ? 1 : -1);
export const atOnce = (r: StickRow, k: number): boolean => k > 0 && r.steps[k] === r.steps[k - 1];
/** what is wrong with a row, in words */
export function stickFaults(rows: readonly StickRow[], roots: ReadonlyArray<{ x0: number; x1: number; y: number; tap?: true; roll?: true; catch?: true; alive?: true }>, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  return rows.flatMap((w, i) => {
    const r = roots[w.branch], at = `stick insect ${i + 1}: `; if (!r) return [`${at}no marked branch number ${w.branch}`];
    const out: string[] = [], end = r.x1 + w.steps.length * (w.stride ?? STICK.stride), by = (x: number, side: -1 | 1) => floors.some((q) => q.y === r.y && (side < 0 ? q.x1 <= x + 2 && x - q.x1 <= STICK.gap : q.x0 >= x - 2 && q.x0 - x <= STICK.gap));
    if (!r.tap || !r.roll || !r.catch || !r.alive) out.push(`${at}its branch wants \`tap\`, \`roll\`, \`catch\` and \`alive\``);
    if (r.x1 - r.x0 < 260) out.push(`${at}${Math.round(r.x1 - r.x0)} px long: 260 or more to stand on`);
    if (!by(r.x0, -1)) out.push(`${at}no ground within ${STICK.gap} px of its tail, level with it`);
    if (!by(end, 1)) out.push(`${at}its last step does not bring it to the far side: its head ends at ${Math.round(end)}`);
    if (STICK.speed >= PHYS.maxRun) out.push(`${at}its embers are faster than he is`);
    if (w.comes && w.steps.length) out.push(`${at}one that lets itself down is the way: it takes no steps`);
    if (w.comes && !(w.leaf && w.comes.was < i && rows[w.comes.was]?.leaf && rows[w.comes.was].steps.length)) out.push(`${at}the one that comes is one he has ridden, and he knows it by its leaf`);
    return out;
  });
}
