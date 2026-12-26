/** THE FERRY, round one, as one page (2-10; DIRECT-64): python3 tools/testlink/build.py --toy w210 (direct/ferryHarness.ts) */
import { FERRY_TOY, ferryLayout } from '../game/direct/ferryHarness.ts';
import type { FerryPiece } from '../game/pieces/ferryPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const at = (pieces: ReadonlyArray<{ kind: string }>) => pieces.find((q) => q.kind === 'ferry') as unknown as FerryPiece | undefined;
const TOY: Toy = {
  id: FERRY_TOY,
  ways: [['one', 'Round one']],
  lay: () => ferryLayout(),
  line: "Get on his back! He can't bite there!",
  gone: (pieces) => !!at(pieces)?.log.some((e) => e.what === 'on'),
  // (only who was bitten and does not get it yet)
  later: (pieces) => { const f = at(pieces)?.f; return f && f.count.bites > 1 && !f.n ? 'Run up! Away from the teeth!' : null; },
};
export default function App() { return <ToyPage toy={TOY} />; }
