/** EVERY HOLE LETS THE HEAT IN as one page (9-2, Ice Climber; ENG-W5G): python3 tools/testlink/build.py --toy w92. direct/riseHarness.ts lays it */
import { RISE_TOY, riseLayout } from '../game/direct/riseHarness.ts';
import type { RisePiece } from '../game/pieces/risePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

export const TOY: Toy = {
  id: RISE_TOY, ways: [['level', 'The whole level'], ['one', 'One chimney'], ['two', 'Which two?'], ['ask', 'Where? Ask up there'], ['quick', 'Quick!'], ['down', 'Down to go up'], ['friend', 'Who can?'], ['copy', 'He copies me'], ['mirror', 'And no middle'], ['rest', 'The rest'], ['chick', 'Who first?'], ['seat', 'He keeps it open'], ['last', 'The last one']], lay: (way, setting) => riseLayout(way, setting), line: 'Every hole lets the heat in!',
  // (the line goes with his first hole: he is to look up, and nothing lies over what comes down)
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'rise') as unknown as RisePiece | undefined)?.log.some((q) => q.what === 'hole'),
};
export default function App() { return <ToyPage toy={TOY} />; }
