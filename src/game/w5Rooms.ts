/**
 * w5Rooms — ONE-SCREEN ROOMS (World 5, ENG-W5H; 5-9 "Table for one"; w5-plan pieces 18 and 19). The rules and the run, no canvas (its look:
 * w5RoomsLook.ts). Laid by data: lay.ts Beat.rooms and Beat.crowd (roomFaults below).
 *
 *   A ROOM       a short room that fits one upright phone screen (ROOM.w x ROOM.h at most), a door he comes in by and a door out. The view
 *                holds still on it. Rooms follow each other: out of one he is in the next, nothing loads.
 *   A MISS       a fall out of its foot, a sit that takes hold, a touch of what the room names (`touch`), or a miss a piece reports
 *                (W5Play.miss): he is back at that room's door the same frame, on his feet. No heart, no life, no card, no fade.
 *   THE RESTART  every miss, and every time he comes in, the room starts again the same way: its platforms as they were laid (place, size,
 *                broken, crumble), then every piece in it by its own `restartRoom(box, t)` (RoomPiece; the contract: ENG-W5H REPORT).
 *   HOLDS STILL  a room he is not in stands at its first moment (light, leaves, chairs, all of it) and goes only once he is in it: what he
 *                sees from the door is what he gets.
 *   HIS TRIES    each try's path is kept, small (TRY: a place TRY.rate times a second, the last TRY.keep a room, TRY.secs long at most).
 *   ALL AT ONCE  at the crowd's spot the room that took him the most tries starts once more and every try of it runs together, tumbling and
 *                nodding off, while he himself runs the one that made it: about CROWD.secs, a tap ends it. The room's pieces run at the
 *                crowd's own pace, so what each of them met is there when they meet it.
 */
import type { Platform, PlayerState } from './types.ts';

export const ROOM = {
  /** no card goes up when he is this long or less from the next door at the speed he has (s) */
  cardTime: 0.9,
  /** the most a room may be (world px): one upright phone screen wide; and no taller than the same phone held sideways shows whole, under
   *  the HUD, with Pokey still 42 css px tall (620 was tried: whole, but he was 39: bossCamera.ts frameWide at its widest) */
  w: 440, h: 460,
  /** the view keeps this much air over the highest place he stands in it (px) */
  air: 105,
  /** how far under its foot he falls before it is a miss (px), and how far under that any water or the world's foot must be */
  under: 34, clear: 110,
  /** nothing stands this near the door he comes back to (px), and its floor runs at least this far on (px) */
  doorClear: 90, doorFloor: 70,
  /** how near a side he comes (px, his middle), and how high over its floor the door out is open (px) */
  side: 18, doorHigh: 170,
  /** a way out by the top is at most this far over the last floor (px): a plain hop */
  upMost: 110,
  /** a room he is not in stands at its first moment, from this near him (px); the one he has just left goes on this long first (s), out of the picture */
  still: 1500, leave: 0.6,
  /** his thumb is his again this long after a miss (s): long enough not to run straight off on the thumb that missed */
  grace: 0.12,
} as const;

export const TRY = {
  /** places kept a second, how many tries a room keeps (its latest, the one that made it always), and how long a try is kept (s) */
  rate: 6, keep: 24, secs: 20,
  /** the try that made it is kept whole up to this long (s) */
  madeSecs: 120,
  /** bytes a place: x and y (2 each), and what he was doing (1) */
  bytes: 5,
} as const;

export const CROWD = {
  /** how long the run takes at most, and the look at him at the far door after (s): 5 s in all, no more (the lead, 12-23) */
  secs: 4.4, end: 0.6,
  /** he takes his chair once he has stood on the floor of its spot this long (s): never as he lands */
  stood: 0.2,
  /** HIS OWN CHAIR FIRST (the lead, 12-23, after the cold read: "I got to the top and it put me back"): the hop into it, the sit in which his line is read before the
   *  picture goes back, and the sit after the picture, or with none (s) */
  hop: 0.45, read: 2.8, rest: 1.2,
  /** what is shown is a try he travels in: this long (s), and this far across or up in all (px) */
  least: 1.7, far: 160,
  /** it begins this long before he first goes anywhere (s, `go` px from the door): his wait at the door is not the run */
  before: 0.5, go: 30,
  /** never faster than this many times as it was: past it (a long try that made it) only its last part runs, or he would flicker about */
  pace: 2.2,
  /** nor slower than this */
  slow: 0.6,
  /** the most Pokeys drawn beside him */
  most: 14,
  /** a tap ends it once it has run this long (s) */
  tap: 0.35,
} as const;

export interface RoomBox { x0: number; x1: number; y0: number; y1: number }
/** what a piece offers so a room can start it again (the contract, 12-22: ENG-W5H REPORT "What a piece must offer") */
// (called when he comes in and after a miss, and every frame while he is NOT in that room, which holds it at its first moment: so cheap, silent,
// and only the piece's own things inside the box)
export interface RoomPiece {
  restartRoom(box: RoomBox, t: number): void;
  /** (if it can: its room `secs` on from its first moment, for the crowd that begins part way through a long try) */
  roomOn?(box: RoomBox, secs: number): void;
}

