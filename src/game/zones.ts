/**
 * Timed zones: the signature rules of Worlds 3 and 4.
 *
 * A zone is a box of air that wakes up on a fixed rhythm: it sits idle, shows a warning, then is active for a while, and starts
 * over. Because the rhythm never changes and the warning is long, a zone can always be waited out, which is what keeps it fair.
 *   - World 3, the Mossy Grotto: SPORE clouds. Mushrooms puff out a sleepy cloud; inside it Pokey goes drowsy (slow, a shorter jump).
 *   - World 4, the Mist Cascades: WIND gusts. A gust pushes everything in the lane to one side, helping or hindering a jump.
 *
 *   - World 9, the Volcanic Jungle: lava GEYSERS. Vents rumble, then erupt in a column that burns anything standing in it.
 *   - World 10, the Stormy Highlands: LIGHTNING. Rods charge, then a bolt strikes down the same column.
 *   - World 5, the Orchid Sanctuary: sticky WEBS. Patches and web bridges that slow you to a crawl (always on).
 *   - World 6, the Deep Mangrove: the TIDE. A mudflat you can cross at low tide; when it rises it sweeps you back.
 *   - World 7, the Ancient Ruins: CRUMBLING tiles (see `crumble*` below and the platform's `crumbleAfter`).
 *   - World 8, the Twilight Treetops: DARKNESS. The screen goes dark; Pokey's lantern and the fireflies are the only light (always on).
 *
 * Everything here is pure (no canvas, no engine) so the generator, the validator, the engine, the drawing and the tests agree on what
 * a zone is doing at any moment.
 */

import { cycle3, cyclePos } from './clock.ts';
import { bandCovers } from './moon.ts';

/**
 * A dark-zone light lit on a clock (ADR-004, ENG-SPORE: World 3's spore puff glows over its warning and its cloud): lit while the cycle
 * position (clock.ts cyclePos of `offset`, `period`) is in [`from`, `from` + `len`). Unset on a light: it behaves as it always has.
 */
export interface LightClock {
  period: number;
  from: number;
  len: number;
  offset: number;
}
/** the game time the clocked light's CURRENT lit window opened (undefined: dark now) */
export function clockLitAt(c: LightClock, t: number): number | undefined {
  const into = cyclePos(t, c.offset, c.period) - c.from;
  return into >= 0 && into < c.len ? t - into : undefined;
}
/** seconds left in the clocked light's current lit window (0: dark now) */
export function clockLitLeft(c: LightClock, t: number): number {
  const into = cyclePos(t, c.offset, c.period) - c.from;
  return into >= 0 && into < c.len ? c.len - into : 0;
}
/** the ramp a clocked light opens and closes over (s): it never snaps on or off on screen (its verdict window is the whole `len`) */
export const CLOCK_RAMP = 0.25;
/** how lit a clocked light is drawn at t, 0..1 */
export function clockGlow(c: LightClock, t: number): number {
  const into = cyclePos(t, c.offset, c.period) - c.from;
  if (into < 0 || into >= c.len) return 0;
  return Math.min(1, into / CLOCK_RAMP, (c.len - into) / CLOCK_RAMP);
}
/** a spore zone's puff, as a clock: it glows over its warning and its cloud (zoneState's warn and active phases, cycle3's order) */
export const sporeClock = (z: Pick<Zone, 'period' | 'warn' | 'active' | 'offset'>): LightClock => ({ period: z.period, from: z.period - z.warn - z.active, len: z.warn + z.active, offset: z.offset });

export type ZoneKind = 'spore' | 'wind' | 'geyser' | 'bolt' | 'web' | 'tide' | 'dark' | 'crumble' | 'moon';

