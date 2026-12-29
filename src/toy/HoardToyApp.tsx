/** 9-9 IN GRAY AS ONE PAGE (World 9; ENG-W5D; direct/hoardHarness.ts): python3 tools/testlink/build.py --toy w99. One line. */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { HOARD_MAP, HOARD_TOY, hoardLayout } from '../game/direct/hoardHarness.ts';
import type { Way99 } from '../game/direct/level99.ts';
import type { TwoHandsPiece } from '../game/pieces/twoHandsPiece.ts';

let full = Infinity;
const TOY: Toy = {
  id: HOARD_TOY, ways: [['whole', 'The whole'], ['one', 'One thing at a time'], ['two', 'Which two?'], ['pipe', 'In the pipe'], ['shaft', 'Down the shaft'], ['boards', 'Two shafts'], ['three', 'All three'], ['door', 'The door']], lay: (way, setting) => hoardLayout(setting, way as Way99),
  line: "I've only got two hands! Tap: put it down.",
  // (said as he comes by a third thing with both hands full, once, for five seconds: before that nobody asks)
  gone: (pieces) => {
    const it = (pieces.find((q) => q.kind === 'twoHands') as unknown as TwoHandsPiece | undefined)?.it, x = (window as unknown as { __toy?: { engine(): { player: { x: number; y: number } } | null } }).__toy?.engine()?.player;
    if (!it || it.t < 0.1) { full = Infinity; return false; }
    if (x && it.held.length > 1 && it.things.some((q) => q.is === 'lies' && Math.abs(q.x - x.x) < 60 && Math.abs(q.y - x.y) < 40)) full = Math.min(full, it.t);
    return it.t > full + 5;
  },
  here: () => full < Infinity,
};
(window as unknown as { __route9?: unknown }).__route9 = () => HOARD_MAP;
/** (sideways the line lay over him in the room below: there it hangs at the top) */
const LINE = '@media (orientation: landscape) { .ft .ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 8px); } }';
export default function App() { return <><ToyPage toy={TOY} /><style>{LINE}</style></>; }
