/**
 * 3-4 "The Humming Glowworms": the whole level, hand-made (the board's recommendation, reference/design/v2/3-4.md section 6, Matt's pick
 * 12-04; the lead's GO 3:38 PM 12-09 with its two rulings, below). One idea: STAND STILL AND LISTEN, THEN CREEP ALONG TO THE HUM. The
 * glowworm threads play the tune (humTune.ts: PLAYED, never named); each listening ledge shows its phrase low to high while he stands still,
 * and his steady creep plays it back, one hum a step. Height follows the tune: UP three times (phrase 2's climb, and two climbs after
 * phrase 4), DOWN once at the end (the fall home, in front of the grotto); every water stretch on the grotto floor (the lead's ruling B,
 * 4:07 PM: the stage has one water line, so a pool on a higher floor reads as a black pit upright), with one short step down to it
 * before phrase 3.
 *
 * This file IS the level: every floor, root, thread, cap, drip, liana, ledge, flag, heart and line stands where it is written here, the
 * same on every play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own FROZEN pieces (the hum
 * thread and its phrases: thread.ts, phrase.ts, pieces/threadPiece.ts; the bar's rows: barRows.ts; the phrase check: phraseCheck.ts; the
 * grotto: backdrop.ts). The numbers are the toys' (threadFixtureStage.ts HUM_TOY / HUM_TEMPO, direct/barHarness.ts BAR), flown and
 * bot-proven on both settings.
 *
 * THE LEAD'S RULINGS (3:38 PM 12-09), from the checks as they stand (phraseCheck.ts: no liana or cap row inside a phrase's reach, and a
 * shipped stage names no put-back; levels.test.ts: a flag under every 2,300 px):
 *  1. each liana chain sits PAST its phrase's reach, swinging the stage bar (grab on ONE, let go on three); phrase 3's walked notes on
 *     beats 0 and 2 teach that count first; phrase 4 is a walked count, a rest and a climb (the check judges no way from a root to a
 *     climb, so phrase 4 has no creep), and its swing comes after its reach, over floor. ONE chain over water in the stage;
 *  2. a PLAIN flag (not a ledge) only where a cap or liana stretch needs one; every other flag is a listening ledge.
 *
 * The words are Matt's (LINES_34; his answer "A", 3:33 PM 12-09), verbatim; directLevel34.test.ts holds them.
 */
import type { Beat, DirectLayout, DirectLevel, Setting } from './lay.ts';
import { HUM_TEMPO } from '../threadFixtureStage.ts';
import { tempoBeat } from '../tempo.ts';
import { ROOT_SPEED, ROPE_OVERLAP } from '../rope.ts';
import { STAND_SHORT } from '../phraseCheck.ts';
import type { ClockDef } from '../stageKit.types.ts';
import type { TempoSpec } from '../tempo.ts';

/** Matt's words for 3-4, verbatim (the lead's set, Matt's answer "A", 3:33 PM 12-09) */
export const LINES_34 = {
  /** Dot, at the first thread (beat 1) */
  bump: 'Ooh. They hum when you bump them.',
  /** Dot, at the first listening ledge (beat 2) */
  listen: "Stand still. They'll show you the tune.",
  /** Dot, at the first lit caps (beat 4) */
  caps: "Lit ones hold. Dim ones don't.",
  /** Dot, at the first drips (beat 6) */
  drips: 'Drips! Wait for the plop, then go.',
  /** Pokey, on the top ledge (before the fall home) */
  top: 'They were humming it the whole time.',
  /** at the exit: Pokey, then Dot */
  hurry: "I didn't hurry once.",
  them: 'That was YOU? I thought it was them.',
} as const;

