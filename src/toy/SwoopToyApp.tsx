/** LET GO TO FALL, HOLD TO FLY as one page (8-6; ENG-SWIM): python3 tools/testlink/build.py --toy w86 (direct/swoopHarness.ts) */
import { SWOOP_TOY, swoopToyLayout, type SwoopWay } from '../game/direct/swoopHarness.ts';
import type { SwoopPiece } from '../game/pieces/swoopPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const swoop = (pieces: ReadonlyArray<{ kind: string }>) => pieces.find((q) => q.kind === 'swoop') as unknown as SwoopPiece | undefined;
// (the painted wood is the workshop's, `#fixture=swoop-painted`: it goes into this menu when the lead has said yes to it as a whole)
const TOY: Toy = {
  id: SWOOP_TOY,
  ways: [['whole', 'The whole flight'], ['level', 'With the way on and off'], ['breath', 'The tree that breathes'], ['turns', 'She turns over'], ['six', 'Six waves, nobody asleep'], ['land', 'Land softly'], ['on', 'On and on']],
  lay: (way, setting) => swoopToyLayout(setting, way as SwoopWay),
  line: 'Hold to fly. Let go to fall.',
  // (from when the leaf is in his paw till he has been swung up out of a drop twice; never while he is on his own feet)
  gone: (pieces) => (swoop(pieces)?.log.filter((e) => e.what === 'open').length ?? 0) >= 2,
  here: (_x, _way, pieces) => swoop(pieces)?.part === 'flies',
};
export default function App() { return <ToyPage toy={TOY} />; }
