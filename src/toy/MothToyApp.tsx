/** 8-5 "NEXT BRANCH" in gray as one page (ENG-W5F): python3 tools/testlink/build.py --toy w85. One offended moth at a time (direct/mothHarness.ts) */
import { MOTH_TOY, mothLayout, type MothPart } from '../game/direct/mothHarness.ts';
import type { MothPiece } from '../game/pieces/mothPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: MOTH_TOY, ways: [['whole', 'The whole toy'], ['stairs', 'The stairs'], ['last', 'The last gap, and the moon'], ['along', 'New: bring her along'], ['light', 'Trial: moths go to light'], ['throw', 'New: he throws the light']], lay: (way, setting) => mothLayout(way as MothPart, setting), line: 'Grab on, push off!', lasts: true,
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'moth') as unknown as MothPiece | undefined; return !!f ? f.log.some((l) => l.what === 'kick') : pieces.some((q) => q.kind === 'along' || q.kind === 'mothLight'); } };
/** sideways the first bud stands where the line does: there it goes up to the top edge */
const CSS = '@media (orientation: landscape) { p.ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 10px); } }';
export default function App() { return <><ToyPage toy={TOY} /><style>{CSS}</style></>; }
