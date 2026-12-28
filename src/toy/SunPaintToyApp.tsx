/** 8-1 in its paint as one page (ENG-W5T): python3 tools/testlink/build.py --toy w81p (direct/sunHarness.ts sunPaintLayout); its pictures are on the keep list, vite.testlink.config.ts TOY_PAINTED. The gray one is SunToyApp.tsx */
import { SUN_PAINT_TOY, sunPaintLayout, type SunToy } from '../game/direct/sunHarness.ts';
import type { SunPiece } from '../game/pieces/sunPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: SUN_PAINT_TOY,
  ways: [['level', 'The whole level'], ['all', 'From the first dark leaf on'], ['first', 'One fork, twice']],
  lay: (way, setting) => sunPaintLayout(setting, way as SunToy),
  line: 'Up or on?',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'sun') as unknown as SunPiece | undefined)?.sun.stands ?? Infinity) !== Infinity,
};
export default function App() { return <ToyPage toy={TOY} />; }
