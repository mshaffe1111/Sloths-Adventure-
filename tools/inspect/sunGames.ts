/** "Up or on?" played by the reading hand, five ways (sunHand.ts):  npx tsx tools/inspect/sunGames.ts [first] [plays] [style] */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { SUN_TOY, sunLayout, type SunToy } from '../../src/game/direct/sunHarness.ts';
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import { SunHand, type Style } from './sunHand.ts';
export function sunPlay(what: SunToy, react: number, style: Style, seed: number, cap = 240) {
  const r = chairToy(SUN_TOY, () => sunLayout(what), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, h = new SunHand(P, react, style, seed);
  let t = 0; for (; t < cap * 30 && P.sun.tree < P.sun.row.trees.length - 1; t++) r.frame(h.pad(r.p as never));
  const n = (w: string) => P.log.filter((q) => q.what === w).length;
  return { t: t / 30, home: t < cap * 30, falls: n('falls'), leaps: n('leaps'), still: h.most / 30, petals: P.has.size, P, h };
}
if (process.argv[1]?.includes('sunGames')) {
  const what = (process.argv[2] ?? 'first') as SunToy, plays = Number(process.argv[3] ?? 8), only = process.argv[4];
  for (const react of [9, 15]) for (const style of (['new', 'on', 'up', 'read', 'stay'] as const).filter((q) => !only || q === only)) {
    const q = Array.from({ length: plays }, (_, i) => sunPlay(what, react, style, i + 1)), avg = (f: (z: (typeof q)[0]) => number) => (q.reduce((a, z) => a + f(z), 0) / q.length).toFixed(1);
    const at = new Map<number, number>(); for (const z of q) { let k = 0; for (const e of z.P.log) { if (e.what === 'tree') k = e.leaf!; if (e.what === 'falls') at.set(k, (at.get(k) ?? 0) + 1); } }
    console.log(`${react === 9 ? 'ordinary' : 'slow    '} ${style.padEnd(4)}: home ${q.filter((z) => z.home).length}/${plays}, tries lost ${avg((z) => z.falls)}, ${avg((z) => z.t)} s, flung ${avg((z) => z.leaps)}, petals ${avg((z) => z.petals)}, longest still ${avg((z) => z.still)} s; lost after tree ${[...at].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${k}:${n}`).join(' ')}`);
  }
  process.exit(0);
}
