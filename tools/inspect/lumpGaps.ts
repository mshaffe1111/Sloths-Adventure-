/**
 * HOW LONG HE WALKS WITH NOTHING IN HIS WAY (ENG-W7DIG, for the lead's rule of 4 s): each carving of 7-6 dug by the practice hand, the hall fallen, and the longest bare flat stretch in it (squares, 1.1 s each), with
 * the lumps of what fell and without.   npx tsx tools/inspect/lumpGaps.ts [seeds]
 */
import '../../src/game/headlessDom.ts';
import { DT } from '../../src/game/realPlay.ts';
import { PICTURE_KINDS } from '../../src/game/pictures/kinds.ts';
import { digHallLayout } from '../../src/game/direct/digHarness.ts';
import { fallen } from '../../src/game/dugHall.ts';
import { dugFinds, shortWay } from '../../src/game/dugFinds.ts';
import { dugLumps, flats, longestBare, LUMP } from '../../src/game/dugLumps.ts';
import type { DigGame } from '../../src/game/pictures/dig.ts';
import { digHand } from '../difficulty/digHand.ts';

const N = Number(process.argv[2] ?? 20);
for (const kind of ['dig-short', 'dig-second', 'dig-deep']) {
  const hall = digHallLayout('normal', kind, 1).beats.find((b) => b.dug)!.dug!, had: number[] = [], now: number[] = [], many: number[] = [], why: Record<string, number> = {};
  for (let s = 1; s <= N; s++) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const g = (PICTURE_KINDS[kind].make(s) as unknown as { game: DigGame }).game, hand = digHand(g, who, s, 'short');
    for (let i = 0; i < 240 * 30 && !g.done; i++) g.step(DT, hand(DT));
    if (!g.done) continue;
    const h = fallen({ ...hall, falls: { ...hall.falls!, squares: g.squares } }).hall, L = dugLumps(h, dugFinds(h, hall.falls!.finds ?? 0)), way = shortWay(h);
    if (process.argv[3] === 'show' && longestBare(h, L) > LUMP.every && who === 'ordinary' && s < 5) console.log(`${kind} ${s}, door ${h.falls!.door.c},${h.falls!.door.r}\n${h.rows.map((q, r) => [...q].map((k, c) => (L.some((l) => l.c === c && l.r === r) ? 'o' : k)).join('')).join('\n')}`);
    had.push(longestBare(h, [])); now.push(longestBare(h, L)); many.push(L.length);
    for (const f of flats(h)) if (longestBare(h, L) > LUMP.every && f.b - f.a + 1 > LUMP.every && !L.some((q) => q.r === f.r && q.c >= f.a && q.c <= f.b)) { const k = `row ${f.r}${f.r === h.out ? ' (the way out)' : ''}, ${f.b - f.a + 1} squares${[...Array(f.b - f.a + 1).keys()].some((i) => way.has(`${f.a + i},${f.r}`)) ? ', on his way' : ''}`; why[k] = (why[k] ?? 0) + 1; }
  }
  const say = (q: number[]) => { const s = [...q].sort((a, b) => a - b); return `middle ${s[s.length >> 1]}, most ${s.at(-1)}, over ${LUMP.every}: ${q.filter((k) => k > LUMP.every).length} of ${q.length}`; };
  console.log(`${kind}: bare squares in one go without lumps ${say(had)}; with them ${say(now)}; lumps ${(many.reduce((a, b) => a + b, 0) / many.length).toFixed(1)} a hall`);
  for (const [k, v] of Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`    still bare: ${k}: ${v}`);
}
