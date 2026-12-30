/** 9-3 IN ITS PAINT AS ONE PAGE (ART-W6; direct/level93.ts level93PaintLayout): python3 tools/testlink/build.py --toy w93p. All it says and asks is the gray page's own (Canopy93ToyApp.tsx) */
import { LEVEL_93_PAINT, level93PaintLayout } from '../game/direct/level93.ts';
import { TOY } from './Canopy93ToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: LEVEL_93_PAINT, lay: (_way, set) => level93PaintLayout(set) };
export default function App() { return <ToyPage toy={PAINTED} />; }
