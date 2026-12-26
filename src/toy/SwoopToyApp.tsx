/** LET GO TO FALL, HOLD TO FLY as one page (8-6; ENG-SWIM): python3 tools/testlink/build.py --toy w86 (direct/swoopHarness.ts) */
import { SWOOP_PAINT_TOY, swoopToyLayout, type SwoopWay } from '../game/direct/swoopHarness.ts';
import type { SwoopPiece } from '../game/pieces/swoopPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const swoop = (pieces: ReadonlyArray<{ kind: string }>) => pieces.find((q) => q.kind === 'swoop') as unknown as SwoopPiece | undefined;
// (the painted level, whole, and nothing gray beside it: the lead's yes to it as a whole, 12-25. The gray sketches are the workshop's now: `#fixture=swoop`, `-six`, `-land`, `-on`, `-breath`, `-turns`, `-level`)
const TOY: Toy = {
  id: SWOOP_PAINT_TOY, // (its number brings the flight's own sky with it, stageBackdrops.ts TOY_SKY; under the gray toy's it had World 8's night behind it, and two moons)
  ways: [['painted', 'From the start']],
  lay: (way, setting) => swoopToyLayout(setting, way as SwoopWay),
  line: 'Hold to fly. Let go to fall.',
  // (from when the leaf is in his paw till he has been swung up out of a drop twice; never while he is on his own feet)
  gone: (pieces) => (swoop(pieces)?.log.filter((e) => e.what === 'open').length ?? 0) >= 2,
  here: (_x, _way, pieces) => swoop(pieces)?.part === 'flies',
};
export default function App() { return <ToyPage toy={TOY} />; }
