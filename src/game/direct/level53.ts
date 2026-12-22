/** 5-3 "Not One Crumb": DRAFT (DIRECT-53) */
import type { Beat, DirectLayout, DirectLevel, Setting } from './lay.ts';
import { COOKIE, CUBE, DROP, JELLY } from '../w5Feast.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_53 = {
  tree: 'say.5-3.tree', view: 'say.5-3.view', beetle: 'say.5-3.beetle', break: 'say.5-3.break', fly: 'say.5-3.fly', end: 'say.5-3.end', endDot: 'say.5-3.end.dot',
} as const;
const line53 = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-3: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_53 = Object.fromEntries(Object.entries(LINE_IDS_53).map(([k, id]) => [k, line53(id)])) as Record<keyof typeof LINE_IDS_53, string>;
/** the first plate's card */
export const CARD_53 = 'For the traveller. Do help yourself.';

export const Y53 = { ground: 1560, foot: 1680, table: 1240, height: 1960 } as const;
const PETAL = 34, AIR = 14;
type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x: Math.round(x), floor: Math.round(floor - (up - PETAL)), n: 1 });
const arc = (x: number, floor: number, half = 85, top = 116): Row[] => [petal(x - half, floor, top - 50), petal(x, floor, top), petal(x + half, floor, top - 50)];
const bridgeW = (n: number) => n * JELLY.w + (n - 1) * JELLY.gap + 2 * AIR;

/**
 * THE HORIZON: forks and spoons like towers, a teapot like a hill, all along the way (x where the camera has it in its middle; it moves at a
 * fifth of his pace, so each is in sight for about 3000 px of road, one or two at a time). Each stands on the table's line under the lowest cloth near it, so no
 * foot ever shows in the air; the two cliffs' summit has the tallest of them.
 * None stands behind a LET IT BREAK: there he must read the cookie, the jelly and the arc against clear sky
 */
const HORIZON: ReadonlyArray<readonly ['fork' | 'spoon' | 'teapot' | 'cup' | 'cakes', number, number, number, boolean?]> = [
  ['fork', 1000, 1260, 520], ['teapot', 2700, 1260, 440], ['cakes', 5200, 1260, 520], ['fork', 7700, 1260, 680, true], ['cup', 10000, 1260, 460], ['spoon', 12500, 1330, 700],
  ['cakes', 14900, 1330, 500, true], ['cup', 17000, 1400, 520], ['fork', 19100, 1480, 720], ['cakes', 20600, 1560, 640], ['fork', 24100, 1400, 940, true],
  ['teapot', 25500, 1400, 640], ['spoon', 27000, 1400, 760], ['teapot', 30300, 1300, 600, true], ['fork', 32200, 1300, 880],
];

