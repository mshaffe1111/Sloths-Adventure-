/** 9-6 IN ITS PAINT AS ONE PAGE (ART-W6; direct/coatHarness.ts coatPaintLayout): python3 tools/testlink/build.py --toy w96p. All it says and asks is the gray page's own (CoatToyApp.tsx) */
import { COAT_PAINT_TOY, coatPaintLayout } from '../game/direct/coatHarness.ts';
import { TOY } from './CoatToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: COAT_PAINT_TOY, lay: (way, setting) => coatPaintLayout(setting, way) };
export default function App() { return <ToyPage toy={PAINTED} />; }
