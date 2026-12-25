/** THE SLOW COAL ALONE as one page (9-4; ENG-W9FIRE): python3 tools/testlink/build.py --toy coal (direct/coalHarness.ts) */
import { COAL_TOY, coalLayout } from '../game/direct/coalHarness.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: COAL_TOY,
  ways: [['six', 'Six of them'], ['on', 'It never ends']],
  lay: (way) => coalLayout(way === 'on'),
  line: '',
  gone: () => true,
};
export default function App() { return <ToyPage toy={TOY} />; }
