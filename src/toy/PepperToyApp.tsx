/** 9-1 PEPPER AIR IN GRAY AS ONE PAGE (ENG-W6LEAF; direct/stickHarness.ts): the stage and nothing else (ToyPage.tsx). In place of App.tsx in the toy's own build only (tools/testlink/build.py --toy w91). */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { pepperLine } from './pepperLine.ts';
import { BOUNCE_TOY, bounceToyLayout, pepperLayout } from '../game/direct/stickHarness.ts';

export const TOY: Toy = {
  id: BOUNCE_TOY,
  ways: [['pepper', 'Pepper Air'], ['bounce', 'The bounce alone']],
  lay: (way, setting) => (way === 'bounce' ? bounceToyLayout(setting) : pepperLayout(setting)),
  line: '',
  gone: () => true,
  later: pepperLine,
};
export default function App() { return <ToyPage toy={TOY} />; }
