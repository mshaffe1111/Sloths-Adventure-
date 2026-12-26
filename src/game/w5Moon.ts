/**
 * w5Moon — LIGHT AND SHADE STEPS (World 5, ENG-W5H; 5-8 "Where she stopped", 5-9's room five; w5-plan pieces 16 and 17). The rules and the
 * run, no canvas (its look: w5MoonLook.ts). Laid by data: lay.ts Beat.moons (layMoons, moonFaults below).
 *
 *   THE BREATH     a moonflower opens and closes on its own slow breath (MOON5). In its light, PETAL steps are there; in the shade, BARK
 *                  steps are. While one comes and the other goes BOTH are there (`over` seconds), so the change itself never drops him.
 *   A STEP         by default a petal over a bark step in one place: as the light comes the petal rises out of the bark and lifts him
 *                  (MOON5_STEP.rise), as it goes it lowers him back onto the bark. `only: 'light'` is a petal with no bark under it, `only:
 *                  'shade'` bark with no petal: those are what he times his walk to. Petals are SOFT ground (w5Kit.ts SOFT, unchanged:
 *                  they droop his eyes, stopped on one he sits); bark is safe for as long as he likes.
 *   THE WAVE       flowers differ by `phase` alone (a share of the one breath): half a breath apart they breathe against each other and the
 *                  light walks across the valley.
 *   THE STARE      in the light the view eases wider and the music fills in (`stare`, read by engine.ts); his eyes droop by SOFT alone.
 *   THE DARK ONE   `dark`: a flower that never opens. Flicker comes in once, passes his face, and lights its three steps one by one; they stay.
 *   HE WALKS ON    `follow`: the great flower, open. Ahead of it is dark and nothing is there. While he looks, nothing comes; walking away
 *                  from it, its light follows him and the steps open one by one ahead of his feet. What is lit stays lit. They are bark and
 *                  they touch: he can stop anywhere, and is never dropped.
 *
 * It keeps its own clock (seconds since the stage, or its room, started: restartRoom), so a room starts the same way every time.
 */
import type { Platform, PlayerState } from './types.ts';

type Setting = 'normal' | 'easy';

/** the breath (s): full light, both there (as the light goes, and again as it comes), full shade. One breath: light + shade + 2 x over */
export const MOON5: Record<Setting, { light: number; shade: number; over: number }> = {
  normal: { light: 3.0, shade: 2.6, over: 1.4 },
  easy: { light: 3.8, shade: 3.2, over: 2.0 },
};
/** a flower's own turn (MoonRow.turn), or the setting's: a room is one screen he waits in, and a whole valley's slow breath is long to stand before (the lead,
 *  12-23: nobody stands over about 7 s) */
export interface Turn { light: number; shade: number; over: number }
export type Lungs = Setting | Turn;
export const turnOf = (s: Lungs): Turn => (typeof s === 'string' ? MOON5[s] : s);
export const breathOf = (s: Lungs): number => { const B = turnOf(s); return B.light + B.shade + 2 * B.over; };

export const MOON5_STEP = {
  /** a step's width by default, and how deep its platform is (px: a thin step, never a wall) */
  w: 96,
  thin: 24,
  /** how far the petal lifts him over its bark (px) */
  rise: 30,
  /** the share of the going that is only the tell (the petal shivers, still high), before it sinks to the bark */
  tell: 0.45,
} as const;

/** what a careful child needs (moonHolds): how long he takes to see the change, and to run to the edge and be off (s), how far he hops (edge to edge, px) and how high, how far
 *  down a landing may be, and how long the place he hops to must still stand after his own has gone (s). And of a run of timed steps he crosses
 *  without stopping (crossShare): each hop, landing to landing, for a child who takes his time and for a quick one (0.6 to 0.7 s, DIRECT-59), and the first with its run-up (s), how long a step must be there before and
 *  after he comes to it (s), and the least share of a breath in which he may set off. Bark this long (px) between two steps is a rest: the run ends on it. `back`: a seat's set-back this near
 *  the step he sat on (px) is still the same crossing (W5Moon.landing) */
export const MOON5_CHILD = { see: 0.4, go: 0.3, hop: 110, up: 62, down: 170, after: 1.0, beat: 0.78, quick: 0.6, first: 0.75, before: 0.2, stay: 0.5, share: 0.15, rest: 80, back: 420 } as const;

/** how large a breathing flower may be painted (1: 186 x 210 px open). Past `most` its painting goes soft at 2x */
export const MOON5_SIZE = { least: 0.8, most: 1.5 } as const;

/** how far round him a flower or a step is his to read now (px): a leap and a half */
const MOON5_READ = 435;

export const DARK5 = {
  /** exactly this many steps under a dark flower */
  steps: 3,
  /** the firefly comes once he is this near its first step (px) */
  near: 330,
  /** its way: in from the view's edge to his face, there, then from step to step, then a stay over the last, then off (s) */
  come: 1.3, face: 0.8, step: 0.7, stay: 5, off: 1.4,
} as const;

export const FOLLOW5 = {
  /** how far ahead of his middle the light goes while he walks (px), and how fast its edge comes up from behind (px/s; his run is 285) */
  ahead: 300, speed: 430,
  /** he has come to it this near its foot (px): the card he came with closes, and whatever starts in the next moment (s) */
  meet: 260, closes: 0.3,
  /** slower than this away from it (px/s) is not walking on */
  walk: 25,
  /** a step this near him opens whatever the light is doing: he is never over a step that is not there (px) */
  sure: 120,
  /** the first step stands at least this far from the flower (px): room to stand, look, and turn away; and the light to come up */
  first: 240,
  /** the steps touch (edge to edge, px at most), and each is no higher than he walks up without a hop (px) */
  gap: 6, up: 14,
  /** how long a step takes to open (s); it holds him from the first moment of it */
  bloom: 0.7,
} as const;

// ───────────────────────────── the breath ─────────────────────────────

export type BreathPhase = 'shade' | 'coming' | 'light' | 'going';
export interface Breath {
  phase: BreathPhase;
  /** 0..1 through this phase */
  u: number;
  /** how open the flower is, 0 shut .. 1 open: its light */
  lit: number;
  petal: boolean;
  bark: boolean;
  /** the petal's height over its bark, 0..1 of MOON5_STEP.rise */
  up: number;
}
const smooth = (u: number): number => u * u * (3 - 2 * u);