export interface Zone {
  kind: ZoneKind;
  /** a wind lane drawn without its direction arrow (the glide-in's lane, engine.ts startArrive: World 4's teaching mark for a gust lane
   *  would read as an instruction on an arrival, the lead 12-21) */
  arrow?: false;
  /** the box, in world px */
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  /** the ground (or stone top) the mushrooms stand on, for drawing */
  baseY: number;
  /** wind: +1 blows to the right, -1 to the left. Spores ignore it (they drift a little with it) */
  dir: 1 | -1;
  /** seconds for one whole cycle */
  period: number;
  /** the warning before it wakes (mushrooms swell / the gust starts to whistle) */
  warn: number;
  /** how long it is active */
  active: number;
  /** seconds into the cycle at game time 0 (staggers neighbouring zones) */
  offset: number;
  /** wind: px per second it pushes a player in the air (half that on the ground) */
  force: number;
  /** x positions of the mushrooms that puff the cloud (spores) */
  emit?: number[];
  /**
   * darkness: the fireflies and lanterns that light the way (world px). World 3's glowworms are `sleep`ing lights: dark until Pokey stands
   * still near them for a moment (GLOW_STILL), then they wake one after another and stay lit (engine.ts). `id` names one for its threads.
   */
  lights?: Array<{ x: number; y: number; r: number; sleep?: boolean; id?: number; clock?: LightClock }>;
  /**
   * darkness: the glowworms' dark (World 3: gen2/dark.ts glowZone, protoStage.ts glowDark and roomDark, kitStage.ts's light room), the
   * grotto's own air: a flag or an animal may stand in it (keepsClear). The KIND, set where the dark is made, never read from its lights:
   * the lay wakes the cave mouth's and run-offs' glowworms (dark.ts), and a glowworm dark with none asleep is still a glowworm dark.
   */
  glow?: true;
  /** [ENG-W6LIGHTS] darkness: a night a piece deepens and lights as he plays (fireflies.ts), never the full dark (NIGHT.top): what is lit in it is that
   *  piece's own check's business, not the full dark's rule of a light on every gap (levelCheck.ts) */
  night?: true;
  /**
   * a glowworm dark's SKY (glowSky.ts; 3-1.md beat 9): one light set with its own wide reach, woken ALL at once by a stop on its named lip,
   * with a camera pull-out. Set where the dark is laid (gen2/dark.ts skyLip), never read from its lights
   */
  sky?: import('./glowSky.ts').GlowSky;
  /**
   * the puzzle kit's wind shutter (puzzleKit.ts 'shutter', World 4) has this gust lane shut: it is calm, whatever its rhythm says, until
   * the shutter opens again (the kit sets it each frame)
   */
  shut?: boolean;
  /** a 'moon' zone (3-4, ENG-MOON; moon.ts): the moving beam on its clock, each setting's band and droop; the moonflower steps in its box
   *  open and close by it. World px, as the lights are (the pipeline moves and mirrors it with the zone) */
  moon?: import('./moon.ts').MoonDef;
  /** webs: a web bridge strung over a gap (painted as the silk bridge, zoneArt.ts), not a patch on the ground */
  bridge?: boolean;
}

export type ZonePhase = 'idle' | 'warn' | 'active';

export interface ZoneState {
  phase: ZonePhase;
  /** how far through the current phase, 0..1 */
  u: number;
  /** 0..1: how hard it is acting right now (ramps in and out so a cloud or gust never snaps on) */
  strength: number;
  /** seconds until the zone is next active (0 if it is active now) */
  untilActive: number;
}

/** the ramp at either end of the active phase */
export const ZONE_RAMP = 0.35;

export const idleTime = (z: Pick<Zone, 'period' | 'warn' | 'active'>) => z.period - z.warn - z.active;

/** World 3: how long Pokey must stand still for the glowworms near him to wake (s) */
export const GLOW_STILL = 0.7;

/**
 * A sleeping glowworm in the dark is a faint, small glint (radius px and strength of its hole in the veil): something is up there, but
 * the layout stays dark until he stands still, so the reveal on waking is the reward. 3-1's first look (TAIL-31-a 02-T-rim-dark): a 42 px
 * hole at full strength half-showed every shelf before he stopped.
 */
