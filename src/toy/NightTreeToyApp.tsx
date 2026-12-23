/** THE TREE THAT WON'T GO TO BED as one page (8-8; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy night-tree (direct/nightTreeHarness.ts) */
import { NIGHT_TREE_TOY, nightTreeLayout, type TreeToy } from '../game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../game/pieces/nightTreePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: NIGHT_TREE_TOY,
  ways: [['first', 'A small tree, then the great one'], ['two', 'Two animals'], ['three', 'Three'], ['all', 'All seven']],
  lay: (way) => nightTreeLayout(way as TreeToy),
  // (it does not say how: does he bump before anybody has said so?)
  line: 'They should be in bed.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'nightTree') as unknown as NightTreePiece | undefined)?.log.some((e) => e.what === 'bump'),
};
export default function App() { return <ToyPage toy={TOY} />; }
