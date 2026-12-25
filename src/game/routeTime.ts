/**
 * THE WAY HE REALLY GOES, IN SECONDS, on a hand-made level with claw roots or moving water (World 6; the lead, 12-23: "cured in the MODEL so that it reads the real way"). stageTime.ts
 * playedRoute knows platforms, vines, nets and her wakes. It walked past every claw root (6-2), used the water of a wheel nobody had turned (6-7), and found no way up a tree of roots and
 * lianas over a sea that rises (6-8: 1 s). Here the same quickest-way search is walked over the level check's own graph, with
 *   - his place on each floor kept: he walks from where he came down to where he leaves, never "half of it";
 *   - a claw root a place of its own: under it he creeps at its own speed, rolling under and up, and round an end, as long as they take (clawRoot.ts CLAW);
 *   - clear water swum at the water's speed;
 *   - a liana he leaves for another, or for a root; a vine he climbs;
 *   - a raft in a tank, a lift and a bucket at their own speeds (tank.ts, wheels.ts), and the wait for the next bucket;
 *   - each state of the water a walk of its own, in the order he brings them about: he goes to the wheel, turns it, sees the picture run and come back, and goes on from there; what
 *     calls a sea and is carried by it waits for it to come (tide.ts).
 * It is the QUICKEST way with nothing lost: no look about, no wait for a shadow under him, no second try. Against the typical bot, Normal, 12-23 (routeTime.test.ts holds them together):
 * 6-1 -6%, 6-2 -25% (about 40 s: it does not know the waits for the hungry one who strolls under him), 6-4 +6%, 6-6 +3%, 6-7 +6%, 6-8 -5%, 6-9 -13%. So it can read a little long, and never says by
 * how much a level must be longer. A level with neither claw root nor moving water never comes here: its number is what it was.
 */
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform, Vine } from './types.ts';
import type { CheckGraph, CheckState } from './levelCheck.ts';
import { CLAW, type ClawRoot } from './clawRoot.ts';
import { OPEN_FEEL, isDeck } from './openWater.ts';
import { JUMP_RISE } from './physics.ts';
import { TANK } from './tank.ts';
import { TIDE } from './tide.ts';
import { BUCKET, WHEEL, wheelLook } from './wheels.ts';
import type { ModelParams } from './stageTime.ts';

/** is this level read here? */
export const readsStates = (s: GeneratedStage): boolean => !!s.direct && !!(s.clawRoots?.length || s.tides?.length || s.tanks?.length);

/** what a step costs over its walking (s): on a climb what the chain's steps cost, on a run what an aimed jump does */
export interface StepCosts { hop: number; hop2: number; swing: number; climb: number; climbSpeed: number; walk: number; easy: boolean }

const EXIT_ON = 40, STAND = 6;

