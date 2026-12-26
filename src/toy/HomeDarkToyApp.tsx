/** THE DARK HALF of 8-4's way home, a page of its own while nobody has played it (DIRECT-68): python3 tools/testlink/build.py --toy w84dark (direct/homeFlowersHarness.ts, 'dark') */
import { HOME_TOY, homeFlowersLayout, type HomeWay } from '../game/direct/homeFlowersHarness.ts';
import { HomeSky } from './HomeSky.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: HOME_TOY, ways: [['dark', 'The way home in the dark']], lay: (way) => homeFlowersLayout(way as HomeWay), line: '', here: () => false, gone: () => true };
export default function App() { return <HomeSky><ToyPage toy={TOY} /></HomeSky>; }