/** one room (lay.ts Beat.rooms): its box, the door in (where he comes back to, its middle on its floor) and the door out */
export interface RoomRow {
  id?: string;
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  door: { x: number; floor: number };
  /** (`up`: he leaves by the top, from this floor: both sides stay shut) */
  out: { x: number; floor: number; up?: true };
  /** the empty chair's room: a sit holds him till he wiggles, and only then is he back at the door */
  sit?: 'wiggle';
  /** what may not be touched here (world px boxes) */
  touch?: Array<{ x0: number; x1: number; y0: number; y1: number }>;
}
/** where every try plays at once (lay.ts Beat.crowd): when he first reaches x on its floor; `say` Dot's words as they run (never said
 *  when he cleared every room the first time) */
/** `seat`: his own chair's middle, on the same floor; `sits`: what he says as he sits down in it */
export interface CrowdRow { x: number; floor: number; seat: number; sits?: string; say?: string }
/** [ENG-W5F] ONE DOOR FOR SEVERAL ROOMS (lay.ts Beat.sharedDoor): the golden orchid post standing before them (w5Dare.ts), and the rooms by
 *  id, in the order he comes to them. While that post is a rest each keeps its own door; once he has picked its orchid a miss in any of
 *  them sets him at the first one's door, every one of them started again. (Easy: the picked post's bud keeps his door for one miss more) */
export interface SharedDoorRow { post: { x: number; floor: number }; rooms: string[] }
export interface RoomsRow { rooms: RoomRow[]; crowd?: CrowdRow; shared?: SharedDoorRow[] }

export type MissWhy = 'fall' | 'sit' | 'touch' | string;
/** what he was doing at a place of a try: on his feet, in the air, holding on (a climb, a hang) or sat */
export const DOING = { ground: 0, air: 1, hold: 2, sat: 3 } as const;
/** a try of a room: its places (x, y in px from the room's left and top), what he did at each, how it ended */
export interface Try { n: number; xy: Int16Array; doing: Uint8Array; end: MissWhy | 'made'; secs: number }
export const tryBytes = (t: Try): number => t.xy.byteLength + t.doing.byteLength;

// ───────────────────────────── the faults ─────────────────────────────

type Floorish = Pick<Platform, 'x' | 'y' | 'width' | 'type' | 'broken' | 'soft'> & Partial<Pick<Platform, 'height'>>;
/**
 * The rooms' faults (none: they may be laid): each fits the screen; both its doors stand on hard floor inside it, the door in with room to
 * stand and run; nothing under its foot costs a life before the miss is seen (water, the world's foot); rooms never overlap, and each
 * door out leads into the next room or onto a floor; no flag and no walking animal inside one; the crowd's spot is after them, on a floor
 */
