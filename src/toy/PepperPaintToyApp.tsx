/** 9-1 PEPPER AIR IN ITS PAINT AS ONE PAGE (ART-W6; direct/stickHarness.ts pepperPaintLayout): python3 tools/testlink/build.py --toy w91p. The gray one: PepperToyApp.tsx */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { PEPPER_PAINT_TOY, PEPPER, pepperPaintLayout } from '../game/direct/stickHarness.ts';
import type { StickPiece } from '../game/pieces/stickPiece.ts';

const TOY: Toy = {
  id: PEPPER_PAINT_TOY,
  ways: [['pepper', 'Pepper Air']],
  lay: (_way, setting) => pepperPaintLayout(setting),
  line: 'Flick up and leave your thumb there.',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'stick') as StickPiece | undefined)?.log.filter((l) => l.what === 'throws').length ?? 0) >= 2,
  // (the high step: he has bounced at it once, and not yet pulled)
  later: (pieces, x) => { const k = pieces.find((q) => q.kind === 'stick') as StickPiece | undefined; return k && k.row.stands && x > PEPPER.step[0] - 260 && x < PEPPER.step[0] && !k.log.some((l) => l.what === 'pull' && l.x > PEPPER.step[0] - 260) ? 'Now pull your thumb down.' : null; },
};
export default function App() { return <ToyPage toy={TOY} />; }
