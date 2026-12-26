/**
 * roller — A STONE THAT SLEEPS, AND ROLLS WHEN HE LEANS ON IT (ENG-W6HERD's hand, World 7's toy; reference/handoffs/briefs-1223/plan-77.txt). He can push, he
 * can't pull. It thinks once, one breath, before the first push of a ROW; then it rolls for as long as he keeps his shoulder to it. He lets go, it settles, and
 * the next push is a new row. A level lays a room of them in one row (direct/lay.ts Beat.rollers). Pure: no canvas, no engine. Run by pieces/rollerPiece.ts,
 * drawn by rollerArt.ts.
 *
 *   sleep   its eyes are lines
 *   think   his shoulder is to it: it rocks under him, further with every shove. THE FIRST TIME he leans on a stone it takes the world's whole breath, and one eye
 *           opens (three looks, in turn: at him, at the other stone, or shut all the harder). After that it is only half asleep: a shorter breath, and a yawn
 *           (the lead, 12-23). Leave it (LEAN.slack s) and it settles back
 *   roll    it goes, and goes on while he leans. Off a ledge it falls, and does not wake
 *   no      something stands in its way: it says so at once, it never thinks first and then does nothing
 *   in      it lies where it was wanted (its hole, or the hollow): for good
 *
 * THE LEAN WITH EDGES (a room laid `edges`; the lead, 12-23: Sokoban, "you can push and you can't pull, so every push is a promise"): leaned past an edge it tips and
 * drops SQUARE, flush against the face it left, and settles level on whatever is there: floor, another stone, a hole. It never comes up again. Where it lies it is a floor,
 * a step or a lid. It settles in the middle of its
 * CELL. A push that spoils the room is undone: that stone wakes, laughs and trundles back to where it lay before it; out by the door, and the whole room is as it was. On a slope it gets away from his hands: it rolls by itself, and he
 * has to be ahead of it.
 *
 * SHOVE AND CATCH (a room laid `catch`; SCOUT-W7's second way to play it): one shove, one breath, and it rolls BY ITSELF, slowly, till something stops it: a
 * wall, another stone, a hole, or he, standing in its way: it rolls up against his feet and sleeps on. A hollow does not hold it there; he does.
 *
 *   wake, laugh, home   put where he can't get it out again, it wakes, laughs, and trundles back to where the room began. Never a dead end
 */
import { breathNow } from './faceStone.ts';
import { ARMS, armsFloor, type ArmsIds, type ArmsRow } from './stoneArms.ts';

export const LEAN = {
  /** his shoulder may come off it this long and the row goes on (s): a slipping thumb is no new row, or every slip costs a breath */
  slack: 0.5,
  /** the breath of a stone he has woken before (s); the first one is the world's own */
  again: { normal: 0.9, easy: 1.2 },
  /** rolling: how fast (px/s), how quickly it gets there and how quickly it stops when he lets go (px/s²) */
  speed: 175, up: 420, stop: 620,
  gravity: 1700,
  /** shaking its head (s) */
  no: 0.45,
  /** waking, laughing (s); how fast it trundles home (px/s) */
  wake: 0.5, laugh: 1.3, home: 300,
  /** the hop it takes over him, if he stands in its way (px) */
  over: 130,
  /** rocked right over (0.21 radians) it gives him 9 px */
  gives: 42,
  /** he needs this much room beside a stone to put his shoulder to it (px) */
  room: 46,
  /** and this much air over him, under a ledge (he is 89 px tall) */
  air: 100,
  /** after it falls it rolls on to its bed in this long (s) */
  bed: 0.4,
  /** the hollow is this deep (px); the way out opens this long after (s) */
  hollow: 12, opens: 0.5,
} as const;

/** the moments a line can wait on: he has walked round a stone and leans on its other side; one has laughed at him, whole, and lies where it lay before (DIRECT-62: SCOUT-W7's two lines) */
export const STONE_MOMENTS = { round: 'stones:round', laughed: 'stones:laughed' } as const;
export const sleeperMoments = (beats: ReadonlyArray<{ rollers?: readonly RollerRow[] }>): string[] => (beats.some((b) => b.rollers?.some((r) => r.edges?.keeps)) ? Object.values(STONE_MOMENTS) : []);

/** the breath of a row (s): the world's one breath (faceStone.ts) the first time he leans on a stone, `again` once he has woken it */
export const leanBreath = (easy: boolean, met: number): number => (met ? LEAN.again[easy ? 'easy' : 'normal'] : breathNow(easy));
/** what its face does in the breath: the first time, `him`, `other` (it looks at the stone beside it) and `hard` (a peep, and shut all the harder) in turn; after that a yawn, and now and then `hard` */
export type LeanFace = 'him' | 'other' | 'hard' | 'yawn';
const FIRST: readonly LeanFace[] = ['him', 'other', 'hard'], AGAIN: readonly LeanFace[] = ['yawn', 'yawn', 'hard'];
/** `met`: how often he has woken this one, `turn`: how many of the room he had woken for the first time before it */
export const leanFace = (met: number, turn: number): LeanFace => (met ? AGAIN[(met - 1) % AGAIN.length] : FIRST[turn % FIRST.length]);

/** shove and catch (SCOUT-W7's PLAN-77, 12-23). At 110 px/s on a bare floor he stood waiting 3.5 s for every catch, so there it is 170; where he has to wake another stone on
 *  the way, both breaths have to go by first, and the floor is moss: slow */
export const CATCH = {
  /** it rolls by itself this fast (px/s), and gets there this quickly (px/s²) */
  speed: { normal: 170, easy: 140 }, moss: { normal: 110, easy: 90 }, up: 300,
  /** in moss it lies this much deeper (px) */
  sinks: 4,
  /** a shove is his shoulder to it this long (s): brushing past does not set it off. The way it came, longer: caught, it lies against him, and to hop back over it
   *  his thumb presses into it first; at a quarter second that sent it off the wrong way every time */
  shove: 0.25, back: 0.8,
  /** a hollow is a worn place this wide (px): the stone sleeps in it when its middle is over it */
  worn: 90,
  /** a big one lies where it is no use to anybody: it laughs and goes back after this long (s; a child who thinks can see it alone first). The little one, at once */
  lost: { normal: 4, easy: 0 },
  /** a breath after the little one sleeps where it was wanted, the wall opens, in this long (s) */
  opens: 1.1,
} as const;

