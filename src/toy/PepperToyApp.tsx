/** 9-1 PEPPER AIR IN GRAY AS ONE PAGE (ENG-W6LEAF; direct/stickHarness.ts): the stage and nothing else (ToyPage.tsx). In place of App.tsx in the toy's own build only (tools/testlink/build.py --toy w91). */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { BOUNCE_TOY, PEPPER, bounceToyLayout, pepperLayout } from '../game/direct/stickHarness.ts';
import type { StickPiece } from '../game/pieces/stickPiece.ts';

const TOY: Toy = {
  id: BOUNCE_TOY,
  ways: [['pepper', 'Pepper Air'], ['bounce', 'The bounce alone']],
  lay: (way, setting) => (way === 'bounce' ? bounceToyLayout(setting) : pepperLayout(setting)),
  line: 'Flick up and leave your thumb there.',
  gone: (pieces) => ((pieces.find((q) => q.kind === 'stick') as StickPiece | undefined)?.log.filter((l) => l.what === 'throws').length ?? 0) >= 2,
  // (the high step: he has bounced at it once, and not yet pulled)
  later: (pieces, x) => { const k = pieces.find((q) => q.kind === 'stick') as StickPiece | undefined; return k && k.row.stands && x > PEPPER.step[0] - 260 && x < PEPPER.step[0] && !k.log.some((l) => l.what === 'pull' && l.x > PEPPER.step[0] - 260) ? 'Now pull your thumb down.' : null; },
};
export default function App() { return <ToyPage toy={TOY} />; }
