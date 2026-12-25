/** 9-1 PEPPER AIR IN ITS PAINT AS ONE PAGE (ART-W6; direct/stickHarness.ts pepperPaintLayout): python3 tools/testlink/build.py --toy w91p. All it says and asks is the gray page's own (PepperToyApp.tsx) */
import { PEPPER_PAINT_TOY, pepperPaintLayout } from '../game/direct/stickHarness.ts';
import { TOY } from './PepperToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: PEPPER_PAINT_TOY, ways: [['pepper', 'Pepper Air']], lay: (_way, setting) => pepperPaintLayout(setting) };
export default function App() { return <ToyPage toy={PAINTED} />; }
