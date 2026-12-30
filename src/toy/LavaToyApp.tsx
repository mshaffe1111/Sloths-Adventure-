/** THE CRUST as one page (9-5 in gray; ENG-W5H): python3 tools/testlink/build.py --toy w95 (direct/lavaHarness.ts) */
import { LAVA_TOY, lavaToyLayout, type Sketch95 } from '../game/direct/lavaHarness.ts';
import type { FlipPiece } from '../game/pieces/flipPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

export const TOY: Toy = {
  id: LAVA_TOY,
  ways: [['sketch', 'All of it'], ['five', 'Which first?'], ['hunt', 'It hunts'], ['jump', 'Jump on it'], ['lead', 'Lead it there'], ['last', 'The last one']],
  lay: (way, setting) => lavaToyLayout(setting, way as Sketch95),
  line: 'Whatever gets landed on, flips!',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece | undefined)?.k ?? 0) > 0,
  dot: ["It can't bite its own back!", 'It hops after you. Lead it down there.', 'It wants your step!', 'Flick down and across. He hops down!'],
};
export default function App() { return <ToyPage toy={TOY} />; }
