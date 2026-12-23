/**
 * w5Pads — 5-4's musical web (ENG-W5E): the LEAF PADS that open in a tune, the SILK LINE that lets go, the FAR BELL, and the SPIDER WHO
 * BOWS. "The leaves pop open in a tune. Learn the tune and walk across the sky."
 *
 * The rules are pure (this file's top half: a row in, its state and what it shows out), and `W5Pads` runs them for one stage: W5Play owns
 * one, hands it each frame, and asks it to draw (w5PadsLook.ts). Laid by data (direct/lay.ts Beat.pads, .silkLines, .bow; padFaults and
 * silkFaults throw on a bad row). Nothing here ever costs a heart: a fall costs what a fall costs.
 *
 * THE FAIR WALK (padFaults proves it for every row, both settings): a walker who sets off at the very LAST moment before a pad begins to
 * fold, and takes PADS.react on every pad, still leaves every pad before it shuts and lands on every next one before it is gone. It holds because
 * the pads open in the tune's order but always FOLD in walking order, one step apart.
 *
 * ROOMS (5-9): every row's state comes from one maker (newPads, newSilk, newBow), counts its own clock from 0, and `restartRoom` puts the
 * rows inside a box back to it.
 */
import { PHYS, SWING, TIMED } from './physics.ts';
import type { HumCue } from './humMusic.ts';
import type { LessonPlace } from './dotGuide.ts';
import type { Platform, PlayerState as Player, Vine } from './types.ts';
import { inSight, onHisLevel } from './w5Sight.ts';

// ───────────────────────────── the leaf pads ─────────────────────────────

export const PADS = {
  /** a pad: how wide he can stand on, and how thick its floor is (a thin floor: he comes up through it) */
  w: 96, h: 16,
  /** a bud swells this long before its leaf opens (s) */
  bud: 0.6,
  /** from one note of the tune to the next (s) */
  step: 1.35,
  /** an open leaf holds still this long, then folds this long, still a floor until it is shut (s); on Easy the two together last twice as long */
  still: 1.2, fold: 1.4,
  /** all shut, this long, before the first bud of the next round (s) */
  rest: 0.2,
  /** a rung group's leaves all hold this much longer: a calm walk from the line to the lip (s) */
  ring: 1.2,
  /** swung onto from a liana: the first leaf folds this much slower, and the rest wait as long (its flight is longer than a hop) */
  swing: 0.4,
  /** what the slowest walker takes on a pad before he hops on (s): over the slowest bot tier's reaction and thumb (w5Pads.test.ts) */
  react: 0.64,
  /** a calm walk (px/s), from the bell line to the lip */
  calm: 200,
  /** pads a group, and notes a tune, at most */
  most: 6, notes: 5,
  /** from one pad's middle to the next: across, and up or down (px) */
  dx: [88, 176], dy: 64,
  /** from the bark's lip to the near edge of the pad beside it, at most (px) */
  lip: 90,
  /** the widest a group may be, him on the bark at its lip included, to be watched whole on an upright phone (px: cameraFollow.ts
   *  PORTRAIT_VIEW_W 440 opened bossCamera.ts GIANT_FRAME.max 1.65 times, less its pads; w5Pads.test.ts holds it to them) */
  view: 638,
  /** upright, the lowest leaf stands this far down the view: the web over him has the screen, not the drop under it */
  foot: 0.71,
  /** he comes this near the group's first pad: its tune begins, at its first note; this far off it goes to sleep again (px) */
  near: 620, far: 1500,
  /** a flag at most this far before a group with no floor under it (px) */
  flag: 900,
  /** the ladder a pad's note `n` climbs, 0 to 9: the five notes of the scale (humTune.ts steps) that sound sweet in any order and any two
   *  together, so a clumsy crossing, or a double landing, is still pretty: never a wrong note */
  ladder: [0, 1, 2, 4, 5, 7, 8, 9, 11, 12],
  /** a note played shows on the web: a ripple runs out along it for this long (s): the tune is read whole with the sound off */
  ringOut: 0.7,
  /** he still stands on a leaf with his middle this far past its edge (px: half his body, and a little; padsRow.test.ts) */
  edge: 26,
  /** a leaf gives under him as he lands, and comes back (px, s): drawn only, his body and the floor never move */
  dip: 9, dipFor: 0.34,
  /** the web hums the tune back when he has crossed: from one note to the next (s) */
  hum: 0.21,
} as const;

/** one leaf pad, as a row says it: its middle, its top, its note (0 to 9 up the web's five-note ladder, 0 the home note), and whether it opens together with the one before */
export interface PadAt { x: number; y: number; n?: number; with?: true }
/** a row: the pads in the order he WALKS them. `echo`: another group's tune the other way round (same pads, same notes, the far one opens
 *  first). `ring`: shut and silent until its silk line is pulled, then so many rounds (1), then asleep again */
export interface PadRow { id: string; at: PadAt[]; echo?: string; ring?: { line: string; rounds?: number }; /** its round starts as he comes this near its first pad (px, 160 to PADS.near; default PADS.near): near enough that the first leaf opens as he reaches the lip, and he may go at once (5-8, the lead 12-22: never 15 s of standing) */ wake?: number }

/** a group as laid: every note filled in, the beat each pad opens on, the way across, its lips, and its platforms' ids */
export interface PadGroup {
  id: string;
  pads: Array<{ x: number; y: number; n: number; beat: number; plat: number }>;
  dir: -1 | 1;
  /** how he comes to the first pad and leaves the last: from bark (the lip's x and its floor), or by a liana (its x, and its swing's seconds by setting) */
  from: PadEnd;
  to: PadEnd;
  ring?: { line: string; rounds: number };
  /** PadRow.wake */
  wake?: number;
}
export type PadEnd = { by: 'bark'; x: number; y: number } | { by: 'liana'; x: number; y: number };
/** a liana's swing there and back (s): physics.ts TIMED.period on Normal and Easy (setTimedSwing), kept here by setting: a group's times never
 *  depend on which setting was played last (w5Pads.test.ts holds them to TIMED) */
export const SWING_S = { normal: 2.85, easy: 3.3 } as const;

/** when each pad opens, begins to fold and is shut (s from the round's start), and how long a round is */
export interface PadTimes { open: number[]; fold: number[]; shut: number[]; round: number }

/** a group's times (see THE FAIR WALK): opening on the tune's beats, folding in walking order */
export function padTimes(g: Pick<PadGroup, 'pads' | 'from' | 'to' | 'ring'>, easy: boolean): PadTimes {
  const S = PADS.step, n = g.pads.length;
  const open = g.pads.map((p) => PADS.bud + p.beat * S);
  // (the first pad folds late enough that every pad is open by its turn; twice as long on Easy)
  const swing = easy ? SWING_S.easy : SWING_S.normal;
  let first = Math.max(...open.map((o, k) => o - k * S)) + PADS.still;
  if (easy) first += PADS.still + PADS.fold;
  if (g.ring) first += PADS.ring;
  // (swung onto: a whole swing of the liana fits in the first leaf's stillness, so every round has a let-go that lands)
  if (g.from.by === 'liana') first += swing;
  const slow = g.from.by === 'liana' ? PADS.swing : 0;
  const fold = open.map((_o, k) => first + k * S + (k ? slow : 0) + (k === n - 1 && g.to.by === 'liana' ? swing : 0));
  const shut = fold.map((f, k) => f + PADS.fold + (k ? 0 : slow));
  return { open, fold, shut, round: Math.max(...shut) + PADS.rest };
}

