/** LET GO TO FALL, HOLD TO FLY as one page (8-6; ENG-SWIM): python3 tools/testlink/build.py --toy w86 (direct/swoopHarness.ts) */
import { SWOOP_TOY, swoopToyLayout } from '../game/direct/swoopHarness.ts';
import type { SwoopPiece } from '../game/pieces/swoopPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: SWOOP_TOY,
  ways: [['three', 'Three waves'], ['on', 'On and on']],
  lay: (way, setting) => swoopToyLayout(setting, way as 'three' | 'on'),
  line: 'Hold to fly. Let go to fall.',
  // (gone once he has been swung up out of a drop)
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'swoop') as unknown as SwoopPiece | undefined)?.log.some((e) => e.what === 'open'),
};
export default function App() { return <ToyPage toy={TOY} />; }
