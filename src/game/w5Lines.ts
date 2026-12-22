/**
 * World 5's lines for Dot: the first-time teaching tips for each piece of play (w5Kit W5_TEACH, said by w5Play.ts where the piece first
 * comes into view) each in the old look's words and in Matt's new-look style
 * (tips 8 words or fewer that name the thumb move, story lines 12 or fewer, touch words only). dotLines.ts adds these rows to the
 * approved set, so the new look swaps them in the same way; the old look keeps the old words.
 */
import { RUDE_LINES } from './w5Rude.ts'; // ENG-W5G
import type { DotLineRow } from './dotLinesData.ts';
import type { GuideWho } from './dotGuide.ts';
import { W5_TEACH } from './w5Kit.ts';
import { FEAST_TEACH as F } from './w5Feast.ts'; // (ENG-W5D)
import { DARE_TEACH } from './w5Dare.ts'; // [ENG-W5F]

/**
 * World 5's help at a step one jump climbs, when he keeps hopping straight up beside it and landing back where he was (engine.ts, the
 * stuck-helper's low-step watch): a short flick with the thumb lifted carries him nowhere (QA, 5-1, 2026-10-26)
 */
export const W5_STEP_HELP = 'Keep your thumb sliding forward as you flick up. That lands you on top';
export const W5_STEP_HELP_PAD = 'Keep pushing forward as you press Jump. That lands you on top';
export const W5_STEP_HELP_KEYS = 'Keep holding forward as you press Space. That lands you on top';

const T = W5_TEACH;
/** the first-time tips (said anywhere in World 5, so no stage) */
const TEACH_ROWS: DotLineRow[] = [
  ['w5.soft', '', 'guide', 'info', T.soft, T.soft, null, null, 'pokey'],
  ['w5.sat', '', 'guide', 'info', T.sat, T.sat, null, null, 'pokey'],
  ['w5.stump', '', 'guide', 'info', T.stump, T.stump, null, null, 'stump'],
  ['w5.trolley', '', 'guide', 'info', T.trolley, T.trolley, null, null, 'trolley'],
  ['w5.bloom', '', 'guide', 'info', T.bloom, T.bloom, null, null, 'bloom'],
  // ── ENG-W5C ──
  ['w5.follow', '', 'guide', 'info', T.follow, T.follow, null, null, 'chair'],
  ['w5.back', '', 'guide', 'info', T.back, T.back, null, null, 'chair'],
  // (ENG-W5E)
  ['w5.pads', '', 'guide', 'info', T.pads, T.pads, null, null, 'leaf pad'],
  ['w5.silkline', '', 'guide', 'info', T.silkline, T.silkline, null, null, 'silk line'],
  // ENG-W5G (the words: w5Rude.ts RUDE_LINES)
  ['w5.rail', '', 'guide', 'info', T.rail, T.rail, null, null, 'trolley'],
  ['w5.cloth', '', 'guide', 'info', RUDE_LINES.cloth, RUDE_LINES.cloth, null, null, 'cloth'],
  // (a MUST, kind lock: the ribbon can be the only way up, and on Tips only two tips start in any 30 s; the lead's yes to DIRECT-56, 12-22)
  ['w5.tug', '', 'guide', 'lock', RUDE_LINES.tug, RUDE_LINES.tug, null, null, 'ribbon'],
  ['w5.pour', '', 'guide', 'info', RUDE_LINES.pour, RUDE_LINES.pour, null, null, 'tea'],
  ['w5.cup', '', 'guide', 'info', RUDE_LINES.cup, RUDE_LINES.cup, null, null, 'cup'],
  ['w5.duck', '', 'guide', 'info', RUDE_LINES.duck, RUDE_LINES.duck, null, null, 'tea'],
  // ── ENG-W5H ──
  ['w5.moon', '', 'guide', 'info', T.moon, T.moon, null, null, 'moonflower'],
  ['w5.room', '', 'guide', 'info', T.room, T.room, null, null, 'door'],
  // ── /ENG-W5H ──
  ['w5.chair', '', 'guide', 'info', T.chair, 'Soft chairs. They keep whoever sits.', null, null, 'soft chair'],
  ['w5.cake', '', 'guide', 'info', T.cake, 'Cakes make you slow!', null, null, 'cake'],
  ['w5.ate', '', 'guide', 'help', T.ate, 'That cake made you slow. Keep sliding.', null, null, 'pokey'],
  ['w5.butler', '', 'guide', 'info', T.butler, 'A butler! He won\'t let you by.', null, null, 'tray'],
  ['w5.pot', '', 'guide', 'info', T.pot, 'That teapot puffs sleepy steam.', null, null, 'teapot'],
  ['w5.steam', '', 'guide', 'help', T.steam, 'Sleepy steam! Slide past between puffs.', null, null, 'pokey'],
  ['w5.thread', '', 'guide', 'info', T.thread, 'Threads! The spiders listen to them.', null, null, 'thread'],
  ['w5.hummed', '', 'guide', 'info', T.hummed, 'It hummed! Spiders coming!', null, null, 'spider'],
  ['w5.orchid', '', 'guide', 'info', T.orchid, 'Orchids! They close, then open again.', null, null, 'orchid'],
  ['w5.sway', '', 'guide', 'info', T.sway, 'This orchid sways. Jump when it swings close.', null, null, 'orchid'],
  ['w5.cocoon', '', 'guide', 'info', T.cocoon, 'Somebody\'s in there!', null, null, 'cocoon'],
  ['w5.silk', '', 'guide', 'move', T.silk, 'Flick up into the silk to swing.', 'Then flick up and forward to let go.', 'flick-up', 'vine'],
  ['w5.spider', '', 'guide', 'info', T.spider, 'Spiders! These ones are soft.', null, null, 'spider'],
  // (ENG-W5D: the feast's; the sniffs' three are said as they happen)
  ['w5.jelly', '', 'guide', 'info', F.jelly, F.jelly, null, null, 'jelly'],
  ['w5.cookie', '', 'guide', 'info', F.cookie, F.cookie, null, null, 'cookie'],
  ['w5.shell', '', 'guide', 'info', F.shell, F.shell, null, null, 'shell'],
  ['w5.sniff1', '', 'guide', 'story', F.sniff1, F.sniff1, null, null, null],
  ['w5.sniff2', '', 'guide', 'story', F.sniff2, F.sniff2, null, null, null],
  ['w5.sniff3', '', 'guide', 'story', F.sniff3, F.sniff3, null, null, null],
  // [ENG-W5F] (the golden orchid posts and the warm steam, w5Dare.ts)
  ['w5.post', '', 'guide', 'info', DARE_TEACH.post, DARE_TEACH.post, null, null, 'post'],
  ['w5.warmSteam', '', 'guide', 'info', DARE_TEACH.warmSteam, DARE_TEACH.warmSteam, null, null, 'teapot'],
  ['w5.plant', '', 'guide', 'info', DARE_TEACH.plant, DARE_TEACH.plant, null, null, 'post'],
  ['w5.step', '', 'guide', 'help', W5_STEP_HELP, 'Keep sliding forward as you flick up.', null, 'flick-up', 'step'],
];