export const GLOW_ASLEEP_R = 12;
export const GLOW_ASLEEP_A = 0.42;
/** the radius of a glowworm's hole in the dark at wakefulness u (0 asleep .. 1 awake); its whole light `r` once awake */
export function glowHoleR(r: number, u: number): number {
  return u > 0.01 ? r * (0.35 + 0.65 * u) : GLOW_ASLEEP_R;
}
/** the strength of that hole at wakefulness u */
export function glowHoleA(u: number): number {
  return u > 0.01 ? 0.97 : GLOW_ASLEEP_A;
}
/**
 * World 3: sleeping glowworms this far ahead of him (and a little behind) wake when he stands still, the far ones a moment later; and only
 * this far UP and DOWN from his feet (ENG-DARK, 3-1.md: read by x alone, a stop at a shaft's rim woke a light 3000 px below and the whole
 * shaft with it; bounded, a stop wakes the landing under the rim, the next one waits for the next stop)
 */
export const GLOW_REACH = { back: 260, ahead: 1050, up: 240, down: 420, speed: 900, fade: 0.6 } as const;

/**
 * does a stop at (`x`, his feet `feet`), facing `facing`, reach this sleeping light? Ahead is the way he faces (a way down runs both ways
 * storey by storey); the engine's wake, the dark brick's verdict and the bots' wait all read this one test
 */
export function glowReaches(l: { x: number; y: number }, x: number, feet: number, facing: number = 1): boolean {
  const ahead = (l.x - x) * (facing < 0 ? -1 : 1);
  return ahead >= -GLOW_REACH.back && ahead <= GLOW_REACH.ahead && l.y >= feet - GLOW_REACH.up && l.y <= feet + GLOW_REACH.down;
}

/**
 * may nothing stand inside this zone (a flag, an animal: pipeline flagInZone / foeInZone, levelCheck)? Every zone but the glowworms' dark:
 * that is a grotto's own air, not a hazard (its lights sleep until he stops; ENG-DARK, the lead's ruling A pending): 3-1's flags and 3-2's
 * prowlers stand in it. The fireflies' dark (Worlds 6 and 8) keeps the rule, unchanged.
 */
/** how far over his feet a light's ring is measured to (px): his middle, hanging or standing (rope.ts HANG_PICK) */
export const LIT_MID = 50;
/**
 * Is he inside a LIT light's ring now ('lit = seen', 3-2.md NEW 1; the seam ENG-PROWL left, predators/core.ts upOf)? A dark zone's light
 * is lit while its clock's window is open (clockLitAt), once it has woken (`woke`: the engine's glowWake; a sleeping glowworm), or always
 * (a light with neither: a root's fixed glowworm patch, the cave mouth's). Its ring is `r` round it, measured to his middle. A moon zone's
 * beam (3-4, moon.ts) lights him while its band on the setting played (`setting`) covers his middle (bandCovers: the same test that opens
 * its flowers). Allocates nothing
 */
export function litRing(zones: readonly Zone[] | undefined, x: number, feet: number, t: number, woke: (id: number) => number | undefined, setting: 'normal' | 'easy'): boolean {
  if (!zones) return false;
  const y = feet - LIT_MID;
  for (const z of zones) {
    if (z.kind === 'moon' && z.moon) {
      if (bandCovers(z.moon.band[setting], x, y, t)) return true;
      continue;
    }
    if (z.kind !== 'dark' || !z.lights) continue;
    for (const l of z.lights) {
      const dx = x - l.x, dy = y - l.y;
      if (dx * dx + dy * dy > l.r * l.r) continue;
      const at = l.clock ? clockLitAt(l.clock, t) : l.sleep ? (l.id === undefined ? undefined : woke(l.id)) : -Infinity;
      if (at !== undefined && t >= at) return true;
    }
  }
  return false;
}

/** a zone nothing may stand inside (levelCheck, gen2's flag and animal placers): all but the glowworms' dark (`glow`, by its kind) */
export const keepsClear = (z: Pick<Zone, 'kind' | 'glow'>) => !(z.kind === 'dark' && z.glow);

/** webs, darkness and crumbling ruins never change: they are simply on */
export const isStatic = (z: Pick<Zone, 'kind'>) => z.kind === 'web' || z.kind === 'dark' || z.kind === 'crumble' || z.kind === 'moon';