export function roomFaults(row: RoomsRow, st: { platforms: readonly Floorish[]; enemies?: ReadonlyArray<{ x: number; y: number }>; flags?: ReadonlyArray<{ x: number; y: number }>; waterY?: number; spawn?: { x: number; y: number }; posts?: ReadonlyArray<{ x: number; y: number; wilted?: true }> }, world: { width: number; height: number }): string[] {
  const out: string[] = [];
  const R = ROOM;
  const hard = (x: number, y: number, run = 0, dir = 1) => {
    const a = Math.min(x, x + dir * run), b = Math.max(x, x + dir * run);
    let at = a;
    for (const q of [...st.platforms].filter((f) => !f.broken && !f.soft && f.type === 'solid' && Math.abs(f.y - y) < 1).sort((p, q2) => p.x - q2.x)) if (q.x <= at + 0.5 && q.x + q.width > at) at = q.x + q.width;
    return at >= b - 0.5 && at > a;
  };
  const inside = (r: RoomRow, x: number, y: number) => x > r.x0 && x < r.x1 && y > r.top && y < r.bottom + R.under;
  row.rooms.forEach((r, i) => {
    const at = `room ${r.id ?? i + 1}`;
    const w = r.x1 - r.x0, h = r.bottom - r.top;
    if (w > R.w || h > R.h) out.push(`${at}: ${w} x ${h} px, over one screen's ${R.w} x ${R.h}`);
    if (w < 200 || h < 160) out.push(`${at}: ${w} x ${h} px, too small to be a room`);
    if (r.x0 < 0 || r.x1 > world.width || r.top < 0) out.push(`${at}: outside the world`);
    for (const [name, d] of [['door in', r.door], ['door out', r.out]] as const) {
      if (d.x < r.x0 || d.x > r.x1 || d.floor > r.bottom || d.floor - 96 < r.top) out.push(`${at}: its ${name} (${d.x}, ${d.floor}) is not in it`);
      if (!hard(d.x, d.floor)) out.push(`${at}: its ${name} stands on no hard floor`);
    }
    const dir = r.out.x >= r.door.x ? 1 : -1;
    if (!hard(r.door.x, r.door.floor, R.doorFloor, dir)) out.push(`${at}: its door in has no ${R.doorFloor} px of hard floor before it (a miss sets him down there)`);
    if (st.waterY !== undefined && st.waterY < r.bottom + R.clear) out.push(`${at}: water ${st.waterY - r.bottom} px under its foot, under ${R.clear}: a miss would cost a life first`);
    if (world.height + 120 < r.bottom + R.clear) out.push(`${at}: the world ends ${world.height - r.bottom} px under its foot: a miss would cost a life first`);
    // (a way out by the top: a plain hop from its last floor clears the room's top, and there is a floor up there to land on)
    if (r.out.up) {
      if (r.out.floor - r.top > R.upMost) out.push(`${at}: its way out by the top is ${r.out.floor - r.top} px over its last floor, over ${R.upMost}`);
      if (!st.platforms.some((q) => !q.broken && q.type === 'solid' && (q.height ?? 0) < 50 && q.y <= r.top + 4 && q.y > r.out.floor - R.upMost - 4 && q.x < r.out.x + 60 && q.x + q.width > r.out.x - 60)) out.push(`${at}: its way out by the top has no thin floor over it to come up through`);
    }
    const flag = st.flags?.find((f) => inside(r, f.x, f.y));
    if (flag) out.push(`${at}: a flag stands in it (${flag.x}): the door is where he comes back to`);
    const foe = st.enemies?.find((e) => inside(r, e.x, e.y));
    if (foe) out.push(`${at}: a walking animal in it (${Math.round(foe.x)}): it could not start again the same`);
    for (const o of row.rooms.slice(i + 1)) if (o.x0 < r.x1 - 1 && o.x1 > r.x0 + 1 && o.top < r.bottom - 1 && o.bottom > r.top + 1) out.push(`${at}: it overlaps room ${o.id ?? row.rooms.indexOf(o) + 1}`);
  });
  // [ENG-W5F] (a shared door: its rooms are there, two or more, one after the other, in no other's; its post golden, and before the first)
  const taken = new Set<string>();
  for (const g of row.shared ?? []) {
    const at = `the shared door of ${g.rooms.join(', ') || 'no room'}`;
    const ks = g.rooms.map((id) => row.rooms.findIndex((r) => r.id === id));
    ks.forEach((k, n) => { if (k < 0) out.push(`${at}: no room '${g.rooms[n]}'`); });
    if (g.rooms.length < 2) out.push(`${at}: it takes two rooms or more to share one`);
    if (ks.every((k) => k >= 0) && ks.some((k, n) => n > 0 && k !== ks[n - 1] + 1)) out.push(`${at}: its rooms do not follow each other in the level's order`);
    for (const id of g.rooms) { if (taken.has(id)) out.push(`${at}: room ${id} shares a door already`); taken.add(id); }
    const post = st.posts?.find((q) => q.x === g.post.x && Math.abs(q.y - g.post.floor) < 1);
    if (!post) out.push(`${at}: no orchid post at (${g.post.x}, ${g.post.floor})`);
    else if (post.wilted) out.push(`${at}: its post is a wilted one: he could not pick it`);
    const first = row.rooms[ks[0]];
    const from = (d: { x: number; floor: number }) => Math.hypot(d.x - g.post.x, d.floor - g.post.floor);
    if (first && from(first.door) >= from(first.out)) out.push(`${at}: its post stands past room ${first.id}'s door, not before it`);
  }
  if (row.crowd) {
    if (!row.rooms.length) out.push('the crowd: no rooms to remember');
    if (!hard(row.crowd.x, row.crowd.floor)) out.push(`the crowd: its spot (${row.crowd.x}) is on no hard floor`);
    if (row.rooms.some((r) => inside(r, row.crowd!.x, row.crowd!.floor))) out.push('the crowd: its spot is inside a room');
    if (!hard(row.crowd.seat, row.crowd.floor) || row.rooms.some((r) => inside(r, row.crowd!.seat, row.crowd!.floor))) out.push(`the crowd: his own chair (${row.crowd.seat}) is on no hard floor, or inside a room`);
  }
  return out;
}

// ───────────────────────────── a fall ─────────────────────────────

/** has a fall at this height left the room by its foot: a miss */
export const outOfFoot = (r: RoomRow, y: number): boolean => y > r.bottom + ROOM.under;
/** how far left and right he may be in a room with his feet at y: its sides are walls to him, but for its door out while it is open there */
export function roomSides(r: RoomRow, y: number): [number, number] {
  const right = r.out.x >= r.door.x, open = !r.out.up && y <= r.out.floor + 10 && y >= r.out.floor - ROOM.doorHigh;
  return [!right && open ? -Infinity : r.x0 + ROOM.side, right && open ? Infinity : r.x1 - ROOM.side];
}
/**
 * Does a fall from (x, y) in one of these rooms only put him back at its door? Either it is the room's miss (no heart, no life: he is set
 * down there), or he comes down on the very floor its door in stands on. He stands in the room there (W5Rooms.roomAt), its sides hold him on
 * the way down; any other floor under him before its foot is passed, or an open door to fall out by, makes it a fall like any other. For
 * what judges a fall on the stage as laid (levelCheck.ts). `foot`: how far past a floor's end his middle still stands on it
 */