/** a flower's breath at `t` (s on the piece's own clock), `phase` 0..1 of a breath ahead. It starts shut (the shade first), so the first
 *  thing a child sees it do is open */
export function breathAt(t: number, phase: number, s: Lungs): Breath {
  const B = turnOf(s), P = breathOf(s);
  let c = (t + phase * P) % P;
  if (c < 0) c += P;
  if (c < B.shade) return { phase: 'shade', u: c / B.shade, lit: 0, petal: false, bark: true, up: 0 };
  c -= B.shade;
  if (c < B.over) {
    const u = c / B.over;
    return { phase: 'coming', u, lit: smooth(u), petal: true, bark: true, up: smooth(u) };
  }
  c -= B.over;
  if (c < B.light) return { phase: 'light', u: c / B.light, lit: 1, petal: true, bark: false, up: 1 };
  const u = Math.min(1, (c - B.light) / B.over);
  const v = Math.max(0, (u - MOON5_STEP.tell) / (1 - MOON5_STEP.tell));
  return { phase: 'going', u, lit: 1 - smooth(u), petal: true, bark: true, up: 1 - smooth(v) };
}

// ───────────────────────────── the rows ─────────────────────────────

export interface MoonStepRow { /** its middle */ x: number; /** its bark's top */ y: number; w?: number; only?: 'light' | 'shade' }
/** one moonflower (lay.ts Beat.moons): its foot at (x, floor), and the steps its light rules */
export interface MoonRow {
  x: number;
  floor: number;
  /** 0..1 of a breath ahead of a flower with none: 0.5 breathes against it */
  phase?: number;
  /** its own turn (s), where the setting's is too slow a one */
  turn?: Turn;
  /** where its light falls (default: its steps, 70 px past each end) */
  pool?: { x0: number; x1: number };
  steps: MoonStepRow[];
  /** how large it is painted (1: 186 x 210 px open; at most MOON5_SIZE.most). Its light and its steps keep their rules */
  size?: number;
  /** the flower that will not open: the firefly lights its three steps (one a level) */
  dark?: true;
  /** the great flower whose light follows him on (one a level) */
  follow?: true;
  /** she waited here (the great flower's dress): `worn` the middle of the patch her feet wore bare before it, `strand` where a root stands with
   *  one grey thread of silk caught on it, small, for a child to find. Said by no line, needed by nothing */
  waited?: { worn?: number; strand?: number };
  /** ONE OF A WAVE of light he crosses only the way he goes (the lead's ruling, 2026-12-22, for 5-8's): a run whose flowers all say it is judged
   *  that way alone, from the same fair share of a breath; and it is laid only where he never has to come back over it: the far bank carries
   *  a flag. Each opens a note higher than the one before it */
  onward?: true;
}
export interface MoonStep { x: number; y: number; w: number; only?: 'light' | 'shade'; petal?: number; bark?: number }
/** a laid flower: its row with its pool and its steps' platforms (by id) */
export interface Moon { x: number; y: number; phase: number; turn?: Turn; pool: { x0: number; x1: number }; steps: MoonStep[]; size?: number; dark?: true; follow?: true; waited?: { worn?: number; strand?: number }; onward?: true }

/** lay the rows: each step's platforms (drawn by the piece, art 'kit'), as they stand when the breath starts */
export function layMoons(rows: readonly MoonRow[], platforms: Platform[], nextId: () => number, s: Setting): Moon[] {
  return rows.map((r) => {
    const steps = r.steps.map((q): MoonStep => {
      const w = q.w ?? MOON5_STEP.w;
      const out: MoonStep = { x: q.x, y: q.y, w, ...(q.only ? { only: q.only } : {}) };
      const base = { x: q.x - w / 2, y: q.y, width: w, height: MOON5_STEP.thin, type: 'solid', style: 'log', art: 'kit' };
      const at = breathAt(0, r.phase ?? 0, r.turn ?? s);
      if (q.only !== 'light' || r.dark || r.follow) {
        out.bark = nextId();
        platforms.push({ ...base, id: out.bark, ...(r.dark || r.follow || !at.bark ? { broken: true } : {}) } as Platform);
      }
      if (q.only !== 'shade' && !r.dark && !r.follow) {
        out.petal = nextId();
        platforms.push({ ...base, id: out.petal, y: q.y - MOON5_STEP.rise * at.up, soft: true, rises: true, ...(at.petal ? {} : { broken: true }) } as Platform);
      }
      return out;
    });
    const pool = r.pool ?? { x0: Math.min(...steps.map((q) => q.x - q.w / 2)) - 70, x1: Math.max(...steps.map((q) => q.x + q.w / 2)) + 70 };
    return { x: r.x, y: r.floor, phase: r.phase ?? 0, ...(r.turn ? { turn: r.turn } : {}), pool, steps, ...(r.size !== undefined && r.size !== 1 ? { size: r.size } : {}), ...(r.dark ? { dark: true as const } : {}), ...(r.follow ? { follow: true as const } : {}), ...(r.onward ? { onward: true as const } : {}), ...(r.waited ? { waited: r.waited } : {}) };
  });
}

type Floorish = Pick<Platform, 'id' | 'x' | 'y' | 'width' | 'height' | 'type' | 'broken' | 'soft'>;
/** is a step's place there at `t` (its petal or its bark)? */
export const stepThere = (st: MoonStep, phase: number, t: number, s: Lungs): boolean => {
  const b = breathAt(t, phase, s);
  return (b.petal && st.petal !== undefined) || (b.bark && st.bark !== undefined);
};
const edgeGap = (a: { x0: number; x1: number }, b: { x0: number; x1: number }): number => Math.max(0, b.x0 - a.x1, a.x0 - b.x1);

/**
 * THE CAREFUL CHILD'S PROOF: through a whole breath, on every step, the moment it starts to go there is somewhere to go: another step or a
 * floor within a plain hop (MOON5_CHILD) that is there from when he has seen the change until `after` s past his own step's end. A step with
 * both a petal and a bark never leaves him at all. The faults, in words (none: nobody is ever left with nothing to stand on)
 */
