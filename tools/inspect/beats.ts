/**
 * Active beats along the main route: things the player must do or time. Movement beats come from the route's own moves (route.ts);
 * everything else (animals, timed hazards, puzzles and interactive pieces) is placed on the route where the route first comes close
 * to it. A beat can carry a duration (a fight, freeing a cage, waiting out a gust), which pushes the rest of the stage later.
 */
import { surfaceOf, jumpEdges } from '../../src/game/stageMetrics.ts';
import { MODEL_FAST, TIME } from '../../src/game/stageTime.ts';
import { idleTime } from '../../src/game/zones.ts';
import { WATCH } from '../../src/game/watcher.ts';
import { isKitSweeper, sweptZones } from '../../src/game/gen2/stillLay.ts';
import { castDef } from '../../src/game/predators/registry.ts';
import { immobile } from '../../src/game/predators/core.ts';
import { DOT_HELP } from '../../src/game/w4Kit.ts';
import { CHAIR, COCOON } from '../../src/game/w5Kit.ts';
import { FALLS } from '../../src/game/waterfalls.ts';
import { VINE } from '../../src/game/thornVine.ts';
import { skillHeldAt } from '../../src/game/skills.ts';
import { roomBox, type RoomSpec } from '../../src/game/puzzleKit.ts';
import { rollMeetX } from '../../src/game/rolling.ts';
import { CLIMB, RUN, type Route, type Seg } from './route.ts';
import { darkRims, litAfter } from '../../src/game/gen2/dark.ts';
import { moveKind } from './lookalike.ts';
import type { Stage } from './stages.ts';

export type Letter = 'W' | 'h' | 'J' | 'V' | 'C' | 'Z' | 'P';

/** what an animal beat says when the animal is POSTED (the kit's row never walks: predators/core.ts `immobile`) and stillness beats it
 *  (its row's beatenBy.still): World 1's boa, the freeze (VAR-19, the lead's ruling R1 1:55 PM ET 11-19: 1-9's whole idea, hold still in
 *  its rear, read as "boa", the fight letter of 1-2's snakes, so 1-9 read "nothing new" on every layout). The meter's beat family stays
 *  creature:<kind>: only the move the route asks is read truly (core.ts moveOf: 'L') */
export const POSTED_STILL = ' (posted: hold still in its strike)';
/** a kind that waits at its post and is beaten by his stillness, in this world (the kit's own row; a kind with no kit row reads as before) */
export function stillBeaten(kind: string, world: number): boolean {
  const def = castDef(kind, world);
  return !!def && immobile(def) && !!def.beatenBy.still;
}
export const WEIGHT: Record<Letter, number> = { W: 0.2, h: 0.5, J: 1, V: 2, C: 2.2, Z: 2, P: 2.8 };

export interface Beat {
  /** seconds from the start, on the clock with every earlier wait and fight added */
  t: number;
  /** seconds of movement alone before it (the route's own clock) */
  base: number;
  dur: number;
  /** seconds the move itself keeps him busy (a glide, a swing, a rope, the first part of a climb): no dead time while it lasts */
  act: number;
  x: number;
  y: number;
  letter: Letter;
  /** 1, or 0.5 for a half beat (a pickup arc over a gap off the route) */
  count: number;
  what: string;
  /** a move's kind for the look-alike measure (lookalike.ts moveKind: the jump's size, height and what is under it; the swing's kind) */
  k?: string;
  /** the PIECE the beat is of (METER-2a, R-165.272): 'move:<route kind>', 'platform:<type>', 'creature:<type>', 'zone:<kind>', or
   *  'beat:<the off() label its emitter already uses>'. The meter prices a beat by this key and refuses one it has no channel for
   *  (score.ts unpriced); the coverage gate reads every key from this file (tools/difficulty/coveragecheck.ts) */
  fam?: string;
}

export interface Sample { x: number; y: number; base: number; seg: Seg }