export type PadPhase = 'shut' | 'bud' | 'open' | 'fold';
/** what pad k shows `t` s into its round, and how far through that it is (0..1) */
export function padAt(T: PadTimes, k: number, t: number): { phase: PadPhase; u: number } {
  if (t < T.open[k] - PADS.bud || t >= T.shut[k]) return { phase: 'shut', u: 0 };
  if (t < T.open[k]) return { phase: 'bud', u: (t - T.open[k] + PADS.bud) / PADS.bud };
  if (t < T.fold[k]) return { phase: 'open', u: (t - T.open[k]) / (T.fold[k] - T.open[k]) };
  return { phase: 'fold', u: (t - T.fold[k]) / (T.shut[k] - T.fold[k]) };
}
/** is it a floor? open or folding, never a bud */
export const padFloor = (ph: PadPhase): boolean => ph === 'open' || ph === 'fold';

/** a group's state: awake and how far into its round, the rounds left (a rung group), the pads he has trodden this crossing, and the hum back */
export interface PadState { on: boolean; t: number; left: number; trod: number; sang: number; heard: boolean; /** seconds since each pad's note last played (its ripple on the web) */ rang: number[]; /** seconds since he landed on a leaf */ landed: number }
export const newPads = (g?: PadGroup): PadState => ({ on: false, t: 0, left: 0, trod: -1, sang: -1, heard: false, rang: (g?.pads ?? []).map(() => 9), landed: 9 });

/** one frame of a group's clock. `near`/`far`: he is near enough to wake it, or gone so far it sleeps; `rung`: its line let him go this
 *  frame. Out: the pads that opened this frame (their notes), and whether its last note has now been played */
export function stepPads(g: PadGroup, T: PadTimes, s: PadState, h: { near: boolean; far: boolean; rung: boolean }, dt: number): { opened: number[]; played: boolean } {
  const out = { opened: [] as number[], played: false };
  if (h.rung) {
    // (rung while it plays: the round goes on to its end, and as many again after it: never a cut)
    if (s.on) s.left = 1 + (g.ring?.rounds ?? 1);
    else Object.assign(s, { on: true, t: 0, left: g.ring?.rounds ?? 1 });
  } else if (!g.ring && !s.on && h.near) Object.assign(s, { on: true, t: 0 });
  if (!g.ring && s.on && h.far) Object.assign(s, newPads(g));
  if (!s.on) return out;
  const was = s.t;
  s.t += dt;
  T.open.forEach((o, k) => { if (was < o && s.t >= o) out.opened.push(k); });
  const told = Math.max(...T.open) + 0.5;
  if (was < told && s.t >= told) out.played = true;
  if (s.t >= T.round) {
    if (g.ring && --s.left <= 0) Object.assign(s, { on: false, t: 0, left: 0 });
    else s.t -= T.round;
  }
  return out;
}

// ───────────────────────────── the fair walk ─────────────────────────────

/** his hop's height (px) and the time up (s): a full hop, physics.ts */
const HOP = (PHYS.jumpV * PHYS.jumpV) / (2 * PHYS.gravUp), RISE = PHYS.jumpV / PHYS.gravUp;
/** the run lost getting up to speed from a stand in the air (px) */
const LAG = (PHYS.maxRun * PHYS.maxRun) / (2 * PHYS.airAcc);
/** a hop from the middle of one floor onto the next: `far` px from middle to its near edge and a foot's room in, `up` px higher. The
 *  seconds from setting off to landing (any walk to the lip first included), or null where a hop does not reach */
export function hopTime(far: number, up: number, room: number): number | null {
  if (up > HOP - 20) return null;
  const air = RISE + Math.sqrt((2 * (HOP - up)) / PHYS.gravDown);
  const walk = Math.max(0, far + 20 - (PHYS.maxRun * air - LAG));
  return walk > room ? null : air + walk / PADS.calm;
}

/**
 * THE SHUT WEB CANNOT BE FLOWN OVER (DIRECT-54, 12-22: a double jump and the held leaf crossed 5-4's songs with every pad shut). The widest gap
 * the ENGINE carries him across from a full run, the second jump at the best moment and the leaf held all the way, by how much higher
 * the far bark is (px). Flown, never reckoned: tools/engine/skipflight.ts; padsRow.test.ts flies it again and holds these numbers to it.
 */
export const SKIP = {
  rise: [-200, -160, -120, -80, -40, 0, 40, 80, 120, 160, 200, 210, 214, 218, 240],
  normal: [1042, 988, 895, 803, 721, 629, 545, 453, 369, 279, 0, 0, 0, 0, 0],
  easy: [1079, 1034, 951, 868, 776, 693, 601, 518, 426, 334, 251, 214, 177, 0, 0],
  /** to spare over it (px); and this high he never gets, at any distance */
  spare: 12, never: 218,
} as const;
/** the widest gap he can fly to a bark `rise` px higher, either setting (between two rows of the table, on the line between them) */
export function skipReach(rise: number): number {
  const R = SKIP.rise, at = (i: number) => Math.max(SKIP.normal[i], SKIP.easy[i]);
  if (rise <= R[0]) return at(0);
  const i = R.findIndex((r) => r >= rise);
  if (i < 0) return 0;
  return at(i - 1) + ((at(i) - at(i - 1)) * (rise - R[i - 1])) / (R[i] - R[i - 1]);
}

/** can he, from the edge of one floor, land on another `rise` px higher and `gap` px across (0: over or under it)? With the spare; over the last
 *  height he was ever flown to, never */
const carries = (gap: number, rise: number): boolean => { const x = skipReach(rise); return x > 0 && gap < x + SKIP.spare; };

/** a one-screen room as the pads need it (5-9: w5Rooms.ts RoomRow is one) */
export interface PadRoom { id?: string; x0: number; x1: number; top: number; bottom: number; door: { x: number; floor: number }; out: { x: number; floor: number } }
/** from a silk line he falls straight (engine.ts, letting go: no jump left), and the held leaf carries him this far across for each px down, and
 *  from his grip this far to begin with (px) */
const FROM_SILK = { across: 2.4, grip: 60 } as const;
/**
 * A ROOM IS SHORT (440 px at most), SO ITS WEBS MAY BE FLOWN OVER, BUT NEVER TO ITS DOOR (the lead, 12-22): with every leaf in it shut, the way
 * he could go from its door in, floor to floor and up every vine and line, until nothing more is in reach (the engine's own best flights,
 * SKIP; from high on a vine, a leap from its top; what stands in his way is not counted, so it errs on the side of "he gets there").
 * Out: that way in words where it comes to the door out; null where it never does. Floors, vines, lianas and silk lines only: a steam column,
 * a soft bed's throw or a seat that carries him is not read.
 */
