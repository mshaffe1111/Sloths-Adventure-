/** 9-1 PEPPER AIR IN ITS PAINT AS ONE PAGE (ART-W6; direct/stickHarness.ts pepperPaintLayout): python3 tools/testlink/build.py --toy w91p. The gray one: PepperToyApp.tsx */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { pepperLine } from './pepperLine.ts';
import { PEPPER_PAINT_TOY, pepperPaintLayout } from '../game/direct/stickHarness.ts';

const TOY: Toy = {
  id: PEPPER_PAINT_TOY,
  ways: [['pepper', 'Pepper Air']],
  lay: (_way, setting) => pepperPaintLayout(setting),
  line: '',
  gone: () => true,
  later: pepperLine,
};
export default function App() { return <ToyPage toy={TOY} />; }
