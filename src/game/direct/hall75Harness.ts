/**
 * 7-5 "STONE SENTRIES" WHOLE, IN PAINT since 12-24 (SCOUT-W6; hallStone.ts) (DIRECT-63; reference/design/v2/w7-5-plan-2.md; Matt picked "Whoever wakes comes along", 12-23): `window.__play('7-55')` or `?fixture=whoawake`, DEV only;
 * in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   1 THE LOUDEST THING    an empty hall, five stones with a letter each, two fallen blocks to hop
 *   2 THE FIRST SLEEPER    thick dust; he knocks, and the present drops one step beside him
 *   3 THE FIRST CRACKS     alone, before anybody follows him: four tiles over soft sand, and the leap once over the same sand, which costs nothing (the lead: "sand first")
 *   4 THEY ALL LOOK THERE  three who sleep, all facing the far door; the narrator, read as he goes, two blocks to hop
 *   5 WHO IS AWAKE         one dusty, one clean; the clean one greets him, and comes along. (Last: a friend climbs no block, and two lines near each other take each other down)
 *   6 A DOOR FOR ONE       three tiles; a face with one eye
 *   7 A DOOR FOR TWO       three stand there; he needs one of them. A dark hole: he leaps, they have their own small doorway through the wall
 *   8 THE PRINTS           all feet are blown clean here: the prints that go to the window and come back lead to the one who walks. Then two dark holes, and two hearts from here to the end
 *   9 ALL THREE            the long hole, six leaps up, a fall is back at its flag; in the middle of it an island with one tile, and three who cross it one by one; the door for three
 *  10 THE SILL             they go no further. The steps turn back over them, and three mosses go up
 */
import type { Beat, DirectLayout, Floor, Say, Setting } from './lay.ts';
import { overDoor } from '../litWord.ts';
import type { SentryRow } from '../sentryMan.ts';

export const HALL75_TOY = '7-55';
/** the lines, word for word as ruled (w7-words.md on t-w7-scout) */
export const LINES_75 = {
  /** (accepted by the lead, 12-23) */ knock: 'In here, a punch is a knock.',
  loud: "I'm the loudest thing in these ruins. That has never happened before.", moss: "Good afternoon. Don't get up.",
  temple: 'Every statue faces the temple, waiting for someone to finish a sentence.', dust: 'No dust on his feet. This one walks.',
} as const;
const F = 1000, SAND = 90, style = 'moss_stone' as const;
/** THE LEAP: it looks like one jump and is two (the shared hand, 200 crossings, 12-23: an ordinary hand misses about one in ten, a child one in six; no other shape tried costs the ordinary one more) */
export const LEAP75 = { across: 140, up: 84, ledge: 90 } as const;
const BLOCK = { w: 70, up: 46 } as const;
/** a sentry's own way through the wall, past a dark hole; a plate and its face */
export interface Way75 { x0: number; x1: number; floor: number }
export interface Door75 { plate: { x0: number; x1: number; floor: number }; door: number; wants: 1 | 2 | 3 }

