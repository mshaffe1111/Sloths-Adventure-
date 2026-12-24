/** HOME BY THE FLOWERS HE DID NOT PICK as one page (8-4; DIRECT-68): python3 tools/testlink/build.py --toy w84 (direct/homeFlowersHarness.ts) */
import { HOME_TOY, homeFlowersLayout, type HomeWay } from '../game/direct/homeFlowersHarness.ts';
import type { HomeFlowersPiece } from '../game/pieces/homeFlowersPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: HOME_TOY,
  ways: [['whole', 'A dead end, then the long road'], ['road', 'The long road alone'], ['dark', 'The way home in the dark']],
  lay: (way) => homeFlowersLayout(way as HomeWay),
  line: 'Hop into a flower.',
  here: (_x, way) => way !== 'dark',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'homeFlowers') as unknown as HomeFlowersPiece | undefined)?.log.some((e) => e.what === 'wakes' || e.what === 'empty'),
};
export default function App() { return <ToyPage toy={TOY} />; }
