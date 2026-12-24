/**
 * 5-8 "Where She Stopped" (World 5; the lead's design, 12-22, reference/handoffs/briefs-1222/direct-58.txt; the row and its reasons:
 * reference/qa-reports/DIRECT-58/PLAN.md): the whole level, hand-made. One idea: "The moonflowers breathe. Walk when they do, and don't
 * stop to stare." Down over the rim into the valley, darkest at the bottom, then the long climb out to the place where she stopped, and on.
 *
 *   1 THE VALLEY        a polite chair shuffles after him to the rim and will come no further; a bough or its hollow; bark steps over a dip
 *   2 THE FIRST BREATH  one flower over solid ground, its steps a low arch
 *   3 ONE FLOWER        two real gaps: an ARCH in its light, then a DIP that begins with a wait for the dark
 *   4 THE STARE         the bark road goes low, the petal road goes high; they part, meet once at the middle flower, and part again
 *   5 TWO FLOWERS       a STAIR DOWN to an islet, the longest gap with the steam in it, and A STAIR UP with two higher hops. All of it over a
 *                       hollow (a miss costs the walk): the stump the light can't reach, and the album. Then three leaves over moss
 *   6 THE DARK FLOWER   the lowest place: the small light comes, once, and lights three steps
 *   7 THE FULL ASK      the WAVE, rolling, over a real drop; five leaves in tune; the wave again, now a stair with higher hops
 *   8 WHERE SHE STOPPED the great flower, the trampled ground, her last carving
 *   9 HE WALKS ON       (w5Moon.ts `follow`) dark ahead; the steps light only while he walks away from it. No words, no petals, no flag in it
 *
 * TWO RULES OF THIS LEVEL, held by directLevel58.test.ts:
 *   - HE ONLY EVER WAITS ON BARK. A shade-only step is waited for while the flower is open, when a petal-over-bark step is a petal and would
 *     sit him: so each one comes straight off a bank or an islet, or off another shade-only step.
 *   - THE WAVE IS CUT TO HIS OWN WALKING PACE. In 4 and 7 each flower's phase is set so its light reaches its first step just as he does, if he
 *     set off as the first one opened (`paced`); the LAST flower begins shade-only: he stands on bark and lets the light go on without him.
 *
 * Easy: the same ground. The pieces breathe slower by themselves, the phases are cut to that slower breath, and two shade-only steps are petal
 * over bark. A heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { breathOf, MOON5_STEP, type MoonRow, type MoonStepRow } from '../w5Moon.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_58 = {
  stare: 'say.5-8.stare', stare2: 'say.5-8.stare2', light: 'say.5-8.light', light2: 'say.5-8.light2', here: 'say.5-8.here', here2: 'say.5-8.here2',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-8: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_58 = Object.fromEntries(Object.entries(LINE_IDS_58).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_58, string>;

/** the world's height, and how far every height below is pushed down in it (so the climb out has sky over it) */
const HEIGHT = 2150, DOWN = 400;
/** the height of the ground the great flower stands on */
const GREAT = 428;
/** a line said right after another is laid this far past it: a runner has read the first by then, and one laid nearer is dropped unsaid once he
 *  is LATE.px (dotGuide.ts, 600) past it (seen on the page, 12-22: both second lines of this level were never said) */
export const NEXT_LINE = 660;
/** his pace over a run of steps, hop after hop (px/s: 170 px every 0.78 s, w5Moon.ts MOON5_CHILD.beat) */
export const PACE = 218;
/** a run: its steps this far apart, middle to middle, the first one's edge this far off the lip; FULL: a gap that asks a full running jump
 *  (108 px edge to edge; the maker's fair most is 110) */
const APART = 170, CHAIN = 190, FULL = 204, OFF = 74, W = MOON5_STEP.w;
/** how long after the one before it each flower of the wave opens (s): near his own pace, for a petal is soft, and one he stops on for long sits him
 *  down. Measured with a hand that is late by a random bit each hop (12-22, look-again/hand.ts.txt): at 1.35 the surest was sat down half the time */
