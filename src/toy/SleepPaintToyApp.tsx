/** SLEEPWALKERS in their own paint, as one page (8-7; ENG-W6HERD): python3 tools/testlink/build.py --toy w87p. The gray page (SleepwalkToyApp.tsx) stays what it is */
import { SLEEP_TOY, sleepPainted, type SleepWay } from '../game/direct/sleepwalkHarness.ts';
import type { SleepwalkPiece } from '../game/pieces/sleepwalkPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

(globalThis as { __sleepPaint?: true }).__sleepPaint = true;
const TOY: Toy = {
  id: SLEEP_TOY,
  ways: [['level', 'The whole level'], ['tree', 'The tree'], ['ground', 'The ground'], ['door', 'The slow one']],
  lay: (way, setting) => sleepPainted(way as SleepWay, setting),
  line: 'Get them to bed.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'sleepwalk') as unknown as SleepwalkPiece | undefined)?.run.log.some((e) => e.what === 'takes' || e.what === 'falls'),
};
// (the button to play again stands where the gray page has it: the full bed stays in sight)
const CSS = '.ft .ft-over { align-items: flex-end; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 9%); background: none; } @media (orientation: landscape) { .ft .ft-over { align-items: center; justify-content: flex-end; padding: 0 calc(env(safe-area-inset-right, 0px) + 40px) 0 0; } .ft .ft-line { left: auto; right: calc(env(safe-area-inset-right, 0px) + 24px); bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 20px); transform: none; } }';
export default function App() { return <><style>{CSS}</style><ToyPage toy={TOY} /></>; }
