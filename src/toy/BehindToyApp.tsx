/** 9-8, PELL'S THREAD, IN GRAY AS ONE PAGE (World 9; ENG-W5D; direct/behindHarness.ts): python3 tools/testlink/build.py --toy w98. One line, gone after four seconds. */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { behindLayout, behindRoute, THREAD98_TOY, type Way98 } from '../game/direct/behindHarness.ts';
import type { BehindHimPiece } from '../game/pieces/behindHimPiece.ts';

export const TOY: Toy = {
  id: THREAD98_TOY, ways: [['whole', 'The whole'], ['turn', 'It hangs behind me'], ['hop', 'A hop for nothing'], ['cords', 'Three cords'], ['row', 'Two, and a ring'], ['throw', 'It throws me'], ['shaft', 'It climbs too'], ['slide', 'It rides away, and a window'], ['round', 'Round and round'], ['under', 'Under it'], ['stair', 'My stair'], ['run', 'At a run'], ['all', 'All of it'], ['last', 'The last ring']], lay: (way, setting) => { now = way as Way98; return behindLayout(setting, now); },
  line: 'It does what I did.', hears: true,
  // (said when it first comes, and gone 4 s later: before that there is no 'it')
  gone: (pieces) => { const b = (pieces.find((q) => q.kind === 'behindHim') as unknown as BehindHimPiece | undefined)?.it; if (!b || b.t < 0.1) { came = Infinity; return false; } if (b.it) came = Math.min(came, b.t); return b.t > came + 4; },
  here: () => came < Infinity,
};
/** (which one he plays now, and the way through it, for the hand that plays the built page: tools/testlink/w9play.mjs) */
let now: Way98 = 'whole';
export const wayNow = (way: Way98): void => { now = way; };
let came = Infinity;
(window as unknown as { __route9?: unknown }).__route9 = () => behindRoute(now);
/** (never over him: low, under the first floor; sideways at the top) */
const LINE = '.ft .ft-line { bottom: calc(env(safe-area-inset-bottom, 0px) + 5%); } @media (orientation: landscape) { .ft .ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 8px); } }';
export default function App() { return <><ToyPage toy={TOY} /><style>{LINE}</style></>; }