export function fallsToDoor(rooms: readonly RoomRow[], x: number, y: number, floors: ReadonlyArray<Pick<Platform, 'x' | 'y' | 'width'>>, foot: number, from = x): boolean {
  const r = rooms.find((q) => from >= q.x0 && from < q.x1 && y > q.top && y <= q.bottom);
  if (!r) return false;
  // (a door out at his height or under it is open to him somewhere on the way down)
  const [lo, hi] = roomSides(r, y <= r.out.floor + 10 ? r.out.floor : y), at = Math.max(lo, Math.min(hi, x));
  if (at < r.x0 || at >= r.x1) return false;
  let first: Pick<Platform, 'x' | 'y' | 'width'> | null = null;
  for (const f of floors) if (f.y > y && !outOfFoot(r, f.y) && at > f.x - foot && at < f.x + f.width + foot && (!first || f.y < first.y)) first = f;
  return !first || (Math.abs(first.y - r.door.floor) < 1 && r.door.x > first.x && r.door.x < first.x + first.width);
}

// ───────────────────────────── the run ─────────────────────────────

export interface RoomsHost {
  player: PlayerState;
  t: number;
  platforms: readonly Platform[];
  /** a soft seat has hold of him (w5Kit.ts SOFT phase 'held'), and has just let him go */
  held: boolean;
  /** he sits or sinks in (his doing, for the try's path) */
  sat: boolean;
  /** a fresh tap or flick */
  poke: boolean;
  /** set him on his feet at (x, y), everything a try leaves behind gone; `cut` the view goes there at once */
  place(x: number, y: number, o: { cut?: boolean; facing: 1 | -1 }): void;
  /** keep this box in the view */
  frame(box: RoomBox): void;
  /** every piece in the box from its start */
  restart(box: RoomBox): void;
  /** the pieces of a room `secs` on from their first moment (those that can) */
  on?(box: RoomBox, secs: number): void;
  /** [ENG-W5F] is the golden orchid post at (x, floor) still a rest for this miss (asked once a miss: an Easy bud is spent by it) */
  rest?(x: number, floor: number): boolean;
  /** has that post given its orchid and its rest (only asks) */
  spent?(x: number, floor: number): boolean;
  say(text: string, who?: 'Pokey'): void;
  sfx(kind: 'pop' | 'ring' | 'free'): void;
}

interface Kept { q: Platform; x: number; y: number; width: number; height: number; type: Platform['type']; broken: boolean }
const boxOf = (r: RoomRow): RoomBox => ({ x0: r.x0, x1: r.x1, y0: r.top, y1: r.bottom });
/** the part of a room the view keeps: from the air over its highest floor to its foot (its box's empty top asks no view) */
export const roomFrame = (r: RoomRow, tops: readonly number[]): RoomBox => ({ x0: r.x0, x1: r.x1, y0: Math.max(r.top, Math.min(r.door.floor, r.out.floor, ...tops) - ROOM.air), y1: Math.min(r.bottom, Math.max(r.door.floor, r.out.floor, ...tops) + 30) });

