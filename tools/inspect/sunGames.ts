/** The sun and its leaves played by the reading hand, all three ways (sunHand.ts):  npx tsx tools/inspect/sunGames.ts [first] [plays] */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { SUN_TOY, sunLayout, type SunToy } from '../../src/game/direct/sunHarness.ts';
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import { SunHand, type Style } from './sunHand.ts';
export function sunPlay(what: SunToy, react: number, style: Style, seed: number, cap = 120) {
  const r = chairToy(SUN_TOY, () => sunLayout(what), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, h = new SunHand(P, react, style, seed);
  const end = P.sun.row.flags.length ? P.sun.row.leaves[P.sun.row.leaves.length - 1].x + 150 : 0; let t = 0; for (; t < cap * 30 && !(r.p.grounded && r.p.x > end); t++) r.frame(h.pad(r.p as never));
  const n = (w: string) => P.log.filter((q) => q.what === w).length;
  return { t: t / 30, home: t < cap * 30, falls: n('falls'), thrown: n('thrown'), leaps: n('leaps'), still: h.most / 30, petals: new Set(P.log.filter((q) => q.what === 'petal').map((q) => q.leaf)).size, P };
}
if (process.argv[1]?.includes('sunGames')) {
  const what = (process.argv[2] ?? 'first') as SunToy, plays = Number(process.argv[3] ?? 8);
  for (const react of [9, 15]) for (const style of ['new', 'middle', 'front', 'back'] as const) {
    const q = Array.from({ length: plays }, (_, i) => sunPlay(what, react, style, i + 1)), avg = (f: (z: (typeof q)[0]) => number) => (q.reduce((a, z) => a + f(z), 0) / q.length).toFixed(1);
    console.log(`${react === 9 ? 'ordinary' : 'slow    '} ${style.padEnd(6)}: home ${q.filter((z) => z.home).length}/${plays}, tries lost ${avg((z) => z.falls)}, ${avg((z) => z.t)} s, thrown ${avg((z) => z.thrown)}, leaps ${avg((z) => z.leaps)}, petals ${avg((z) => z.petals)}, longest still ${avg((z) => z.still)} s; falls at ${q.flatMap((z) => z.P.log.filter((e) => e.what === 'falls').map((e) => e.x)).slice(0, 14).join(' ')}`);
  }
  process.exit(0);
}
