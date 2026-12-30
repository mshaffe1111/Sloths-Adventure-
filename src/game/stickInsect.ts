/**
 * stickInsect — THE BRANCH HAS KNEES (ENG-W9FIRE; World 9, 9-3's second half). A marked branch (clawRoot.ts `tap`, `alive`) over the lava that is held up by nothing: it is a stick insect as long as a
 * tree, hanging by its long legs from the leaves above. IT IS AFRAID, AND FOR ITSELF, and he sees why before he ever steps on it (`alone`; the lead, 12-27): a spark falls on its back, it jumps, a small burnt mark stays and smokes; it draws in its
 * legs and hides its face. Embers come along it, over or under, as along every branch; he gets out of their way as he has learned to. ONE THAT RUNS PAST HIM leaves its mark on IT, where he was not; it winces, and takes a step, with him on it. One that has him goes out on him: no giggle, no step, and no heart: the step is what it costs. So he crosses by playing well. It is never burnt, and it opens its eyes a little wider with every step.
 * IT TAKES NO STEP FOR HIM, on Normal or Easy (the lead, 12-27): it waits, the next one glows longer, and it asks him again. On Normal the first that has him at a step only bumps him, one more in a row costs a heart; two hearts lost on one
 * ride, and no more: from then on they only bump him there (`costs`), so that nobody loses a life for not understanding it. On Easy none costs a heart. A tap that does not get him out of the way (`wrongTap`) it answers at once: it flinches.
 * Whoever gets off too soon is fetched: it walks back for him. One may `come` later, let itself down out of the leaves where there is no way on, and be the way: nothing to do, nothing to lose. It is one he has ridden: that one
 * climbs into its leaves behind him first, so there are never two of it.
 * SPARKS RAIN out of the high leaves (`hat`; `both`: and an ember from below as well): it holds its leaf over its own face first, and then over him beside it, and there he is dry. `tail`: later it is braver: it reaches back and holds the
 * leaf over its tail end, for him alone, and hides its face as it can. The rain over, it shakes itself, the marks are gone, and it looks at him.
 * IT DARES (`next`): the way on is a burning branch, and it is too frightened: eyes shut, it stays. He goes first. Once he has passed the first ember it creeps after him, never further than he has got, and where he stands on
 * ground again it climbs over him to the front and is his way on: he is never without it for long.
 * Pure (no canvas, no engine, no stage): run by pieces/stickInsectPiece.ts, laid by direct/lay.ts Beat.sticks.
 */
import { PHYS } from './physics.ts';