export class W5Rooms {
  /** the room he is in (-1 none) */
  at = -1;
  /** seconds since this try began */
  tryT = 0;
  /** tries begun, by room, and the ones kept */
  readonly count: number[];
  readonly tries: Try[][];
  /** the last miss, for its look: where, why, when (game time), and from which door he goes on */
  missed: { x: number; y: number; why: MissWhy; t: number; door: { x: number; y: number } } | null = null;
  /** misses in all */
  misses = 0;
  private readonly kept: Kept[][];
  /** what the view keeps of each room */
  readonly frames: RoomBox[];
  private rec: { xy: number[]; doing: number[]; next: number } | null = null;
  private wasHeld = false;
  private pendingMiss: MissWhy | null = null;
  /** every try at once, while it runs */
  crowd: { room: number; t: number; rate: number; made: Try; others: Try[]; secs: number; /** where in the try that made it he begins (s) */ from: number; home: { x: number; y: number; facing: 1 | -1 } } | null = null;
  /** he takes his own chair: how long since (s), where from, and whether the picture of his tries comes next */
  rest: { t: number; x: number; y: number; next: boolean; said: boolean } | null = null;
  /** when he sat down in it (game time; Infinity: not yet) */
  satAt = Infinity;
  /** he sits in it */
  get seated(): boolean {
    return !!this.rest && this.rest.t >= CROWD.hop;
  }
  private crowdDone = false;
  /** how long he has stood on the floor of the crowd's spot (s) */
  private stood = 0;
  /** THE GOLDEN DOOR: the room whose door in every miss goes back to now, his orchid picked, while he has a room that shares it before him (-1 none): the orchid
   *  hangs over it (w5RoomsLook.ts), so he sees why he is there (the lead, 12-23) */
  golden = -1;
  /** the room he left last, and how long ago (s) */
  left = { room: -1, t: 0 };
  /** WHERE A LINE IS SAID (GuideLine.room, ENG-W5T): the room he is in, or the way between two rooms (-1, then -2, ...: each its own place) */
  here = -1;
  private halls = 1;
  /** the place he has just gone out of, till the engine takes it: its lines go with it, up or waiting */
  private gone: number | undefined = undefined;
  takeGone(): number | undefined {
    const g = this.gone;
    this.gone = undefined;
    return g;
  }
  /** he will be through the next door before a card could be read: her flight in alone takes over half a second, and a card up for five frames
   *  is a flicker. By his speed, so one who stands and thinks near a door still hears it */
  atDoor(p: { x: number; y: number; vx: number }): boolean {
    const r = this.row.rooms[this.at], soon = Math.abs(p.vx) * ROOM.cardTime;
    // (`to`: how far on it is, the way out; past it is there. A hop at the door is at the door)
    const near = (to: number, way: number, floor: number, still: number) => p.y < floor + 90 && p.y > floor - 200 && (to < still || (p.vx * way > 0 && to < soon));
    if (r) { const way = r.out.x >= r.door.x ? 1 : -1; return near((r.out.x - p.x) * way, way, r.out.floor, 40); }
    return this.row.rooms.some((q) => { const way = q.out.x >= q.door.x ? 1 : -1, to = (q.door.x - p.x) * way; return to > 0 && near(to, way, q.door.floor, 0); });
  }
  /** the place a line belongs to: where he is. Null: its thing stands in another room, so it is not said here (a room is one screen: the next one's
   *  butler took the empty room's joke's turn, a door early); it is said once he is in that room */
  lineRoom(thing?: { x0: number; x1: number; y: number }): number | null {
    const i = thing ? this.roomAt((thing.x0 + thing.x1) / 2, thing.y) : -1;
    return i < 0 || i === this.here ? this.here : null;
  }

  constructor(readonly row: RoomsRow, platforms: readonly Platform[]) {
    this.count = row.rooms.map(() => 0);
    this.tries = row.rooms.map(() => []);
    this.kept = row.rooms.map((r) => platforms
      .filter((q) => q.x + q.width > r.x0 && q.x < r.x1 && q.y < r.bottom + ROOM.under && q.y > r.top - 40)
      .map((q) => ({ q, x: q.x, y: q.y, width: q.width, height: q.height, type: q.type, broken: !!q.broken })));
    this.frames = row.rooms.map((r, i) => roomFrame(r, this.kept[i].filter((k) => k.y > r.top && k.y <= r.bottom && k.x < r.x1 && k.x + k.width > r.x0).map((k) => k.y)));
  }

  /** the crowd is on: his thumb is not his (engine.ts w5Controls) */
  get playing(): boolean {
    return !!this.crowd || !!this.rest;
  }
  /** he is free to go on to the door: he has sat in his own chair and seen what there was to see (a level with no such chair: always) */
  get free(): boolean {
    return !this.row.crowd || (this.crowdDone && !this.playing);
  }
  /** the pace the room's pieces run at (1, or the crowd's own) */
  get rate(): number {
    return this.crowd ? this.crowd.rate : 1;
  }
  /** the room (x, y) is in: from its left to its right, over its foot (two stacked rooms share a line: his feet on it are in the upper one) */
  roomAt(x: number, y: number): number {
    return this.row.rooms.findIndex((r) => x >= r.x0 && x < r.x1 && y > r.top && y <= r.bottom);
  }
  /** the room he is in now: in the air he is still in the one he left the ground in while he is within its sides (a hop over its top, a
   *  fall past its foot: that is its miss), on his feet the one he stands in */
  private roomNow(p: PlayerState): number {
    const r = this.row.rooms[this.at];
    if (r && !p.grounded && p.x >= r.x0 && p.x < r.x1 && p.y > r.top - 90) return this.at;
    return this.roomAt(p.x, p.y);
  }

  /** a piece (or a hurt) that would cost him, while he is in a room: taken as a miss. False outside every room */
  miss(why: MissWhy): boolean {
    if (this.crowd) return true;
    if (this.at < 0) return false;
    this.pendingMiss ??= why;
    return true;
  }

  /** the room's sides are walls to him, but for its door out: he never drifts out of the picture from up in it, and the door he came in by
   *  has shut behind him */
  private hold(r: RoomRow, p: PlayerState): void {
    const [lo, hi] = roomSides(r, p.y);
    if (p.x < lo) Object.assign(p, { x: lo, vx: Math.max(0, p.vx) });
    if (p.x > hi) Object.assign(p, { x: hi, vx: Math.min(0, p.vx) });
  }