/** the route as points about every 24 px, on the movement clock */
export function sampleRoute(route: Route): Sample[] {
  const out: Sample[] = [];
  let t = 0;
  for (const s of route.segs) {
    const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
    const n = Math.max(1, Math.ceil(len / 24));
    for (let i = 0; i < n; i++) {
      const u = i / n;
      out.push({ x: s.x0 + (s.x1 - s.x0) * u, y: s.y0 + (s.y1 - s.y0) * u, base: t + s.dt * u, seg: s });
    }
    t += s.dt;
  }
  const last = route.segs[route.segs.length - 1];
  if (last) out.push({ x: last.x1, y: last.y1, base: t, seg: last });
  return out;
}

interface Box { x0: number; x1: number; y0: number; y1: number }
const inBox = (s: Sample, b: Box) => s.x >= b.x0 && s.x <= b.x1 && s.y >= b.y0 && s.y <= b.y1;

/** the first time the route comes into a box (index into samples), or -1 */
function firstIn(samples: Sample[], b: Box): number {
  for (let i = 0; i < samples.length; i++) if (inBox(samples[i], b)) return i;
  return -1;
}
/** each stretch the route spends inside a box: [enter, leave] sample indexes */
function spansIn(samples: Sample[], b: Box): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let a = -1;
  for (let i = 0; i < samples.length; i++) {
    const inside = inBox(samples[i], b);
    if (inside && a < 0) a = i;
    if (!inside && a >= 0) { out.push([a, i - 1]); a = -1; }
  }
  if (a >= 0) out.push([a, samples.length - 1]);
  return out;
}

export interface BeatResult {
  beats: Beat[];
  /** seconds to the shrine on the beat clock (movement plus every fight and wait) */
  total: number;
  /** seconds of movement alone */
  moveTotal: number;
  /** interactive things the stage holds that the main route never comes near (counted, not beats) */
  offRoute: Record<string, number>;
}