export function moonHolds(moons: readonly Moon[], platforms: readonly Floorish[], s: Setting): string[] {
  const out: string[] = [];
  const C = MOON5_CHILD;
  const all = moons.filter((m) => !m.dark && !m.follow).flatMap((m) => m.steps.map((st) => ({ st, phase: m.phase, lungs: m.turn ?? s })));
  const own = new Set(moons.flatMap((m) => m.steps.flatMap((q) => [q.petal, q.bark])));
  const floors = platforms.filter((q) => !own.has(q.id) && !q.broken && q.type === 'solid' && !q.soft);
  // (the change itself must last long enough to see it and be off)
  const short = all.filter(({ st, lungs }) => (st.petal === undefined || st.bark === undefined) && turnOf(lungs).over < C.see + C.go)[0];
  if (short) out.push(`the change (${turnOf(short.lungs).over} s, ${s}) is over before he has seen it and gone (${C.see + C.go} s)`);
  for (const { st, phase, lungs } of all) {
    if (st.petal !== undefined && st.bark !== undefined) continue;
    const B = turnOf(lungs), P = breathOf(lungs);
    // (its going starts: a petal as the light starts to go, a bark as the light starts to come)
    const into = st.petal !== undefined ? B.shade + B.over + B.light : B.shade;
    const t0 = into - phase * P + P;
    const me = { x0: st.x - st.w / 2, x1: st.x + st.w / 2 };
    const near = (x0: number, x1: number, y: number) => edgeGap(me, { x0, x1 }) <= C.hop && st.y - y <= C.up && y - st.y <= C.down;
    const stays = (o: { st: MoonStep; phase: number; lungs: Lungs }) => {
      for (let t = t0 + C.see; t <= t0 + B.over + C.after; t += 1 / 30) if (!stepThere(o.st, o.phase, t, o.lungs)) return false;
      return true;
    };
    const ok = floors.some((f) => near(f.x, f.x + f.width, f.y)) || all.some((o) => o.st !== st && near(o.st.x - o.st.w / 2, o.st.x + o.st.w / 2, o.st.y) && stays(o));
    if (!ok) out.push(`the ${st.petal !== undefined ? 'light' : 'shade'}-only step at ${st.x} (${s}): as it goes there is nowhere within a hop that stays`);
  }
  return out;
}

/**
 * the share of a breath (0..1) in which he may set off from a rest and cross a run of timed steps, one after another, without stopping: each
 * there when he comes to it and till he is off it. What a mix asks of him (tools/engine/w5hmix.ts), and the maker's floor under it
 */
export function crossShare(run: ReadonlyArray<{ st: MoonStep; phase: number; turn?: Turn }>, s: Setting): number {
  const C = MOON5_CHILD, P = Math.max(...run.map((q) => breathOf(q.turn ?? s))), N = Math.round(P / 0.05);
  let ok = 0;
  for (let i = 0; i < N; i++) {
    let all = true;
    // (a moment counts only when it carries the slow child, the quick one and the one between them across)
    for (const beat of run.length > 1 ? [C.quick, (C.quick + C.beat) / 2, C.beat] : [C.beat]) for (let j = 0; j < run.length && all; j++) for (let u = -C.before; u <= C.stay + 1e-9 && all; u += 0.05) all = stepThere(run[j].st, run[j].phase, i * 0.05 + C.first + j * beat + u, run[j].turn ?? s);
    if (all) ok++;
  }
  return ok / N;
}

/** a floor and a step a plain hop apart, either way */
const near = (f: Floorish, q: MoonStep): boolean => edgeGap({ x0: q.x - q.w / 2, x1: q.x + q.w / 2 }, { x0: f.x, x1: f.x + f.width }) <= MOON5_CHILD.hop && Math.abs(q.y - f.y) <= MOON5_CHILD.up;

/** THE RUNS OF TIMED STEPS (light only or shade only), left to right, each the ones he crosses between two rests: a step with both a petal and
 *  a bark, hard floor MOON5_CHILD.rest px long between two steps and a plain hop from both, or the door of a room (it starts again as he
 *  comes in) ends one. `floors`: the hard floors that are no step of the breath's */
export function timedRuns(moons: readonly Moon[], floors: readonly Floorish[], roomOf: (x: number, y: number) => number = () => -1): Array<Array<{ st: MoonStep; phase: number; turn?: Turn }>> {
  const C = MOON5_CHILD;
  const rest = (a: MoonStep, b: MoonStep) => roomOf(a.x, a.y) !== roomOf(b.x, b.y)
    || floors.some((f) => f.type === 'solid' && !f.soft && !f.broken && Math.min(f.x + f.width, b.x) - Math.max(f.x, a.x) >= C.rest && near(f, a) && near(f, b));
  const out: Array<Array<{ st: MoonStep; phase: number; turn?: Turn }>> = [];
  let run: Array<{ st: MoonStep; phase: number; turn?: Turn }> = [];
  const end = () => { if (run.length) out.push(run); run = []; };
  for (const q of moons.filter((m) => !m.dark && !m.follow).flatMap((m) => m.steps.map((st) => ({ st, phase: m.phase, ...(m.turn ? { turn: m.turn } : {}) }))).sort((a, b) => a.st.x - b.st.x)) {
    if (q.st.petal !== undefined && q.st.bark !== undefined) { end(); continue; }
    if (run.length && rest(run[run.length - 1].st, q.st)) end();
    run.push(q);
  }
  end();
  return out;
}

/** the rows' faults (none: they may be laid). `roomOf`: the room a place is in (-1 none), where a miss costs nothing and the lesson is the door's;
 *  `wayAt`: the way he goes there */
