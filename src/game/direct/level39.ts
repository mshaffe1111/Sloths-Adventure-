/**
 * 3-9 "Everyone Who Hurried" (the board's mix, reference/design/v2/3-9.md section 6, Matt 12-04: beat 9 is the friends' chimney, the
 * cub's collar kept). One idea: "the one where every animal wanted something different, and the jaguar cub kept jumping on Pokey until
 * it didn't". Every creature wants something, and Pokey gives it with one of his own moves (hang beside, carry, lead slow, sit with).
 * Nothing is beaten, only helped. It ends with nobody calmed: Pokey walks into the dark the others are leaving.
 *
 * This file IS the level: every floor, want, wall, lead, spore puff, roller, parade, flag, heart and line stands where it is written
 * here, the same on every play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces
 * (the want kit: wants/kinds.ts, wantPlay.ts; the pangolin's lane: predators/world3.ts PANGOLIN_MUM; the pup carried down to her:
 * Beat.gives; the salamander led home: lead.ts; the outflow parade and the hall mouth: parade.ts; the friends' chimney: friends.ts).
 * Its geometry is the toys', flown, moved into place: the bat in its gap (3-81), the cub's arena (3-80), the pangolin's lane and bank
 * (3-79), the salamander's walk (3-78), the friends' chimney and the parades (3-77).
 *
 * The words are the lead's (decided under Matt's 12-12 hand-over): each is ONE row in dotLinesData.ts (by id, LINE_IDS_39), read here;
 * directLevel39.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { FriendsRow } from '../friends.ts';
import type { RunnerLook } from '../parade.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the floors (y of a top): the long ground to the chimney; the pup's bank, three 60 px steps (a hop each: 3-79's bank, stacked); the
 *  chimney's cliff, far ledge and lit ledge (3-77's, moved); the top, the way out into the dark */
export const Y = { ground: 1070, bank: [1010, 950, 890] as const, cliff: 855, far: 820, top: 590, height: 1400, water: 1250 } as const;

