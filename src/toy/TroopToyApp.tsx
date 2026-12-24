/** 8-3's MONKEYS AS ONE PAGE (ENG-W5E; direct/troopHarness.ts): python3 tools/testlink/build.py --toy w83; never in the game */
import { ToyPage, type Toy } from './ToyPage.tsx';
import { TROOP_TOY, troopAloneLayout } from '../game/direct/troopHarness.ts';
import type { TroopPiece } from '../game/pieces/troopPiece.ts';

const TOY: Toy = {
  id: TROOP_TOY,
  ways: [['alone', 'Three monkeys']],
  lay: (_w, s) => troopAloneLayout(s),
  line: 'Flick up: they let go!',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'troop') as unknown as TroopPiece | undefined)?.log ?? []).filter((l) => l.what === 'catch').length > 1,
  here: (x) => x > 480,
};
export default function App() { return <ToyPage toy={TOY} />; }
