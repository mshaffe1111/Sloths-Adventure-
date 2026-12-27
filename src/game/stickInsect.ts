/**
 * stickInsect — THE BRANCH HAS KNEES (ENG-W9FIRE; World 9, 9-3's second half). A marked branch (clawRoot.ts `tap`, `alive`) over the lava that is held up by nothing: it is a stick insect as long as a
 * tree, hanging by its long legs from the leaves above, stiff with fright. Embers come along it, over or under, as along every branch; he gets out of their way as he has learned to. ONE THAT RUNS PAST HIM TO ITS TAIL TICKLES
 * IT: it giggles, and takes a step, with him on it. One that has him goes out on him: no giggle, no step, and no heart: the step is what it costs. So he crosses by playing well. It is never burnt, and it opens its eyes a little wider with every step.
 * ON NORMAL ITS HELP COSTS (the lead, 12-27): the first that has him at a step only bumps him, the second in a row costs a heart, and then it takes that one step by itself, frightened, not laughing; the next step asks him again. A tap that
 * does not get him out of the way (`wrongTap`) it answers at once: it flinches. On Easy nothing costs a heart, and who has missed often is helped sooner.
 * Whoever gets off too soon is fetched: it walks back for him. One may `come` later, let itself down out of the leaves where there is no way on, and be the way: nothing to do, nothing to lose. It is one he has ridden: that one
 * climbs into its leaves behind him first, so there are never two of it.
 * SPARKS RAIN out of the high leaves (`hat`; `both`: and an ember from below as well): it holds its leaf open over its back, by its head, and there he is dry. Sparks on the leaf are fun: it takes its step.
 * IT DARES (`next`): the way on is a burning branch, and it is too frightened: eyes shut, it stays. He goes first. Once he has passed the first ember it creeps after him, never further than he has got, and where he stands on
 * ground again it climbs over him to the front and is his way on: he is never without it for long.
 * Pure (no canvas, no engine, no stage): run by pieces/stickInsectPiece.ts, laid by direct/lay.ts Beat.sticks.
 */
import { PHYS } from './physics.ts';

/** where he has to be as one comes */
export type Side = 'over' | 'under' | 'hat' | 'both';
export interface StickRow {
  /** which of the level's marked branches it is */
  branch: number;
  /** a step for each: over, and it comes from below; under, and it comes on top */
  steps: Side[];
  /** when these are done: it lies there afraid till he is past `dares` (world x) by himself; it creeps after him, and as he stands on the ground `lands`, goes over him to lie with its tail at `x`: and more steps */
  next?: { dares: number; lands: readonly [number, number]; x: number; steps: Side[] };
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
  first: 0.35, rest: 0.25,
  /** an ember comes out so far past its head (px), so fast (px/s) */
  ahead: 112, speed: 262,
  /** it giggles so long, then it steps so long (s); the next one sets off as it steps, and where it runs on the same side as the last, at once, with no glow: nobody waits, and he is out of its way already */
  giggles: 0.15, step: 0.5,
  /** hit once: the next one glows so much longer (s); twice: none comes, it goes by itself */
  kind: 1, wait: 0.7, lets: 2, /** a tap that does him no good: it flinches so long (s) */ flinch: 0.3, /** quiet help, on Easy: he has missed so often of late, and it goes by itself after one miss, not two; so often, and it takes its next step of itself, nothing comes, and that counts so many back */ tired: 2, keeps: 4, gift: 2,
  /** he is off it so long, on the side it came from, before it goes back for him (s), a step in so long */
  fetch: 1.1, back: 0.28,
  /** a hop on it is not off it: off it is longer than this (s) */
  gone: 0.75,
  /** from the ground to its tail, and from its head to the ground at last, no more than this (px): he runs over it, and no hop is asked */
  gap: 24,
  /** the rain: each spark glows in the leaves so long (s), they set off within so long of each other (s), fall so fast (px/s), so far from each other (px) */
  glow: 0.45, spread: 0.55, falls: 230, every: 40,
  /** its leaf, open: from so far behind its head to so far before it (px), so high over its back (px); it opens in so long (s) */
  hat: { back: 140, front: 26, up: 100, opens: 0.3 },
  /** a step he has had once is his: put back, or fetched, it takes it again by itself, in so long (s) */
  again: 0.22,
  /** afraid, then brave: it keeps so far behind him (px), lies so high on the branch (px), and does as he does: he goes under one that comes on top, and it pulls itself up out of its way, so high (px), goes at most so fast (px/s); over his head it goes so high (px) and so fast (px/s) */
  behind: 82, lies: 36, pulls: 78, creeps: 460, over: 128, hurries: 430,
  /** the leaves it hangs from are so high over its back, and it is out of sight in them so much higher (px); it climbs up when he is so far past its head (px), in so long (s), and lets itself down in so long (s) */
  leaves: 112, hides: 98, past: 90, climb: 0.8, down: 1,
} as const;
export interface Stick { k: number; phase: 'waits' | 'ember' | 'giggles' | 'steps' | 'back' | 'home' | 'afraid' | 'creeps' | 'over' | 'climbs' | 'up' | 'down'; t: number; hits: number; /** px it has gone from where it was laid */ dx: number; from: number; /** px it hangs over its place */ lift: number; /** he has been off it so long (s) */ off: number;
  /** on Easy who misses often is helped sooner, and nothing costs a heart; this step is help, not his */ easy: boolean; helped: boolean;
  /** which of its two ways it is on; the furthest step he has had there; where it began there (px from where it was laid); how high it must be to be out of sight */ part: 0 | 1; won: number; /** how often he has missed of late: each step he has at the first go counts one back */ missed: number; base: number; up: number }
