/**
 * 5-4 "The Leaf Song" (World 5's fourth stage; the lead's page direct-54.txt and his GO of 12-22): the whole level, hand-made. One idea:
 * "the leaves pop open in a tune. Learn the tune and walk across the sky." Laid again for HARDER.txt (Matt, 12-22: no straight running, a fall
 * costs from the second third on, the hardest spot in the last). In order, late gold going to dusk:
 *
 *   1 to 2c  the carving, the first shiny line, up the roots, green or shiny, the fork, the shiny one nearer (all over moss)
 *   3, 4     three notes, then four, over moss: a low bough in the four's moss leads back up to the song
 *   4b       the broken bark: FROM HERE A FALL COSTS on Normal; Easy has a soft bed and a vine under every drop
 *   5 to 7   five notes (two leaves together), two green ones, the echo, a wide hop, a swing that lands on a note
 *   7b       down into the dusk (the first rest)
 *   8        RING THE BELL, the crux: three silent webs one over the other between two trees. He rings the Queen's own bell and the tune
 *            begins; up, he rings again and it comes back over his head; up, and the answer goes home across the top, whose last leaf leads onto
 *            a green one and not onto bark; a run, and one more green one over the drop
 *   8b       ring it again: nobody needs it: a stair of leaves to a hidden bough with the best find
 *   8c       THE WHOLE SONG, the hardest place: the first tune, a climb over nothing, and the start of its answer
 *   9        quiet bark (the second rest): the spider bows; a vine up and out
 *
 * THE TUNE (TUNE_54) is the playground's own: so mi la, so mi. It hangs all level long (it ends on mi, on la, on so) and comes home once, on the
 * last leaf of the last gap: so la mi re DO. The leaves stand as high as their notes (RUNG a rung), so it is seen as it is heard.
 *
 * Every piece is ENG-W5E's (w5Pads.ts) and World 5's, FROZEN. Two roads are never more than APART
 * from each other, so either one is in sight from the other and nobody stands at a bough's end wondering. Easy (never harder in any number): the pieces' own Easy (slower leaves, silk and swings) and a heart by every flag.
 *
 * The words: ONE row each in dotLinesData.ts (LINE_IDS_54); the pieces' first-time lines are W5_TEACH's. directLevel54.test.ts holds them.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { W5_TEACH } from '../w5Kit.ts';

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
export const TUNE_54 = { ask: [3, 2, 4], five: [3, 2, 4, 5, 3, 2], ding: [3, 2], four: [3, 2, 4, 5], bell: [3, 2, 4, 3, 2], stair: [2, 3, 4, 5], home: [3, 4, 2, 1, 0], sing: [3, 2, 4], along: [3, 4, 2] } as const;
/** the whole song, the hardest place (Normal's numbers, by the cured bots on the phone's touch layer, the second jump and the leaf in hand): its
 *  two tunes, and the climb between them ([gap, width, how far up]) */
const SONG = { a0: 90, a: [150, 160], w1: 500, ledge: 96, up: 95, steps: [[108, 100, 142], [112, 110, 118]], b0: 90, b: [160, 160], w2: 510, end: 120, down: 210, dip: 120 };
/** a rung is this high (px): the leaves stand as the tune goes */
const RUNG = 26;
/** the furthest a bough stands over the road under it (px) */
export const APART = 215;
/** the home note's leaf under a web's lip (px): the first leaf is one easy hop up, and the far bark stands RISE over the lip, so a second jump and
 *  his own leaf held never carry him over a web whose leaves are shut (directLevel54.test.ts flies it): he has to learn the tune */
const HOME = 14, RISE = 85;
/** the lip the crux starts from */
const CRUX = 1200;
/** a liana's swing a bar of four, Easy its own (as the web's toys: webHarness.ts) */
const TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0, silent: true };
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
const ring = (x: number, floor: number): Row[] => [petal(x - 104, floor, 66), petal(x - 74, floor, 124), petal(x - 26, floor, 160), petal(x + 26, floor, 124), petal(x + 56, floor, 66)];
/** petals up a climb */
const up = (x: number, floor: number, ...ups: number[]): Row[] => ups.map((u) => petal(x, floor, u));

