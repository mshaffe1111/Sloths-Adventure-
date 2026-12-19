/**
 * mossReach — where the moss slide can take him, for the level check (levelCheck.ts 3d) and the bots: every way a player can leave a
 * moss run, flown with the engine's own rules (mossSlide.ts mossStep on the moss; the engine's air step in the air: gravity, the hang at
 * the top of a held jump, the leaf, warm air), so the check never credits a stop on a slope or a throw the game does not make.
 *
 * From an ENTRY (a run, how far along, his speed) he slides with no input. Each way off it is an outcome:
 *   - a ground end: he is handed to the floor that meets it;
 *   - a throw (a lip, or a crest he is too fast for): flown, with the leaf held and without, to where he lands;
 *   - a JUMP at any moment of the slide (every MOSS_REACH.every s): off the slope's face, flown both ways;
 *   - a stop on level moss: he may walk on either way, and each walk is slid on from there.
 * A landing on a platform is an outcome; a landing on moss is a new entry, slid in turn (each entry once). A jump that lands back on the
 * moss is slid on, but not jumped from again (one jump a slide: the check stays fast, and a second jump is never needed to be fair).
 * Pure: no engine, no canvas.
 */
import { GLIDE, glideBrake, glideLift } from './glide.ts';
import { MOSS, mossAt, mossJump, mossLand, mossS, mossStep, type MossPath, type MossRide } from './mossSlide.ts';
import { PHYS, STAND_SIDE } from './physics.ts';

export const MOSS_REACH = {
  /** a jump is tried at every this many seconds of a slide */
  every: 0.1,
  /** a slide is followed this long at most (s) */
  slide: 40,
  /** a flight this long at most (s) */
  flight: 6,
  /** a walk on from a stop: this long at most (s) */
  walk: 6,
} as const;

const DT = 1 / 30;

/** a floor as the check sees it */
export interface ReachFloor { key: string; x: number; y: number; width: number }

export interface MossReachOpts {
  easy: boolean;
  /** the leaf is his here (the check's allowGlide) */
  leaf: boolean;
  /** his body's width (STAND_SIDE of it may hang past an end) */
  bodyW: number;
  /** under this y he is lost (the world's foot) */
  foot: number;
  /** and a fall deeper than this under where the flight began is a fall into the mist (the check's `deep`; Infinity: none) */
  deep: number;
  /** rising warm air at (x, y) (w4Play.ts inUpdraft; the check's drafts) */
  lift?: (x: number, y: number) => boolean;
}

/**
 * Fly a body from (x, y) at (vx, vy) by the engine's air rules: `held` Jump held all the way (a full jump, the leaf open as soon as it may
 * if `leaf`); not held, a tap: cut to `cutTo` on the way up. Returns where it first lands: a floor's key, or a moss run's entry, or null.
 */
export function mossFlight(paths: readonly MossPath[], floors: readonly ReachFloor[], x: number, y: number, vx: number, vy: number, held: boolean, cutTo: number, o: MossReachOpts): { floor: string; x: number } | { ride: MossRide } | null {
  let fallT = 0, left: number = GLIDE.maxTime;
  const side = o.bodyW * STAND_SIDE;
  const lost = Math.min(o.foot, y + o.deep);
  for (let t = 0; t < MOSS_REACH.flight; t += DT) {
    if (!held && vy < cutTo) vy = cutTo;
    let g = vy < 0 ? PHYS.gravUp : PHYS.gravDown;
    if (Math.abs(vy) < 90 && held) g *= 0.72;
    vy = Math.min(PHYS.maxFall, vy + g * DT);
    // (the leaf, as glide.ts glideStep and the engine: warm air holds it open and lifts it)
    const lift = !!o.lift?.(x, y - 32);
    let cap = Infinity;
    if (o.leaf && held && lift) { left = GLIDE.maxTime; fallT = GLIDE.onset; cap = GLIDE.fallSpeed; }
    else {
      if (vy <= -GLIDE.refillUp) left = GLIDE.maxTime;
      fallT = vy > GLIDE.minFall ? fallT + DT : 0;
      if (o.leaf && held && fallT >= GLIDE.onset && left > 0) { left = Math.max(0, left - DT); cap = GLIDE.fallSpeed; }
    }
    vy = glideBrake(vy, cap, DT);
    if (lift && cap < Infinity) vy = glideLift(vy, DT);
    const x0 = x, y0 = y;
    x += vx * DT;
    y += vy * DT;
    if (vy >= 0) {
      // (a floor: his feet crossed its top inside its span, a foot on)
      let best: ReachFloor | null = null;
      for (const f of floors) if (y0 <= f.y + 1 && y >= f.y && x + side > f.x && x - side < f.x + f.width && (!best || f.y < best.y)) best = f;
      const ride = mossLand(paths, x0, y0, x, y, vx, vy, false);
      const rideY = ride ? mossAt(paths[ride.run], ride.s).y : Infinity;
      if (best && best.y <= rideY) return { floor: best.key, x };
      if (ride) return { ride };
    }
    if (y > lost) return null;
  }
  return null;
}

