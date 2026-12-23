/** THE WALL OF CHAIRS as one page (7-3; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy wall. The first carving and the climb it makes (direct/chairWallHarness.ts) */
import { CHAIR_WALL_TOY, chairWallLayout, type ChairToy } from '../game/direct/chairWallHarness.ts';
import type { PicturePiece } from '../game/pieces/picturePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: CHAIR_WALL_TOY,
  ways: [['climb', 'The first climb'], ['down', 'And down again'], ['last', 'The last climb: ten']],
  lay: (way, setting, seed) => chairWallLayout(setting, way as ChairToy, undefined, seed),
  line: 'Stand still at the carving.',
  // (the moment the picture opens: nothing lies over it)
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece | undefined; return !!f?.run || !!f?.walls.some((w) => w.done); },
};
export default function App() { return <ToyPage toy={TOY} />; }
