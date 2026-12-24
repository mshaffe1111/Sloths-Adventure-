/** TWO WORLDS ON ONE TREE as one page (8-2, gray; DIRECT-59): python3 tools/testlink/build.py --toy w82 (direct/dreamHarness.ts). Not a word on the screen */
import { DREAM_TOY, dreamLayout, type DreamWay } from '../game/direct/dreamHarness.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: DREAM_TOY, ways: [['road', 'The whole road'], ['door', 'The first door'], ['hill', 'The last dream']], lay: (way, setting) => dreamLayout(setting, way as DreamWay), line: '', gone: () => true };
export default function App() { return <ToyPage toy={TOY} />; }
