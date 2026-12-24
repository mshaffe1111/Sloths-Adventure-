/** STAY IN THE SUN as one page (8-1; ENG-W5T): python3 tools/testlink/build.py --toy w81 (direct/sunHarness.ts) */
import { SUN_TOY, sunLayout, type SunToy } from '../game/direct/sunHarness.ts';
import type { SunPiece } from '../game/pieces/sunPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: SUN_TOY,
  ways: [['first', 'The sun and the leaves']],
  lay: (way) => sunLayout(way as SunToy),
  line: 'Stay in the sun!',
  gone: (pieces) => (pieces.find((q) => q.kind === 'sun') as unknown as SunPiece | undefined)?.sun.on ?? false,
};
export default function App() { return <ToyPage toy={TOY} />; }