export function findBeats(stage: Stage, route: Route, samples: Sample[]): BeatResult {
  const raw: Array<Omit<Beat, 't'>> = [];
  const offRoute: Record<string, number> = {};
  const off = (k: string) => (offRoute[k] = (offRoute[k] ?? 0) + 1);
  const add = (i: number, letter: Letter, what: string, dur = 0, count = 1, fam?: string) => {
    const s = samples[i];
    raw.push({ base: s.base, dur, act: 0, x: s.x, y: s.y, letter, count, what, ...(fam ? { fam } : {}) });
  };
  /** a beat of a family whose off() label names it (the piece key 'beat:<label>') */
  const addAs = (label: string, i: number, letter: Letter, what: string, dur = 0) => add(i, letter, what, dur, 1, `beat:${label}`);
  const cfg = stage.config;
  const mission = (cfg.worldIndex - 1) * 10 + cfg.miniIndex;
  const glideHeld = skillHeldAt('glide', mission);

  // ---- moves ----
  let t = 0;
  let prevFragile = false;
  let lastRot: Seg['plat'] = undefined;
  for (let si = 0; si < route.segs.length; si++) {
    const s = route.segs[si];
    // a move keeps him busy while it lasts; a climb only for its first 2.5 s (a long plain climb past that is quiet)
    const busy = s.kind === 'climb' ? Math.min(2.5, s.dt + (route.segs[si + 1]?.kind === 'climb' ? route.segs[si + 1].dt : 0)) : s.kind === 'lift' || s.kind === 'wheel' ? 0.5 : s.dt;
    const at = { base: t, dur: 0, act: busy, x: s.x0, y: s.y0, count: 1, k: moveKind(stage, s, glideHeld) ?? undefined, fam: `move:${s.kind}` };
    switch (s.kind) {
      case 'hop': raw.push({ ...at, letter: 'h', what: s.y1 < s.y0 - 16 ? 'hop up a step' : 'small hop' }); break;
      case 'jump': raw.push({ ...at, letter: 'J', what: s.y1 < s.y0 - 100 ? 'big jump up' : 'jump over a gap' }); break;
      case 'bounce': raw.push({ ...at, letter: 'J', what: 'mushroom bounce' }); break;
      case 'timedHop': raw.push({ ...at, letter: 'J', what: 'hop onto a moving log or platform' }); break;
      case 'glide': raw.push({ ...at, letter: 'J', what: glideHeld ? 'leaf glide' : 'long jump' }); break;
      case 'presumed': raw.push({ ...at, letter: 'J', what: 'jump the level check cannot confirm (probably a puzzle piece)' }); break;
      case 'climb': if (s.note === 'grab') raw.push({ ...at, letter: 'V', what: 'grab a trunk or vine and climb' }); break;
      case 'swing': raw.push({ ...at, letter: 'V', what: s.note === 'added' && !s.from ? 'swing on to the next liana' : 'swing on a liana' }); break;
      case 'rope': raw.push({ ...at, letter: 'V', what: 'shimmy along a rope' }); break;
      // (hanging under a roof root over an animal that leaps: busy for the whole creep, as a rope is)
      case 'creep': raw.push({ ...at, letter: 'V', what: 'hang and creep along a roof root' }); break;
      case 'lift': raw.push({ ...at, letter: 'V', what: 'ride the basket lift' }); break;
      case 'wheel': raw.push({ ...at, letter: 'V', what: 'ride a water wheel up' }); break;
      // (a let-go over a river onto its log, and a jump off a riding log up to a liana: moves, busy for their whole time as a swing is
      //  (STAGE-RULES 'Dead time': vines and timing choices count as action). With no case here 2-9's let-go and twist read as 2.8-2.9 s
      //  of nothing each (ENG-QUIET, the lead's ruling B, 11-26))
      case 'lianaDrop': raw.push({ ...at, letter: 'V', what: 'let go over the river onto a log' }); break;
      case 'logCatch': raw.push({ ...at, letter: 'V', what: 'jump off a riding log up to a liana' }); break;
      case 'draft': raw.push({ ...at, letter: 'V', what: 'ride the warm air' }); break;
      default: break;
    }
    // (walked onto rotten wood that goes before a run gets across it: no one walks it, it is a hop over it. The engine's own hold,
    // engine.ts:3272 (crumbleAfter ?? creak ?? 1.1 s from his first frame on it; it breaks at 3411), against its width at a run
    // (PHYS.maxRun). One that holds a run is walked)
    const before = route.segs[si - 1], rot = s.plat;
    if (s.kind === 'walk' && before?.kind === 'walk' && before.plat !== rot && before.plat?.type !== 'fragile' && rot?.type === 'fragile' && rot !== lastRot
      && (rot.crumbleAfter ?? rot.creak ?? 1.1) < rot.width / RUN) {
      raw.push({ ...at, fam: 'move:hop', letter: 'h', what: 'small hop over rotten wood' });
      lastRot = rot;
    }
    t += s.dt;
    const fragile = !!s.plat && s.plat.type === 'fragile' && s.kind !== 'walk';
    if (fragile && !prevFragile) raw.push({ base: t, dur: 0, act: 0, x: s.x1, y: s.y1, count: 1, letter: 'Z', what: 'crumbling branch', fam: 'beat:crumbling branches' });
    if (s.kind !== 'walk') prevFragile = fragile;
  }
  const moveTotal = t;

  // ---- animals ----
  for (const e of stage.enemies) {
    // (a kit sweeper, World 1's eagle over a watched stretch (stillLay.ts castWatches), is no fight: it is the watched stretch it was laid
    //  from, read below with the watcher's stretches (VAR-1, the lead 11-18: 1-7's whole idea, hide from the eagle, read as "eagle swoops",
    //  a fight, the letter of 1-2's snakes)
    if (isKitSweeper(e)) continue;
    let b: Box;
    if (e.type === 'eagle') b = { x0: e.x - 220, x1: e.x + 220, y0: e.y - 100, y1: e.y + 520 };
    else {
      const sf = surfaceOf(e);
      b = { x0: e.patrolMinX - 60, x1: e.patrolMaxX + 60, y0: sf - 130, y1: sf + 60 };
    }
    const i = firstIn(samples, b);
    if (i < 0) { off('animals'); continue; }
    add(i, 'C', e.type === 'eagle' ? 'eagle swoops' : `${e.type === 'turtle' ? 'snapper' : e.type}${e.asleep ? ' (asleep)' : stillBeaten(e.type, cfg.worldIndex) ? POSTED_STILL : ''}`, e.type === 'eagle' ? MODEL_FAST.fightFlier : MODEL_FAST.fightGround, 1, `creature:${e.type}`);
  }
  const ring = stage.proto?.ring;
  if (ring) {
    const i = firstIn(samples, { x0: ring.x0, x1: ring.x1, y0: -1e9, y1: 1e9 });
    if (i >= 0) ring.waves.forEach((w, k) => w.forEach((m) => addAs('ring waves', i, 'C', `ring wave ${k + 1}: ${m.kind}`, MODEL_FAST.fightGround)));
  }
  for (const m of stage.proto?.w4?.monkeys ?? []) {
    if (m.job === 'guard') {
      const i = firstIn(samples, { x0: (m.x0 ?? m.x) - 60, x1: (m.x1 ?? m.x) + 60, y0: m.y - 160, y1: m.y + 60 });
      if (i < 0) off('capuchin guards'); else addAs('capuchin guards', i, 'C', 'capuchin guard', MODEL_FAST.fightGround);
    } else if (m.job === 'lookout') {
      const i = firstIn(samples, { x0: m.x0 ?? m.x - 300, x1: m.x1 ?? m.x + 300, y0: -1e9, y1: 1e9 });
      if (i < 0) off('capuchin lookouts'); else addAs('capuchin lookouts', i, 'Z', 'capuchin lookout watching', 1.0);
    } else {
      const pts = [{ x: m.x, y: m.y }, ...(m.path ?? [])];
      let best = -1;
      for (const p of pts) {
        const i = firstIn(samples, { x0: p.x - 150, x1: p.x + 150, y0: p.y - 200, y1: p.y + 80 });
        if (i >= 0 && (best < 0 || i < best)) best = i;
      }
      if (best < 0) off('capuchin thieves'); else addAs('capuchin thieves', best, 'P', 'capuchin thief', 1.5);
    }
  }
  for (const s of stage.proto?.w5?.seamstresses ?? []) {
    const i = firstIn(samples, { x0: s.x - 250, x1: s.x + 250, y0: s.y - 200, y1: s.y + 80 });
    if (i < 0) off('seamstress'); else addAs('seamstress', i, 'C', 'the Seamstress (slip past)', 1.0);
  }

  // ---- goal pieces and puzzles ----
  for (const c of stage.collectibles) {
    if (c.type === 'cage') {
      const i = firstIn(samples, { x0: c.x - 120, x1: c.x + 120, y0: c.y - 120, y1: c.y + 350 });
      if (i < 0) off('cages'); else addAs('cages', i, 'P', c.critter === 'eaglet' ? 'free a chick from its nest' : 'free a caged animal', TIME.cageSec + Math.abs(samples[i].y - c.y - 40) / 300);
    } else if (c.type === 'relic') {
      const i = firstIn(samples, { x0: c.x - 120, x1: c.x + 120, y0: c.y - 120, y1: c.y + 350 });
      if (i < 0) off('relics'); else addAs('relics', i, 'P', 'search a fern for a keepsake', TIME.relicSec + Math.abs(samples[i].y - c.y - 40) / 300);
    }
  }
  for (const c of stage.proto?.w5?.cocoons ?? []) {
    const i = firstIn(samples, { x0: c.x - 120, x1: c.x + 120, y0: c.y - 120, y1: c.y + 350 });
    if (i < 0) off('cocoons'); else addAs('cocoons', i, 'P', 'punch a cocoon open', COCOON.hits * 0.6 + 0.6);
  }
  for (const p of stage.platforms) {
    if (!p.push) continue;
    const i = firstIn(samples, { x0: p.push.min - 60, x1: p.push.max + 60, y0: p.y - 260, y1: p.y + p.height + 40 });
    if (i < 0) off('push logs and boulders'); else addAs('push logs and boulders', i, 'P', p.art === 'boulder' ? 'push the boulder' : 'push the hollow log', 2.0);
  }
  const w4 = stage.proto?.w4;
  for (const s of w4?.patience ?? []) {
    const i = firstIn(samples, { x0: s.x0 - 30, x1: s.x1 + 30, y0: s.y - 80, y1: s.y + 80 });
    if (i < 0) off('patience spots'); else addAs('patience spots', i, 'P', s.kind === 'frond' ? 'stand still: the fern unrolls' : 'stand still: the mist settles', s.fill);
  }
  for (const k of w4?.knots ?? []) {
    const i = firstIn(samples, { x0: k.x0 - 40, x1: k.x1 + 40, y0: k.ground - 80, y1: k.ground + 80 });
    if (i < 0) off("Dot's knots"); else addAs("Dot's knots", i, 'P', "wait under Dot's knot", DOT_HELP.ask + DOT_HELP.fly + DOT_HELP.pick);
  }
  for (const f of w4?.fruit ?? []) {
    const i = firstIn(samples, { x0: f.x - 90, x1: f.x + 90, y0: f.ground - 120, y1: f.ground + 60 });
    if (i < 0) off('fruit trees'); else addAs('fruit trees', i, 'P', 'knock down fruit (optional)', 0.6);
  }
  for (const p of w4?.pools ?? []) {
    const plat = stage.platforms.find((q) => q.id === p.platformId);
    if (!plat) continue;
    const i = firstIn(samples, { x0: plat.x - 80, x1: plat.x + plat.width + 80, y0: Math.min(p.fullY, p.emptyY) - 150, y1: Math.max(p.fullY, p.emptyY) + 60 });
    if (i < 0) off('pools'); else addAs('pools', i, 'P', 'ride the pool log', FALLS.drain);
  }
  for (const w of w4?.falls ?? []) {
    if (w.veil || w.plug || !w.surge) continue;
    const i = firstIn(samples, { x0: w.x - 40, x1: w.x + w.width + 40, y0: w.top - 40, y1: w.bottom + 60 });
    if (i < 0) off('surging falls'); else addAs('surging falls', i, 'Z', 'surging waterfall: wait for it to ease', w.surge.pour / 2);
  }
  // (a plug fall: the level check rolls its boulder in once he can get behind it and then walks the stage dry, so the route goes
  // straight up its stair; the detour up to the shelf and the push is a beat where the route first comes under the shelf's near end,
  // where the way up to it starts, or to the water, 2026-10-28)
  for (const w of w4?.falls ?? []) {
    if (!w.plug) continue;
    const b = stage.platforms.find((p) => p.id === w.plug!.platformId);
    if (!b) continue;
    const i = firstIn(samples, { x0: Math.min(w.x, (b.push?.min ?? w.x) - 60) - 40, x1: w.x + w.width + 40, y0: w.top - 40, y1: w.bottom + 60 });
    const up = Math.max(0, w.bottom - (b.y + b.height));
    if (i < 0) off('plugged falls');
    else {
      addAs('plugged falls', i, 'P', 'plugged fall: up to the boulder and roll it in', up / CLIMB + Math.abs(w.plug.atX - b.x) / 120 + 1.5);
      // (the walk on under the shelf to the water is the way back down from it: part of the detour, not quiet)
      raw[raw.length - 1].act = Math.max(0, (w.x - samples[i].x) / RUN);
    }
  }
  for (const r of w4?.rocks ?? []) {
    const i = firstIn(samples, { x0: r.x - 70, x1: r.x + 70, y0: r.land - 160, y1: r.land + 40 });
    if (i < 0) off('falling rocks'); else addAs('falling rocks', i, 'Z', 'falling rock: read the shadow', 0.8);
  }
  for (const n of w4?.nests ?? []) {
    const i = firstIn(samples, { x0: n.x0 - 20, x1: n.x1 + 20, y0: n.y - 100, y1: n.y + 40 });
    if (i < 0) off('eaglet nests'); else addAs('eaglet nests', i, 'Z', 'sneak past the eaglets', 1.0);
  }
  for (const v of stage.proto?.thorns ?? []) {
    const i = firstIn(samples, { x0: v.x - v.reach, x1: v.x + v.reach, y0: v.top, y1: v.bud + (v.below ?? VINE.below) });
    if (i < 0) off('thorn vines'); else addAs('thorn vines', i, 'Z', 'sleeping thorn vine', 1.0);
  }
  const w5 = stage.proto?.w5;
  for (const c of w5?.chairs ?? []) {
    // (a wrapped chair is the scenery of a guest who sat: it never pulls, w5Play.ts, so it is not something to do)
    if (c.wrapped) continue;
    const i = firstIn(samples, { x0: c.x - CHAIR.reach, x1: c.x + CHAIR.reach, y0: c.y - 90, y1: c.y + 40 });
    if (i < 0) off('chairs'); else addAs('chairs', i, 'P', 'soft chair pulls (keep moving)');
  }
  for (const c of w5?.cakes ?? []) {
    const i = firstIn(samples, { x0: c.x - 50, x1: c.x + 50, y0: c.y - 100, y1: c.y + 50 });
    if (i < 0) off('cakes'); else addAs('cakes', i, 'P', 'jump the cake');
  }
  for (const b of w5?.butlers ?? []) {
    const i = firstIn(samples, { x0: b.x - 220, x1: b.x + 220, y0: b.y - 160, y1: b.y + 60 });
    if (i < 0) off('butlers'); else addAs('butlers', i, 'P', 'butler with a tray', 0.8);
  }
  for (const p of w5?.pots ?? []) {
    const i = firstIn(samples, { x0: p.x - 130, x1: p.x + 130, y0: p.y - 160, y1: p.y + 60 });
    if (i < 0) off('teapots'); else addAs('teapots', i, 'Z', 'teapot steam: go between puffs', 1.0);
  }
  // (a swaying orchid: the hop onto it is timed to its swing, as a puff is: the route reads the ledge as a moving platform)
  for (const b of w5?.sways ?? []) {
    const i = firstIn(samples, { x0: b.x - 130, x1: b.x + 130, y0: b.rootY - 400, y1: b.rootY + 40 });
    if (i < 0) off('swaying orchids'); else addAs('swaying orchids', i, 'Z', 'swaying orchid: hop on as it swings near', 1.0);
  }
  for (const th of w5?.threads ?? []) {
    const i = firstIn(samples, { x0: th.x0 - 20, x1: th.x1 + 20, y0: th.y - 110, y1: th.y + 60 });
    if (i < 0) off('humming threads'); else addAs('humming threads', i, 'Z', 'humming thread: jump it');
  }
  for (const o of w5?.orchids ?? []) {
    const i = firstIn(samples, { x0: o.x - o.w / 2 - 40, x1: o.x + o.w / 2 + 40, y0: o.y - 160, y1: o.y + 60 });
    if (i < 0) off('orchids'); else addAs('orchids', i, 'P', 'closing orchid: time the jump', 0.6);
  }

  // ---- puzzle rooms (puzzleKit.ts): one beat where the route first comes into a room, as long as a quick player takes to work it ----
  for (const room of stage.kit?.rooms ?? []) {
    const bx = roomBox(room, stage.platforms);
    const i = firstIn(samples, bx);
    if (i < 0) off('puzzle rooms'); else addAs('puzzle rooms', i, 'P', `puzzle room (${room.id})`, roomSeconds(room));
  }

  // ---- stretches under timed pressure: a beat on entry and one each cycle while inside ----
  const span = (b: Box, every: number, letter: Letter, what: string, dur: number, label: string, fam = `beat:${label}`) => {
    const spans = spansIn(samples, b);
    if (!spans.length) { off(label); return; }
    for (const [a, z] of spans) {
      add(a, letter, what, dur, 1, fam);
      const t0 = samples[a].base;
      let next = t0 + every;
      for (let i = a + 1; i <= z; i++) if (samples[i].base >= next) { add(i, letter, `${what} (again)`, dur, 1, fam); next += every; }
    }
  };
  // The glowworms' dark on a stage gen2 laid (gen2/dark.ts): at a rim whose landing's light sleeps he STANDS until it is lit (zones.ts:
  // GLOW_STILL of stillness, then the wake's travel; litAfter), and one stop wakes every sleeping light in its reach, so a rim whose
  // light an earlier stop woke costs nothing. The whole dark was one 0.8 s beat, where the bots stand at 33 rims coming down 3-1
  // (ENG-ROUTE-a). Counted where the route leaves a rim's piece by that end with a fall or a jump (never down a vine: he climbs lit
  // or not), in the order he meets them; only as long as the light takes to wake, never the stage rule's read-ahead on top of it.
  if ((stage as { gen2?: unknown }).gen2 && (stage.zones ?? []).some((z) => z.kind === 'dark' && z.lights?.length)) {
    const rims = darkRims(stage as never).filter((r) => r.light?.sleep && !r.light.clock);
    const lights = (stage.zones ?? []).flatMap((z) => (z.kind === 'dark' ? z.lights ?? [] : []));
    const woke = new Set<unknown>();
    for (let i = 0; i < samples.length && rims.length; i++) {
      const sg = samples[i].seg;
      if (samples[i - 1]?.seg === sg || !sg.from || sg.kind === 'walk' || sg.kind === 'climb') continue;
      // (the rim of the piece he leaves whose landing is the piece he comes down on; else the end he leaves it by)
      const own = rims.filter((q) => q.piece === sg.from || q.piece.id === sg.from!.id);
      const r = own.find((q) => !!sg.plat && (q.onto === sg.plat || q.onto.id === sg.plat.id)) ?? own.filter((q) => Math.abs(q.x - sg.x0) <= 40).sort((p, q) => Math.abs(p.x - sg.x0) - Math.abs(q.x - sg.x0))[0];
      if (!r || woke.has(r.light)) continue;
      const wait = litAfter(r.light!, r.x, r.y, r.dir);
      if (!Number.isFinite(wait)) continue;
      addAs('dark rims', i, 'Z', 'stands at a dark rim until the glowworms over the landing wake', wait);
      for (const l of lights) if (l.sleep && Number.isFinite(litAfter(l, r.x, r.y, r.dir))) woke.add(l);
    }
  }
  for (const z of stage.zones ?? []) {
    const b = { x0: z.x0, x1: z.x1, y0: z.top - 30, y1: z.bottom + 30 };
    if (z.kind === 'dark') span(b, 1e9, 'Z', 'darkness: wake the glowworms, find the way', 0.8, 'dark zones', 'zone:dark');
    else if (z.kind === 'web') span(b, 1e9, 'Z', 'sticky web slows him', (z.x1 - z.x0) * (1 / (RUN * TIME.webSpeed) - 1 / RUN), 'webs', 'zone:web');
    else if (z.kind === 'crumble') span(b, 1e9, 'Z', 'crumbling floor', 0, 'crumbling floors', 'zone:crumble');
    else {
      const every = Math.max(2, z.period);
      const wait = Math.min(TIME.zoneExtra[z.kind] ?? 0.7, idleTime(z));
      span(b, every, 'Z', z.kind === 'wind' ? 'wind gust' : z.kind === 'spore' ? 'spore cloud' : `${z.kind} zone`, wait, `${z.kind} zones`, `zone:${z.kind}`);
    }
  }
  for (const w of stage.proto?.watch ?? []) {
    const cycle = (w.calm[0] + w.calm[1]) / 2 + WATCH.warn + WATCH.pass;
    span({ x0: w.x0, x1: w.x1, y0: -1e9, y1: 1e9 }, cycle, 'Z', w.setback !== undefined ? 'sleeping bats: time the run' : 'eagle sweep: duck into a bush', 1.5, 'watched stretches');
  }
  // (and each kit sweeper's stretch, the one its eye crosses, on its own cool (stillLay.ts sweptZones), read as the watched stretch it was
  //  laid from; its family stays the creature's (`creature:eagle`), the bot and the meter's channel that already serve it, METER-COVERAGE)
  const sweepers = stage.enemies.filter((e) => isKitSweeper(e));
  sweptZones(sweepers).forEach((w, k) => {
    const cycle = (w.calm[0] + w.calm[1]) / 2 + WATCH.warn + WATCH.pass;
    span({ x0: w.x0, x1: w.x1, y0: -1e9, y1: 1e9 }, cycle, 'Z', 'eagle sweep: duck into a bush', 1.5, 'watched stretches', `creature:${sweepers[k].type}`);
  });
  for (const r of stage.rivers ?? []) {
    span({ x0: r.x0, x1: r.x1, y0: -1e9, y1: 1e9 }, 1e9, 'Z', 'river crossing: read the logs', 1.0, 'rivers');
  }
  for (const s of w5?.sheets ?? []) span({ x0: s.x0, x1: s.x1, y0: s.top - 20, y1: s.bottom + 20 }, 1e9, 'Z', 'silk sheet: do not stop', 0, 'silk sheets');
  // (a LAID chase, any world: chase.ts ChaseLay on the stage, run by pieces/chasePiece.ts. Each stretch is pressure; its living forks
  // are not. And its rolling nuts and fruit, rolling.ts RollSpec: each a beat where it meets him, from rollMeetX to
  // its drop, a nut a hop, a fruit a pass under (do nothing, keep running: timed). The quiet line read 1-8's K3 as 18.2 s of nothing
  // without them, ENG-CL (7))
  for (const s of stage.chase?.stretches ?? []) span({ x0: s.start, x1: s.end, y0: -1e9, y1: 1e9 }, 1.5, 'Z', 'the branch collapses behind him: keep running', 0, 'chase');
  for (const h of stage.rolling ?? []) {
    const i = firstIn(samples, { x0: rollMeetX(h) - 24, x1: h.dropX, y0: -1e9, y1: 1e9 });
    if (i < 0) off('rolling hazards');
    else add(i, h.kind === 'low' ? 'h' : 'Z', h.kind === 'low' ? 'a rolling nut: hop it' : 'a bouncing fruit: run on under it');
  }

  // ---- half beats: a pickup arc over a gap that the route does not jump ----
  const pickups = stage.collectibles.filter((c) => c.type === 'flower' || c.type === 'leaf');
  const routeJumps = raw.filter((b) => b.letter === 'J' || b.letter === 'h');
  for (const j of jumpEdges(stage)) {
    if (j.gap < 40) continue;
    const lo = Math.min(j.from.y, j.to.y) - 260, hi = Math.max(j.from.y, j.to.y);
    const n = pickups.filter((c) => c.x > j.takeoffX && c.x < j.landX && c.y > lo && c.y < hi).length;
    if (n < 2) continue;
    if (routeJumps.some((b) => Math.abs(b.x - j.takeoffX) < 160 && Math.abs(b.y - j.from.y) < 200)) continue;
    const i = firstIn(samples, { x0: j.takeoffX - 40, x1: j.landX + 40, y0: lo - 120, y1: hi + 320 });
    if (i >= 0) add(i, 'h', 'pickup arc over a gap (optional jump)', 0, 0.5, 'beat:pickup arcs');
  }

  // ---- the clock: every wait and fight pushes what comes after it later ----
  raw.sort((a, b) => a.base - b.base);
  let delay = 0;
  const beats: Beat[] = raw.map((b) => {
    const out = { ...b, t: b.base + delay };
    delay += b.dur;
    return out;
  });
  return { beats, total: moveTotal + delay, moveTotal, offRoute };
}

/** a quick player's time to work a puzzle room: a moment to read it, each thing fetched and put in its place, each lever, bell or sluice, a
 *  seesaw tipped, a lift ridden (a pushed log is its own beat) */
export function roomSeconds(room: RoomSpec): number {
  let t = 1;
  for (const pc of room.pieces) {
    if (pc.kind === 'item' && !pc.with) t += 2.5;
    else if (pc.kind === 'lever' || pc.kind === 'bell') t += 1;
    else if (pc.kind === 'trader' || pc.kind === 'beetle') t += 1.5;
    else if (pc.kind === 'seesaw') t += 0.8;
    else if (pc.kind === 'lift') t += pc.rise / 120;
  }
  return t;
}
