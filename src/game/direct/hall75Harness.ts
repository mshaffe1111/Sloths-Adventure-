/**
 * 7-5 "STONE SENTRIES" IN GRAY, what holds whichever idea Matt picks (DIRECT-63; reference/design/v2/w7-5-plan-2.md): `window.__play('7-55')` or `?fixture=whoawake`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The heart, beat 5, is not here: the exit stands where it begins.
 *
 *   1 THE LOUDEST THING    an empty hall; two fallen blocks to hop. (Five slabs with a letter each come here: ENG-W6BASKET builds them)
 *   2 THE FIRST SLEEPER    thick dust; he knocks, and the present drops one step beside him
 *   3 THE FIRST CRACKS     alone, before anybody follows him: three tiles over soft sand, which costs nothing (the lead: "sand first")
 *   4 THEY ALL LOOK THERE  three who sleep, all facing the far door; the narrator, read as he goes, two blocks to hop
 *   5 WHO IS AWAKE         one dusty, one clean, in one upright picture; the clean one greets him, and the heart begins there. (Last, since a friend who comes along climbs no block, and
 *                          two lines so near each other take each other down: played, 12-23)
 */
import type { Beat, DirectLayout, Say, Setting } from './lay.ts';

export const HALL75_TOY = '7-55';
/** the lines, word for word as ruled (w7-words.md on t-w7-scout) */
export const LINES_75 = {
  loud: "I'm the loudest thing in these ruins. That has never happened before.", moss: "Good afternoon. Don't get up.",
  temple: 'Every statue faces the temple, waiting for someone to finish a sentence.', dust: 'No dust on his feet. This one walks.',
} as const;
const F = 1000, SAND = 90, style = 'moss_stone' as const;
export const X75 = {
  floor: F, blocks: [850, 1720, 3100, 4050, 4850], block: { w: 70, up: 46 }, slabs: [215, 645, 1075, 1505, 1935], sleeper: 2400,
  cracks: [[2700, 2810], [2930, 3040], [3160, 3270]], flag: 3400, sleepers: [3700, 4450, 5250], flag2: 5420, dusty: 5600, first: 5775, end: 6400,
} as const;
export function hall75Layout(_s: Setting): DirectLayout {
  const X = X75, tiles = X.cracks, edges = [0, ...tiles.flat(), X.end];
  const ground = tiles.map((_, i) => i * 2).concat(tiles.length * 2).map((i) => ({ x0: edges[i], x1: edges[i + 1], y: F, style }));
  const beat = (name: string, x0: number, x1: number, more: Partial<Beat>): Beat => ({ name, x0, x1, ...more });
  const say = (x: number, text: string, more: Partial<Say> = {}): Say => ({ x, text, story: 'Pokey', ...more });
  const crack = ([a, b]: readonly [number, number], home: number) => ({ x0: a, x1: b, y: F, lands: F + SAND, home: { x: home, y: F } });
  return {
    width: X.end, height: 1500, spawn: { x: 90, floor: F }, exit: { x: X.end - 160, floor: F }, gray: true,
    beats: [
      beat('1 the loudest thing', 0, 2150, { floors: [...ground, ...tiles.map(([x0, x1]) => ({ x0, x1, y: F + SAND, style })), ...X.blocks.map((x) => ({ x0: x - X.block.w / 2, x1: x + X.block.w / 2, y: F - X.block.up, style }))], says: [say(160, LINES_75.loud)] }),
      beat('2 the first sleeper', 2150, 2500, { sentries: [{ x: X.sleeper, floor: F, dust: 3, gift: 1, rolls: 50, looks: 1, id: 'sleeper' }] }),
      beat('3 the first cracks', 2500, 3500, { cracks: X.cracks.map((c) => crack(c, X.flag)), flags: [{ x: X.flag, floor: F }] }),
      beat('4 they all look there', 3500, 5400, { sentries: X.sleepers.map((x, i) => ({ x, floor: F, dust: (i === 1 ? 2 : 3) as 2 | 3, gift: 1 as const, rolls: 50, looks: 1 as const, id: `s${i}` })), says: [say(X.flag + 30, LINES_75.temple, { story: 'Petal' as Say['story'] /* (the narrator, as in wayside.ts; speaker.ts SayWho does not know it yet) */ })] }),
      beat('5 who is awake', 5400, X.end, { flags: [{ x: X.flag2, floor: F }], sentries: [{ x: X.dusty, floor: F, dust: 2, gift: 1, rolls: 50, looks: 1, id: 'dusty' }, { x: X.first, floor: F, looks: 1, flower: true, id: 'first' }], says: [say(X.first + 4, LINES_75.moss)] /* (as he walks on: no line may wait on the sentry's own moment yet, lay.ts does not know its names) */ }),
    ],
  };
}