/** what the tests and the stills read: every place, by name */
export interface Marks54 { carving: Pt; lips: Record<string, Pt>; line: number; doorbell: number; again: number; third: number; secret: Pt; tower: { P: number; Q: number; R: number; R2: number; T: number }; bow: number; exit: Pt; flags: Pt[]; width: number }

export function build54(s: Setting): { layout: DirectLayout; marks: Marks54 } {
  const easy = s === 'easy';
  const beats: Beat[] = [];
  const m = { lips: {} } as Marks54;
  let x = 0;
  /** one stretch, `len` long, from where the last one ends; its things at offsets from its start */
  let led: Row[] = [];
  const beat = (name: string, len: number, make: (at: (dx: number) => number) => Partial<Beat>) => {
    const x0 = x; led = [];
    const b = make((dx) => x0 + dx);
    x = x0 + len;
    beats.push({ name, x0, x1: x, ...b, petals: [...(b.petals ?? []), ...led.map((q) => ({ ...q, floor: q.floor - Math.max(0, ...(b.floors ?? []).filter((z) => z.soft && q.x > z.x0 - 14 && q.x < z.x1 + 14 && z.y > q.floor - 60).map((z) => q.floor - z.y)) }))], hearts: [...(b.hearts ?? []), ...(easy ? (b.flags ?? []).map((q) => f(q.x + ([60, -60, 95, -95, 130].find((d) => !(b.petals ?? []).some((z) => Math.abs(z.x - q.x - d) < 66)) ?? 60), q.floor)) : [])] });
  };
  /** a tune's leaves: from `first` past the lip, `dx` from one to the next, over the home note's leaf at `home` */
  const leaves = (at: (dx: number) => number, first: number, dx: readonly number[], notes: readonly number[], home: number) => {
    let d = first;
    return notes.map((n, k) => ({ x: at((d += k ? dx[k - 1] : 0)), y: home - n * RUNG, n }));
  };
  const lip = (id: string, y: number) => { m.lips[id] = { x, y }; };

  /** Normal's real drop is Easy's soft bed, `deep` under the lip, with a vine back up to it */
  //   (`back`: whoever lands on a long bed SEES the way up: a row of petals from its far end, `back`, to the vine)
  const under = (at: (dx: number) => number, y: number, x0: number, x1: number, deep = 190, back = 0): Partial<Beat> => {
    if (easy && back) { let d = back - 150; for (; d > x0 + 110; d -= 155) led.push(petal(at(d), y + deep)); if (d + 155 > x0 + 170) led.push(petal(at(x0 + 24), y + deep, 80)); }
    return easy ? { floors: [moss(at(x0), at(x1), y + deep)], climbs: [{ x: at(x0 + 24), top: y, bottom: y + deep }] } : {};
  };

  // ── THE FIRST THIRD: everything met over a floor ──
  // 1 THE CARVING: read from the step over it (sideways its top letters are clear of the HUD there)
  beat('1 the carving', 780, (at) => {
    m.carving = { x: at(560), y: 1005 };
    return {
      floors: [ground(0, 430, 925), ground(430, 780, 1005)], carvings: [{ x: at(560), floor: 1005, warn: 'silk' }], flags: [f(at(700), 1005)],
      says: [{ x: at(200), text: LINES_54.tree, story: 'Pokey' }],
      petals: [petal(at(270), 925), petal(at(395), 925, 60), petal(at(690), 1005, 60)],
    };
  });
  lip('silk', 1005);
  beat('1b hands off the silk', 500, (at) => {
    m.line = at(350);
    return {
      floors: [moss(at(0), at(500), 1100)], lianas: [{ x: at(188), top: 575, bottom: 985 }], silkLines: [{ x: m.line, top: 575, bottom: 985 }],
      petals: [petal(at(312), 1005, 110), petal(at(388), 1005, 110), petal(at(350), 1005, 180)],
    };
  });
  beat('1c up the roots', 420, (at) => ({ floors: [ground(at(0), at(140), 1005), ground(at(140), at(270), 935), ground(at(270), at(420), 865)], flags: [f(at(345), 865)], petals: [petal(at(200), 935)] }));

  // 2 GREEN OR SHINY: a miss is a shallow moss road and a step out at its far end (the bed runs on under the step)
  lip('pair', 865);
  beat('2 green or shiny', 500, (at) => ({
    floors: [moss(at(0), at(500), 1035), ground(at(430), at(500), 950)], lianas: [{ x: at(188), top: 435, bottom: 845 }], silkLines: [{ x: at(350), top: 435, bottom: 845 }],
    petals: [petal(at(100), 865, 100), petal(at(270), 865, 110), petal(at(250), 1035)],
  }));
  // 2b THE FORK: the road itself dips and leads on under the bark; the bough over it ends at a green one. The shiny one hangs over the bough, nearer
  //    than the green: it only sets him down where he stood (in the gap itself it caught every short jump, and the way back up led to it again)
  beat('2b the fork', 460, (at) => ({
    floors: [ground(at(0), at(130), 865), moss(at(130), at(236), 1120), ground(at(236), at(460), 915), bough(at(236), at(620), 795)], climbs: [{ x: at(154), top: 865, bottom: 1120 }], flags: [f(at(60), 865)], shyOrchids: [f(at(345), 915)],
<<<<<<< HEAD
    // (the bell he brushed at the first silk: said here, where the voice is free. There the silk's and the soft's first lessons had its time, 0 plays of 8)
    says: [{ x: at(200), text: LINES_54.bell, story: 'Dot', on: 'bell' }],
=======
    // (the bell he brushed at the first silk: said here, past the gap, where the voice is free. There the silk's and the soft's first lessons had its
    //  time, 0 plays of 8)
    says: [{ x: at(250), text: LINES_54.bell, story: 'Dot', on: 'bell' }],
>>>>>>> 88d80496dd59e30cd42f8ec00318cedcddba80fa
    petals: [petal(at(180), 795)],
  }));
  lip('fork', 915);
  beat('2c the shiny one is nearer', 560, (at) => ({
    floors: [moss(at(0), at(560), 1000)], silkLines: [{ x: at(30), top: 300, bottom: 690 }], lianas: [{ x: at(348), top: 365, bottom: 775 }],
    petals: [petal(at(30), 795, 150), petal(at(200), 795, 110)],
    // (the web's own first-time line, laid just before the piece says it (520 px off) and by its thing's name: as the piece's tip it waited out
    //  Tips' two cards in 30 s and came webs later, or never)
    says: [{ x: at(385), text: W5_TEACH.pads, teach: true, thing: 'leafPad' }],
  }));

  // 3 THREE NOTES, over moss: the bark is a bough, the low road runs on under it to the web's moss, and a vine goes up to its lip
  beat('3 the bark', 360, (at) => ({
    floors: [bough(at(0), at(360), 795), ground(at(0), at(360), 1000)], flags: [f(at(120), 795)],
    petals: [petal(at(60), 795), petal(at(220), 795), petal(at(180), 1000), petal(at(300), 1000)],
  }));
  lip('three', 795);
  beat('3 three notes', 553, (at) => ({
    floors: [moss(at(0), at(553), 1000)], climbs: [{ x: at(24), top: 795, bottom: 1000 }], pads: [{ id: 'three', at: leaves(at, 110, [165, 170], TUNE_54.ask, 795 + HOME) }],
    // (no petal by the leaves he must WATCH: a petal's glow outshone the bud)
    petals: [petal(at(300), 1000)],
  }));
  beat('3b a bough over the road', 620, (at) => ({
    floors: [ground(at(0), at(200), 710), ground(at(200), at(620), 800), bough(at(180), at(440), 625)], flags: [f(at(100), 710), f(at(560), 800)],
    says: [{ x: at(10), text: LINES_54.treeDot, story: 'Dot' }], silkLines: [{ x: at(330), top: 100, bottom: 495 }],
    petals: [petal(at(260), 625), petal(at(330), 625, 150), petal(at(400), 625), petal(at(40), 710)],
  }));
  // 4 FOUR NOTES, the high one on top: over moss still, close under the leaves: a miss is one good jump from the song again, off a low bough in the
  //   moss, seen from anywhere in it
  lip('four', 800);
  beat('4 four notes', 640, (at) => ({
    floors: [moss(at(0), at(640), 905), bough(at(228), at(318), 850)], ...(easy ? { climbs: [{ x: at(616), top: 670, bottom: 905 }] } : {}), pads: [{ id: 'four', at: leaves(at, 66, [146, 150, 144], TUNE_54.four, 800 + HOME) }],
    petals: [petal(at(273), 850), petal(at(430), 905)],
    says: [{ x: at(20), text: LINES_54.admire, story: 'Pokey' }],
  }));

  // ── FROM HERE A FALL COSTS (Normal: nothing under it; Easy: a soft bed and a vine back) ──
  // 4b THE BROKEN BOUGH: three hops over the drop, the second down
  beat('4b the broken bark', 1200, (at) => {
    const u1 = under(at, 670, 180, 310, 95), u2 = under(at, 645, 430, 562, 165), u3 = under(at, 690, 790, 920, 165);
    return {
      floors: [ground(at(0), at(180), 670), ...(u1.floors ?? []), ground(at(310), at(430), 645), ...(u2.floors ?? []), ground(at(562), at(790), 690), ...(u3.floors ?? []), ground(at(920), at(1200), 690)],
      says: [{ x: at(150), text: LINES_54.admireDot, story: 'Dot' }, { x: at(1090), text: LINES_54.hum, story: 'Pokey', on: 'pads:three:crossed' }], // (he hums it as he stops to listen to the five; at the first web Dot's lesson has the card to itself. Each line stands
      // where the one before is read by the time he is 600 px past it: dotGuide.ts LATE drops it unsaid further on)
      flags: [f(at(100), 670), f(at(1120), 690)], shyOrchids: [f(at(700), 690)],
      petals: [...arc(at(245), 668, 75), petal(at(510), 655, 116), petal(at(640), 690), petal(at(855), 690, 112)],
    };
  });
  // 5 FIVE NOTES: the high D opens with the B; a bark post under the two, halfway
  lip('five', 690);
  beat('5 five notes', 600, (at) => {
    const u = under(at, 690, 0, 600);
    return {
      floors: [...(u.floors ?? []), ground(at(184), at(308), 815)], climbs: u.climbs, pads: [{ id: 'five', at: leaves(at, 66, [88, 88, 88, 88, 88], TUNE_54.five, 690 + HOME).map((q, k) => (k === 3 ? { ...q, with: true as const } : q)) }],
    };
  });
  // 5b TWO GREEN ONES, a perch between them long enough to land a flying swing on, all of it over the drop; from here the road goes down, into the dusk
  beat('5b two green ones', 1760, (at) => {
    const u = under(at, 605, 280, 1350);
    m.lips.two = { x: at(280), y: 605 };
    return {
      floors: [ground(at(0), at(280), 605), ...(u.floors ?? []), ground(at(605), at(970), 620), ground(at(1350), at(1760), 690)], climbs: [...(u.climbs ?? []), ...(easy ? [{ x: at(581), top: 620, bottom: 795 }] : [])],
      lianas: [{ x: at(430), top: 205, bottom: 585 }, { x: at(1122), top: 220, bottom: 600 }],
      flags: [f(at(60), 605), f(at(1600), 690)], petals: [petal(at(380), 605, 110), petal(at(600), 605, 110), petal(at(800), 620), petal(at(1060), 620, 110), petal(at(1260), 620, 110), petal(at(1450), 690), petal(at(1710), 690)],
    };
  });
  // 6 THE ECHO: the first tune the other way round
  lip('echo', 690);
  beat('6 the echo', 553, (at) => {
    const u = under(at, 690, 0, 553);
    return { floors: u.floors, climbs: u.climbs, pads: [{ id: 'echo', echo: 'three', at: leaves(at, 110, [170, 165], TUNE_54.ask, 690 + HOME).map(({ x: a, y }) => ({ x: a, y })) }] };
  });
  beat('6b one wide hop, down', 700, (at) => {
    const u = under(at, 605, 300, 448, 210);
    return { floors: [ground(at(0), at(300), 605), ...(u.floors ?? []), ground(at(448), at(700), 650)], climbs: u.climbs, flags: [f(at(150), 605), f(at(560), 650)], petals: [petal(at(374), 605, 116)] };
  });
  // 7 A SWING THAT LANDS ON A NOTE: two leaves, the doorbell's own ding dong
  lip('swing', 650);
  beat('7 a swing onto a note', 612, (at) => {
    const u = under(at, 650, 0, 612, 290);
    return { floors: u.floors, climbs: u.climbs, lianas: [{ x: at(150), top: 250, bottom: 630 }], pads: [{ id: 'swing', at: leaves(at, 415, [118], TUNE_54.ding, 740) }], petals: [petal(at(300), 650, 110), petal(at(570), 740, 90)] };
  });
  // 7b DOWN INTO THE DUSK (the first of two rests, 5 s): it gets quiet, and long enough that no flight off the steps reaches the near tree. Dot says hers on the way in, his lands on the pull
  beat('7b down into the dusk', 1350, (at) => {
    m.doorbell = at(1088);
    return {
      floors: [ground(at(0), at(160), 740), ground(at(160), at(270), 860), ground(at(270), at(380), 980), ground(at(380), at(490), 1095), ground(at(490), at(1350), CRUX)],
      flags: [f(at(80), 740), f(at(980), CRUX)], // (it hangs from the near tree's lowest bough: a line that went on up past the ledges caught him there and set him down at the foot again)
      silkLines: [{ id: 'doorbell', x: m.doorbell, top: CRUX - 330, bottom: CRUX - 105 }],
      says: [{ x: at(60), text: LINES_54.shut, story: 'Dot' }, { x: at(840), text: LINES_54.ring, story: 'Pokey', on: 'silk:doorbell' }],
      petals: [petal(at(215), 860), petal(at(325), 980), petal(at(435), 1095), petal(at(600), CRUX), petal(at(860), CRUX)],
    };
  });

  // 8 RING THE BELL, THE CRUX (the turn, and the whole song): three webs one over the other between two trees. Shut and silent, all of it.
  //   He rings: the tune, up to the right. Up the tree's ledges, a second line: he rings again: the tune comes back over his head, the other way
  //   round. Up the near tree, the last line, and the answer across the top, home. A flag before each crossing. (Steps on the trees' far side, never
  //   a vine at the web's side: at its top the way on was one step off into the drop, flown 12-22)
  lip('bell', CRUX);
  beat('8 ring the bell', 902, (at) => {
    const y = CRUX, P = y - RISE, Q = P - 190, R = Q - RISE, R2 = R - 250, T = R2 - 48, W = 602, H = -60, OFF = 564, u = under(at, y, 0, 902, 110, 902);
    m.again = at(W + 150);
    m.lips.back = { x: at(W), y: Q };
    m.lips.home = { x: at(H), y: R2 };
    m.tower = { P, Q, R, R2, T };
    return {
      floors: [...(u.floors ?? []), ...(easy ? [moss(at(228), at(318), y + 55)] : []), bough(at(W), at(902), P), bough(at(W), at(882), Q),
        bough(at(-420), at(0), R), { ...bough(at(-420), at(-290), R - 95), thin: 95 }, bough(at(-290), at(-217), R - 192), bough(at(-205), at(H), R2), bough(at(OFF + 176), at(1062), T)],
      climbs: [...(u.climbs ?? []), { x: at(858), top: Q, bottom: P }],
      lianas: [{ x: at(OFF), top: R2 - 400, bottom: R2 - 15 }], // (the home note leads onto a green one, never onto bark: the last web is the longest hold of breath)
      silkLines: [{ id: 'again', x: m.again, top: T + 30, bottom: Q - 125 }, { id: 'homebell', x: at(H - 80), top: R2 - 325, bottom: R2 - 125 }],
      pads: [
        { id: 'bell', ring: { line: 'doorbell' }, at: leaves(at, 66, [106, 114, 108, 110], TUNE_54.bell, y + HOME) },
        { id: 'back', echo: 'bell', ring: { line: 'again' }, at: leaves((dx) => at(W - dx), 66, [104, 122, 104, 108], TUNE_54.bell, Q + HOME).map(({ x: a, y: b }) => ({ x: a, y: b })) },
        { id: 'home', ring: { line: 'homebell' }, at: leaves(at, H + 66, [104, 126, 104, 106], TUNE_54.home, R2 + HOME) },
      ],
      flags: [f(at(W + 38), Q), f(at(H - 40), R2)],
      figures: [{ name: 'seamstress', x: at(700), floor: P, facing: 1, size: 124 }], // (her back to him, knitting: he creeps past)
      petals: [petal(at(-372), R - 95), petal(at(858), P, 110)],
    };
  });
  // 8b RING IT AGAIN: nobody needs it, and it is the brave way: a stair of leaves, over a drop, to a hidden bough no jump reaches, with a crown
  //    of petals and a heart (no stump there: Dot's word on it came over the song). Off its end he sees the last hop coming
  // (off the top of it all: the green one, the last ask of the crux, over the drop)
  lip('off', m.tower.T);
  beat('8a off the top', 485, (at) => {
    const y = m.tower.T, u = under(at, y, 0, 485, 50);
    return { floors: u.floors, climbs: u.climbs, lianas: [{ x: at(332), top: y - 415, bottom: y - 20 }], flags: [f(at(-60), y)], petals: [petal(at(250), y, 110), petal(at(440), y, 110)] };
  });
  beat('8b ring it again', 1390, (at) => {
    const y = m.tower.T + 15, b = 330, low = y + 75, top = low - APART;
    const u = under(at, low, b + 210, b + 370, 50);
    m.third = at(b - 130);
    m.lips.stair = { x: at(b), y };
    m.secret = { x: at(b + 620), y: top };
    return {
      floors: [ground(at(0), at(b), y), ground(at(b), at(b + 210), low - 45), ...(u.floors ?? []), ground(at(b + 370), at(b + 860), low), ground(at(b + 860), at(b + 1060), low + SONG.dip), bough(at(b + 500), at(b + 750), top)],
      silkLines: [{ id: 'third', x: m.third, top: y - 420, bottom: y - 105 }], pads: [{ id: 'stair', ring: { line: 'third' }, at: TUNE_54.stair.map((n, k) => ({ x: at(b + 66 + k * 122), y: y - 40 - k * 46, n })) }],
      flags: [f(at(150), y), f(at(b + 1005), low + SONG.dip)], hearts: [f(at(b + 712), top)],
      petals: [...ring(m.secret.x, top), petal(at(1080), low)],
    };
  });

  // 8c THE WHOLE SONG, the hardest place (the lead, 12-22): the first tune he learned and the start of its answer, over one drop, with a climb
  //    between them: a narrow ledge with a flag, then two high steps over nothing. He hears each tune from bark before he walks it
  //    (one step down to it first: the second tune would hang behind the plaque on an upright phone)
  const songY = m.tower.T + 90 + SONG.dip;
  lip('sing', songY);
  // (the climb between them: each step its gap, its width and how far up, over nothing)
  const climbW = SONG.steps.reduce((a, [g, w]) => a + g + w, 0), climbUp = SONG.steps.reduce((a, [, , up]) => a + up, 0);
  const songW = SONG.w1 + SONG.ledge + climbW + SONG.w2 + SONG.end, songTop = songY - 2 * SONG.up - climbUp;
  beat('8c the whole song', songW, (at) => {
    const y = songY, steps: Floor[] = [bough(at(SONG.w1), at(SONG.w1 + SONG.ledge), y - SONG.up)];
    for (const [g, w, up] of SONG.steps) { const p = steps[steps.length - 1]; steps.push(bough(p.x1 + g, p.x1 + g + w, p.y - up)); }
    const last = steps[steps.length - 1], x3 = SONG.w1 + SONG.ledge + climbW;
    m.lips.along = { x: last.x1, y: last.y };
    // (Easy: a shallow bed under each tune, a vine at its near lip, and a soft stair for the climb, each step run on under the next)
    //  (the second bed leads on by itself, over one soft dip, to the quiet bark: Easy's child who falls here walks home)
    const u = under(at, y, 0, SONG.w1 + SONG.ledge + SONG.steps[0][0] + SONG.steps[0][1], 110, SONG.w1 + SONG.ledge + 30), v = under(at, last.y, x3 - SONG.steps[SONG.steps.length - 1][1], x3 + SONG.w2, 110), dip = under(at, last.y + 110, x3 + SONG.w2, songW, 170);
    const stair: Floor[] = easy ? steps.slice(1).map((q, i) => moss(steps[i].x1, q.x1, Math.round((steps[i].y + q.y) / 2))) : [];
    return {
      floors: [...(u.floors ?? []), ...(v.floors ?? []), ...(dip.floors ?? []), ...stair, ...steps, bough(at(x3 + SONG.w2), at(songW), songTop)], climbs: [...(u.climbs ?? []), ...(v.climbs ?? []), ...(dip.climbs ?? [])],
      pads: [{ id: 'sing', at: leaves(at, SONG.a0, SONG.a, TUNE_54.sing, y + HOME) }, { id: 'along', at: leaves(at, x3 + SONG.b0, SONG.b, TUNE_54.along, last.y + HOME) }],
      flags: [f(at(SONG.w1 + 22), y - SONG.up)],
<<<<<<< HEAD
=======
      // (one on the first high step and one on the far bough: the way he should go, and no bare run over 2,080 px)
      petals: [petal((steps[1].x0 + steps[1].x1) / 2, steps[1].y), petal(at(x3 + SONG.w2 + SONG.end / 2), songTop)],
>>>>>>> 88d80496dd59e30cd42f8ec00318cedcddba80fa
    };
  });

  // 9 QUIET BARK (the second rest): nothing at all but the spider; a vine up and out
  beat('9 quiet bark', 880, (at) => {
    const y = songTop + SONG.down, top = y - 200;
    m.bow = at(440);
    m.exit = { x: at(770), y: top };
    return {
      floors: [ground(at(0), at(640), y), ground(at(640), at(880), top)], bow: { x: m.bow, floor: y }, climbs: [{ x: at(616), top, bottom: y }],
      flags: [f(at(150), y)], says: [{ x: at(200), text: LINES_54.end, story: 'Dot', on: 'bow' }, { x: at(490), text: LINES_54.endPokey, story: 'Pokey', on: 'bow' }],
      petals: [...up(at(616), y, 130), petal(at(710), top)],
    };
  });

  m.width = x;
  m.flags = beats.flatMap((b) => b.flags ?? []).map((q) => ({ x: q.x, y: q.floor })).sort((a, b) => a.x - b.x);
  return { layout: { width: x, height: 1750, spawn: f(160, 925), exit: f(m.exit.x, m.exit.y), tempo: TEMPO, light: [{ x: 0, mood: 'gold' }, { x: m.doorbell - 60, mood: 'dusk' }], beats }, marks: m };
}
const N = build54('normal'), E = build54('easy');
export const MARKS_54: Record<Setting, Marks54> = { normal: N.marks, easy: E.marks };
export const LEVEL_54: DirectLevel = { id: '5-4', layouts: [{ normal: N.layout, easy: E.layout }] };