function lay75(s: Setting) {
  const easy = s === 'easy', E = (n: number) => (easy ? Math.round(n * 0.84) : n);
  const beats: Beat[] = [], tiles: number[][] = [], holes: number[][] = [], ways: Way75[] = [], doors: Door75[] = [], slabs: Array<[number, number, number]> = [], prints: Array<[number, number]> = [], windows: number[] = [], walls: Array<{ x: number; up: number; spots: Array<{ x: number; y: number }> }> = [], pits: Array<{ x0: number; x1: number; spots: Array<{ x: number; y: number }> }> = [], blocks: number[] = [], ledges: Array<[number, number, number]> = [], leaps: Array<Array<{ x: number; y: number }>> = [];
  let x = 0, b!: Beat;
  const beat = (name: string) => { if (b) b.x1 = x; b = { name, x0: x, x1: x, floors: [], flags: [], petals: [], hearts: [], says: [], sentries: [], slabs: [] }; beats.push(b); };
  const go = (px: number) => { x += px; }, flag = (d = 0) => b.flags!.push({ x: x + d, floor: F });
  const say = (px: number, text: string, more: Partial<Say> = {}) => b.says!.push({ x: px, text, story: 'Pokey', ...more });
  /** a fallen block; `p`: a petal over it (nowhere two screens without one, petals.test.ts) */ const block = (p = false) => { blocks.push(x); if (p) petal(x, 126); }, tile = (w = 110) => { tiles.push([x, x + w]); x += w; };
  let n = 0;
  /** he who stands here: `dust` he sleeps on, none and he wakes and comes along */
  const man = (dust: 0 | 1 | 2 | 3, more: Partial<SentryRow> = {}) => { b.sentries!.push({ x, floor: F, looks: 1, id: `s${n++}`, ...(dust ? { dust, gift: 1 as const, rolls: 50 } : { comes: true as const }), ...more }); };
  /** asleep, though the wind has blown his feet clean */
  const swept = (dust: 1 | 2) => man(dust, { swept: true });
  const heart = (d: number) => { b.hearts!.push({ x: x + d, floor: F }); };
  const petal = (px: number, up: number) => b.petals!.push({ x: Math.round(px), floor: Math.round(F - up), n: 1 });
  /** a dark hole, each of its own shape (the lead, 12-23: every one was three posts going up to the right). A post: `gap` from the edge he leaves (px; `back`: to the left), how far `up` it stands over
   *  the floor (below it: less than 0), `hang`: a slab and no post, `p`: a petal over the leap to it. The last leap is to the far lip, `far` px. His friends go round through the wall */
  interface Post { gap: number; up: number; back?: true; hang?: true; p?: number }
  const hole = (posts: readonly Post[], far: number, last?: number, U: (n: number) => number = E) => {
    const x0 = x, spots = [{ x: x - 20, y: F }]; let l = x - 90, z = x;
    for (const q of posts) {
      const g = E(q.gap), u = U(q.up), a = q.back ? l - g - LEAP75.ledge : z + g; if (q.p !== undefined) petal(q.back ? l - g / 2 : z + g / 2, u + q.p);
      l = a; z = a + LEAP75.ledge; (q.hang ? slabs : ledges).push([l, z, u]); spots.push({ x: l + LEAP75.ledge / 2, y: F - u });
    }
    x = z + E(far); spots.push({ x: x + 50, y: F }); if (last !== undefined) petal(z + E(far) / 2, last);
    holes.push([x0, x]); ways.push({ x0: x0 - 36, x1: x + 36, floor: F }); leaps.push(spots);
  };
  /** THE LEAP where it costs nothing: over soft sand, before the first dark hole ("sand first", the lead). `up`: the slabs over it; they hang, so whoever goes down walks out under them and up one hop */
  const pit = (ups: readonly number[]) => {
    const x0 = x, spots = [{ x: x - 20, y: F }];
    for (const k of ups) { x += E(LEAP75.across); const u = k * E(LEAP75.up); slabs.push([x, x + LEAP75.ledge, u]); spots.push({ x: x + LEAP75.ledge / 2, y: F - u }); petal(x - E(LEAP75.across) / 2, u + 60); x += LEAP75.ledge; }
    x += E(LEAP75.across); spots.push({ x: x + 50, y: F }); pits.push({ x0, x1: x, spots });
  };
  /** a wall too high for him: up on a slab, right, back left, and over; it costs nothing to miss. His friends have a doorway through it */
  const wall = () => {
    const at = (a: number, z: number, u: number) => { slabs.push([x + a, x + z, u]); return { x: x + (a + z) / 2, y: F - u }; };
    const A = at(-300, -210, 66), B = at(-130, -40, 142), C = at(-340, -250, 218); slabs.push([x - 105, x, 290]); walls.push({ x, up: 290, spots: [{ x: x - 370, y: F }, A, B, C, { x: x + 10, y: F - 290 }] });
    petal(x - 85, 186); /* (46 px of air under the top slab: closer it looks stuck to its belly, flowerReach.test.ts) */ petal(x - 295, 278); ways.push({ x0: x - 505, x1: x + 110, floor: F }); x += 70;
  };
  /** an island of sound floor between two holes: they come out of one doorway, and into the next (a way through the wall is 1,000 px at the most) */
  const island = (crack = false, home = false) => { if (!crack) { if (home) flag(150); go(240); return; } go(100); tile(70); petal(x + 40, 60); go(130); };
  // (whom he forgot wakes by himself at the door and comes late, yawning, without a word: the sentries never speak; the lead, 12-24)
  const door = (wants: 1 | 2 | 3) => { const w = 12 + 46 * wants; doors.push({ plate: { x0: x, x1: x + w, floor: F }, door: x + w + 15, wants }); x += w + 55; };

  beat('1 the loudest thing');
  // (his line first, over the empty hall; then the letters: held sideways the card lies on the floor, right where he spells. Between two stones, where there is room, a fallen block)
  say(160, LINES_75.loud); go(700); block(); go(560); block(true); go(100); flag(); go(140);
  for (const [l, on] of [['F', 300], ['L', 215], ['O', 300], ['O', 215], ['R', 150]] as const) { b.slabs!.push({ x, floor: F, letter: l }); go(on); if (on === 215) { block(b.slabs!.length === 4); go(215); } }
  beat('2 the first sleeper'); say(x - 160, LINES_75.knock, { passX: x + 900, unless: 'sentry:gift:s0' }); go(30); flag(); go(200); man(3); go(100);
  beat('3 the first cracks'); go(160); tile(); go(60); block(); x += 60; tile(); go(120); tile(); go(60); block(); x += 60; tile(); go(130); pit([1]); go(130); flag(); go(100);
  beat('4 they all look there'); say(x - 70, LINES_75.temple, { story: 'Petal' });
  go(200); man(3); go(350); block(true); go(400); man(2); go(200); block(); go(220); man(3); go(280); flag(); go(180); pit([1, 2, 3, 2, 1]); go(150);
  beat('5 who is awake'); go(20); flag(); go(180); man(2); go(175); man(0, { flower: true, id: 'first', keeps: true }); say(x - 60, LINES_75.moss, { on: 'sentry:awake:first' }); go(110);

  beat('6 a door for one'); go(170); tile(); petal(x - 55, 100); go(180); man(3); go(140); tile(90); petal(x - 45, 100); go(40); flag();
  // (A FALLEN WALL: up, back, and over for him; his friend walks through it by a small doorway: seen here first, where nothing is lost)
  go(530); wall(); go(180); tile(70); go(40); flag(); go(90);
  // (their own way round, the first time: a small doorway he can't use, and his friend out of the next one, late)
  // a stair. Its first slab stands 40 px nearer than any other's: the first leap over the dark forgives a flick that comes early (0.2 s to flick in was too little for the first fall that costs a heart; the lead, 12-24)
  hole([{ gap: 100, up: 84, p: 60 }, { gap: 140, up: 168, p: 60 }, { gap: 140, up: 252, p: 60 }], 140); go(150); door(1); go(120); flag(); go(80);

  beat('7 a door for two'); go(170); man(1); go(170); man(0, { id: 'second' }); go(170); man(1); go(230); tile(70); go(40); flag(); go(90);
  // a hill; then down into the dark and up again
  hole([{ gap: 140, up: 84 }, { gap: 140, up: 168, p: 100 }, { gap: 140, up: 84 }], 140); island(false, true); /* (a flag on it: a lost life costs 30 s at the most, levels.test.ts) */ hole([{ gap: 140, up: -252 }, { gap: 140, up: -168, p: 60 }, { gap: 140, up: -84 }], 140, 60); go(150); door(2); go(120); flag(); go(80);

  // (the second reading, SCOUT-W7's: the wind from a window has blown all feet clean; one of them walked to it and back, and his prints lead to him. `swept`: asleep, though his feet are clean. ENG-W6LEAF's prints, window and sleepers)
  // (statues can't hop: they go round a block by a small doorway of their own)
  const round = (p = false) => { ways.push({ x0: x - 75, x1: x + 75, floor: F }); block(p); };
  beat('8 the prints'); go(60); round(); go(200); windows.push(x); let from = x + 40; const trail = (to: number) => { prints.push([from, to]); };
  go(90); swept(1); go(300); trail(x - 50); round(true); from = x + 50; go(160); swept(2); go(330);
  trail(x - 50); round(); from = x + 50; go(160); swept(1); go(180); trail(x); go(250); from = x - 50; swept(1); go(175); trail(x - 50); man(0, { id: 'third' });
  b.stonePrints = [{ floor: F, window: windows[0], stretches: prints }];
  // (HE RUNS 285, THEY WALK 190, and stand still while he is up: whatever he leaps begins where they have gathered: right behind a tile, or behind a knock; and no tile right behind a door, they are still coming)
  go(260); flag(); heart(60); go(110);
  // (a wide leap first and a short one last; then up, low, up, low. From here to the tile as little flat floor as can be: every 100 px of it he waits 0.5 s longer for them there)
  hole([{ gap: 210, up: 84, p: 90 }, { gap: 140, up: 168 }], 90, 160); island();
  hole([{ gap: 140, up: 84, p: 60 }, { gap: 140, up: 0 }, { gap: 140, up: 84, p: 60 }], 140); go(60);

  // (THE WAY THAT IS NOT PLAIN: the next post is too high from the first; petals lead him back up to a slab, and from there he is over. It holds him longer than their way round takes them: they are with him at the tile)
  beat('9 all three'); go(30); flag(); heart(45); go(100); b.fall = 'rest'; // (as high on Easy as on Normal: lower, and he is over from the first post)
  petal(x + E(140) - E(80) - 53, 200); hole([{ gap: 140, up: 84 }, { gap: 80, up: 190, back: true, hang: true, p: -25 }, { gap: 140, up: 290, p: 5 }], 140, undefined, (n) => n); island(true); hole([{ gap: 140, up: 84, hang: true }, { gap: 140, up: 168, hang: true, p: 60 }, { gap: 140, up: 252, hang: true }], 150, 200); go(80); flag(); go(40); door(3); go(420);
  // they stop at the sill, a step they do not climb; the steps turn back over the hall, and he comes up over their heads, facing them; then right, to the door (nobody goes past the shrine's x: it stands last)
  beat('10 the sill');
  const sill = x, S = (a: number, z: number, up: number, thin?: number): Floor => ({ x0: sill + a, x1: sill + z, y: F - up, style, ...(thin ? { thin } : {}) });
  const steps: Floor[] = [S(0, 160, 60), S(160, 560, 130), S(-70, 90, 180, 24), S(-300, -90, 215, 24), S(5, 330, 295, 24) /* (it begins 55 px nearer than it did: one flick from over his friends had 0.18 s, and a child was sent back down 61 times in 200, right after the goodbye; now 0.37 s, and 2; the lead, 12-24) */,
    // (and on: right, back left over them once more, and right to the door. Whoever ran past the goodbye turns round to them here)
    S(400, 560, 365, 24), S(170, 330, 440, 24), S(-60, 100, 505, 24), S(170, 560, 580, 24)]; // (low: held sideways he must see all of them under him)
  const exit = { x: sill + 430, floor: F - 580 };
  x = sill + 560; b.x1 = x;

  // the ground: whole but for the tiles (sand under each) and the holes (nothing under them)
  const low = [...tiles, ...pits.map((q) => [q.x0, q.x1])], cut = [...low, ...holes].sort((p, q) => p[0] - q[0]), edges = [0, ...cut.flat(), sill], ground: Floor[] = [];
  for (let i = 0; i < edges.length; i += 2) ground.push({ x0: edges[i], x1: edges[i + 1], y: F, style });
  beats[0].floors = [...ground, ...low.map(([x0, x1]) => ({ x0, x1, y: F + SAND, style })), ...blocks.map((q) => ({ x0: q - BLOCK.w / 2, x1: q + BLOCK.w / 2, y: F - BLOCK.up, style })), ...ledges.map(([x0, x1, u]) => ({ x0, x1, y: F - u, style })), ...walls.map((q) => ({ x0: q.x, x1: q.x + 70, y: F - q.up, style, /* (old court wall, in paint: looks only, SCOUT-W6) */ stone: 'court' as const })), ...slabs.map(([x0, x1, u]) => ({ x0, x1, y: F - u, style, thin: 24 })), ...steps];
  return { beats, tiles, holes, pits, walls, prints, windows, ways, doors, blocks, leaps, sill, exit, width: x };
}
export const MARKS_75 = { normal: lay75('normal'), easy: lay75('easy') } as const;
export function hall75Layout(s: Setting): DirectLayout {
  const L = lay75(s);
  const home = (q: number) => L.beats.flatMap((b) => b.flags ?? []).filter((f) => f.x > q)[0], at = (name: string) => L.beats.find((b) => b.name.startsWith(name))!;
  // (the first four tiles are his alone; from the greeting on they belong to the next door's row: a tile bears one of them, not two)
  at('3').cracks = L.tiles.slice(0, 4).map(([x0, x1]) => ({ x0, x1, y: F, lands: F + SAND, home: { x: home(x0)?.x ?? x0 - 300, y: F } }));
  L.doors.forEach((d, i) => { const from = L.doors[i - 1]?.door ?? L.tiles[3][1]; at(['6', '7', '9'][i]).heavy = { cracks: L.tiles.filter(([a, z]) => a > from && z < d.plate.x0).map(([x0, x1]) => ({ x0, x1, floor: F })), plate: d.plate, door: d.door, wants: d.wants, goOn: true, ...(i === L.doors.length - 1 ? { sill: L.sill, onSight: true as const } : {}) }; });
  for (const w of L.ways) { const b = L.beats.find((q) => q.x0 <= w.x0 && q.x1 > w.x0)!; b.ways = [...(b.ways ?? []), w]; }
  { const h = L.holes[L.holes.length - 1] as [number, number]; at('9').helps = [{ hole: h, after: 2, x0: h[0], x1: h[0] + (s === 'easy' ? 386 : 460), y: F, thin: 24 }]; } // (the last hole, after his second fall in it: a long low slab under the first two leaps. A child lost a heart there 124 times in 200, with it 32; one more step between two others only 100)
  at('10').words = [overDoor('FLOOR', L.exit.x, L.exit.floor)]; // (the great voice's fifth word: ENG-W6HERD's, litWord.ts)
  return { width: L.width, height: 1500, spawn: { x: 90, floor: F }, exit: L.exit, fall: 'heart', beats: L.beats };
}
