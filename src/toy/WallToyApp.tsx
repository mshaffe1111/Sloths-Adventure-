/** THE WALL OF CHAIRS as one page (7-3; ENG-W6LIGHTS): python3 tools/testlink/build.py --toy wall. The first carving and the climb it makes (direct/chairWallHarness.ts) */
import { CHAIR_WALL_TOY, chairWallLayout, type ChairToy } from '../game/direct/chairWallHarness.ts';
import type { ChairWallPiece } from '../game/pieces/chairWallPiece.ts';
import type { PicturePiece } from '../game/pieces/picturePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: CHAIR_WALL_TOY,
  ways: [['road', 'The whole road'], ['climb', 'The first climb'], ['down', 'And down again'], ['channel', 'Down over the water'], ['last', 'The last climb: ten'], ['own', 'And his own chair']],
  lay: (way, setting, seed) => chairWallLayout(setting, way as ChairToy, undefined, seed),
  line: 'Stand still at the carving.',
  // (on the road only at the first one: DIRECT-54)
  here: (x, way) => way !== 'road' || Math.abs(x - 900) < 190,
  // (the moment the picture opens, or the chairs wake however it was filled: nothing lies over either)
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece | undefined, c = pieces.find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece | undefined; return !!f?.run || !!f?.walls.some((w) => w.done) || !!c?.walls.some((w) => w.run.phase !== 'shut'); },
};
export default function App() { return <ToyPage toy={TOY} />; }
