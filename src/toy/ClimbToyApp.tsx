/** 7-2 "BROWN VINES" as one page (DIRECT-52): python3 tools/testlink/build.py --toy climb (direct/level72.ts) */
import { layout72, WALL_TOY_72, type Start72 } from '../game/direct/level72.ts';
import type { ClimbStonesPiece } from '../game/pieces/climbStonesPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: WALL_TOY_72,
  ways: [['foot', 'From the start'], ['nose', 'The first nose'], ['garden', 'The garden'], ['second', 'The second wall'], ['crux', 'The gap over the nose'], ['last', 'The last storey']],
  lay: (way, setting) => layout72(setting, way as Start72),
  line: 'The way is up.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece | undefined)?.log.length,
};
export default function App() { return <ToyPage toy={TOY} />; }