/** THE LAUGH IS WHOLE ONLY THE FIRST TIME IN A ROOM (SCOUT-W7, 12-23): whoever tries things out hears it ten times a level. From the second wrong push on: `after` of the breath, awake
 *  and a chuckle (s), home this fast (px/s) and in no less than `least` s: under 4 s in all, from the push to where it lay. Out of the room and in again, the first is whole again */
export const SHORT = { after: 0.5, wake: 0.25, laugh: 0.6, home: 600, least: 0.35 } as const;
/** the lean with edges */
export const EDGE = {
  /** it tips over the edge in this long (s) */
  tip: 0.24,
  /** away from his hands on a slope: this fast (px/s), and gets there this quickly (px/s²) */
  slide: { normal: 175, easy: 145 }, away: 240,
} as const;

/** one stone: its left side's x, the floor it lies on, how wide and high it is (over 50: lower is no wall to him). `little`: the one he brings home */
export interface RollerStone { id: string; x: number; floor: number; size: number; little?: true; /** its own way home, if it is not the room's: a shove that way is a quick one */ way?: 1 | -1; /** its bed further on: once it has fallen on to this floor it lies here, and this is its home from then */ bed?: { x: number; floor: number } }
export interface RollerRow {
  /** the way home lies: 1 right, -1 left */
  way: 1 | -1;
  stones: RollerStone[];
  /** holes in the floor, and whose they are: that one fills it and is a floor; another lies in it and has to be let out */
  holes: ReadonlyArray<{ x0: number; x1: number; top: number; foot: number; /** nobody's: whoever falls in has to be let out */ of?: string }>;
  /** the hollow the little one belongs in (its middle), and the wall that goes down when it lies there */
  hollow?: { x: number; of: string; floor?: number };
  gate?: Wall;
  /** the lean with edges. A room is cells of `cell` px from its left end; `base`: the floor its heights are counted from. `keeps`: every arrangement of its stones it can still be done
   *  from, as `lies` writes it (a solver's: DIRECT-54's edges.py); any other is spoiled. Unset: none is. `slope`: from x0 at y0 down to x1 at y1. `view`: the top and the foot of the
   *  room. `vines`: the ways up on to its ledges, drawn behind the stones */
  edges?: { /** the great hand lies on this floor (its upper left; heavyStone.ts, 400 x 160): a picture only */ hand?: { x: number; y: number }; bounds: readonly [number, number]; cell: number; base: number; keeps?: readonly string[]; next?: NextTable; slope?: Slope; view: readonly [number, number]; /** the picture is as high as the room's from here on already, on the walk before it (x), and this much higher (px): something to see stands by the way */ walk?: { from: number; over: number }; vines?: ReadonlyArray<{ x: number; top: number; bottom: number }>; /** after its wall: the long way down, and the arms (stoneArms.ts) */ arms?: ArmsRow; /** ONE LEAN A FLOOR (the little one's run: SCOUT-W7, 12-23): once he has woken it, it rolls on without him, to the next edge and over, or a wall, or into its hollow; there it looks up at him before it sleeps. A wall turns it round, once a lean: in a far corner nobody could get behind it (SCOUT-W7) */ runs?: true };
  /** played as shove and catch: the little one sleeps in the hollow only if it is stopped there; that opens the wall. `rest`: where a big one, stopped by a wall, is wanted (its left
   *  side's x). `bounds`: the room's two ends, walls to its stones even when they stand open */
  catch?: { of: string; hollow: { x: number; floor: number }; gate?: Wall; rest?: ReadonlyArray<{ of: string; x: number }>; bounds: readonly [number, number]; /** moss on the floor, x to x: a stone rolls slowly there */ moss?: ReadonlyArray<readonly [number, number]> };
}
export interface Slope { x0: number; x1: number; y0: number; y1: number }
export const slopeAt = (q: Slope, x: number): number => q.y0 + ((q.y1 - q.y0) * Math.max(0, Math.min(1, (x - q.x0) / (q.x1 - q.x0))));
export interface Wall { x: number; w: number; floor: number; h: number }
export interface RollerLaid extends RollerRow { ids: Record<string, number>; gateId?: number; armIds?: ArmsIds }

export type RollerPhase = 'sleep' | 'think' | 'roll' | 'no' | 'tip' | 'fall' | 'bed' | 'in' | 'wake' | 'laugh' | 'home';
export interface RollerRun {
  phase: RollerPhase; t: number;
  /** it runs by itself, and a wall has turned it round since he leaned on it */
  turned?: boolean;
  /** it runs by itself and Pokey is in its way: how long it has waited for him (s), and where; hopping over him, it rolls on as it lands */
  waits?: number; waitX?: number; on?: boolean;
  /** not the room's first wrong push any more: a chuckle, and quickly home (SHORT). Unset: it laughs because he left */
  short?: boolean;
  /** left side and top (px), speed along and down */
  x: number; y: number; v: number; vy: number;
  dir: 1 | -1;
  /** seconds his shoulder has been off it */
  slack: number;
  /** the breath this row takes (s), and how much of it he has leaned */
  breath: number;
  /** how often he has woken it, and what its face does in this breath */
  met: number;
  face: LeanFace;
  /** how far it has rolled (px, + right): what turns it */
  rolled: number;
  home: { x: number; floor: number };
  /** where a move of its own set out from */
  from: { x: number; y: number };
  /** he stands between it and its bed: it hops right over him on the way */
  over: boolean;
  /** seconds of a shove so far */
  hold: number;
  /** where it lies it is no use: seconds till it laughs (NaN: it is) */
  lost: number;
  /** it has got away from his hands */
  loose: boolean;
  /** where it tips to, or settles (its left side); where it lay before this push */
  to: number;
  last: { x: number; floor: number };
  /** he has leaned it out of its hollow again: it is on its way to the arms */
  gone: boolean;
}
export type RollerEvent = 'lean' | 'go' | 'let' | 'settle' | 'no' | 'drop' | 'land' | 'in' | 'wake' | 'laugh' | 'home' | 'caught' | 'turn' | 'over' | 'sits' | null;

