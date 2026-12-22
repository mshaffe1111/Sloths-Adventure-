/**
 * 5-3 "NOT ONE CRUMB" (DIRECT-53): tiny Pokey on a tea table as big as a country. The first third teaches (every miss there lands on a low
 * cloth and costs the climb); from beat 5 a drop is a drop on Normal (one heart, back on the ledge he left) and a low cloth on Easy. The turn
 * is beat 7, LET IT BREAK twice; the crux is the climb after it, 8e to 8i, and the slide out of it is the easy way home. Data only: every
 * piece and its limits live in w5Feast.ts.
 */
import type { Beat, DirectLayout, DirectLevel, Setting } from './lay.ts';
import { COOKIE, CUBE, DROP, JELLY } from '../w5Feast.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_53 = {
  tree: 'say.5-3.tree', view: 'say.5-3.view', beetle: 'say.5-3.beetle', break: 'say.5-3.break', fly: 'say.5-3.fly', end: 'say.5-3.end', endDot: 'say.5-3.end.dot', cookies: 'say.5-3.cookies',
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
/** a cake pillar that holds one shell, or one lump of sugar with room to land before it */
/** the crux's numbers (Normal), by the bots on the phone's touch layer, the second jump and the leaf in hand */
const CRUX = { apart: 80, last: 70, out: 16, gaps: [92, 110, 104], wide: [110, 110], ups: [70, 142, 118] } as const;
const PETAL = 34, AIR = 14, PILLAR = 130, DIP = 172, STEEP = 0.615;
type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x: Math.round(x), floor: Math.round(floor - (up - PETAL)), n: 1 });
const arc = (x: number, floor: number, half = 85, top = 116): Row[] => [petal(x - half, floor, top - 50), petal(x, floor, top), petal(x + half, floor, top - 50)];
const bridgeW = (n: number) => n * JELLY.w + (n - 1) * JELLY.gap + 2 * AIR;

/**
 * THE HORIZON: forks and spoons like towers, a teapot like a hill, all along the way (x where the camera has it in its middle; it moves at a
 * fifth of his pace, so each is in sight for about 3000 px of road, one or two at a time). Each stands on the table's line under the lowest cloth near it, so no
 * foot ever shows in the air; the two cliffs' summit has the tallest of them.
 * None stands behind a LET IT BREAK: there he must read the cookie, the jelly and the arc against clear sky. Everywhere else one is in view
 * (farSky.test.ts)
 */
const HORIZON: ReadonlyArray<readonly ['fork' | 'spoon' | 'teapot' | 'cup' | 'cakes', number, number, number, boolean?]> = [
  ['fork', 1000, 1260, 520], ['teapot', 2700, 1260, 440], ['cakes', 5200, 1260, 520], ['fork', 7700, 1260, 680, true], ['cup', 10000, 1260, 460], ['spoon', 12500, 1330, 700],
  ['cakes', 14900, 1330, 500, true], ['cup', 16700, 1400, 520], ['cakes', 21500, 1680, 720], ['fork', 24000, 1640, 1000, true],
  ['cup', 27500, 1600, 560], ['spoon', 29200, 1700, 1000], ['teapot', 31000, 1300, 600, true], ['fork', 32700, 1560, 980],
];

