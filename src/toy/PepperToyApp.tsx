/** 9-1 PEPPER AIR IN GRAY AS ONE PAGE (ENG-W6LEAF; direct/stickHarness.ts): the stage and nothing else (ToyPage.tsx). In place of App.tsx in the toy's own build only (tools/testlink/build.py --toy w91). */
import React from 'react';
import { ToyPage, type Toy } from './ToyPage.tsx';
import { BOUNCE_TOY, PEPPER, bounceToyLayout, pepperLayout } from '../game/direct/stickHarness.ts';
import type { StickPiece } from '../game/pieces/stickPiece.ts';

export const TOY: Toy = {
  id: BOUNCE_TOY,
  ways: [['pepper', 'Pepper Air'], ['bounce', 'The bounce alone']],
  lay: (way, setting) => (way === 'bounce' ? bounceToyLayout(setting) : pepperLayout(setting)),
  line: '',
  gone: () => true,
  // (one line, at the high step, till he has once pushed it in; and, only for who has a stick and does not bounce by himself, what a thumb does)
  later: (pieces, x) => {
    const k = pieces.find((q) => q.kind === 'stick') as StickPiece | undefined;
    if (!k?.row.stands) return null;
    if (x > PEPPER.step[0] - 260 && x < PEPPER.step[0] && !k.log.some((l) => l.what === 'pull')) return 'Pull down. Higher!';
    const took = k.log.find((l) => l.what === 'takes');
    return took && !k.log.some((l) => l.what === 'throws') && (k.misses > 0 || k.now - took.t > 6) ? 'Flick up and leave your thumb there.' : null;
  },
};
export default function App() { return <ToyPage toy={TOY} />; }