export function build53(s: Setting): { layout: DirectLayout; line: Array<[number, number, number, boolean]> } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  /** the road's height line: x0, x1, y, two roads there? */
  const line: Array<[number, number, number, boolean]> = [];
  let c: Pt = { x: 0, y: Y53.table };
  const heartsBy = (flags: ReadonlyArray<{ x: number; floor: number }>) => flags.map((q) => ({ x: q.x + 60, floor: q.floor }));
  const f = (x: number, floor: number) => ({ x, floor });
  const push = (b: Beat) => beats.push({ ...b, hearts: easy ? heartsBy(b.flags ?? []) : [] });
  type Make = (at: (dx: number) => number, y: number) => Partial<Beat>;
  /** a stretch of cake or cloth, `len` long, `up` over the last (a drop under 0) */
  const road = (name: string, len: number, up: number, cake: boolean, make: Make = () => ({}), two = false) => {
    const y = c.y - up, x0 = c.x, x1 = c.x + len, b = make((dx) => x0 + dx, y);
    push({ name, x0, x1, cloths: [{ x0, x1, y, ...(cake ? { cake: true as const } : {}) }], ...b });
    line.push([x0, x1, y, two]);
    c = { x: x1, y };
  };
  /** a cake in tiers: each [length, up over the last]; `make` works from the first tier */
  const tiers = (name: string, ts: ReadonlyArray<readonly [number, number]>, make: (t: ReadonlyArray<{ x: number; y: number; len: number }>) => Partial<Beat> = () => ({})) => {
    const x0 = c.x, t: Array<{ x: number; y: number; len: number }> = [];
    for (const [len, up] of ts) { const y = c.y - up; t.push({ x: c.x, y, len }); line.push([c.x, c.x + len, y, false]); c = { x: c.x + len, y }; }
    push({ name, x0, x1: c.x, cloths: t.map((q) => ({ x0: q.x, x1: q.x + q.len, y: q.y, cake: true as const })), petals: t.filter((_, i) => i % 2 === 1).map((q) => petal(q.x + q.len * 0.5, q.y, 80)), ...make(t) });
  };
  /** two roads: a bough at this height from `a` to `b`, the low cloth `down` under it, out by sugar at its end */
  const hollow = (name: string, len: number, down: number, a: number, b: number, make: (at: (dx: number) => number, y: number, low: number) => Partial<Beat>) => {
    const x0 = c.x, y = c.y, low = y + down, x1 = x0 + len, at = (dx: number) => x0 + dx;
    push({ name, x0, x1, cloths: [{ x0, x1, y: low }], floors: [{ x0: at(a), x1: at(b), y, style: 'branch', thin: 24 }], ...make(at, y, low) });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  };
  /** cream, x0 to x1 on y: Easy's is shorter at both ends (more hard cake to stop on), never under the piece's shortest */
  const soft = (...cs: ReadonlyArray<readonly [number, number, number]>) => cs.map(([a, b, floor]) => { const k = easy ? Math.min(25, Math.floor((b - a - 90) / 2)) : 0; return { x0: a + k, x1: b - k, floor }; });
  /** sugar up `n` cubes' worth onto a floor (n+1) cubes up: the stairs stand on the end of the last stretch */
  const sugar = (x1: number, floor: number, ns: ReadonlyArray<1 | 2 | 3>) => ns.map((n, i) => ({ x: x1 - CUBE.w * (ns.length - i - 0.5), floor, n }));
  /** a jelly bridge: from this bank to one `up` over it */
  const jelly = (name: string, n: 2 | 3 | 4, sink = 8, petalOver?: number, extra: Make = () => ({})) => {
    const x0 = c.x, x1 = x0 + bridgeW(n), y = c.y + sink;
    push({ name, x0, x1, cloths: [{ x0, x1, y: y + JELLY.h }], jellies: [{ x0: x0 + AIR, y, n, ...(petalOver !== undefined ? { petalOver } : {}) }],
      petals: Array.from({ length: n }, (_, i) => petal(x0 + AIR + i * (JELLY.w + JELLY.gap) + JELLY.w / 2, y, 128 + (i % 2) * 14)), ...extra((dx) => x0 + dx, y) });
    line.push([x0, x1, y, false]);
    c = { x: x1, y: c.y };
  };
  /** cookies over a low floor: the gaps between them, and each one's height over the ledge */
  const cookies = (name: string, wide: readonly number[], ups: readonly number[], low = 80) => {
    const gaps = wide.map((g) => (easy ? Math.round(g * 0.75) : g)), x0 = c.x;
    // (Easy: what its narrower gaps save is more of the near ledge, so every beat after stands where Normal's does)
    const lip = wide.reduce((m, g, i) => m + g - gaps[i], 0); let x = x0 + lip;
    const row = ups.map((u, i) => { x += gaps[i]; const q = { x0: x, y: c.y - u }; x += COOKIE.w; return q; });
    const x1 = x + gaps[ups.length];
    push({ name, x0, x1, cloths: [...(lip ? [{ x0, x1: x0 + lip, y: c.y, cake: true as const }] : []), { x0: x0 + lip, x1, y: c.y + low }], cookies: row, petals: row.map((q) => petal(q.x0 + COOKIE.w / 2, q.y, 60)) });
    line.push([x0, x1, c.y, true]);
    c = { x: x1, y: c.y };
  };
  /** the petals up the throw's line: the first break shows it whole, the later ones only its top */
  const ARC = [[90, 140], [128, 230], [175, 285], [240, 300]] as const;
  /** LET IT BREAK, `w` wide, onto a cliff `up` over this ledge */
  const letBreak = (name: string, w: number, up: number, arcOf: ReadonlyArray<readonly [number, number]>, words: { hint?: string; fly?: string } = {}) => {
    const x0 = c.x, x1 = x0 + w, y = c.y, cliff = y - up;
    push({ name, x0, x1, cloths: [{ x0, x1, y: y + DROP.fall + DROP.h }], cookieDrops: [{ x0, x1, y, cliff, ...words }],
      petals: arcOf.map(([dx, up]) => petal(x0 + dx, y, up)) });
    line.push([x0, x1, y, false]);
    c = { x: x1, y };
  };

  // 1 THE TREE AND THE TABLE'S EDGE
  c = { x: 0, y: Y53.ground };
  push({ name: '1 the tree', x0: 0, x1: 900, floors: [{ x0: 0, x1: 900, y: Y53.ground, style: 'moss_stone' }], carvings: [{ x: 430, floor: Y53.ground, warn: 'eat' }], says: [{ x: 330, text: LINES_53.tree, story: 'Pokey' }],
    climbs: [{ x: 876, top: Y53.table, bottom: Y53.ground }], petals: [petal(640, Y53.ground), petal(876, Y53.ground, 150), petal(876, Y53.ground, 250)] });
  line.push([0, 900, Y53.ground, false]);
  c = { x: 900, y: Y53.table };
  // 2 THE COUNTRY OF CAKE
  road('2a the first look', 430, 0, false, (at, y) => ({ tables: [{ x: at(300), floor: y, card: CARD_53 }], flags: [f(at(90), y)] }));
  road('2b the first cake', 560, 48, true, (at, y) => ({ sniffs: [{ x: at(170), floor: y, take: 0 }], cubes: sugar(at(560), y, [1, 2, 3]), petals: [petal(at(170), y, 116), ...sugar(at(560), y, [1, 2, 3]).map((q) => petal(q.x, y - q.n * CUBE.h, 44))] }));
  road('2c the first hill', 520, 224, true, (at, y) => ({ says: [{ x: at(20), text: LINES_53.view, story: 'Dot' }], flags: [f(at(120), y)], petals: [petal(at(470), y, 70)] }));
  { // the hollow under the bough: the snail, on the flat, beside the sugar
    const x0 = c.x, y = c.y, low = y + 224, x1 = x0 + 760;
    push({ name: '2d by the sugar', x0, x1, cloths: [{ x0, x1, y: low }], floors: [{ x0: x0 + 110, x1: x0 + 590, y: y + 12, style: 'branch', thin: 24 }], cubes: sugar(x1, low, [1, 2, 3]),
      finds: [{ x: x0 + 330, floor: low, id: 'w5_snail' }], petals: [petal(x0 + 55, y, 96), petal(x0 + 320, y), petal(x0 + 200, low), petal(x0 + 460, low), petal(x0 + 675, y, 80)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  }
  // 3 JELLY
  tiers('3a the second hill', [[300, 0], [240, 62], [260, 44], [340, -90]], (t) => ({ flags: [f(t[0].x + 150, t[0].y)] }));
  jelly('3b two jellies', 2);
  road('3c the bank', 560, -20, true, (at, y) => ({ flags: [f(at(420), y)] }));
  jelly('3d three jellies', 3, 8, 1);
  road('3e a step up', 420, 88, true, (at, y) => ({}));
  jelly('3f the valley', 2, 60);
  tiers('3g over the valley', [[380, 10], [260, 40], [300, -40], [360, -76]], (t) => ({ flags: [f(t[0].x + 200, t[0].y)] }));
  // 4 COOKIES
  road('4a down a step', 640, -30, true, (at, y) => ({ sniffs: [{ x: at(300), floor: y, take: 1 }], petals: arc(at(300), y) }));
  cookies('4b one cookie', [50, 56], [0], 70);
  road('4c between', 360, 0, true, (at, y) => ({ flags: [f(at(170), y)] }));
  cookies('4d four cookies', [48, 72, 58, 84, 52], [0, 14, 22, 8]);
  tiers('4e the far side', [[330, 12], [280, 78], [360, 50]], (t) => ({ flags: [f(t[0].x + 170, t[0].y)] }));
  { // cookies over jelly: the accident that shows him (the turn's seed)
    const n = 4, x0 = c.x, x1 = x0 + bridgeW(n), y = c.y, top = y + 92, a = x0 + 72, b = x0 + 72 + 130 + 62;
    push({ name: '4f cookies over jelly', x0, x1, cloths: [{ x0, x1, y: top + JELLY.h }], jellies: [{ x0: x0 + AIR, y: top, n: 4 }], cookies: [{ x0: a, y }, { x0: b, y }],
      petals: [petal(a + 65, y, 60), petal(b + 65, y, 60), petal(a + 65, y, 130), petal(b + 65, y, 130)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  }
  tiers('4g the home side', [[400, 0], [240, -84], [300, -70]], (t) => ({ flags: [f(t[1].x + 80, t[1].y)], sniffs: [{ x: t[0].x + 180, floor: t[0].y, take: 2 }], petals: [petal(t[0].x + 180, t[0].y, 116), petal(t[1].x + 160, t[1].y, 80), petal(t[2].x + 200, t[2].y)] }));
  // 5 SLEEPING BEETLES
  road('5a the first shell', 540, 40, true, (at, y) => ({ beetles: [{ x: at(360), floor: y }], petals: [petal(at(360), y - 64, 60)] }));
  road('5a cream', 660, -36, true, (at, y) => ({ cream: soft([at(290), at(480), y]), petals: [petal(at(385), y, 100)] }));
  { // a second one, and the bough its shell reaches
    const x0 = c.x, y = c.y + 80, x1 = x0 + 1500, up = y - 188;
    push({ name: '5b the step that breathes', x0, x1, cloths: [{ x0, x1, y, cake: true }], floors: [{ x0: x0 + 640, x1: x0 + 1240, y: up, style: 'branch', thin: 24 }],
      beetles: [{ x: x0 + 560, floor: y, flip: true }, { x: x0 + 1310, floor: y }], cream: soft([x0 + 690, x0 + 900, y], [x0 + 1010, x0 + 1180, y]), flags: [f(x0 + 160, y), f(x0 + 1430, y)], says: [{ x: x0 + 1010, text: LINES_53.beetle, story: 'Dot' }],
      petals: [petal(x0 + 330, y), petal(x0 + 560, y - 64, 60), petal(x0 + 790, up), petal(x0 + 960, up), petal(x0 + 1130, up), petal(x0 + 795, y, 60)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  }
  // 5c SUGAR OVER CREAM: hop from lump to lump, or walk the cream under them (and never stop)
  hollow('5c sugar over cream', 1240, 112, 0, 0, (at, y, low) => {
    const lump = (dx: number, n: 1 | 2 | 3) => ({ x: at(dx), floor: low, n });
    return { floors: [], cubes: [lump(90, 1), lump(150, 2), lump(310, 1), lump(370, 2), lump(650, 1), lump(710, 2), lump(1210, 1)], cream: soft([at(460), at(560), low], [at(800), at(1115), low]),
      petals: [petal(at(150), y, 60), petal(at(230), y, 100), petal(at(510), y, 90), petal(at(690), y, 60), petal(at(800), y, 100), petal(at(960), low, 60), petal(at(1080), low, 60)] };
  });
  // 6 THE STUMP AMONG THE CRUMBS: in a hollow under the road
  tiers('6a over the crumbs', [[260, 70], [300, 56], [260, -90], [300, -60]], (t) => ({ flags: [f(t[0].x + 130, t[0].y)] }));
  { const x0 = c.x, y = c.y, low = y + 190, x1 = x0 + 900;
    push({ name: '6b the stump', x0, x1, cloths: [{ x0, x1: x1 - 180, y: low }, { x0: x1 - 180, x1, y: low - 95 }], floors: [{ x0: x0 + 120, x1: x0 + 690, y, style: 'branch', thin: 24 }], stumps: [{ x: x0 + 420, floor: low, id: 'crumbs' }],
      petals: [petal(x0 + 60, y, 90), petal(x0 + 430, y), petal(x0 + 340, low, 100), petal(x0 + 500, low, 100)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y: low - 95 }; }
  tiers('6c the last of the hill', [[380, 0], [260, 40], [300, -96]], (t) => ({ flags: [f(t[0].x + 200, t[0].y)] }));
  jelly('6d jelly stairs', 2);
  road('6e the first stair', 400, 92, true, (at, y) => ({}));
  jelly('6f jelly stairs', 3, 16, 1);
  tiers('6g and down again', [[400, 78], [260, -70], [300, -96], [240, -80]], (t) => ({ flags: [f(t[0].x + 250, t[0].y)] }));
  jelly('6h jelly at the foot', 3, 30);
  // 7 THE TURN
  road('7a under the cliff', 620, -20, false, (at, y) => ({ flags: [f(at(330), y)] }));
  letBreak('7b let it break', 220, 246, ARC, { hint: LINES_53.break, fly: LINES_53.fly });
  road('7c and there is another', 470, 246, true, (at, y) => ({}));
  letBreak('7d let it break again', 236, 264, [[125, 230], [190, 300]]);
  road('7e the top of the world', 760, 264, true, (at, y) => ({ flags: [f(at(560), y)] }));
  // 8 THE PLATTER
  tiers('7f down the far side', [[200, -80], [180, -90]]);
  hollow('7g two ways down', 820, 200, 120, 640, (at, y, low) => ({ cubes: sugar(at(820), low, [1, 2, 3]), petals: [petal(at(60), y, 90), petal(at(350), y), petal(at(300), low), petal(at(480), low), petal(at(730), y, 80)] }));
  cookies('7h cookies on the way', [60, 84, 50, 66], [6, 24, 12], 84);
  tiers('8a down to the platter', [[320, 0], [300, -90]], (t) => ({ flags: [f(t[0].x + 160, t[0].y)] }));
  jelly('8b jelly', 3, 8);
  road('8c the plate', 420, 0, false, (at, y) => ({}));
  cookies('8d cookies', [58, 80, 46], [0, 18]);
  road('8e shell', 640, 14, false, (at, y) => ({ flags: [f(at(110), y)], cream: soft([at(230), at(400), y]), beetles: [{ x: at(540), floor: y }], petals: [petal(at(315), y, 80), petal(at(540), y - 64, 60)] }));
  road('8e a rest', 480, 34, false, (at, y) => ({}));
  letBreak('8f one more', 210, 238, [[120, 225], [185, 285]]);
  road('8g on the run', 440, 238, true, (at, y) => ({}));
  jelly('8h jelly', 4, 20);
  road('8i the plate again', 560, 30, false, (at, y) => ({ flags: [f(at(130), y)], beetles: [{ x: at(470), floor: y }], cream: soft([at(210), at(340), y]), petals: [petal(at(275), y, 90), petal(at(470), y - 64, 60)] }));
  road('8i and on', 480, 44, false, (at, y) => ({ beetles: [{ x: at(240), floor: y, flip: true }], petals: [petal(at(60), y, 110), petal(at(240), y - 64, 60)] }));
  cookies('8j the last cookies', [54, 88, 62], [10, 26], 88);
  tiers('8k the last cake', [[380, 6], [240, 90], [300, 84]], (t) => ({ flags: [f(t[2].x + 130, t[2].y)] }));
  // 9 THE ICING, THE RIBBON
  { const x0 = c.x, y = c.y, foot = Y53.table, run = Math.round((foot - y) / 0.5), x1 = x0 + run + 240;
    push({ name: '9a the icing', x0, x1, icing: [{ pts: [{ x: x0, y }, { x: x0 + run, y: foot }, { x: x1, y: foot }] }],
      petals: Array.from({ length: 5 }, (_, i) => petal(x0 + 120 + (i * (run - 200)) / 4, y + (120 + (i * (run - 200)) / 4) * 0.5, 50 + (i % 3) * 22)) });
    for (let i = 0; i < 6; i++) line.push([x0 + (run * i) / 6, x0 + (run * (i + 1)) / 6, Math.round(y + ((foot - y) * (i + 1)) / 6), false]);
    line.push([x0 + run, x1, foot, false]);
    c = { x: x1, y: foot }; }
  // (480 long with the slide's level foot before it: from a shorter one an open leaf glides over it to the forest floor, and the checker's
  //  shortest way ran under the table, not down the ribbon)
  road("9b the table's edge", 480, 0, false, (at, y) => ({ says: [{ x: at(-230), text: LINES_53.end, story: 'Pokey' }], flags: [f(at(90), y)], petals: [petal(at(200), y, 70)] }));
  push({ name: '9c down the ribbon', x0: c.x, x1: c.x + 1100, floors: [{ x0: c.x, x1: c.x + 1100, y: Y53.foot, style: 'moss_stone' }], ribbons: [{ x: c.x + 24, top: Y53.table, bottom: Y53.foot }], says: [{ x: c.x + 60, text: LINES_53.endDot, story: 'Dot' }],
    petals: [petal(c.x + 24, Y53.foot, 240), petal(c.x + 24, Y53.foot, 130), petal(c.x + 330, Y53.foot)] });
  line.push([c.x, c.x + 1100, Y53.foot, false]);
  const width = c.x + 1100;
  beats[0].farTable = HORIZON.map(([kind, x, floor, h, flip]) => ({ kind, x, floor, h, ...(flip ? { flip: true as const } : {}) }));
  return { layout: { width, height: Y53.height, spawn: { x: 160, floor: Y53.ground }, exit: { x: width - 260, floor: Y53.foot }, beats }, line };
}
export const LEVEL_53: DirectLevel = { id: '5-3', layouts: [{ normal: build53('normal').layout, easy: build53('easy').layout }] };