/** the level's lines by their dotLinesData id (the lead's words: a change is a text edit in that one row) */
export const LINE_IDS_39 = {
  start: 'say.3-9.start', startPokey: 'say.3-9.start.pokey',
  bat: 'say.3-9.bat', batPoint: 'say.3-9.bat.point', batCalmed: 'say.3-9.bat.calmed',
  mumPoint: 'say.3-9.mum.point', salPoint: 'say.3-9.sal.point',
  hurry: 'say.3-9.hurry', hurryPokey: 'say.3-9.hurry.pokey',
  cub: 'say.3-9.cub', cubPoint: 'say.3-9.cub.point',
  collar: 'say.3-9.collar', collarPokey: 'say.3-9.collar.pokey',
  friends: 'say.3-9.friends', out: 'say.3-9.out', outPokey: 'say.3-9.out.pokey',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`3-9: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_39 = Object.fromEntries(Object.entries(LINE_IDS_39).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_39, string>;

/** where each piece stands (x), beat by beat: the tests and the stills read them here */
export const X = {
  width: 23900, spawn: 160, exit: 23450,
  /** beat 1: the crowd pours past out of the dark ahead (3-77's crowd); Dot's start pair */
  crowd: { x0: 2900, x1: 40, trigger: 260 }, sayStart: 400, sayStartPokey: 1350,
  /** beat 2: the bat in the only gap (3-81's): her teach line before it; its post, the empty hook beside it, the gap's wall */
  sayBat: 3300, bat: 3900, hook: [3735, 3810] as const, hookUp: 160, batWall: 3980, wallH: 330,
  /** beat 3: the pangolin mum in her lane, laid free (her first roll slow and harmless), her post at its FAR end facing him: she sees
   *  him 1,400 px off (PANGOLIN_MUM.engage), so the free roll comes toward him as he walks up, on his screen, never while he is still
   *  at the bat; the pup's bank east of it (three steps up, three down), her pup on its top; the room the pup is carried in; her wall */
  mum: 5650, lane: [4800, 5700] as const,
  bank: [{ x0: 5850, x1: 6000, y: Y.bank[0] }, { x0: 6000, x1: 6150, y: Y.bank[1] }, { x0: 6150, x1: 6550, y: Y.bank[2] },
    { x0: 6550, x1: 6650, y: Y.bank[1] }, { x0: 6650, x1: 6750, y: Y.bank[0] }] as const,
  pup: 6400, room: [4700, 6800] as const, mumWall: 7250,
  /** beat 4: the blind salamander (3-78's): it waits, he leads it home past two spore puffs; its crack; its wall past it */
  sal: 7650, spores: [[8100, 8300, 0], [8800, 9000, 4.5]] as const, salHome: 9450, salWall: 9650,
  /** beat 5: its sibling, led across a stranger's rolling lane (a lane roller, never calmed, only jumped); its home; its wall */
  sal2: 10000, roller: [10400, 11200] as const, sal2Home: 11500, sal2Wall: 11700,
  /** beat 6: the breather: a flag, a heart, Dot's hurry pair */
  heart: 11980, sayHurry: 11250, sayHurryPokey: 12000,
  /** beat 7: the cub on the bridge (3-80's arena): her teach line; its bough, the vine up, its post, the seat beside it; its taught drop
   *  (he crosses `teachAt`, it drops on the fruit under its post); the bar across the bridge */
  sayCub: 14300, bough: [14600, 14910] as const, boughY: 860, vine: 14576, cub: 14880, seat: [14740, 14800] as const, teachAt: 14680, bar: 15420,
  /** beat 8: the collar pair on the cub's calm, not on his x (the lead's rulings 12-13: a player who moves on at once must still see the
   *  cub when she names it). Hers is the cub's own CALMED line (its want row's say.calmed, as the bat's): said at once on the calm, him
   *  SEATED beside it as it lies down, its iron collar on its neck, both on screen (a says line on want:cub:calm came 3 s late, at the
   *  cub's 'go', by when he had climbed down and run on). His is a says line on want:cub:beside, the cub's walk's end (it has lifted the
   *  bar and stands beside it; every time, both settings), x its floor where that fires for a player who walks on (15800, past the bar
   *  at 15420): on want:cub:collar it waited ~3 s behind her card while the walk carried him on, said 768 px past its floor (REL-1213 #8;
   *  the lead's ruling 12-14) */
  sayCollarPokey: 15800, collarPokeyOn: 'want:cub:beside',
  /** beat 9: the friends' chimney (3-77's, moved): the foot (her line as the first friend comes); the step at the cliff's foot; the
   *  cliff; the gap under the root (soft water); the root; the far ledge; the well under the lit ledge (soft water); the dark; the crack
   *  and its lit ledge; the top */
  sayFriends: 18300, foot: 18300, step: 18429, cliff: [18450, 18650] as const, root: [18570, 19110] as const, rootUp: 150,
  far: [19050, 19250] as const, well: [19250, 19330] as const, dark: [19000, 19450] as const, crack: 19190, crackR: 170, darkPool: 19215,
  ledge: { x: 19290, y: 725, w: 80 }, top: 19330,
  /** beat 10: everyone he helped runs out past him on the top, each looking at him once, wearing its bloom; the hall mouth far back
   *  with its eye pair; Dot's last pair; the door inside the hall mouth's span */
  out: { x0: 23500, x1: 19500, trigger: 19800 }, hall: { x: 23450, w: 260, depth: 0.6 }, sayOut: 21600, sayOutPokey: 22950,
  flags: [2200, 4300, 6300, 7500, 9780, 11900, 13700, 15800, 17000, 18200, 19600, 21600] as const,
  easyHearts: [2320, 4420, 6200, 7380, 9900, 11980, 13580, 15920, 17120, 18080, 19720, 21480] as const,
  /** (no stretch of the route over 2 screens + 400 px without a petal, petals.test; single, skippable petals clear of the spore puffs,
   *  the roller's lane, the wants' seats, hooks and walls and the cub's arena: 8600, 10200, 11350, 14200, 15700, 18300; DIRECT-39 job 5) */
  petals: [[700, 3], [1500, 3], [2600, 1], [4560, 1], [6050, 1], [6850, 2], [8600, 1], [10200, 1], [11350, 1], [13050, 1], [14200, 1],
    [15700, 1], [16200, 3], [17300, 3], [18300, 1], [19900, 3], [20800, 3], [22200, 3]] as const,
} as const;

/** the chimney's beats start here and end at the top's lip */
const BEATS = { b1: [0, 3000], b2: [3000, 4600], b3: [4600, 7300], b4: [7300, 9800], b5: [9800, 11740], b6: [11740, 14200],
  b7: [14200, 15440], b8: [15440, 17700], b9: [17700, X.top], b10: [X.top, X.width] } as const;

/** the ground's height under x on the way he walks */
export function pathY(x: number): number {
  if (x >= X.top) return Y.top;
  if (x >= X.cliff[0] && x < X.cliff[1]) return Y.cliff;
  if (x >= X.far[0] && x < X.far[1]) return Y.far;
  for (const b of X.bank) if (x >= b.x0 && x < b.x1) return b.y;
  return Y.ground;
}

/** the chimney row: the step on the mum's want, the root on the bat's, the light on the salamander's (each calmed, and its wall lifted,
 *  before the foot: friendsFaults' softlock guard) */
export function chimney(): FriendsRow {
  return {
    foot: X.foot,
    pieces: [
      { kind: 'steps', on: 'want:mum', x: X.step, floor: Y.ground, from: -1 },
      { kind: 'root', on: 'want:bat', x0: X.root[0], x1: X.root[1], floor: Y.cliff, up: X.rootUp, far: Y.far },
      { kind: 'light', on: 'want:sal', x: X.crack, floor: Y.far, r: X.crackR, ledge: { ...X.ledge } },
    ],
  };
}

/** beat 1's crowd (3-77's: beetles, cave frogs and fruit bats, at their own paces, on the ground and in the air; no ocelot) */
const CROWD: ReadonlyArray<{ look: RunnerLook; up?: number; pace?: number }> = [
  { look: 'beetle' }, { look: 'frog', pace: 1.15 }, { look: 'bat', up: 150, pace: 1.3 }, { look: 'beetle', pace: 0.9 }, { look: 'frog' },
  { look: 'bat', up: 210, pace: 1.2 }, { look: 'frog', pace: 1.2 }, { look: 'beetle', pace: 1.05 }, { look: 'bat', up: 120, pace: 1.4 },
  { look: 'frog', pace: 0.95 }, { look: 'beetle' }, { look: 'frog', pace: 1.1 }, { look: 'bat', up: 180, pace: 1.25 }, { look: 'beetle', pace: 0.9 },
  { look: 'frog', pace: 1.15 }, { look: 'bat', up: 140, pace: 1.3 }, { look: 'beetle', pace: 1.05 }, { look: 'frog' },
];
/** beat 10's: everyone he helped (the bat, the mum and her pup, the two salamanders, the cub), each looking back at him once */
const FRIENDS_OUT: ReadonlyArray<{ look: RunnerLook; up?: number }> = [{ look: 'bat', up: 120 }, { look: 'mum' }, { look: 'pup' }, { look: 'sal' }, { look: 'sal' }, { look: 'cub' }];
/** every want in the level: the last parade runs only once each is calmed */
export const WANT_IDS = ['bat', 'mum', 'sal', 'sal2', 'cub'] as const;

function layout(s: Setting): DirectLayout {
  const fl = (x0: number, x1: number, y: number, more: Partial<Floor> = {}): Floor => ({ x0, x1, y, style: 'moss_stone', ...more });
  const at = (x: number) => ({ x, floor: pathY(x) });
  const wall = (x: number) => ({ x, floor: Y.ground, h: X.wallH });
  const beats: Beat[] = [
    {
      name: '1 wrong way', x0: BEATS.b1[0], x1: BEATS.b1[1],
      // (one ground from the start to the pup's bank; the ground past it runs on to the chimney's cliff)
      floors: [fl(0, X.bank[0].x0, Y.ground), fl(X.bank[4].x1, X.cliff[0], Y.ground)],
      parades: [{ x0: X.crowd.x0, x1: X.crowd.x1, floor: Y.ground, trigger: X.crowd.trigger, speed: 210, gap: 0.2, runners: CROWD }],
      says: [{ x: X.sayStart, text: LINES_39.start, story: 'Dot' }, { x: X.sayStartPokey, text: LINES_39.startPokey, story: 'Pokey' }],
    },
    {
      name: '2 the bat that wants company', x0: BEATS.b2[0], x1: BEATS.b2[1],
      says: [{ x: X.sayBat, text: LINES_39.bat, story: 'Dot', about: ['bat'] }],
      wants: [{
        id: 'bat', kind: 'fruitBat', x: X.bat, floor: Y.ground, facing: -1, hook: { x0: X.hook[0], x1: X.hook[1], up: X.hookUp },
        opens: wall(X.batWall), say: { point: LINES_39.batPoint, calmed: LINES_39.batCalmed },
      }],
    },
    {
      name: '3 the pangolin mum', x0: BEATS.b3[0], x1: BEATS.b3[1],
      floors: X.bank.map((b) => fl(b.x0, b.x1, b.y)),
      // (her lane: laid free, her first roll comes slow and harmless; her pup on the bank's top, carried DOWN its steps to her: she holds
      //  while he carries it in her lane; given (a tap by her) she curls round it, calmed where she is, and her wall lifts at once)
      wants: [{
        id: 'mum', kind: 'pangolinMum', x: X.mum, floor: Y.ground, facing: -1, lane: { x0: X.lane[0], x1: X.lane[1] },
        opens: wall(X.mumWall), say: { point: LINES_39.mumPoint },
      }],
      gives: [{ id: 'mum', item: 'pup', at: { x: X.pup, floor: Y.bank[2] }, to: { x: X.mum, floor: Y.ground }, x0: X.room[0], x1: X.room[1] }],
    },
    {
      name: '4 the blind salamander', x0: BEATS.b4[0], x1: BEATS.b4[1],
      leads: [{ id: 'sal', x: X.sal, floor: Y.ground, home: X.salHome }],
      spores: X.spores.map(([x0, x1, offset]) => ({ x0, x1, floor: Y.ground, period: 9, warn: 1.5, active: 3, ...(offset ? { offset } : {}) })),
      wants: [{ id: 'sal', kind: 'blindSalamander', x: X.salHome, floor: Y.ground, opens: wall(X.salWall), say: { point: LINES_39.salPoint } }],
    },
    {
      name: '5 two at once', x0: BEATS.b5[0], x1: BEATS.b5[1],
      leads: [{ id: 'sal2', x: X.sal2, floor: Y.ground, home: X.sal2Home }],
      // (a stranger still hurrying: a lane roller across the sibling's way, never calmed, only jumped; its rolls were taught in beat 3)
      animals: [{ kind: 'pangolinMum', x: X.roller[0] + 50, floor: Y.ground, min: X.roller[0], max: X.roller[1], facing: 1 }],
      wants: [{ id: 'sal2', kind: 'blindSalamander', x: X.sal2Home, floor: Y.ground, opens: wall(X.sal2Wall), say: { point: LINES_39.salPoint } }],
      // (Dot's hurry pair as he brings the slow little one home: the end of beat 5, before the breather's flag and heart. Her card is
      //  held ~5.6 s, so his answer is laid ~1,000 px on, and the cub's teach line past that still shows before its arena)
      says: [{ x: X.sayHurry, text: LINES_39.hurry, story: 'Dot' }],
    },
    {
      name: '6 breather', x0: BEATS.b6[0], x1: BEATS.b6[1],
      hearts: [{ x: X.heart, floor: Y.ground }],
      says: [{ x: X.sayHurryPokey, text: LINES_39.hurryPokey, story: 'Pokey' }],
    },
    {
      name: '7 the cub on the bridge', x0: BEATS.b7[0], x1: BEATS.b7[1],
      floors: [fl(X.bough[0], X.bough[1], X.boughY, { style: 'branch', thin: 30 })],
      climbs: [{ x: X.vine, top: X.boughY, bottom: Y.ground }],
      says: [{ x: X.sayCub, text: LINES_39.cub, story: 'Dot', about: ['cub'] }],
      wants: [{
        id: 'cub', kind: 'jaguarCub', x: X.cub, floor: X.boughY, facing: -1,
        seat: { x0: X.seat[0], x1: X.seat[1], y: X.boughY }, teach: { at: X.teachAt, fruit: X.cub }, opens: wall(X.bar),
        say: { point: LINES_39.cubPoint, calmed: LINES_39.collar },
      }],
    },
    {
      name: '8 the collar', x0: BEATS.b8[0], x1: BEATS.b8[1],
      says: [{ x: X.sayCollarPokey, text: LINES_39.collarPokey, story: 'Pokey', on: X.collarPokeyOn }],
    },
    {
      name: '9 the friends\' chimney', x0: BEATS.b9[0], x1: BEATS.b9[1],
      floors: [fl(X.cliff[0], X.cliff[1], Y.cliff), fl(X.far[0], X.far[1], Y.far)],
      // (the gap under the root and the well under the lit ledge: soft water, a splash and back on the ledge before it, never a heart)
      softWater: [{ x0: X.cliff[1], x1: X.far[0], back: { x: X.cliff[1] - 50, floor: Y.cliff } }, { x0: X.well[0], x1: X.well[1], back: { x: X.far[1] - 50, floor: Y.far } }],
      // (a glow pool on the far ledge under the lit ledge's left rim: a drop off that rim lands lit, every setting. The dark held no
      //  light of its own (the crack's is the friends' piece), so castBots named it a dark landing: expert N 16, middle N 23; REL-1213 #7)
      dark: [{ x0: X.dark[0], x1: X.dark[1], floor: Y.far, pools: [X.darkPool] }],
      friends: chimney(),
      says: [{ x: X.sayFriends, text: LINES_39.friends, story: 'Dot' }],
    },
    {
      name: '10 against the flow', x0: BEATS.b10[0], x1: BEATS.b10[1],
      floors: [fl(X.top, X.width, Y.top)],
      parades: [{
        x0: X.out.x0, x1: X.out.x1, floor: Y.top, trigger: X.out.trigger, on: { all: WANT_IDS.map((id) => `want:${id}`) }, speed: 170, gap: 0.9,
        look: true, bloom: true, runners: FRIENDS_OUT,
      }],
      halls: [{ x: X.hall.x, y: Y.top, w: X.hall.w, depth: X.hall.depth }],
      eyes: [{ x: X.hall.x, y: Y.top - 120, w: 40, depth: X.hall.depth, every: 3.2 }],
      says: [{ x: X.sayOut, text: LINES_39.out, story: 'Dot' }, { x: X.sayOutPokey, text: LINES_39.outPokey, story: 'Pokey' }],
    },
  ];
  const beatAt = (x: number) => beats.find((b) => x >= b.x0 && x < b.x1)!;
  for (const x of X.flags) (beatAt(x).flags ??= []).push(at(x));
  for (const [x, n] of X.petals) (beatAt(x).petals ??= []).push({ ...at(x), n, apart: 170 });
  // (Easy: a heart by every flag (easyMode.test), on a floor: X.easyHearts; the breather's heart is both settings')
  if (s === 'easy') for (const x of X.easyHearts) if (x !== X.heart) (beatAt(x).hearts ??= []).push(at(x));
  return {
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.ground }, exit: { x: X.exit, floor: Y.top }, waterY: Y.water, beats,
  };
}

export const LEVEL_39: DirectLevel = { id: '3-9', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
