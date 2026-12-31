/** THE BENT TREES as one page (ENG-STEPFOOT): python3 tools/testlink/build.py --toy bent (direct/bentTreeHarness.ts) */
import { BENT_TOY, bentToyLayout } from '../game/direct/bentTreeHarness.ts';
import type { BentTreePiece } from '../game/pieces/bentTreePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

export const TOY: Toy = {
  id: BENT_TOY,
  ways: [['level', 'Up the mountain'], ['whole', 'The whole level'], ['cough', 'The cough'], ['rough', 'Short, short, long'], ['row', 'Three old trees'], ['still', 'The still tree'], ['first', 'One tree, two ledges']],
  lay: (way, setting) => bentToyLayout(setting, way),
  line: (_way, _x, pieces) => (pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece | undefined)?.says || '',
  gone: () => false,
  aside: true,
  last: 1600,
};
export default function App() { return <ToyPage toy={TOY} />; }