export function zoneState(z: Zone, t: number): ZoneState {
  if (z.shut) return { phase: 'idle', u: 0, strength: 0, untilActive: Infinity };
  if (isStatic(z)) return { phase: 'active', u: 0, strength: 1, untilActive: 0 };
  const idle = idleTime(z);
  // the one clock (clock.ts): idle, the warning, then active for the rest of the cycle
  const k = cycle3(t, z.offset, z.period, idle, z.warn);
  if (k.i === 0) return { phase: 'idle', u: k.c / idle, strength: 0, untilActive: z.period - z.active - k.c };
  if (k.i === 1) return { phase: 'warn', u: k.s / z.warn, strength: 0, untilActive: idle + z.warn - k.c };
  const a = k.s;
  const r = Math.min(ZONE_RAMP, z.active / 3);
  const ramp = Math.min(1, a / r, (z.active - a) / r);
  return { phase: 'active', u: a / z.active, strength: Math.max(0, ramp), untilActive: 0 };
}

/** a zone acts on the player at this point: this far over his feet (px; engine.ts reads spores, wind and drag there, and the level
 *  check asks a gust lane's box to hold that point all through his jump, levelCheck.ts) */
export const ZONE_BODY_UP = 30;

/** is the point inside the zone's box? */
export const inZone = (z: Zone, x: number, y: number) => x >= z.x0 && x <= z.x1 && y >= z.top && y <= z.bottom;

/** every zone of one kind that holds the point */
export function zonesAt(zones: readonly Zone[] | undefined, kind: ZoneKind, x: number, y: number): Zone[] {
  if (!zones) return [];
  const out: Zone[] = [];
  for (const z of zones) if (z.kind === kind && inZone(z, x, y)) out.push(z);
  return out;
}

/** the strongest effect of this kind on the point right now, 0..1 (and the zone that causes it) */
export function zoneEffect(zones: readonly Zone[] | undefined, kind: ZoneKind, x: number, y: number, t: number): { strength: number; zone: Zone | null } {
  let best = 0;
  let zone: Zone | null = null;
  for (const z of zonesAt(zones, kind, x, y)) {
    const s = zoneState(z, t).strength;
    if (s > best) { best = s; zone = z; }
  }
  return { strength: best, zone };
}

// ---------------------------------------------------------------------------
// Columns (Worlds 9 and 10)
// ---------------------------------------------------------------------------

/** geysers and bolts hurt: a zone of these kinds burns whoever is inside it while it is firing */
export const isDamaging = (z: Pick<Zone, 'kind'>) => z.kind === 'geyser' || z.kind === 'bolt';

/** a column is dangerous once it is at least this far into its burst (so the first instant of the ramp is a grace) */
export const COLUMN_HOT = 0.5;

/** the firing damaging zone that overlaps the box, if any */
export function columnHit(zones: readonly Zone[] | undefined, x: number, y: number, w: number, h: number, t: number): Zone | null {
  if (!zones) return null;
  for (const z of zones) {
    if (!isDamaging(z) || x + w < z.x0 || x > z.x1 || y + h < z.top || y > z.bottom) continue;
    if (zoneState(z, t).strength >= COLUMN_HOT) return z;
  }
  return null;
}

/**
 * Hot air over a vent (World 9, Matt's "hot-air lift from vents"): with the leaf open over a vent, Pokey rises on the warm air. It
 * lifts him anywhere above the column up to VENT_LIFT_H over its top, and inside the column too while it is not erupting (while it
 * erupts, the column itself burns as before). The level check never counts on it, so it is a gift, never a must.
 */
