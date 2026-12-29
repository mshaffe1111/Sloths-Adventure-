/** 8-3's MONKEYS AS ONE PAGE (ENG-W5E; direct/troopHarness.ts): python3 tools/testlink/build.py --toy w83; never in the game */
import { ToyPage, type Toy } from './ToyPage.tsx';
import { TROOP_TOY, troopAloneLayout, troopWholeLayout, troopPartLayout } from '../game/direct/troopHarness.ts';
import type { TroopPiece } from '../game/pieces/troopPiece.ts';

const TOY: Toy = {
  id: TROOP_TOY,
  ways: [['whole', 'The whole toy'], ['alone', 'Three monkeys'], ['2', 'Asleep: lean'], ['3', 'The other troop'], ['4', 'The chain'], ['5', 'No floor'], ['6', 'His turn']],
  lay: (w, s) => (w === 'alone' ? troopAloneLayout(s) : w === 'whole' ? troopWholeLayout(s) : troopPartLayout(s, Number(w))),
  line: 'Flick up: they let go!',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'troop') as unknown as TroopPiece | undefined)?.log ?? []).filter((l) => l.what === 'catch').length > 1,
  here: (x, w) => x > 480 && x < 900 && (w === 'whole' || w === 'alone'),
};
export default function App() { return <ToyPage toy={TOY} />; }