/**
 * Every floor the slide can bring him to from `entries` (and every moss run he can come to rest on, as `rests`). `floorAtEnd(run, end)`:
 * the key of the floor that meets a ground end.
 */
export function mossOutcomes(paths: readonly MossPath[], floors: readonly ReachFloor[], entries: readonly MossRide[], floorAtEnd: (run: number, end: 0 | 1) => string | null, o: MossReachOpts): Set<string> {
  const out = new Set<string>();
  const seen = new Set<string>();
  const queue: Array<{ r: MossRide; jumps: boolean }> = entries.map((e) => ({ r: { ...e }, jumps: true }));
  const key = (r: MossRide, jumps: boolean) => `${r.run}:${Math.round(r.s / 16)}:${Math.round(r.v / 40)}:${jumps ? 1 : 0}`;
  const fly = (x: number, y: number, vx: number, vy: number, cutTo: number, jumps: boolean) => {
    for (const held of [true, false]) {
      const f = mossFlight(paths, floors, x, y, vx, vy, held, cutTo, o);
      if (!f) continue;
      if ('floor' in f) out.add(f.floor);
      else queue.push({ r: f.ride, jumps });
    }
  };
  while (queue.length) {
    const { r: r0, jumps } = queue.shift()!;
    const k = key(r0, jumps);
    if (seen.has(k)) continue;
    seen.add(k);
    const r = { ...r0 };
    let since: number = MOSS_REACH.every;
    for (let t = 0; t < MOSS_REACH.slide; t += DT) {
      // (a jump from here: off the slope's face; its landing back on the moss is slid on with no jump of its own)
      if (jumps && since >= MOSS_REACH.every - 1e-9) {
        since = 0;
        const j = mossJump(paths, r, PHYS.jumpV);
        const here = mossAt(paths[r.run], r.s);
        fly(here.x, here.y, j.vx, j.vy, -PHYS.cutV + Math.min(0, r.v * Math.sin(here.a)), false);
      }
      since += DT;
      const before = { ...r };
      const step = mossStep(paths, r, { dir: 0, easy: o.easy }, DT);
      if (step.kind === 'ground') {
        const fk = floorAtEnd(r.run, r.s <= 0 ? 0 : 1);
        if (fk) out.add(fk);
        break;
      }
      if (step.kind === 'air') {
        fly(step.x, step.y, step.vx, step.vy, -PHYS.cutV + Math.min(0, step.vy), jumps);
        // (and Jump pressed on the frame the slide throws him: engine.ts mossFrame takes the press before the step, a jump off the lip's
        //  own face from where he stands (mossJump), the slide's upward speed kept: the ride bot's press at a lip. Sampled only every
        //  MOSS_REACH.every s, the slope's jumps missed it, and a leaf gap the engine crosses read as out of reach, ENG-MOSSEND)
        if (jumps) {
          const j = mossJump(paths, before, PHYS.jumpV);
          const here = mossAt(paths[before.run], before.s);
          fly(here.x, here.y, j.vx, j.vy, -PHYS.cutV + Math.min(0, before.v * Math.sin(here.a)), false);
        }
        break;
      }
      if (r.v === 0) {
        // (stopped on level moss: a walk on either way, each slid on from where the walk meets a slope)
        for (const dir of [1, -1] as const) {
          const w = { ...r };
          for (let u = 0; u < MOSS_REACH.walk; u += DT) {
            const ws = mossStep(paths, w, { dir, easy: o.easy }, DT);
            if (ws.kind === 'ground') { const fk = floorAtEnd(w.run, w.s <= 0 ? 0 : 1); if (fk) out.add(fk); break; }
            if (ws.kind === 'air') { fly(ws.x, ws.y, ws.vx, ws.vy, -PHYS.cutV + Math.min(0, ws.vy), jumps); break; }
            if (Math.abs(Math.sin(mossAt(paths[w.run], w.s).a)) >= MOSS.flat) { queue.push({ r: { ...w }, jumps }); break; }
          }
        }
        break;
      }
    }
  }
  return out;
}