export const newStick = (r: StickRow, up: number = STICK.leaves + STICK.hides, easy = true): Stick => ({ easy, helped: false, k: 0, phase: r.comes ? 'up' : r.steps.length ? 'waits' : 'home', t: 0, hits: 0, dx: 0, from: 0, lift: r.comes ? up : 0, off: 9, part: 0, won: 0, missed: 0, base: 0, up });
/** the steps it is taking now */
export const stepsOf = (r: StickRow, s: Pick<Stick, 'part'>): readonly Side[] => (s.part && r.next ? r.next.steps : r.steps);
const smooth = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** its next step costs him nothing: he has missed so often */
export const free = (s: Pick<Stick, 'missed' | 'easy'>): boolean => s.easy && s.missed >= STICK.keeps;
/** does what has him now cost a heart: not on Easy, and not the first at a step */
export const costs = (s: Pick<Stick, 'hits' | 'easy'>): boolean => !s.easy && s.hits > 0;
/** HE HAS TAPPED, and is on his way to side `to` (1: on top): does that leave him in the way of the one that is coming, or was nothing coming at all? `next`: the side of the next that has yet to go by him, `rain`: sparks come (his place under its leaf is what counts then) */
export const wrongTap = (to: 1 | -1, next: 1 | -1 | null, rain: boolean): boolean => (next === null ? !rain : next === to);
export type StickEvent = 'send' | 'giggles' | 'helps' | 'step' | 'home' | 'afraid' | 'dares' | 'over' | 'climbs' | 'comes' | 'down' | 'back';
/** where he is, for one that is afraid or brave: his x, does he stand on ground, and its own two ends where it was laid */
export interface StickHim { x: number; stands: boolean; /** he hangs under his branch: one is coming on top */ hangs: boolean; x0: number; x1: number }
/** one step in time. `on`: he is on it, or hangs from it; `behind`: he is on the side it came from, off it; `ember`: what became of the one it sent: gone by him ('past'), gone out on him ('touch'); `come`: its moment is here; `go`: he is past it, and it is wanted elsewhere */
export function stepStick(s: Stick, r: StickRow, dt: number, on: boolean, behind: boolean, ember: 'past' | 'touch' | null, come: boolean, leave = false, him?: StickHim): StickEvent | null {
  const stride = r.stride ?? STICK.stride, steps = stepsOf(r, s);
  s.t += dt;
  s.off = on ? 0 : s.off + dt;
  const go = (phase: Stick['phase']) => { s.phase = phase; s.t = 0; };
  switch (s.phase) {
    case 'up': if (come && r.comes) { go('down'); return 'comes'; } return null;
    case 'down': s.lift = s.up * (1 - smooth(s.t / STICK.down)); if (s.t >= STICK.down) { s.lift = 0; go('home'); return 'down'; } return null;
    case 'home':
      if (r.next && !s.part && him && !on && him.x > him.x1 + s.dx + 24) { go('afraid'); return 'afraid'; }
      if (leave && s.off > STICK.gone) { go('climbs'); return 'climbs'; } return null;
    case 'afraid': if (him && him.x > r.next!.dares) { go('creeps'); return 'dares'; } return null;
    case 'creeps': {
      // (as far as he has got and no further, and never back)
      const n = r.next!, to = Math.min(him!.x - STICK.behind, n.lands[0] + 40) - him!.x1;
      s.dx = Math.max(s.dx, Math.min(to, s.dx + STICK.creeps * dt)); s.lift += ((him!.hangs ? STICK.pulls : STICK.lies) - s.lift) * Math.min(1, dt * 9);
      if (him!.stands && him!.x > n.lands[0] + 30 && him!.x < n.lands[1] && s.dx + him!.x1 > n.lands[0] - 60) { s.from = s.dx; go('over'); return 'over'; }
      return null;
    }
    case 'over': {
      const to = r.next!.x - him!.x0, T = (to - s.from) / STICK.hurries, u = Math.min(1, s.t / T), high = Math.min(smooth(u / 0.25), smooth((1 - u) / 0.22));
      s.dx = s.from + (to - s.from) * smooth(u); s.lift = (u < 0.5 ? STICK.lies + (STICK.over - STICK.lies) * high : STICK.over * high);
      if (u < 1) return null;
      Object.assign(s, { dx: to, lift: 0, part: 1, k: 0, won: 0, hits: 0, base: to }); go('waits'); return 'down';
    }
    case 'climbs': s.lift = s.up * smooth(s.t / STICK.climb); if (s.t >= STICK.climb) { s.lift = s.up; go('up'); } return null;
    case 'waits':
      if (!on) { if (behind && s.k > 0 && s.t > STICK.fetch) { s.k--; s.from = s.dx; go('back'); return 'back'; } if (!behind) s.t = Math.min(s.t, STICK.fetch); return null; }
      if (s.k < s.won && s.t >= 0.15) { s.hits = 0; s.from = s.dx; go('steps'); return 'step'; }
      if (s.t < (s.k || s.hits ? STICK.rest : STICK.first)) return null;
      if (s.hits >= STICK.lets - (s.easy && s.missed >= STICK.tired ? 1 : 0)) { s.hits = 0; s.helped = true; go('giggles'); return 'helps'; }
      go('ember'); return 'send';
    case 'ember':
      if (ember === 'touch') { s.hits++; s.missed = Math.min(STICK.keeps, s.missed + 1); go('waits'); return null; }
      if (ember === 'past' && s.off <= STICK.gone) { s.helped = false; if (!s.hits) s.missed = Math.max(0, s.missed - 1); s.hits = 0; go('giggles'); return 'giggles'; }
      // (he has got off: one that goes by him there tickles nobody, and nothing waits for it. A hop is not off)
      if (s.off > STICK.gone || s.t > 6) go('waits');
      return null;
    case 'giggles': if (s.t >= STICK.giggles) { s.from = s.dx; go('steps'); return 'step'; } return null;
    case 'steps': case 'back': {
      const T = s.phase === 'back' ? STICK.back : s.k < s.won ? STICK.again : STICK.step, way = s.phase === 'back' ? -1 : 1;
      s.dx = s.from + way * stride * smooth(s.t / T);
      if (s.t < T) return null;
      s.dx = s.from + way * stride;
      if (way > 0) { s.k++; if (s.k >= steps.length) { s.won = s.k; go('home'); return 'home'; } }
      if (way > 0 && s.k < s.won) { s.from = s.dx; go('steps'); return 'step'; }
      if (way > 0) { s.won = s.k; if (free(s)) { s.missed -= STICK.gift; s.hits = 0; s.helped = true; go('giggles'); return 'helps'; } go('ember'); } else { go('waits'); s.t = STICK.fetch; } // (back step after step, till it is with him)
      return null;
    }
  }
}
/** the side its ember for step `k` runs on; and does it follow the last one at once */
export const sideOf = (steps: readonly Side[], k: number): 1 | -1 => (steps[k] === 'under' ? 1 : -1);
export const rains = (q: Side | undefined): boolean => q === 'hat' || q === 'both';
export const atOnce = (steps: readonly Side[], k: number): boolean => k > 0 && steps[k] === steps[k - 1] && !rains(steps[k]);
/** is x dry, under the leaf of one whose head end is at x1 */
export const dry = (x: number, x1: number): boolean => x > x1 - STICK.hat.back + 8 && x < x1 + STICK.hat.front;
/** its sparks: where each falls over it from x0 to x1, and how long after the first it begins to glow (s): no two neighbours together, none far from the next */
export const rainOver = (x0: number, x1: number): Array<{ x: number; wait: number }> => Array.from({ length: Math.ceil((x1 + 50 - x0 + 20) / STICK.every) }, (_, i) => ({ x: x0 - 20 + (i + 0.5) * STICK.every, wait: (((i * 7) % 11) / 10) * STICK.spread }));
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
    if (w.next) {
      const n = w.next, last = n.x + (r.x1 - r.x0) + n.steps.length * (w.stride ?? STICK.stride);
      if (n.dares <= end + STICK.past || n.dares >= n.lands[0]) out.push(`${at}what it dares after is not on his way alone`);
      if (!floors.some((q) => q.y === r.y && q.x0 === n.lands[0] && q.x1 === n.lands[1]) || n.x < n.lands[1] - 2 || n.x - n.lands[1] > STICK.gap) out.push(`${at}it does not come to lie at the end of the ground he waits on`);
      if (!by(last, 1)) out.push(`${at}its last step of all does not bring it to the far side: its head ends at ${Math.round(last)}`);
    }
    if (w.comes && w.steps.length) out.push(`${at}one that lets itself down is the way: it takes no steps`);
    if (w.comes && !(w.leaf && w.comes.was < i && rows[w.comes.was]?.leaf && rows[w.comes.was].steps.length)) out.push(`${at}the one that comes is one he has ridden, and he knows it by its leaf`);
    return out;
  });
}
