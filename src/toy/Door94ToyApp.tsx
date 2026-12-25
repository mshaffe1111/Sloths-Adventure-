/** 9-4 in gray as one page (ENG-W9FIRE): python3 tools/testlink/build.py --toy w94 (direct/level94.ts), and its slow coal alone */
import { coalLayout } from '../game/direct/coalHarness.ts';
import { LEVEL_94, level94Layout, WORDS_94 } from '../game/direct/level94.ts';
import type { LampRoadPiece } from '../game/pieces/lampRoadPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

export const TOY: Toy = {
  id: LEVEL_94,
  ways: [['whole', 'The doorstep'], ['six', 'The slow coal'], ['on', 'The slow coal, no end']],
  lay: (way, set) => (way === 'whole' ? level94Layout(set) : coalLayout(way === 'on')),
  line: WORDS_94.description,
  // (the one rule line: from the first light in the dark till both heights have gone by him)
  here: (x, way) => way === 'whole' && x > 420,
  gone: (pieces) => { const r = pieces.find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece | undefined; return !r || r.runs[1].done; },
};
export default function App() { return <ToyPage toy={TOY} />; }
