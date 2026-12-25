/** EVERY HOLE LETS THE HEAT IN as one page (9-2, Ice Climber; ENG-W5G): python3 tools/testlink/build.py --toy w92. direct/riseHarness.ts lays it */
import { RISE_TOY, riseLayout } from '../game/direct/riseHarness.ts';
import type { RisePiece } from '../game/pieces/risePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: RISE_TOY, ways: [['all', 'The shaft'], ['one', 'One chimney']], lay: (way, setting) => riseLayout(way, setting), line: 'Every hole lets the heat in!',
  // (the line goes as the heat has come in once)
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'rise') as unknown as RisePiece | undefined)?.log.some((q) => q.what === 'blows'),
};
export default function App() { return <ToyPage toy={TOY} />; }