export function shutRoomWay(room: PadRoom, w: { platforms: readonly Platform[]; vines: readonly Vine[]; silk: readonly SilkRow[] }, own: ReadonlySet<number>): string | null {
  type Spot = { x0: number; x1: number; y: number; name: string; kind: 'floor' | 'vine' | 'silk'; top: number };
  const inside = (x: number) => x > room.x0 && x < room.x1;
  const spots: Spot[] = [
    ...w.platforms.filter((q) => !own.has(q.id) && !q.broken && q.x < room.x1 && q.x + q.width > room.x0 && q.y > room.top && q.y <= room.bottom + 10)
      .map((q): Spot => ({ x0: Math.max(q.x, room.x0), x1: Math.min(q.x + q.width, room.x1), y: q.y, name: `the floor at ${q.y}`, kind: 'floor', top: q.y })),
    ...w.vines.filter((v) => !v.slip && !v.off && inside(v.x) && v.bottomY > room.top && v.topY < room.bottom)
      .map((v): Spot => { const a = v.vineType === 'swing_liana' ? TIMED.grabX + Math.sin(TIMED.amp) * (v.bottomY - v.topY) : TIMED.grabX; return { x0: v.x - a, x1: v.x + a, y: v.bottomY + 30, name: `the vine at ${v.x}`, kind: 'vine', top: v.topY }; }),
    ...w.silk.filter((l) => inside(l.x) && l.bottom > room.top && l.top < room.bottom)
      .map((l): Spot => ({ x0: l.x - SILK.grab, x1: l.x + SILK.grab, y: l.bottom + 30, name: `the silk line at ${l.x}`, kind: 'silk', top: l.top + SWING.minLen })),
  ];
  const on = (d: { x: number; floor: number }) => spots.filter((q) => q.kind === 'floor' && Math.abs(q.y - d.floor) < 1 && d.x >= q.x0 && d.x <= q.x1);
  const goal = new Set(on(room.out)), way = new Map<Spot, string>(on(room.door).map((q) => [q, `from (${room.door.x}, ${room.door.floor})`]));
  for (const [a, how] of way) {
    if (goal.has(a)) return how;
    for (const b of spots) {
      if (way.has(b)) continue;
      const gap = Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
      const there = a.kind === 'silk' ? gap <= FROM_SILK.across * (b.y + 30 - a.top) + FROM_SILK.grip && b.y + 30 > a.top : a.kind === 'vine' ? skipReach(a.top - b.y) > 0 : carries(gap, a.y - b.y);
      if (there) way.set(b, `${how} to ${b.name}`);
    }
  }
  return null;
}

/** the slowest walker over a group (THE FAIR WALK): why a row is not fair, in words (none: it is). `start`: when he can set off at the
 *  earliest (s into the round: a rung group's walk from its line) */
export function walkFaults(g: PadGroup, easy: boolean, start = 0): string[] {
  const T = padTimes(g, easy), out: string[] = [], n = g.pads.length, at = easy ? 'Easy' : 'Normal';
  const say = (k: number, w: string) => out.push(`${at}: pad ${k + 1} ${w}`);
  const into = (k: number): number | null => {
    if (k === 0) return g.from.by === 'liana' ? 0.9 : hopTime(Math.abs(g.pads[0].x - g.from.x) - PADS.w / 2, g.from.y - g.pads[0].y, 40);
    return hopTime(Math.abs(g.pads[k].x - g.pads[k - 1].x) - PADS.w / 2, g.pads[k - 1].y - g.pads[k].y, 40);
  };
  if (start > T.fold[0]) say(0, `begins to fold ${(start - T.fold[0]).toFixed(2)} s before a calm walk reaches the lip`);
  // (the last moment he is still told to go, and the first)
  for (const off of [T.fold[0], Math.max(start, T.open[0] + PADS.react)]) {
    let go = off;
    for (let k = 0; k < n; k++) {
      const f = into(k);
      if (f === null) { say(k, 'is out of a hop\'s reach'); return out; }
      if (go > T.fold[k] + 1e-6) say(k, `is already folding as he sets off for it (${(go - T.fold[k]).toFixed(2)} s)`);
      const land = go + f;
      if (land >= T.shut[k]) { say(k, `is shut before he lands on it (${(land - T.shut[k]).toFixed(2)} s)`); return out; }
      go = Math.max(land, k + 1 < n ? T.open[k + 1] : 0) + PADS.react;
      if (go > T.shut[k]) say(k, `shuts under him before he can leave it (${(go - T.shut[k]).toFixed(2)} s)`);
    }
    if (out.length) return out;
  }
  if (g.to.by === 'bark' && hopTime(Math.abs(g.to.x - g.pads[n - 1].x), g.pads[n - 1].y - g.to.y, 40) === null) say(n - 1, 'is out of a hop\'s reach of the bark after it');
  return out;
}

// ───────────────────────────── the rows, laid and checked ─────────────────────────────

const lianaOf = (v: Vine) => v.vineType === 'swing_liana' && !v.slip && !v.off;
/** from a pad's middle to a liana he swings in on or out to (px, across) */
const LIANA_REACH = [110, 340] as const;

/** the way on from a pad's end: hard bark whose lip is within a hop, else a liana; null where there is neither */
function endOf(pad: { x: number; y: number }, side: -1 | 1, platforms: readonly Platform[], vines: readonly Vine[], own: ReadonlySet<number>): PadEnd | null {
  const edge = pad.x + (side * PADS.w) / 2;
  let best: PadEnd | null = null, d = Infinity;
  for (const q of platforms) {
    if (own.has(q.id) || q.type !== 'solid' || q.soft || q.broken || q.width < 80) continue;
    const lip = side > 0 ? q.x : q.x + q.width, gap = (lip - edge) * side;
    if (gap < 0 || gap > PADS.lip || Math.abs(q.y - pad.y) > PADS.dy || gap >= d) continue;
    d = gap;
    best = { by: 'bark', x: lip, y: q.y };
  }
  if (best) return best;
  const v = vines.filter((w) => lianaOf(w) && (w.x - pad.x) * side > LIANA_REACH[0] && (w.x - pad.x) * side < LIANA_REACH[1] && w.topY < pad.y - 120)
    .sort((a, b) => Math.abs(a.x - pad.x) - Math.abs(b.x - pad.x))[0];
  return v ? { by: 'liana', x: v.x, y: v.bottomY } : null;
}

/** a row's platform for the pad at `a` (laid open: the level check walks them, and the fair walk is what proves their times) */
export const padPlatform = (a: PadAt, id: number): Platform =>
  ({ id, x: a.x - PADS.w / 2, y: a.y, width: PADS.w, height: PADS.h, type: 'solid', style: 'log', art: 'kit' }) as Platform;

