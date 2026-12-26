/** 8-3's MONKEYS IN PAINT, as one page (ENG-W5E): python3 tools/testlink/build.py --toy w83p. The gray page (TroopToyApp.tsx) stays what it is and loads none of it */
import { ToyPage, type Toy } from './ToyPage.tsx';
import { TROOP_TOY, troopAloneLayout, troopLevelLayout, troopPartLayout } from '../game/direct/troopHarness.ts';
import { paintTroop } from '../game/troopPaint.ts';
import type { TroopPiece } from '../game/pieces/troopPiece.ts';

paintTroop(true);
/** he begins so near that the first one, hanging, is in the very first picture, upright too: up is where they are */
const near = (l: ReturnType<typeof troopAloneLayout>) => ({ ...l, spawn: { ...l.spawn, x: 390 } });
const painting = <T extends { gray?: unknown }>(l: T): T => ({ ...l, gray: undefined });
const TOY: Toy = {
  id: TROOP_TOY,
  ways: [['level', 'The whole level'], ['alone', 'Three monkeys'], ['3', 'The other troop'], ['4', 'The chain'], ['5', 'The high climb'], ['6', 'Two at once'], ['7', 'Far over them'], ['8', 'His turn']],
  // (`gray` off: the engine then draws its own flags, finds and way out over our night, and none of the gray)
  lay: (w, s) => painting(w === 'alone' ? near(troopAloneLayout(s)) : w === 'level' ? troopLevelLayout(s) : troopPartLayout(s, Number(w), true)),
  line: 'Flick up: they let go!',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'troop') as unknown as TroopPiece | undefined)?.log ?? []).filter((l) => l.what === 'catch').length > 1,
  here: (x, w) => (w === 'alone' ? x > 480 && x < 900 : w === 'level' && x > 2380 && x < 2800),
};
export default function App() { return <ToyPage toy={TOY} />; }