/** where he has to be as one comes */
export type Side = 'over' | 'under' | 'hat' | 'both' | 'tail' | 'three' | 'four';
/** SO MANY IN A ROW FOR ONE STEP, over and under by turns, the first on the side he is on (READ-1 and the lead, 12-28: a thumb that held right and tapped every two or three seconds came to the door without looking): she takes the step when they are all by, and each row has cost him a heart at the most */
export const inRow = (q: Side | undefined, easy = false): number => (q === 'three' || (q === 'four' && easy) ? 3 : q === 'four' ? 4 : 1);
export interface StickRow {
  /** which of the level's marked branches it is */
  branch: number;
  /** a step for each: over, and it comes from below; under, and it comes on top */
  steps: Side[];
  /** when these are done: it lies there afraid till he is past `dares` (world x) by himself; it creeps after him, and as he stands on the ground `lands`, goes over him to lie with its tail at `x`: and more steps */
  next?: { dares: number; lands: readonly [number, number]; x: number; steps: Side[] };
  /** how far one step goes (px) */
  stride?: number;
  /** he has missed one step STICK.slow times in a row, and it was an ember: Dot says this, once */
  tells?: string;
  /** he comes upon it alone: a spark falls on its back before he is there */
  alone?: true;
  /** a leaf on its head: he knows it again */
  leaf?: true;
  /** it is not there at first: it lets itself down out of the leaves once this moment has come, and once the row `was`, the same one, is up in its own */
  comes?: { on: string; was: number };
}
export const STICK = {
  stride: 112,
  /** he is on it: the first comes after this, and each next one so long after its step (s) */
  first: 0.35, rest: 0.25,
  /** an ember comes out so far past its head (px), so fast (px/s): whoever stands at its very head sees it itself 0.7 s and more before it is at him, upright too, and its glow long before (the lead, 12-28) */
  ahead: 156, speed: 225, /** its glow is so much shorter than any other's (s): one hardly waits for it, and still sees it in time */ sooner: 0.3,
  /** in a row each is at him so long after the last (s): he has time to turn for each, and no thumb that taps every 1.5 s or slower, whatever it begins with, meets four of them. Their stars stand so far behind each other (px), and the picture holds so much before her head for them (px). When a row is by she laughs, so long (s): a breath */
  row: { normal: 0.85, easy: 1.1, apart: 44, sees: 330, /** (sideways the picture stands still while one is under way) */ stands: true }, breath: 1, /** ... and a heart from her: she laughs first (s), it grows before her face, on the side away from him, and stays there (s), and then it flies over to him (s). It is seen to be hers (READ-1, 12-29: it began where he stood, and was taken for his own joy) */ gift: { after: 0.35, stays: 0.5, flies: 0.5, /** so far before her face (px) */ off: 26 },
  /** it giggles so long, then it steps so long (s); the next one sets off as it steps, and where it runs on the same side as the last, at once, with no glow: nobody waits, and he is out of its way already */
  giggles: 0.15, step: 0.5,
  /** hit once at a step: the next one glows so much longer (s); so often or oftener: so much longer (s) */
  kind: 1, wait: 0.7, slow: 2, waits: 1.3, /** no more hearts than this on one ride */ most: 2, /** wet so often at one step: it holds its leaf where he is (nobody is held for ever: a thumb that never lets go of right, READ-1 12-28) */ brings: 2, /** a tap that does him no good: it flinches so long (s) */ flinch: 0.3,
  /** ALONE: he is so near its tail (px), and the spark begins to glow over a place so far from its tail (px); it jumps so high, so long (px, s); he is on it, and it holds still so long before the first one comes (s) */
  alone: { near: 500, /** ... and all of it is in the picture, its face too, which reaches so far past its end (px); or he is this near, whatever is in it: from here it lands, and it has jumped and is down again, before he is there, if he runs; and the view is there by then */ face: 78, last: 396, /** the view opens so wide for it, upright and sideways (times the usual) */ wide: [1.9, 1.35], /** ... so fast (1/s) */ rate: 6, at: 128, jump: 26, jumps: 0.42, still: 0.9 },
  /** the marks on it: never nearer to each other on one side (px), no more than so many; each smokes so long (s); the rain over, or across: it shakes itself so long, and they are gone (s) */
  marks: { apart: 26, most: 10, smokes: 2.6 }, shakes: 0.6,
  /** he is off it so long, on the side it came from, before it goes back for him (s), a step in so long */
  fetch: 1.1, back: 0.28,
  /** a hop on it is not off it: off it is longer than this (s) */
  gone: 0.75,
  /** not met yet: every so often (s), for so long (s), an eye opens and a foot shifts so far (px) */
  stirs: { every: 1.5, s: 0.6, foot: 26 },
  /** its head, its tail, and the edge of a rock it comes to: he stops so far before the end (px) while nothing lies beyond */
  brink: 14, /** ... and a flick there is a hop on the spot, and he comes down on her again, unless the next foothold is no further than this (px): a hop's reach (READ-1, 12-28: a flick at her head threw him into the fire) */ hop: 130,
  /** from the ground to its tail, and from its head to the ground at last, no more than this (px): he runs over it, and no hop is asked */
  gap: 24,
  /** the rain: each spark glows in the leaves so long (s), they set off within so long of each other (s), fall so fast (px/s), so far from each other (px) */
  glow: 0.45, spread: 0.55, falls: 230, every: 40,
  /** its leaf, open: from so far behind its head to so far before it (px), so high over its back (px); it opens in so long (s) */
  hat: { back: 140, front: 46, up: 100, opens: 0.3 }, /** ... held over its tail end: from so far behind its head to so far behind it (px) */ tail: { back: 312, front: -178 },
  /** a step he has had once is his: put back, or fetched, it takes it again by itself, in so long (s) */
  again: 0.22,
  /** afraid, then brave: it keeps so far behind him (px), lies so high on the branch (px), and does as he does: he goes under one that comes on top, and it pulls itself up out of its way, so high (px), goes at most so fast (px/s); over his head it goes so high (px) and so fast (px/s) */
  behind: 82, lies: 36, pulls: 78, creeps: 460, over: 128, hurries: 430,
  /** the leaves it hangs from are so high over its back, and it is out of sight in them so much higher (px); it climbs up when he is so far past its head (px), in so long (s), and lets itself down in so long (s) */
  leaves: 112, hides: 98, past: 90, climb: 0.8, down: 0.65,
} as const;
export interface Stick { k: number; phase: 'waits' | 'ember' | 'giggles' | 'steps' | 'back' | 'home' | 'afraid' | 'creeps' | 'over' | 'climbs' | 'up' | 'down'; t: number; hits: number; /** px it has gone from where it was laid */ dx: number; from: number; /** px it hangs over its place */ lift: number; /** he has been off it so long (s) */ off: number;
  /** on Easy nothing costs a heart; what each of its two rides has cost him */ easy: boolean; lost: [number, number];
  /** which of its two ways it is on; the furthest step he has had there; where it began there (px from where it was laid); how high it must be to be out of sight */ part: 0 | 1; won: number; base: number; up: number }