/** the rows as groups, their platforms laid (`plats`: each row's platforms, in its order), and every fault, in words (none: they may be laid) */
export function layPads(rows: readonly PadRow[], plats: ReadonlyArray<readonly Platform[]>, w: {
  platforms: readonly Platform[]; vines: readonly Vine[]; silk: readonly SilkRow[]; flags: ReadonlyArray<{ x: number; y: number }>; deadlyBelow(x: number, y: number): boolean;
  /** the level's one-screen rooms (5-9: w5Rooms.ts RoomRow): a miss inside one puts him back at its door at once, so its door is the group's flag */
  rooms?: readonly PadRoom[];
}): { groups: PadGroup[]; faults: string[] } {
  const faults: string[] = [], groups: PadGroup[] = [];
  const own = new Set(plats.flatMap((q) => q.map((p) => p.id)));
  const roomOf = (at: ReadonlyArray<{ x: number; y: number }>) => w.rooms?.find((q) => at.every((p) => p.x - PADS.w / 2 >= q.x0 && p.x + PADS.w / 2 <= q.x1 && p.y >= q.top && p.y <= q.bottom));
  rows.forEach((r, i) => {
    const bad = (s: string) => faults.push(`pads '${r.id}': ${s}`);
    if (rows.findIndex((q) => q.id === r.id) !== i) return bad('a second group with this id');
    const n = r.at.length;
    if (n < 2 || n > PADS.most) return bad(`${n} pads (2 to ${PADS.most})`);
    const src = r.echo === undefined ? null : rows.find((q) => q.id === r.echo);
    if (r.echo !== undefined) {
      if (!src || src === r || src.echo !== undefined) return bad(`it echoes '${r.echo}', which is no group with its own tune`);
      if (src.at.length !== n) return bad(`it echoes '${r.echo}' with ${n} pads for its ${src.at.length}`);
      if (r.at.some((a) => a.n !== undefined || a.with)) return bad('an echo\'s notes are its source\'s: say none');
    }
    // (the beats: a pad opens on the next note, or together with the one before; an echo is its source from the far end)
    let b = -1;
    const beats = (src ?? r).at.map((a, k) => (a.with && k ? b : ++b));
    if (b + 1 > PADS.notes) bad(`${b + 1} notes in its tune (at most ${PADS.notes})`);
    if (beats.some((q, k) => beats.filter((z) => z === q).length > 2 && k === beats.indexOf(q))) bad('more than two pads open at once');
    const notes = (src ?? r).at.map((a) => a.n);
    if (notes.some((q) => q === undefined || !Number.isInteger(q) || q < 0 || q > 9)) return bad('every pad needs its note `n`, 0 to 9 up the ladder');
    const dir: -1 | 1 = r.at[n - 1].x >= r.at[0].x ? 1 : -1;
    const from = endOf(r.at[0], -dir as -1 | 1, w.platforms, w.vines, own);
    const to = endOf(r.at[n - 1], dir, w.platforms, w.vines, own);
    if (!from) return bad(`nothing to come from: no hard bark within ${PADS.lip} px before its first pad, and no liana`);
    if (!to) return bad(`nothing to go to: no hard bark within ${PADS.lip} px after its last pad, and no liana`);
    if (r.wake !== undefined && !(r.wake >= 160 && r.wake <= PADS.near)) bad(`it wakes at ${r.wake} px (160 to ${PADS.near})`);
    const g: PadGroup = {
      id: r.id, dir, from, to, ...(r.wake !== undefined ? { wake: r.wake } : {}),
      pads: r.at.map((a, k) => ({ x: a.x, y: a.y, n: notes[k]!, beat: src ? b - beats[k] : beats[k], plat: plats[i][k].id })),
      ...(r.ring ? { ring: { line: r.ring.line, rounds: r.ring.rounds ?? 1 } } : {}),
    };
    for (let k = 1; k < n; k++) {
      const dx = (g.pads[k].x - g.pads[k - 1].x) * dir, dy = Math.abs(g.pads[k].y - g.pads[k - 1].y);
      if (dx < PADS.dx[0] || dx > PADS.dx[1] || dy > PADS.dy) bad(`pad ${k + 1} is ${dx} across and ${dy} up or down from the one before (${PADS.dx[0]} to ${PADS.dx[1]}, ${PADS.dy})`);
    }
    // (the eye sees the tune the ear hears: a higher pad never has a lower note)
    for (const [j, p] of g.pads.entries()) for (const [k, q] of g.pads.entries()) if (p.y < q.y - 8 && p.n < q.n) bad(`pad ${j + 1} is higher than pad ${k + 1} but its note is lower`);
    // (nothing in a pad's own space: another floor through it, or a ceiling on his head)
    for (const [k, p] of g.pads.entries()) {
      const q = w.platforms.find((z) => !own.has(z.id) && !z.broken && z.x < p.x + PADS.w / 2 && z.x + z.width > p.x - PADS.w / 2 && z.y < p.y + PADS.h && z.y + z.height > p.y - 100);
      if (q) bad(`pad ${k + 1} has a floor in its space (x ${Math.round(q.x)}, y ${Math.round(q.y)})`);
    }
    // (watched whole from the bark, upright)
    if (from.by === 'bark') {
      const wide = Math.abs(g.pads[n - 1].x - from.x) + PADS.w / 2 + 10 + 74;
      if (wide > PADS.view) bad(`${Math.round(wide)} px across from the bark: an upright phone shows ${PADS.view} (closer pads, or two groups with bark between)`);
    }
    const room = roomOf(g.pads);
    // (the song is the way across: shut, the web cannot be flown over from bark to bark; in a room it is its door that is out of reach, below)
    if (!room && from.by === 'bark' && to.by === 'bark') {
      const gap = Math.abs(to.x - from.x), rise = from.y - to.y;
      if (gap < skipReach(rise) + SKIP.spare) {
        let up = rise;
        while (gap < skipReach(up) + SKIP.spare) up++;
        bad(`shut, it can be flown over: a double jump and the held leaf carry him ${Math.round(skipReach(rise))} px to a bark ${rise} px higher, and it is ${gap} px across (its far bark at least ${up} px over the near one)`);
      }
    }
    let start = 0;
    if (g.ring) {
      const line = w.silk.find((l) => l.id === g.ring!.line);
      if (!line) return bad(`its silk line '${g.ring.line}' is not laid`);
      if (g.ring.rounds < 1) bad('it plays no round');
      const post = from.by === 'bark' ? w.platforms.find((q) => q.type === 'solid' && !q.soft && Math.abs(q.y - from.y) < 1 && line.x > q.x + 30 && line.x < q.x + q.width - 30 && from.x >= q.x && from.x <= q.x + q.width) : undefined;
      if (!post) return bad('its silk line does not hang over the bark before it');
      const over = post.y - line.bottom;
      if (over < SILK.pull[0] || over > SILK.pull[1]) bad(`its silk line ends ${over} px over the bark (${SILK.pull[0]} to ${SILK.pull[1]}: a hop catches it, and it sets him down)`);
      start = 0.35 + PADS.react + Math.max(0, Math.abs(from.x - line.x) - 20) / PADS.calm;
    }
    for (const easy of [false, true]) for (const f of walkFaults(g, easy, start)) bad(`${f} (the pads open in the tune's order but always fold in walking order, ${PADS.step} s apart, so he who sets off last is never dropped)`);
    // (a miss is never a long walk back: a flag close before it, or the whole group inside one room, whose door it is)
    const mid = g.pads[Math.floor(n / 2)];
    if (!room && g.pads.some((p) => w.deadlyBelow(p.x, p.y)) && !w.flags.some((f) => (mid.x - f.x) * dir > 0 && Math.abs(mid.x - f.x) <= PADS.flag)) bad(`nothing under it, and no flag within ${PADS.flag} px before it`);
    groups.push(g);
  });
  for (const room of new Set(rows.map((r) => roomOf(r.at)))) {
    const way = room && shutRoomWay(room, w, own);
    if (way) faults.push(`room '${room.id ?? room.x0}': its door out can be reached with every leaf shut: ${way} (a floor ${SKIP.never} px up is out of his reach at any distance)`);
  }
  return { groups, faults };
}