export function moonFaults(moons: readonly Moon[], platforms: readonly Floorish[], world: { width: number }, s: Setting, roomOf: (x: number, y: number) => number = () => -1, wayAt: (x: number, y: number) => 1 | -1 = () => 1, flags: ReadonlyArray<{ x: number; y: number }> = []): string[] {
  const out: string[] = [], inRoom = (x: number, y: number) => roomOf(x, y) >= 0;
  const own = new Set(moons.flatMap((m) => m.steps.flatMap((q) => [q.petal, q.bark])));
  const floors = platforms.filter((q) => !own.has(q.id) && !q.broken && q.type === 'solid');
  const C = MOON5_CHILD;
  for (const m of moons) {
    const at = `the moonflower at ${m.x}`;
    if (!floors.some((f) => Math.abs(f.y - m.y) < 1 && m.x >= f.x && m.x <= f.x + f.width)) out.push(`${at}: no floor at ${m.y} under its foot`);
    if (!m.steps.length) out.push(`${at}: no steps`);
    if (m.size !== undefined && (m.dark || m.follow || !(m.size >= MOON5_SIZE.least && m.size <= MOON5_SIZE.most))) out.push(`${at}: its size ${m.size} is not ${MOON5_SIZE.least}..${MOON5_SIZE.most} on a breathing flower`);
    if (m.phase < 0 || m.phase >= 1) out.push(`${at}: its phase ${m.phase} is not in 0..1`);
    for (const q of m.steps) {
      const x0 = q.x - q.w / 2, x1 = q.x + q.w / 2;
      if (x0 < 0 || x1 > world.width) out.push(`${at}: its step at ${q.x} is outside the world`);
      if (q.w < 70) out.push(`${at}: its step at ${q.x} is ${q.w} px wide, under 70`);
      if (!m.dark && !m.follow && (x0 < m.pool.x0 || x1 > m.pool.x1)) out.push(`${at}: its step at ${q.x} is outside its light (${m.pool.x0}..${m.pool.x1})`);
      const top = q.y - (q.petal !== undefined ? MOON5_STEP.rise : 0);
      const hit = platforms.find((p) => !own.has(p.id) && !p.broken && p.x < x1 && p.x + p.width > x0 && p.y < q.y + MOON5_STEP.thin && p.y + p.height > top - 96);
      if (hit) out.push(`${at}: its step at ${q.x} is inside or under another piece (the platform at ${hit.x},${hit.y}): no room to stand`);
    }
  }
  // (she waited: on the great flower's own floor, off its way out, and the strand apart from the patch: found, not shown)
  for (const m of moons) {
    if (!m.waited) continue;
    const { worn, strand } = m.waited, at = `the great flower at ${m.x}`;
    if (!m.follow) { out.push(`the moonflower at ${m.x}: she waited only at the great flower`); continue; }
    const on = (x: number, half: number) => floors.some((f) => !f.soft && Math.abs(f.y - m.y) < 1 && x - half >= f.x && x + half <= f.x + f.width);
    if (worn !== undefined && (!on(worn, 100) || Math.abs(worn - m.x) > 300)) out.push(`${at}: the worn patch at ${worn} is not on its floor before it (within 300 px, 100 px of floor each side)`);
    if (strand !== undefined && !on(strand, 45)) out.push(`${at}: the root with the strand at ${strand} is not on its floor`);
    if (worn !== undefined && strand !== undefined && Math.abs(worn - strand) < 160) out.push(`${at}: the strand is under 160 px from the worn patch: it is to be found`);
  }
  const steps = moons.flatMap((m) => m.steps.map((q) => ({ q, m })));
  steps.forEach(({ q, m }, i) => {
    if (steps.slice(i + 1).some(({ q: o }) => Math.abs(o.x - q.x) < (o.w + q.w) / 2 - 1 && Math.abs(o.y - q.y) < MOON5_STEP.rise + MOON5_STEP.thin + 90)) out.push(`the moonflower at ${m.x}: two steps share a place at ${q.x}`);
  });
  const breathing = moons.filter((m) => !m.dark && !m.follow && m.steps.length);
  // (every one can be reached: within a plain hop of a floor or of another step)
  for (const m of breathing) for (const q of m.steps) {
    const me = { x0: q.x - q.w / 2, x1: q.x + q.w / 2 };
    const ok = (x0: number, x1: number, y: number) => edgeGap(me, { x0, x1 }) <= C.hop && Math.abs(q.y - y) <= C.up;
    if (!floors.some((f) => ok(f.x, f.x + f.width, f.y)) && !steps.some(({ q: o }) => o !== q && ok(o.x - o.w / 2, o.x + o.w / 2, o.y))) out.push(`the moonflower at ${m.x}: its step at ${q.x} is a hop from nothing`);
  }
  // (taught over solid ground: the first one he meets has a floor close under every step)
  const first = [...breathing].sort((a, b) => a.steps[0].x - b.steps[0].x)[0];
  if (first && !inRoom(first.steps[0].x, first.steps[0].y)) {
    for (const q of first.steps) if (!floors.some((f) => f.y > q.y && f.y - q.y <= 200 && f.x <= q.x - q.w / 2 && f.x + f.width >= q.x + q.w / 2)) out.push(`the first moonflower (at ${first.x}): its step at ${q.x} has no floor within 200 px under it (the first breath is taught over solid ground)`);
  }
  out.push(...moonHolds(moons, platforms, s));
  // (and every run of timed steps between two rests can be crossed without stopping, either way, from a fair share of the breath)
  //  (`onward`: a wave that goes one way is crossed the way he goes, and never back: the bank it ends on has a flag, so nothing sets him before it)
  const waves = new Set(moons.filter((m) => m.onward).flatMap((m) => m.steps));
  for (const run of timedRuns(moons, floors, roomOf)) for (const way of [run, [...run].reverse()]) {
    const share = crossShare(way, s);
    if (share < C.share && run.every((q) => waves.has(q.st))) {
      const on = wayAt(run[0].st.x, run[0].st.y), far = on > 0 ? run[run.length - 1].st : run[0].st;
      if ((way === run) !== (on > 0)) {
        const bank = floors.find((f) => !f.soft && near(f, far) && (on > 0 ? f.x + f.width - far.x : far.x - f.x) >= C.rest);
        if (bank && flags.some((c) => Math.abs(c.y - bank.y) < 1 && c.x >= bank.x && c.x <= bank.x + bank.width)) continue;
        out.push(`the wave from ${run[0].st.x} to ${run[run.length - 1].st.x} (${s}) can be crossed one way only (onward), and its far bank carries no flag: a fall after it would put him back before it`);
        break;
      }
    }
    if (share < C.share) { out.push(`the ${run.length} timed steps from ${run[0].st.x} to ${run[run.length - 1].st.x} (${s}): he may set off to cross them in ${(share * 100).toFixed(0)}% of a breath, under ${C.share * 100}% (put a step with both a petal and a bark, or bark ${C.rest} px long, between them)`); break; }
  }
  // (HE ONLY EVER WAITS ON BARK: a shade-only step is waited for while the flower is open, when a step with both is a petal and would seat him.
  //  So the first of them comes straight off hard floor, a bank or an islet, or it is the first thing in a room)
  const line = breathing.flatMap((m) => m.steps).sort((a, b) => a.x - b.x), shade = (q?: MoonStep) => !!q && q.petal === undefined;
  line.forEach((q, i) => {
    if (!shade(q)) return;
    const way = wayAt(q.x, q.y), p = line[i - way], hop = p && edgeGap({ x0: p.x - p.w / 2, x1: p.x + p.w / 2 }, { x0: q.x - q.w / 2, x1: q.x + q.w / 2 }) <= C.hop && Math.abs(p.y - q.y) <= C.down ? p : undefined;
    const bark = floors.some((f) => !f.soft && near(f, q) && (way > 0 ? Math.min(f.x + f.width, q.x) - Math.max(f.x, hop ? hop.x : -Infinity) : Math.min(f.x + f.width, hop ? hop.x : Infinity) - Math.max(f.x, q.x)) >= C.rest);
    if (bark || shade(hop)) return;
    out.push(`the shade-only step at ${q.x}: he comes to it off ${hop ? 'a step the light has' : 'nothing'}, where he cannot wait for the dark (put hard bark ${C.rest} px long before it: he only ever waits on bark)`);
  });
  const darks = moons.filter((m) => m.dark), follows = moons.filter((m) => m.follow);
  if (darks.length > 1) out.push(`${darks.length} dark flowers: one a level`);
  if (follows.length > 1) out.push(`${follows.length} flowers whose light follows: one a level`);
  for (const m of darks) {
    if (m.steps.length !== DARK5.steps) out.push(`the dark flower at ${m.x}: ${m.steps.length} steps, not ${DARK5.steps}`);
    if (m.follow) out.push(`the dark flower at ${m.x}: it cannot also follow him`);
    m.steps.forEach((q, i) => {
      const o = m.steps[i - 1];
      const ok = o ? edgeGap({ x0: q.x - q.w / 2, x1: q.x + q.w / 2 }, { x0: o.x - o.w / 2, x1: o.x + o.w / 2 }) <= C.hop && Math.abs(o.y - q.y) <= C.up
        : floors.some((f) => edgeGap({ x0: q.x - q.w / 2, x1: q.x + q.w / 2 }, { x0: f.x, x1: f.x + f.width }) <= C.hop && Math.abs(f.y - q.y) <= C.up);
      if (!ok) out.push(`the dark flower at ${m.x}: its step at ${q.x} is more than a hop from ${o ? 'the one before it' : 'the floor'}`);
    });
  }
  for (const m of follows) {
    const dir = followDir(m), F = FOLLOW5;
    const q = [...m.steps].sort((a, b) => (a.x - b.x) * dir);
    if (!q.length) continue;
    const near = (a: MoonStep) => a.x - (dir * a.w) / 2, far = (a: MoonStep) => a.x + (dir * a.w) / 2;
    if ((near(q[0]) - m.x) * dir < F.first) out.push(`the great flower at ${m.x}: its first step is ${Math.round((near(q[0]) - m.x) * dir)} px from it, under ${F.first} (room to stand, look and turn away)`);
    const meets = (x: number, y: number) => floors.some((f) => !f.soft && Math.abs(f.y - y) <= F.up && x >= f.x - F.gap && x <= f.x + f.width + F.gap);
    if (!meets(near(q[0]), q[0].y)) out.push(`the great flower at ${m.x}: its first step does not meet the floor he stands on`);
    if (!meets(far(q[q.length - 1]), q[q.length - 1].y)) out.push(`the great flower at ${m.x}: its last step meets no floor`);
    for (let i = 1; i < q.length; i++) {
      if ((near(q[i]) - far(q[i - 1])) * dir > F.gap) out.push(`the great flower at ${m.x}: a gap before its step at ${q[i].x} (they touch: he can stop anywhere)`);
      if (Math.abs(q[i].y - q[i - 1].y) > F.up) out.push(`the great flower at ${m.x}: its step at ${q[i].x} is more than ${F.up} px up or down from the one before (he walks, never hops)`);
    }
  }
  return out;
}

