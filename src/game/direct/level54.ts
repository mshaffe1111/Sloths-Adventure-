/**
 * 5-4 "The Leaf Song" (World 5's fourth stage; the lead's page direct-54.txt and his GO of 12-22): the whole level, hand-made. One idea:
 * "the leaves pop open in a tune. Learn the tune and walk across the sky." Left to right, late gold going to dusk, in the design's order:
 *
 *   1 THE CARVING        HANDS OFF THE SILK. M. Then a green liana and a shiny line side by side over a shallow moss dip (the first shiny line,
 *                        petals round it: it stretches, sets him in the moss, and a bell rings, far off)
 *   2 GREEN OR SHINY     the same two over a gap, a low road under it; then the fork: the low lip has a shiny line near, the bough over it a green one
 *   3 THREE NOTES        over moss; a vine back up
 *   4 FIVE NOTES         over a real drop, the top two opening together, a bark post under them halfway
 *   5 THE ECHO           over a real drop: the first tune the other way round; then up the old tree
 *   6 A SWING ONTO A NOTE, then four leaves with the high note
 *   7 RING THE BELL      (the turn) a silent web, a real drop, a shiny line by the bark: he rings the Queen's own bell and the tune begins.
 *                        7b: a second line on the far bark that nobody needs: rung, it opens a stair of leaves to a hidden bough
 *   8 THE WIDEST GAP     the three, a liana, and the tune's ANSWER, over a kind hollow (three, a green one, a bark post, five:
 *                        a miss is a vine back to where that half began)
 *   9 QUIET BARK         the spider bows; a vine up and out
 *
 * THE TUNE (TUNE_54) is the playground's own: so mi la, so mi. It hangs all level long (it ends on mi, on la, on so) and comes home once, on the
 * last leaf of the last gap: so la mi re DO. The leaves stand as high as their notes (RUNG a rung), so it is seen as it is heard.
 *
 * Every piece is ENG-W5E's (w5Pads.ts) and World 5's, FROZEN. Real drops: 4, 5 and 7 only. A bough ends 380 px or more before a real
 * drop, so a flying jump off it never sails into one. Two roads are never more than APART
 * from each other, so either one is in sight from the other and nobody stands at a bough's end wondering. Easy (never harder in any number): the pieces' own Easy (slower leaves, silk and swings) and a heart by every flag.
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_54); the pieces' first-time lines are W5_TEACH's. directLevel54.test.ts holds them.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_54 = {
  tree: 'say.5-4.tree', treeDot: 'say.5-4.tree.dot', bell: 'say.5-4.bell', hum: 'say.5-4.hum', admire: 'say.5-4.admire', admireDot: 'say.5-4.admire.dot',
  shut: 'say.5-4.shut', ring: 'say.5-4.ring', end: 'say.5-4.end', endPokey: 'say.5-4.end.pokey',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-4: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_54 = Object.fromEntries(Object.entries(LINE_IDS_54).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_54, string>;

/** THE TUNE, in rungs of the web's ladder (0 D, 1 E, 2 F sharp, 3 A, 4 B, 5 high D): each group as he walks it. `five`'s high D opens with its B */
export const TUNE_54 = { ask: [3, 2, 4], five: [3, 2, 4, 5, 3, 2], ding: [3, 2], high: [3, 2, 4, 5], bell: [3, 2, 4, 3, 2], stair: [2, 3, 4, 5], home: [3, 4, 2, 1, 0] } as const;
/** a rung is this high (px): the leaves stand as the tune goes */
const RUNG = 26;
/** the furthest a bough stands over the road under it (px) */
export const APART = 215;
/** the home note's leaf under a web's lip (px): the first leaf is one easy hop up, and the far bark stands RISE over the lip, so a second jump and
 *  his own leaf held never carry him over a web whose leaves are shut (directLevel54.test.ts flies it): he has to learn the tune */
const HOME = 14, RISE = 85;
/** a liana's swing a bar of four, Easy its own (as the web's toys: webHarness.ts) */
const TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
const PETAL = 34;

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number };
const f = (x: number, floor: number) => ({ x, floor });
const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const bough = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: 24 });
/** a moss bed (it runs on under its steps and posts: a body coming down beside a step's side sank between two floors that only met, 5-73) */
const moss = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', soft: true });
/** one petal at walking height, or `up` px over the floor */
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x, floor: floor - (up - PETAL), n: 1 });
/** petals over a hop: up, over, down */
const arc = (x: number, floor: number, half = 80): Row[] => [petal(x - half, floor, 66), petal(x, floor, 112), petal(x + half, floor, 66)];
/** petals round a secret */
const ring = (x: number, floor: number): Row[] => [petal(x - 92, floor, 66), petal(x - 48, floor, 138), petal(x + 48, floor, 138), petal(x + 92, floor, 66)];
/** petals up a climb */
const up = (x: number, floor: number, ...ups: number[]): Row[] => ups.map((u) => petal(x, floor, u));