export const newRollerRun = (s: RollerStone): RollerRun => ({ phase: 'sleep', t: 0, x: s.x, y: s.floor - s.size, v: 0, vy: 0, dir: 1, slack: 0, breath: 0, met: 0, face: 'him', rolled: 0, home: { x: s.x, floor: s.floor }, from: { x: s.x, y: 0 }, over: false, hold: 0, lost: NaN, loose: false, to: 0, last: { x: s.x, floor: s.floor }, gone: false });
/** is it there to lean on, stand on and bump into */
export const solidNow = (r: RollerRun): boolean => r.phase !== 'home';

/** what stands round a stone: the floors under it and the walls beside it (the other stones among them) */
export interface Around {
  /** the top of what lies under x, from y down (Infinity: nothing) */
  under(x: number, y: number): number;
  /** the nearest wall's side, from the stone's own side at x, this way, for a body between top and foot */
  wall(x: number, dir: 1 | -1, top: number, foot: number, stones: boolean): number;
  /** the end, this way, of the floor at y that lies just behind x */
  edge(x: number, y: number, dir: 1 | -1): number;
  /** another stone lies on its back; he is in the air or on the floor under y between x0 and x1 */
  loaded(): boolean;
  below(x0: number, x1: number, y: number): boolean;
  /** how far off his feet are, in its way (px; Infinity: he is not) */
  off(): number;
  easy: boolean;
  /** its room's wall is down */
  open: boolean;
}

/** can it be of any use where it lies: is there room for him behind it, on the side he must lean from, and nothing asleep right in front of it */
export function stuck(row: RollerRow, s: RollerStone, r: RollerRun, a: Around): boolean {
  const top = r.y, foot = r.y + s.size, back = row.way > 0 ? r.x : r.x + s.size, front = row.way > 0 ? r.x + s.size : r.x;
  if (row.holes.some((h) => h.of !== s.id && r.x + s.size / 2 > h.x0 && r.x + s.size / 2 < h.x1 && foot > h.top + 4)) return true;
  if (Math.abs(back - a.wall(back, -row.way as 1 | -1, top, foot, true)) < LEAN.room) return true;
  // (another roller right in front of it: neither can be leaned on from this side any more)
  const plain = a.wall(front, row.way, top, foot, false), any = a.wall(front, row.way, top, foot, true);
  return Math.abs(any - front) < LEAN.room && Math.abs(any - plain) > 1;
}

