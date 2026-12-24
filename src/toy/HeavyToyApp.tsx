/** 7-7 "HEAVY SLEEPER" WHOLE, IN GRAY, as one page (DIRECT-62): python3 tools/testlink/build.py --toy heavy. From the start, or from any of its rooms (direct/heavyHarness.ts) */
import { HEAVY_ROOMS, HEAVY_TOY, heavyLayout } from '../game/direct/heavyHarness.ts';
import type { RollerPiece } from '../game/pieces/rollerPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const NAME: Record<string, string> = { hand: 'The great hand', 1: '1 Two edges', 2: '2 A floor', 3: '3 On his back', 4: '4 He goes alone', 5: '5 The whole road', 6: '6 The other way', rest: 'The rest: a bear', arms: 'The slope and the arms' };
const TOY: Toy = {
  id: HEAVY_TOY,
  ways: HEAVY_ROOMS.map((r, i) => [String(i), NAME[r.n]] as const),
  lay: (way, setting) => heavyLayout(setting, Number(way)),
  line: 'Lean on him.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'roller') as unknown as RollerPiece | undefined)?.log.length,
};
export default function App() { return <ToyPage toy={TOY} />; }