  private restart(i: number, h: RoomsHost, but?: ReadonlySet<Platform>): void {
    for (const k of this.kept[i]) if (!but?.has(k.q)) Object.assign(k.q, { x: k.x, y: k.y, width: k.width, height: k.height, type: k.type, broken: k.broken, fragileTimer: undefined, regrowAt: undefined });
    h.restart(boxOf(this.row.rooms[i]));
  }

  /** A ROOM HOLDS STILL UNTIL HE IS IN IT: every room near him but the one he is in stands at its first moment, so what he sees from the door
   *  is what he gets (and never a place of the room he is in, where two boxes share one) */
  private holdOthers(dt: number, h: RoomsHost, mine: number): void {
    const p = h.player, own = new Set(mine < 0 ? [] : this.kept[mine].map((k) => k.q));
    this.left.t += dt;
    this.row.rooms.forEach((r, i) => {
      if (i === mine || (i === this.left.room && this.left.t < ROOM.leave)) return;
      if (p.x < r.x0 - ROOM.still || p.x > r.x1 + ROOM.still) return;
      this.restart(i, h, own);
    });
  }

  private begin(i: number): void {
    this.count[i]++;
    this.tryT = 0;
    this.rec = { xy: [], doing: [], next: 0 };
  }

  private end(i: number, end: Try['end']): void {
    const rec = this.rec;
    this.rec = null;
    if (!rec || rec.doing.length < 2) return;
    const t: Try = { n: this.count[i], xy: Int16Array.from(rec.xy), doing: Uint8Array.from(rec.doing), end, secs: (rec.doing.length - 1) / TRY.rate };
    const list = this.tries[i];
    list.push(t);
    // (its latest are kept, and the latest that made it always)
    while (list.length > TRY.keep) {
      const made = list.map((q) => q.end).lastIndexOf('made');
      list.splice(made === 0 ? 1 : 0, 1);
    }
  }

  private record(r: RoomRow, h: RoomsHost, dt: number): void {
    const rec = this.rec, p = h.player;
    if (!rec) return;
    this.tryT += dt;
    // (every try whole up to TRY.secs; past that only a try that may yet make it needs its places, up to TRY.madeSecs)
    if (this.tryT + 1e-6 < rec.next || rec.doing.length > TRY.madeSecs * TRY.rate) return;
    rec.next += 1 / TRY.rate;
    rec.xy.push(Math.round(p.x - r.x0), Math.round(p.y - r.top));
    rec.doing.push(h.sat ? DOING.sat : p.climbing || p.hanging || p.isVineSwinging ? DOING.hold : p.grounded ? DOING.ground : DOING.air);
  }

  step(dt: number, h: RoomsHost): void {
    if (this.crowd) return this.stepCrowd(dt, h);
    if (this.rest) return this.stepRest(dt, h);
    const p = h.player, rooms = this.row.rooms, mine = rooms[this.at];
    this.golden = this.goldenDoor(h);
    // (flung at a side faster than the side is deep, he was through it in one frame, out of the room and falling: he is held first. Set down far off, by a life
    //  lost or a lift, he is not)
    if (mine && p.y > mine.top - 90 && p.y < mine.bottom + ROOM.under + ROOM.clear) {
      const [lo, hi] = roomSides(mine, p.y), step = Math.abs(p.vx) * dt + 2;
      if ((p.x < lo && lo - p.x <= step) || (p.x > hi && p.x - hi <= step)) this.hold(mine, p);
    }
    const now = this.roomNow(p);
    if (now !== this.at) {
      // (out of its door into the next room, or onto the floor past it: he made it. Back out the way he came in: that try is let go)
      if (this.at >= 0) {
        const r = rooms[this.at], out = Math.abs(p.x - r.out.x) < Math.abs(p.x - r.door.x) || now > this.at;
        if (out) this.end(this.at, 'made');
        else this.rec = null;
        this.left = { room: this.at, t: 0 };
      }
      this.at = now;
      this.gone = this.here;
      this.here = now >= 0 ? now : -++this.halls;
      this.pendingMiss = null;
      if (now >= 0) {
        this.restart(now, h);
        // (back in over the way out of a room he has made: no new try. He goes out through its side in the air and drifts back over the line as he
        //  comes down on the door's ledge: that was counted, a try of 0.2 s, and the crowd played it: the cold read of 5-9, 12-23)
        const q = rooms[now], over = Math.abs(p.x - q.out.x) < Math.abs(p.x - q.door.x) && this.tries[now].some((t) => t.end === 'made');
        if (over) this.rec = null;
        else this.begin(now);
      }
    }
    this.holdOthers(dt, h, this.at);
    if (this.at < 0) {
      this.pendingMiss = null;
      this.wasHeld = h.held;
      const c = this.row.crowd;
      this.stood = c && p.grounded && p.x >= c.x && Math.abs(p.y - c.floor) < 6 ? this.stood + dt : 0;
      if (!this.crowdDone && this.stood > CROWD.stood) { this.crowdDone = true; this.rest = { t: 0, x: p.x, y: p.y, next: this.misses > 0 && this.crowdRoom() >= 0, said: false }; }
      return;
    }
    const r = rooms[this.at];
    this.hold(r, p);
    h.frame(this.frames[this.at]);
    this.record(r, h, dt);
    // THE MISSES
    let why = this.pendingMiss;
    if (outOfFoot(r, p.y)) why ??= 'fall';
    if (r.sit === 'wiggle' ? this.wasHeld && !h.held && !h.sat : h.held) why ??= 'sit';
    if (!why && r.touch?.some((b) => p.x + 14 > b.x0 && p.x - 14 < b.x1 && p.y > b.y0 && p.y - 70 < b.y1)) why = 'touch';
    this.wasHeld = h.held || (this.wasHeld && h.sat);
    if (why) this.sendBack(why, h);
  }

