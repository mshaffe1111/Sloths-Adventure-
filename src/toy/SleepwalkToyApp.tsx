/** SLEEPWALKERS as one page (8-7 in gray; ENG-W6HERD): python3 tools/testlink/build.py --toy w87 (direct/sleepwalkHarness.ts) */
import { SLEEP_TOY, sleepLayout, type SleepWay } from '../game/direct/sleepwalkHarness.ts';
import type { SleepwalkPiece } from '../game/pieces/sleepwalkPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: SLEEP_TOY,
  ways: [['tree', 'The tree'], ['bridge', 'The bridge alone']],
  lay: (way, setting) => sleepLayout(way as SleepWay, setting),
  line: 'Get them to bed.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'sleepwalk') as unknown as SleepwalkPiece | undefined)?.run.log.some((e) => e.what === 'takes' || e.what === 'falls'),
};
export default function App() { return <ToyPage toy={TOY} />; }
