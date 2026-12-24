/** THE GREEN WATER WALL, its first third, as one page (7-2; DIRECT-52): python3 tools/testlink/build.py --toy third (direct/thirdHarness.ts) */
import { STOREYS, THIRD_TOY, thirdToyLayout } from '../game/direct/thirdHarness.ts';
import type { ClimbStonesPiece } from '../game/pieces/climbStonesPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: THIRD_TOY,
  ways: [['foot', 'From the foot'], ['nose', 'At the nose']],
  lay: (way, setting) => thirdToyLayout(setting, way === 'nose' ? STOREYS.length - 1 : 0),
  line: 'The way is up.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece | undefined)?.log.length,
};
export default function App() { return <ToyPage toy={TOY} />; }
