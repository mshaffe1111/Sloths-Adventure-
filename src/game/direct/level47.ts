/**
 * 4-7 "Off the Edge" (World 4's seventh stage; the lead's mix, reference/design/v2/w4-mix.md "4-7 Off the Edge"): the whole level,
 * hand-made. One idea: "the slowest animal in the forest is the fastest thing on the mountain". Wet moss all the way down: the speed comes
 * from the ground, never from pressing; a tap jumps, a held Jump opens the leaf. Left to right, down the mountain, in the design's order:
 *
 *   1 THE TOP          a spur he starts on, 4-1's gorge under it (its painted face behind, its white below). No words
 *   2 THE FIRST SLIDE  a moss slope over a level stretch: he slides and can't stop (his first slide: the surprised face, no words), and
 *                      comes to rest on the level moss, where Dot teaches it
 *   3 LONG SLOPES      one long run: slopes into dips, the speed from the ground; nothing to press
 *   4 THE LIPS         lip A throws him in an arc onto a ledge under it (the first throw: safe); lip B throws him over a gap that only the
 *                      leaf (Jump held) crosses; the first leaf gap is safe (the lead, 12-19): a miss lands on a catch ledge with a vine up
 *                      to the landing
 *   5 TWO ROADS        Dot's line on the calm flat before it; then the fork (4-40's shape): jump at the lip for the high road (a shelf
 *                      with petals); no jump rides the low road on, always safe
 *   6 THE REST POOL    a flag, a heart, a fall painted behind; the wayside's halfway on its first stretch, the panel 'slide.rest' after it
 *   7 ROCKS AND SPRAY  Dot's rock line on the calm flat at the pool's end, the head of the rocks run; rocks drop across the slope ahead, a
 *                      shadow first (4-41's shape); then a lip beside a side fall: its spray lifts the open leaf to the high ledge (4-42's)
 *   8 THE LONG ONE     the longest slide, past a tall fall, and the half-pipe (mossPipe's U): down, up its far wall and out on its lip
 *   9 THE LAST LIP     a run out onto the last floor: the one stop in the stage; the shrine at its sheer edge; he steps off and the leaf
 *                      carries him down into the white (4-43's ending). Dot says nothing
 *
 * Every piece is ENG-47A/47B's, FROZEN: the moss slide (mossSlide.ts, pieces/mossPiece.ts), two roads at a lip (MossRun.lips, mossReach.ts
 * lipFaults), the speed camera, rocks across a slope (slideRocks.ts), the falls and their spray (pieces/fallsPiece.ts), the last lip
 * (pieces/edgeExitPiece.ts), the in-stage panel (stagePanel.ts). Every moss run's GROUND end is reached on a level stretch, as every toy
 * lays it (a ground end met on a slope strands him: reported to the lead, 12-19 2:44 PM).
 *
 * The level is laid as a chain: each beat starts where the one before it ends (`Cur`: the x where the next run starts and its height),
 * so a beat's shape is its toy's, moved.
 *
 * Easy (never harder in any number): the pieces' own Easy (the slide's top speed 510, the rocks' longer shadow and slower fall); every
 * landing nearer the lip that throws him (Easy throws shorter); the high road's shelf nearer its lip; a heart by every flag.
 *
 * The words: Dot's lines are ONE row each in dotLinesData.ts (LINE_IDS_47); the panel by id (storyStage.ts STAGE_PANELS); World 4's
 * wayside line for 4-7 is wayside.ts's (at 'half': on the rest pool's first stretch). directLevel47.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { MossRun } from '../mossSlide.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-19: a change is a text edit in that one row) */
