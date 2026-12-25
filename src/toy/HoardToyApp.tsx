/** 9-9's BASE IN GRAY AS ONE PAGE (World 9; ENG-W5D; direct/hoardHarness.ts): python3 tools/testlink/build.py --toy w99. One line, gone once he has put something down. */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { HOARD_WAY, HOARD_TOY, hoardLayout } from '../game/direct/hoardHarness.ts';
import type { TwoHandsPiece } from '../game/pieces/twoHandsPiece.ts';

const TOY: Toy = {
  id: HOARD_TOY, ways: [['two', 'Two rooms']], lay: (_way, setting) => hoardLayout(setting),
  line: "I've only got two hands! Tap: put it down.",
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'twoHands') as unknown as TwoHandsPiece | undefined)?.told.some((w) => w.what === 'puts' || w.what === 'fits'),
};
(window as unknown as { __route9?: unknown }).__route9 = () => HOARD_WAY;
/** (sideways the line lay over him in the room below: there it hangs at the top) */
const LINE = '@media (orientation: landscape) { .ft .ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 8px); } }';
export default function App() { return <><ToyPage toy={TOY} /><style>{LINE}</style></>; }