/** one fixed step. `push`: the way his shoulder is to it now, 0 not at all. `clear`: nobody stands where it would lie down again at home; `his`: his x */
export function stepRoller(row: RollerRow, s: RollerStone, r: RollerRun, dt: number, push: -1 | 0 | 1, breath: number, a: Around, clear: boolean, his = NaN, face: LeanFace = 'him', play: { easy: boolean; /** how far off his feet are, in its way (px; Infinity: he is not) */ off: number } | null = null): RollerEvent {
  let ev: RollerEvent = null;
  const go = (phase: RollerPhase, e: RollerEvent = null) => { r.phase = phase; r.t = 0; if (e) ev = e; };
  const side = (d: 1 | -1) => (d > 0 ? r.x + s.size : r.x), space = (d: 1 | -1) => (a.wall(side(d), d, r.y, r.y + s.size, true) - side(d)) * d;
  /** it lies still now: is it of any use here */
  const E = row.edges;
  /** it lies down where it is: in its hollow it is home, however it got there; anywhere else it sleeps */
  const down = (e: RollerEvent) => {
    const h = r.gone ? (far ? { x: arms.x, floor: arms.floor } : undefined) : row.hollow;
    if (E && h && row.hollow?.of === s.id && Math.abs(r.x + s.size / 2 - h.x) < 1 && Math.abs((h.floor ?? NaN) - r.y - s.size) < 2) go('in', 'in'); else go('sleep', e);
  };
  /** a room with edges: to the middle of the cell it is nearest */
  const settle = (e: RollerEvent) => {
    // (on that way it lies where he let go; over the hollow, in it)
    if (far) { r.v = 0; r.from = { x: r.x, y: r.y }; r.to = Math.abs(r.x + s.size / 2 - arms.x) < 30 ? arms.x - s.size / 2 : r.x; if (Math.abs(r.to - r.x) < 0.5) down(e); else go('bed'); return; }
    r.v = 0; r.from = { x: r.x, y: r.y }; r.to = cellAt(E!, r.x + s.size / 2) - s.size / 2; if (Math.abs(r.to - r.x) < 0.5) { r.x = r.to; down(e); } else go('bed'); };
  // (one that got away and was not caught: no riddle to look at, it laughs at once)
  const rest = (e: RollerEvent) => { const ran = r.loose; r.v = 0; r.loose = false; if (E && ran) { go('sleep', e); r.lost = 0; } else if (E) settle(e); else if (stuck(row, s, r, a)) go('wake', 'wake'); else go('sleep', e); };
  // (past its own hollow, on the way to the arms: another slope, another hollow, and no cells)
  const arms = E?.arms, far = !!arms && r.gone && r.x + s.size / 2 > arms.way.x0 - 40, slope = far ? arms.way : E?.slope, onSlope = () => !!slope && r.x + s.size / 2 > slope.x0 && r.x + s.size / 2 < slope.x1;
  r.slack = push === r.dir ? 0 : r.slack + dt;
  // (the breath is the time his shoulder is to it: while his thumb slips it waits for him, and never goes by itself)
  if (r.phase !== 'think' || r.slack === 0) r.t += dt;
  /** it stands and waits for Pokey: true once that has been a breath, all told, about here. (It always ends: stood against his feet it waited for ever, and there was no leaning on it. ENG-BOTS2) */
  const waited = () => {
    if (r.waits === undefined || Math.abs(r.x - r.waitX!) > s.size) { r.waits = 0; r.waitX = r.x; }
    r.v = 0;
    if (r.waits < breathNow(a.easy)) return false;
    r.waits = undefined; return true;
  };
  if (play && (r.phase === 'sleep' || r.phase === 'think' || r.phase === 'roll')) {
    if (r.phase === 'think') r.t += r.slack === 0 ? 0 : dt; // (its own breath: he may be gone)
    if (r.phase === 'sleep') {
      if (r.lost >= 0 && (r.lost -= dt) < 0) { r.lost = NaN; go('wake', 'wake'); return ev; }
      r.hold = push ? (push === r.dir ? r.hold : 0) + dt : 0;
      if (push) r.dir = push;
      if (r.hold < (r.dir === (s.way ?? row.way) ? CATCH.shove : CATCH.back)) return null;
      r.hold = 0;
      if (space(r.dir) < 1) { go('no', 'no'); return ev; }
      // (too late with it, it is back where it lay before this shove: a row lost, no more)
      r.lost = NaN; r.home = { x: r.x, floor: r.y + s.size }; r.breath = breath; r.face = face; go('think', 'lean');
    } else if (r.phase === 'think') {
      if (r.t >= r.breath - dt * 0.01) { r.v = 0; r.met++; go('roll', 'go'); }
    } else {
      const most = CATCH[onMoss(row, s, r) ? 'moss' : 'speed'][play.easy ? 'easy' : 'normal'];
      r.v = r.v > most ? Math.max(most, r.v - CATCH.up * dt) : Math.min(most, r.v + CATCH.up * dt);
      const room = Math.max(0, space(r.dir)), d = Math.min(r.v * dt, room, Math.max(0, play.off));
      r.x += d * r.dir; r.rolled += d * r.dir;
      const mid = r.x + s.size / 2, foot = r.y + s.size;
      if (a.under(mid, foot - 4) > foot + 1) { r.vy = 0; go('fall', 'drop'); }
      else if (play.off - d < 0.5) { r.v = 0; go('sleep', 'caught'); }
      // (a wall stopped it, not he. The little one out of its hollow: a row lost. A big one that is wanted there lies well; one that is not, and against plain stone, laughs in the end)
      else if (room - d < 0.5) {
        r.v = 0;
        if (s.little && !inHollow(row, s, r)) { go('wake', 'wake'); return ev; }
        go('sleep', 'settle');
        const plain = Math.abs(a.wall(side(r.dir), r.dir, r.y, r.y + s.size, false) - side(r.dir)) < 1, wanted = s.little || row.catch!.rest?.some((q) => q.of === s.id && Math.abs(q.x - r.x) < 6);
        if (plain && !wanted) r.lost = CATCH.lost[play.easy ? 'easy' : 'normal'];
      }
    }
    return ev;
  }
  if (r.phase === 'in' && arms && !r.gone && a.open && push > 0) {
    // (his last push: out of its hollow, and on)
    r.gone = true; r.dir = 1; r.slack = 0; r.breath = breath; r.face = face; r.last = { x: r.x, floor: r.y + s.size }; go('think', 'lean');
  } else if (r.phase === 'sleep') {
    // (with another on its back it can't go home yet: it waits for that one)
    if (r.lost >= 0 && (r.lost -= dt) < 0) { if (E && a.loaded()) r.lost = 0.05; else { r.lost = NaN; go('wake', 'wake'); return ev; } }
    // (asleep against his feet on a slope: he steps aside, and it is off again)
    if (onSlope() && a.off() > 6) { r.dir = slope!.y1 > slope!.y0 ? 1 : -1; r.loose = true; r.v = 0; go('roll', 'go'); return ev; }
    // (it has spoiled the room, and he leans on it again: it laughs now, so it is never more than one push. Not to the thumb still on it from before)
    if (E && r.lost >= 0) { if (!push) r.hold += dt; else if (r.hold > 0.15) { r.lost = NaN; go('wake', 'wake'); return ev; } return null; }
    if (!push) return null;
    r.dir = push; r.slack = 0;
    // (up a slope it can't go: it thought about it 2 s, rolled one frame, slept, and thought again, for ever)
    if (space(push) < 1 || (E && a.loaded()) || (onSlope() && push === (slope!.y1 > slope!.y0 ? -1 : 1))) go('no', 'no');
    else { r.breath = breath; r.face = face; r.lost = NaN; r.turned = false; r.waits = undefined; r.last = { x: r.x, floor: r.y + s.size }; go('think', 'lean'); }
  } else if (r.phase === 'no') {
    // (it has said no: it says it again only to a new shove)
    if (r.t >= LEAN.no && r.slack > 0.1) { if (E && !onSlope()) settle('settle'); else go('sleep'); }
  } else if (r.phase === 'think') {
    // (let go in the first half of its breath he has not woken it yet)
    if (r.slack > LEAN.slack || push === -r.dir) { if (r.t > r.breath / 2) r.met++; go('sleep', 'let'); }
    else if (r.t >= r.breath - dt * 0.01) { r.v = 0; r.met++; go('roll', 'go'); }
  } else if (r.phase === 'roll') {
    if (onSlope() && !r.loose) { r.loose = true; r.dir = slope!.y1 > slope!.y0 ? 1 : -1; }
    const runs = !!E?.runs && !r.gone && !r.loose;
    if (runs && r.waits !== undefined) r.waits += dt;
    if (runs) r.v = Math.min(LEAN.speed, r.v + LEAN.up * dt);
    else if (r.loose) r.v = Math.min(EDGE.slide[a.easy ? 'easy' : 'normal'], r.v + EDGE.away * dt);
    else r.v = push === r.dir ? Math.min(LEAN.speed, r.v + LEAN.up * dt) : Math.max(0, r.v - LEAN.stop * dt);
    const off = r.loose || runs ? a.off() : Infinity, d = Math.min(r.v * dt, Math.max(0, space(r.dir)), Math.max(0, off)), hollow = r.gone ? (far ? arms.x - s.size / 2 : NaN) : row.hollow?.of === s.id && (row.hollow.floor === undefined || Math.abs(row.hollow.floor - r.y - s.size) < 2) ? row.hollow.x - s.size / 2 : NaN, was = r.x;
    r.x += d * r.dir; r.rolled += d * r.dir;
    if (far) r.y = armsFloor(arms, r.x + s.size / 2, true) - s.size;
    else if (slope) { const x = r.x + s.size / 2; if (x > slope.x0 - 1 && Math.abs(slopeAt(slope, x) - r.y - s.size) < 16) r.y = slopeAt(slope, x) - s.size; }
    // (away from his hands, a hollow does not hold it. He does, and over the hollow it stays)
    // (it runs up against his feet: it waits there, and is off again as he steps aside. A breath, and it hops over him and rolls on: into its hollow, or to the edge, if that is nearer)
    if (runs && off - d < 0.5 && waited()) {
      const half = s.size / 2, foot = r.y + s.size, past = his + r.dir * (half + 22), ends = a.under(past, foot - 4) > foot + 1 ? a.edge(r.x + half, foot, r.dir) + r.dir * 4 : past, bed = hollow + half, to = (bed - r.x - half) * r.dir > 0 && (ends - bed) * r.dir > 0 ? bed : ends;
      if ((to - r.x - half) * r.dir <= space(r.dir)) { r.home = { x: to - half, floor: foot }; r.from = { x: r.x, y: r.y }; r.over = r.on = true; go('home', 'over'); return ev; }
      // (no room for it behind him: he is its wall)
      if (r.turned) rest('settle'); else { r.turned = true; r.dir = -r.dir as 1 | -1; ev = 'turn'; }
      return ev;
    }
    if (r.loose && off - d < 0.5) { r.v = 0; r.loose = false; if (!far && Math.abs(r.x - hollow) <= CATCH.worn / 2) { ev = 'in'; r.phase = 'in'; r.t = 0; } else go('sleep', 'caught'); return ev; }
    if (!r.loose && (was - hollow) * (r.x - hollow) <= 0) { r.x = hollow; r.v = 0; go('in', 'in'); return ev; }
    // (there: against the hand, as it lay against him)
    if (far && Math.abs(r.x - hollow) < 3) { r.x = hollow; r.y = arms.floor - s.size; r.v = 0; r.loose = false; go('in', 'in'); return ev; }
    const mid = r.x + s.size / 2, foot = r.y + s.size;
    if (E && !far && !onSlope() && a.under(mid, foot - 4) > foot + 1) {
      // (past the edge: does it go down there, or is the gap too narrow for it, and it rolls on over? Never on to him)
      const e = a.edge(mid, foot, r.dir), wide = Math.abs(a.wall(e, r.dir, foot + 6, foot + 14, true) - e) >= s.size - 0.5, to = cellAt(E, e + r.dir * 2) - s.size / 2;
      if (wide && a.below(Math.min(to, e), Math.max(to + s.size, e), foot) && !(runs && waited())) { if (runs) { r.rolled -= r.x - was; r.x = was; } else r.x = e - s.size / 2 - r.dir; r.v = 0; r.loose = false; if (!runs) go('no', 'no'); return ev; }
      if (wide) { r.from = { x: r.x, y: r.y }; r.to = to; r.v = 0; r.loose = false; go('tip', 'drop'); return ev; }
    } else
    if (!E && a.under(mid, foot - 4) > foot + 1) { r.vy = 0; go('fall', 'drop'); return ev; }
    if (space(r.dir) < 0.5 && runs && !r.turned && Math.abs(a.wall(side(r.dir), r.dir, r.y, r.y + s.size, false) - side(r.dir)) < 1) { r.turned = true; r.dir = -r.dir as 1 | -1; r.v = 0; return 'turn'; }
    if (space(r.dir) < 0.5) rest('no');
    else if (!runs && r.v <= 0 && r.slack > LEAN.slack) rest('settle');
  } else if (r.phase === 'tip') {
    const u = Math.min(1, r.t / EDGE.tip), x = r.from.x + (r.to - r.from.x) * u;
    r.rolled += x - r.x; r.x = x;
    if (u >= 1) { r.vy = 0; go('fall'); }
  } else if (r.phase === 'fall' && E) {
    r.vy += LEAN.gravity * dt;
    const at = r.y + s.size - 4, floor = Math.min(a.under(r.x + 6, at), a.under(r.x + s.size / 2, at), a.under(r.x + s.size - 6, at));
    r.y += r.vy * dt;
    if (r.y + s.size < floor) return ev;
    r.y = floor - s.size; r.vy = 0;
    if (row.hollow?.of === s.id && Math.abs(r.x + s.size / 2 - row.hollow.x) <= CATCH.worn / 2 && Math.abs((row.hollow.floor ?? NaN) - floor) < 2) { go('in', 'in'); return ev; }
    go('sleep', 'land');
  } else if (r.phase === 'fall') {
    r.vy += LEAN.gravity * dt;
    const mid = r.x + s.size / 2, hole = row.holes.find((h) => mid > h.x0 && mid < h.x1);
    // (over a hole it drops in straight, its sides clear of the hole's; off a ledge it sails on)
    if (hole) r.x += (Math.max(hole.x0 + 1, Math.min(hole.x1 - 1 - s.size, r.x)) - r.x) * Math.min(1, dt * 18);
    else { const d = Math.min(Math.max(60, r.v) * dt, Math.max(0, space(r.dir))) * r.dir; r.x += d; r.rolled += d; }
    const floor = a.under(r.x + s.size / 2, r.y + s.size - 4);
    r.y += r.vy * dt;
    if (r.y + s.size < floor) return ev;
    r.y = floor - s.size; r.vy = 0;
    if (hole && hole.of === s.id) { r.x = (hole.x0 + hole.x1 - s.size) / 2; r.v = 0; go('in', 'in'); }
    else if (hole) { r.v = 0; go('wake', 'wake'); }
    else if (s.bed && Math.abs(s.bed.floor - floor) < 1) { r.home = { ...s.bed }; r.from = { x: r.x, y: r.y }; go('bed', 'land'); }
    else { go('roll', 'land'); r.slack = LEAN.slack; }
  } else if (r.phase === 'bed') {
    const u = Math.min(1, r.t / LEAN.bed), x = r.from.x + ((E ? r.to : r.home.x) - r.from.x) * (1 - (1 - u) ** 2);
    r.rolled += x - r.x; r.x = x;
    if (u >= 1) { r.v = 0; down('settle'); }
  } else if (r.phase === 'wake') {
    if (E) r.home = { ...r.last };
    if (r.t >= (r.short ? SHORT.wake : LEAN.wake)) go('laugh', 'laugh');
  } else if (r.phase === 'laugh') {
    if (r.t >= (r.short ? SHORT.laugh : LEAN.laugh)) { r.from = { x: r.x, y: r.y }; r.over = (his - r.x - s.size / 2) * (his - r.home.x - s.size / 2) < 0 || !clear; go('home', 'home'); }
  } else if (r.phase === 'home') {
    const y1 = r.home.floor - s.size, far = Math.abs(r.home.x - r.from.x), T = r.short && !r.on ? Math.max(SHORT.least, far / SHORT.home) : Math.max(0.5, far / LEAN.home), u = Math.min(1, r.t / T), x = r.from.x + (r.home.x - r.from.x) * u;
    // (up out of the hole in one hop, then along the floor)
    const lift = Math.min(1, u * 4), hop = r.over ? LEAN.over * Math.sin(u * Math.PI) : r.from.y > y1 + 2 ? 34 * Math.sin(lift * Math.PI) : 0;
    r.rolled += x - r.x; r.x = x; r.y = r.from.y + (y1 - r.from.y) * lift - hop;
    if (u >= 1) { r.y = y1; if (clear && r.on) { r.on = false; r.v = 0; go('roll', 'land'); } else if (clear) go('sleep', 'settle'); }
  }
  return ev;
}

