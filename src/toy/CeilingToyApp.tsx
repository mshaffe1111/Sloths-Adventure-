/** CEILINGS THAT STOP HIS HEAD as one page (7-2; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy ceiling (direct/ceilingHarness.ts) */
import { beamLayout, CEILING_TOY, ceilingLayout, crackedLayout } from '../game/direct/ceilingHarness.ts';
import type { CeilingPiece } from '../game/pieces/ceilingPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

// (a face is never over the hole he came up by)
const WALLS: Readonly<Record<string, readonly string[]>> = { two: ['Fpp', 'ppF'], six: ['Fpp', 'ppF', 'pFp', 'Fpp', 'ppF', 'pFp'] };
const TOY: Toy = {
  id: CEILING_TOY,
  ways: [['two', 'Two floors'], ['six', 'Six floors'], ['crack', 'A cracked one'], ['beams', 'A stair of beams']],
  lay: (way) => (way === 'crack' ? crackedLayout() : way === 'beams' ? beamLayout() : ceilingLayout(WALLS[way])),
  line: 'The way is up.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'ceiling') as unknown as CeilingPiece | undefined)?.log.length,
};
export default function App() { return <ToyPage toy={TOY} />; }
