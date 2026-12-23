/**
 * 7-7 "HEAVY SLEEPER" WHOLE, IN GRAY, `7-57`, `?fixture=heavy` (DIRECT-62; the beat list with the lead's GO: reference/design/v2/w7-7-beats.md). DIRECT-54's six rooms and
 * ENG-W6HERD's slope from door to door in the ruled order, with the rest between the two hard rooms. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its id. It lays no room itself: the rooms are rooms77.ts's, laid by brinkHarness.ts, and this puts them one behind the other.
 *
 *   1 two edges, 2 a floor, 3 on his back, 4 he goes alone, 5 the whole road, THE REST, 6 the other way (the judged place), the slope
 *   Not here yet: the great hand he starts from, what the rest holds (the bear, the tree with the face), the hollow that drops him into the next room, the arms
 */
import { brinkRooms, SLOPE_ROOM, type BrinkRoom } from './brinkHarness.ts';
import { ROOMS_77, type Way77 } from './rooms77.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const HEAVY_TOY = '7-57';
export type HeavyRoom = BrinkRoom & { way?: readonly Way77[] };
const room = (n: string): HeavyRoom => ROOMS_77.find((q) => q.n === n)!;
/** room 1's vine at the LEFT end of its ledge (the lead, 12-23): he comes up behind the little one the way he walks, and pushes it off the wrong edge. That laugh is the lesson; from
 *  the right the first push that offered itself was the right one, and nobody heard it */
const FIRST: HeavyRoom = { ...room('1'), vines: [[136, 240, 0]] };
/** the rooms in runs, and the ground between them: `w` long (px); its flag this far in; a step up on it, from here to its end */
const RUNS: ReadonlyArray<{ rooms: readonly HeavyRoom[]; name: string; then?: { w: number; flag?: number; step?: { x: number; up: number } } }> = [
  { rooms: [FIRST, room('2'), room('3'), room('4'), room('5')], name: 'he leans', then: { w: 720, flag: 300 } }, // (then the rest)
  { rooms: [room('6')], name: 'the other way', then: { w: 320, step: { x: 180, up: 80 } } }, // (then up to the top of the slope, 160: too high for one hop)
  { rooms: [SLOPE_ROOM], name: 'the slope' },
];
export const HEAVY_ROOMS: readonly HeavyRoom[] = RUNS.flatMap((q) => q.rooms);

/** a run of rooms moved along by `d` px */
const along = (b: DirectLayout['beats'][number], d: number): DirectLayout['beats'][number] => ({
  ...b, x0: b.x0 + d, x1: b.x1 + d,
  floors: b.floors!.map((f) => ({ ...f, x0: f.x0 + d, x1: f.x1 + d })),
  climbs: b.climbs!.map((c) => ({ ...c, x: c.x + d })), ...(b.flags ? { flags: b.flags.map((f) => ({ ...f, x: f.x + d })) } : {}),
  rollers: b.rollers!.map((r) => ({
    ...r, stones: r.stones.map((s) => ({ ...s, x: s.x + d })), hollow: { ...r.hollow!, x: r.hollow!.x + d }, gate: { ...r.gate!, x: r.gate!.x + d },
    edges: {
      ...r.edges!, bounds: [r.edges!.bounds[0] + d, r.edges!.bounds[1] + d] as const, ...(r.edges!.vines ? { vines: r.edges!.vines.map((v) => ({ ...v, x: v.x + d })) } : {}),
      ...(r.edges!.slope ? { slope: { ...r.edges!.slope, x0: r.edges!.slope.x0 + d, x1: r.edges!.slope.x1 + d } } : {}),
    },
  })),
});

/** `from`: the room he starts before (its place in HEAVY_ROOMS) */
export function heavyLayout(_s: Setting, from = 0): DirectLayout {
  const beats: DirectLayout['beats'] = []; let d = 0, n = 0, spawn = { x: 0, floor: 0 }, last = brinkRooms(RUNS[0].rooms);
  for (const { rooms, name, then } of RUNS) {
    const here = from >= n && from < n + rooms.length, a = (last = brinkRooms(rooms, here ? from - n : 0)), b = a.beats[0], F = a.exit.floor;
    if (here) spawn = { ...a.spawn, x: a.spawn.x + d };
    n += rooms.length;
    if (!then) { beats.push({ ...along(b, d), name }); break; }
    // (a run ends on 400 px of level ground of its own, past its last wall: the ground between begins where that does)
    const at = b.x1 - 400, end = at + then.w, step = then.step;
    const floors = b.floors!.flatMap((f) => (f.x1 !== b.x1 ? [f] : [{ ...f, x1: step ? at + step.x : end }, ...(step ? [{ ...f, x0: at + step.x, x1: end, y: F - step.up }] : [])]));
    beats.push({ ...along({ ...b, floors, x1: end, ...(then.flag ? { flags: [{ x: at + then.flag, floor: F }] } : {}) }, d), name });
    d += end;
  }
  return { ...last, width: last.width + d, exit: { ...last.exit, x: last.exit.x + d }, spawn, beats };
}