/** the stage's tempo: the hum toy's (a bar of three on the liana's bar: 0.95 s a beat on Normal, 1.1 s on Easy) */
export const TEMPO_34: TempoSpec = { ...HUM_TEMPO };
const beatOf = (s: Setting): number => tempoBeat(TEMPO_34, s === 'easy');
/** a stage clock in whole beats of the bar (Normal's; Easy stretches it by the tempo's own stretch) */
const onBar = (id: string, beats: Array<[ClockDef['phases'][number]['name'], number]>): ClockDef =>
  ({ id, phases: beats.map(([name, n]) => ({ name, seconds: n * beatOf('normal') })) as unknown as ClockDef['phases'], offset: 0, easyStretch: TEMPO_34.easyStretch });
/** the drips' beat: two bars, two beats still, two of swell (1.9 s: over POD.tellMin), two of fall and plop */
export const DRIP_CLOCK = onBar('drip34', [['off', 2], ['warn', 2], ['on', 2]]);
/** the caps' beat: two bars, lit four beats, a shiver of one, dark one */
export const CAP_CLOCK = onBar('cap34', [['off', 4], ['warn', 1], ['on', 1]]);
/** the water row's caps keep the same beat on a clock of their own (a row's safe spell is measured across its own caps) */
export const CAP_CLOCK_2 = { ...onBar('cap34b', [['off', 4], ['warn', 1], ['on', 1]]) };

/** heights (y of a floor's top; the lead's ruling B, 4:07 PM: every water stretch on the grotto floor, the ups only between them): the
 *  grotto floor (every pool, the caps and the chain), the drips' shelf (phrase 2's climb, UP 1; and phrase 4's, UP 2), the top line (UP 3);
 *  the world. One short step down to the water floor before phrase 3, the lead's allowance; then down once, the fall home */
export const Y = { L0: 2700, L1: 2410, L2: 2120, height: 2900 } as const;
/** a root's height over its floor on each setting (the hum toy's: a held jump catches it on Normal, a tap on Easy) */
const ROOT_UP = { normal: 190, easy: 170 } as const;
/** phrase 4's root on both settings: Easy's height, the one a tap catches. He comes to its lip at a walk's full pace off the count (the
 *  creeps before start from a stand on their ledge), and the kid's tap missed Normal's 190 there three times running (castBots kid normal
 *  seeds 8 and 27, traced: reference/qa-reports/DIRECT-34/probes/trace34.ts) */
const ROOT4_UP = ROOT_UP.easy;
/** a cap row (barHarness BAR.caps): width, water between, how far under the bank */
const CAPS = { w: 130, gap: 70, drop: 34 } as const;
/** the liana's proven placement (barHarness BAR.liana) */
const LIANA = { out: 165, len: 410, beyond: 285 } as const;