  /** [ENG-W5F] the rooms a miss in room i starts again, the one whose door he comes back to first: its own, or all that share its door */
  private sentTo(i: number, h: RoomsHost): number[] {
    const g = this.row.shared?.find((q) => q.rooms.includes(this.row.rooms[i].id ?? ''));
    const ks = g ? g.rooms.map((id) => this.row.rooms.findIndex((r) => r.id === id)) : [];
    return !g || ks[0] === i || (h.rest?.(g.post.x, g.post.floor) ?? true) ? [i] : ks;
  }

  private goldenDoor(h: RoomsHost): number {
    for (const g of this.row.shared ?? []) {
      if (!h.spent?.(g.post.x, g.post.floor)) continue;
      const ks = g.rooms.map((id) => this.row.rooms.findIndex((r) => r.id === id)), l = this.left.room;
      if (ks.includes(this.at) || (this.at < 0 && l < ks[ks.length - 1])) return ks[0];
    }
    return -1;
  }

  private sendBack(why: MissWhy, h: RoomsHost): void {
    const i = this.at, p = h.player, back = this.sentTo(i, h), to = back[0], r = this.row.rooms[to]; // [ENG-W5F: r is the door's room]
    this.pendingMiss = null;
    this.wasHeld = false;
    this.misses++;
    this.missed = { x: p.x, y: Math.min(p.y, this.row.rooms[i].bottom + 10), why, t: h.t, door: { x: r.door.x, y: r.door.floor } };
    if (this.rec && this.rec.doing.length > TRY.secs * TRY.rate) {
      this.rec.doing.length = TRY.secs * TRY.rate;
      this.rec.xy.length = 2 * TRY.secs * TRY.rate;
    }
    this.end(i, why);
    for (const k of back) this.restart(k, h);
    // [ENG-W5F] (rooms back: the view goes there with him at once, as the crowd's does, never a slide past two rooms while his thumb is live)
    h.place(r.door.x, r.door.floor, { ...(to !== i ? { cut: true } : {}), facing: r.out.x >= r.door.x ? 1 : -1 });
    if (to !== i) { this.at = this.here = to; this.left = { room: -1, t: 0 }; }
    h.sfx('pop');
    this.begin(to);
  }

  // ───────────────────────────── every try at once ─────────────────────────────

  /** the room it plays in: the one that took him the most tries (the later of two alike), of those he made it through in a try worth seeing; -1 none */
  crowdRoom(): number {
    let best = -1;
    this.count.forEach((n, i) => {
      if (this.tries[i].some(worthSeeing) && (best < 0 || n >= this.count[best])) best = i;
    });
    return best;
  }

  /** into his chair, his line, and then the picture; or, nothing missed, the door is his (a tap ends any sit) */
  private stepRest(dt: number, h: RoomsHost): void {
    const s = this.rest!, c = this.row.crowd!, p = h.player;
    s.t += dt;
    const u = Math.min(1, s.t / CROWD.hop);
    if (u < 1) {
      Object.assign(p, { x: s.x + (c.seat - s.x) * u, y: s.y - 52 * Math.sin(Math.PI * u), vx: 0, vy: u < 0.5 ? -60 : 60, grounded: false, facing: c.seat < s.x - 8 ? -1 : 1 });
      return;
    }
    Object.assign(p, { x: c.seat, y: c.floor, vx: 0, vy: 0, grounded: true, ducking: true, facing: 1 });
    if (!s.said) {
      s.said = true;
      this.satAt = h.t;
      h.sfx('pop');
      if (c.sits) h.say(c.sits, 'Pokey');
    }
    if (s.t < CROWD.hop + (s.next ? CROWD.read : CROWD.rest) && !(h.poke && s.t > CROWD.hop + CROWD.tap)) return;
    this.rest = null;
    p.ducking = false;
    if (s.next) this.startCrowd(h);
  }

