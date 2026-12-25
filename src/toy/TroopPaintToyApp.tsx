/** 8-3's MONKEYS IN PAINT, as one page (ENG-W5E): python3 tools/testlink/build.py --toy w83p. The gray page (TroopToyApp.tsx) stays what it is and loads none of it */
import { ToyPage, type Toy } from './ToyPage.tsx';
import { TROOP_TOY, troopAloneLayout, troopPartLayout } from '../game/direct/troopHarness.ts';
import { paintTroop } from '../game/troopPaint.ts';
import type { TroopPiece } from '../game/pieces/troopPiece.ts';

paintTroop(true);
/** he begins so near that the first one, hanging, is in the very first picture, upright too: up is where they are */
const near = (l: ReturnType<typeof troopAloneLayout>) => ({ ...l, spawn: { ...l.spawn, x: 390 } });
const TOY: Toy = {
  id: TROOP_TOY,
  ways: [['alone', 'Three monkeys'], ['4', 'The chain']],
  lay: (w, s) => (w === 'alone' ? near(troopAloneLayout(s)) : troopPartLayout(s, Number(w))),
  line: 'Flick up: they let go!',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'troop') as unknown as TroopPiece | undefined)?.log ?? []).filter((l) => l.what === 'catch').length > 1,
  here: (x, w) => x > 480 && x < 900 && w === 'alone',
};
export default function App() { return <ToyPage toy={TOY} />; }
