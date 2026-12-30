/** 9-5 WHOLE, as one page (ENG-W5H): python3 tools/testlink/build.py --toy w95l (direct/level95.ts): in ART-W6's paint, or in gray */
import { LEVEL_95_PAINT, level95Layout, level95PaintLayout, WORDS_95 } from '../game/direct/level95.ts';
import type { FlipPiece } from '../game/pieces/flipPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const piece = (pieces: ReadonlyArray<{ kind: string }>) => pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece | undefined;
const TOY: Toy = {
  id: LEVEL_95_PAINT, ways: [['paint', 'In paint'], ['gray', 'In gray']], lay: (way, setting) => (way === 'gray' ? level95Layout : level95PaintLayout)(setting),
  line: WORDS_95.tip, gone: (q) => (piece(q)?.roads[0]?.landed ?? 0) > 1, dot: ["It can't bite its own back!", 'It hops after you. Lead it down there.', 'It wants your step!', 'Flick down and across. He hops down!'],
};
export default function App() { return <ToyPage toy={TOY} />; }
