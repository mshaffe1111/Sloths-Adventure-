/** THE BENT TREE as one page (ENG-STEPFOOT): python3 tools/testlink/build.py --toy bent (direct/bentTreeHarness.ts) */
import { BENT_TOY, bentToyLayout } from '../game/direct/bentTreeHarness.ts';
import type { BentTreePiece } from '../game/pieces/bentTreePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: BENT_TOY,
  ways: [['far', 'The pull says how far'], ['leaf', 'And a leaf where he let go'], ['aim', 'How far, and which way']],
  lay: (way, setting) => bentToyLayout(setting, way),
  line: 'Pull back... and let go!',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece | undefined)?.shots.length,
};
export default function App() { return <ToyPage toy={TOY} />; }