const WAVE = 1.2;
/** an islet's width: a flower's foot and room for him beside it */
const ISLE = 90;
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;

type Row = { x: number; floor: number; n: number; apart?: number };
/** what the tests and the stills read */
export interface Marks58 { beats: Record<string, number>; carving: number; flower: number; lip: number; stump: number; steam: number; dark: number; middle: number; crux: number }

export function build58(s: Setting): { layout: DirectLayout; marks: Marks58 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const marks = { beats: {} } as Marks58;
  let x = 0, b!: Beat;
  const Y = (y: number) => y + DOWN;
  const beat = (name: string) => { b = { name, x0: x, x1: x, floors: [], petals: [], flags: [], moons: [], says: [], hearts: [] }; beats.push(b); marks.beats[name.split(' ')[0]] = x; };
  const floor = (x0: number, x1: number, y: number, o: Partial<Floor> = {}) => b.floors!.push({ x0, x1, y: Y(y), style: 'moss_stone', ...o });
  const shelf = (x0: number, x1: number, y: number) => floor(x0, x1, y, { style: 'branch', thin: 26, hung: true });
  /** a crumbling shelf (breaks under him, grows back) */
  const crumb = (x0: number, x1: number, y: number) => floor(x0, x1, y, { style: 'branch', thin: 26, crumble: true, hung: true });
  const flag = (at: number, y: number) => { b.flags!.push({ x: at, floor: Y(y) }); }; // (Easy's heart by each flag: heartsBy, once the petals are laid)
  /** Easy: a heart where the way has none of a flag's (heartsBy lays one by every flag) */
  const heart = (at: number, y: number) => { if (easy) b.hearts!.push({ x: at, floor: Y(y) }); };
  /** a stretch of road `len` long at `y`; a flag `f` px into it */
  const road = (len: number, y: number, f?: number) => { floor(x, x + len, y); if (f !== undefined) flag(x + f, y); x += len; b.x1 = x; };
  /** one petal `up` px over y */
  const petal = (at: number, y: number, up = PETAL) => { (b.petals as Row[]).push({ x: at, floor: Y(y) - (up - PETAL), n: 1 }); };
  const say = (at: number, text: string, story: 'Dot' | 'Pokey', on?: string) => b.says!.push({ x: at, text, story, ...(on ? { on } : {}) });
  const step = (at: number, y: number, k: string): MoonStepRow => ({ x: at, y: Y(y), ...(k === 'l' ? { only: 'light' as const } : k === 's' ? { only: 'shade' as const } : {}) });
  /** a run of steps from here, one a letter (b both, l light only, s shade only) at the heights given; petals over them, a hop's height up, every
   *  other step (the good line) */
  const run = (kinds: string, ys: number[], apart = APART): MoonStepRow[] => {
    const st = [...kinds].map((k, i) => step(x + OFF + W / 2 + i * apart, ys[i], k));
    ys.forEach((y, i) => petal(x + OFF + W / 2 + i * apart + (i % 2 ? apart / 2 : 0), y, i % 2 ? 128 : i === 0 && kinds[0] !== 'b' ? (kinds.startsWith('lb') ? 128 : 112) : 78));
    x += OFF + kinds.length * apart;
    b.x1 = x;
    return st;
  };
  /** a phase whose light comes `dx` px of walking after a flower with none */
  const paced = (dx: number): number => (((1 - dx / PACE / breathOf(s)) % 1) + 1) % 1;
  const flower = (at: number, y: number, steps: MoonStepRow[], o: Partial<MoonRow> = {}) => b.moons!.push({ x: at, floor: Y(y), steps, ...o });

  /** a moonflower's own bank: earth all the way down, never a log in the air */
  const bank = (len: number, y: number) => { floor(x, x + len, y); x += len; b.x1 = x; };
  /**
   * THE LIGHT WALKS DOWN THE VALLEY: steps in a row over a real drop, there in the light alone (Easy: as `kinds` says), and a flower for each but
   * the first two, which share the one on the bank he sets off from. Each flower opens `later` s after the one before it: the next one opening is
   * his cue, and nothing between is a rest. The flowers between stand on thin banks far under the gaps; the last one stands on the far bank
   */
  const chain = (kinds: string, ys: number[], later: number, farY: number, far: number, o: Partial<MoonRow> = {}) => {
    const apart = easy ? APART : CHAIN, near = x - ISLE / 2, y0 = b.floors![b.floors!.length - 1].y - DOWN, before = b.petals!.length, st = run(kinds, ys, apart);
    // (a petal straight over every other step: over a rising row the good line is the hop itself)
    b.petals!.length = before; st.forEach((q, i) => { if (i % 2 === 0 && i < 4) petal(q.x, ys[i], 120); });
    const lit = (k: number) => (((-later * k) / breathOf(s)) % 1 + 1) % 1;
    flower(near, y0, st.slice(0, 2), { ...o, pool: { x0: near - 80, x1: st[1].x + 85 } });
    // (Easy: a low road under it all, the flowers standing on it, and steps up out of it: a miss is a walk, never a fall)
    const low = Math.max(y0, farY) + 110, up = Math.ceil((low - farY) / 82) - 1;
    if (easy) { // (the wide step under the last post is all of it under it: no post stands half over a step's edge; and none of them narrower than he is, 44)
      const cuts = [near + ISLE / 2, x - 180, x - 135, x - 46, x].filter((_, i) => i !== 1 || up > 2).filter((_, i, a) => up > 1 || i !== a.length - 3);
      cuts.slice(1).forEach((x1, i) => floor(cuts[i], x1, Math.round(low - (i * (low - farY)) / (up + 1)))); }
    for (let k = 2; k < st.length - 1; k++) {
      const foot = st[k].x + apart / 2 - (easy ? 20 : 0), y = easy ? low : ys[k] + 150;
      if (!easy) floor(foot - 40, foot + 40, y);
      flower(foot, y, [st[k]], { ...o, phase: lit(k - 1), pool: { x0: st[k].x - 85, x1: foot + 85 } });
    }
    // (Easy's hops are shorter: its far bank begins sooner, and ends where Normal's does)
    const wide = far + (easy ? kinds.length * (CHAIN - APART) : 0), last = st[st.length - 1];
    flower(x + 50, farY, [last], { ...o, phase: lit(st.length - 2), pool: { x0: last.x - 85, x1: x + 130 } });
    bank(wide, farY);
  };

  // 1 THE VALLEY
  beat('1 the valley');
  floor(0, 620, 620); floor(620, 920, 690); floor(920, 1260, 760); flag(1130, 760);
  // (the laugh: it shuffles after him to the rim, and stops)
  b.chairs = [{ x0: 330, x1: 510, floor: Y(620), at: [400], id: 'rim' }];
  petal(300, 620); petal(560, 620); petal(650, 690, 90); petal(860, 690); petal(950, 760, 90);
  /** a hop on the low road: a deep little hole with a step out of it (it costs nothing), a petal over it; `y` the ground on both sides */
  const hole = (x0: number, w: number, y: number, petals = true) => { const m = x0 + Math.round(w * 0.6); floor(x0, m, y + 170); floor(m, x0 + w, y + 85); if (petals) petal(x0 + w / 2, y, 110); };
  // two roads: a bough over, its hollow under
  shelf(1340, 1720, 735); shelf(1810, 2080, 705); floor(1260, 1640, 921); floor(1640, 1690, 838); hole(1690, 150, 838, false); floor(1840, 2160, 838); floor(2160, 2300, 825);
  petal(1290, 760, 110); petal(1430, 735); petal(1600, 735);  petal(1950, 705); 
  petal(1500, 921); petal(1950, 838);
  // bark steps over a gentle dip, no two hops alike: a miss is the low road
  [[2370, 800], [2540, 815], [2690, 785], [2870, 830], [3030, 822]].forEach(([at, y], i) => { shelf(at - 42, at + 42, y); if (i !== 2) petal(at, y, i % 2 ? 60 : 84); });
  floor(2300, 3050, 990); floor(3050, 3130, 945); floor(3130, 3210, 900); floor(3210, 3400, 860); flag(3300, 860);
  x = 3400; b.x1 = x;

  // 2 THE FIRST BREATH, over solid ground
  beat('2 the first breath');
  // (a hop over a small deep dip, with a step out)
  { const x0 = x, at = (dx: number) => x0 + dx;
    floor(at(0), at(90), 1040); floor(at(90), at(150), 950); floor(at(150), at(300), 862); floor(at(300), at(1465), 1036); floor(at(1465), at(1540), 980); floor(at(1540), at(1760), 930); flag(at(1690), 930);
    const arch = [930, 900, 875, 875, 905, 935];
    flower(at(915), 1036, arch.map((y, i) => step(at(440 + 190 * i), y, 'b')));
    arch.forEach((y, i) => petal(at(440 + 190 * i), y, 78)); petal(at(75), 860, 110);
    x = at(1760); b.x1 = x; }

  // 3 ONE FLOWER: an arch in its light; then a dip that begins with a wait for the dark
  beat('3 one flower');
  road(230, 880); petal(x - 110, 880);
  let foot = x - 60;
  flower(foot, 880, run(easy ? 'blblb' : 'bbllb', [850, 805, 780, 805, 845]), { pool: { x0: foot - 80, x1: x } });
  road(200, 820, 110); petal(x - 150, 820); road(300, 890);
    // (Normal's first bough that crumbles, over solid road: its lesson is told here, not over the open valley in the middle of the nest's joke)
    (easy ? shelf : crumb)(x - 310, x - 175, 742); petal(x - 240, 742);
  foot = x - 60;
  flower(foot, 890, run(easy ? 'sbblb' : 'ssbll', [925, 970, 1010, 985, 945]), { pool: { x0: foot - 80, x1: x } });
  road(160, 930); petal(x - 60, 930);

  // 4 THE STARE: the bark road low, the petal road high; they meet once, at the flower in the middle
  beat('4 the stare');
  {
    const x0 = x, at = (dx: number) => x0 + dx;
    floor(at(0), at(320), 1010); flag(at(260), 1010);
    floor(at(1010), at(1390), 1040); floor(at(2170), at(2440), 1080); flag(at(2380), 1080);
    if (easy) { floor(at(320), at(930), 1130); floor(at(930), at(1010), 1088); floor(at(1390), at(2170), 1140); }
    else {
      // (Normal: open valley under both roads. The petal road is a timing; the bark road under it crumbles, but for the flowers' own feet)
      crumb(at(410), at(500), 1115); floor(at(570), at(670), 1130); crumb(at(745), at(835), 1118); crumb(at(905), at(975), 1090);
      crumb(at(1475), at(1565), 1105); crumb(at(1640), at(1720), 1125); floor(at(1790), at(1890), 1140); crumb(at(1965), at(2055), 1122);
    }
    const up: Array<[number, number]> = [[410, 985], [585, 955], [760, 960], [925, 1000], [1480, 1005], [1650, 960], [1830, 950], [2010, 985]];
    const k4 = easy ? 'bbbbbbbb' : 'bllbbllb';
    const st = up.map(([dx, y], i) => step(at(dx), y, k4[i]));
    flower(at(620), 1130, st.slice(0, 3), { pool: { x0: at(300), x1: at(850) } });
    marks.middle = at(1200);
    flower(marks.middle, 1040, st.slice(3, 5), { phase: paced(550), size: 1.5, pool: { x0: at(850), x1: at(1560) } });
    flower(at(1840), 1140, st.slice(5), { phase: paced(1260), pool: { x0: at(1560), x1: at(2170) } });
    up.forEach(([dx, y], i) => petal(at(dx), y, i % 2 ? 100 : 74));
    petal(at(120), 1010); petal(at(1120), 1040, 60); petal(at(1280), 1040, 60); petal(at(2280), 1080);
    say(at(420), LINES_58.stare, 'Dot'); say(at(1920), LINES_58.stare2, 'Dot');
    x = at(2440); b.x1 = x;
  }

  // 5 TWO FLOWERS breathe against each other; the shade under them
  beat('5 two flowers');
  {
    road(300, 1150); petal(x - 80, 1150); heart(x - 150, 1150);
    const lip = x, low = 1330;
    foot = x - 60;
    const down = run('bllb', [1138, 1122, 1108, 1104], easy ? APART : FULL);
    // (the shade's own petals lead down there: fewer over the steps, so no screen is crowded)
    b.petals = (b.petals as Row[]).filter((q) => q.x < lip + 100 || q.x > lip + 900);
    // (Easy's hops are shorter: its two ledges after the steps are longer, so both roads meet again)
    { const w = easy ? 90 + 4 * (FULL - APART) : 90; shelf(x, x + w, 1100); x += w; }
    flower(foot, 1150, down, { pool: { x0: foot - 80, x1: x } });
    // (the longest gap: the steam under it)
    marks.steam = x + 131;
    b.steam = [{ x: marks.steam, floor: Y(low), top: Y(920) }];
    petal(marks.steam, 1100, 110);
    x += 262;
    const at = x;
    // (earth on Normal; on Easy the low road runs on under it, so it hangs by silk there)
    // (a broad ledge, higher: the steam carries an open leaf up and over onto it; a small one he would sail past)
    floor(x, x + 340, 1060, easy ? { style: 'branch', thin: 26, hung: true } : {}); petal(x + 60, 1060); flag(x + 140, 1060); x += 340;
    flower(at + 280, 1060, run(easy ? 'bblb' : 'ssbl', [1048, 1010, 975, 938], easy ? APART : FULL), { phase: 0.5, pool: { x0: at, x1: x } });
    // THE SHADE, the brave way: down beside the steam, over crumbling bark under the light's own steps, to the stump the light can't reach and
    // the album in the fern by it; the same way back, and the steam up. (Easy: one floor under it all, steps out at both ends)
    if (easy) { floor(lip, lip + 80, 1240); floor(lip + 80, x - 372, low); floor(x - 372, x - 300, 1245); floor(x - 300, x - 228, 1160); floor(x - 228, x - 72, 1080); floor(x - 72, x, 1003); }
    else { floor(lip, lip + 240, low); crumb(lip + 330, lip + 410, low - 5); crumb(lip + 490, lip + 570, low - 15); crumb(lip + 655, lip + 735, low - 5); floor(marks.steam - 145, marks.steam + 131, low); }
    marks.stump = lip + (easy ? 300 : 60);
    const fern = lip + (easy ? 480 : 165);
    b.stumps = [{ x: marks.stump, floor: Y(low), id: 'shade' }];
    b.ferns = [{ x: fern, floor: Y(low) }];
    b.finds = [{ id: 'w5_book', x: fern, floor: Y(low) }];
    if (easy) { petal(lip + 40, 1240, 50); petal(lip + 1500, low); petal(lip + 1680, low); }
    else { petal(lip + 370, low, 60); petal(lip + 530, low, 80); }
    b.x1 = x;
  }
  if (easy) road(4 * (FULL - APART), 930);
  // one broad bank (a rest from both sides); then the light goes ahead of him for the first time, three steps of light and two whole ones: the wave of the full ask, small
  road(560, 935, 380); petal(x - 480, 935); petal(x - 320, 935); petal(x - 40, 935); heart(x - 400, 935);
  chain(easy ? 'lblbb' : 'lllbb', [932, 940, 950, 960, 970], 1.1, 984, 200); flag(x - 70, 984);
  road(70, 1100); road(70, 1215);

  // 6 THE DARK FLOWER, the lowest place
  beat('6 the dark flower');
  {
    // (long enough that a full leap off the high bank before it lands on it, not past the flower in the gap: the bots flew it, 12-22)
    road(555, 1290); petal(x - 300, 1290);
    marks.dark = x - 240;
    const ys = [1285, 1250, 1212];
    flower(marks.dark, 1290, ys.map((y, i) => ({ x: x + OFF + W / 2 + i * APART, y: Y(y) })), { dark: true });
    x += OFF + 3 * APART;
    // (once the small light has gone, 10.6 s after it came: ten bot plays saw it go between x 17092 and 17408, and this is laid past that. By place, not on
    //  the moment 'moon:light-gone': a line on a moment is dropped once the moment's place is off the screen, and the answer never came; 12-22)
    const seen = x + 1000;
    say(seen, LINES_58.light, 'Pokey'); say(seen + NEXT_LINE, LINES_58.light2, 'Dot');
    road(340, 1200, 220);
    const x0 = x;
    if (easy) {
      // (up out of the dark by two steps, then two hops: each has a step out of it, and no bottom lower than the flower's own ground)
      floor(x0, x0 + 160, 1290); floor(x0 + 160, x0 + 320, 1205); floor(x0 + 320, x0 + 480, 1120); hole(x0 + 480, 140, 1120); floor(x0 + 620, x0 + 800, 1120); hole(x0 + 800, 140, 1120); floor(x0 + 940, x0 + 1100, 1120);
    }
    else {
      // (Normal: out of the dark over open valley, on boughs that crumble; one that holds, halfway)
      crumb(x0 + 90, x0 + 200, 1190); crumb(x0 + 285, x0 + 395, 1150); shelf(x0 + 490, x0 + 640, 1125); crumb(x0 + 725, x0 + 825, 1085); crumb(x0 + 910, x0 + 1010, 1098);
    }
    // (a petal close over each bough: they are the one thing in the valley hard to see by moonlight; the lead, 12-22)
    for (const [dx, y] of (easy ? [[240, 1205], [710, 1120]] : [[145, 1190], [340, 1150], [565, 1125], [775, 1085], [960, 1098]])) petal(x0 + dx, y, 50);
    x = x0 + 1100; b.x1 = x;
  }

  // 7 THE FULL ASK
  beat('7 the full ask');
  /** flowers one after another, each on the bark before its steps, each lit as he comes to it. `rest`: that bank is this much wider, with a flag on it */
  const wave = (groups: Array<[kinds: string, ys: number[], isle?: number, rest?: number]>, y0: number, apart = APART) => {
    const x0 = x;
    let on = y0;
    for (const [kinds, ys, isle, rest = 0] of groups) {
      const f = x - ISLE / 2, y = on, from = x;
      const st = run(kinds, ys, apart);
      flower(f, y, st, { phase: paced(from - x0), pool: { x0: f - 80, x1: x } });
      if (isle !== undefined) { bank(ISLE + rest, isle); if (rest) flag(x - ISLE - rest / 2, isle); on = isle; }
    }
    b.x1 = x;
  };
  road(340, 1120, 220); petal(x - 200, 1120);
  // (a flag on the first bank between: thirteen hops with none was the longest way back in the level, and a late thumb, read with
  //  tools/difficulty/hand.ts, went back over it three or four times; and the middle step of the third flower is whole, the lead, 12-23)
  wave([['bllb', [1095, 1048, 1060, 1010], 1008, 110], ['llb', [1015, 965, 940], 944], ['lbb', [952, 900, 878]]], 1120);
  road(160, 878, 60); petal(x - 60, 878); road(170, 890); petal(x - 60, 890); heart(x - 130, 890);
  {
    const lip = x;
    // (the round starts as he comes to the lip, not 3 s before it: the first leaf opens in front of him)
    b.pads = [{ id: 'five', wake: 330, at: ([[884, 0], [834, 4], [876, 1, true], [812, 6], [846, 2]] as Array<[number, number, true?]>).map(([y, n, w], i) => ({ x: lip + 66 + 110 * i, y: Y(y), n, ...(w ? { with: true as const } : {}) })) }];
    petal(lip + 66, 884, 74); petal(lip + 180, 834, 90); petal(lip + 396, 812, 90); petal(lip + 530, 846, 90);
    x = lip + 584;
    // (the wave's own flag, right at its foot: a miss is never further back than this)
    floor(x, x + 260, 804); flag(x + 80, 804); x += 260; b.x1 = x;
  }
  // THE WAVE, the hardest place: five flowers open one after another down the valley, and six steps are there in their light alone, over a real
  // drop, with nothing to rest on. He goes with the light, neither ahead of it nor behind. (Easy: every other step is whole)
  marks.crux = x;
  chain(easy ? 'lblblb' : 'llllll', [778, 750, 722, 694, 666, 638], WAVE, 610, 250, { onward: true }); flag(x - 125, 610);
  wave([[easy ? 'sbb' : 'ssb', [602, 550, 504]]], 610, easy ? APART : 200);
  // (Easy's hops are shorter: its bank begins where Normal's does)
  if (easy) { floor(x, x + 90, 508); x += 90; }
  road(260, 508, 160); petal(x - 190, 508);

  // 8 WHERE SHE STOPPED
  beat('8 where she stopped');
  road(160, 443); petal(x - 100, 443);
  marks.carving = x + 170;
  b.carvings = [{ x: marks.carving, floor: Y(483), warn: 'look' }];
  road(560, 483); road(260, 455); road(700, GREAT);
  // (the last petal before the walk, far enough back that its +100 is gone by his first step: nothing shows in the walk)
  petal(x - 200, GREAT);
  marks.flower = x - 330; marks.lip = x;
  // (the music sinks as he comes to the place; one line of Meeca's tune, alone, by the great flower; it stays quiet all down the walk)
  b.quiet = [{ x0: marks.carving - 300, x1: marks.lip + 1800, line: 'lullaby.thorn', at: marks.flower, once: true }];
  // (past the tree, then before the great flower: the piece closes any card from 260 px before it for 0.3 s, and a line laid inside that is never
  //  said (seen on the page); nothing shows from the lip on, w5Moon.ts)
  say(marks.flower - 130 - NEXT_LINE, LINES_58.here, 'Pokey'); say(marks.flower - 130, LINES_58.here2, 'Dot');

  // 9 HE WALKS ON
  beat('9 he walks on');
  const n = 18, up = 9;
  flower(marks.flower, GREAT, Array.from({ length: n }, (_, i) => ({ x: marks.lip + 50 + i * 100, y: Y(GREAT - up * i), w: 100 })), { follow: true, waited: { worn: marks.flower + 120, strand: marks.flower - 210 } });
  x += n * 100;
  const top = GREAT - up * (n - 1);
  // (a broad bank, a screen of it past the door: the door stands in the middle of the picture, clear of the corner's button)
  road(260, top, 90); petal(x - 240, top); // (it stands a step down in the lantern light: he comes to it from above, so its flower is clear of the bar at the top, held sideways)
  road(280, top - 50); const door = x + 95, doorY = top + 10; road(740, doorY);

  // (Easy: a heart by every flag, on the side of it no petal floats)
  const petals = beats.flatMap((q) => q.petals ?? []) as Row[];
  if (easy) for (const q of beats) q.hearts = [...q.hearts!, ...(q.flags ?? []).map((f) => ({ x: f.x + ([60, -60, 95, -95].find((d) => !petals.some((p) => Math.abs(p.x - f.x - d) < 60 && Math.abs(p.floor - f.floor) < 130)) ?? 60), floor: f.floor }))];
  for (const q of beats) for (const k of ['petals', 'flags', 'moons', 'says', 'hearts'] as const) if (!q[k]!.length) delete q[k];
  return { layout: { width: x, height: HEIGHT, spawn: { x: 160, floor: Y(620) }, exit: { x: door, floor: Y(doorY) }, light: [{ x: 0, mood: 'moon' }], boughMist: true, beats,
    // (he learned the soft ground in 5-1: Dot does not say it again between the two halves of her cousin's nest; the lead, 12-22)
    known: ['soft'] } as DirectLayout, marks };
}
const N = build58('normal'), E = build58('easy');
export const MARKS_58: Record<Setting, Marks58> = { normal: N.marks, easy: E.marks };
export const LEVEL_58: DirectLevel = { id: '5-8', layouts: [{ normal: N.layout, easy: E.layout }] };