// ───────────────────────────── the silk line ─────────────────────────────

export const SILK = {
  /** it holds him this long, then lets go (s; Easy longer): time to read "Silk lets go!" */
  hold: 2.4, easyHold: 3.2,
  /** it stretches down this far while it holds (px), and thins over its last moment (s) */
  stretch: 70, thin: 0.7,
  /** it springs back up and hangs whole again (s): only then can it be caught again */
  back: 0.9,
  /** how far it sways either side (radians): it hangs, it is no liana to swing on */
  sway: 0.07,
  /** he takes hold of it this near (px, across): he goes for it, or flies right into it. A liana's own catch is wider (TIMED.grabX) */
  grab: 40,
  /** from any liana, across (px): never both in reach at once (TIMED.grabX, Easy 76, and its own) */
  apart: 120,
  /** a floor at most this far under its foot (px): letting go is a short drop */
  drop: 320,
  /** a bell line's foot over its bark (px): a plain hop catches it, and it sets him down */
  pull: [80, 128],
} as const;

/** a silk line hanging at x from `top` to `bottom`; `id` where a pad group's `ring` names it */
export interface SilkRow { x: number; top: number; bottom: number; id?: string }
export interface SilkState { phase: 'hang' | 'held' | 'back'; t: number }
export const newSilk = (_r?: SilkRow): SilkState => ({ phase: 'hang', t: 0 });
export const silkHold = (easy: boolean): number => (easy ? SILK.easyHold : SILK.hold);
/** how far it is stretched (px) */
export function silkStretch(s: SilkState, easy: boolean): number {
  if (s.phase === 'held') return SILK.stretch * Math.min(1, s.t / silkHold(easy));
  if (s.phase === 'back') return SILK.stretch * Math.max(0, 1 - s.t / (SILK.back * 0.35));
  return 0;
}
/** how thin it has gone (0 whole .. 1 letting go) */
export const silkThin = (s: SilkState, easy: boolean): number => (s.phase === 'held' ? Math.max(0, Math.min(1, (s.t - silkHold(easy) + SILK.thin) / SILK.thin)) : 0);

/** the silk lines' faults, in words (none: they may be laid): a floor close under each (never water or a drop: letting go costs little), its
 *  foot over that floor, and never within one catch of a liana */
export function silkFaults(rows: readonly SilkRow[], platforms: readonly Platform[], vines: readonly Vine[]): string[] {
  const out: string[] = [];
  for (const [i, r] of rows.entries()) {
    const at = `the silk line at ${r.x}`;
    if (!(r.bottom - r.top >= 160)) out.push(`${at}: ${r.bottom - r.top} px long (at least 160)`);
    if (r.id !== undefined && rows.findIndex((q) => q.id === r.id) !== i) out.push(`${at}: a second line '${r.id}'`);
    const under = platforms.filter((q) => q.type === 'solid' && !q.broken && r.x > q.x + 10 && r.x < q.x + q.width - 10 && q.y > r.bottom).sort((a, b) => a.y - b.y)[0];
    if (!under || under.y - r.bottom > SILK.drop) out.push(`${at}: no floor within ${SILK.drop} px under its foot`);
    const v = vines.find((q) => lianaOf(q) && Math.abs(q.x - r.x) < SILK.apart);
    if (v) out.push(`${at}: ${Math.abs(v.x - r.x)} px from the liana at ${v.x} (at least ${SILK.apart}: one hop could catch either)`);
    const s = rows.find((q, k) => k > i && Math.abs(q.x - r.x) < SILK.apart);
    if (s) out.push(`${at}: ${Math.abs(s.x - r.x)} px from the silk line at ${s.x} (at least ${SILK.apart})`);
  }
  return out;
}

/** the engine's vine for a silk line. It is NOT in the stage's own vines (W5Pads hands it to the engine as the stage starts): it lets go, so
 *  no reach check ever credits it as a liana */
export const silkVine = (r: SilkRow, id: number): Vine =>
  ({ id, x: r.x, topY: r.top, bottomY: r.bottom, swaySpeed: 1.2, swayPhase: (r.x * 0.011) % 6.28, vineType: 'swing_liana', isSwingingVine: true, silk: true, slip: { thin: 0 }, swingAmp: SILK.sway });

// ───────────────────────────── the far bell ─────────────────────────────

export const BELL = {
  /** never more than once in this long (s) */
  apart: 2,
  /** the bell answers this long after the touch, and once more, fainter (s): it is far off */
  after: 0.35, again: 0.85,
  /** the ripple runs up the web to the top of the screen in this long (s) */
  ripple: 0.9,
  /** its notes: rungs of the web's ladder (PADS.ladder), over the tunes */
  step: 9,
  /** he brushes a line this near (px, across) */
  touch: 16,
} as const;

// ───────────────────────────── the spider who bows ─────────────────────────────

export const BOW = {
  /** it starts down when he is this near its thread (px): by the time a run brings him to `near` it is almost there */
  sees: 610,
  /** here he stops by himself to look, the first time (px), and its look, its bow and its way up begin; it always hangs at least `shy` from
   *  him: nearer than `start` it goes up at once */
  near: 240, start: 150, shy: 110,
  /** he stops only in quiet: no creature this near the place (px, across; up or down). The maker holds the rows to it too (bowFaults) */
  alone: 640, level: 400,
  /** he came at it from nearer than `sees` (a drop, a door): it comes down this many times as fast while he waits */
  hurry: 2,
  /** he has stopped to look, and gone on before it was done (a jump, a turn: he is never held): it bows all the same, unless he is more than a
   *  screen away (px, where the view is not told). It draws itself up this far as he passes under it (px), this fast (a share a second) */
  away: 640, lift: 46, liftV: 6,
  /** its feet this far over the floor when it stops (px) */
  over: 74,
  /** the scene (s): down, a look, the bow, held, up straight, and away */
  down: 1.5, look: 0.6, bow: 0.5, held: 0.7, rise: 0.5, up: 1.2,
  /** how high it goes (px over its place): off the top of any screen */
  high: 900,
} as const;
export interface BowRow { x: number; floor: number }
export interface BowState { phase: 'wait' | 'down' | 'look' | 'bow' | 'held' | 'rise' | 'up' | 'gone'; t: number; h: number; /** he has stopped to look at it: it finishes */ seen: boolean; /** how far it has drawn up from him passing under (0..1) */ lift: number }
export const newBow = (_r?: BowRow): BowState => ({ phase: 'wait', t: 0, h: 1, seen: false, lift: 0 });
const BOW_NEXT = { down: 'look', look: 'bow', bow: 'held', held: 'rise', rise: 'up', up: 'gone' } as const;
/** one frame: `h` its height (0 at its place, 1 out of sight). Out: whether it has just finished its bow */
export function stepBow(r: BowRow, s: BowState, him: { x: number; y: number }, dt: number, o: { waiting?: boolean; screen?: number } = {}): boolean {
  if (s.phase === 'gone') return false;
  const d = Math.abs(him.x - r.x);
  if (s.phase === 'wait') {
    if (d < BOW.sees && d > BOW.start && Math.abs(him.y - r.floor) < 120) Object.assign(s, { phase: 'down', t: 0 });
    return false;
  }
  s.lift += Math.max(-dt * BOW.liftV, Math.min(dt * BOW.liftV, (s.seen && d < BOW.shy ? 1 : 0) - s.lift));
  if ((s.seen ? d > (o.screen ?? BOW.away) : d < BOW.start) && s.phase !== 'up') { Object.assign(s, { phase: 'up', t: BOW.up * Math.sqrt(s.h) }); }
  s.t += s.phase === 'down' && (o.waiting || s.seen) ? dt * BOW.hurry : dt;
  // (down, it waits for him to come near enough to look: it never bows to nobody)
  if (s.phase === 'look' && !s.seen && d > BOW.near) s.t = 0;
  const u = Math.min(1, s.t / BOW[s.phase as keyof typeof BOW_NEXT]);
  if (s.phase === 'down') s.h = (1 - u) * (1 - u);
  if (s.phase === 'up') s.h = u * u;
  if (u < 1) return false;
  const was = s.phase;
  Object.assign(s, { phase: BOW_NEXT[s.phase as keyof typeof BOW_NEXT], t: 0 });
  return was === 'rise';
}
/** how deep it bows now (0..1) */
export const bowDepth = (s: Pick<BowState, 'phase' | 't'> & { h?: number }): number => (s.phase === 'bow' ? s.t / BOW.bow : s.phase === 'held' ? 1 : s.phase === 'rise' ? 1 - s.t / BOW.rise : 0);
/** HE STOPS TO LOOK (the lead, 12-22: running, he was past it in half a second): once, by himself, where the bow is seen whole; the same
 *  direction held carries on by itself after it, and a jump, or any other direction from the thumb, ends it that frame */
