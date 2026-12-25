/** 9-5 IN PAINT, at noon, as one page (ART-W6): python3 tools/testlink/build.py --toy w95p. The same walls as w95 (direct/lavaHarness.ts lavaPaintLayout) */
import { LAVA_PAINT_TOY, lavaPaintLayout, type Sketch95 } from '../game/direct/lavaHarness.ts';
import { TOY } from './LavaToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: LAVA_PAINT_TOY, lay: (way, setting) => lavaPaintLayout(setting, way as Sketch95) };
export default function App() { return <ToyPage toy={PAINTED} />; }
