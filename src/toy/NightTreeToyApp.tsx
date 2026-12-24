/** THE TREE THAT WON'T GO TO BED as one page (8-8; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy night-tree (direct/nightTreeHarness.ts) */
import { NIGHT_TREE_TOY, nightTreeLayout, type TreeToy } from '../game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../game/pieces/nightTreePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: NIGHT_TREE_TOY,
  ways: [['w88', 'The whole tree'], ['quiet', 'The light sleepers'], ['crown', 'The crown: three, and the nest'], ['light7', 'All seven, light sleepers'], ['nest', 'The cradle, alone'], ['first', 'As it was: they sleep like stones']],
  lay: (way) => nightTreeLayout(way as TreeToy),
  // (it does not say how: does he bump before anybody has said so?)
  line: 'They should be in bed.',
  aside: true,
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined)?.log.some((e) => e.what === 'bump'),
  // (he sleeps; a while of nothing but that, and then the button)
  ends: (pieces) => { const T = (pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined)?.tree; return !!T && !T.r.next && T.him.bed > 5; },
};
export default function App() { return <ToyPage toy={TOY} />; }