/** the way on from a great flower (1 right, -1 left) */
export const followDir = (m: Pick<Moon, 'x' | 'steps'>): 1 | -1 => (m.steps.reduce((a, q) => a + q.x, 0) / Math.max(1, m.steps.length) >= m.x ? 1 : -1);

// ───────────────────────────── the run ─────────────────────────────

/** the firefly's one close pass, on its own clock (s since it came), or not yet */
export interface DarkState { t: number; lit: number }
/** how long after she comes near the first step Flicker has gone (s), for `n` steps */
export const flickerGone = (n: number): number => DARK5.come + DARK5.face + n * DARK5.step + DARK5.stay + DARK5.off;
/** the moments a level's moonflowers publish, by its rows (lay.ts MOMENT_NAMERS), so a line may wait on one: the small light has come, lit
 *  the way and gone */
export const MOON_MOMENT = { gone: 'moon:light-gone' } as const;
export const moonMomentNames = (beats: ReadonlyArray<{ moons?: readonly MoonRow[] }>): string[] => (beats.some((b) => b.moons?.some((m) => m.dark)) ? [MOON_MOMENT.gone] : []);
/** a great flower's light: the edge it has reached (world x), and when each step opened (the piece's clock; -1 not yet) */
export interface FollowState { front: number; opened: number[]; walking: boolean; /** he is out on its steps: from the first one's near edge to the last one's far edge, walking or not */ out: boolean; /** he has come to the flower */ met: boolean }

export interface MoonHost {
  player: PlayerState;
  easy: boolean;
  /** the way he steers */
  steer: -1 | 0 | 1;
  /** the platform he stands on */
  standing?: number;
  sfx(kind: 'ring' | 'free'): void;
  /** a moment of play a story line can wait on (lay.ts Say.on) */
  moment?(id: string): void;
  /** a wave's flower opens near him: the `rung`th of its wave, 0 up */
  note?(rung: number): void;
}

/** HE MAY GO, said by the thing itself (READ-1, 12-23: a beginner stands by a bud through breath after breath and is never shown that he can): he has stood still through
 *  one whole breath of the flower ahead, so as its next steps come a loose petal hops from him over them, one after another, as he would. No words, and never to one
 *  who does not wait. `near`: the next step is this near ahead (px); `up`, `down`: and this much over or under his feet at most; `hop`: its time over each step (s),
 *  `most` steps; `arc`: its hop (px), `over`: how far over a step it passes (px) */
export const MAY_GO = { near: 270, up: 130, down: 200, hop: 0.62, most: 3, arc: 52, over: 58 } as const;