  private startCrowd(h: RoomsHost): void {
    const i = this.crowdRoom();
    const list = this.tries[i];
    const made = list[list.map(worthSeeing).lastIndexOf(true)];
    const lost = list.filter((t) => t.end !== 'made');
    // (over the most drawn: spread over all he kept, the first and the last among them)
    const others = lost.length <= CROWD.most ? lost : Array.from({ length: CROWD.most }, (_, k) => lost[Math.round((k * (lost.length - 1)) / (CROWD.most - 1))]);
    // (the try that made it, whole from where he first goes, in as long as that takes; a very long one its last part)
    const p = h.player, r = this.row.rooms[i], long = made.secs - setsOff(made);
    // (a short one no longer than it and the lost ones take at the slowest: he stood at the far door for two seconds after)
    const most = Math.max(long, ...others.map((q) => q.secs)) / CROWD.slow;
    const secs = Math.min(CROWD.secs, most);
    const rate = Math.min(CROWD.pace, Math.max(CROWD.slow, long / secs)), from = Math.max(0, made.secs - rate * secs);
    this.crowd = { room: i, t: 0, rate, made, others, secs, from, home: { x: p.x, y: p.y, facing: 1 } };
    this.restart(i, h);
    if (from > 0) h.on?.(boxOf(r), from);
    h.place(r.door.x, r.door.floor, { cut: true, facing: r.out.x >= r.door.x ? 1 : -1 });
    // (his own line goes with the room he sat in: hers is up as the picture starts)
    this.gone = this.here;
    this.here = -++this.halls;
    if (this.row.crowd?.say) h.say(this.row.crowd.say);
  }

  private stepCrowd(dt: number, h: RoomsHost): void {
    const c = this.crowd!, r = this.row.rooms[c.room], p = h.player;
    c.t += dt;
    if (c.t > c.secs + CROWD.end || (h.poke && c.t > CROWD.tap)) {
      this.crowd = null;
      this.restart(c.room, h);
      h.place(c.home.x, c.home.y, { cut: true, facing: c.home.facing });
      this.at = this.roomAt(c.home.x, c.home.y);
      // (and he is back in his chair; her line goes with the picture)
      this.gone = this.here;
      this.here = -++this.halls;
      this.rest = { t: CROWD.hop, x: c.home.x, y: c.home.y, next: false, said: true };
      return;
    }
    h.frame(this.frames[c.room]);
    this.holdOthers(dt, h, c.room);
    // (he runs the one that made it himself: his place, his way and his speed as they were, at the crowd's pace)
    const a = tryAt(c.made, c.from + c.t * c.rate), over = c.t >= c.secs;
    const vx = over ? 0 : a.vx;
    Object.assign(p, { x: r.x0 + a.x, y: r.top + a.y, vx: Math.max(-285, Math.min(285, vx)), vy: 0, grounded: a.doing !== DOING.air, climbing: false, hanging: false, isVineSwinging: false, ducking: false });
    if (Math.abs(a.vx) > 20 && !over) p.facing = a.vx > 0 ? 1 : -1;
  }

  /** how much its tries hold now (bytes), and the most they ever can */
  get bytes(): number {
    return this.tries.reduce((s, l) => s + l.reduce((q, t) => q + tryBytes(t), 0), 0);
  }
  get mostBytes(): number {
    return this.row.rooms.length * TRY.bytes * ((TRY.keep - 1) * TRY.secs * TRY.rate + TRY.madeSecs * TRY.rate + 1);
  }
}

/** does he make the room in it, and go somewhere: what the crowd may show */
export function worthSeeing(t: Try): boolean {
  if (t.end !== 'made' || t.secs < CROWD.least) return false;
  const wide = (o: 0 | 1): number => { let lo = Infinity, hi = -Infinity; for (let i = o; i < t.xy.length; i += 2) { lo = Math.min(lo, t.xy[i]); hi = Math.max(hi, t.xy[i]); } return hi - lo; };
  return wide(0) + wide(1) >= CROWD.far;
}
/** how far into a try he first goes anywhere, and a moment before (s) */
export function setsOff(t: Try): number {
  for (let i = 0; i < t.doing.length; i++) if (Math.hypot(t.xy[2 * i] - t.xy[0], t.xy[2 * i + 1] - t.xy[1]) > CROWD.go) return Math.max(0, i / TRY.rate - CROWD.before);
  return 0;
}

/** where a try was `t` s in (px from its room's left and top), how fast it went (px/s), what it was doing, and how long ago it ended (s) */
export function tryAt(t: Try, at: number): { x: number; y: number; vx: number; vy: number; doing: number; over: number } {
  const n = t.doing.length, k = Math.max(0, at * TRY.rate), i = Math.min(n - 1, Math.floor(k)), j = Math.min(n - 1, i + 1), f = Math.min(1, k - i);
  const x0 = t.xy[2 * i], y0 = t.xy[2 * i + 1], x1 = t.xy[2 * j], y1 = t.xy[2 * j + 1];
  const e = i === j ? 0 : f;
  return { x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e, vx: (x1 - x0) * TRY.rate, vy: (y1 - y0) * TRY.rate, doing: t.doing[f > 0.5 ? j : i], over: Math.max(0, at - t.secs) };
}
