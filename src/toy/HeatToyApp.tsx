/** HOT GROUND WITH SHADE as one page (World 9; ENG-W9HEAT): python3 tools/testlink/build.py --toy w9heat. direct/heatHarness.ts lays it. Nobody is told anything: the ground and he say it */
import { HEAT_TOY, heatToyLayout } from '../game/direct/heatHarness.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: HEAT_TOY, ways: [['all', 'Hot ground']], lay: (_way, setting) => heatToyLayout(setting), line: '', gone: () => true };
export default function App() { return <ToyPage toy={TOY} />; }
