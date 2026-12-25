/** SLEEPWALKERS as one page (8-7 in gray; ENG-W6HERD): python3 tools/testlink/build.py --toy w87 (direct/sleepwalkHarness.ts) */
import { SLEEP_TOY, sleepLayout, type SleepWay } from '../game/direct/sleepwalkHarness.ts';
import type { SleepwalkPiece } from '../game/pieces/sleepwalkPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: SLEEP_TOY,
  ways: [['level', 'Both together'], ['tree', 'The tree'], ['ground', 'The ground'], ['five', 'The tree with five'], ['six', 'The tree with six'], ['meet', 'The meeting'], ['bridge', 'The bridge alone'], ['door', 'The bridge as a door'], ['high', 'With a second meeting']],
  lay: (way, setting) => sleepLayout(way as SleepWay, setting),
  line: 'Get them to bed.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'sleepwalk') as unknown as SleepwalkPiece | undefined)?.run.log.some((e) => e.what === 'takes' || e.what === 'falls'),
};
// (sideways the line stands in the empty sky beside the tree: at the foot it lay over the pegs)
// (and the full bed stays in sight behind the button to play again: that stands at the foot, sideways at the right)
const CSS = '.ft .ft-over { align-items: flex-end; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 9%); background: none; } @media (orientation: landscape) { .ft .ft-over { align-items: center; justify-content: flex-end; padding: 0 calc(env(safe-area-inset-right, 0px) + 40px) 0 0; } } @media (orientation: landscape) { .ft .ft-line { left: auto; right: calc(env(safe-area-inset-right, 0px) + 24px); bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 20px); transform: none; } }';
export default function App() { return <><style>{CSS}</style><ToyPage toy={TOY} /></>; }