/** THE CATCH IN SIGHT (READ-1, 12-23: sideways the hollow lay under PUNCH and JUMP, upright at the edge, and whoever missed never saw why): from him to the place behind the hollow, or to the
 *  stone once it has rolled by, the phone held sideways, all of it left of the buttons
 *  in the corner, which cover the last `buttons` of the width. The view may open this wide for it (bossCamera.ts GIANT_FRAME.max is 1.65: too narrow upright for a slope 480 px long) */
export const SLIDE_VIEW = { stand: 84, buttons: 0.23, opens: 2.3, foot: 0.66 } as const;
/** `view`: how much of the world is across the screen now (px), the phone held sideways; 0 upright, where the frame's `foot` lifts the floor over the buttons */
export function slideView(his: number, front: number, hollow: number, view: number): { x0: number; x1: number } {
  return { x0: Math.min(his - 19, hollow - 200), x1: Math.max(hollow + SLIDE_VIEW.stand, front, his + 19) + SLIDE_VIEW.buttons * view };
}
/** the picture of a room where he runs by himself: him and Pokey, and it comes down with the two of them; `wide` px of the floor, from `x0` if he is in that. As it begins, the whole
 *  room. (Upright, a room wider than the picture cut him off at the one moment he looks up) */
export function runView(r: RollerRun, s: RollerStone, him: { x: number; y: number }, x0: number, wide: number, [top, foot]: readonly [number, number]): { x0: number; x1: number; y0: number; y1: number } {
  const mid = r.x + s.size / 2, lo = Math.min(mid - 60, him.x - 40), hi = Math.max(mid + 60, him.x + 40), off = r.phase !== 'sleep' && r.phase !== 'think' && r.phase !== 'no', begun = Math.abs(r.y + s.size - s.floor) > 2 || off;
  // (both, if both go in; else, while he moves or looks, him)
  const from = hi - lo <= wide ? Math.max(hi - wide, Math.min(lo, x0)) : off ? Math.max(mid + 60 - wide, Math.min(mid - 60, x0)) : x0;
  return { x0: from, x1: from + wide, y0: begun ? Math.max(top, Math.min(him.y, r.y + s.size) - 190) : Math.min(top, him.y - 96), y1: Math.max(him.y, foot) + 50 };
}
/** the middle of the cell x is in */
export const cellAt = (E: { bounds: readonly [number, number]; cell: number }, x: number): number => { const k = Math.floor((Math.max(E.bounds[0] + 1, Math.min(E.bounds[1] - 1, x)) - E.bounds[0]) / E.cell); return E.bounds[0] + (k + 0.5) * E.cell; };
/** how the room's stones lie, in words a solver writes too: 'L120,0 S360,-80' (the little one, then the big ones; the middle from the room's left end, the height it lies on) */
/** THE RIGHT ONE STIRS: from an arrangement (as `lies` writes it), the stone that is next, written the same way, and which way it goes (1 right). DIRECT-54's next.json */
export type NextTable = Readonly<Record<string, readonly [string, 1 | -1]>>;
/** after so many wrong pushes from one arrangement the one that is next opens an eye toward its edge: no word, no arrow (the lead, 12-23) */
export const STIR = { after: { normal: 2, easy: 1 }, opens: 0.5 } as const;
export function lies(E: { bounds: readonly [number, number]; base: number }, all: ReadonlyArray<{ s: RollerStone; r: RollerRun }>): string {
  return all.map(({ s, r }) => `${s.little ? 'L' : 'S'}${Math.round(r.x + s.size / 2 - E.bounds[0])},${Math.round(E.base - r.y - s.size)}`).sort().join(' ');
}
/** is moss under it */
export const onMoss = (row: RollerRow, s: RollerStone, r: RollerRun): boolean => !!row.catch?.moss?.some((m) => r.x + s.size / 2 >= m[0] && r.x + s.size / 2 <= m[1]) && r.phase !== 'in';
/** does it lie over the hollow it belongs in */
export const inHollow = (row: RollerRow, s: RollerStone, r: RollerRun): boolean => row.catch?.of === s.id && Math.abs(r.x + s.size / 2 - row.catch.hollow.x) <= CATCH.worn / 2 && Math.abs(r.y + s.size - row.catch.hollow.floor) < 2;