export const VENT_LIFT_H = 340;
export function ventLift(zones: readonly Zone[] | undefined, x: number, y: number, t: number): boolean {
  if (!zones) return false;
  for (const z of zones) {
    if (z.kind !== 'geyser' || x < z.x0 || x > z.x1 || y < z.top - VENT_LIFT_H || y > z.bottom) continue;
    if (y < z.top || zoneState(z, t).phase !== 'active') return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Drowsiness (World 3)
// ---------------------------------------------------------------------------

/** a player in the thick of a cloud runs at this fraction of full speed... */
export const DROWSY_SPEED = 0.5;
/**
 * ...and launches at this fraction of a jump's speed. Height goes with the square of that (0.95 gives 90% of the rise), so a jump inside a
 * cloud still reaches every platform the generator calls safe (SAFE.rise1 is 82% of a full jump); it is the cloud's slowing that costs time.
 */
export const DROWSY_JUMP = 0.95;
/** the drowsiness ends the moment the cloud does: nothing lingers, so a cloud that has cleared is a cloud that is gone */
export const DROWSY_LINGER = 0;
/** below this much cloud there is no effect at all (the thin edge of a puff is just a sight, not a spell) */
export const DROWSY_MIN = 0.15;

/** how drowsy a point in the cloud is, 0..1: follows the cloud's own thickness, so it comes on and goes off with what you see */
export const drowsyLevel = (strength: number) => (strength > DROWSY_MIN ? Math.min(1, strength) : 0);
/** the run speed share at this drowsiness (1 when awake) */
export const drowsySpeed = (level: number) => 1 - (1 - DROWSY_SPEED) * level;
/** the jump speed share at this drowsiness (1 when awake) */
export const drowsyJump = (level: number) => 1 - (1 - DROWSY_JUMP) * level;
/**
 * The spell a spore cloud is clear and he is fully awake again, counted from the moment the cloud has gone and the lingering sleep has
 * worn off to the moment the next one wakes. A crossing starts and ends inside it, and a jump that starts awake stays full strength
 * to the landing (engine: flightClear), so every cloud can be crossed on its beat. No cloud may leave less than this.
 */
export const SPORE_CLEAR_MIN = 3.0;
export const sporeClearTime = (z: Pick<Zone, 'period' | 'active'>) => z.period - z.active - DROWSY_LINGER;

// ---------------------------------------------------------------------------
// Wind (World 4)
// ---------------------------------------------------------------------------

/** the share of a gust's push that reaches a player standing on the ground */
export const WIND_GROUND_SHARE = 0.4;

/** the sideways velocity the wind adds to a player this frame */
export function windPush(zones: readonly Zone[] | undefined, x: number, y: number, t: number, grounded: boolean): number {
  const { strength, zone } = zoneEffect(zones, 'wind', x, y, t);
  let push = zone ? zone.dir * zone.force * strength * (grounded ? WIND_GROUND_SHARE : 1) : 0;
  // the rising tide sweeps whoever is in the mudflat toward the bank they came from, grounded or not
  const tide = zoneEffect(zones, 'tide', x, y, t);
  if (tide.zone) push += tide.zone.dir * tide.zone.force * tide.strength;
  return push;
}

// ---------------------------------------------------------------------------
// Drag (Worlds 5 and 6): sticky webs and the mudflat slow you down
// ---------------------------------------------------------------------------

export const WEB_SPEED = 0.4;
export const WEB_JUMP = 0.85;
/** the mudflat: a little slow at low tide, much slower once the water is up */
export const TIDE_SPEED = { low: 0.78, rising: 0.72, high: 0.5 } as const;

/** what the zones under the player do to their run speed and jump, 1 = nothing */
export function zoneDrag(zones: readonly Zone[] | undefined, x: number, y: number, t: number): { speed: number; jump: number } {
  let speed = 1;
  let jump = 1;
  if (!zones) return { speed, jump };
  for (const z of zones) {
    if (!inZone(z, x, y)) continue;
    if (z.kind === 'web') { speed *= WEB_SPEED; jump *= WEB_JUMP; }
    else if (z.kind === 'tide') {
      const ph = zoneState(z, t).phase;
      speed *= ph === 'idle' ? TIDE_SPEED.low : ph === 'warn' ? TIDE_SPEED.rising : TIDE_SPEED.high;
    }
  }
  return { speed, jump };
}

// ---------------------------------------------------------------------------
// Crumbling tiles (World 7)
// ---------------------------------------------------------------------------

/** seconds a crumbling ruin tile holds after it is first stepped on, by stage: the early ones are generous */
export function crumbleTime(mini: number): number {
  return Math.round((0.85 - 0.03 * (Math.max(1, Math.min(9, mini)) - 1)) * 100) / 100;
}
/** one tile's width and the most tiles in a row before a solid slab to rest on */
export const CRUMBLE_TILE_W = 110;
export const CRUMBLE_RUN_MAX = 4;
/** the tiles of a staircase run step up and down by this much */
export const CRUMBLE_STEP = 40;

// ---------------------------------------------------------------------------
// What each stage teaches
// ---------------------------------------------------------------------------

/** the shape of one piece of a zone stage */
export type ZoneShape = 'meadow' | 'gap' | 'stones' | 'columns' | 'patch' | 'web' | 'trough' | 'ruins' | 'dark';

export interface ZonePiece {
  kind: ZoneKind;
  shape: ZoneShape;
  /** stones / columns: how many */
  count: number;
  /** wind only: +1 pushes the way you run (helps a jump), -1 against you (shortens it) */
  dir: 1 | -1;
  period: number;
  warn: number;
  active: number;
  force: number;
  /** webs, tides and darkness: how long the zone is, px */
  len: number;
}

/** World 3's spore beat (3-1's numbers: a puff every 6.4 s, a 1 s warning, 2.2 s of cloud): the old generator's recipes and gen2's
 *  spore zone (gen2/types.ts SectionZone 'spore') read it */
export const SPORE = { period: 6.4, warn: 1.0, active: 2.2 } as const;
/** a spore cloud's box over the ground its mushroom stands on (px; the hand build's, protoStage.ts sporeZone) */
export const SPORE_BOX = { up: 220, down: 40 } as const;
const spore = (shape: ZoneShape, count = 0, period: number = SPORE.period, active: number = SPORE.active): ZonePiece => ({
  kind: 'spore', shape, count, dir: 1, period, warn: SPORE.warn, active, force: 0, len: 0,
});
/** `idle` is the quiet spell between gusts: later stages shorten it a little, but never below two seconds */
const gust = (shape: ZoneShape, dir: 1 | -1, force = 120, idle = 2.8, active = 2.2): ZonePiece => ({
  kind: 'wind', shape, count: 0, dir, period: idle + 1.1 + active, warn: 1.1, active, force, len: 0,
});

const column = (kind: 'geyser' | 'bolt', shape: ZoneShape, count: number, idle: number, active: number, warn = 1.2): ZonePiece => ({
  kind, shape, count, dir: 1, period: idle + warn + active, warn, active, force: 0, len: 0,
});

/**
 * World 3, stage by stage (stage 1 first). One idea at a time: first a cloud on open ground that just slows you (nothing to lose), then a
 * cloud over a gap with a long quiet spell, then stepping stones that each have a cloud of their own on a different beat.
 */
export function sporeRecipes(mini: number): ZonePiece[] {
  const table: ZonePiece[][] = [
    [spore('meadow')],
    [spore('gap', 0, 7.2, 2.0)],
    [spore('gap', 0, 7.0, 2.2), spore('meadow')],
    [spore('stones', 2, 7.0, 2.0), spore('gap', 0, 6.6, 2.2)],
    [spore('stones', 3, 7.0, 2.2), spore('gap', 0, 6.4, 2.4)],
    [spore('gap', 0, 6.4, 2.4), spore('stones', 3, 6.8, 2.4)],
    [spore('stones', 3, 6.6, 2.4), spore('gap', 0, 6.2, 2.5), spore('stones', 4, 6.6, 2.4)],
    [spore('gap', 0, 6.2, 2.5), spore('stones', 4, 6.4, 2.5), spore('gap', 0, 6.4, 2.6)],
    [spore('stones', 4, 6.4, 2.5), spore('gap', 0, 6.4, 2.6), spore('stones', 4, 6.4, 2.6)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

/**
 * World 4: a gust on open ground that shoves you along (a tailwind, harmless), then gusts over a small gap that carry you across, then
 * headwinds that shorten the jump so the double jump matters, then both on one stage.
 */
export function windRecipes(mini: number): ZonePiece[] {
  const table: ZonePiece[][] = [
    [gust('meadow', 1)],
    [gust('gap', 1, 110)],
    [gust('gap', 1, 120), gust('meadow', -1, 110)],
    [gust('gap', -1, 110), gust('gap', 1, 125)],
    [gust('gap', -1, 120, 2.6, 2.2), gust('gap', 1, 130)],
    [gust('gap', 1, 135), gust('gap', -1, 125, 2.4, 2.3), gust('meadow', -1, 130)],
    [gust('gap', -1, 130, 2.4, 2.3), gust('gap', 1, 140), gust('gap', -1, 130, 2.2, 2.4)],
    [gust('gap', 1, 140), gust('gap', -1, 135, 2.2, 2.4), gust('gap', -1, 140, 2.1, 2.4), gust('meadow', 1, 140)],
    [gust('gap', -1, 140, 2.1, 2.5), gust('gap', 1, 150, 2.2, 2.4), gust('gap', -1, 140, 2.1, 2.5), gust('gap', 1, 150, 2.2, 2.4)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

/**
 * World 9: vents on open ground. One vent you can watch, then rows of them on staggered beats with a safe pocket between each, then vents
 * on both sides of a gap. The quiet spell shrinks a little as the world goes on but never below two seconds.
 */
export function geyserRecipes(mini: number): ZonePiece[] {
  const g = (shape: ZoneShape, n: number, idle: number, active = 0.9) => column('geyser', shape, n, idle, active, 1.3);
  const table: ZonePiece[][] = [
    [g('columns', 1, 3.0)],
    [g('columns', 2, 3.0)],
    [g('columns', 2, 2.8), g('gap', 2, 2.8)],
    [g('columns', 3, 2.6)],
    [g('gap', 2, 2.6), g('columns', 3, 2.5)],
    [g('columns', 3, 2.4), g('gap', 2, 2.4)],
    [g('columns', 3, 2.3), g('gap', 2, 2.3), g('columns', 2, 2.3)],
    [g('columns', 4, 2.2, 1.0), g('gap', 2, 2.2, 1.0), g('columns', 3, 2.2, 1.0)],
    [g('columns', 4, 2.1, 1.0), g('gap', 2, 2.1, 1.0), g('columns', 4, 2.1, 1.0)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

/** World 10: the same idea, but the strike is fast: a longer warning and a very short bolt */
export function boltRecipes(mini: number): ZonePiece[] {
  const b = (shape: ZoneShape, n: number, idle: number) => column('bolt', shape, n, idle, 0.4, 1.2);
  const table: ZonePiece[][] = [
    [b('columns', 1, 3.0)],
    [b('columns', 2, 3.0)],
    [b('columns', 2, 2.8), b('gap', 2, 2.8)],
    [b('columns', 3, 2.6)],
    [b('gap', 2, 2.6), b('columns', 3, 2.5)],
    [b('columns', 3, 2.4), b('gap', 2, 2.4)],
    [b('columns', 3, 2.3), b('gap', 2, 2.3), b('columns', 2, 2.3)],
    [b('columns', 4, 2.2), b('gap', 2, 2.2), b('columns', 3, 2.2)],
    [b('columns', 4, 2.1), b('gap', 2, 2.1), b('columns', 4, 2.1)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

const still = (kind: 'web' | 'dark', shape: ZoneShape, len: number, count = 0): ZonePiece => ({
  kind, shape, count, dir: 1, period: 1, warn: 0, active: 1, force: 0, len,
});

/**
 * World 5: webs. First a small patch with a branch to hop over it, then web bridges across gaps too wide to jump (you have to
 * walk them, slowly), then long mixed runs.
 */
export function webRecipes(mini: number): ZonePiece[] {
  const patch = (len: number) => still('web', 'patch', len);
  const bridge = (len: number) => still('web', 'web', len);
  const table: ZonePiece[][] = [
    [patch(150)],
    [patch(200)],
    [bridge(220)],
    [patch(220), bridge(260)],
    [bridge(300), patch(240)],
    [bridge(320), bridge(280), patch(200)],
    [patch(260), bridge(340), bridge(300)],
    [bridge(360), bridge(320), patch(240)],
    [bridge(380), patch(280), bridge(360), bridge(320)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

/** the tide's beat: a long low spell to cross in, then a rise you can see coming, then high water */
const tide = (len: number, low: number, active = 2.2, warn = 1.8): ZonePiece => ({
  kind: 'tide', shape: 'trough', count: 0, dir: -1, period: low + warn + active, warn, active, force: 190, len,
});

/** World 6: one short mudflat, then longer ones, then several in a row on different beats */
export function tideRecipes(mini: number): ZonePiece[] {
  const table: ZonePiece[][] = [
    [tide(240, 7.0)],
    [tide(280, 6.8)],
    [tide(300, 6.6), tide(260, 6.6)],
    [tide(320, 6.4), tide(280, 6.2)],
    [tide(340, 6.2), tide(260, 6.0)],
    [tide(360, 6.0), tide(300, 5.8)],
    [tide(380, 5.8), tide(320, 5.6), tide(260, 5.6)],
    [tide(400, 5.6), tide(340, 5.4), tide(300, 5.4)],
    [tide(420, 5.4), tide(360, 5.2), tide(320, 5.2)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

/** the low tide must outlast the walk across the mud, with a second to spare */
export const tideCrossTime = (len: number) => len / (PHYS_RUN * TIDE_SPEED.low * 0.8) + 1.0;
const PHYS_RUN = 285;

/** World 7: runs of crumbling tiles (`count` tiles, with a solid slab to rest on after every few) */
export function ruinRecipes(mini: number): ZonePiece[] {
  const run = (n: number): ZonePiece => ({ kind: 'crumble', shape: 'ruins', count: n, dir: 1, period: 1, warn: 0, active: 1, force: 0, len: 0 });
  const table: number[][] = [[3], [4], [4, 3], [5], [5, 4], [6, 4], [6, 5, 4], [7, 6, 5], [8, 6, 6]];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map(run);
}

/** World 8: dark stretches with a firefly swarm over every gap (`count` gaps) */
export function darkRecipes(mini: number): ZonePiece[] {
  const d = (len: number, gaps: number) => still('dark', 'dark', len, gaps);
  const table: ZonePiece[][] = [
    [d(520, 0)],
    [d(620, 1)],
    [d(700, 1)],
    [d(760, 2)],
    [d(560, 1), d(760, 2)],
    [d(800, 2), d(620, 1)],
    [d(840, 3), d(700, 2)],
    [d(700, 2), d(900, 3), d(700, 2)],
    [d(900, 3), d(760, 2), d(900, 3)],
  ];
  return table[Math.max(0, Math.min(table.length - 1, mini - 1))].map((p) => ({ ...p }));
}

/** the pieces of a zone world stage (empty for other worlds) */
export function zoneRecipes(world: number, mini: number): ZonePiece[] {
  if (world === 3) return sporeRecipes(mini);
  if (world === 4) return windRecipes(mini);
  if (world === 5) return webRecipes(mini);
  if (world === 6) return tideRecipes(mini);
  if (world === 7) return ruinRecipes(mini);
  if (world === 8) return darkRecipes(mini);
  if (world === 9) return geyserRecipes(mini);
  if (world === 10) return boltRecipes(mini);
  return [];
}

/** how much extra ground a piece needs (px), so the stage can be made as much longer */
export function pieceWidth(p: ZonePiece): number {
  if (p.shape === 'meadow') return 520;
  if (p.shape === 'patch') return 560 + p.len;
  if (p.shape === 'web') return 520 + p.len;
  if (p.shape === 'trough') return 520 + p.len;
  if (p.shape === 'ruins') return 520 + p.count * (CRUMBLE_TILE_W + 16);
  if (p.shape === 'dark') return 520 + p.len;
  if (p.shape === 'gap') return p.kind === 'geyser' || p.kind === 'bolt' ? 900 : 700;
  if (p.shape === 'columns') return 330 + p.count * 210;
  return 220 + p.count * 230;
}