export interface LookState { is: 'no' | 'on' | 'over'; dir: -1 | 0 | 1 }
export const newLook = (): LookState => ({ is: 'no', dir: 0 });
const besideBow = (r: BowRow, c: { x: number; y: number }): boolean => Math.abs(c.x - r.x) < BOW.alone && Math.abs(c.y - r.floor) < BOW.level;
export function bowFaults(r: BowRow, platforms: readonly Platform[], creatures: ReadonlyArray<{ x: number; y: number }> = []): string[] {
  const near = creatures.find((c) => besideBow(r, c));
  if (near) return [`the bowing spider at ${r.x}: a creature at ${near.x}, ${Math.abs(near.x - r.x)} px from it (none within ${BOW.alone}: he stands still there to look)`];
  const q = platforms.find((z) => z.type === 'solid' && !z.soft && Math.abs(z.y - r.floor) < 1 && r.x - BOW.near >= z.x && r.x + 60 <= z.x + z.width);
  return q ? [] : [`the bowing spider at ${r.x}: no quiet bark under it and ${BOW.near} px before it`];
}

// ───────────────────────────── the runner ─────────────────────────────

/** what a stage lays (W5Extras.web) */
export interface W5Web { groups?: PadGroup[]; silk?: SilkRow[]; bow?: BowRow }

/** the moments a level's web publishes, by its own rows (W5Pads.step), so a story line may wait on one (direct/lay.ts Say.on) and on no other */
export function webMomentNames(beats: ReadonlyArray<{ pads?: readonly PadRow[]; silkLines?: readonly SilkRow[]; bow?: BowRow }>): string[] {
  const silk = beats.flatMap((b) => b.silkLines ?? []);
  return [
    ...beats.flatMap((b) => b.pads ?? []).flatMap((r) => [`pads:${r.id}:heard`, `pads:${r.id}:crossed`]),
    ...silk.map(silkMoment), ...(silk.length ? ['bell'] : []), ...(beats.some((b) => b.bow) ? ['bow'] : []),
  ];
}
/** the moment he takes hold of a silk line: by its id, or where it comes in the level's own order (0 the first) */
const silkMoment = (r: SilkRow, i: number): string => `silk:${r.id ?? i}`;

export interface PadsHost {
  t: number;
  player: Player;
  easy?: boolean;
  /** what the screen shows (world px): the spider he has left finishes its bow while he is within a screen of it */
  view?: { x0: number; x1: number };
  /** the stage's creatures: he stops to look only with none near (BOW.alone) */
  enemies?: ReadonlyArray<{ x: number; y: number; hp: number }>;
  tip(key: string, text: string, seconds: number, who?: undefined, at?: LessonPlace): void;
  /** notes for the hum's live voices (audio.ts humTick), handed over every step: with none, only the clocks are kept together */
  notes?(cues: readonly HumCue[]): void;
  /** a moment of play a story line can wait on (wayside.ts StageWay.on) */
  moment?(id: string, at?: { x: number; y: number }): void;
}
interface Ripple { x: number; y: number; t: number }

export class W5Pads {
  readonly groups: readonly PadGroup[];
  readonly silk: readonly SilkRow[];
  readonly bow: BowRow | undefined;
  /** the silk lines as vines, for the engine to add to its own (engine.ts, as the stage starts) */
  readonly vines: Vine[];
  readonly st: PadState[];
  readonly silkSt: SilkState[];
  bowSt: BowState;
  look: LookState = newLook();
  ripples: Ripple[] = [];
  /** how much each group is the one he is at (0 .. 1, eased): the others stand back, dim, so of three webs one over the other his is plain */
  readonly focus: number[] = [];
  /** which way the spider faces: him, as it came down */
  bowFace: -1 | 1 = -1;
  private times: PadTimes[] = [];
  private easy: boolean | null = null;
  private readonly plats: Platform[][];
  private bellWait = 0;
  private wasDown = false;
  private readonly out: HumCue[] = [];

  constructor(web: W5Web, platforms: readonly Platform[], firstVine: number, private readonly words: { pads: string; silkline: string }) {
    this.groups = web.groups ?? [];
    this.silk = web.silk ?? [];
    this.bow = web.bow;
    this.vines = this.silk.map((r, i) => silkVine(r, firstVine + i));
    this.st = this.groups.map(newPads);
    this.silkSt = this.silk.map(newSilk);
    this.bowSt = newBow(this.bow);
    this.plats = this.groups.map((g) => g.pads.map((p) => platforms.find((q) => q.id === p.plat)!));
    this.setEasy(false);
    this.place();
  }

