/** 9-9 IN GRAY AS ONE PAGE (World 9; ENG-W5D; direct/hoardHarness.ts): python3 tools/testlink/build.py --toy w99. One line. */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { HOARD_MAP, HOARD_TOY, hoardLayout } from '../game/direct/hoardHarness.ts';
import type { Way99 } from '../game/direct/level99.ts';

export const TOY: Toy = {
  id: HOARD_TOY, ways: [['whole', 'The whole'], ['one', 'One thing at a time'], ['two', 'Which two?'], ['pipe', 'In the pipe'], ['shaft', 'Down the shaft'], ['boards', 'Two shafts'], ['three', 'All three'], ['door', 'The door']], lay: (way, setting) => hoardLayout(setting, way as Way99),
  // (the level's own lines, as Dot says them: HoardRow.hints)
  line: '', hears: true, gone: () => true,
};
(window as unknown as { __route9?: unknown }).__route9 = () => HOARD_MAP;
/** (sideways the line lay over him in the room below: there it hangs at the top) */
export const LINE = '@media (orientation: landscape) { .ft .ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 8px); } }';
export default function App() { return <><ToyPage toy={TOY} /><style>{LINE}</style></>; }