/** where the level's pieces stand (x), shared by both settings (the notes that are laid by the beat are laid per setting, below) */
export const X = {
  spawn: 150,
  /** beat 1: the lone threads (touched, crept past, too high) */
  lone: [560, 860, 1150],
  /** beat 2: the first listening ledge */
  /** (120 px wide, the least a ledge may be: standing anywhere on its middle he sees its first thread, upright; the lead's UPRIGHT FRAMING
   *  ruling 12-09) */
  creep: [1580, 1700],
  /** the creep's root's near end, the pool's near edge */
  root0: 1656,
  /** beat 4 (the lead's ruling 2: plain flags where the cap stretch needs them, levels.test's 2,300 px): the flag on the quiet floor past
   *  phrase 1's reach, Dot's line, the moss dip (two caps), the flag between the rows, the water (three caps) */
  quietFlag: 3700, capsSay: 5250, dip: 5400, capsFlag: 5900, water: 6200,
  /** beat 5 (the lead's ruling on length, 3:47 PM: the level's own beats): the second creep's ledge, its root's near end and its pool; then
   *  the climb's ledge and its wall */
  creep2: [7680, 7800], root2: 7756, pool2: [7800, 9000],
  climb: [9300, 9690], wall: 9700,
  /** beat 6: the taught drip (on dry rock), the lip drip; beat 7: the breather's step down to the water floor (two steps) */
  drip1: 10200, drip2: 10900, down: [11150, 11250],
  /** beat 7 / 8: the breather's ledge (phrase 3's) */
  swing: [11300, 11600],
  /** past phrase 3's reach: the plain flag for the pool and the chain, the still pool crossed on a root under lone humming threads (the
   *  band vamps), the one liana chain over water (its two near edges) and the plain flag between them */
  chainFlag: 13400, still: [13500, 14600], edges: [14700, 15400], chainFlag2: 15250,
  /** beat 9: the together ledge; its creep's pool (soft, back on the ledge) and root's near end; the climb's wall (UP 3) and the flag on
   *  the far bank before it */
  together: [15900, 16200], pool4: [16450, 18000], root4: 16406, wall2: 18400, floorFlag: 18300,
  /** UP 3: the climb from the drips' shelf to the top line */
  wall3: 19000,
  /** the swing after phrase 4's reach, over a moss hollow: its near edge */
  floorEdge: 19850,
  /** beat 10: the top ledge, the drop, the grotto, the shrine */
  home: [20350, 20650], drop: 20650, grotto: 20950,
  /** the ending's lines, each about 1,500 px after the one before (the lead, 8:41 PM 12-10, found on the page: Dot's guide shows a card
   *  about 5.6 s after the last, and he comes down the fall home at about 245 px/s, so about 1,370 px a card; laid closer, a line still
   *  queued at the shrine is lost): Pokey's on the top ledge (home[0] + 40), his second on the grotto floor, Dot's last; the shrine 1,150
   *  px after hers (3-5's pair, which shows whole). A plain flag on the grotto floor between them: the shrine is under 2,000 px past the
   *  last flag (levels.test) */
  hurry: 21900, endFlag: 22600, them: 23400, exit: 24550,
  width: 25000,
} as const;

/** a creep's first note stands this far past its ledge's lip on both settings (px): Normal's count-in of three beats of his creep from the
 *  root's near end (44 px short of the lip), so upright, from the ledge, the first thread is on screen (the lead's UPRIGHT FRAMING ruling:
 *  the upright view shows about 290 px ahead of where he stands, measured, shoot34.mjs); on Easy it is the same place, so its count-in
 *  is shorter in beats but longer in time (phraseCheck: every note on its beat at full pace, both settings) */
export const FIRST_NOTE = 198;
/** a creep's notes (x) from its ledge's lip: the first on its first beat, each next a beat of his creep further per beat */
const creepFrom = (lip: number, beats: readonly number[], s: Setting): number[] => beats.map((b) => lip + FIRST_NOTE + (b - beats[0]) * ROOT_SPEED * beatOf(s));
/** the creep's notes on a setting (x): beats 3, 4, 5 (three rising notes), then a rest, then the held note on 7 */
export const CREEP_BEATS = [3, 4, 5, 7] as const;
export const creepNotes = (s: Setting): number[] => creepFrom(X.creep[1], CREEP_BEATS, s);
/** the creep's pool on a setting: from the ledge's lip to a standing reach past the last note (phraseCheck 0b) and some */
export const creepPool = (s: Setting): [number, number] => [X.creep[1], Math.max(3500, Math.round(creepNotes(s).at(-1)! + STAND_SHORT + 40))];
/** phrase 4's creep notes on a setting (x): beats 7 and 8, the first four beats of his creep from the root's near end (the count-in he
 *  catches it in after the count's note on 2 and the rest on 3) */
export const TOGETHER_CREEP = [7, 8] as const;
/** the second creep's notes on a setting (x): beats 4 to 7, a rising answer */
export const CREEP2_BEATS = [3, 4, 5, 6] as const;
export const creep2Notes = (s: Setting): number[] => creepFrom(X.creep2[1], CREEP2_BEATS, s);
export const togetherNotes = (s: Setting): number[] => TOGETHER_CREEP.map((b) => X.root4 + (b - 3) * ROOT_SPEED * beatOf(s));

