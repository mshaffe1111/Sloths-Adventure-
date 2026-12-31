/** 9-7 IN ITS PAINT AS ONE PAGE (ART-W6; direct/bentTreeHarness.ts bentPaintLayout): python3 tools/testlink/build.py --toy bentp. All it says and asks is the gray page's own (BentToyApp.tsx) */
import { BENT_PAINT_TOY, bentPaintLayout } from '../game/direct/bentTreeHarness.ts';
import { TOY } from './BentToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: BENT_PAINT_TOY, ways: [['whole', 'The whole level'], ...TOY.ways.filter(([k]) => k !== 'whole')], lay: (way, setting) => bentPaintLayout(setting, way) };
export default function App() { return <ToyPage toy={PAINTED} />; }