export function stateRoute(stage: GeneratedStage, graph: CheckGraph, C: StepCosts, _P?: ModelParams): { seconds: number; px: number; through: ReadonlySet<number>; /** each place he comes to, and when (s) */ way: string[] } | null {
  const states: readonly CheckState[] = graph.states ?? [{ g: graph, start: null, opens: [] }], claws = new Map<string, ClawRoot>((stage.clawRoots ?? []).map((r) => [`c${r.id}`, r])), vines = new Map<string, Vine>(stage.vines.map((q) => [`v${q.id}`, q]));
  const maps = states.map((s) => new Map<string, Platform>((s.g?.plats ?? []).map((p) => [s.g!.key(p), p])));
  const bucketOf = (p: Platform) => stage.buckets?.find((b) => Math.abs(b.x - (p.x + p.width / 2)) < 2 && p.lift);
  /** where on `key` he is nearest to x */
  const near = (i: number, key: string, x: number): number => {
    const c = claws.get(key), v = vines.get(key), p = maps[i].get(key);
    return c ? Math.max(c.x0, Math.min(c.x1, x)) : v ? v.x : p ? Math.max(p.x, Math.min(p.x + p.width, x)) : x;
  };
  /** how high it is he stands or hangs (y) */
  const high = (i: number, key: string): number => claws.get(key)?.y ?? maps[i].get(key)?.y ?? NaN;
  interface At { i: number; key: string; x: number; y: number; t: number; px: number; from?: At }
  const best = new Map<string, At>(), done = new Set<string>(), name = (i: number, key: string) => `${i}/${key}`;
  const offer = (n: At) => { const k = name(n.i, n.key), had = best.get(k); if (!done.has(k) && (!had || n.t < had.t)) best.set(k, n); };
  const first = states[0], s0 = first.g && (first.start !== null ? maps[0].get(first.start) : first.g.plats.filter((p) => stage.spawnX >= p.x - 4 && stage.spawnX <= p.x + p.width + 4 && p.y >= stage.spawnY - 4).sort((a, b) => a.y - b.y)[0]);
  if (!first.g || !s0) return null;
  offer({ i: 0, key: first.g.key(s0), x: stage.spawnX, y: s0.y, t: C.hop, px: 0 });
  const isDoor = (p: Platform) => stage.exitTotemX >= p.x - 4 && stage.exitTotemX <= p.x + p.width + 4 && Math.abs(p.y - stage.exitTotemY) <= EXIT_ON;
  /** on `n`, along it to x (s): a floor walked, a root crept under, clear water swum (its own speed: it carries the careful one as it does the quick one) */
  const along = (n: At, x: number): number => { const c = claws.get(n.key), p = maps[n.i].get(n.key); return Math.abs(x - n.x) / (c ? c.speed ?? CLAW.speed : p && isDeck(p) ? Math.max(C.walk, OPEN_FEEL.base) : C.walk); };
  let end: At | null = null;
  for (;;) {
    let n: At | null = null;
    for (const [k, q] of best) if (!done.has(k) && (!n || q.t < n.t)) n = q;
    if (!n) return null;
    done.add(name(n.i, n.key));
    const { i } = n, s = states[i], g = s.g!, p = maps[i].get(n.key), claw = claws.get(n.key), vine = vines.get(n.key);
    if (p && isDoor(p)) { end = { ...n, t: n.t + along(n, stage.exitTotemX), px: n.px + Math.abs(stage.exitTotemX - n.x) }; break; }
    // (what moves the water, done from here: he goes to it, does it, and stands there as it moves)
    if (p) for (const o of s.opens) {
      if (o.key !== n.key) continue;
      const to = states[o.to], q = to.start !== null ? maps[o.to].get(to.start) : undefined;
      if (!q) continue;
      const w = o.name.startsWith('wheel:') ? stage.wheels?.find((r) => `wheel:${r.id}` === o.name) : undefined, look = w && wheelLook(w);
      // (a sea he calls by climbing carries him: it comes up to him first, its longest move at the most)
      const sea = o.name.startsWith('tide:') ? TIDE.longest - TIDE.ease : 0;
      const does = w ? (C.easy ? WHEEL.easyPush : WHEEL.push) + (look ? look.go + look.hold + look.back : 0) : sea;
      offer({ i: o.to, key: to.start!, x: Math.max(q.x, Math.min(q.x + q.width, o.at.x)), y: q.y, t: n.t + along(n, o.at.x) + does, px: n.px + Math.abs(o.at.x - n.x), from: n });
    }
    for (const m of g.adj.get(n.key) ?? []) {
      const q = maps[i].get(m), c2 = claws.get(m), v2 = vines.get(m);
      if (!q && !c2 && !v2) continue;
      const leave = near(i, n.key, near(i, m, n.x)), x = near(i, m, leave), gap = Math.abs(x - leave);
      let t = n.t + along(n, leave) + gap / C.walk, y = v2 ? n.y : high(i, m);
      const mine = claw && q && claw.tops?.some((k) => k.id === q.id), under = p && c2?.tops?.some((k) => k.id === p.id);
      if (mine || under) t += under ? CLAW.press + CLAW.roll : CLAW.roll; // (rolling under, and back up on top)
      else if (v2) t += v2.vineType === 'swing_liana' ? C.swing : C.climb;
      else if (vine) { if (vine.vineType !== 'swing_liana') t += Math.max(0, Math.min(n.y, vine.bottomY) - y) / C.climbSpeed; }
      else {
        const rise = n.y - y, ride = p?.lift && q?.lift && Math.abs(p.x - q.x) < 2 && bucketOf(p);
        if (ride) t += Math.max(0, rise) / Math.min(BUCKET.most, ride.speed ?? BUCKET.speed);
        else {
          t += rise > JUMP_RISE ? C.hop2 : rise > 0 || gap > 0 ? C.hop : 0;
          const b = q && !(p && bucketOf(p)) ? bucketOf(q) : undefined;
          if (b) t += (b.every ?? BUCKET.every) / (2 * Math.min(BUCKET.most, b.speed ?? BUCKET.speed)); // (the next one, on the mean)
          else if (q?.lift && q.lift.bottom - q.lift.top > STAND) { const to = [q.lift.top, q.lift.bottom].sort((a, b2) => Math.abs(b2 - n!.y) - Math.abs(a - n!.y))[0]; t += TANK.on + (q.lift.bottom - q.lift.top) / TANK.up; y = to; }
        }
      }
      offer({ i, key: m, x, y, t, px: n.px + Math.abs(leave - n.x) + gap, from: n });
    }
  }
  const through = new Set<number>(), way: string[] = [];
  for (let n: At | undefined = end; n; n = n.from) { const p = maps[n.i].get(n.key); if (p) through.add(p.id); way.unshift(`${n.t.toFixed(1)} s  water ${n.i}  ${n.key}  x ${Math.round(n.x)} y ${Math.round(n.y)}`); }
  return { seconds: end.t, px: end.px, through, way };
}
