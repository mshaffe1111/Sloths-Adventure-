/** UP OR ON? as one page (8-1; ENG-W5T): python3 tools/testlink/build.py --toy w81 (direct/sunHarness.ts) */
import { SUN_TOY, sunLayout, type SunToy } from '../game/direct/sunHarness.ts';
import type { SunPiece } from '../game/pieces/sunPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: SUN_TOY,
  ways: [['all', 'All of it'], ['level', 'With the way in'], ['first', 'One fork, twice']],
  lay: (way) => sunLayout(way as SunToy),
  line: 'Up or on?',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'sun') as unknown as SunPiece | undefined)?.sun.stands ?? Infinity) !== Infinity,
};
export default function App() { return <ToyPage toy={TOY} />; }