export const LINE_IDS_47 = { moss: 'say.4-7.moss', roads: 'say.4-7.roads', rock: 'say.4-7.rock', warm: 'say.4-7.warm' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-7: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_47 = Object.fromEntries(Object.entries(LINE_IDS_47).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_47, string>;
/** the panel at the rest pool (storyStage.ts STAGE_PANELS) */
export const PANEL_47 = 'slide.rest' as const;

type Pt = { x: number; y: number };
/** where the next beat starts: the end of the floor he is on (x) and its height (y) */
type Cur = Pt;
const pt = (x: number, y: number): Pt => ({ x, y });
const at = (c: Cur, dx: number, dy: number): Pt => pt(c.x + dx, c.y + dy);

/** a slope run's joints are rounded this wide (px): a crest this round keeps him on the moss at the top speed */
const ROUND = 400;
/** the top: its height and its end; the gorge's face and white run under it to `GORGE` */
const TOP = { y: 1000, end: 800, spawn: 200 } as const;
const GORGE_WHITE = 150;
/** the calm flat after the first rocks run, where the bar's halfway (the wayside line, at 'half') falls (px) */
const REST = 1200;
/** the leaf gaps (px across, lip to landing): the first (safe: a catch ledge under it) and Easy's (nearer) */
const GAP = { normal: 550, easy: 450 } as const;
/** the catches under lips D and E: this far under the lip; each vine climbs CLIMB from its catch to the next run's top (the lead's plan,
 *  12-19: the slowest animal climbs slowly, then the mountain carries him down) */
const CATCH = 600, CLIMB = 1800;
/** the spray's high ledge and the leaf chain's ledge, under the spray run's start and over the chain's lip (y offsets; 4-42's own: the
 *  lead's plan item 4, 500 px higher each, was tried 12-19 and refused by the level check: thrown off the lip at speed he meets the
 *  ledge's wall before the lift (about 240 px/s, measured) has raised him that far, and a basin is no way into the lift) */
const SPRAY_HIGH = 260, CHAIN_HIGH = -50;
/** back up the mountain (7d): two climbs, each CLIMB_UP, a ledge LEDGE_UP wide between them */
const CLIMB_UP = 1300, LEDGE_UP = 400;
/** the first rocks' flat, a flagged rest between the two rocks runs (the +15 s plan (c), the lead 12-19 5:50 PM; was 300) */
const ROCKS_REST = 650;
/** the last climb (the +15 s plan (a)): the closing slide's lip throws him onto a catch CATCH under it; a vine LAST_CLIMB up to the last floor */
const LAST_CLIMB = 1300, LAST_CATCH_W = 700, LAST_FLOOR_W = 700;
/** flags on the moss: at most this far apart (px; levels.test: under 2,300), never in this far before a rock, nor this near a joint or lip */
const FLAG_EVERY = 2100, FLAG_ROCK = 1300, FLAG_LIP = 250;
/** the second leaf gap (the turn: longer, nothing under it) */
const LEAF_GAP = { normal: 680, easy: 490 } as const;

/** what the tests and the stills read: every place, by name (x, and the floor's y where one stands) */
export interface Marks {
  spawn: Pt; mossSay: Pt; lipA: Pt; ledgeA: [number, number, number]; lipB: Pt; land: [number, number, number]; catchB: [number, number, number]; lipC: Pt; landC: [number, number, number];
  roadsSay: Pt; warmSay: Pt; fork: Pt; half: Pt; rocksFlat: [number, number, number]; rocks3Flat: [number, number, number]; fork2: Pt; high2: [number, number, number]; lipE: Pt; catchE: [number, number, number]; climbTop2: [number, number, number]; high: [number, number, number]; pool: [number, number, number]; panel: Pt; rockSay: Pt; rocks: number[];
  rocks2: number[]; lipD: Pt; ledgeD: [number, number, number]; climbTop: [number, number, number];
  chainLip: Pt; chainBasin: [number, number, number]; chainSpray: [number, number]; chainLedge: [number, number, number]; upLedge: [number, number, number]; upTop: [number, number, number]; flags: Pt[];
  sprayLip: Pt; basin: [number, number, number]; highLedge: [number, number, number]; longLip: Pt; pipeStep: [number, number, number]; rocks3: number[]; pipeLip: Pt; pipeFlat: [number, number, number];
  fork3: Pt; high3: [number, number, number]; lipF: Pt; catchF: [number, number, number];
  last: [number, number, number]; edge: number; exit: Pt; width: number; height: number;
  /** the runs in the order he rides them, by name */
  runs: Array<{ name: string; run: MossRun }>;
}

/** the run's surface height at x (on a straight stretch: the petals ride it) */
function surface(run: MossRun, x: number): number {
  const P = run.pts;
  for (let i = 1; i < P.length; i++) if (x <= P[i].x) return P[i - 1].y + ((x - P[i - 1].x) * (P[i].y - P[i - 1].y)) / (P[i].x - P[i - 1].x);
  return P[P.length - 1].y;
}
/** petals along a run's straight stretch, `n` of them from x0 to x1, each where he slides */
const along = (run: MossRun, x0: number, x1: number, n: number) => Array.from({ length: n }, (_, i) => {
  const x = Math.round(x0 + (i * (x1 - x0)) / Math.max(1, n - 1));
  return { x, floor: Math.round(surface(run, x)), n: 1 };
});
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const shelf = (x0: number, x1: number, y: number, thin = 24): Floor => ({ x0, x1, y, style: 'moss_stone', thin });
const f = (x: number, floor: number) => ({ x, floor });
const run = (c: Cur, rel: Array<[number, number]>, ends: MossRun['ends'], more: Partial<MossRun> = {}): MossRun => ({ pts: rel.map(([dx, dy]) => at(c, dx, dy)), ends, ...more });
const last = (r: MossRun): Pt => r.pts[r.pts.length - 1];

function build(s: Setting): { layout: DirectLayout; marks: Marks } {
  const easy = s === 'easy';
  const hearts = (q: Array<{ x: number; floor: number }>, normal = false) => (easy || normal ? q.map((h) => ({ x: h.x + 60, floor: h.floor })) : []);
  const beats: Beat[] = [];
  const runs: Marks['runs'] = [];
  const m: Partial<Marks> = {};
  const add = (name: string, r: MossRun) => { runs.push({ name, run: r }); return r; };

  // 1 THE TOP
  m.spawn = pt(TOP.spawn, TOP.y);
  let c: Cur = pt(TOP.end, TOP.y);
  beats.push({
    name: '1 the top', x0: 0, x1: c.x,
    floors: [ground(0, c.x, TOP.y)],
    petals: [{ x: 420, floor: TOP.y, n: 2 }],
  });

  // 2 THE FIRST SLIDE: 7° onto level moss (the white GORGE_WHITE under the top, over the level stretch: sideways the view shows ~170 px
  //    under his feet, so the gorge's white shows from the first screen); he comes to rest on it (~350 px), Dot's line there; a floor after it
  {
    const r = add('first', run(c, [[0, 0], [950, 120], [1500, 120]], ['ground', 'ground'], { r: ROUND }));
    const e = last(r), fl = f(e.x + 200, e.y);
    m.mossSay = pt(c.x + 1280, e.y);
    beats.push({
      name: '2 the first slide', x0: c.x, x1: e.x + 400,
      moss: [r], floors: [ground(e.x, e.x + 400, e.y)],
      says: [{ x: m.mossSay.x, text: LINES_47.moss, teach: true, band: [e.y - 100, e.y + 100] }],
      petals: along(r, c.x + 250, c.x + 750, 3),
      flags: [fl], hearts: hearts([fl]),
    });
    c = pt(e.x + 400, e.y);
  }
  // (4-1's gorge under the top and the first slide: its face behind, its white GORGE_WHITE under the top)
  beats[0].face = { x0: 0, x1: c.x, top: 0 };
  beats[0].mist = { x0: 0, x1: c.x, top: TOP.y + GORGE_WHITE };

  // 3 LONG SLOPES: slopes into dips, each rise far under what he climbs at speed; it ends on lip A
  {
    const r = add('long slopes', run(c, [[0, 0], [800, 270], [1100, 200], [2000, 530], [2300, 460], [3200, 790], [3500, 730], [4300, 1000], [4550, 950]], ['ground', 'lip'], { r: ROUND }));
    m.lipA = last(r);
    beats.push({
      name: '3 long slopes', x0: c.x, x1: m.lipA.x,
      moss: [r],
      // (one more on the straight down to lip A: no stretch longer than 2 screens without a petal, petals.test; DIRECT-47C)
      petals: [...along(r, c.x + 200, c.x + 600, 2), ...along(r, c.x + 1400, c.x + 1800, 2), ...along(r, c.x + 2600, c.x + 3000, 2), ...along(r, c.x + 4060, c.x + 4060, 1)],
    });
  }

  // 4 THE LIPS: lip A onto the ledge under its throw; lip B over the first leaf gap, a catch ledge under it (the first is safe)
  {
    const A = m.lipA!;
    m.ledgeA = [A.x, A.x + 450, A.y + 170];
    const r = add('lip B', run(pt(m.ledgeA[1], m.ledgeA[2]), [[0, 0], [600, 240], [780, 190]], ['ground', 'lip'], { r: ROUND }));
    const B = (m.lipB = last(r));
    const land0 = B.x + GAP[s], landEnd = B.x + 1120;
    m.land = [land0, landEnd, B.y + 50];
    m.catchB = [B.x, land0, B.y + 350];
    const flA = f(A.x + 300, m.ledgeA[2]), flB = f(B.x + 800, m.land[2]);
    beats.push({
      name: '4 the lips', x0: A.x, x1: landEnd,
      moss: [r],
      floors: [ground(m.ledgeA[0], m.ledgeA[1], m.ledgeA[2]), shelf(m.catchB[0], m.catchB[1], m.catchB[2], 40), ground(land0, landEnd, m.land[2])],
      climbs: [{ x: land0 - 24, top: m.land[2], bottom: m.catchB[2] }],
      petals: [...along(r, m.ledgeA[1] + 150, m.ledgeA[1] + 450, 2), { x: B.x + 900, floor: m.land[2], n: 2 }],
      flags: [flA, flB], hearts: hearts([flA, flB]),
    });
    c = pt(landEnd, m.land[2]);
  }

  // 4b THE LEAF GAP AGAIN (a turn of beat 4: after a dip, a longer gap, and nothing under it: a miss costs a life)
  {
    const r = add('leaf gap', run(c, [[0, 0], [700, 330], [950, 290]], ['ground', 'lip'], { r: ROUND }));
    const L = (m.lipC = last(r));
    m.landC = [L.x + LEAF_GAP[s], L.x + 1300, L.y + 60];
    const fl = f(L.x + 1000, m.landC[2]);
    beats.push({
      name: '4b the leaf gap', x0: c.x, x1: m.landC[1],
      moss: [r],
      floors: [ground(m.landC[0], m.landC[1], m.landC[2])],
      petals: [...along(r, c.x + 200, c.x + 500, 2)],
      flags: [fl], hearts: hearts([fl]),
    });
    c = pt(m.landC[1], m.landC[2]);
  }

  // 5 TWO ROADS: a run down to the calm flat (Dot's line), then 4-40's fork, moved
  {
    const r0 = add('to the roads', run(c, [[0, 0], [650, 340], [1000, 340]], ['ground', 'ground'], { r: ROUND }));
    const e = last(r0);
    m.roadsSay = pt(e.x + 150, e.y);
    const fl = f(e.x + 300, e.y);
    const c2 = pt(e.x + 500, e.y);
    const r = add('two roads', run(c2, [[0, 0], [700, 350], [900, 370], [1500, 730], [2000, 830], [2300, 830]], ['ground', 'ground'], { lips: [2] }));
    m.fork = r.pts[2];
    m.high = [c2.x + (easy ? 1020 : 1060), c2.x + 1600, c2.y + 300];
    beats.push({
      name: '5 two roads', x0: c.x, x1: last(r).x,
      moss: [r0, r],
      floors: [ground(e.x, c2.x, e.y), shelf(m.high[0], m.high[1], m.high[2])],
      says: [{ x: m.roadsSay.x, text: LINES_47.roads, teach: true, band: [e.y - 100, e.y + 100] }],
      // (one on the slope off the calm flat, before the fork reads as a choice: DIRECT-47C)
      petals: [...along(r0, c.x + 150, c.x + 450, 2), ...along(r, c2.x + 250, c2.x + 250, 1), { x: m.high[0] + 100, floor: m.high[2], n: 3, apart: 170 }],
      flags: [fl], hearts: hearts([fl]),
    });
    c = last(r);
  }

  // 6 THE REST POOL: a flag, a heart, the fall behind, the panel (the wayside's halfway falls on the calm flat after the first rocks)
  {
    // (1,800: 300 past the panel; 200 of it went to the last floor so the cards before the halfway clear sooner: DIRECT-47B's lines trace)
    m.pool = [c.x, c.x + 1800, c.y];
    m.panel = pt(c.x + 1500, c.y);
    const fl = f(c.x + 200, c.y);
    beats.push({
      name: '6 the rest pool', x0: c.x, x1: m.pool[1],
      floors: [ground(m.pool[0], m.pool[1], c.y)],
      cascades: [{ x0: c.x + 700, x1: c.x + 1300, top: 0, floor: c.y }],
      panels: [{ id: PANEL_47, x: m.panel.x, floor: c.y }],
      petals: [{ x: c.x + 600, floor: c.y, n: 2 }],
      flags: [fl], hearts: hearts([fl], true),
    });
    c = pt(m.pool[1], c.y);
  }

  // 6b THE HIGH ROAD NEEDS THE LEAF (a turn of beat 5: the fork again, its high shelf too far for a jump alone: Jump at the lip and hold it);
  //    no jump rides the low road on, always safe. It runs out onto the calm flat at the head of the rocks run: Dot's rock line there
  {
    const r = add('high road by leaf', run(c, [[0, 0], [700, 350], [900, 370], [1500, 730], [2000, 830], [2300, 830]], ['ground', 'ground'], { lips: [2] }));
    m.fork2 = r.pts[2];
    m.high2 = [c.x + (easy ? 1240 : 1300), c.x + 1900, c.y + 360];
    const e = last(r);
    m.rockSay = pt(e.x + 250, e.y);
    const fl = f(e.x + 100, e.y);
    beats.push({
      name: '6b the high road by leaf', x0: c.x, x1: e.x + 500,
      moss: [r],
      floors: [shelf(m.high2[0], m.high2[1], m.high2[2]), ground(e.x, e.x + 500, e.y)],
      says: [{ x: m.rockSay.x, text: LINES_47.rock, teach: true, band: [e.y - 100, e.y + 100] }],
      // (one on the first slope, 550 past the panel: DIRECT-47C)
      petals: [...along(r, c.x + 250, c.x + 250, 1), { x: m.high2[0] + 100, floor: m.high2[2], n: 3, apart: 170 }],
      flags: [fl], hearts: hearts([fl]),
    });
    c = pt(e.x + 500, e.y);
  }

  // 7 ROCKS AND SPRAY: 4-41's rocks, a run each with a level flat between (a flag stands there: no flag may stand on a run in the
  //   1,300 px a rock needs ahead of him, FLAG_ROCK, and 4-41's two rocks are 850 apart on one run); then 4-42's lip beside the side
  //   fall, its basin, the spray, the high ledge
  {
    const ra = add('rocks', run(c, [[0, 0], [1500, 660], [1700, 660]], ['ground', 'ground']));
    const ea = last(ra);
    m.rocksFlat = [ea.x, ea.x + ROCKS_REST, ea.y];
    const flA = f(ea.x + 150, ea.y);
    const r = add('rocks 2', run(pt(m.rocksFlat[1], ea.y), [[0, 0], [1400, 390], [1800, 390]], ['ground', 'ground']));
    m.rocks = [c.x + 1350, m.rocksFlat[1] + 1250];
    const e = last(r), fl = f(e.x + 200, e.y);
    // (the floor after the rocks is a calm flat REST wide: the wayside's halfway falls on it, Marks.half)
    const c2 = pt(e.x + REST, e.y);
    m.half = pt(Math.round((m.spawn!.x + 0) / 2), e.y);
    // (Dot's warm-air line at the calm flat's far end, after the halfway: on the rocks' rest its card was still up at the halfway, and the
    //  wayside line waiting behind it was dropped (DIRECT-47B's lines trace, 5d527c263; the lead's 7:13 PM ruling: the level's placement to
    //  fix). Here the wayside has had its moment first, and the card is up before the spray run, the first warm air past its lip)
    m.warmSay = pt(c2.x - 100, e.y);
    const rs = add('spray', run(c2, [[0, 0], [900, 400], [1050, 360]], ['ground', 'lip']));
    m.sprayLip = last(rs);
    m.basin = [m.sprayLip.x, c2.x + 1700, c2.y + 900];
    m.highLedge = [c2.x + 1700, c2.x + 2800, c2.y + SPRAY_HIGH];
    const flH = f(m.highLedge[0] + 900, m.highLedge[2]);
    beats.push({
      name: '7 rocks and spray', x0: c.x, x1: m.highLedge[1],
      moss: [ra, r, rs],
      slideRocks: m.rocks.map((x) => ({ x })),
      // (every ledge or basin under a lip starts at the lip's own x: no slot between his rock and the floor to fall into)
      // (no height band: nothing else stands at this x, and World 4's check reads a banded line as firing only inside its band, w4Runtime)
      says: [{ x: m.warmSay.x, text: LINES_47.warm, teach: true }],
      floors: [ground(m.rocksFlat[0], m.rocksFlat[1], m.rocksFlat[2]), ground(e.x, c2.x, e.y), ground(m.basin[0], m.basin[1], m.basin[2]), ground(m.highLedge[0], m.highLedge[1], m.highLedge[2])],
      cascades: [{ x0: c2.x + 1180, x1: m.basin[1], top: 0, floor: m.basin[2] }],
      sprays: [{ x0: c2.x + 1240, x1: m.basin[1], top: m.highLedge[2] - 140, floor: m.basin[2] }],
      // (one on the calm flat between the halfway and the warm line, one on the high ledge the spray lifts him to: DIRECT-47C)
      petals: [...along(ra, c.x + 400, c.x + 900, 2), ...along(r, m.rocksFlat[1] + 300, m.rocksFlat[1] + 700, 2), { x: c2.x - 500, floor: e.y, n: 1 }, ...along(rs, c2.x + 300, c2.x + 700, 2), { x: m.highLedge[0] + 400, floor: m.highLedge[2], n: 1 }],
      flags: [flA, fl, flH], hearts: hearts([flA, fl, flH]),
    });
    c = pt(m.highLedge[1], m.highLedge[2]);
  }

  // 7b ROCKS INTO A LIP, AND THE CLIMB (turns of beats 7 and 4: a rock across the slope, the slope ends in a lip that throws him down
  //    onto a catch ledge far under it; a vine straight up the wall at its end to the next run's top: the slide after it the reward)
  {
    const r = add('rocks to a lip', run(c, [[0, 0], [1500, 660], [2200, 880], [2400, 850]], ['ground', 'lip'], { r: ROUND }));
    m.rocks2 = [c.x + 1350];
    const L = (m.lipD = last(r));
    m.ledgeD = [L.x, L.x + 800, L.y + CATCH];
    m.climbTop = [L.x + 800, L.x + 1300, L.y + CATCH - CLIMB];
    const fl = f(L.x + 500, m.ledgeD[2]), flT = f(m.climbTop[0] + 250, m.climbTop[2]);
    beats.push({
      name: '7b rocks into a lip, and the climb', x0: c.x, x1: m.climbTop[1],
      moss: [r],
      slideRocks: m.rocks2.map((x) => ({ x })),
      floors: [ground(m.ledgeD[0], m.ledgeD[1], m.ledgeD[2]), ground(m.climbTop[0], m.climbTop[1], m.climbTop[2])],
      climbs: [{ x: m.climbTop[0] - 24, top: m.climbTop[2], bottom: m.ledgeD[2] }],
      petals: [...along(r, c.x + 400, c.x + 900, 2), ...along(r, c.x + 1600, c.x + 1900, 2), { x: m.climbTop[0] + 350, floor: m.climbTop[2], n: 1 }],
      flags: [fl, flT], hearts: hearts([fl, flT]),
    });
    c = pt(m.climbTop[1], m.climbTop[2]);
  }

  // 7c THE LEAF CHAIN (a turn of beats 4 and 7: a lip over a wide drop; the leaf carries him out, a spray in the middle of the drop lifts
  //    it again, and a second glide carries him on to a ledge higher than the lip. Short glides, each refilled by a lift: World 4 ruling 5.
  //    A miss lands in the basin, and the spray rides him up from there too)
  {
    const r = add('leaf chain', run(c, [[0, 0], [700, 330], [950, 290]], ['ground', 'lip'], { r: ROUND }));
    const L = (m.chainLip = last(r));
    m.chainBasin = [L.x, L.x + 900, L.y + 700];
    m.chainSpray = [L.x + 520, L.x + 900];
    m.chainLedge = [L.x + 900, L.x + 1500, L.y + CHAIN_HIGH];
    const fl = f(m.chainLedge[0] + 300, m.chainLedge[2]);
    beats.push({
      name: '7c the leaf chain', x0: c.x, x1: m.chainLedge[1],
      moss: [r],
      floors: [ground(m.chainBasin[0], m.chainBasin[1], m.chainBasin[2]), ground(m.chainLedge[0], m.chainLedge[1], m.chainLedge[2])],
      cascades: [{ x0: m.chainSpray[0] - 40, x1: m.chainSpray[1] + 40, top: 0, floor: m.chainBasin[2] }],
      sprays: [{ x0: m.chainSpray[0], x1: m.chainSpray[1], top: m.chainLedge[2] - 140, floor: m.chainBasin[2] }],
      // (one on the ledge the second glide lands on: DIRECT-47C)
      petals: [...along(r, c.x + 200, c.x + 500, 2), { x: m.chainLedge[0] + 150, floor: m.chainLedge[2], n: 1 }],
      flags: [fl], hearts: hearts([fl]),
    });
    c = pt(m.chainLedge[1], m.chainLedge[2]);
  }

  // 7d BACK UP THE MOUNTAIN (a turn of the climb: the long way up): the chain's ledge ends at a sheer wall; a vine CLIMB_UP up it to a
  //    ledge with petals, and a second vine CLIMB_UP up to the long one's top: the longest slide starts from the highest ground since beat 3
  {
    const x0 = c.x, y0 = c.y;
    m.upLedge = [x0, x0 + LEDGE_UP, y0 - CLIMB_UP];
    m.upTop = [x0 + LEDGE_UP, x0 + LEDGE_UP + 400, y0 - 2 * CLIMB_UP];
    const fl = f(m.upTop[0] + 200, m.upTop[2]);
    beats.push({
      name: '7d back up the mountain', x0, x1: m.upTop[1],
      floors: [ground(m.upLedge[0], m.upLedge[1], m.upLedge[2]), ground(m.upTop[0], m.upTop[1], m.upTop[2])],
      climbs: [{ x: x0 - 24, top: m.upLedge[2], bottom: y0 }, { x: m.upLedge[1] - 24, top: m.upTop[2], bottom: m.upLedge[2] }],
      petals: [{ x: m.upLedge[0] + 120, floor: m.upLedge[2], n: 2 }],
      flags: [fl], hearts: hearts([fl]),
    });
    c = pt(m.upTop[1], m.upTop[2]);
  }

  // 8 THE LONG ONE: the longest slide past a tall fall; it ends on a lip that throws him onto a run that dips straight into mossPipe's U (a
  //   turn: a throw onto a slope; its near wall about 32°, its far wall about 32° and short); the pipe's lip throws him out onto the flat
  {
    // (the +15 s plan (b), the lead 12-19 5:50 PM: its last dip pair gives way to a third fork in its second half, 6b's shape moved: the
    //  high shelf only with Jump held from just before the inner lip; no jump rides the low road on to the pipe, always safe)
    const r = add('the long one', run(c, [[0, 0], [900, 350], [1200, 290], [2100, 620], [2400, 560], [3200, 850], [3400, 870], [3950, 1200], [4210, 1150]], ['ground', 'lip'], { r: 90, lips: [6] }));
    m.fork3 = r.pts[6];
    m.high3 = [m.fork3.x + (easy ? 340 : 400), m.fork3.x + 1000, m.fork3.y - 10];
    const L = (m.longLip = last(r));
    m.pipeStep = [L.x, L.x + 140, L.y + 200];
    const rp = add('the pipe', run(pt(m.pipeStep[1], m.pipeStep[2]), [[0, 0], [450, 280], [595, 190]], ['ground', 'lip'], { r: 90 }));
    m.pipeLip = last(rp);
    m.pipeFlat = [m.pipeLip.x + 5, m.pipeLip.x + 805, m.pipeLip.y + 30];
    // (150 in: the third fork's 1,100 px and the pipe's joints leave no place for a flag on the moss between the long one's and this one)
    const fl = f(m.pipeFlat[0] + 150, m.pipeFlat[2]);
    beats.push({
      name: '8 the long one', x0: c.x, x1: m.pipeFlat[1],
      moss: [r, rp],
      floors: [ground(m.pipeStep[0], m.pipeStep[1], m.pipeStep[2]), ground(m.pipeFlat[0], m.pipeFlat[1], m.pipeFlat[2]), shelf(m.high3[0], m.high3[1], m.high3[2])],
      cascades: [{ x0: c.x + 2500, x1: c.x + 3000, top: 0, floor: c.y + 1300 }],
      petals: [...along(r, c.x + 300, c.x + 700, 2), ...along(r, c.x + 1500, c.x + 1900, 2), ...along(r, c.x + 2550, c.x + 3000, 2), { x: m.high3[0] + 100, floor: m.high3[2], n: 3, apart: 170 }],
      flags: [fl], hearts: hearts([fl]),
    });
    c = pt(m.pipeFlat[1], m.pipeFlat[2]);
  }

  // 8b THREE ROCKS, AND THE LAST CLIMB (turns of beats 7 and 7b: a rock, a flat with its flag, then two rocks closer together (300 apart)
  //    on a slope that ends on a lip; it throws him down onto a catch ledge, and a vine straight up its far wall to the last run's top)
  {
    const ra = add('three rocks', run(c, [[0, 0], [1500, 660], [1700, 660]], ['ground', 'ground']));
    const ea = last(ra);
    m.rocks3Flat = [ea.x, ea.x + 300, ea.y];
    const flA = f(ea.x + 150, ea.y);
    const r = add('three rocks 2', run(pt(m.rocks3Flat[1], ea.y), [[0, 0], [1550, 430], [1750, 400]], ['ground', 'lip']));
    m.rocks3 = [c.x + 1350, m.rocks3Flat[1] + 1150, m.rocks3Flat[1] + 1450];
    const L = (m.lipE = last(r));
    m.catchE = [L.x, L.x + 700, L.y + CATCH];
    m.climbTop2 = [L.x + 700, L.x + 1100, L.y + CATCH - CLIMB];
    const fl = f(L.x + 200, m.catchE[2]), flT = f(m.climbTop2[0] + 200, m.climbTop2[2]);
    beats.push({
      name: '8b three rocks, and the last climb', x0: c.x, x1: m.climbTop2[1],
      moss: [ra, r],
      slideRocks: m.rocks3.map((x) => ({ x })),
      floors: [ground(m.rocks3Flat[0], m.rocks3Flat[1], m.rocks3Flat[2]), ground(m.catchE[0], m.catchE[1], m.catchE[2]), ground(m.climbTop2[0], m.climbTop2[1], m.climbTop2[2])],
      climbs: [{ x: m.climbTop2[0] - 24, top: m.climbTop2[2], bottom: m.catchE[2] }],
      // (one halfway up the climb, at the vine's x: lip E throws him straight to the vine, over the catch, so a petal on the catch was
      //  off his line, and one on the climb's top was jumped over (DIRECT-47C's page trace and bots); at y 5,850, ~200 px over where
      //  he grabs the vine: in clear view at the grab in both shapes, taken ~0.7 s up the climb (at 5,760 it showed under the HUD
      //  sideways; at 5,910 it sat on his hands at the grab and was taken before it was seen: the lead, 12-21)
      // (and one at the head of its first slope: the pipe's lip throws him over its flat on Normal, so a petal on the flat was off his line)
      petals: [...along(ra, c.x + 200, c.x + 200, 1), ...along(ra, c.x + 400, c.x + 900, 2), ...along(r, m.rocks3Flat[1] + 300, m.rocks3Flat[1] + 700, 2), { x: m.climbTop2[0] - 24, floor: m.catchE[2] - 810 + 34, n: 1 }],
      flags: [flA, fl, flT], hearts: hearts([flA, fl, flT]),
    });
    c = pt(m.climbTop2[1], m.climbTop2[2]);
  }

  // 9 THE LAST LIP: a run out onto the last floor (the one stop); the shrine at its sheer edge; the white under the sail down (4-43's)
  {
    // (the +15 s plan (a), the lead 12-19 5:50 PM: the closing slide ends on a lip (lip F) over a catch, a vine LAST_CLIMB up to the last floor)
    const r = add('the last run', run(c, [[0, 0], [800, 300], [1100, 250], [1900, 560], [2100, 520]], ['ground', 'lip'], { r: ROUND }));
    const L = (m.lipF = last(r));
    m.catchF = [L.x, L.x + LAST_CATCH_W, L.y + CATCH];
    m.last = [m.catchF[1], m.catchF[1] + LAST_FLOOR_W, m.catchF[2] - LAST_CLIMB];
    m.edge = m.last[1];
    m.exit = pt(m.edge - 60, m.last[2]);
    m.width = m.edge + 500;
    const flC = f(L.x + 200, m.catchF[2]), fl = f(m.last[0] + 200, m.last[2]);
    beats.push({
      name: '9 the last lip', x0: c.x, x1: m.width,
      moss: [r],
      floors: [ground(m.catchF[0], m.catchF[1], m.catchF[2]), ground(m.last[0], m.last[1], m.last[2])],
      climbs: [{ x: m.last[0] - 24, top: m.last[2], bottom: m.catchF[2] }],
      edgeExit: { x: m.edge, floor: m.last[2], dir: 1, drop: 700 },
      mist: { x0: m.edge, x1: m.width, top: m.last[2] + 700 - 120 },
      // (one on the slide down to lip F: lip F throws him straight to the vine, over the catch, so a petal on the catch was off his line
      //  (DIRECT-47C's page trace))
      petals: [...along(r, c.x + 300, c.x + 800, 2), ...along(r, c.x + 1550, c.x + 1550, 1)],
      flags: [flC, fl], hearts: hearts([flC, fl]),
    });
  }
  // (the bar's halfway on a run to the right: half the way from the spawn to the shrine, engine.ts mode.progress)
  m.half = pt((m.spawn!.x + m.exit!.x) / 2, m.half!.y);
  // FLAGS ON THE MOSS (the lead's ruling A, 12-19; ENG-MOSSBODY's piece: a respawn onto a run with the speed a ride from its top has
  //  there): the floors' flags are not enough on a slide (a flag every 2,300 px at most, levels.test), so flags stand on the runs between
  //  them, FLAG_EVERY apart at most, each on a straight stretch, never in the FLAG_ROCK px before a rock (its shadow, fall and lead start
  //  from his arrival) nor within FLAG_LIP of a lip or a joint
  {
    const rocks = beats.flatMap((b) => (b.slideRocks ?? []).map((q) => q.x));
    const ok = (run: MossRun, x: number) => {
      const P = run.pts;
      if (x < P[0].x + 200 || x > P[P.length - 1].x - FLAG_LIP) return false;
      if (P.some((q) => Math.abs(q.x - x) < FLAG_LIP)) return false;
      // (nor in the 1,100 px past an inner lip (a fork): the low road's throw carries him over it in the air, and a flag there is never reached
      //  on the moss (ENG-MOSSBODY's flag check, 12-19))
      if ((run.lips ?? []).some((i) => x > P[i].x && x < P[i].x + 1100)) return false;
      return !rocks.some((rx) => x > rx - FLAG_ROCK && x < rx + 150);
    };
    const cands: Array<{ x: number; y: number }> = [];
    for (const { run } of runs) for (let x = Math.ceil(run.pts[0].x / 50) * 50; x <= run.pts[run.pts.length - 1].x; x += 50) if (ok(run, x)) cands.push({ x, y: Math.round(surface(run, x)) });
    // (and the ground floors (not a thin shelf: a high road is a choice, never the only flag), 100 px in from their ends)
    for (const fl of beats.flatMap((b) => b.floors ?? [])) if (!fl.thin) for (let x = Math.ceil((fl.x0 + 100) / 50) * 50; x <= fl.x1 - 100; x += 50) cands.push({ x, y: fl.y });
    cands.sort((a, b) => a.x - b.x);
    const have = beats.flatMap((b) => b.flags ?? []).map((q) => q.x).sort((a, b) => a - b);
    const added: Array<{ x: number; floor: number }> = [];
    let prev = 0;
    const fill = (to: number, gap: number) => {
      while (to - prev >= gap) {
        const c2 = cands.filter((q) => q.x > prev + 300 && q.x <= prev + FLAG_EVERY && q.x < to - 300).pop();
        if (!c2) throw new Error(`4-7: no place on the moss for a flag between x ${prev} and ${to}`);
        added.push({ x: c2.x, floor: c2.y });
        prev = c2.x;
      }
    };
    // (levels.test: a gap of 2,300 or more between flags is a fault, and 2,000 or more from the last flag to the shrine)
    for (const x of have) { fill(x, 2280); prev = x; }
    fill(m.exit!.x, 1950);
    for (const q of added) {
      const b = beats.find((z) => q.x >= z.x0 && q.x < z.x1)!;
      b.flags = [...(b.flags ?? []), q];
      if (easy) {
        // (its heart beside it, where no petal is: +60, else -80, else +140)
        const petalXs = beats.flatMap((z) => (z.petals ?? []).flatMap((pp) => Array.from({ length: pp.n }, (_, i) => pp.x + i * (pp.apart ?? 170))));
        const hx = [q.x + 60, q.x - 80, q.x + 140].find((x) => !petalXs.some((px) => Math.abs(px - x) < 60)) ?? q.x + 60;
        const r = runs.find(({ run }) => hx >= run.pts[0].x && hx <= run.pts[run.pts.length - 1].x && Math.abs(surface(run, q.x) - q.floor) < 2)?.run;
        b.hearts = [...(b.hearts ?? []), { x: hx, floor: r ? Math.round(surface(r, hx)) : q.floor }];
      }
    }
    m.flags = beats.flatMap((b) => (b.flags ?? []).map((q) => pt(q.x, q.floor))).sort((a, b) => a.x - b.x);
  }

  // (the world reaches 1,050 px under its deepest floor or moss (the sail down into the white at the end needs 700 of it))
  const deepest = Math.max(...beats.flatMap((b) => [...(b.floors ?? []).map((q) => q.y), ...(b.moss ?? []).flatMap((r) => r.pts.map((q) => q.y))]));
  m.height = deepest + 1050;
  m.runs = runs;
  const marks = m as Marks;
  // (the water line at the world's foot, as 4-6 lays it: every floor here is solid down to it, never seen or met; a fall past every
  //  floor is a life, as a pit's was; levels.test's lives-safe spawn)
  return { layout: { width: marks.width, height: marks.height, spawn: f(marks.spawn.x, marks.spawn.y), exit: f(marks.exit.x, marks.exit.y), waterY: marks.height, beats }, marks };
}

/** every place, by name, on each setting (the tests and the stills read them) */
export const MARKS_47: Record<Setting, Marks> = { normal: build('normal').marks, easy: build('easy').marks };
export const LEVEL_47: DirectLevel = { id: '4-7', layouts: [{ normal: build('normal').layout, easy: build('easy').layout }] };
