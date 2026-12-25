/** THE CRUST as one page (9-5 in gray; ENG-W5H): python3 tools/testlink/build.py --toy w95 (direct/lavaHarness.ts) */
import { LAVA_TOY, lavaToyLayout } from '../game/direct/lavaHarness.ts';
import type { FlipPiece } from '../game/pieces/flipPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: LAVA_TOY,
  ways: [['steps', 'The steps']],
  lay: (_way, setting) => lavaToyLayout(setting),
  line: 'Whatever gets landed on, flips!',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece | undefined)?.k ?? 0) > 0,
};
export default function App() { return <ToyPage toy={TOY} />; }
