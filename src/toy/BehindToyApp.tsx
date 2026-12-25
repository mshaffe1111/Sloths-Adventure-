/** 9-8, PELL'S THREAD, IN GRAY AS ONE PAGE (World 9; ENG-W5D; direct/behindHarness.ts): python3 tools/testlink/build.py --toy w98. One line, gone with his first step off the knot. */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { behindLayout, behindRoute, THREAD98_TOY, type Way98 } from '../game/direct/behindHarness.ts';
import type { BehindHimPiece } from '../game/pieces/behindHimPiece.ts';

const TOY: Toy = {
  id: THREAD98_TOY, ways: [['whole', 'The whole'], ['turn', 'The first turn'], ['long', 'The long way round'], ['hop', 'A hop for nothing'], ['under', 'Under it'], ['two', 'Two lanterns'], ['last', 'The last knot']], lay: (way, setting) => { now = way as Way98; return behindLayout(setting, now); },
  line: 'It does what I did.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'behindHim') as unknown as BehindHimPiece | undefined)?.told.some((w) => w.what === 'lights'),
};
/** (which one he plays now, and the way through it, for the hand that plays the built page: tools/testlink/w98play.mjs) */
let now: Way98 = 'whole';
(window as unknown as { __route98?: unknown }).__route98 = () => behindRoute(now);
export default function App() { return <ToyPage toy={TOY} />; }