export const newStick = (r: StickRow, up: number = STICK.leaves + STICK.hides, easy = true): Stick => ({ easy, lost: [0, 0], k: 0, phase: r.comes ? 'up' : r.steps.length ? 'waits' : 'home', t: 0, hits: 0, dx: 0, from: 0, lift: r.comes ? up : 0, off: 9, part: 0, won: 0, base: 0, up });
/** the steps it is taking now */
export const stepsOf = (r: StickRow, s: Pick<Stick, 'part'>): readonly Side[] => (s.part && r.next ? r.next.steps : r.steps);
const smooth = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** does what has him now cost a heart: not on Easy, not the first at a step, and never more than STICK.most on one ride */
export const costs = (s: Pick<Stick, 'hits' | 'easy' | 'lost' | 'part'>): boolean => !s.easy && s.hits > 0 && s.lost[s.part] < STICK.most;
/** he has missed this step so often: the next one glows so much longer (s) */
export const longer = (s: Pick<Stick, 'hits'>): number => (s.hits >= STICK.slow ? STICK.waits : s.hits >= STICK.kind ? STICK.wait : 0);
/** HE HAS TAPPED, and is on his way to side `to` (1: on top): does that leave him in the way of the one that is coming, or was nothing coming at all? `next`: the side of the next that has yet to go by him, `rain`: sparks come (his place under its leaf is what counts then) */
export const wrongTap = (to: 1 | -1, next: 1 | -1 | null, rain: boolean): boolean => (next === null ? !rain : next === to);
export type StickEvent = 'send' | 'giggles' | 'step' | 'home' | 'afraid' | 'dares' | 'over' | 'climbs' | 'comes' | 'down' | 'back';
/** where he is, for one that is afraid or brave: his x, does he stand on ground, and its own two ends where it was laid */
export interface StickHim { x: number; stands: boolean; /** he hangs under his branch: one is coming on top */ hangs: boolean; x0: number; x1: number; /** something stands across the branch where it is, so high (px) */ over?: number }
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
      // (as far as he has got and no further; he steps back, and it backs away with him. A stump across the way: it climbs over)
      const n = r.next!, to = Math.max(steps.length * stride, Math.min(him!.x - STICK.behind, n.lands[0] + 40) - him!.x1);
      s.dx += Math.max(-STICK.creeps * dt, Math.min(STICK.creeps * dt, to - s.dx)); s.lift += (Math.max(him!.hangs ? STICK.pulls : STICK.lies, him!.over ?? 0) - s.lift) * Math.min(1, dt * 9);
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
      if (!on) { if (!s.k) s.t = 0; /* (what comes first waits till he has been on it a while) */ if (behind && s.k > 0 && s.t > STICK.fetch) { s.k--; s.from = s.dx; go('back'); return 'back'; } if (!behind) s.t = Math.min(s.t, STICK.fetch); return null; }
      if (s.k < s.won && s.t >= 0.15) { s.hits = 0; s.from = s.dx; go('steps'); return 'step'; }
      if (s.t < (s.k || s.hits ? STICK.rest : r.alone ? STICK.alone.still : STICK.first)) return null;
      go('ember'); return 'send';
    case 'ember':
      if (ember === 'touch') { if (costs(s)) s.lost[s.part]++; s.hits++; go('waits'); return null; }
      if (ember === 'past' && s.off <= STICK.gone) { s.hits = 0; go('giggles'); return 'giggles'; }
      // (he has got off: one that goes by him there tickles nobody, and nothing waits for it. A hop is not off)
      if (s.off > STICK.gone || s.t > 9) go('waits');
      return null;
    case 'giggles': if (s.t >= (inRow(steps[s.k]) > 1 ? STICK.breath : STICK.giggles)) { s.from = s.dx; go('steps'); return 'step'; } return null;
    case 'steps': case 'back': {
      const T = s.phase === 'back' ? STICK.back : s.k < s.won ? STICK.again : STICK.step, way = s.phase === 'back' ? -1 : 1;
      s.dx = s.from + way * stride * smooth(s.t / T);
      if (s.t < T) return null;
      s.dx = s.from + way * stride;
      if (way > 0) { s.k++; if (s.k >= steps.length) { s.won = s.k; go('home'); return 'home'; } }
      if (way > 0 && s.k < s.won) { s.from = s.dx; go('steps'); return 'step'; }
      if (way > 0) { s.won = s.k; go('ember'); } else { go('waits'); s.t = STICK.fetch; } // (back step after step, till it is with him)
      return null;
    }
  }
}
/** the side its ember for step `k` runs on; and does it follow the last one at once */
export const sideOf = (steps: readonly Side[], k: number): 1 | -1 => (steps[k] === 'under' ? 1 : -1);
export const rains = (q: Side | undefined): boolean => q === 'hat' || q === 'both' || q === 'tail';
export const atOnce = (steps: readonly Side[], k: number): boolean => k > 0 && steps[k] === steps[k - 1] && !rains(steps[k]);
/** where it holds its leaf in the rain of this step: over its face and him beside it, or over its tail end */
export const leafOf = (q: Side | undefined): { back: number; front: number } => (q === 'tail' ? STICK.tail : STICK.hat);
/** is x dry, under the leaf of one whose head end is at x1 */
export const dry = (x: number, x1: number, q: Side = 'hat'): boolean => x > x1 - leafOf(q).back + 8 && x < x1 + leafOf(q).front - (q === 'tail' ? 8 : 0);
/** where he stands best then */
export const bestAt = (x1: number, q: Side | undefined): number => (q === 'tail' ? x1 + (STICK.tail.front - STICK.tail.back) / 2 : x1 - 70);
/** its sparks: where each falls over it from x0 to x1, and how long after the first it begins to glow (s): no two neighbours together, none far from the next */
export const rainOver = (x0: number, x1: number): Array<{ x: number; wait: number }> => Array.from({ length: Math.ceil((x1 + 50 - x0 + 20) / STICK.every) }, (_, i) => ({ x: x0 - 20 + (i + 0.5) * STICK.every, wait: (((i * 7) % 11) / 10) * STICK.spread }));
/** what is wrong with a row, in words */
/**
 * ITS WHOLE WAY AS A FLOOR, for the check that asks where he can get to (levelCheck.ts; as the backs that carry him are, neighbours.ts): he stands on its back wherever it goes, step by step, from where it was laid to where it sets him down,
 * and again from where it lies after it has dared. Only while its legs hold it up: `rides` false (a test's planted fault), and it stays where it was laid
 */
export const STICK_VIEW = { rides: true };
export function stickView<P extends { id: number; x: number; y: number; width: number }, S extends { platforms: P[]; sticks?: StickRow[]; clawRoots?: ReadonlyArray<{ x0: number; x1: number; y: number; tops?: ReadonlyArray<{ id: number }> }> }>(stage: S): S {
  if (!stage.sticks?.length || !stage.clawRoots || !STICK_VIEW.rides) return stage;
  const platforms = stage.platforms.map((p) => ({ ...p })), free = () => Math.max(...platforms.map((p) => p.id)) + 1;
  for (const w of stage.sticks) {
    const r = stage.clawRoots[w.branch], top = r && platforms.find((p) => r.tops?.some((q) => q.id === p.id)), far = (k: number) => k * (w.stride ?? STICK.stride); if (!r || !top) continue;
    top.width = r.x1 + far(w.steps.length) - top.x; if (w.next) platforms.push({ ...top, id: free(), x: w.next.x, width: r.x1 - r.x0 + far(w.next.steps.length) });
  }
  return { ...stage, platforms };
}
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