  private setEasy(easy: boolean) {
    if (this.easy === easy) return;
    this.easy = easy;
    this.times = this.groups.map((g) => padTimes(g, easy));
  }
  timesOf(i: number): PadTimes {
    return this.times[i];
  }
  /** what pad k of group i shows now (all shut while it sleeps) */
  at(i: number, k: number): { phase: PadPhase; u: number } {
    return this.st[i].on ? padAt(this.times[i], k, this.st[i].t) : { phase: 'shut', u: 0 };
  }
  /** how far pad k of group i gives under him now (px, down) */
  dipOf(i: number, k: number): number {
    const s = this.st[i], u = s.landed / PADS.dipFor;
    return s.trod === k && u < 1 ? PADS.dip * Math.sin(Math.PI * u) * (1 - 0.35 * u) : 0;
  }
  /** and he is drawn down with it (w5Play.ts drawSink) */
  get dip(): number {
    let d = 0;
    this.st.forEach((s, i) => { if (s.trod >= 0) d = Math.max(d, this.dipOf(i, s.trod)); });
    return d;
  }
  /** Easy's sparkle: the pads due to open next (-1: none) */
  nextBeat(i: number): number {
    const T = this.times[i], s = this.st[i];
    if (!this.easy || !s.on) return -1;
    let best = -1, o = Infinity;
    T.open.forEach((v, k) => { if (v > s.t && v < o) { o = v; best = this.groups[i].pads[k].beat; } });
    return best;
  }

  /** HIS next leaf in group i, always onward to its far side: on a leaf, the one after it; in the air, the first whose middle is still ahead of
   *  him and past the leaf he left; from the bark, the first. None from the last leaf on, nor while the web sleeps */
  hisNext(i: number): number {
    const s = this.st[i], g = this.groups[i], p = this.him;
    if (!s.on || !p) return -1;
    let on = -1, near: number = PADS.w / 2 + PADS.edge;
    g.pads.forEach((q, k) => { const d = Math.abs(q.x - p.x); if (Math.abs(q.y - p.y) < 3 && d <= near) { on = k; near = d; } });
    const ahead = g.pads.findIndex((q) => (q.x - p.x) * g.dir > 0), n = g.pads.length;
    const next = on >= 0 ? on + 1 : Math.max(s.trod + 1, ahead < 0 ? n : ahead);
    return next < n ? next : -1;
  }

  /** every platform where its state says: a leaf open or folding is a floor, a shut one and a bud are not */
  private place() {
    this.plats.forEach((ps, i) => ps.forEach((q, k) => { q.broken = !padFloor(this.at(i, k).phase); }));
    this.silk.forEach((r, i) => {
      const s = this.silkSt[i], v = this.vines[i];
      v.bottomY = r.bottom + silkStretch(s, !!this.easy);
      v.off = s.phase === 'back';
      v.slip!.thin = silkThin(s, !!this.easy);
    });
  }

  /** a respawn, or a test placing him somewhere new: every group asleep, every line hanging whole */
  calm() {
    this.st.forEach((s, i) => Object.assign(s, newPads(this.groups[i])));
    this.silkSt.forEach((s, i) => Object.assign(s, newSilk(this.silk[i])));
    this.ripples.length = 0;
    this.dropping = false;
    this.wasDown = false;
    this.place();
  }

  /** ROOM-RESTART: every row inside the box as new, its platforms with it, and him off any line of it */
  restartRoom(box: { x0: number; x1: number; y0: number; y1: number }, _t: number): void {
    const inside = (x: number, y: number) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
    let any = false;
    this.groups.forEach((g, i) => { if (g.pads.some((p) => inside(p.x, p.y))) { Object.assign(this.st[i], newPads(g)); any = true; } });
    const him = this.him;
    this.silk.forEach((r, i) => {
      if (!inside(r.x, r.bottom)) return;
      Object.assign(this.silkSt[i], newSilk(r));
      any = true;
      if (him?.isVineSwinging && him.swingVineId === this.vines[i].id) him.isVineSwinging = false;
    });
    if (this.bow && inside(this.bow.x, this.bow.floor)) { this.bowSt = newBow(this.bow); this.look = newLook(); any = true; }
    if (!any) return;
    if (this.ripples.length) this.ripples = this.ripples.filter((r) => !inside(r.x, r.y));
    // (what is HIS, the drop he is in, the landing just heard, the bell's rest, only when this is the room he is in: a room he is not in may be held at
    //  its first moment by a restart every frame, and nothing of his may change for it)
    if (!him || (him.x >= box.x0 && him.x <= box.x1)) {
      this.bellWait = 0;
      this.dropping = false;
      this.wasDown = false;
    }
    this.place();
  }
  /** him, as of the last step */
  private him: Player | null = null;

  /** the engine asks while he holds silk: does it let him go now? Its time is up, or he flicked (silk never throws him: a flick only lets go) */
  letsGo(v: Vine, flick: boolean): boolean {
    const i = this.vines.indexOf(v);
    const go = i >= 0 && (flick || (this.silkSt[i].phase === 'held' && this.silkSt[i].t >= silkHold(!!this.easy)));
    if (go) this.dropping = true;
    return go;
  }
  /** silk has just let him go: he falls, past every other line, until he is down (engine.ts reads it: a liana beside it caught him out of the
   *  drop, and threw him back into the silk, round and round) */
  dropping = false;

  /** a note for the hum's voices: `rung` of the web's own ladder (PADS.ladder) */
  private note(g: number, kind: HumCue['kind'], rung: number, dur = 0.6) {
    this.out.push({ g, kind, step: PADS.ladder[rung], dur });
  }

  /** the far bell and the ripple up the web from (x, y): it costs nothing */
  private bell(h: PadsHost, x: number, y: number) {
    if (this.bellWait > 0) return;
    this.bellWait = BELL.apart;
    this.note(h.t + BELL.after, 'soft', BELL.step);
    this.note(h.t + BELL.again, 'soft', BELL.step - 2);
    this.ripples.push({ x, y, t: 0 });
    h.moment?.('bell');
  }

