/** 9-4 IN ITS PAINT AS ONE PAGE (ART-W6; direct/level94.ts level94PaintLayout): python3 tools/testlink/build.py --toy w94p. All it says and asks is the gray page's own (Door94ToyApp.tsx) */
import { LEVEL_94_PAINT, level94PaintLayout } from '../game/direct/level94.ts';
import { TOY } from './Door94ToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: LEVEL_94_PAINT, ways: [['whole', 'The doorstep']], lay: (_way, set) => level94PaintLayout(set) };
export default function App() { return <ToyPage toy={PAINTED} />; }
