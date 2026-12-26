/** THE TREE THAT WON'T GO TO BED as one page (8-8; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy night-tree (direct/nightTreeHarness.ts) */
import { NIGHT_TREE_SLY, NIGHT_TREE_TOY, NIGHT_TREE_TWINS, nightTreeLayout, type TreeToy } from '../game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../game/pieces/nightTreePiece.ts';
import type { TiptoePiece } from '../game/pieces/tiptoePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const tip = (pieces: readonly { kind: string }[]) => pieces.find((q) => q.kind === 'tiptoe') as unknown as TiptoePiece | undefined;
const TOY: Toy = {
  id: NIGHT_TREE_TOY,
  ways: [['w88', 'The whole tree'], ['quiet', 'The light sleepers'], ['crown', 'The crown: three, and the nest'], ['light7', 'All seven, light sleepers'], ['nest', 'The cradle, alone'], ['first', 'As it was: they sleep like stones'], ['tiptoe', 'Three doors: one more to carry']],
  lay: (way) => nightTreeLayout(way as TreeToy),
  // (it does not say how: does he bump before anybody has said so?)
  line: 'They should be in bed.',
  // (one of them only pretends to sleep, and he does nothing about it for a while)
  // (and the first time one of two friends is over: who goes with whom)
  later: (pieces) => { const P = pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined; return P?.tree?.sly?.told ? NIGHT_TREE_SLY : P && P.twins >= 0 && P.now - P.twins < 5 ? NIGHT_TREE_TWINS : null; },
  aside: true,
  // (gone as he bumps, and after four seconds in any case)
  gone: (pieces) => tip(pieces)?.run.babe === 'back' || ((pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined)?.tree?.time ?? 0) > 4 || !!(pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined)?.log.some((e) => e.what === 'bump'),
  // (he sleeps; a while of nothing but that, and then the button)
  ends: (pieces) => { const p = tip(pieces); if (p) return p.run.babe === 'nest' && p.run.since > 3; const T = (pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined)?.tree; return !!T && !T.r.next && T.him.bed > 5; },
};
export default function App() { return <ToyPage toy={TOY} />; }