/** a wave's flowers are heard from this near (px) */
const WAVE_HEARD = 1100;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export class W5Moon {
  /** the piece's own clock (s) */
  t = 0;
  /** when a flower's room last started it (the piece's clock) */
  readonly from = new Map<Moon, number>();
  /** how far the stare has him, 0..1: the view's ease and the music's swell */
  stare = 0;
  readonly dark: Array<DarkState | null>;
  readonly follow: Array<FollowState | null>;
  private readonly plat = new Map<number, Platform>();
  private easy = false;
  /** the ground under each step, for its drawing: its trunk stands ON it, however deep, never drawn down through the soil (absent: over a drop) */
  readonly ground = new Map<MoonStep, number>();
  /** rooms stand under this one (5-9): a post over a drop thins out into the air under it, never down through the room below (w5MoonLook.ts postArt) */
  stacked = false;

  constructor(readonly moons: readonly Moon[], platforms: readonly Platform[]) {
    for (const m of moons) for (const q of m.steps) for (const id of [q.petal, q.bark]) {
      const pl = id === undefined ? undefined : platforms.find((p) => p.id === id);
      if (pl) this.plat.set(pl.id, pl);
    }
    for (const m of moons) for (const q of m.steps) {
      const under = platforms.filter((p) => !this.plat.has(p.id) && p.type === 'solid' && !p.pad && !p.soft && !p.ride && !p.broken && p.y > q.y && p.y < q.y + 1080 && p.x < q.x + q.w / 2 && p.x + p.width > q.x - q.w / 2);
      // (the ground under its MIDDLE: a ledge that only its edge reaches is no floor for it, and it stood on that ledge's height with its roots in the air
      //  over the ground below, 5-8 on Easy at x 10,760: READ-1, 12-23)
      const mid = under.filter((p) => p.x <= q.x && p.x + p.width >= q.x), on = mid.length ? mid : under;
      if (on.length) this.ground.set(q, Math.min(...on.map((p) => p.y)));
    }
    this.wave = moons.filter((m) => m.onward && m.steps[0]?.petal !== undefined).sort((a, b) => a.steps[0].x - b.steps[0].x);
    this.dark = moons.map((m) => (m.dark ? { t: -1, lit: 0 } : null));
    this.follow = moons.map((m) => (m.follow ? { front: m.x, opened: m.steps.map(() => -1), walking: false, out: false, met: false } : null));
  }

  /** the wave's flowers in the order he meets them, and which of them are open: each is heard as it opens, a note higher than the last */
  private readonly wave: Moon[];
  private readonly heard = new Set<Moon>();
  private closing = 0;
  /** he is out on the great flower's steps: no card, no tip, nothing popping up */
  get quiet(): boolean {
    return this.follow.some((f) => !!f?.out);
  }
  /** every card goes, up or waiting: all the way out on the steps, and for a moment as he comes to the flower */
  get hushAll(): boolean {
    return this.quiet || this.closing > 0;
  }
  get setting(): Setting {
    return this.easy ? 'easy' : 'normal';
  }
  /** how long a flower has breathed (s): since the stage started, or its room did */
  clock(m: Moon): number {
    return this.t - (this.from.get(m) ?? 0);
  }
  breath(m: Moon): Breath {
    return breathAt(this.clock(m), m.phase, m.turn ?? this.setting);
  }

  /** what he reads before he leaps, for Dot's card (W5Play.guideDangers): the head of each flower near him, open or shut (its opening is his clock),
   *  and each step near him but the one he is on, there or not: he waits for it, looking at it (the lead, 12-23, 5-8 sideways) */
  guideLive(p: { x: number; y: number }, out: Array<{ x0: number; x1: number; y0: number; y1: number }>): void {
    for (const m of this.moons) {
      if (m.follow) continue;
      const k = m.size ?? 1;
      if (Math.abs(m.x - p.x) < MOON5_READ) out.push({ x0: m.x - 93 * k, x1: m.x + 93 * k, y0: m.y - 212 * k, y1: m.y - 70 * k });
      for (const q of m.steps) {
        const d = Math.abs(q.x - p.x);
        if (d > MOON5_READ || (d < q.w / 2 + 12 && Math.abs(q.y - p.y) < 48)) continue;
        out.push({ x0: q.x - q.w / 2, x1: q.x + q.w / 2, y0: q.y - MOON5_STEP.rise - 24, y1: q.y + MOON5_STEP.thin });
      }
    }
  }

  /** a room started again, or held still at its first moment while he is outside it (w5Rooms.ts: then every frame): the flowers whose steps
   *  are in it breathe from the start, a dark one has not been lit, and every step is where that has it */
  restartRoom(box: { x0: number; x1: number; y0: number; y1: number }): void {
    let any = false;
    this.moons.forEach((m, i) => {
      if (!this.inBox(m, box)) return;
      any = true;
      this.from.set(m, this.t);
      const d = this.dark[i];
      if (d && d.t >= 0) {
        Object.assign(d, { t: -1, lit: 0 });
        for (const q of m.steps) this.plat.get(q.bark!)!.broken = true;
      }
    });
    if (any) this.place();
  }

  private inBox(m: Moon, box: { x0: number; x1: number; y0: number; y1: number }): boolean {
    const n = m.steps.length, x = m.steps.reduce((a, q) => a + q.x, 0) / n, y = m.steps.reduce((a, q) => a + q.y, 0) / n;
    return x >= box.x0 && x < box.x1 && y > box.y0 && y <= box.y1;
  }
  /** THE STEP THAT CAME UP UNDER HIM as he waited on its bark: it carries him and does nothing else, as firm as the bark he chose, until he stands on another
   *  floor. (Soft like any petal it drooped his eyes and tied him: Easy's light is long enough for it, seven times a play, for doing what was asked; READ-1, 12-23) */
  private lifted: MoonStep | null = null;
  get carrying(): Platform | undefined {
    return this.lifted?.petal === undefined ? undefined : this.plat.get(this.lifted.petal);
  }
  /** its flowers `secs` on from their first moment (w5Rooms.ts RoomPiece.roomOn) */
  roomOn(box: { x0: number; x1: number; y0: number; y1: number }, secs: number): void {
    for (const m of this.moons) if (this.inBox(m, box)) this.from.set(m, this.t - secs);
    this.place();
  }

  /** each breathing step's petal and bark where the breath has them now */
  private place(): void {
    for (const m of this.moons) {
      if (m.dark || m.follow) continue;
      const b = this.breath(m);
      for (const q of m.steps) {
        const petal = q.petal !== undefined ? this.plat.get(q.petal) : undefined, bark = q.bark !== undefined ? this.plat.get(q.bark) : undefined;
        if (petal) {
          petal.broken = !b.petal;
          petal.y = q.y - MOON5_STEP.rise * b.up;
        }
        if (bark) bark.broken = !b.bark;
      }
    }
  }

  /** the step whose petal's left edge is at x0 (the soft span he sits on), with its platforms */
  petalStep(x0: number): { m: Moon; st: MoonStep; petal: Platform; bark?: Platform } | null {
    for (const m of this.moons) for (const st of m.steps) {
      const petal = st.petal !== undefined ? this.plat.get(st.petal) : undefined;
      if (petal && Math.abs(petal.x - x0) < 0.5) return { m, st, petal, bark: st.bark !== undefined ? this.plat.get(st.bark) : undefined };
    }
    return null;
  }

  /** the lowest of a breathing flower's steps ahead of him within `far` px that lie under his feet, a hop down at most each; null for none */
  stepsBelow(p: { x: number; y: number; facing?: number }, far: number): number | null {
    let low: number | null = null;
    for (const m of this.moons) if (!m.dark && !m.follow) for (const q of m.steps) {
      const d = (q.x - p.x) * (p.facing === -1 ? -1 : 1);
      if (d > 0 && d < far && q.y > p.y + 20 && q.y < p.y + 2 * MOON5_CHILD.down) low = Math.max(low ?? -Infinity, q.y);
    }
    return low;
  }

  /** the petal that shows him the way, while it hops: from where he stood, over these steps, begun at `at` (the piece's clock) */
  sign: { at: number; way: Array<{ x: number; y: number }> } | null = null;
  private stood = { m: null as Moon | null, t: 0, was: '' as BreathPhase | '' };
  /** the flower whose step is the next one ahead of him, and its steps from there on */
  private nextAhead(p: PlayerState): { m: Moon; steps: MoonStep[] } | null {
    const dir = p.facing === -1 ? -1 : 1;
    let best: { m: Moon; steps: MoonStep[] } | null = null, near: number = MAY_GO.near;
    for (const m of this.moons) if (!m.dark && !m.follow) for (const q of m.steps) {
      const d = (q.x - p.x) * dir;
      if (d < q.w / 2 || d >= near || q.y < p.y - MAY_GO.up || q.y > p.y + MAY_GO.down) continue;
      near = d;
      best = { m, steps: m.steps.filter((o) => (o.x - q.x) * dir >= 0).sort((a, b) => (a.x - b.x) * dir) };
    }
    return best;
  }
  private stepSign(h: MoonHost, dt: number): void {
    const p = h.player, s = this.stood;
    if (this.sign && this.t - this.sign.at > MAY_GO.hop * (this.sign.way.length - 1)) this.sign = null;
    const next = p.grounded && h.steer === 0 && Math.abs(p.vx) < 20 ? this.nextAhead(p) : null;
    if (!next || next.m !== s.m) { this.stood = { m: next?.m ?? null, t: 0, was: '' }; return; }
    s.t += dt;
    const phase = this.breath(next.m).phase, was = s.was;
    s.was = phase;
    // (a step of the shade alone comes as the light goes)
    if (was && phase !== was && phase === (next.steps[0].only === 'shade' ? 'going' : 'coming') && s.t >= breathOf(next.m.turn ?? this.setting))
      this.sign = { at: this.t, way: [{ x: p.x, y: p.y - MAY_GO.over }, ...next.steps.slice(0, MAY_GO.most).map((q) => ({ x: q.x, y: q.y - MAY_GO.over }))] };
  }

  /** a safe place to set him down from the step he sat on: the step itself while it lasts `secs` more, else the nearest one (or floor) that does */
  landing(from: { m: Moon; st: MoonStep }, platforms: readonly Platform[], secs: number, clear: (x: number, y: number) => boolean = () => true): { x: number; y: number } {
    const s = this.setting, C = MOON5_CHILD;
    const lasts = (m: Moon, q: MoonStep, to: number) => {
      for (let u = 0; u <= to; u += 0.1) if (!stepThere(q, m.phase, this.clock(m) + u, m.turn ?? s)) return false;
      return true;
    };
    const yOf = (m: Moon, q: MoonStep) => {
      const b = breathAt(this.clock(m) + secs * 0.5, m.phase, m.turn ?? s);
      return b.petal && q.petal !== undefined ? q.y - MOON5_STEP.rise * b.up : q.y;
    };
    // (first a place that also gives him time to see the change and be gone before it folds, near enough to be the same crossing; ENG-W5T, 12-22:
    //  at a petal's last moment he was set back on it and dropped 0.6 s later. With none near, one that lasts the pop, as it was)
    for (const [to, far] of [[secs + C.see + C.go + C.beat, C.back], [secs, Infinity]] as const) {
      if (lasts(from.m, from.st, to)) return { x: from.st.x, y: yOf(from.m, from.st) };
      let best: { x: number; y: number } | null = null, near = far;
      const offer = (x: number, y: number) => {
        const d = Math.hypot(x - from.st.x, y - from.st.y);
        if (d < near && clear(x, y)) { best = { x, y }; near = d; }
      };
      for (const m of this.moons) if (!m.dark && !m.follow) for (const q of m.steps) if (q !== from.st && lasts(m, q, to)) offer(q.x, yOf(m, q));
      for (const p of platforms) {
        if (p.broken || p.type !== 'solid' || p.soft || this.plat.has(p.id) || Math.abs(p.y - from.st.y) > 240) continue;
        offer(Math.max(p.x + 40, Math.min(p.x + p.width - 40, from.st.x)), p.y);
      }
      if (best) return best;
    }
    return { x: from.st.x, y: from.st.y };
  }

  step(dt: number, h: MoonHost): void {
    const p = h.player;
    this.easy = h.easy;
    this.t += dt;
    this.place();
    this.wave.forEach((m, k) => {
      const open = this.breath(m).petal;
      if (open && !this.heard.has(m) && this.t > dt && Math.abs(p.x - m.x) < WAVE_HEARD) h.note?.(k);
      if (open) this.heard.add(m); else this.heard.delete(m);
    });
    // (carried: a petal coming up out of the bark he stands on lifts him, and lowers him as it goes)
    if (this.lifted && p.grounded && (h.standing ?? -1) >= 0 && h.standing !== this.lifted.petal && h.standing !== this.lifted.bark) this.lifted = null;
    for (const m of this.moons) {
      if (m.dark || m.follow) continue;
      const b = this.breath(m);
      if (!b.petal) continue;
      for (const q of m.steps) {
        if (b.phase === 'coming' && q.bark !== undefined && h.standing === q.bark && p.grounded) this.lifted = q;
        if (q.petal === undefined || (h.standing !== q.petal && h.standing !== q.bark) || !p.grounded) continue;
        if (Math.abs(p.x - q.x) > q.w / 2 + 14) continue;
        p.y = this.plat.get(q.petal)!.y;
      }
    }
    this.stepSign(h, dt);
    // THE STARE: standing in an open flower's light (or before the great one, looking at it)
    const seen = this.moons.some((m, i) => {
      if (Math.abs(p.y - m.y) > 420) return false;
      if (m.follow) return Math.abs(p.x - m.x) < 260 && !this.follow[i]!.walking;
      return !m.dark && this.breath(m).lit > 0.5 && p.x > m.pool.x0 && p.x < m.pool.x1;
    });
    this.stare = Math.max(0, Math.min(1, this.stare + (seen ? dt / 2.6 : -dt / 1.4)));
    this.moons.forEach((m, i) => {
      if (m.dark) this.stepDark(m, this.dark[i]!, h, dt);
      if (m.follow) this.stepFollow(m, this.follow[i]!, h, dt);
    });
  }

  private stepDark(m: Moon, d: DarkState, h: MoonHost, dt: number): void {
    const p = h.player, f = m.steps[0];
    if (d.t < 0) {
      if (Math.abs(p.x - f.x) < DARK5.near + f.w / 2 && Math.abs(p.y - f.y) < 260 && p.grounded) d.t = 0;
      return;
    }
    const was = d.t, gone = flickerGone(m.steps.length);
    d.t += dt;
    if (was < gone && d.t >= gone) h.moment?.(MOON_MOMENT.gone);
    const n = Math.min(m.steps.length, Math.floor((d.t - DARK5.come - DARK5.face) / DARK5.step));
    while (d.lit < n) {
      const pl = this.plat.get(m.steps[d.lit].bark!);
      if (pl) pl.broken = false;
      d.lit++;
      h.sfx('ring');
    }
  }

  /** where the firefly is (world px) and how shown, for a view whose left edge is at `x0`: null before it comes and after it has gone */
  flicker(i: number, view: { x0: number; x1: number; y0: number }, him: { x: number; y: number; facing: number }): { x: number; y: number; a: number; at: number } | null {
    const m = this.moons[i], d = this.dark[i];
    if (!d || d.t < 0) return null;
    const D = DARK5, dir = m.steps[m.steps.length - 1].x >= m.steps[0].x ? 1 : -1;
    const over = (q: MoonStep) => ({ x: q.x, y: q.y - 74 });
    const face = { x: him.x + dir * 46, y: him.y - 78 };
    const bob = { x: Math.sin(d.t * 2.3) * 7, y: Math.sin(d.t * 3.7) * 6 };
    let at: { x: number; y: number }, a = 1;
    if (d.t < D.come) {
      const k = smooth(d.t / D.come);
      at = { x: lerp(dir > 0 ? view.x0 - 20 : view.x1 + 20, face.x, k), y: lerp(him.y - 190, face.y, k) - Math.sin(k * Math.PI) * 26 };
      a = Math.min(1, d.t / 0.3);
    } else if (d.t < D.come + D.face) at = face;
    else {
      const s = (d.t - D.come - D.face) / D.step, k = Math.floor(s), n = m.steps.length;
      if (k < n) {
        const from = k === 0 ? face : over(m.steps[k - 1]), to = over(m.steps[k]), e = smooth(s - k);
        at = { x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e) - Math.sin(e * Math.PI) * 22 };
      } else {
        const end = over(m.steps[n - 1]), left = d.t - D.come - D.face - n * D.step - D.stay;
        at = end;
        if (left > 0) {
          const e = left / D.off;
          if (e >= 1) return null;
          at = { x: end.x + dir * 190 * e * e, y: end.y - 230 * e };
          a = 1 - e;
        }
      }
    }
    return { x: at.x + bob.x, y: at.y + bob.y, a, at: d.t };
  }

  private stepFollow(m: Moon, f: FollowState, h: MoonHost, dt: number): void {
    const p = h.player, dir = followDir(m), F = FOLLOW5;
    const past = (p.x - m.x) * dir;
    f.walking = past > 0 && p.vx * dir > F.walk && p.facing === dir;
    // (THE QUIET: out on the steps nothing is said and nothing pops up, w5Play.ts; and what was still up as he came to the flower is closed)
    const xs = m.steps.map((q) => (q.x - m.x) * dir), half = m.steps[0].w / 2, at = m.steps.reduce((a, q) => (Math.abs(q.x - p.x) < Math.abs(a.x - p.x) ? q : a)), near = Math.abs(p.y - at.y) < 200;
    const out = near && past > Math.min(...xs) - half && past < Math.max(...xs) + half;
    this.closing = Math.max(0, this.closing - dt);
    if (!f.met && Math.abs(past) < F.meet && Math.abs(p.y - m.y) < 200) {
      f.met = true;
      this.closing = F.closes;
    }
    f.out = out;
    // (its edge comes up from behind him and goes on ahead of his feet, only while he walks away; it never goes back)
    if (f.walking) f.front += dir * Math.min(Math.max(0, (p.x + dir * F.ahead - f.front) * dir), F.speed * dt);
    m.steps.forEach((q, i) => {
      if (f.opened[i] >= 0) return;
      const near = q.x - (dir * q.w) / 2;
      const reached = (f.front - near) * dir > 0;
      // (and never over a step that is not there: one he is all but on opens whatever the light does. He must be past the flower, going on)
      const sure = past > 0 && (near - p.x) * dir < F.sure && (p.vx * dir > 0 || !p.grounded);
      if (!reached && !sure) return;
      f.opened[i] = this.t;
      const pl = this.plat.get(q.bark!);
      if (pl) pl.broken = false;
      if ((f.front - near) * dir < 0) f.front = near;
    });
  }
}