  step(h: PadsHost, dt: number) {
    const p = (this.him = h.player);
    this.setEasy(!!h.easy);
    this.out.length = 0;
    this.bellWait = Math.max(0, this.bellWait - dt);
    this.ripples = this.ripples.filter((r) => (r.t += dt) < BELL.ripple);

    // THE SILK LINES: held, a line stretches down with him on it, then lets go (letsGo); let go of, it springs back
    const rung = new Set<string>();
    this.silk.forEach((r, i) => {
      const s = this.silkSt[i], v = this.vines[i];
      const mine = !!p.isVineSwinging && p.swingVineId === v.id;
      if (r.id === undefined && inSight(p, r.x, r.bottom, 520, true)) h.tip('tip:' + this.words.silkline, this.words.silkline, 4, undefined, { x0: r.x, x1: r.x, y: r.bottom });
      const was = silkStretch(s, !!h.easy);
      if (mine) {
        if (s.phase !== 'held') {
          Object.assign(s, { phase: 'held', t: 0 });
          this.bell(h, r.x, p.y - 70);
          h.moment?.(silkMoment(r, i));
        } else s.t += dt;
        p.swingLength = (p.swingLength ?? 100) + Math.max(0, silkStretch(s, !!h.easy) - was);
      } else if (s.phase === 'held') {
        Object.assign(s, { phase: 'back', t: 0 });
        if (r.id !== undefined) rung.add(r.id);
      } else {
        s.t += dt;
        if (s.phase === 'back' && s.t >= SILK.back) Object.assign(s, newSilk(r));
        // (brushed in passing: it is silk all the same)
        if (s.phase === 'hang' && Math.abs(p.x - r.x) < BELL.touch && p.y - 80 < r.bottom && p.y > r.top) this.bell(h, r.x, Math.min(r.bottom, p.y - 40));
      }
    });

    // THE LEAF PADS: each group on its own clock from its first note; a leaf that opens plucks its note
    const down = !!p.grounded;
    if (down || p.climbing || p.isVineSwinging) this.dropping = false;
    this.groups.forEach((g, i) => {
      const s = this.st[i], T = this.times[i], a = g.pads[0], z = g.pads[g.pads.length - 1];
      const dx = Math.max(0, Math.min(a.x, z.x) - p.x, p.x - Math.max(a.x, z.x)), dy = Math.abs(p.y - a.y);
      const r = stepPads(g, T, s, { near: dx < (g.wake ?? PADS.near) && dy < 420, far: dx > PADS.far, rung: !!g.ring && rung.has(g.ring.line) }, dt);
      s.landed = Math.min(9, s.landed + dt);
      s.rang.forEach((v, k) => { s.rang[k] = Math.min(9, v + dt); });
      for (const k of r.opened) {
        s.rang[k] = 0;
        if (dx < 900) this.note(h.t, 'band', g.pads[k].n);
      }
      if (!g.ring && dx < 520 && (a.x - p.x) * g.dir > -40 && onHisLevel(p.y, g.from.y)) h.tip('tip:' + this.words.pads, this.words.pads, 4, undefined, { x0: Math.min(a.x, z.x), x1: Math.max(a.x, z.x), y: a.y });
      if (r.played && dx < 420 && s.trod < 0 && down) { s.heard = true; h.moment?.(`pads:${g.id}:heard`); }
      // (he plays it himself: a leaf plucks its note again as he lands on it; across, the web hums the tune back, quick)
      if (s.sang >= 0 && (s.sang += dt) > 3) s.sang = -1;
      if (down) {
        // (the leaf under him: the nearest whose top his feet are on, out to where the engine still holds him up at its edge, half his body out)
        let k = -1, near: number = PADS.w / 2 + PADS.edge;
        this.plats[i].forEach((q, j) => { const d = Math.abs(p.x - g.pads[j].x); if (!q.broken && Math.abs(p.y - q.y) < 2 && d <= near) { k = j; near = d; } });
        if (k >= 0) {
          if (k !== s.trod || !this.wasDown) {
            this.note(h.t, 'true', g.pads[k].n);
            s.rang[k] = 0;
            s.landed = 0;
          }
          s.trod = k;
        } else {
          if (s.trod === g.pads.length - 1 && (p.x - z.x) * g.dir > 0) {
            s.sang = 0;
            [...g.pads].sort((q, w) => q.beat - w.beat).forEach((q) => this.note(h.t + 0.25 + q.beat * PADS.hum, 'true', q.n));
            h.moment?.(`pads:${g.id}:crossed`);
          }
          s.trod = -1;
        }
      }
    });
    this.wasDown = down;
    this.groups.forEach((_, i) => { const to = this.framed === i ? 1 : 0; this.focus[i] = (this.focus[i] ?? 0) + (to - (this.focus[i] ?? 0)) * Math.min(1, dt * 4); });

    if (this.bow && this.bowSt.phase === 'wait') this.bowFace = p.x < this.bow.x ? -1 : 1;
    if (this.bow && stepBow(this.bow, this.bowSt, p, dt, { waiting: this.look.is === 'on', screen: h.view ? h.view.x1 - h.view.x0 : undefined })) h.moment?.('bow', { x: this.bow.x, y: this.bow.floor });
    if (this.bow) this.stepLook(h, this.bow);
    this.place();
    h.notes?.(this.out);
  }

  /** he stops where the spider is seen whole, once; it is over when the bow is done, or he is off his feet */
  private stepLook(h: PadsHost, r: BowRow) {
    const p = h.player, s = this.bowSt.phase, d = Math.abs(p.x - r.x), scene = s === 'down' || s === 'look' || s === 'bow' || s === 'held' || s === 'rise';
    if (this.look.is === 'on') { if (!scene || !p.grounded) this.look.is = 'over'; return; }
    if (this.look.is === 'no' && scene && p.grounded && d <= BOW.near && d > BOW.start && Math.abs(p.y - r.floor) < 4 && !h.enemies?.some((e) => e.hp > 0 && besideBow(r, e))) {
      this.look = { is: 'on', dir: Math.sign(r.x - p.x) as -1 | 1 };
      this.bowSt.seen = true;
    }
  }
  /** the engine asks each frame, with his thumb: is he standing to look (his steering waits)? A jump, a thumb the other way, or one put down
   *  afresh is his answer: he is free that frame, and the spider goes on without him (BowState.seen) */
  looking(thumb: -1 | 0 | 1, jump: boolean): boolean {
    if (this.look.is !== 'on') return false;
    if (jump || (thumb !== 0 && thumb !== this.look.dir)) { this.look.is = 'over'; return false; }
    if (thumb === 0) this.look.dir = 0;
    return true;
  }

  /** the group framed now, none -1 */
  private framed = -1;
  /** the group he is watching or crossing, framed with him (engine.ts camFrame): the whole tune in view from the bark, and held while he crosses */
  frame(p: { x: number; y: number }): { x0: number; x1: number; y0: number; y1: number; foot?: number } | null {
    // (the bow: the spider and him together)
    if (this.bow && this.bowSt.phase !== 'wait' && this.bowSt.phase !== 'gone' && Math.abs(p.x - this.bow.x) < 420) {
      return { x0: Math.min(p.x, this.bow.x) - 60, x1: Math.max(p.x, this.bow.x) + 60, y0: this.bow.floor - 220, y1: this.bow.floor + 20 };
    }
    this.framed = -1;
    let box: { x0: number; x1: number; y0: number; y1: number; foot?: number } | null = null, best = Infinity;
    for (const [i, g] of this.groups.entries()) {
      const a = g.pads[0], z = g.pads[g.pads.length - 1];
      const from = g.from.by === 'bark' ? g.from.x : a.x - g.dir * (PADS.w / 2);
      const behind = (from - p.x) * g.dir, past = (p.x - z.x) * g.dir;
      if (behind > (g.ring && !this.st[i].on ? 0 : 190) || past > PADS.w / 2 + 40) continue;
      const ys = g.pads.map((q) => q.y);
      if (p.y > Math.max(...ys, g.from.y) + 60 || p.y < Math.min(...ys) - 260) continue;
      // (of webs one over the other, the one whose leaf, or whose bark, is nearest his feet: the first that fitted was the web under his)
      const far = Math.min(...[...g.pads, g.from].map((q) => Math.hypot(q.x - p.x, (q.y - p.y) * 2)));
      if (far >= best) continue;
      best = far;
      this.framed = i;
      const xs = [p.x - 44, p.x + 44, a.x - PADS.w / 2, a.x + PADS.w / 2, z.x - PADS.w / 2, z.x + PADS.w / 2];
      // (and the far bark with its lantern, w5PadsLook.ts, as soon as he and it share the widest view: where he is going)
      const bark = g.to.by === 'bark' ? g.to.x + g.dir * 56 : null;
      if (bark !== null && Math.max(...xs, bark) - Math.min(...xs, bark) <= PADS.view) { xs.push(bark); ys.push(g.to.y); }
      box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys) - 70, y1: Math.max(...ys, p.y) + 40, foot: PADS.foot };
    }
    return box;
  }
}
