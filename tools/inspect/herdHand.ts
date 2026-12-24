/**
 * THE SHARED HAND ON THE NEIGHBOURS' BACKS (ENG-W6HERD): tools/difficulty/hand.ts (the lead's, frozen; not on this branch: HAND says where it lies)
 * over each new hop, a sure, an ordinary and a child's hand, both settings. The gray's put-back counts as the miss it is.
 *   HAND=/path/to/tools/difficulty/hand.ts npx tsx tools/inspect/herdHand.ts [--n 300] [--only word]
 * What it cannot do: the heron's lift, the arch, the great breath (it does not wait on what lifts him): those are the bots' and the tests'.
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { HERD_TOY, NEIGHBOURS_TOY, neighboursToyLayout } from '../../src/game/direct/herdHarness.ts';
import { herdPlan, type HerdRow, type NeighbourRow, WHO } from '../../src/game/neighbours.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import type { NeighboursPiece } from '../../src/game/pieces/neighboursPiece.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const n = Number(arg('--n', '300')), only = arg('--only', '');
const H = (await import(process.env.HAND ?? '../difficulty/hand.ts')) as {
  VERSION: string; say(r: unknown): string; cross(sim: RealPlay, spots: ReadonlyArray<{ x: number; y: number }>, who: string, setting: Setting, n: number): unknown;
};
const LAND = 770, TOP = 784, BED = 1044;
/** a bare gray with these in it, a bank each side */
function bare(x1: number, more: { neighbours?: NeighbourRow[]; herds?: HerdRow[] }): DirectLayout {
  return { width: x1 + 900, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: x1 + 600, floor: LAND }, beats: [{ name: 'a', x0: 0, x1: x1 + 900, floors: [{ x0: 0, x1: 760, y: LAND }, { x0: x1, x1: x1 + 900, y: LAND }], water: [{ kind: 'gray', x0: 760, x1, y: TOP, bed: BED }], ...more }] };
}
const herd = (backs: HerdRow['lines'][number]['backs'], o: Partial<HerdRow> = {}) => (s: Setting) => { const h: HerdRow = { x: 760, lines: [{ backs, by: 260 }], ...o }; return bare(herdPlan(h, s === 'easy').x1, { herds: [h] }); };
const one = (who: NeighbourRow['who'], o: Partial<NeighbourRow> & { by?: number }) => (s: Setting) => {
  const g = s === 'easy' ? 58 : 70, k = WHO[who], head = k.head ?? 0, l = o.face === 'left' ? head : 0, r = o.face === 'left' ? 0 : head, { by, ...row } = o, x = 760 + g + l + k.w / 2;
  return bare(x + k.w / 2 + r + (by ?? 0) + g, { neighbours: [{ who, x, ...row, ...(by ? { to: x + by } : {}) }] });
};
const CASES: Array<[string, string, (s: Setting) => DirectLayout, boolean]> = [
  ['a turtle that holds 3 s', NEIGHBOURS_TOY, one('turtle', { hold: 3 }), true],
  ['a caiman yawning toward him', NEIGHBOURS_TOY, one('caiman', { face: 'left', yawns: 'near' }), true],
  ['a caiman yawning the way on', NEIGHBOURS_TOY, one('caiman', { yawns: 'on' }), true],
  ['a calf that drifts', NEIGHBOURS_TOY, one('calf', { by: 100 }), true],
  ['the gray of the toy: turtle, caiman, manatee, heron', NEIGHBOURS_TOY, neighboursToyLayout, false],
  ['the herd: manatee, manatee, turtle, manatee, bank', HERD_TOY, herd(['manatee', 'manatee', 'turtle', 'manatee']), true],
  ['the herd: manatee, calf, manatee, bank', HERD_TOY, herd(['manatee', 'calf', 'manatee'], { calf: 3 }), true],
  // (the hand does not choose: it always goes quickly on her and off; the leap over her is the tests')
  ['a tired calf, 2.4 s, taken quickly', HERD_TOY, herd(['manatee', { who: 'calf', tired: 2.4, gap: 66 }, { who: 'manatee', gap: 66 }, 'manatee']), true],
  ['one that dives early, one that comes late, a long leap', HERD_TOY, herd(['manatee', { who: 'turtle', hold: 2.8 }, { who: 'manatee', late: 1 }, { who: 'calf', gap: 130 }, 'manatee']), true],
  // (the widest and shortest a row may be)
  ['wide: 104 px apart, 3 s each, the calf 2.4', HERD_TOY, herd(['manatee', 'turtle', 'calf', 'manatee'], { gap: 104, hold: 3, calf: 2.4 }), true],
];
console.log(`THE SHARED HAND (${H.VERSION}), ${n} crossings a hand; rough, its habits are guesses`);
for (const [name, id, lay, toBank] of CASES) {
  if (only && !name.includes(only)) continue;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  withFixtureConfig(threadFixtureLevel(id), () => {
    for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child']) {
      setDifficulty(s);
      const sim = new RealPlay(id, 1), e = sim.e as unknown as { pieces: Array<{ kind: string }>; pricedFall(): boolean };
      const w = e.pieces.find((q) => q.kind === 'neighbours') as unknown as NeighboursPiece;
      // (the gray sets him back on the bank: to the hand that is a fall)
      e.pricedFall = () => { sim.died = true; return true; };
      const plats = w.herds.length ? w.herds[0].lines[0].plat : w.rows.filter((q) => (toBank ? true : q.b.x > neighbourGray(s))).map((q) => q.plat);
      const first = plats[0], from = sim.platforms.filter((q) => q.type === 'solid' && q.art !== 'kit' && !q.bed && q.x + q.width < first.x + 4 && q.x + q.width > first.x - 200)[0], spots = [{ x: from.x + from.width - 20, y: from.y }, ...plats.map((q) => ({ x: q.x + q.width / 2, y: q.y }))];
      if (toBank) { const last = plats[plats.length - 1], end = sim.platforms.filter((q) => q.type === 'solid' && q.art !== 'kit' && !q.bed && q.x > last.x + last.width).sort((a, b) => a.x - b.x)[0]; spots.push({ x: end.x + 30, y: end.y }); }
      console.log(`${name}, ${s}: ${H.say(H.cross(sim, spots, who, s, n))}`);
    }
  });
  delete DIRECT_LEVELS[id];
}
/** the x the toy's gray begins at */
function neighbourGray(s: Setting): number { return neighboursToyLayout(s).beats[3].water![0].x0; }