/** how it looks now: each eye's lid (0 a line .. 1 a round hole: the near one, on his side, and the far one), where it looks (at him 1, up and away 0),
 *  how far it rocks (radians, + the way he leans), how hard it laughs (0..1), and its breath in (0..1) */
export interface RollerLook { near: number; far: number; at: number; rock: number; laugh: number; swell: number; /** it looks at the stone beside it, not at him */ other: boolean; /** eyes screwed shut, and a yawn (0..1) */ squeeze: number; yawn: number }
const ease = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
export function rollerLook(r: RollerRun): RollerLook {
  const o: RollerLook = { near: 0, far: 0, at: 1, rock: 0, laugh: 0, swell: 0.5 - 0.5 * Math.cos(r.t * 1.6), other: false, squeeze: 0, yawn: 0 };
  if (r.phase === 'think') {
    const u = Math.min(1, r.t / r.breath);
    // (each shove rocks it a little further over, and it comes back a little less: he feels it start to give. The last one takes it)
    const shove = Math.max(1, Math.round(r.breath / 0.55)), k = u * shove, w = Math.sin((k % 1) * Math.PI);
    o.rock = r.dir * (0.03 * u + (0.05 + 0.13 * u) * w);
    o.swell = ease(u);
    // (whatever its face does, something on it moves on the very next frame: it has felt him)
    const opens = ease(r.t / 0.12);
    if (r.face === 'yawn') { o.yawn = ease(r.t / 0.18) * (0.35 + 0.65 * ease((u - 0.1) / 0.35)) * (1 - ease((u - 0.7) / 0.25)); o.squeeze = o.yawn * 0.6; o.swell = o.yawn; }
    else if (r.face === 'hard') { o.near = u < 0.3 ? opens : 1 - ease((u - 0.3) / 0.08); o.squeeze = ease((u - 0.36) / 0.1) * (1 - ease((u - 0.92) / 0.08)); }
    // (one eye opens and looks at him, or at him and then a long look at the one beside it: it thinks; it thinks better of it)
    else { o.near = u < 0.72 ? opens : 1 - ease((u - 0.72) / 0.2); o.other = r.face === 'other' && u > 0.22; o.at = o.other || u < 0.5 ? 1 : 1 - ease((u - 0.5) / 0.12); }
  } else if (r.phase === 'roll' && r.v === 0 && r.waits !== undefined) { o.near = o.far = ease((r.waits - 0.1) / 0.15); } // (it waits for him to get out of its way, and looks at him)
  else if (r.phase === 'no') { const u = Math.min(1, r.t / LEAN.no); o.near = o.far = u < 1 ? 0.55 : 0; o.rock = 0.09 * Math.sin(u * Math.PI * 4) * (1 - u); }
  else if (r.phase === 'wake') { o.near = o.far = ease(r.t / 0.15); o.swell = 1; }
  else if (r.phase === 'laugh') { o.laugh = r.short ? 0.7 : 1; o.rock = (r.short ? 0.06 : 0.12) * Math.sin(r.t * 22); }
  else if (r.phase === 'home') { o.laugh = 0.7; o.near = o.far = 1; }
  return o;
}

