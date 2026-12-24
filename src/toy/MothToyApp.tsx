/** 8-5 "NEXT BRANCH" in gray as one page (ENG-W5F): python3 tools/testlink/build.py --toy w85. One moth, one gap (direct/mothHarness.ts) */
import { firstGapLayout, MOTH_TOY, mothGapLayout } from '../game/direct/mothHarness.ts';
import type { MothPiece } from '../game/pieces/mothPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: MOTH_TOY, ways: [['bud', 'The last gap, with buds'], ['first', 'The first gap'], ['free', 'The last gap, no buds: she comes back by herself']], lay: (way, setting) => (way === 'first' ? firstGapLayout(setting) : mothGapLayout(setting, way === 'bud')), line: 'Grab on, push off!',
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'moth') as unknown as MothPiece | undefined; return !!f && f.log.filter((l) => l.what === 'kick').length > 1; } };
export default function App() { return <ToyPage toy={TOY} />; }