export function build53(s: Setting): { layout: DirectLayout; line: Array<[number, number, number, boolean]> } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  /** the road's height line: x0, x1, y, two roads there? */
  const line: Array<[number, number, number, boolean]> = [];
  let c: Pt = { x: 0, y: Y53.table };
  const heartsBy = (flags: ReadonlyArray<{ x: number; floor: number }>, x1: number) => flags.map((q) => ({ x: q.x + 60 < x1 - 24 ? q.x + 60 : q.x - 60, floor: q.floor }));
  const f = (x: number, floor: number) => ({ x, floor });
  const push = (b: Beat) => beats.push({ ...b, hearts: easy ? heartsBy(b.flags ?? [], b.x1) : [] });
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
  /** cake if the ledge that ends at x is cake: what Easy adds to a ledge is more of the same */
  const icingOn = (x: number) => (beats[beats.length - 1].cloths?.some((q) => q.x1 === x && 'cake' in q && q.cake) ? { cake: true as const } : {});
  /** A DIP from x0 to x1 between two ledges, `hi` the higher one's height: a cloth DIP under it and a lump of sugar at its far foot, so a miss
   *  costs the climb and nothing else */
  const dip = (x0: number, x1: number, hi: number) => ({ cloth: { x0, x1, y: hi + DIP }, cube: { x: x1 - CUBE.w / 2, floor: hi + DIP, n: 1 as const } });
  /**
   * A DROP `w` wide to a ledge `up` over this one. `real`: Normal has nothing under it (a fall costs a heart). Not real (the first third,
   * where he learns), and every one on Easy: a dip. Easy's are narrower, and where Normal asks for two jumps one will do; what is saved is
   * more of the near ledge, so every beat stands where Normal's does. What a jump reaches (flown in the engine, Normal): one 163 px level,
   * 144 at 40 up; two 292; two and the leaf 549; and every bot takes off 30 to 50 px early, so one jump is asked for up to 125 px and two
   * from 185 to 215
   */
  const drop = (name: string, w: number, up = 0, real = true) => {
    const x0 = c.x, x1 = x0 + w, g = easy ? (w > 163 ? 130 : Math.max(98, Math.round(w * 0.85))) : w, lip = Math.max(0, w - g), d = dip(x0 + lip, x1, Math.min(c.y, c.y - up));
    push({ name, x0, x1, ...(real && !easy ? {} : { cloths: [...(lip ? [{ x0, x1: x0 + lip, y: c.y, ...icingOn(x0) }] : []), d.cloth], cubes: [d.cube] }), petals: [petal(x0 + w / 2, c.y - Math.max(0, up), w > 163 ? 175 : 128)] });
    line.push([x0, x1, c.y, false]);
    c = { x: x1, y: c.y };
  };
  /**
   * SHELLS ON THEIR OWN CAKES over a real drop, a pillar a shell, `gaps` between them (the last to the far bank). Each shell's back stands
   * over the one before, and the far bank at the last one's height: what he leaps to is never under him (a far side that lies lower reads
   * as a step down, and he walks off). Easy: the same shells asleep on one long slice
   */
  const shells = (name: string, gaps: readonly number[]) => {
    const x0 = c.x, y = c.y, at: Array<{ x: number; y: number }> = [], n = gaps.length - 1, rise = 30 + 24 * (n - 1); let x = x0;
    for (let i = 0; i < n; i++) { x += gaps[i]; at.push({ x, y: y + 34 - 24 * i }); x += PILLAR; }
    x += gaps[n];
    if (easy) {
      // (the far bank is level with the last shell's back, as on Normal: a lower one reads as a step down, and he walks into the dip)
      const a = x0 + 100, b = x - 100, w = b - a, m = Math.round(a + (w * Math.ceil(n / 2)) / n), lo = y + 10, hi = y - rise + 64, d = dip(x0, a, y), e = dip(b, x, y - rise);
      const on = at.map((_, i) => { const bx = Math.round(a + ((i + 0.5) * w) / n); return { x: bx, floor: bx < m ? lo : hi }; });
      push({ name, x0, x1: x, cloths: [d.cloth, { x0: a, x1: m, y: lo, cake: true }, { x0: m, x1: b, y: hi, cake: true }, e.cloth], cubes: [d.cube, e.cube],
        beetles: on.map((q, i) => ({ ...q, ...(i % 2 ? { flip: true as const } : {}) })), petals: [petal(x0 + 50, lo, 128), ...on.slice(1, -1).map((q) => petal(q.x, q.floor - 64, 66)), petal(x - 50, y - rise, 128)] });
    } else push({ name, x0, x1: x, cloths: at.map((q) => ({ x0: q.x, x1: q.x + PILLAR, y: q.y, cake: true as const })),
      beetles: at.map((q, i) => ({ x: q.x + PILLAR / 2, floor: q.y, ...(i % 2 ? { flip: true as const } : {}) })), petals: at.map((q) => petal(q.x + PILLAR / 2, q.y - 64, 66)) });
    line.push([x0, x, y, false]);
    c = { x, y };
    return rise;
  };
  /** SLICES over a real drop: narrow cakes `wide` across, each `ups` over this ledge; a 230 px one carries cream he must not rest on */
  const slices = (name: string, normal: { gaps: readonly number[]; wide: readonly number[]; ups: readonly number[] }, easier: { gaps: readonly number[]; wide: readonly number[]; ups: readonly number[] }) => {
    const { gaps, wide, ups } = easy ? easier : normal;
    const x0 = c.x, y = c.y, cloths: NonNullable<Beat['cloths']> = [], cubes: NonNullable<Beat['cubes']> = [], cream: NonNullable<Beat['cream']> = [], pets: Row[] = []; let x = x0, was = 0;
    const low = (z: number, up: number) => { if (easy) { const d = dip(x, z, y - Math.max(was, up)); cloths.push(d.cloth); cubes.push(d.cube); } x = z; };
    wide.forEach((w, i) => {
      low(x + gaps[i], ups[i]);
      cloths.push({ x0: x, x1: x + w, y: y - ups[i], cake: true });
      if (w === 262) cream.push(...soft([x + 61, x + 153, y - ups[i]]));
      if (i % 2 === 0) pets.push(petal(x + w / 2, y - ups[i], w === 262 ? 110 : PETAL + 20));
      x += w; was = ups[i];
    });
    low(x + gaps[wide.length], was);
    push({ name, x0, x1: x, cloths, cubes, cream, petals: pets });
    line.push([x0, x, y, false]);
    c = { x, y };
    return was;
  };
  /**
   * STEPS up over a real drop: cakes `wide` across, each `ups` over the one before, the far bank last. Easy: the same width and height by a
   * dip, two low steps, and the same again
   */
  const steps = (name: string, gaps: readonly number[], wide: readonly number[], ups: readonly number[]) => {
    const x0 = c.x, y0 = c.y, cloths: NonNullable<Beat['cloths']> = [], cubes: NonNullable<Beat['cubes']> = [], pets: Row[] = []; let x = x0, y = c.y;
    gaps.forEach((g, i) => {
      pets.push(petal(x + g / 2, y - ups[i], 96));
      x += g; y -= ups[i];
      if (i < wide.length) { if (!easy) cloths.push({ x0: x, x1: x + wide[i], y, cake: true }); x += wide[i]; }
    });
    if (easy) {
      let a = x0, h = y0; const up = (y0 - y) / 4;
      for (const half of [0, 1]) {
        const d = dip(a, a + 100, h); cloths.push(d.cloth); cubes.push(d.cube); a += 100;
for (const k of [0, 1, 2]) { const z = half && k === 2 ? x : a + Math.floor((x - x0 - 200) / 6); h = Math.round(y0 - up * (half * 2 + k)); cloths.push({ x0: a, x1: z, y: h, cake: true }); a = z; }
      }
    }
    push({ name, x0, x1: x, cloths, cubes, petals: easy ? [petal(x0 + 50, y0, 128)] : pets });
    line.push([x0, x, y, false]);
    c = { x, y };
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
    push({ name, x0, x1, cloths: [...(lip ? [{ x0, x1: x0 + lip, y: c.y, ...icingOn(x0) }] : []), { x0: x0 + lip, x1, y: c.y + low }], cookies: row, petals: row.map((q) => petal(q.x0 + COOKIE.w / 2, q.y, 60)) });
    line.push([x0, x1, c.y, true]);
    c = { x: x1, y: c.y };
  };
  /** the petals up the throw's line: the first break shows it whole, the later ones only its top */
  const ARC = [[90, 140], [128, 230], [175, 285], [240, 300]] as const;
  /**
   * A COOKIE RUN over a real drop (ENG-W5D's `drop` row, its limits in feastFaults): three cookies 240 under this ledge. He drops onto the
   * first and cannot hop back: from there it is on, or down. A step off the ledge comes down 125 px out, a running leap 205 to 240: `near`
   * and `apart` put cookie under both, and `last` is short: a leap from the second cookie clears the third. Easy: a low floor under it all. The far ledge lies `up` over the cookies
   */
  const cookieRun = (name: string, near: number, apart: number, last: number, up: number, n: 3 | 4 = 3) => {
    const x0 = c.x, y = c.y + 240, x1 = x0 + near + n * COOKIE.w + (n - 1) * apart + last;
    push({ name, x0, x1, ...(easy ? { cloths: [{ x0, x1, y: y + 80 }] } : {}), cookies: [{ x0: x0 + near, y, n, apart, drop: true }], petals: Array.from({ length: n }, (_, i) => petal(x0 + near + i * (COOKIE.w + apart) + COOKIE.w / 2, y, 60)) });
    line.push([x0, x1, y, false]);
    c = { x: x1, y: y - up };
  };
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
  push({ name: '1 the tree', x0: 0, x1: 584, floors: [{ x0: 0, x1: 584, y: Y53.ground, style: 'moss_stone' }], carvings: [{ x: 385, floor: Y53.ground, warn: 'eat' }], says: [{ x: 215, text: LINES_53.tree, story: 'Pokey' }],
    climbs: [{ x: 560, top: Y53.table, bottom: Y53.ground }], petals: [petal(560, Y53.ground, 150), petal(560, Y53.ground, 250)] });
  line.push([0, 584, Y53.ground, false]);
  c = { x: 584, y: Y53.table };
  // 2 THE COUNTRY OF CAKE
  road('2a the first look', 430, 0, false, (at, y) => ({ tables: [{ x: at(300), floor: y, card: CARD_53 }], flags: [f(at(90), y)] }));
  drop('2a from the cloth to the cake', 100, 30, false);
  road('2b the first cake', 484, 30, true, (at, y) => ({ sniffs: [{ x: at(152), floor: y, take: 0 }], cubes: sugar(at(484), y, [1, 2, 3]), petals: [petal(at(152), y, 116), ...sugar(at(484), y, [1, 2, 3]).map((q) => petal(q.x, y - q.n * CUBE.h, 44))] }));
  road('2c the first hill', 230, 224, true, (at, y) => ({ flags: [f(at(130), y)] }));
  drop('2c a slice is gone', 112, 0, false);
  road('2c the hill goes on', 200, 0, true);
  { // the hollow under the bough: the snail, on the flat, beside the sugar
    const x0 = c.x, y = c.y, low = y + 224, x1 = x0 + 740;
    // (the view's line: here, not on the crest at 1,618, where "Don't eat." is still up and the first cake's "Pokey. No." next: 4 plays of 8 heard it there)
    push({ name: '2d by the sugar', x0, x1, says: [{ x: x0 + 258, text: LINES_53.view, story: 'Dot' }], cloths: [{ x0, x1, y: low }], floors: [{ x0: x0 + 100, x1: x0 + 290, y: y + 12, style: 'branch', thin: 24 }, { x0: x0 + 404, x1: x0 + 590, y: y + 12, style: 'branch', thin: 24 }], cubes: sugar(x1, low, [1, 2, 3]),
      finds: [{ x: x0 + 330, floor: low, id: 'w5_snail' }], petals: [petal(x0 + 55, y, 96), petal(x0 + 320, y), petal(x0 + 200, low), petal(x0 + 460, low), petal(x0 + 675, y, 80)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  }
  // 3 JELLY (every drop up to 4f is a low one: the first third teaches)
  tiers('3a the second hill', [[190, 0], [170, 62]], (t) => ({ flags: [f(t[0].x + 80, t[0].y)] }));
  drop('3a a gap', 118, 0, false);
  road('3a the hill goes on', 150, 0, true);
  jelly('3b two jellies', 2, 60);
  road('3c the bank', 341, -90, true);
  drop('3c a gap in it', 106, 0, false);
  road('3c the far half', 126, 0, true, (at, y) => ({ flags: [f(at(63), y)] }));
  jelly('3d three jellies', 3, 8, 1);
  road('3e a step up', 341, 88, true);
  drop('3e off the step', 122, -10, false);
  road('3e the brink', 124, -10, true);
  jelly('3f the valley', 2, 60);
  road('3g over the valley', 341, 10, true, (at, y) => ({ flags: [f(at(200), y)] }));
  drop('3g the valley side', 121, 0, false);
  road('4a down a step', 460, 0, true, (at, y) => ({ sniffs: [{ x: at(240), floor: y, take: 1 }], petals: [petal(at(240), y, 116)] }));
  // 4 COOKIES
  cookies('4b one cookie', [50, 56], [0], 70);
  road('4c between', 330, 0, true, (at, y) => ({ flags: [f(at(170), y)] }));
  cookies('4d four cookies', [48, 72, 58, 84, 52], [0, 14, 22, 8]);
  tiers('4e the far side', [[170, 12], [130, 82]], (t) => ({ flags: [f(t[0].x + 100, t[0].y)] }));
  drop('4e and a gap', 125, 8, false);
  road('4e up to the jellies', 124, 8, true);
  { // cookies over jelly: the accident that shows him (the turn's seed)
    const n = 4, x0 = c.x, x1 = x0 + bridgeW(n), y = c.y, top = y + 92, a = x0 + 72, b = x0 + 72 + 130 + 62;
    push({ name: '4f cookies over jelly', x0, x1, cloths: [{ x0, x1, y: top + JELLY.h }], jellies: [{ x0: x0 + AIR, y: top, n: 4 }], cookies: [{ x0: a, y }, { x0: b, y }],
      petals: [petal(a + 65, y, 60), petal(b + 65, y, 60), petal(a + 65, y, 130), petal(b + 65, y, 130)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  }
  tiers('4g the home side', [[340, 0], [230, -84]], (t) => ({ flags: [f(t[1].x + 80, t[1].y)], sniffs: [{ x: t[0].x + 190, floor: t[0].y, take: 2 }], petals: [petal(t[0].x + 190, t[0].y, 116)] }));
  // 5 SLEEPING BEETLES: one on cake; then three on their own cakes. FROM HERE A FALL COSTS (Normal)
  drop('4g the last learning gap', 114, 0, false);
  road('5a the first shell', 620, 0, true, (at, y) => ({ beetles: [{ x: at(200), floor: y }], flags: [f(at(400), y)], says: [{ x: at(430), text: LINES_53.beetle, story: 'Dot' }], petals: [petal(at(200), y - 64, 60)] }));
  const top5 = shells('5a shells over the drop', [62, 58, 38, 56]);
  // 5b CREAM AT THE EDGE: he may not stop on it, so he looks before it. THE BRAVE WAY over it: a shell up to the bough, then crumbling shelves
  {
    const x0 = c.x, y = c.y - top5, up = y - 188, at = (dx: number) => x0 + dx, bank = 690, near = 104, mid = 400, far = 96;
    const x1 = at(bank + near + mid + far), isle = at(bank + near), dips = easy ? [dip(at(bank), isle, y), dip(isle + mid, x1, y)] : [];
    push({
      name: "5b the cream's edge", x0, x1,
      cloths: [{ x0, x1: at(bank), y, cake: true }, ...dips.map((d) => d.cloth), { x0: isle, x1: isle + mid, y, cake: true }],
      cubes: dips.map((d) => d.cube),
      beetles: [{ x: at(270), floor: y, flip: true }], flags: [f(at(110), y)],
      cream: soft([at(440), at(580), y], [isle + 110, isle + 220, y]),
      floors: [{ x0: at(350), x1: at(620), y: up, style: 'branch', thin: 24 }, ...[720, 930, 1130].map((dx, i) => ({ x0: at(dx), x1: at(dx + 120), y: up - [6, 24, 10][i], style: 'branch' as const, thin: 24, crumble: true as const }))],
      petals: [petal(at(270), y - 64, 60), petal(at(490), up), petal(at(990), up, 90), petal(isle + mid + far / 2, y, 128)],
    });
    line.push([x0, x1, y, true]);
    c = { x: x1, y };
  }
  // (the brave way's end: a bough over the next bank, a bare stump on it: its secret is the best petal in the level)
  { const x0 = c.x, y = c.y, up = y - 198;
    push({ name: '5b the far bank', x0, x1: x0 + 520, cloths: [{ x0, x1: x0 + 520, y, cake: true }], floors: [{ x0: x0 + 10, x1: x0 + 330, y: up, style: 'branch', thin: 24 }], stumps: [{ x: x0 + 210, floor: up, id: 'brave' }], flags: [f(x0 + 400, y)], petals: [petal(x0 + 90, up), petal(x0 + 210, up, 140)] });
    line.push([x0, x0 + 520, y, true]);
    c = { x: x0 + 520, y }; }
  const top5c = slices('5c slices over the drop', { gaps: [80, 90, 76, 185, 84], wide: [150, 140, 262, 210], ups: [0, 24, 34, 34] },
    { gaps: [100, 100, 125, 100], wide: [336, 262, 254], ups: [8, 16, 34] });
  // 6 THE STUMP AMONG THE CRUMBS, the first rest: in a hollow under the road
  road('6a over the crumbs', 330, top5c + 10, true, (at, y) => ({ flags: [f(at(150), y)] }));
  drop('6a a crumb is gone', 86, 0);
  tiers('6a down to the rest', [[130, 0], [110, -60]]);
  { const x0 = c.x, y = c.y, low = y + 190, x1 = x0 + 900;
    push({ name: '6b the stump', x0, x1, cloths: [{ x0, x1: x1 - 180, y: low }, { x0: x1 - 180, x1, y: low - 95 }], floors: [{ x0: x0 + 106, x1: x0 + 330, y, style: 'branch', thin: 24 }, { x0: x0 + 448, x1: x0 + 690, y, style: 'branch', thin: 24 }], stumps: [{ x: x0 + 400, floor: low, id: 'crumbs' }],
      petals: [petal(x0 + 389, y, 128), petal(x0 + 320, low, 100), petal(x0 + 480, low, 100)] });
    line.push([x0, x1, y, true]);
    c = { x: x1, y: low - 95 }; }
  road('6c the last of the hill', 230, 0, true, (at, y) => ({ flags: [f(at(140), y)] }));
  drop('6c and off it', 186, 0);
  road('6c the brink', 124, 0, true);
  jelly('6d jelly stairs', 2);
  road('6e the first stair', 341, 92, true);
  drop('6e off the stair', 88, 0);
  road('6e the next stair', 130, 0, true, (at, y) => ({ flags: [f(at(70), y)] }));
  jelly('6f jelly stairs', 2, 16, 1);
  road('6g the top stair', 341, 78, true);
  drop('6g two jumps', 185);
  tiers('6g and down again', [[230, 0], [190, -90]], (t) => ({ flags: [f(t[0].x + 100, t[0].y)] }));
  drop('6g the last before the table', 84, 0);
  tiers('6g down to the table', [[124, 0], [124, -80]]);
  jelly('6h jelly at the foot', 2, 30);
  // 7 THE TURN
  road('7a under the cliff', 341, -20, false, (at, y) => ({ flags: [f(at(250), y)] }));
  letBreak('7b let it break', 220, 246, ARC, { hint: LINES_53.break, fly: LINES_53.fly });
  road('7c and there is another', 470, 246, true);
  letBreak('7d let it break again', 236, 264, [[125, 230], [190, 300]]);
  // (the second rest: the top of the world)
  road('7e the top of the world', 660, 264, true, (at, y) => ({ flags: [f(at(470), y)] }));
  drop('7f off the top', 88);
  road('7f the far side', 240, 0, true);
  cookieRun('7f three cookies and nothing under them', 88, 40, 46, 16);
  road('7f a ledge', 300, 0, true, (at, y) => ({ flags: [f(at(160), y)] }));
  drop('7g and off that', 186);
  tiers('7g a plate', [[190, 0], [240, -90]], (t) => ({ flags: [f(t[0].x + 80, t[0].y)] }));
  drop('7g off the plate', 84, 0);
  road('8a a short cake', 124, 0, true);
  jelly('8b jelly', 2, 8);
  road('8c the plate', 341, -20, false);
  const top8 = shells('8d shells again', [78, 64, 54]);
  // 8 THE CRUX, one climb: a flag, cream at an edge, a shell, three cookies, LET IT BREAK, a short cake, jelly, cream at an edge, home
  road('8e the climb begins', 600, top8, false, (at, y) => ({ flags: [f(at(120), y)], cream: soft([at(350), at(500), y]) }));
  const top8e = shells('8e two shells in the drop', [80, 72, 56]);
  road('8e a plate', 170, top8e, false);
  cookies('8e three cookies', [62, 90, 80, 66], [10, 30, 16], 84);
  road('8e a rest', 240, 10, false, (at, y) => ({ flags: [f(at(160), y)] }));
  letBreak('8f one more', 210, 238, [[120, 225], [185, 285]]);
  road('8g over the cliff', 330, 238, true, (at, y) => ({ flags: [f(at(170), y)] }));
  // THE CRUX: four cookies and nothing under them, then up the cake's own steps over nothing, each as narrow as a plate. A leaf carries him along,
  // never up: only a second jump at its top gets him onto the next
  if (!easy) cookieRun('8i four cookies and nothing under them', 88, CRUX.apart, CRUX.last, CRUX.out, 4);
  else { // (Easy: down by three low steps, the same four cookies over a low cloth: the deep drop read as no way on, and he turned back)
    const x0 = c.x, w = 88 + 4 * COOKIE.w + 3 * CRUX.apart + CRUX.last, y = c.y + 240 - CRUX.out, s = 70, g = Math.floor((w - 3 * s - 4 * COOKIE.w) / 5), at = (i: number) => x0 + 3 * s + g + i * (COOKIE.w + g);
    push({ name: '8i four cookies and nothing under them', x0, x1: x0 + w, cloths: [...[1, 2, 3].map((k) => ({ x0: x0 + (k - 1) * s, x1: x0 + k * s, y: k === 3 ? y : c.y + Math.round(((240 - CRUX.out) * k) / 3), cake: true as const })), { x0: x0 + 3 * s, x1: x0 + w, y: y + 80 }],
      cookies: [{ x0: at(0), y, n: 4, apart: g }], petals: [0, 1, 2, 3].map((i) => petal(at(i) + COOKIE.w / 2, y, 60)) });
    line.push([x0, x0 + w, y, true]);
    c = { x: x0 + w, y };
  }
  road('8i a ledge to breathe on', 190, 0, true, (at, y) => ({ flags: [f(at(100), y)] }));
  steps('8i up the steps', CRUX.gaps, CRUX.wide, CRUX.ups);
  road('8k the last cake', 250, 0, true, (at, y) => ({ flags: [f(at(130), y)] }));
  // 9 THE ICING, THE RIBBON
  { const x0 = c.x, y = c.y, foot = Y53.table, run = Math.round((foot - y) / STEEP), x1 = x0 + run + 240;
    push({ name: '9a the icing', x0, x1, icing: [{ pts: [{ x: x0, y }, { x: x0 + run, y: foot }, { x: x1, y: foot }] }],
      petals: Array.from({ length: 5 }, (_, i) => petal(x0 + 120 + (i * (run - 200)) / 4, y + (120 + (i * (run - 200)) / 4) * STEEP, 50 + (i % 3) * 22)) });
    for (let i = 0; i < 6; i++) line.push([x0 + (run * i) / 6, x0 + (run * (i + 1)) / 6, Math.round(y + ((foot - y) * (i + 1)) / 6), false]);
    line.push([x0 + run, x1, foot, false]);
    c = { x: x1, y: foot }; }
  // (480 long with the slide's level foot before it: from a shorter one an open leaf glides over it to the forest floor, and the checker's
  //  shortest way ran under the table, not down the ribbon)
  road("9b the table's edge", 480, 0, false, (at, y) => ({ says: [{ x: at(-230), text: LINES_53.end, story: 'Pokey' }], flags: [f(at(40), y)], petals: [petal(at(200), y, 70)] }));
  push({ name: '9c down the ribbon', x0: c.x, x1: c.x + 960, floors: [{ x0: c.x, x1: c.x + 960, y: Y53.foot, style: 'moss_stone' }], ribbons: [{ x: c.x + 24, top: Y53.table, bottom: Y53.foot }], says: [{ x: c.x + 420, text: LINES_53.endDot, story: 'Dot' }], // (by the door, once "Not one crumb." has been read: at the ribbon's foot it was old news before the voice was free, 0 plays of 6)
    petals: [petal(c.x + 24, Y53.foot, 240), petal(c.x + 24, Y53.foot, 130), petal(c.x + 330, Y53.foot)] });
  line.push([c.x, c.x + 960, Y53.foot, false]);
  const width = c.x + 960;
  beats[0].farTable = HORIZON.map(([kind, x, floor, h, flip]) => ({ kind, x, floor, h, ...(flip ? { flip: true as const } : {}) }));
  return { layout: { crumbleHelp: LINES_53.cookies, width, height: Y53.height, spawn: { x: 200, floor: Y53.ground }, exit: { x: width - 260, floor: Y53.foot }, light: [{ x: 0, mood: 'gold' }], beats }, line };
}
export const LEVEL_53: DirectLevel = { id: '5-3', layouts: [{ normal: build53('normal').layout, easy: build53('easy').layout }] };