/** phrase 3 and phrase 4's walked count: a note on beat 0 at the ledge's lip, one on beat 2 two beats of his creep on */
const countNotes = (lip: number, s: Setting): number[] => [lip + 8, lip + 8 + 2 * ROOT_SPEED * beatOf(s)];

function humming(s: Setting): DirectLayout {
  const { L0, L1, L2 } = Y;
  const rootY = L0 - ROOT_UP[s];
  const notes = creepNotes(s), pool = creepPool(s);
  const hum = (phrase: string, beat: number) => ({ note: { phrase, beat } });
  /** a thread that hangs to the floor at y (walked: his body meets it as he passes) */
  const walked = (x: number, y: number, phrase: string, beat: number) => ({ x, top: y - 250, bottom: y - 60, look: 'dark' as const, ...hum(phrase, beat) });
  const capRow = (x0: number, y: number, n: number, clock: string) => Array.from({ length: n }, (_, i) => ({ x: x0 + CAPS.gap + i * (CAPS.w + CAPS.gap), y: y + CAPS.drop, w: CAPS.w, clock }));
  const capsEnd = (x0: number, n: number) => x0 + CAPS.gap + n * CAPS.w + n * CAPS.gap;
  const dipEnd = capsEnd(X.dip, 2), waterEnd = capsEnd(X.water, 3);
  const far = (edge: number) => edge + LIANA.out + LIANA.beyond;
  const lianaAt = (edge: number, y: number) => ({ x: edge + LIANA.out, top: y - LIANA.len, bottom: y });
  const [e1, e2] = X.edges;
  const fe = X.floorEdge;
  const count3 = countNotes(X.swing[1], s), count4 = countNotes(X.together[1], s);
  const beats: Beat[] = [
    {
      name: '1 the hum', x0: 0, x1: 1400,
      floors: [{ x0: 0, x1: X.creep[1], y: L0, style: 'moss_stone' }],
      dark: [{ x0: 0, x1: 1400, floor: L0, glows: [{ x: 300, y: L0 - 110, awake: true }, { x: 1300, y: L0 - 110, awake: true }] }],
      threads: [
        { x: X.lone[0], top: L0 - 250, bottom: L0 - 60, look: 'dark', note: {} },
        { x: X.lone[1], top: L0 - 290, bottom: L0 - 130, look: 'dark', note: {} },
        { x: X.lone[2], top: L0 - 330, bottom: L0 - 200, look: 'dark', note: {} },
      ],
      says: [{ x: X.lone[0] - 80, text: LINES_34.bump, teach: true }],
      petals: [{ x: 700, floor: L0, n: 2 }],
    },
    {
      name: '2 the first listening ledge', x0: 1400, x1: 1700,
      ledges: [{ id: 'creep', x0: X.creep[0], x1: X.creep[1], floor: L0, bars: 3 }],
      flags: [{ x: X.creep[0] + 60, floor: L0 }],
      says: [{ x: X.creep[0] + 20, text: LINES_34.listen, teach: true }],
    },
    {
      name: '3 phrase 1, the creep', x0: 1700, x1: 5200,
      floors: [{ x0: pool[1], x1: X.dip, y: L0, style: 'moss_stone' }],
      roots: [{ x0: X.root0, x1: pool[1] + ROPE_OVERLAP, floor: L0, up: ROOT_UP[s], required: true, petals: 3 }],
      softWater: [{ x0: pool[0], x1: pool[1], back: { x: X.creep[1] - 60, floor: L0 } }],
      // (three rising notes: each tail a little higher; the held note last, after a rest beat)
      threads: notes.map((x, i) => ({ x, top: rootY - 30, bottom: rootY + 112 - i * 6, look: 'dark' as const, ...hum('creep', CREEP_BEATS[i]) })),
      flags: [{ x: X.quietFlag, floor: L0 }],
      dark: [{ x0: 1700, x1: 5200, floor: L0, glows: [{ x: 2600, y: L0 - 110, awake: true }, { x: 3800, y: L0 - 110, awake: true }, { x: 5000, y: L0 - 110, awake: true }], shine: [{ x: (pool[0] + pool[1]) / 2, y: L0 + 30, r: 160 }] }],
      petals: [{ x: 3900, floor: L0, n: 2 }, { x: 4600, floor: L0, n: 2 }],
    },
    {
      name: '4 lit caps', x0: 5200, x1: 7400,
      says: [{ x: X.capsSay, text: LINES_34.caps, teach: true }],
      // (taught over a moss dip: a cap gone dark is a short drop onto soft moss (its floor 60 px under the bank, over the water's line by 10 px:
      //  under it he would be in the water, engine.ts: his feet 20 px under the surface), and a step back out; then over water)
      floors: [
        { x0: X.dip, x1: dipEnd, y: L0 + 60, style: 'moss_stone' },
        { x0: dipEnd, x1: X.water, y: L0, style: 'moss_stone' },
        { x0: waterEnd, x1: X.pool2[0], y: L0, style: 'moss_stone' },
      ],
      caps: [...capRow(X.dip, L0, 2, CAP_CLOCK.id), ...capRow(X.water, L0, 3, CAP_CLOCK_2.id)],
      softWater: [{ x0: X.water, x1: waterEnd, back: { x: X.water - 120, floor: L0 } }],
      flags: [{ x: X.capsFlag, floor: L0 }],
      // (petals on the bank between the cap rows and on the floor after them, never on a cap: the game's rule, at most 2 screens without one)
      petals: [{ x: dipEnd + 180, floor: L0, n: 1 }, { x: waterEnd + 300, floor: L0, n: 2 }],
      dark: [{ x0: 5200, x1: 7400, floor: L0, glows: [{ x: 5500, y: L0 - 120, awake: true }, { x: 6400, y: L0 - 120, awake: true }, { x: 7250, y: L0 - 120, awake: true }], shine: [{ x: (X.water + waterEnd) / 2, y: L0 + 30, r: 200 }] }],
    },
    {
      name: '5 the second creep, then the climb', x0: 7400, x1: 9800,
      // (the second creep: its own ledge and its own score, a rising answer of four on a root over a soft pool, back on its ledge)
      ledges: [{ id: 'answer', x0: X.creep2[0], x1: X.creep2[1], floor: L0, bars: 3 }, { id: 'climb', x0: X.climb[0], x1: X.climb[1], floor: L0, bars: 2 }],
      flags: [{ x: X.creep2[0] + 60, floor: L0 }, { x: X.climb[0] + 60, floor: L0 }],
      roots: [{ x0: X.root2, x1: X.pool2[1] + ROPE_OVERLAP, floor: L0, up: ROOT_UP[s], required: true, petals: 3 }],
      softWater: [{ x0: X.pool2[0], x1: X.pool2[1], back: { x: X.creep2[1] - 60, floor: L0 } }],
      // (a knotted thread climbed straight up, UP 1: the grab on ONE, knots on 1 and 2, the rest knot held through 3, the top knot on 4)
      threads: [
        ...creep2Notes(s).map((x, i) => ({ x, top: L0 - ROOT_UP[s] - 30, bottom: L0 - ROOT_UP[s] + 112 - i * 6, look: 'dark' as const, ...hum('answer', CREEP2_BEATS[i]) })),
        { x: X.wall - 26, top: L1, bottom: L0, look: 'dark', knots: 3, knotGap: 62, climb: true, note: { phrase: 'climb', beat: 0, knotBeats: [1, 2, 4] } },
      ],
      floors: [{ x0: X.pool2[1], x1: X.wall, y: L0, style: 'moss_stone' }, { x0: X.wall, x1: X.down[0], y: L1, style: 'moss_stone' }],
      dark: [{ x0: 7400, x1: 9800, floor: L0, glows: [{ x: 7600, y: L0 - 110, awake: true }, { x: 8500, y: L0 - 110, awake: true }, { x: 9400, y: L0 - 110, awake: true }, { x: 9750, y: L1 - 110, awake: true }], shine: [{ x: (X.pool2[0] + X.pool2[1]) / 2, y: L0 + 30, r: 300 }] }],
      petals: [{ x: 9100, floor: L0, n: 1 }],
    },
    {
      name: '6 drips', x0: 9800, x1: 11200,
      says: [{ x: X.drip1 - 260, text: LINES_34.drips, teach: true }],
      // (under a roof: a thin stone shelf over each drip, so the stalactite's cut top meets stone. The first is taught on dry rock: it only
      //  knocks; the second hangs from a lip he holds under)
      floors: [
        { x0: X.drip1 - 120, x1: X.drip1 + 120, y: L1 - 400, thin: 40, style: 'moss_stone' },
        { x0: X.drip2 - 260, x1: X.drip2 + 60, y: L1 - 300, thin: 40, style: 'moss_stone' },
      ],
      drips: [
        { x: X.drip1, top: L1 - 360, land: L1, clock: DRIP_CLOCK.id, cost: 'knock' },
        { x: X.drip2, top: L1 - 260, land: L1, clock: DRIP_CLOCK.id, shift: 3 * beatOf('normal'), cost: s === 'easy' ? 'knock' : 'heart' },
      ],
      // (a glowworm awake over each drip's column, so its swell and its fall are seen in the dark: a tell he can read)
      dark: [{ x0: 9800, x1: 11200, floor: L1, glows: [{ x: 9900, y: L1 - 120, awake: true }, { x: X.drip1, y: L1 - 200, awake: true }, { x: X.drip2, y: L1 - 200, awake: true }] }],
      petals: [{ x: 10500, floor: L1, n: 1 }],
    },
    {
      name: '7 breather', x0: 11200, x1: 11300,
      hearts: [{ x: 11100, floor: L1 }],
      // (a still pool of glow on the floor, the band vamps; then two short steps down to the water floor)
      floors: [{ x0: X.down[0], x1: X.down[1], y: (L0 + L1) / 2, style: 'moss_stone' }, { x0: X.down[1], x1: X.still[0], y: L0, style: 'moss_stone' }],
      dark: [{ x0: 11200, x1: 11300, floor: L0, shine: [{ x: 11250, y: L0 - 100, r: 160 }] }],
    },
    {
      name: '8 phrase 3, swing time', x0: 11300, x1: 15850,
      ledges: [{ id: 'swing', x0: X.swing[0], x1: X.swing[1], floor: L0, bars: 1 }],
      flags: [{ x: X.swing[0] + 60, floor: L0 }, { x: X.chainFlag, floor: L0 }, { x: X.chainFlag2, floor: L0 }],
      // (the still pool: a long creep on a root under lone threads that hum as he passes, nothing to play on a beat)
      // (petals along the still pool's root, where his paws pass, and on the floor he lands on between the two lianas: the game's rule,
      //  at most 2 screens without a petal, petals.test.ts)
      roots: [{ x0: X.still[0] - ROPE_OVERLAP, x1: X.still[1] + ROPE_OVERLAP, floor: L0, up: ROOT_UP[s], required: true, petals: 3 }],
      threads: [
        ...count3.map((x, i) => walked(x, L0, 'swing', i * 2)),
        ...[0, 1, 2].map((i) => ({ x: X.still[0] + 250 + i * 300, top: L0 - ROOT_UP[s] - 30, bottom: L0 - ROOT_UP[s] + 112, look: 'lit' as const, note: {} })),
      ],
      floors: [{ x0: X.still[1], x1: X.edges[0], y: L0, style: 'moss_stone' }, { x0: far(e1), x1: e2, y: L0, style: 'moss_stone' }],
      lianas: [lianaAt(e1, L0), lianaAt(e2, L0)],
      softWater: [{ x0: X.still[0], x1: X.still[1], back: { x: X.still[0] - 120, floor: L0 } }, { x0: e1, x1: far(e1), back: { x: e1 - 120, floor: L0 } }, { x0: e2, x1: far(e2), back: { x: e2 - 120, floor: L0 } }],
      dark: [{ x0: 11300, x1: 15850, floor: L0, glows: [{ x: 11450, y: L0 - 120, awake: true }, { x: 12800, y: L0 - 120, awake: true }, { x: 14200, y: L0 - 140, awake: true }, { x: e1 + LIANA.out, y: L0 - 300, awake: true }, { x: e2 + LIANA.out, y: L0 - 300, awake: true }], shine: [{ x: (X.still[0] + X.still[1]) / 2, y: L0 + 30, r: 300 }, { x: (e1 + far(e1)) / 2, y: L0 + 30, r: 180 }, { x: (e2 + far(e2)) / 2, y: L0 + 30, r: 180 }] }],
      petals: [{ x: 12400, floor: L0, n: 3 }, { x: (far(e1) + e2) / 2, floor: L0, n: 1 }],
    },
    {
      name: '9 phrase 4, together', x0: 15850, x1: 20300,
      ledges: [{ id: 'together', x0: X.together[0], x1: X.together[1], floor: L0, bars: 3 }],
      flags: [{ x: X.together[1] - 60, floor: L0 }, { x: X.floorFlag, floor: L0 }],
      // (the walked count on 0 and 2, a rest on 3, then the creep: notes on 7 and 8 under a root over a soft pool (back on this ledge);
      //  the climbs come after (the check judges no way from a root to a climb, so they are not its notes): UP 2 to the drips' shelf, UP 3 to
      //  the top line)
      threads: [
        ...count4.map((x, i) => walked(x, L0, 'together', i * 2)),
        ...togetherNotes(s).map((x, i) => ({ x, top: L0 - ROOT4_UP - 30, bottom: L0 - ROOT4_UP + 112 - i * 6, look: 'dark' as const, ...hum('together', TOGETHER_CREEP[i]) })),
        { x: X.wall2 - 26, top: L1, bottom: L0, look: 'lit', knots: 3, climb: true },
        { x: X.wall3 - 26, top: L2, bottom: L1, look: 'lit', knots: 3, climb: true },
      ],
      // (petals along phrase 4's root, where his paws pass, and one on the floor before its ledge)
      roots: [{ x0: X.root4, x1: X.pool4[1] + ROPE_OVERLAP, floor: L0, up: ROOT4_UP, required: true, petals: 3 }],
      softWater: [{ x0: X.pool4[0], x1: X.pool4[1], back: { x: X.together[1] - 60, floor: L0 } }],
      floors: [
        { x0: far(e2), x1: X.pool4[0], y: L0, style: 'moss_stone' }, { x0: X.pool4[1], x1: X.wall2, y: L0, style: 'moss_stone' },
        { x0: X.wall2, x1: X.wall3, y: L1, style: 'moss_stone' }, { x0: X.wall3, x1: fe, y: L2, style: 'moss_stone' },
        { x0: fe, x1: far(fe), y: L2 + 90, style: 'moss_stone' }, { x0: far(fe), x1: X.drop, y: L2, style: 'moss_stone' },
        // (the Normal drips' roofs: a thin stone shelf over each, the stalactite's cut top meeting stone)
        ...(s === 'normal' ? [{ x0: 19220, x1: 19380, y: L2 - 340, thin: 40, style: 'moss_stone' as const }, { x0: 19520, x1: 19680, y: L2 - 340, thin: 40, style: 'moss_stone' as const }] : []),
      ],
      // (the swing after its reach, over FLOOR: a moss hollow under it, so a missed catch is a step down and a climb back out)
      lianas: [lianaAt(fe, L2)],
      // (drips in two lanes on Normal only, on the top line, each under its roof)
      ...(s === 'normal' ? { drips: [{ x: 19300, top: L2 - 300, land: L2, clock: DRIP_CLOCK.id, cost: 'heart' as const }, { x: 19600, top: L2 - 300, land: L2, clock: DRIP_CLOCK.id, shift: 3 * beatOf('normal'), cost: 'heart' as const }] } : {}),
      dark: [
        { x0: 15850, x1: 18400, floor: L0, glows: [{ x: 16000, y: L0 - 120, awake: true }, { x: 17300, y: L0 - 120, awake: true }], shine: [{ x: (X.pool4[0] + X.pool4[1]) / 2, y: L0 + 30, r: 400 }] },
        { x0: 18400, x1: 19000, floor: L1, glows: [{ x: 18700, y: L1 - 120, awake: true }] },
        { x0: 19000, x1: 20300, floor: L2, glows: [{ x: 19100, y: L2 - 120, awake: true }, { x: 19450, y: L2 - 200, awake: true }, { x: fe + LIANA.out, y: L2 - 300, awake: true }], shine: [{ x: fe + 225, y: L2 + 60, r: 240 }] },
      ],
      petals: [{ x: (far(e2) + X.together[0]) / 2, floor: L0, n: 1 }, { x: 18200, floor: L0, n: 1 }, { x: 18600, floor: L1, n: 2 }, { x: 19100, floor: L2, n: 1 }],
    },
    {
      name: '10 the fall home', x0: 20300, x1: X.width,
      ledges: [{ id: 'home', x0: X.home[0], x1: X.home[1], floor: L2, bars: 1 }],
      flags: [{ x: X.home[0] + 60, floor: L2 }, { x: X.endFlag, floor: L0 }],
      says: [
        { x: X.home[0] + 40, text: LINES_34.top, story: 'Pokey' },
        { x: X.hurry, text: LINES_34.hurry, story: 'Pokey' },
        { x: X.them, text: LINES_34.them, story: 'Dot' },
      ],
      // (the downbeat at the lip, then off the end, down the cascade in front of the grotto onto the floor)
      threads: [
        walked(X.home[1] - 40, L2, 'home', 0),
        // (the cascade: four lit threads down the shaft, the lowest ending well over the floor)
        ...[0, 1, 2, 3].map((i) => ({ x: X.drop + 90 + i * 110, top: L2 + 40 + i * 90, bottom: L2 + 200 + i * 90, look: 'lit' as const, note: {} })),
        // (a lit thread high just behind each line on the grotto floor: Dot waits in the light he is in, dotLight.ts, so she is on screen
        //  for her line; too high to touch)
        ...[X.hurry - 110, X.them - 110].map((x) => ({ x, top: L0 - 330, bottom: L0 - 200, look: 'lit' as const, note: {} })),
      ],
      floors: [{ x0: X.drop, x1: X.width, y: L0, style: 'moss_stone' }],
      backdrops: [{ kind: 'grotto', x: X.grotto, floor: L0 }],
      // (a petal on the top line before the ledge, never on it; then the way to the shrine)
      petals: [{ x: X.home[0] - 30, floor: L2, n: 1 }, { x: 21300, floor: L0, n: 2 }, { x: 22100, floor: L0, n: 2 }, { x: 22900, floor: L0, n: 2 }, { x: 23700, floor: L0, n: 2 }],
    },
  ];
  // (Easy: a heart by every flag that has none within reach already, the game's rule)
  if (s === 'easy') for (const b of beats) for (const f of b.flags ?? []) if (!(b.hearts ?? []).some((h) => Math.abs(h.x - f.x) < 260)) (b.hearts ??= []).push({ x: f.x + 70, floor: f.floor });
  return {
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: L0 }, exit: { x: X.exit, floor: L0 }, waterY: L0 + 56,
    tempo: TEMPO_34, clocks: [DRIP_CLOCK, CAP_CLOCK, CAP_CLOCK_2], beats,
  };
}

export const LEVEL_34: DirectLevel = { id: '3-4', layouts: [{ normal: humming('normal'), easy: humming('easy') }] };