/**
 * HOME, the better joke of the two (DIRECT-54, 12-23): it rolls into its hollow, turns over once as in a bed (`turn` s), breathes in (`in`), and sinks `sinks` px on one long
 * breath out (`out`); the wall goes down on that same breath. Then it sleeps: a bubble at its nose, in and out (`snore` s)
 */
/** ON HIS NOSE (7-7's slope): it gets away from his hands, and there is nothing left to lean on. Down in `down` s, there till `lies`, on
 *  his feet again by `up` (s). Down there he doesn't run; a hop, and he is up at once: over it is where he has to go anyway */
export const NOSE = { down: 0.2, lies: 0.5, up: 0.68, tilt: 1.5, belly: 17, back: 30 } as const;
/** how far down he is, `t` s after it went (0 up .. 1 flat) */
export const noseNow = (t: number): number => (!(t >= 0) || t >= NOSE.up ? 0 : t < NOSE.down ? (t / NOSE.down) ** 2 : t < NOSE.lies ? 1 : 1 - ease((t - NOSE.lies) / (NOSE.up - NOSE.lies)));
/** LEFT BEHIND in a hollow that is not his last (the slope's, where the arms are still to come): once he is `past` px beyond him he sits up, in `up` s, and looks after him as long as he lies there; a
 *  blink now and then, and while he is away a little hop on the spot, so he is seen */
export const SITS = { past: 60, up: 0.35, blink: 3.1, shut: 0.13, hops: 2.4, hop: 0.3, high: 9 } as const;
/** how far off his seat he is, `t` s after he sat up (px) */
export const sitHop = (t: number): number => { const u = (t % SITS.hops) / SITS.hop; return u < 1 ? SITS.high * Math.sin(u * Math.PI) : 0; };
/** HE LIES IN HIS HOLLOW and is leaned on where he can't go: his no, `shakes` s; one who sits up (SITS) then looks where he does want to go and leans that way, till `looks` s after it began; pushed on, he
 *  says it `again` */
export const WANTS = { shakes: LEAN.no, looks: 1.6, again: 1.5, half: 0.55, tilt: 0.12, /** and hops on the spot that way, twice: from, for (s), how high, how far over (px) */ hops: 0.55, hopping: 0.7, high: 10, over: 5 } as const;
/** how far he rocks `t` s after his no began (radians); `to`: the way he wants (0: he only sleeps on) */
export const wantsRock = (t: number, to: -1 | 0 | 1): number => {
  const u = Math.min(1, t / WANTS.shakes);
  return u < 1 ? (to ? 0.13 : 0.09) * Math.sin(u * Math.PI * 4) * (1 - u * 0.5) : to * WANTS.tilt * ease((t - WANTS.shakes) / 0.18) * (1 - ease((t - WANTS.looks + 0.2) / 0.2));
};
/** those two hops, `t` s after his no began: up, and over that way (px) */
export const wantsHop = (t: number): number => { const u = (t - WANTS.hops) / WANTS.hopping; return u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 2)) : 0; };
export const NAP = { turn: 0.8, in: 0.4, out: 1.9, sinks: 14, snore: 3.4, /** where it ran by itself: turned over, it looks up at him this long, before it breathes in (s) */ looks: 0.8 } as const;
/** the nap's own time, `t` s after it rolled in; where it looks up at him first, that stands still meanwhile */
export const napTime = (t: number, looks: boolean): number => (!looks || t < NAP.turn ? t : Math.max(NAP.turn, t - NAP.looks));
/** how far both its eyes are open for that look (0..1) */
export const lookNow = (t: number): number => ease((t - NAP.turn) / 0.14) * (1 - ease((t - NAP.turn - NAP.looks + 0.18) / 0.18));
export interface NapLook { /** how far it has turned over (radians) */ turn: number; /** under the floor (px) */ sunk: number; /** the breath in it: 0 .. 1 in, and out again */ air: number; /** blowing (0..1) */ blow: number; /** the breath out, 0..1: the wall */ gone: number; /** its bubble (0..1) */ bubble: number }
/** `t` s after it rolled in */
export function napNow(t: number): NapLook {
  const a = NAP.turn, b = a + NAP.in, c = b + NAP.out, gone = ease((t - b) / NAP.out), after = t - c;
  return {
    turn: Math.PI * 2 * ease(t / a), sunk: LEAN.hollow * Math.min(1, t / 0.18) + NAP.sinks * gone, air: t < b ? ease((t - a) / NAP.in) : 1 - gone,
    blow: ease((t - b) / 0.2) * (1 - ease((t - c + 0.25) / 0.25)), gone, bubble: after > 0.3 ? 0.5 - 0.5 * Math.cos(((after - 0.3) / NAP.snore) * Math.PI * 2) : 0,
  };
}

/** how far it gives under his shoulder as it rocks (px, + right): he goes forward with it, and it shoves him back. In his hands, not only in the picture */
export const givesNow = (r: RollerRun): number => (r.phase === 'think' ? rollerLook(r).rock * LEAN.gives : 0);