/**
 * TWO ROADS AT A LIP (ENG-47A piece 2): every inner lip of a run (MossRun.lips) is a fork, checked as the engine plays it on this
 * setting, from the run's top (from rest, and walked in at his run's pace):
 *   - the LOW road: riding on with nothing pressed, thrown at the lip or not, he comes down on the same run past the lip or on a floor,
 *     never into a pit (no leaf, nothing held: the road a first-timer takes);
 *   - the HIGH road: a jump pressed in the moments before the lip (Jump held, the leaf if he has it) comes down on ground at least
 *     MOSS_ROADS.over higher than the low road under that point.
 * The faults, one line each (direct/lay.ts refuses a stage that lays one).
 */
export const MOSS_ROADS = {
  /** the high road comes down at least this much over the low road under it (px) */
  over: 60,
  /** the jumps tried: from this far before the lip (px along the run) up to it, every `step` px */
  before: 140,
  step: 10,
} as const;

export function lipFaults(paths: readonly MossPath[], floors: readonly ReachFloor[], o: MossReachOpts): string[] {
  const out: string[] = [];
  paths.forEach((m, i) => {
    for (const j of m.run.lips ?? []) {
      const P = m.run.pts, name = `moss run ${i} lip ${j} (x ${Math.round(P[j].x)})`;
      const sLip = mossS(m, P[j].x);
      for (const v0 of [0, PHYS.maxRun]) {
        let r: MossRide = { run: i, s: 0.5, v: v0 * Math.cos(mossAt(m, 0.5).a) };
        let low: 'pit' | 'on' | 'short' = 'short';
        let past = false;
        const jumps: Array<{ x: number; y: number; vx: number; vy: number; cut: number }> = [];
        let nextJump = sLip - MOSS_ROADS.before;
        for (let t = 0; t < MOSS_REACH.slide; t += DT) {
          while (r.s >= nextJump && nextJump <= sLip) {
            const here = mossAt(m, r.s), j2 = mossJump(paths, r, PHYS.jumpV);
            jumps.push({ x: here.x, y: here.y, vx: j2.vx, vy: j2.vy, cut: -PHYS.cutV + Math.min(0, r.v * Math.sin(here.a)) });
            nextJump += MOSS_ROADS.step;
          }
          const st = mossStep(paths, r, { dir: 0, easy: o.easy }, DT);
          past ||= r.run !== i || r.s >= sLip;
          if (st.kind === 'ground') { low = past ? 'on' : 'short'; break; }
          if (st.kind === 'air') {
            // (thrown, at the lip or at the run's end: flown with nothing held; back on the moss he rides on, the low road goes on)
            const f = mossFlight(paths, floors, st.x, st.y, st.vx, st.vy, false, -PHYS.cutV + Math.min(0, st.vy), { ...o, leaf: false });
            if (!f) { low = 'pit'; break; }
            if ('floor' in f) { low = f.x >= P[j].x - 4 ? 'on' : 'short'; break; }
            r = f.ride;
            past ||= r.run !== i || r.s >= sLip - 8;
            continue;
          }
          if (r.v === 0) { low = past ? 'on' : 'short'; break; }
        }
        const how = v0 ? 'walked in' : 'from rest';
        if (low === 'pit') out.push(`${name}: the low road (nothing pressed, ${how}) throws him into a pit`);
        else if (low === 'short') out.push(`${name}: a slide ${how} never gets past the lip on the low road`);
        // (the high road: some jump before the lip comes down well over the low road)
        const high = jumps.some((q) => {
          const f = mossFlight(paths, floors, q.x, q.y, q.vx, q.vy, true, q.cut, o);
          if (!f) return false;
          const at = 'floor' in f ? { x: f.x, y: floors.find((g) => g.key === f.floor)!.y } : mossAt(paths[f.ride.run], f.ride.s);
          // (the low road under the landing, leaving out the landing's own ground)
          let under = Infinity;
          for (const mm of paths) if (at.x >= mm.x0 && at.x <= mm.x1) { const sy = mossAt(mm, mossS(mm, at.x)).y; if (sy > at.y + 1 && sy < under) under = sy; }
          for (const g of floors) if (at.x >= g.x && at.x <= g.x + g.width && g.y > at.y + 1 && g.y < under) under = g.y;
          return Number.isFinite(under) && under - at.y >= MOSS_ROADS.over;
        });
        if (!high) out.push(`${name}: no jump at the lip (${how}) reaches a high road ${MOSS_ROADS.over} px over the low one`);
      }
    }
  });
  return [...new Set(out)];
}
