/** THE KNOT as one page (1-10, round one in gray; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy leash (direct/leashHarness.ts) */
import { LEASH_TOY, leashLayout } from '../game/direct/leashHarness.ts';
import type { KnotPiece } from '../game/pieces/knotPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const of = (pieces: ReadonlyArray<{ kind: string }>) => pieces.find((q) => q.kind === 'knot') as unknown as KnotPiece | undefined;
const TOY: Toy = {
  id: LEASH_TOY, ways: [['one', 'Round one: one bough']], lay: () => leashLayout(), aside: true,
  line: "Go round! He's only so long!",
  // (gone as he has understood: half a turn; and after six seconds in any case)
  gone: (pieces) => { const k = of(pieces)?.knot; return !!k && (Math.abs(k.round) > 0.5 || k.t > 6); },
  later: (pieces) => { const k = of(pieces)?.knot; return k && k.dot >= 0 && !k.leads ? "Go round! He's only so long!" : null; },
  ends: (pieces) => { const k = of(pieces)?.knot; return !!k && k.mode === 'tied' && k.since > 1.5; },
};
export default function App() { return <ToyPage toy={TOY} />; }