/** what is wrong with a room with edges, beside the rest */
/** the floor a slope goes down from is thin for this much of its end (px): a thick one has a side, and the engine's hoist at a lip lifted him back up on to it as he crept off */
export const HEAD = 48;
function edgeFaults(row: RollerRow, on: (x0: number, x1: number, y: number, thin?: boolean) => boolean): string[] {
  const E = row.edges, out: string[] = [];
  if (!E) return out;
  // (no hollow: BIG ONES ONLY, for him to stand on. Nothing is brought home, so nothing is wrong and nobody laughs, and no wall waits)
  if (!row.hollow) {
    if (row.catch) out.push('a room with edges is leaned: no catch');
    if (row.stones.some((s) => s.little)) out.push('a room with edges and a little one: it has a hollow');
    if (row.gate || E.keeps || E.next || E.slope || E.arms) out.push('a room of big ones only: no hollow, so no wall, no keeps, no next, no slope and no arms');
  }
  for (const s of row.stones) {
    if (s.x < E.bounds[0] || s.x + s.size > E.bounds[1]) out.push(`the roller '${s.id}' at x ${s.x} lies out of its room`);
    if (Math.abs(cellAt(E, s.x + s.size / 2) - s.x - s.size / 2) > 0.5) out.push(`the roller '${s.id}' does not lie in the middle of a cell`);
    if (s.size > E.cell) out.push(`the roller '${s.id}' (${s.size} px) is wider than a cell (${E.cell})`);
  }
  const start = lies(E, row.stones.map((s) => ({ s, r: newRollerRun(s) })));
  if (E.keeps && !E.keeps.includes(start)) out.push(`the room as it starts (${start}) is not among what it can be done from: it would laugh at once`);
  if (E.slope && (!on(E.slope.x0 - 20, E.slope.x0, E.slope.y0) || !on(E.slope.x1, E.slope.x1 + 20, E.slope.y1))) out.push(`the slope at x ${E.slope.x0}: no floor at its top or at its foot`);
  if (E.arms && (!E.slope || E.arms.way.y1 <= E.arms.way.y0 || !on(E.arms.way.x0 - HEAD, E.arms.way.x0, E.arms.way.y0, true) || !on(E.arms.way.x1, E.arms.x + ARMS.gate, E.arms.floor))) out.push(`the way to the arms at x ${E.arms.way.x0}: it goes down, the last ${HEAD} px before it are thin, and it is one floor from its foot to the wall`);
  if (E.slope) {
    const down = E.slope.y1 > E.slope.y0, [x0, x1, y] = down ? [E.slope.x0 - HEAD, E.slope.x0, E.slope.y0] : [E.slope.x1, E.slope.x1 + HEAD, E.slope.y1];
    if (!on(x0, x1, y, true)) out.push(`the slope at x ${E.slope.x0}: the last ${HEAD} px of the floor it goes down from must be thin, or he is lifted back up as he creeps on to it`);
  }
  return out;
}

/** what is wrong with a room, in words (none: it may be laid) */
export function rollerFaults(row: RollerRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>): string[] {
  const out: string[] = [], seen = new Set<string>();
  const on = (x0: number, x1: number, y: number, thin = false) => floors.some((f) => Math.abs(f.y - y) < 1 && x0 >= f.x0 - 1 && x1 <= f.x1 + 1 && (!thin || (f.thin !== undefined && f.thin < 50)));
  for (const s of row.stones) {
    const at = `the roller '${s.id}' at x ${s.x}`;
    if (seen.has(s.id)) out.push(`${at}: two have that name`);
    seen.add(s.id);
    if (!(s.size >= 50)) out.push(`${at}: ${s.size} px: under 50 it is no wall to him, he walks through it`);
    if (!on(s.x, s.x + s.size, s.floor)) out.push(`${at}: no floor laid at y ${s.floor} under the whole of it`);
    if (s.bed && !on(s.bed.x, s.bed.x + s.size, s.bed.floor)) out.push(`${at}: no floor under its bed at x ${s.bed.x}`);
    // (its home has room for him behind it, or it wakes and goes home for ever)
    const h = s.bed ?? s, back = row.way > 0 ? h.x : h.x + s.size;
    // (a thin ledge with air for him under it is no wall: he stands there)
    for (const f of floors) { if (f.thin && f.y + f.thin <= h.floor - LEAN.air) continue; const wall = row.way > 0 ? f.x1 : f.x0; if (f.y < h.floor - 40 && f.y > h.floor - 400 && (back - wall) * row.way >= 0 && (back - wall) * row.way < LEAN.room) out.push(`${at}: no room for him behind it at home (${(back - wall) * row.way} px, he needs ${LEAN.room})`); }
  }
  for (const h of row.holes) {
    if (h.of === undefined) continue;
    const s = row.stones.find((q) => q.id === h.of);
    if (!s) { out.push(`the hole at x ${h.x0}: no roller '${h.of}'`); continue; }
    if (h.x1 - h.x0 - s.size < 2 || h.x1 - h.x0 - s.size > 10) out.push(`the hole at x ${h.x0}: ${h.x1 - h.x0} px wide for '${s.id}' (${s.size} px): 2 to 10 more than it`);
    if (Math.abs(h.foot - h.top - s.size) > 1) out.push(`the hole at x ${h.x0}: ${h.foot - h.top} px deep, '${s.id}' in it would not lie level (${s.size})`);
  }
  out.push(...edgeFaults(row, on));
  if (!row.hollow && !row.catch && !row.edges) out.push('a room of rollers with no hollow for the little one');
  if (row.hollow && row.catch) out.push('a room of rollers is leaned or caught, not both');
  const wants = row.catch ? { x: row.catch.hollow.x, of: row.catch.of } : row.hollow;
  if (wants && !row.stones.some((s) => s.id === wants.of && s.little)) out.push(`the hollow at x ${wants.x}: '${wants.of}' is not a little one of this room`);
  const c = row.catch;
  if (c) {
    if (!(c.bounds[0] < c.bounds[1]) || row.stones.some((s) => s.x < c.bounds[0] || s.x + s.size > c.bounds[1])) out.push(`the room ${c.bounds[0]} to ${c.bounds[1]}: its stones do not lie in it`);
    for (const q of c.rest ?? []) if (!row.stones.some((s) => s.id === q.of && !s.little)) out.push(`the rest at x ${q.x}: no big one '${q.of}'`);
  }
  return out;
}