/** what the tests and the stills read: every place, by name */
export interface Marks54 { carving: Pt; lips: Record<string, Pt>; line: number; doorbell: number; again: number; secret: Pt; under: Pt; hollow: [number, number, number]; bow: number; exit: Pt; flags: Pt[]; width: number }

export function build54(s: Setting): { layout: DirectLayout; marks: Marks54 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { lips: {} } as Marks54;
  let x = 0;
  /** one stretch, `len` long, from where the last one ends; its things at offsets from its start */
  const beat = (name: string, len: number, make: (at: (dx: number) => number) => Partial<Beat>) => {
    const x0 = x, b = make((dx) => x0 + dx);
    x = x0 + len;
    beats.push({ name, x0, x1: x, ...b, hearts: [...(b.hearts ?? []), ...(easy ? (b.flags ?? []).map((q) => f(q.x + ((b.petals ?? []).some((z) => Math.abs(z.x - q.x - 60) < 70) ? -60 : 60), q.floor)) : [])] });
  };
  /** a tune's leaves: from `first` past the lip, `dx` from one to the next, over the home note's leaf at `home` */
  const leaves = (at: (dx: number) => number, first: number, dx: readonly number[], notes: readonly number[], home: number) => {
    let d = first;
    return notes.map((n, k) => ({ x: at((d += k ? dx[k - 1] : 0)), y: home - n * RUNG, n }));
  };
  const lip = (id: string, y: number) => { m.lips[id] = { x, y }; };

  // 1 THE CARVING: read from the step over it (sideways its top letters are clear of the HUD there)
  beat('1 the carving', 980, (at) => {
    m.carving = { x: at(560), y: 1005 };
    return {
      floors: [ground(0, 430, 925), ground(430, 980, 1005)], carvings: [{ x: at(560), floor: 1005, warn: 'silk' }], flags: [f(at(840), 1005)],
      says: [{ x: at(300), text: LINES_54.tree, story: 'Pokey' }, { x: at(470), text: LINES_54.treeDot, story: 'Dot' }],
      petals: [petal(at(270), 925), petal(at(395), 925, 60), petal(at(720), 1005)],
    };
  });
  beat('1b over or under the roots', 960, (at) => ({
    floors: [ground(at(0), at(180), 1005), bough(at(160), at(480), 935), bough(at(460), at(760), 865), ground(at(180), at(520), 1080), ground(at(520), at(660), 1010), ground(at(660), at(780), 940), ground(at(780), at(960), 865)],
    shyOrchids: [f(at(300), 1080)],
    petals: [petal(at(250), 935), petal(at(540), 865), petal(at(690), 865), petal(at(300), 1080, 60)],
  }));
  lip('silk', 865);
  beat('1c hands off the silk', 500, (at) => {
    m.line = at(350);
    return {
      floors: [moss(at(0), at(500), 960)], lianas: [{ x: at(188), top: 435, bottom: 845 }], silkLines: [{ x: m.line, top: 435, bottom: 845 }],
      says: [{ x: at(0), text: LINES_54.bell, story: 'Dot', on: 'bell' }],
      petals: [petal(at(312), 865, 110), petal(at(388), 865, 110), petal(at(350), 865, 180)],
    };
  });
  beat('1d a step and a bough', 560, (at) => ({
    floors: [ground(at(0), at(160), 865), bough(at(140), at(430), 795), ground(at(160), at(400), 920), ground(at(400), at(560), 865)], flags: [f(at(490), 865)],
    petals: [petal(at(280), 795), petal(at(290), 920)],
  }));

  // 2 GREEN OR SHINY: a miss is a shallow moss road with a step out at either end
  lip('pair', 865);
  beat('2 green or shiny', 500, (at) => ({
    floors: [moss(at(0), at(500), 1035), ground(at(0), at(70), 950), ground(at(430), at(500), 950)], lianas: [{ x: at(188), top: 435, bottom: 845 }], silkLines: [{ x: at(350), top: 435, bottom: 845 }],
    petals: [petal(at(100), 865, 100), petal(at(270), 865, 110), petal(at(350), 1035)],
  }));
  // 2b THE FORK: the road itself dips and leads on under the bark; the bough over it ends at a green one. The shiny one hangs over the bough, nearer
  //    than the green: it only sets him down where he stood (in the gap itself it caught every short jump, and the way back up led to it again)
  beat('2b the fork', 640, (at) => ({
    floors: [ground(at(0), at(200), 865), ground(at(200), at(640), 915), bough(at(180), at(800), 795)], flags: [f(at(110), 865)], shyOrchids: [f(at(290), 915)],
    petals: [petal(at(380), 795), petal(at(420), 915)],
  }));
  lip('fork', 915);
  beat('2c the shiny one is nearer', 560, (at) => ({
    floors: [moss(at(0), at(560), 1000)], silkLines: [{ x: at(30), top: 300, bottom: 690 }], lianas: [{ x: at(348), top: 365, bottom: 775 }],
    petals: [petal(at(30), 795, 150), petal(at(200), 795, 110), petal(at(290), 795, 110), petal(at(430), 1000)],
  }));

  // 3 THREE NOTES, over moss: the bark is a bough, the low road runs on under it to the web's moss, and a vine goes up to its lip
  beat('3 the bark', 420, (at) => ({
    floors: [bough(at(0), at(420), 795), ground(at(0), at(420), 1000)], flags: [f(at(140), 795)],
    petals: [petal(at(280), 795), petal(at(180), 1000)],
    says: [{ x: at(300), text: LINES_54.hum, story: 'Pokey', on: 'pads:three:heard' }],
  }));
  lip('three', 795);
  beat('3 three notes', 553, (at) => ({
    floors: [moss(at(0), at(553), 1000)], climbs: [{ x: at(24), top: 795, bottom: 1000 }], pads: [{ id: 'three', at: leaves(at, 110, [165, 170], TUNE_54.ask, 795 + HOME) }],
    // (no petal by the leaves he must WATCH, here or in 4 and 5: a petal's glow outshone the bud)
    petals: [petal(at(300), 1000)],
  }));
  beat('3b over or under', 2420, (at) => ({
    floors: [ground(at(0), at(280), 795 - RISE), bough(at(490), at(860), 650), bough(at(940), at(1280), 635), bough(at(1260), at(1640), 675), bough(at(1720), at(2040), 700),
      ground(at(280), at(640), 815), ground(at(640), at(1290), 840), ground(at(1290), at(1500), 880), ground(at(1500), at(1840), 825), ground(at(1840), at(2060), 870), ground(at(2060), at(2420), 810)],
    blooms: [{ x: at(410), y: 790 }], props: [{ kind: 'pot', x: at(1000), floor: 840 }], shyOrchids: [f(at(1080), 635), f(at(1540), 675), f(at(800), 840)],
    flags: [f(at(170), 795 - RISE), f(at(2250), 810)],
    petals: [petal(at(420), 815, 170), ...arc(at(900), 643, 75), petal(at(1400), 675), petal(at(1680), 675, 90), petal(at(1900), 700), petal(at(2120), 810), petal(at(2330), 810), petal(at(1000), 840, 110), petal(at(1700), 825)],
  }));

  // 4 FIVE NOTES: the high D opens with the B; a bark post under the two, halfway
  lip('five', 810);
  beat('4 five notes', 600, (at) => ({
    floors: [ground(at(184), at(308), 935)], pads: [{ id: 'five', at: leaves(at, 66, [88, 88, 88, 88, 88], TUNE_54.five, 810 + HOME).map((q, k) => (k === 3 ? { ...q, with: true as const } : q)) }],
  }));
  // 4b OVER OR UNDER: the shiny line over the first bough shines on both roads (never in a gap he hops: there it caught him
  //    and set him down in the hollow, over and over)
  beat('4b over or under', 2430, (at) => {
    m.under = { x: at(1600), y: 905 };
    return {
      floors: [ground(at(0), at(340), 810 - RISE), bough(at(440), at(980), 690), bough(at(1070), at(1420), 660), bough(at(1400), at(1780), 700), bough(at(1760), at(2080), 640),
        ground(at(340), at(600), 815), ground(at(600), at(1040), 900), ground(at(1040), at(1420), 860), ground(at(1420), at(1760), 905), ground(at(1760), at(2080), 850), ground(at(2080), at(2430), 840)],
      silkLines: [{ x: at(560), top: 210, bottom: 560 }], stumps: [{ x: at(1600), floor: 905, id: 'under' }], shyOrchids: [f(at(620), 690), f(at(1250), 660), f(at(700), 900), f(at(1340), 860)],
      flags: [f(at(100), 810 - RISE), f(at(2300), 840)],
      says: [{ x: at(60), text: LINES_54.admire, story: 'Pokey' }, { x: at(240), text: LINES_54.admireDot, story: 'Dot' }],
      petals: [petal(at(480), 690), petal(at(1200), 860), ...ring(at(1600), 905), petal(at(2180), 840), petal(at(2400), 840)],
    };
  });

  // 5 THE ECHO: the first tune the other way round; then up the old tree, or under it
  lip('echo', 840);
  beat('5 the echo', 553, (at) => ({
    pads: [{ id: 'echo', echo: 'three', at: leaves(at, 110, [170, 165], TUNE_54.ask, 840 + HOME).map(({ x: a, y }) => ({ x: a, y })) }],
  }));
  beat('5b up the old tree', 2140, (at) => ({
    floors: [ground(at(0), at(400), 840 - RISE), ground(at(400), at(870), 790), ground(at(870), at(1240), 850), ground(at(1240), at(1560), 770), ground(at(1560), at(1840), 715),
      bough(at(400), at(860), 580), bough(at(940), at(1280), 640), bough(at(1260), at(1580), 560), bough(at(1560), at(1860), 500), ground(at(1840), at(2140), 640)],
    climbs: [{ x: at(376), top: 580, bottom: 840 - RISE }], flags: [f(at(170), 840 - RISE), f(at(1990), 640)],
    props: [{ kind: 'cup', x: at(1120), floor: 850 }], shyOrchids: [f(at(700), 580), f(at(1420), 560), f(at(620), 790), f(at(1330), 770)],
    petals: [petal(at(90), 755), petal(at(1240), 640, 60), ...up(at(376), 755, 100, 180), petal(at(560), 580), petal(at(900), 600, 90), petal(at(1420), 560), petal(at(1700), 500), petal(at(1920), 640, 120), petal(at(600), 790), petal(at(1120), 850, 110), petal(at(1680), 715)],
  }));

  // 6 A SWING THAT LANDS ON A NOTE: two leaves, the doorbell's own ding dong
  lip('swing', 640);
  beat('6 a swing onto a note', 652, (at) => ({
    floors: [moss(at(0), at(652), 810), ground(at(0), at(70), 725), ground(at(582), at(652), 725)], lianas: [{ x: at(188), top: 210, bottom: 620 }], pads: [{ id: 'swing', at: leaves(at, 430, [130], TUNE_54.ding, 700) }],
    petals: [petal(at(100), 640, 100), petal(at(300), 640, 110), petal(at(430), 622, 80), petal(at(560), 648, 80), petal(at(330), 810)],
  }));
  // 6b FOUR, WITH THE HIGH NOTE: the ask with the high D on top, over a kind hollow (a miss: moss, and a vine back up); then down by bough or by road
  beat('6b four with the high note', 1830, (at) => {
    m.lips.high = { x: at(520), y: 565 };
    return {
      floors: [ground(at(0), at(260), 640), bough(at(240), at(520), 565), ground(at(260), at(520), 710), moss(at(500), at(1162), 770),
        ground(at(1162), at(1270), 530), bough(at(1250), at(1450), 590), bough(at(1520), at(1720), 680), ground(at(1270), at(1440), 720), ground(at(1440), at(1600), 800), ground(at(1600), at(1830), 870)],
      climbs: [{ x: at(544), top: 565, bottom: 770 }],
      pads: [{ id: 'high', at: leaves(at, 586, [146, 150, 144], TUNE_54.high, 613) }], flags: [f(at(170), 640), f(at(1750), 870)], shyOrchids: [f(at(1600), 680), f(at(420), 710)],
      petals: [petal(at(90), 640), petal(at(1815), 870), petal(at(400), 565), petal(at(732), 561, 80), petal(at(882), 509, 80), petal(at(1340), 590), petal(at(1680), 680), petal(at(840), 770), petal(at(1485), 800, 90)],
    };
  });

  // 7 RING THE BELL: nothing opens; the shiny line hangs by the bark, right over the road
  beat('7 the silent web', 420, (at) => {
    m.doorbell = at(300);
    return {
      floors: [ground(at(0), at(420), 870)], silkLines: [{ id: 'doorbell', x: m.doorbell, top: 390, bottom: 765 }],
      says: [{ x: at(-700), text: LINES_54.shut, story: 'Dot' }, { x: at(0), text: LINES_54.ring, story: 'Pokey', on: 'silk:doorbell' }],
    };
  });
  lip('bell', 870);
  beat('7 ring the bell', 602, (at) => ({
    pads: [{ id: 'bell', ring: { line: 'doorbell' }, at: leaves(at, 66, [106, 114, 108, 110], TUNE_54.bell, 870 + HOME) }],
    petals: [petal(at(172), 832, 80), petal(at(286), 780, 80), petal(at(504), 832, 80)],
  }));
  // 7b RING IT AGAIN: nobody needs it. The stair climbs over the road to a bough no jump reaches, and steps down again
  beat('7b ring it again', 1580, (at) => {
    const b = 440, y = 870 - RISE, low = 860, top = low - APART;
    m.again = at(b - 130);
    m.lips.stair = { x: at(b), y };
    m.secret = { x: at(b + 700), y: top };
    return {
      floors: [ground(at(0), at(b), y), ground(at(b), at(1580), low), bough(at(b + 458), at(b + 1000), top)],
      silkLines: [{ id: 'again', x: m.again, top: y - 480, bottom: y - 105 }], pads: [{ id: 'stair', ring: { line: 'again' }, at: TUNE_54.stair.map((n, k) => ({ x: at(b + 66 + k * 108), y: y - 40 - k * 46, n })) }],
      stumps: [{ x: m.secret.x, floor: top, id: 'again' }], flags: [f(at(215), y), f(at(1340), low)], shyOrchids: [f(at(700), low), f(at(1150), low)],
      petals: [...ring(m.secret.x, top), petal(at(600), low)],
    };
  });

  // 8 THE WIDEST GAP: the three, the green one, a bark post, and the answer: the tune comes home. Bark to bark, both halves, so both are sung:
  //   after a swing a web can always be flown over (ENG-W5E's swingflight), so the swing sets him on the post. A kind hollow under it all: a
  //   miss is a bark
  //   shelf under the leaves, one jump from the song again, or a vine up to the lip, the post or the far wall, whichever way he runs
  lip('widest', 860);
  beat('8 the widest gap', 1616, (at) => {
    const y = 860, low = y + 190, bed = y + 210, g = 680, post = 870, home = y + HOME, far = home - 62;
    m.hollow = [at(0), at(1616), low];
    m.lips.home = { x: at(post + 140), y };
    return {
      floors: [moss(at(0), at(post + 20), low), moss(at(post + 60), at(1616), bed), ground(at(post), at(post + 140), y), bough(at(170), at(410), y + 92), bough(at(post + 230), at(post + 480), y + 112)],
      climbs: [{ x: at(24), top: y, bottom: low }, { x: at(post + 164), top: y, bottom: bed }, { x: at(1592), top: far, bottom: bed }], lianas: [{ x: at(g), top: y - 500, bottom: y - 95 }],
      pads: [{ id: 'ask', at: leaves(at, 110, [165, 170], TUNE_54.ask, y + HOME) }, { id: 'home', at: leaves(at, post + 140 + 66, [104, 116, 106, 114], TUNE_54.home, home) }],
      petals: [petal(at(275), y + HOME - 52, 80), petal(at(445), y + HOME - 104, 80), petal(at(g + 110), y - 40, 100), petal(at(940), y), petal(at(1180), home - 104, 80), petal(at(1402), home - 26, 80), petal(at(1560), far, 90)],
    };
  });

  // 9 QUIET BARK: nothing at all but the spider; a vine up and out
  beat('9 quiet bark', 880, (at) => {
    const y = 812, top = 400;
    m.bow = at(440);
    m.exit = { x: at(770), y: top };
    return {
      floors: [ground(at(0), at(640), y), ground(at(640), at(880), top)], bow: { x: m.bow, floor: y }, climbs: [{ x: at(616), top, bottom: y }],
      flags: [f(at(150), y)], says: [{ x: at(200), text: LINES_54.end, story: 'Dot', on: 'bow' }, { x: at(490), text: LINES_54.endPokey, story: 'Pokey', on: 'bow' }],
      petals: [...up(at(616), y, 130, 230, 330), petal(at(710), top)],
    };
  });

  m.width = x;
  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return { layout: { width: x, height: 1560, spawn: f(160, 925), exit: f(m.exit.x, m.exit.y), tempo: TEMPO, light: [{ x: 0, mood: 'gold' }, { x: m.doorbell - 240, mood: 'dusk' }], beats }, marks: m };
}
const N = build54('normal'), E = build54('easy');
export const MARKS_54: Record<Setting, Marks54> = { normal: N.marks, easy: E.marks };
export const LEVEL_54: DirectLevel = { id: '5-4', layouts: [{ normal: N.layout, easy: E.layout }] };