/**
 * The first-time tips about World 5's THINGS (dotGuide.ts GuideLine.thing): each names a move he already knows (a flick, a tap), but
 * what it teaches is the thread, the cake, the tray. The new look says them even when that move was done earlier in the stage (it
 * dropped them unseen before: QA, 5-2, 2026-10-26), and "Just reminders" says each one the first time.
 */
export const W5_THING_TIPS: ReadonlySet<string> = new Set([
  // (the soft rule's first line: about the ground, said even to a phone that has slid before; its seat's line is help, always said)
  'w5.soft', 'w5.stump', 'w5.trolley', 'w5.bloom',
  'w5.follow', 'w5.back', // ENG-W5C
  'w5.pads', 'w5.silkline', // (ENG-W5E)
  'w5.jelly', 'w5.cookie', 'w5.shell', // (ENG-W5D)
  'w5.post', 'w5.warmSteam', 'w5.plant', // [ENG-W5F]
  'w5.cloth', 'w5.pour', 'w5.cup', 'w5.rail', 'w5.duck', // ENG-W5G
  'w5.moon', 'w5.room', // ENG-W5H
  'w5.chair', 'w5.cake', 'w5.ate', 'w5.butler', 'w5.pot', 'w5.thread', 'w5.orchid', 'w5.sway', 'w5.cocoon', 'w5.silk', 'w5.spider',
  'hint.5-4.chain',
]);

/** who says a World 5 line that is not Dot's (dotLines.ts engineGuideLine: the engine hands over only words) */
export const W5_SPEAKERS: ReadonlyMap<string, GuideWho> = new Map([['w5.sniff2', 'Pokey'] as const]); // (ENG-W5D: the second sniff's line is his)
/** every World 5 row, for dotLines.ts */
export const W5_DOT_LINES: readonly DotLineRow[] = TEACH_ROWS;
