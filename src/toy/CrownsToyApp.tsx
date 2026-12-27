/** 7-3 "THE HOLLOW CROWNS", whole, as one page (DIRECT-61): python3 tools/testlink/build.py --toy crowns. The level itself (direct/level73.ts), in gray */
import { CROWNS_TOY, layout73 } from '../game/direct/level73.ts';
import type { PicturePiece } from '../game/pieces/picturePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: CROWNS_TOY, ways: [['road', 'The whole level']], lay: (_way, setting, seed) => layout73(setting, seed), line: 'Stand still at the carving.', here: (x) => Math.abs(x - 900) < 190,
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece | undefined; return !!f?.run || !!f?.walls.some((w) => w.done); } };
export default function App() { return <ToyPage toy={TOY} />; }
